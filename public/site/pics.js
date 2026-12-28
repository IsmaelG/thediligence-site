/* Line pictures. PICS[name].draw(ctx, w, h, t, theme): w, h in CSS pixels, t in seconds, theme 'light' or 'dark'.
   Same t, same picture. The canvas stays transparent: the card gives the ground. A drawing runs once from 0 to END, then stays;
   common.js runs it again each time it comes back on screen. Only `safe` keeps moving (its small amber dot travels round).
   Labels are never under 13 px. No drawing shows a figure: Northwind is an invented company */
(() => {
const DUR = 7, END = 3.4, REST = END, TAU = Math.PI * 2;
const THEME = { // ink, then greys from strong to faint, then the one touch of colour
  light: { ink: '#14161A', g1: '#5A606A', g2: '#9A988F', g3: '#CFCABF', touch: '#B98544', red: '#B0503C', green: '#5F7F63' },
  dark: { ink: '#F5F3EE', g1: '#A9AEB5', g2: '#6B727C', g3: '#474E59', touch: '#CFA066', red: '#CF6B55', green: '#84A888' } };
const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x, mix = (a, b, k) => a + (b - a) * k;
const out = (t, a, b) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;                                          // quick start: drawing
const io = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10) }; // soft at both ends: story
const keep = () => 1;
const FG = w => w < 400 ? 1.55 : 1.85; // figures, against the labels
const size = w => Math.max(13, 11 + (w - 342) * .019);
const rgb = h => h[0] === '#' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : h.match(/\d+/g).map(Number), blend = (a, b, k) => { a = rgb(a); b = rgb(b); return `rgb(${a.map((v, i) => Math.round(Math.min(255, mix(v, b[i], k))))})` };

function ink(c, style, width, alpha, path) { if (alpha < .004) return; c.globalAlpha = alpha; c.strokeStyle = style; c.lineWidth = width; c.beginPath(); path(); c.stroke() }
const line = (c, x0, y0, x1, y1) => { c.moveTo(x0, y0); c.lineTo(x1, y1) };
function dot(c, x, y, r, style, alpha) { c.globalAlpha = alpha; c.fillStyle = style; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill() }
function rub(c, alpha, path) { c.globalCompositeOperation = 'destination-out'; c.globalAlpha = alpha; c.beginPath(); path(); c.fill(); c.globalCompositeOperation = 'source-over' }
/* o: a alpha, al align, fig figure in Newsreader */
function word(c, s, x, y, px, style, o = {}) {
  const a = o.a ?? 1; if (a < .004) return;
  c.font = o.fig ? `400 ${px}px Newsreader, Georgia, serif` : `500 ${px}px Overpass, Arial, sans-serif`;
  c.textAlign = o.al || 'left'; c.textBaseline = 'alphabetic'; c.globalAlpha = a; c.fillStyle = style; c.fillText(s, x, y);
}
const clear = (h, a = 0) => `rgba(${rgb(h)},${a})`;
/* the one soft gradient: at most 7%, an oval that ends before any edge */
function soft(c, x, y, rx, ry, style, a, turn = 0) {
  if (a < .004) return; c.save(); c.translate(x, y); c.rotate(turn); c.scale(rx, ry); c.globalAlpha = a;
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); [[0, .07], [.25, .058], [.5, .033], [.75, .01], [1, 0]].forEach(([p, o]) => g.addColorStop(p, clear(style, o))); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
}
const fade = (c, x0, x1, a, b) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, a); g.addColorStop(1, b); return g };
/* grey a, with a slow light of grey b that crosses once per loop */
function light(c, w, t, a, b) { const g = c.createLinearGradient(-w, 0, 2 * w, 0), m = mix(.17, .83, t / DUR); [[0, a], [m - .16, a], [m, b], [m + .16, a], [1, a]].forEach(s => g.addColorStop(...s)); return g }
/* first part (0 to s) of an S curve with level ends; V turns it: from top to bottom */
function flow(c, x0, y0, x1, y1, s, d, V) {
  if (s <= 0) return; const m = mix(x0, x1, .5), L = (a, b) => a + (b - a) * s, a = L(x0, m), e = L(m, x1), f = L(a, m), g = L(m, e);
  const p = L(y0, y0 + d), q = L(y0 + d, y1 - d), r = L(y1 - d, y1), u = L(p, q), v = L(q, r);
  if (V) { c.moveTo(y0, x0); c.bezierCurveTo(p, a, u, f, L(u, v), L(f, g)) } else { c.moveTo(x0, y0); c.bezierCurveTo(a, p, f, u, L(f, g), L(u, v)) }
}

