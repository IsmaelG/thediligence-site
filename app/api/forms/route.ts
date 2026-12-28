/**
 * POST /api/forms: the "Contact us" and "See a sample report" forms (docs/INTERFACE.md §4).
 *
 * Checks the fields, signs the request and passes it to the platform, which stores it and emails
 * the founders. This site stores nothing and logs nothing a person typed.
 *
 * Off until both are true: DD_SITE_FORMS_SECRET is set here and on the platform, and the platform
 * flag `public_requests` is on. Until then the answer is 503. The page thanks a person only when the
 * platform has stored the message; in every other case it says so and gives our email address.
 */
import { createHmac } from "node:crypto";
import { z } from "zod";
import { links } from "@/lib/links";

const MAX_BYTES = 8 * 1024;
const PER_MINUTE = 5;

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

// Best effort: each server instance counts on its own. The platform holds the overall limit.
const seen = new Map<string, number[]>();
/** One IPv6 connection owns a whole /64 block of addresses, so that block counts as one person. */
const network = (ip: string) => (ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip);
function tooMany(ip: string): boolean {
  const now = Date.now();
  for (const [key, times] of seen) if (now - (times.at(-1) ?? 0) > 60_000) seen.delete(key);
  const recent = (seen.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= PER_MINUTE) return true;
  seen.set(ip, [...recent, now]);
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

  const secret = process.env.DD_SITE_FORMS_SECRET;
  if (!secret) return answer(503, "not_connected");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (tooMany(network(ip))) return answer(429, "rate_limited");

  const out = JSON.stringify({
    kind: "other",
    // The platform puts the name in the subject and the HTML of an email.
    name: data.name.replace(/[<>&\s]+/g, " ").trim() || "No name",
    email: data.email,
    message: data.form === "contact" ? data.message : "Asked for the sample report.",
    source: data.form === "contact" ? "/contact" : "/#sample",
    // The platform refuses a request without it. It means: sent by the person, beside our privacy notice.
    consent: true,
    client_ip: ip.slice(0, 64),
  });
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHmac("sha256", secret).update(`${timestamp}.${out}`).digest("hex");
  try {
    const res = await fetch(
      `${process.env.FORMS_ORIGIN ?? links.APP_URL}/api/public/engagement-requests`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-dd-timestamp": timestamp,
          "x-dd-signature": signature,
        },
        body: out,
        redirect: "error",
        signal: AbortSignal.timeout(10_000),
      },
    );
    if (res.status === 201) return answer(200);
    console.error("forms: the platform answered", res.status);
    return answer(res.status === 429 ? 429 : 503, "not_sent");
  } catch {
    console.error("forms: the platform did not answer");
    return answer(503, "not_sent");
  }
}
