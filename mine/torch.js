// Their torches: a column that comes over the saddle of the mountain and along its face. The cut throws some of them down and stops the rest; then these climb down round the rocks.
const { sin, min, max, abs, floor, hypot } = Math, clamp = (v, a, b) => min(b, max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = q => q * q * (3 - 2 * q);
/** A number between 0 and 1 that belongs to torch i. */
const hash = (i, k = 1) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - floor(x); };
/** Where the mountain opens, see gash() in pit.js. */
const cutX = y => 1052 - 84 * (y / 660);
/** A way through points, asked by length. */
const way = P => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const all = L.at(-1); return { all, at: d => { d = clamp(d, 0, all); let i = 1; while (i < P.length - 1 && L[i] < d) i++; const t = (d - L[i - 1]) / (L[i] - L[i - 1]); return [lerp(P[i - 1][0], P[i][0], t), lerp(P[i - 1][1], P[i][1], t)]; } }; };
const ROAD = way([[596, 306], [560, 334], [574, 356], [640, 364], [704, 350], [770, 366], [842, 386], [912, 376], [985, 394], [1060, 384], [1140, 404], [1230, 396], [1330, 424]]), ROUND = way([[962, 388], [918, 414], [868, 426], [820, 448], [762, 458], [712, 482], [652, 494], [604, 520], [548, 540]]);
/** The first four see the gallery that has been cut open, and go in. */
const IN = 5, MOUTH = [999, 419], held = [];
let d0 = 0; const MEN = Array.from({ length: 34 }, (_, i) => { d0 += i % 5 === 0 ? 34 + hash(i, 1) * 22 : 12 + hash(i, 1) * 13; /* they go in small groups, not like beads on a string */ return { i, off: d0, dy: (hash(i, 2) - .5) * 13, phase: hash(i, 3) * 6.28, speed: 7 + hash(i, 4) * 2, size: .8 + hash(i, 5) * .5, fall: 170 + hash(i, 6) * 120, drift: (hash(i, 7) - .5) * 40 }; });

function flame(c, g, x, y, r, a, now, m) {
  const k = a * (.8 + .14 * sin(now * 13 + m.phase) + .06 * sin(now * 29 + m.i * 2.3)), lean = sin(now * 9 + m.phase) * r * .5; if (k <= .01) return; c.globalCompositeOperation = 'lighter'; for (const [R, al] of [[7, .07], [4.4, .11], [2.5, .2]]) { c.fillStyle = `rgba(255,66,22,${al * k})`; c.beginPath(); c.arc(x, y, r * R, 0, 7); c.fill(); }
  for (const [w, h, col] of [[1.25, 3.4, '255,92,26'], [.7, 2, '255,214,138']]) { c.fillStyle = `rgba(${col},${.95 * k})`; c.beginPath(); c.moveTo(x - r * w, y + r * .4); c.quadraticCurveTo(x - r * w, y - r, x + lean, y - r * h * (.9 + .2 * sin(now * 17 + m.phase))); c.quadraticCurveTo(x + r * w, y - r, x + r * w, y + r * .4); c.quadraticCurveTo(x, y + r * 1.3, x - r * w, y + r * .4); c.fill(); } c.globalCompositeOperation = 'source-over';
  if (g) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,74,26,${.5 * k})`; g.beginPath(); g.arc(x, y, r * 2.6, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }
}
/** s.torch: how far they have come, s.open: how far the mountain is open, s.cross: how far they are round the rocks. half: only those on this side of the cut. */
export function drawTorches(c, g, s, half) {
  const come = clamp(s.torch || 0, 0, 1); if (come <= .005) return; const now = s.now || 0, open = clamp(s.open || 0, 0, 1), cross = clamp(s.cross || 0, 0, 1), head = 60 + come * (ROAD.all - 40), gone = 220 + cross * (ROUND.all + 330); let rank = 0; if (open < .24) held.length = 0; c.save();
  for (const m of MEN) {
    const d = head - m.off; if (d < 0) continue; let [x, y] = ROAD.at(d); y += m.dy; const edge = cutX(y), dx = x - edge, side = dx <= 0 ? 'left' : 'right'; if (half && half !== side) continue; let a = clamp(d / 24, 0, 1) * clamp((ROAD.all - d) / 30, 0, 1), walk = 1;
    if (open > 0) {
      if (abs(dx) <= 74) { /* under his feet the mountain opens */ const p = clamp(open / .36, 0, 1); x += dx * .3 * p + m.drift * p; y += p * p * m.fall; a *= clamp(1.25 - p * 1.3, 0, 1); walk = 0; }
      else if (dx > 0) { const p = clamp(open / .3, 0, 1); x += p * 60; a *= 1 - p; }
      else { /* halted at the edge; then down the rocks, one group after the other */ const n = rank++, stop = ease(clamp(open * 1.8, 0, 1)), q = ROAD.at(lerp(d, min(d + 40, ROAD.all * .48 - n * 15), stop)); x = q[0]; y = q[1] + m.dy; walk = 1 - stop; if (n < IN && open > .24) { if (!held.some(h => h.m === m)) held.push({ m, n, x, y }); continue; } const e = n < IN ? 0 : gone - 220 - (m.off - MEN[0].off) * .8 + 60; if (cross > 0 && e > 0) { const t = ROUND.at(min(e, ROUND.all - (n - IN) * 17)), u = ease(clamp(e / 70, 0, 1)); x = lerp(x, t[0], u); y = lerp(y, t[1] + m.dy * .6, u); walk = 1; } }
    }
    man(c, s.sil ? null : g, s, m, x, y, a, walk);
  }
  c.restore();
}
/** Those who have seen it, drawn over both halves. at: where the edge of the gallery is now. */
export function drawInto(c, g, s, at) {
  for (const h of held) { const u = clamp((s.open - .25 - h.n * .045) / .24, 0, 1), W = way([[at[0] + h.x - MOUTH[0], at[1] + h.y - MOUTH[1]], [at[0] - 26, at[1] - 9], [at[0], at[1] - 1], [at[0] + 36, at[1] - 1]]), [x, y] = W.at(u * W.all); man(c, g, s, h.m, x, y, clamp((1 - u) * 7, 0, 1), u > 0 ? 1 : 0); }
}
function man(c, g, s, m, x, y, a, walk) {
  const now = s.now || 0; if (a <= .02) return; const Z = 1.25 * m.size, step = now * m.speed + m.phase, bob = abs(sin(step)) * 1.6 * walk, Y = y - bob, leg = sin(step) * 2.2 * walk; c.strokeStyle = c.fillStyle = `rgba(6,10,18,${.92 * a})`; c.lineWidth = 1.5 * Z; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - leg, y); c.lineTo(x, Y - 5 * Z); c.lineTo(x + leg, y); c.moveTo(x, Y - 5 * Z); c.lineTo(x + .6, Y - 10 * Z); c.moveTo(x, Y - 9 * Z); c.lineTo(x + 4 * Z, Y - 12.5 * Z); c.stroke(); c.beginPath(); c.arc(x + .8, Y - 12 * Z, 1.7 * Z, 0, 7); c.fill();
  if (!s.sil) flame(c, g, x + 4.4 * Z, Y - 14.5 * Z, 2 * Z, a, now, m);
}