/* ---- competitors: price against service, seen at a slight tilt. 8 rows; a label sits in the middle of a row, beside its point */
const RIVALS = [[.05, .90, .15, .6875], [.03, .33, .17, .4375], [.30, .07, .42, .1875]], TILT = .7;
function competitors(c, w, h, t, K) {
  const f = size(w), k = keep(t), go = io(t, 1.3, 2.9), R = w * .03;
  const P = (u, v) => { const q = v * 1.22 / (1 + .22 * v); return [w * mix(mix(.075, .14, q), mix(.925, .86, q), u), h * mix(.83, .2, q)] };
  const seg = (a, b, s) => { const p = P(...a), q = P(...b); line(c, p[0], p[1], mix(p[0], q[0], s), mix(p[1], q[1], s)) };
  const oval = (p, r, s = 1) => { c.moveTo(p[0] + r, p[1]); c.ellipse(p[0], p[1], r, r * TILT, 0, 0, TAU * s) }, rings = (p, r, s, n) => { for (let i = 0; i < n; i++) oval(p, r * (1 - i / (n + .35)), s) };
  const tail = (p, q, r, n, col, a) => { const d = Math.atan2((q[1] - p[1]) / TILT, q[0] - p[0]) + Math.PI / 2;
    ink(c, fade(c, p[0], q[0] + 1, clear(col), col), 1, a, () => { for (let i = 0; i < n; i++) { const o = r * (2 * i / (n - 1) - 1), X = Math.cos(d) * o, Y = Math.sin(d) * o * TILT; line(c, p[0] + X, p[1] + Y, q[0] + X, q[1] + Y) } }) };
  const pt = (p, r, n, s, col, lw) => { rub(c, k * s, () => oval(p, r)); ink(c, col, lw, k, () => rings(p, r, s, n)); dot(c, p[0], p[1], r * .16, col, k * s) };
  const N = P(.84, .8125), Z = [.6, .5625], z = P(...Z), e = out(t, .6, 1.3) * k, la = io(t, 2.3, 2.95) * k;
  const tags = [['Northwind', N[0] - R * 1.4 - f * .6, 6, K.ink, e, 'right'], ['Competitors', P(RIVALS[2][2], .1875)[0] + R + f * .3, 1, K.g1, la], ['Catching up', z[0] + R + f * .5, 4, K.ink, la]];
  c.font = `500 ${f}px Overpass, Arial, sans-serif`;
  const box = tags.map(([s, x, , , , al]) => { const m = c.measureText(s).width; return al ? [x - m - f * .4, x + f * .4] : [x - f * .4, x + m + f * .4] });
  const G = c.createLinearGradient(0, h * .83, 0, h * .2); G.addColorStop(0, blend(K.g3, K.g2, .3)); G.addColorStop(1, K.g3); // the far lines are fainter
  ink(c, G, 1, k, () => { for (let i = 1; i <= 8; i++) seg([0, i / 8], [1, i / 8], out(t, i * .04, 1 + i * .04)) });
  const L = light(c, w, t, K.g3, blend(K.g3, K.g2, .4)), cut = tags.map(() => []); // a vertical line stops for one row where a label stands
  ink(c, L, 1, k, () => { for (let i = 1; i <= 8; i++) { const s = out(t, i * .04, 1 + i * .04) * 8; for (let j = 0; j < s; j++) { const p = P(i / 8, j / 8), q = P(i / 8, Math.min(s, j + 1) / 8), g = tags.findIndex((T, n) => T[2] === j && Math.max(p[0], q[0]) > box[n][0] && Math.min(p[0], q[0]) < box[n][1]); if (g < 0) line(c, ...p, ...q); else cut[g].push([...p, ...q]) } } });
  ink(c, L, 1, k * (1 - io(t, 1.8, 2.3)), () => [...cut[1], ...cut[2]].forEach(q => line(c, ...q)));
  ink(c, K.ink, 1.5, 1, () => { seg([0, 0], [1, 0], 1); seg([0, 0], [0, 1], 1) });
  RIVALS.forEach(([a, b, A, B], i) => { const s = out(t, .2 + i * .12, 1.1 + i * .12), p = P(a, b), q = P(mix(a, A, go), mix(b, B, go)), r = R * .72; tail(p, q, r * .72, 3, K.g2, k * go); pt(q, r, 1, s, K.g1, 1.2) });
  const a = P(.2, .2), b = P(mix(.2, Z[0], go), mix(.2, Z[1], go));
  tail(a, b, R * .85, 5, K.touch, k * go); pt(b, R * .9, 2, out(t, .5, 1.4), K.touch, 1.5);
  pt(N, R * 1.4, 3, out(t, .1, 1.2), K.ink, 1.5);
  tags.forEach(([s, x, row, col, a, al]) => word(c, s, x, (P(0, row / 8)[1] + P(0, (row + 1) / 8)[1]) / 2 + f * .34, f, col, { a, al }));
  word(c, 'Higher price', P(0, 1)[0], P(0, 1)[1] - f * .9, f, K.g1); word(c, 'Better product', P(1, 0)[0], P(1, 0)[1] + f * 1.7, f, K.g1, { al: 'right' });
}

/* ---- return: height is money, from zero. The outcomes part from 1.0x.
   13 fan lines above the 1.0x line; an inner line fades in only where it has room, so the fan is never a grey patch */
