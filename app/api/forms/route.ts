/**
 * POST /api/forms: the "Contact us" and "See a sample report" forms.
 *
 * Checks the fields and emails the message to hello@thediligence.app through Resend, with the
 * person's address as reply-to. This site stores nothing and logs nothing a person typed.
 *
 * Off until RESEND_API_KEY is set on this project (a key that can only send): the answer is then
 * 503. The page thanks a person only when Resend has accepted the email; in every other case it
 * says so and offers the same message ready in the person's own email.
 */
import { z } from "zod";

const MAX_BYTES = 8 * 1024;
const HOUR = 60 * 60_000;
// The free Resend plan has one daily quota, shared with the platform's sign-in codes. These two
// limits keep a robot on this form from using it up.
const PER_PERSON = 5; // an hour
const PER_DAY = 25; // everybody together

const name = z.string().trim().min(1).max(80);
const email = z.string().trim().max(254).email();
const trap = z.string().max(200).optional();
const body = z.discriminatedUnion("form", [
  z.strictObject({
    form: z.literal("contact"),
    name,
    email,
    message: z.string().trim().min(1).max(2000),
    trap,
  }),
  z.strictObject({ form: z.literal("sample"), name, email, trap }),
]);

// Best effort: each server instance counts on its own.
const seen = new Map<string, number[]>();
let sent: number[] = [];
/** One IPv6 connection owns a whole /64 block of addresses, so that block counts as one person. */
const network = (ip: string) => (ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip);
function tooMany(ip: string): boolean {
  const now = Date.now();
  for (const [key, times] of seen) if (now - (times.at(-1) ?? 0) > HOUR) seen.delete(key);
  const recent = (seen.get(ip) ?? []).filter((t) => now - t < HOUR);
  sent = sent.filter((t) => now - t < 24 * HOUR);
  if (recent.length >= PER_PERSON || sent.length >= PER_DAY) return true;
  seen.set(ip, [...recent, now]);
  sent.push(now);
  return false;
}

const answer = (status: number, error?: string) =>
  Response.json(error ? { error } : { ok: true }, { status });

export async function POST(req: Request): Promise<Response> {
  // Only from our own pages: a browser says so itself, and JSON cannot be posted by a plain form.
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return answer(403, "forbidden");
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return answer(415, "json_only");

  const raw = await req.text();
  if (Buffer.byteLength(raw) > MAX_BYTES) return answer(413, "too_large");
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return answer(400, "invalid");
  }
  const parsed = body.safeParse(json);
  if (!parsed.success) return answer(400, "invalid");
  const data = parsed.data;
  // The hidden field is filled: a robot, or a form filler. Never answer "sent" to either.
  if (data.trap) return answer(400, "invalid");

  const key = process.env.RESEND_API_KEY;
  if (!key) return answer(503, "not_connected");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (tooMany(network(ip))) return answer(429, "rate_limited");

  // One line, no control characters: it goes in the subject.
  const who = data.name.replace(/[\s\p{C}]+/gu, " ").trim() || "No name";
  const contact = data.form === "contact";
  const message = contact ? data.message : "Asked for the sample report.";
  try {
    const res = await fetch(`${process.env.RESEND_ORIGIN ?? "https://api.resend.com"}/emails`, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: "TheDiligence website <noreply@thediligence.app>",
        to: ["hello@thediligence.app"],
        reply_to: [data.email],
        subject: `${contact ? "Website message" : "Sample report request"} from ${who}`,
        // Plain text only: what a person types is never read as HTML.
        text: `${message}\n\n--\n${who}\n${data.email}\nSent from the ${contact ? "contact form" : "sample report form"} on thediligence.app. Reply to answer them.`,
      }),
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return answer(200);
    console.error("forms: Resend answered", res.status);
  } catch {
    console.error("forms: Resend did not answer");
  }
  return answer(503, "not_sent");
}
