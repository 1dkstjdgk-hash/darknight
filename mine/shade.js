// The people of the empty mountain: dark figures told apart by what they wear, with light only along their edges. Blades are drawn on top and stay bright.
// The bones are the ones of the game (figure.js), so every pose and every blow is where the rules think it is.
import { bones } from '../figure.js';
import { KIND } from '../sim.js';
const { sin, cos, PI, hypot, min, max, atan2, ceil } = Math, clamp = (v, a, b) => min(b, max(a, v)), lerp = (a, b, t) => a + (b - a) * t, css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`, mixc = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const SZ = 620, OX = 300, OY = 430, cv = () => document.createElement('canvas'), pool = new Map(), edge = cv(), hold = cv();

// ---- cloth: points that hang from a place on the body and lag behind it
const strands = new Map();
function strand(id, n, seg, ax, ay, dt, wind, heavy = 1) {
  let q = strands.get(id); if (!q || q.length !== n || hypot(q[0].x - ax, q[0].y - ay) > 240) strands.set(id, q = Array.from({ length: n }, (_, i) => ({ x: ax - i * 2, y: ay + i * seg, px: ax - i * 2, py: ay + i * seg })));
  q.k ??= strands.size * 1.7; const now = performance.now() / 1000, steps = clamp(ceil(dt / .012), 1, 4), h = min(dt, .05) / steps; for (let s = 0; s < steps; s++) { q[0].x = ax; q[0].y = ay; for (let i = 1; i < n; i++) { const p = q[i], vx = (p.x - p.px) * .965, vy = (p.y - p.py) * .965; p.px = p.x; p.py = p.y; p.x += vx + wind * (i / n) * h * h * 6 * (1 + .7 * sin(now * 3.1 - i * .9 + q.k)); p.y += vy + 1500 * heavy * h * h; if (p.y > -3) { p.y = -3; p.px = lerp(p.px, p.x, .5); } } for (let k = 0; k < 4; k++) for (let i = 1; i < n; i++) { const a = q[i - 1], b = q[i], dx = b.x - a.x, dy = b.y - a.y, d = hypot(dx, dy) || 1, m = (d - seg) / d; if (i === 1) { b.x -= dx * m; b.y -= dy * m; } else { a.x += dx * m * .5; a.y += dy * m * .5; b.x -= dx * m * .5; b.y -= dy * m * .5; } } } return q;
}
export const forget = () => strands.clear();

// ---- shapes
/** A limb without joints: one smooth shape through its bones. */
function tube(x, P, R, col) {
  const Q = [P[0], ...P, P.at(-1)], pts = []; for (let i = 1; i < Q.length - 2; i++) for (let k = 0; k < 8; k++) { const t = k / 8, t2 = t * t, t3 = t2 * t, [a, b, d, e] = [Q[i - 1], Q[i], Q[i + 1], Q[i + 2]], f = j => b[j] * (2 * t3 - 3 * t2 + 1) + (d[j] - a[j]) * .4 * (t3 - 2 * t2 + t) + d[j] * (3 * t2 - 2 * t3) + (e[j] - b[j]) * .4 * (t3 - t2); pts.push([f(0), f(1), lerp(R[i - 1], R[i], t)]); } pts.push([...P.at(-1), R.at(-1)]);
  const L = [], M = []; pts.forEach((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; L.push([p[0] + nx * p[2], p[1] + ny * p[2]]); M.push([p[0] - nx * p[2], p[1] - ny * p[2]]); });
  x.fillStyle = col; x.beginPath(); L.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); M.reverse().forEach(p => x.lineTo(...p)); x.fill(); x.beginPath(); x.arc(P[0][0], P[0][1], R[0], 0, 7); x.fill(); x.beginPath(); x.arc(P.at(-1)[0], P.at(-1)[1], R.at(-1), 0, 7); x.fill(); return L;
}
/** A closed shape with soft corners. */
function blob(x, pts, col) { const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; x.fillStyle = col; x.beginPath(); x.moveTo(...m(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) { const e = m(pts[i], pts[(i + 1) % n]); x.quadraticCurveTo(...pts[i], ...e); } x.fill(); }
const poly = (x, pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.fill(); };
/** A strip of cloth along a strand. torn: its end hangs in threads. */
function strip(x, P, w, col, torn) { const L = [], R = []; P.forEach((p, i) => { const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, k = w(i / (P.length - 1)); L.push([p[0] + nx * k, p[1] + ny * k]); R.push([p[0] - nx * k, p[1] - ny * k]); }); const A = L.at(-1), B = R.at(-1), U = P.at(-2), E = P.at(-1), d = hypot(E[0] - U[0], E[1] - U[1]) || 1, ux = (E[0] - U[0]) / d, uy = (E[1] - U[1]) / d, end = torn ? [[.12, 9], [.28, -5], [.46, 12], [.62, -3], [.8, 8], [.92, -4]].map(([t, l]) => [lerp(A[0], B[0], t) + ux * l, lerp(A[1], B[1], t) + uy * l]) : []; poly(x, [...L, ...end, ...R.reverse()], col); }
function foot(x, a, k, up, col, big = 1) { const t = atan2(a[1] - k[1], a[0] - k[0]) - PI / 2, r = up > 3 ? clamp(t * .8 + up * .012, -.5, 1.1) : 0; x.save(); x.translate(a[0], a[1]); x.rotate(r); x.scale(big, big); x.fillStyle = col; x.beginPath(); x.moveTo(-6.5, -7); x.quadraticCurveTo(-8.5, 2, -7, 7.4); x.lineTo(15, 7.4); x.quadraticCurveTo(17, 2.6, 9, 1); x.quadraticCurveTo(5, -1, 5.5, -7); x.fill(); x.restore(); }
/** The head from the side. */
const FACE = [[-1, -16.5], [6, -15.5], [10.4, -10.5], [11.2, -5.4], [12.2, -3], [15.4, 2.4], [12.2, 4], [12.6, 6.4], [11.8, 8.4], [11.4, 12], [7, 14.6], [1, 12], [-4, 15], [-10, 11], [-13, 1], [-11.6, -9], [-7, -15]];

const WHO = {
  // the gatekeeper: a worn short coat with a torn edge, a scarf, hair that nobody combs
  naru: { coat: 29, torn: 1, hair: 1, scarf: 1 },
  // the swordmaster: a wide hat with a long feather, white hair, a coat down to the boots
  ash: { coat: 60, long: 1, hat: 1, slim: 1 },
  miner: { coat: 21, cap: 1, bulk: 1 }, guard: { coat: 24, helm: 1, cloak: 1 },
};
function body(x, f, B, W, C, D, dt, wor, inv) {
  const { hip, kA, aA, kB, aB, el, hand, sh, sb, eb, hb, head, ha, at } = B, p = f.pose, id = f.id, wind = (f.wind ?? -60) - f.dir * 120, slim = W.slim ? .9 : W.bulk ? 1.22 : 1, tail = (k, n, s, a, h, w = 1) => strand(id + k, n, s, ...wor(a), dt, wind * w, h).map(q => inv(q)), y1 = (a, b, y) => { const t = clamp((y - a[1]) / ((b[1] - a[1]) || 1), 0, 1.25); return lerp(a[0], b[0], t); };
  const back = mixc(C, [0, 0, 0], .34), skirt = hip[1] + W.coat; let T = null;
  if (W.cloak) strip(x, tail('cloak', 7, 15, at(-8, -54), .9), t => 11 + t * 13, css(back));
  if (W.long) { T = tail('coat', 7, 13.5, at(-8, -14), .8, 1.5); strip(x, T, t => 11 + t * 11, css(back)); }
  tube(x, [[hip[0] - 4, hip[1] + 2], kB, aB], [11 * slim, 8.2 * slim, 5.4], css(back)); foot(x, aB, kB, p.yb + p.up, css(back)); tube(x, [sb, eb, hb], [7.4 * slim, 6 * slim, 3.9], css(back)); x.beginPath(); x.arc(hb[0], hb[1], 4.5, 0, 7); x.fill();
  if (W.hat) { const q = tail('hair', 6, 8, [head[0] - 9 * cos(ha), head[1] - 9 * sin(ha) + 5], .7); strip(x, q, t => 5.4 * (1 - t * .6) + 1.4, '#aebccd'); }
  tube(x, [[hip[0] + 4, hip[1] + 2], kA, aA], [11.4 * slim, 8.4 * slim, 5.6], css(C)); foot(x, aA, kA, p.ya + p.up, css(C));
  // the coat covers shoulders, back and the upper legs in one shape
  const sk = (o, dx) => { const a = y1([hip[0] + 4, hip[1]], kA, skirt), b = y1([hip[0] - 4, hip[1]], kB, skirt); return o > 0 ? max(a, b) + dx : min(a, b) - dx; }, b = W.bulk ? 4 : 0, fy = W.long ? min(-15 - p.up, skirt + 12) : skirt; const hemB = [W.long ? min(sk(-1, 9), hip[0] - 25) : min(sk(-1, 11), hip[0] - 18), fy + 1], hemF = [W.long ? max(sk(1, 5), hip[0] + 16) : max(sk(1, 9), hip[0] + 17), fy - (W.long ? 6 : 2)];
  const top = [at(3, -66), at(-6, -62), at(-13 - b, -51), at(-14 - b, -30), at(-10 - b * .7, -8)], front = [at(10 + b * .6, -8), at(11.5 + b, -30), at(10.5 + b * .5, -50), at(6, -62)];
  const hem = W.torn ? [[0, 2], [.13, -7], [.22, 5], [.36, -4], [.47, 7], [.6, -6], [.74, 4], [.86, -5], [1, 1]] : W.long ? [[0, 3], [.5, 1], [1, -2]] : [[0, 1], [.5, 3], [1, 0]]; blob(x, [...top, at(-12 - b, 2), at(12 + b, 2), ...front], css(C)); poly(x, [at(-11.5 - b, -12), ...hem.map(([t, o]) => [lerp(hemB[0], hemF[0], t), lerp(hemB[1], hemF[1], t) + o]), at(11 + b, -12)], css(C)); x.strokeStyle = css(mixc(C, [0, 0, 0], .5)); x.lineWidth = 4.4; x.beginPath(); x.moveTo(...at(-11.5 - b, -7)); x.quadraticCurveTo(...at(0, -3), ...at(11 + b, -8)); x.stroke();
  if (W.long) { x.lineWidth = 1.6; x.beginPath(); x.moveTo(...at(7, -46)); x.quadraticCurveTo(...at(8, -18), lerp(hemB[0], hemF[0], .74), hemF[1]); x.stroke(); }
  // neck and head
  tube(x, [at(0, -56), [head[0] - 3 * sin(ha), head[1] + 6]], [8, 6.4], css(C)); x.save(); x.translate(head[0], head[1]); x.rotate(ha * .9); const s = W.hat ? .86 : .9; x.scale(s, s); blob(x, FACE, css(C));
  if (W.hair) { poly(x, [[-3, -18], [3, -24], [5, -18], [11, -19.5], [10.6, -12], [13, -7.5], [8, -8.5], [2, -9], [-3, -2], [-6, 6], [-9, 12], [-12, 17], [-13.6, 9], [-20, 11], [-16, 3], [-22, 0], [-16.4, -5], [-21, -12], [-14, -13], [-14.5, -21], [-8, -18], [-7, -25]], css(C)); }
  if (W.hat) { blob(x, [[-31, -6], [-27, -12], [-12, -13.5], [-12, -25], [-7, -29], [6, -28], [9.5, -24], [10, -13.5], [24, -12], [33, -4.5], [29, -6.4], [10, -8], [-12, -6.5], [-26, -3.4]], css(C)); x.strokeStyle = css(D, .8); x.lineWidth = 1.5; x.beginPath(); x.moveTo(-11.5, -14.4); x.quadraticCurveTo(0, -11.8, 10, -14); x.stroke(); poly(x, [[-9, 8], [-15, 20], [6, 19], [13, 8], [5, 13], [-5, 13]], css(C)); }
  if (W.cap) { blob(x, [[-14, -5], [-14, -16], [-6, -22], [5, -21], [11, -14], [12, -9], [18, -6.5], [12, -5.5]], css(C)); poly(x, [[6, 8], [14, 6], [13, 14], [6, 21], [-2, 15]], css(C)); }
  if (W.helm) { blob(x, [[-21, -5.5], [-14, -9], [-12, -19], [-2, -25], [9, -19], [12, -9], [21, -5], [0, -4.4]], css(C)); }
  x.restore();
  if (W.scarf) { blob(x, [at(-11, -58), at(-8, -66), at(4, -68), at(11, -62), at(10, -54), at(0, -51), at(-9, -52)], css(mixc(C, D, .16))); strip(x, tail('scarf', 8, 6.6, at(-8, -58), .62, 1.5), t => 5.2 - t * 1.6, css(mixc(C, D, .16)), 1); }
  // the near arm, with a thin edge so that it does not drown in the coat
  const A = [[sh[0] - 1, sh[1] + 2], el, hand], under = A.map(([a, b]) => [a + 1.5, b + 3]); tube(x, under, [8.6 * slim, 7 * slim, 4.4], css(mixc(C, [0, 0, 0], .42))); tube(x, A, [8.4 * slim, 6.6 * slim, 4.1], css(mixc(C, D, .1))); x.beginPath(); x.arc(hand[0], hand[1], 4.7, 0, 7); x.fill();
  if (W.hat) { /* the feather */ const r = [head[0] - 7 * cos(ha) + 22 * sin(ha), head[1] - 7 * sin(ha) - 22 * cos(ha)], w = sin(performance.now() / 620) * 3 - clamp(f.vx * f.dir, -300, 300) * .03, e = [[0, 2], [-10, -24], [-46, -34 + w * .5], [-78, -18 + w * 2.2]], P = Array.from({ length: 23 }, (_, i) => { const t = i / 22, u = 1 - t, m = j => u * u * u * e[0][j] + 3 * u * u * t * e[1][j] + 3 * u * t * t * e[2][j] + t * t * t * e[3][j]; return [r[0] + m(0), r[1] + m(1)]; }); P.forEach((v, i) => { if (i < 2) return; const t = i / 22, l = (4 + 13 * sin(PI * Math.pow(t, .72))) * (i % 5 === 3 ? .72 : 1), a = atan2(v[1] - P[i - 1][1], v[0] - P[i - 1][0]); for (const o of [-1, 1]) { x.strokeStyle = o < 0 ? '#aebdcd' : '#cad7e4'; x.lineWidth = 3.1; x.lineCap = 'round'; x.beginPath(); x.moveTo(...v); x.quadraticCurveTo(v[0] + cos(a + o * .75) * l * .5, v[1] + sin(a + o * .75) * l * .5, v[0] + cos(a + o * .42) * l, v[1] + sin(a + o * .42) * l); x.stroke(); } }); x.strokeStyle = 'rgba(66,84,106,.8)'; x.lineWidth = .9; x.beginPath(); P.forEach((v, i) => i ? x.lineTo(...v) : x.moveTo(...v)); x.stroke(); }
  return B;
}

/** A long straight blade with a white edge. old: notched and dull. */
export function steel(x, X, Y, a, len, o = {}) {
  const w = o.old ? 3.5 : 3, dull = o.old ? .8 : 1; x.save(); x.translate(X, Y); x.rotate(a); if (o.sil) x.fillStyle = o.sil; else { const g = x.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#ffffff'); g.addColorStop(.42, css([196 * dull, 212 * dull, 230 * dull])); g.addColorStop(.5, css([118 * dull, 138 * dull, 162 * dull])); g.addColorStop(1, css([70, 86, 108])); x.fillStyle = g; }
  x.beginPath(); x.moveTo(8, -w); if (o.broken) { x.lineTo(len * .84, -w); x.lineTo(len * .9, -w * .1); x.lineTo(len, -w * .5); x.lineTo(len * .93, w * .5); x.lineTo(len * .8, w); x.lineTo(8, w); x.fill(); } else { if (o.old) { x.lineTo(len * .44, -w); x.lineTo(len * .46, -w * .2); x.lineTo(len * .49, -w); x.lineTo(len * .7, -w * .95); x.lineTo(len * .715, -w * .35); x.lineTo(len * .74, -w * .95); } x.lineTo(len - 17, -w * .86); x.quadraticCurveTo(len - 5, -w * .6, len + 2, w * .1); x.quadraticCurveTo(len - 8, w * .8, len - 20, w * .86); x.lineTo(8, w); x.fill(); }
  x.fillStyle = o.sil || '#0c121d'; x.fillRect(-16, -2.5, 24, 5); x.fillRect(5, o.old ? -9 : -11, 4.4, o.old ? 18 : 22); x.beginPath(); x.arc(-17, 0, 3.7, 0, 7); x.fill(); if (!o.sil) { x.fillStyle = 'rgba(190,210,232,.75)'; x.fillRect(5, o.old ? -9 : -11, 1.3, o.old ? 18 : 22); } x.restore();
}
function spear(x, X, Y, sil) { x.fillStyle = sil || '#111a28'; x.fillRect(X - 1.8, -196, 3.6, 196); x.fillStyle = sil || 'rgba(170,190,212,.5)'; x.fillRect(X - 1.8, -196, 1, 190); x.fillStyle = sil || '#c6d4e2'; x.beginPath(); x.moveTo(X, -226); x.lineTo(X + 6, -204); x.lineTo(X, -194); x.lineTo(X - 6, -204); x.fill(); }
function pick(x, X, Y, sil) { x.save(); x.translate(X, Y); x.rotate(-2.52); x.fillStyle = sil || '#121b29'; x.fillRect(-22, -2.3, 92, 4.6); x.strokeStyle = sil || '#1a2536'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(60, -29); x.quadraticCurveTo(76, 0, 60, 29); x.stroke(); if (!sil) { x.strokeStyle = 'rgba(200,216,234,.65)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(62, -29); x.quadraticCurveTo(78.5, 0, 62, 29); x.stroke(); } x.restore(); }

/** One person. e: { k device pixels for one unit, sil a flat colour or nothing, tint the colour of the body, cold [colour, strength, side], warm [colour, strength, side], wet strength of the mirror in the puddles } */
export function drawShade(c, glow, f, e, dt) {
  const W = WHO[f.who], z = f.z || KIND[f.kind]?.size || 1, k = min(e.k, 1.7), n = ceil(SZ * k), p = f.pose, B = bones(p), piv = -62 - p.up; let im = pool.get(f.id); if (!im) pool.set(f.id, im = cv()); for (const q of [im, edge, hold]) if (q.width !== n) q.width = q.height = n;
  const x = im.getContext('2d'), frame = q => { q.setTransform(k * z * f.dir, 0, 0, k * z, OX * k, OY * k); q.translate(0, piv); q.rotate(p.rot); q.translate(0, -piv); }; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, n, n); frame(x);
  const cc = cos(p.rot), ss = sin(p.rot), wor = ([a, b]) => { const dy = b - piv; return [f.x + (a * cc - dy * ss) * z * f.dir, (a * ss + dy * cc + piv) * z]; }, inv = q => { const a = (q.x - f.x) * f.dir / z, dy = q.y / z - piv; return [a * cc + dy * ss, -a * ss + dy * cc + piv]; };
  const C = e.tint || [17, 26, 46], D = e.cold?.[0] || [150, 178, 206]; if (f.carry === 'pick' && f.who === 'miner') pick(x, B.sb[0] - 2, B.sb[1] - 6, e.sil); if (f.sheath) { x.fillStyle = css(mixc(C, [0, 0, 0], .2)); for (let i = 0; i < f.sheath; i++) { x.save(); x.translate(...B.at(-2, -4 + i * 4)); x.rotate(2.5 - i * .15 + p.ln * .4); x.fillRect(-16, -2.3, 88, 4.6); x.restore(); } }
  body(x, f, B, W, C, D, dt, wor, inv); x.setTransform(1, 0, 0, 1, 0, 0);
  if (e.sil) { x.globalCompositeOperation = 'source-in'; x.fillStyle = e.sil; x.fillRect(0, 0, n, n); }
  else { // light from behind: what sticks out beyond the same shape moved a little
    x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, (OY - 180 * z) * k, 0, OY * k); g.addColorStop(0, css(mixc(C, D, .2), .55)); g.addColorStop(.45, css(C, 0)); g.addColorStop(1, 'rgba(4,7,14,.55)'); x.fillStyle = g; x.fillRect(0, 0, n, n);
    if (e.warm) { const s = e.warm[2], m = x.createLinearGradient((OX + s * 30) * k, 0, (OX - s * 8) * k, 0); m.addColorStop(0, css(e.warm[0], .42 * e.warm[1])); m.addColorStop(1, css(e.warm[0], 0)); x.fillStyle = m; x.fillRect(0, 0, n, n); }
    const q = edge.getContext('2d'), h = hold.getContext('2d'); h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = 'source-over'; h.clearRect(0, 0, n, n); h.drawImage(im, 0, 0); for (const [L, w, a] of [[e.cold, 1.1, .9], [e.cold, 3, .16], [e.cold, 6, .12], [e.warm, 1.3, 1], [e.warm, 2.6, .22]]) { if (!L || L[1] < .02) continue; q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, n, n); q.drawImage(hold, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = css(L[0]); q.fillRect(0, 0, n, n); q.globalCompositeOperation = 'destination-out'; q.drawImage(hold, -L[2] * w * k, (L === e.warm ? .15 : .75) * w * k); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = min(1, L[1] * a); x.drawImage(edge, 0, 0); x.globalAlpha = 1; }
    if (e.shine) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(200,222,240,${e.shine})`; x.fillRect(0, 0, n, n); }
    if (f.flash > 0) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(232,242,252,.45)'; x.fillRect(0, 0, n, n); }
  }
  const place = (q, s) => { q.save(); q.translate(f.x, 0); q.scale(1, s); q.drawImage(im, -OX, -OY, SZ, SZ); q.restore(); }; if (e.wet && !e.sil) { const a = c.globalAlpha; c.globalAlpha = a * e.wet; c.save(); c.translate(0, 9); place(c, -.62); c.restore(); c.globalAlpha = a; } place(c, 1);
  // what he holds
  const own = q => { q.save(); q.translate(f.x, 0); q.scale(z * f.dir, z); q.translate(0, piv); q.rotate(p.rot); q.translate(0, -piv); }, H = B.hand;
  if (f.armed) { own(c); steel(c, H[0], H[1], B.ang, f.len || 118, { old: f.who === 'naru', broken: f.broken, sil: e.sil }); c.fillStyle = e.sil || css(C); c.beginPath(); c.arc(H[0], H[1], 4.6, 0, 7); c.fill(); c.restore(); if (glow && !e.sil) { own(glow); glow.globalCompositeOperation = 'lighter'; glow.strokeStyle = 'rgba(170,200,236,.34)'; glow.lineWidth = 5; glow.beginPath(); glow.moveTo(H[0] + cos(B.ang) * 20, H[1] + sin(B.ang) * 20); glow.lineTo(H[0] + cos(B.ang) * (f.len || 118), H[1] + sin(B.ang) * (f.len || 118)); glow.stroke(); glow.restore(); } }
  if (f.who === 'guard' && !f.bare) { c.save(); c.translate(f.x, 0); c.scale(z * f.dir, z); spear(c, H[0], H[1], e.sil); c.fillStyle = e.sil || css(C); c.beginPath(); c.arc(H[0], H[1], 4.6, 0, 7); c.fill(); c.restore(); }
  // red or white just before a blow: the whole blade and the eyes
  if (f.omen > .02 && !e.sil) { const a = min(1, f.omen), col = f.omenWhite ? '240,248,255' : '255,44,26'; for (const [q, m] of [[c, 1], [glow, .9]]) { if (!q) continue; own(q); q.globalCompositeOperation = 'lighter'; q.lineCap = 'round'; if (f.armed) for (const [w, al] of [[13, .2], [6, .5], [2.2, 1]]) { q.strokeStyle = `rgba(${col},${al * a * m})`; q.lineWidth = w; q.beginPath(); q.moveTo(H[0] + cos(B.ang) * 9, H[1] + sin(B.ang) * 9); q.lineTo(H[0] + cos(B.ang) * (f.len || 118), H[1] + sin(B.ang) * (f.len || 118)); q.stroke(); } q.translate(B.head[0], B.head[1]); q.rotate(B.ha * .9); const E = q.createRadialGradient(9, -2, 0, 9, -2, 17); E.addColorStop(0, `rgba(${col},${.9 * a * m})`); E.addColorStop(.25, `rgba(${col},${.4 * a * m})`); E.addColorStop(1, `rgba(${col},0)`); q.fillStyle = E; q.fillRect(-10, -20, 38, 38); q.strokeStyle = `rgba(${f.omenWhite ? col : '255,190,170'},${a})`; q.lineWidth = 2; q.beginPath(); q.moveTo(6, -3); q.lineTo(12, -2); q.stroke(); q.restore(); } }
  if (f.who === 'miner' && f.lamp > 0 && !e.sil) { const [X, Y] = wor([B.head[0] + 11, B.head[1] - 12]); for (const q of [c, glow]) { if (!q) continue; q.save(); q.globalCompositeOperation = 'lighter'; const g = q.createRadialGradient(X, Y, 0, X, Y, q === c ? 46 : 20); g.addColorStop(0, `rgba(255,214,140,${.95 * f.lamp})`); g.addColorStop(.1, `rgba(255,180,90,${.5 * f.lamp})`); g.addColorStop(1, 'rgba(255,150,60,0)'); q.fillStyle = g; q.fillRect(X - 46, Y - 46, 92, 92); q.restore(); } }
}