const FAN = 13, ROOM = i => i % 4 ? i % 2 ? 1 : 2 : 4;
function ret(c, w, h, t, K) {
  const f = size(w), k = keep(t), base = Math.round(h * .86) + .5, U = Math.round(h * .66 / 12) * 5, x0 = Math.max(w * .305, w * .055 + f * 7.5), x1 = Math.min(w * .745, w * .96 - f * 7.4), Y = v => base - v * U, open = io(t, 1.2, 2.7), s = out(t, 0, 1.1);
  const E = i => 1 + (mix(1.2, 2.4, i / (FAN - 1)) - 1) * open, curve = (i, a) => { const e = E(i); for (let j = 0; j <= 20; j++) { const u = mix(a, 1, j / 20); c[j ? 'lineTo' : 'moveTo'](mix(x0, x1, u), Y(e ** u)) } };
  const start = i => { const e = E(i), g = E(i - ROOM(i)), room = u => (e ** u - g ** u) * U > w * .0112; if (!room(1)) return 1; let a = 0, b = 1; for (let j = 0; j < 14; j++) { const m = (a + b) / 2; room(m) ? b = m : a = m } return b };
  const X = v => mix(x0, x1, v);
  soft(c, X(.74), Y(mix(1, 1.52, open)), w * .125, h * .085, K.ink, open * k, -.42);
  ink(c, K.ink, 1.25, k, () => line(c, x0, Y(1), X(s), Y(1)));
  if (open) for (let i = 1; i < FAN - 1; i++) { const a = start(i); if (a < .99) ink(c, fade(c, X(a), X(Math.min(1, a + .35)), clear(K.g1), K.g1), 1, k, () => curve(i, a)) }
  ink(c, K.ink, 2, open && k, () => { curve(0, 0); curve(FAN - 1, 0) });
  ink(c, K.g2, 1, k * s, () => line(c, x1, base, x1, Y(mix(1, 2.4, open))));
  ink(c, K.ink, 1.5, 1, () => line(c, x0, base, x1, base)); ink(c, K.ink, 2, 1, () => line(c, x0, base, x0, Y(1)));
  const o = clamp(open * 4) * k; dot(c, x1, Y(mix(1, 1.2, open)), 3, K.ink, o); dot(c, x1, Y(mix(1, 2.4, open)), 4, K.touch, o);
  const l = w * .055, r = x1 + w * .035;
  word(c, 'Your money in', l, Y(1) + f * .35, f, K.ink, { a: io(t, .4, 1) * k }); word(c, 'Our case', r, Y(2.4) + f * .35, f, K.ink, { a: io(t, 2.4, 3) * k }); word(c, 'If growth stalls', r, Y(1.2) + f * .35, f, K.g1, { a: io(t, 2.5, 3.1) * k }); if (w >= 400) word(c, 'Today', x0, base + f * 1.6, f, K.g1); word(c, 'After 5 years', x1, base + f * 1.6, f, K.g1, { al: 'right' });
}

/* ---- evidence: three lengths from one zero. Solid is verified, dashed is reported, dotted is our estimate. The marks are those of How it works */
const GRADE = { v: 'Verified', r: 'Reported', e: 'Estimated' };
function mark(c, x, y, r, m, col) { if (m === 'v') dot(c, x, y, r, col, 1); else if (m === 'r') ink(c, col, r * .34, 1, () => c.arc(x, y, r * .86, 0, TAU)); else for (let i = 0; i < 8; i++) dot(c, x + r * .9 * Math.cos(i * TAU / 8), y + r * .9 * Math.sin(i * TAU / 8), r * .21, col, 1) }
/* ---- customers: one thick strand and many thin ones, gathered into the revenue */
function customers(c, w, h, t, K) {
  const f = size(w), k = keep(t), n = 14, y0 = h * .19, y1 = h * .8, T = w * .036, p = w * .0098, all = T + p * .8 + p * n, l = w * .5 - all / 2, go = io(t, 1.2, 2.7);
  const tx = i => w * mix(.36, .925, i / (n - 1)), bx = i => l + T + p * (1.3 + i), X = w * .075 + T / 2, sway = i => w * .004 * Math.sin(TAU * t / DUR + i * .5) * go;
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, K.g2); g.addColorStop(1, K.ink); const q = c.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, K.g3); q.addColorStop(1, K.g1);
  ink(c, q, 1.1, k, () => { for (let i = 0; i < n; i++) flow(c, y0, tx(i), y1, mix(tx(i), bx(i), go), out(t, .1 + i * .03, 1 + i * .03), sway(i), 1) });
  ink(c, g, T, k, () => flow(c, y0, X, y1, mix(X, l + T / 2, go), out(t, 0, 1.1), 0, 1));
  ink(c, K.g2, 1, 1, () => { line(c, X - T / 2, y0, X + T / 2, y0); line(c, tx(0), y0, tx(n - 1), y0) });
  const e = io(t, 2.2, 2.8); ink(c, K.touch, 2.5, k, () => { if (e > 0) line(c, w * .5 - all / 2 * e, y1 + h * .02, w * .5 + all / 2 * e, y1 + h * .02) });
  word(c, 'Largest customer', X - T / 2, y0 - f * .9, f, K.ink); word(c, 'Smaller customers', tx(n - 1), y0 - f * .9, f, K.g1, { al: 'right' });
  word(c, 'Revenue by customer', w * .5, y1 + h * .02 + f * 1.7, f, K.ink, { al: 'center', a: io(t, 2.3, 2.9) * k });
}

/* ---- swot: 4 quiet quadrants, one small sign each */
const SW = [['Strengths', 'Better product than its rivals'], ['Weaknesses', 'One large customer'], ['Opportunities', 'More online shops'], ['Threats', 'A rival catching up']];
function swot(c, w, h, t, K) {
  const f = size(w), k = keep(t), r = w * .035, m = w * .03, sm = w < 400, M = w * (sm ? .475 : .5), ring = (x, y, r, s) => { c.moveTo(x, y - r); c.arc(x, y, r, -TAU / 4, -TAU / 4 + TAU * s) };
  ink(c, K.g2, 1, .75, () => { line(c, w * .05, h * .5, M - m, h * .5); line(c, M + m, h * .5, w * .95, h * .5); line(c, M, h * .07, M, h * .5 - m); line(c, M, h * .5 + m, M, h * .93) });
  SW.forEach(([name, what], i) => {
    const x = i % 2 ? M + w * (sm ? .035 : .055) : w * (sm ? .055 : .07), y = h * (i > 1 ? .64 : .17), s = io(t, .1 + i * .3, 1.1 + i * .3), S = x + r, a = k * clamp(s * 3);
    if (i === 0) { ink(c, K.ink, 1.4, a, () => { ring(S, y, r, s); ring(S, y, r * .6, s) }); dot(c, S, y, r * .17, K.ink, a * s) }
    if (i === 1) { ink(c, K.ink, 1.4, a, () => ring(S, y, r, s)); for (let j = 0; j < 4; j++) ink(c, K.g1, 1.2, k * io(t, .8 + j * .12, 1.3 + j * .12), () => ring(S + r * (1.75 + j * .85), y + r * .74, r * .26, 1)) }
    if (i === 2) ink(c, K.ink, 1.4, a, () => { for (let j = 0; j < 5; j++) { const q = io(t, .6 + j * .14, 1.3 + j * .14); line(c, x + 1 + j * r * .55, y + r, x + 1 + j * r * .55, y + r - r * (.45 + j * .39) * q) } });
    if (i === 3) { const X = x + r * 4.6, q = mix(x + r * .5, X - r * 2.1, io(t, 1.2, 2.9)); ink(c, K.ink, 1.4, a, () => { ring(X, y, r, s); ring(X, y, r * .6, s) }); dot(c, X, y, r * .17, K.ink, a * s);
      ink(c, fade(c, x, q + 1, clear(K.touch), K.touch), 1, a, () => { for (const d of [-.3, 0, .3]) line(c, x, y + d * r, q, y + d * r) }); rub(c, a, () => c.arc(q, y, r * .5, 0, TAU)); ink(c, K.touch, 1.4, a, () => ring(q, y, r * .5, 1)) }
    word(c, name, x, y + r + f * 2.1, f * 1.2, K.ink); word(c, sm && !i ? 'Better product' : what, x, y + r + f * 3.7, f, K.g1, { a: io(t, .5 + i * .3, 1.2 + i * .3) * k });
  });
}

/* ---- risks: a wheel with one part per domain. The further a part reaches, the more serious what we found; its colour is the rating.
   The 4 that need attention are named on the right, the 3 in green on the left (under the wheel on a phone) */
const WHEEL = [['Commercial', 'Key customer at risk', 'Red', 1], ['Legal and tax', 'Contract to check', 'Amber', .66], ['Technology', 'Old system to replace', 'Amber', .62], ['Management', 'No head of sales yet', 'Amber', .66], ['Operations', 'Green', 'Green', .36], ['Financial', 'Green', 'Green', .30], ['Product', 'Green', 'Green', .40]];
function risks(c, w, h, t, K) {
  const f = size(w), sm = w < 400, n = 7, R = sm ? Math.min(h * .37, w * .2) : h * .375, cx = sm ? w * .055 + R : w * .405, cy = sm ? h * .43 : h * .5, r0 = R * .2, ring = 13, q = TAU / n, gap = .05, col = r => ({ Red: K.red, Amber: K.touch, Green: K.green })[r];
  const A = i => -TAU / 4 + q * (i - .07);
  for (const z of [1 / 3, 2 / 3, 1]) ink(c, K.g3, 1, .8, () => c.arc(cx, cy, mix(r0, R, z), 0, TAU * out(t, 0, 1.1)));
  WHEEL.forEach(([name, what, rate, far], i) => {
    const a0 = A(i) + gap, a1 = A(i) + q - gap, m = Math.round(ring * far), s0 = .4 + i * .13; ink(c, K.g3, 1, .8 * out(t, 0, 1), () => line(c, cx + Math.cos(A(i)) * r0, cy + Math.sin(A(i)) * r0, cx + Math.cos(A(i)) * R, cy + Math.sin(A(i)) * R));
    for (let j = 0; j <= m; j++) { const s = io(t, s0 + j * .07, s0 + .5 + j * .07), r = mix(r0, R, j / ring), mid = (a0 + a1) / 2; if (s > 0) ink(c, col(rate), j === m ? 2.4 : 1.3, j === m ? 1 : mix(.35, .95, j / m), () => c.arc(cx, cy, r, mix(mid, a0, s), mix(mid, a1, s))) }
  });
  const X = sm ? w * .53 : w * .685, H = sm ? h * .225 : h * .21, y0 = h * .5 - H * 1.5, lab = i => io(t, 1.4 + i * .22, 2 + i * .22);
  for (let i = 0; i < 4; i++) { const [name, what, rate, far] = WHEEL[i], y = y0 + H * i, a = lab(i), mid = A(i) + q / 2, r = mix(r0, R, Math.round(ring * far) / ring), px = cx + Math.cos(mid) * r, py = cy + Math.sin(mid) * r, ex = X - f * .7, ey = y - f * .1;
    if (!sm) ink(c, K.g2, 1, a * .9, () => { c.moveTo(px, py); c.lineTo(mix(px, ex, .62), ey); c.lineTo(ex, ey) }); if (!sm) dot(c, px, py, 2.4, col(rate), a);
    dot(c, X + f * .35, y - f * .1, f * .35, col(rate), a); word(c, name, X + f * 1.15, y + f * .25, f, K.ink, { a }); word(c, what, X, y + f * 1.5, f, K.g1, { a }) }
  if (sm) { const y = h * .93, a = lab(4); dot(c, w * .055 + f * .35, y - f * .34, f * .35, K.green, a); word(c, 'The other 3: green', w * .055 + f * 1.15, y, f, K.g1, { a }) }
  else [6, 5, 4].forEach((i, k) => { const [name, , rate, far] = WHEEL[i], y = h * .5 + (k - 1) * h * .25, a = lab(4 + k * .5), mid = A(i) + q / 2, r = mix(r0, R, Math.round(ring * far) / ring), px = cx + Math.cos(mid) * r, py = cy + Math.sin(mid) * r, x = w * .055;
    c.font = `500 ${f}px Overpass, Arial, sans-serif`; const tw = c.measureText(name).width; ink(c, K.g2, 1, a * .9, () => { c.moveTo(px, py); c.lineTo(mix(px, x + tw + f * 1.8, .7), y - f * .1); c.lineTo(x + tw + f * 1.8, y - f * .1) }); rub(c, a, () => c.rect(x - 2, y - f * .95, tw + f * 1.7, f * 1.6)); dot(c, px, py, 2.4, K.green, a); dot(c, x + f * .35, y - f * .1, f * .35, K.green, a); word(c, name, x + f * 1.15, y + f * .25, f, K.ink, { a }) });
}

/* ---- safe: the documents stay inside a closed line and never move; the web search goes out and comes back beside it */
function safe(c, w, h, t, K) {
  const f = size(w), k = keep(t), cx = w * .275, cy = h * .44, R = w * .205, sw = w * .115, sh = sw * 1.36, d = w * .021, o = cy - h * .045;
  soft(c, cx, cy, R * .95, R * .95, K.ink, k * io(t, .6, 1.4));
  globe(c, DOTS, cx, cy, R, t, 0, .3 + t * .12, (x, y, z, a, nx, ny) => { const v = sun(nx, ny, z), q = clamp((Math.hypot(x - cx, y - cy) / R - .62) / .34); dot(c, x, y, R * mix(.014, .022, v), tone(K, v), a * q * mix(.35, 1, clamp(z + .6))) });
  const sheet = (x, y) => () => { c.moveTo(x, y); c.lineTo(x + sw - d, y); c.lineTo(x + sw, y + d); c.lineTo(x + sw, y + sh); c.lineTo(x, y + sh); c.closePath() };
  for (let i = 2; i >= 0; i--) { const p = sheet(cx - sw / 2 + (i - 1) * d, o - sh / 2 - (i - 1) * d); rub(c, 1, p); ink(c, [K.ink, K.g1, K.g2][i], 1.25, 1, p) }
  const X = cx - sw / 2 - d, Y = o - sh / 2 + d; ink(c, K.g1, 1, 1, () => [.55, .72, .72, .5, .72].forEach((l, i) => line(c, X + sw * .14, Y + sh * (.24 + i * .14), X + sw * (.14 + l), Y + sh * (.24 + i * .14))));
  const s = out(t, 0, 1.3); ink(c, K.g1, 1, k * .9, () => { if (s > 0) { c.arc(cx, cy, R * 1.06, TAU * .25, TAU * (.25 + s)); if (s === 1) c.closePath() } });
  // web search: out, round, back
  const r = w * .115, X2 = w * .82, g = w * .02, a0 = cx + R + w * .035, b = Math.asin(g / r), xe = X2 - Math.cos(b) * r, l1 = xe - a0, l2 = r * (TAU - 2 * b), all = 2 * l1 + l2, q = io(t, 1.2, 3) * all, go = t > 3.6 ? io((t - 3.6) % 4.6, .3, 3.6) * all : q;
  const at = z => z < l1 ? [a0 + z, cy - g] : z < l1 + l2 ? [X2 + r * Math.cos(Math.PI + b + (z - l1) / r), cy + r * Math.sin(Math.PI + b + (z - l1) / r)] : [xe - (z - l1 - l2), cy + g];
  ink(c, K.g1, 1.25, k, () => { if (q > 0) { c.moveTo(a0, cy - g); c.lineTo(a0 + Math.min(q, l1), cy - g); if (q > l1) c.arc(X2, cy, r, Math.PI + b, Math.PI + b + Math.min(q - l1, l2) / r); if (q > l1 + l2) c.lineTo(...at(q)) } });
  { const e = io(t, 1.8, 2.7); if (e > 0) ink(c, K.g2, 1, k, () => { // globe: one meridian, two parallels
    c.ellipse(X2, cy, r * .42, r, 0, -Math.PI / 2, -Math.PI / 2 + TAU * e);
    for (const v of [-1, 1]) { const y = cy + v * r * .5, m = r * Math.sqrt(.75) * e; c.moveTo(X2 - m, y); c.quadraticCurveTo(X2, y + v * r * .14 * e, X2 + m, y) } }) }
  dot(c, ...at(go), 4.5, K.touch, k * io(t, 1, 1.3));
  c.font = `500 ${f}px Overpass, Arial, sans-serif`; const yw = c.measureText('Your documents').width; rub(c, 1, () => c.roundRect(cx - yw / 2 - 7, cy + R * .72 - f * 1.05, yw + 14, f * 1.55, 6)); word(c, 'Your documents', cx, cy + R * .72, f, K.ink, { al: 'center' });
  word(c, 'Stored in Germany', cx, cy + R + f * 2.1, f, K.g1, { al: 'center', a: io(t, .8, 1.4) * k }); word(c, 'Web search', X2, cy + R + f * 2.1, f, K.g1, { al: 'center', a: io(t, 1.6, 2.2) * k });
}

/* ---- the sphere around the documents. Same dots and same light as dots.js, drawn in 2D: loose dots come together, then turn slowly */
const G = Math.PI * (3 - Math.sqrt(5));
const ball = (n, sd = 7) => { const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647; return [...Array(n)].map((_, i) => { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y); return [Math.cos(i * G) * r, y, Math.sin(i * G) * r, rnd(), rnd()] }) };
const DOTS = ball(760);
/* one sphere at cx, cy. lit(n) gives 0 to 1; mark(x, y, tone, alpha, y of the dot) draws it */
function globe(c, P, cx, cy, R, t, t0, spin, draw) {
  const e = io(t, t0, t0 + 2.5), g = spin - 1.5 * (1 - e), cg = Math.cos(g), sg = Math.sin(g), tl = .24, ct = Math.cos(tl), st = Math.sin(tl);
  P.map(([x, y, z, a, b]) => { const s = io(t, t0 + a * .8, t0 + 1.7 + a * .8), X = x * cg + z * sg, Z = -x * sg + z * cg, Y = y * ct - Z * st, V = y * st + Z * ct, k = 1 + (1 - s) * (.3 + .45 * b); return [X * k, Y * k, V, s, X, Y, y] }).sort((p, q) => p[2] - q[2])
    .forEach(([x, y, z, s, nx, ny, lat]) => draw(cx + x * R, cy - y * R, z, clamp(s * 1.5), nx, ny, lat));
}
const sun = (x, y, z) => { const d = Math.max(0, x * -.52 + y * .68 + z * .52) / 1.0; return clamp(.24 + .6 * d + .62 * d ** 8 + .2 * (1 - Math.abs(z)) ** 4) };
const tone = (K, v) => K === THEME.light ? blend(K.ink, K.g2, v) : blend(K.g3, K.ink, v); // the side in the light is the paler one on both grounds
if (document.fonts) { document.fonts.load('500 14px Overpass'); document.fonts.load('400 28px Newsreader', '£1.4mx') }
const pic = (f, alt, ratio = 3 / 2) => ({ ratio, end: END, rest: REST, alt, draw(c, w, h, t, theme) { c.globalAlpha = 1; c.clearRect(0, 0, w, h); c.lineCap = 'butt'; c.lineJoin = 'round'; f(c, w, h, t, THEME[theme] || THEME.light); c.globalAlpha = 1 } });

/* management's plan, checked: what was earned is solid, the plan is dashed, our estimate is dotted inside its range. No figures */
function check(c, w, h, t, K) {
  const f = size(w), sm = w < 400, x0 = w * .055, x1 = Math.min(w * .72, w * .93 - f * 8.9), base = h * .80, T = mix(x0, x1, .36), H = h * .62, past = [.20, .235, .225, .285, .33], X = i => mix(x0 + w * .015, T, i / 4), Y = v => base - v * H;
  const g1 = out(t, 0, 1), g2 = io(t, .8, 1.9), g3 = io(t, 1.5, 2.6), hi = u => .33 + .67 * u ** 1.25, mid = u => .33 + .30 * u ** 1.05, up = u => .33 + .40 * u, lo = u => .33 + .17 * u ** .9, P = (fn, u) => [mix(T, x1, u), Y(fn(u))];
  for (let i = 0; i < 5; i++) ink(c, K.g3, 1, .55, () => line(c, x0, Y(i * .25), x1, Y(i * .25)));
  ink(c, K.g2, 1, .5, () => { for (let i = 0; i < 5; i++) if (X(i) <= mix(x0, T, g1) + 1) for (let j = 0; j < past[i] * 34; j++) { const y = base - (j + .5) * H / 34; if (y > Y(past[i])) line(c, X(i) - w * .014, y, X(i) + w * .014, y) } });
  ink(c, K.ink, 2, 1, () => { const q = g1 * 4; for (let i = 0; i <= Math.floor(q); i++) c[i ? 'lineTo' : 'moveTo'](X(i), Y(past[i])); const i = Math.floor(q); if (i < 4) c.lineTo(mix(X(i), X(i + 1), q - i), Y(mix(past[i], past[i + 1], q - i))) });
  past.forEach((v, i) => dot(c, X(i), Y(v), 3, K.ink, clamp(g1 * 5 - i)));
  if (g3) for (let i = 0; i <= 14; i++) { const z = i / 14, fn = u => mix(lo(u), up(u), z); ink(c, fade(c, T, x1, clear(K.g1, .05), K.g1), .9, .75, () => { for (let j = 0; j <= 24; j++) c[j ? 'lineTo' : 'moveTo'](...P(fn, j / 24 * g3)) }) }
  const path = (fn, g) => { for (let j = 0; j <= 40; j++) c[j ? 'lineTo' : 'moveTo'](...P(fn, j / 40 * g)) };
  if (g2) { c.setLineDash([7, 5]); ink(c, K.ink, 1.6, 1, () => path(hi, g2)); c.setLineDash([]); mark(c, ...P(hi, g2), 5, 'r', K.ink) }
  if (g3) { c.setLineDash([.01, 5]); c.lineCap = 'round'; ink(c, K.touch, 3, 1, () => path(mid, g3)); c.setLineDash([]); c.lineCap = 'butt'; dot(c, ...P(mid, g3), 4.5, K.touch, 1) }
  ink(c, K.g2, 1, .8, () => line(c, T, Y(1.02), T, base)); ink(c, K.ink, 1.5, 1, () => line(c, x0, base, x1, base));
  const L = x1 + w * .035, a = io(t, 1.7, 2.3), b = io(t, 2.4, 3), y1 = Y(1), y2 = Y(.63);
  word(c, 'Management’s plan', L, y1 + f * .3, f, K.ink, { a }); word(c, 'Ambitious', L, y1 + f * 1.6, f, K.touch, { a: b }); word(c, 'Our estimate', L, y2 + f * .3, f, K.ink, { a: b }); word(c, 'and its range', L, y2 + f * 1.6, f, K.g1, { a: b });
  { const a = io(t, .5, 1.1), s = sm ? 'Filed' : 'Filed accounts', y = Y(.33) - f * 1.5; c.font = `500 ${f}px Overpass, Arial, sans-serif`; const tw = c.measureText(s).width; rub(c, a, () => c.rect(x0 - 2, y - f, tw + 8, f * 1.35)); word(c, s, x0, y, f, K.ink, { a }) } word(c, 'Today', T, base + f * 1.6, f, K.ink, { al: 'center' }); word(c, 'Year 5', x1, base + f * 1.6, f, K.g1, { al: 'right' });
}
/* growth plan, flat: 3 steps between today's profit and year 5. The last column is made of the same 4 parts. No figures */
function steps(c, w, h, t, K) {
  const f = size(w), sm = w < 400, base = Math.round(h * .85) + .5, U = h * .62, L = w * .055, Z = w * .945, C = w * .185, S = w * .115, G = (Z - L - 2 * C - 3 * S) / 4, N = 50, u = U / N, lv = [0, 26, 36, 41, 50];
  const X = [L, L + C + G, L + C + 2 * G + S, L + C + 3 * G + 2 * S, Z - C], W = [C, S, S, S, C], nm = ['New customers', 'Prices', 'New products'];
  const rows = (x, W, from, to, a, b, col, lw, al) => { for (let i = from; i < to; i++) { const z = (i - from) / (to - from) * .5 * (b - a), s = io(t, a + z, b - .5 * (b - a) + z), y = base - (i + .5) * u; if (s > 0) ink(c, col, lw, al(i), () => line(c, x, y, mix(x, x + W, s), y)) } };
  const low = i => .28 + .72 * (i / lv[1]); // the part that is there today fades towards the ground
  for (let i = 1; i < 4; i++) { const e = io(t, .7 + i * .35, 1.5 + i * .35), y = base - lv[i] * u; c.setLineDash([2, 4]); ink(c, K.g2, 1, .9, () => { if (e > 0) line(c, X[i - 1] + W[i - 1], y, mix(X[i - 1] + W[i - 1], X[4], e), y) }); c.setLineDash([]) }
  rows(X[0], C, 0, lv[1], 0, 1.2, K.g1, 1.1, low);
  ink(c, K.ink, 1.6, out(t, .7, 1.2), () => line(c, X[0], base - lv[1] * u, X[0] + C, base - lv[1] * u));
  for (let g = 1; g < 4; g++) { const a = .7 + g * .35, lo = base - lv[g] * u, hi = base - lv[g + 1] * u;
    soft(c, X[g] + S / 2, (lo + hi) / 2, S * .7, (lo - hi) * .8, K.touch, 1.4 * io(t, a, a + .8)); rows(X[g], S, lv[g], lv[g + 1], a, a + .8, K.touch, 1.4, () => 1);
    word(c, nm[g - 1], X[g] + S, hi - f * .7, f, K.ink, { a: io(t, a + .4, a + .9), al: 'right' }) }
  rows(X[4], C, 0, lv[1], 1.9, 2.6, K.g1, 1.1, low);
  for (let g = 1; g < 4; g++) rows(X[4], C, lv[g], lv[g + 1], 2.1 + g * .15, 2.7 + g * .15, K.touch, 1.4, () => 1);
  ink(c, K.ink, 2, io(t, 2.7, 3.1), () => line(c, X[4], base - U, X[4] + C, base - U));
  ink(c, K.ink, 1.5, 1, () => line(c, L, base, Z, base));
  word(c, sm ? 'Today' : 'Profit today', L, base - lv[1] * u - f * .7, f, K.ink, { a: io(t, .7, 1.2) }); word(c, sm ? 'Year 5' : 'Profit in year 5', Z, base - U - f * .7, f, K.ink, { a: io(t, 2.7, 3.2), al: 'right' });
  word(c, 'Verified', L, base + f * 1.6, f, K.g1); word(c, 'Our estimate', Z, base + f * 1.6, f, K.g1, { al: 'right' });
}
/* A. the market as a landscape: each hill is a part of the market, gold is where it grows */
const HILLS = [['Large chains', .22, .50, .15, .20, .74, .80], ['Small shops', .49, .80, .10, .13, .46, .54], ['Online shops', .78, .46, .13, .20, .40, 1.06]]; // name, u, v, spread u, spread v, height today, in 5 years
function landA(c, w, h, t, K) {
  const f = size(w), go = io(t, 1.1, 2.6), up = out(t, 0, 1.2), R = 46, C = 96, gold = rgb(K.touch);
  const g = (H, u, v) => Math.exp(-(((u - H[1]) / H[3]) ** 2 + ((v - H[2]) / H[4]) ** 2) / 1.6);
  const wave = (u, v) => .018 * Math.sin(u * 13 + v * 5) + .014 * Math.sin(v * 17 - u * 7);
  const P = (u, v, z) => { const d = v ** 1.15; return [w * (.5 + (u - .5) * mix(.74, 1.02, d)), h * (mix(.50, .90, d) - z * .335 * mix(.86, 1.04, d))] };
  for (let r = 0; r <= R; r++) { const v = r / R, a = [], b = []; for (let i = 0; i <= C; i++) { const u = i / C; let z = wave(u, v) + .03, e = 0; for (const H of HILLS) { const q = g(H, u, v); z += q * mix(H[5], H[6], go); e += q * (H[6] - H[5]) * go } const ed = (x => x * x * (3 - 2 * x))(clamp(Math.min(u, 1 - u) * 5)) * clamp(Math.min(v, 1 - v) * 9 + .12); a.push(P(u, v, z * up * ed)); b.push([clamp(e * 1.9), ed]) }
    rub(c, 1, () => { a.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.lineTo(a[C][0], a[C][1] + h * .2); c.lineTo(a[0][0], a[0][1] + h * .2); c.closePath() });
    for (let i = 0; i < C; i++) { const sl = clamp(.5 + (a[i][1] - a[i + 1][1]) / (w / C) * .62), e = b[i][0], col = blend(blend(K.g3, K.ink, .25 + .75 * sl), K.touch, clamp(e * 1.25)); ink(c, col, mix(.8, 1.25, Math.max(sl, e)), (.25 + .75 * v) * clamp(b[i][1] * 1.4), () => line(c, ...a[i], a[i + 1][0] + .4, a[i + 1][1])) } }
  HILLS.forEach((H, i) => { const z = mix(H[5], H[6], go) + .05, p = P(H[1], H[2], z * up), a = io(t, 2 + i * .2, 2.6 + i * .2), y = p[1] - h * .085; ink(c, K.g1, 1, a, () => line(c, p[0], p[1] - 3, p[0], y + 4)); c.font = `500 ${f}px Overpass, Arial, sans-serif`; const tw = c.measureText(H[0]).width; if (i === 1) rub(c, a * .9, () => c.roundRect(p[0] - tw / 2 - 5, y - f * 1.35, tw + 10, f * 1.5, 5)); dot(c, p[0], p[1] - 1, 2.6, i === 2 ? K.touch : K.ink, a); word(c, H[0], p[0], y - f * .3, f, K.ink, { a, al: 'center' }) });
  const y = h - f * .85; ink(c, K.touch, 2, 1, () => line(c, w * .055, y - f * .35, w * .055 + f * 1.5, y - f * .35)); word(c, w < 400 ? 'Growth, next 5 years' : 'Growth in the next 5 years', w * .055 + f * 2.1, y, f, K.g1);
}
window.PICS = {
    market: pic(landA, 'The market as a landscape. Each hill is a part of the market: large chains, small shops and online shops. The gold shows the growth in the next 5 years, most of it in online shops.'),
  competitors: pic(competitors, 'Map of price against product. Northwind has the higher price and the better product; one competitor is catching up.'),
  plan: pic(steps, 'Profit today, then 3 steps that add to it, new customers, prices and new products, up to our estimate of the profit in year 5.'),
  return: pic(ret, 'What your money could become after 5 years: one line for our case, and a lower one if growth stalls.'),
  evidence: pic(check, 'Profit in the filed accounts up to today, then 2 paths to year 5: management’s plan, marked ambitious, and our own estimate with its range, which is lower.'),
  customers: pic(customers, 'Revenue by customer, as strands: one thick strand for the largest customer and many thin ones for the smaller customers, gathered into one bundle.', 4 / 3),
  swot: pic(swot, 'Four quadrants. Strengths: better product than its rivals. Weaknesses: one large customer. Opportunities: more online shops. Threats: a rival catching up.', 4 / 3),
  risks: pic(risks, 'A wheel with one part for each of the 7 domains. The further a part reaches, the more serious the risk. Red: commercial, a key customer at risk. Amber: legal and tax, a contract to check; technology, an old system to replace; management, no head of sales yet. Green: financial, operations and product.', 4 / 3),
  safe: { ...pic(safe, 'Your documents sit inside a closed line and are stored in Germany. A separate line, our web search, goes out and comes back without touching them.', 4 / 3), loop: 1 }
};
})();
