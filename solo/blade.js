// How a man and a sword move together, made by hand for this game.   A cut is a plane and an angle in it: the plane says from where it comes, the angle runs from far behind him, through his man, to far behind the other side.
// The trunk turns first, the hands follow far out in front of it, and the blade ends where the next cut, guard or step begins. Nothing goes back to a pose in between.
// Body space: he looks along -y, +x is his left, z is up. Degrees and metres.
import * as T from './three.js'; import { B, smooth, lerp, clamp, sample } from './anim.js'; const V = T.Vector3, Q = T.Quaternion, { sin, cos, PI, min, max, sign } = Math, D = PI / 180;
/** Blade along z, edge along y. */
export function held(z, e) { const a = new V(...z).normalize(), b = new V(...e); b.addScaledVector(a, -b.dot(a)).normalize(); return new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(new V().crossVectors(b, a), b, a)); }
/** tau: where the cut comes from (0 from above, 90 from his right, -90 from his left, 130 from low right)   th: +90 there, 0 straight ahead, -90 on the other side */
export function onPlane(tau, th) { const n = [-sin(tau * D), 0, cos(tau * D)], c = cos(th * D), s = sin(th * D); return held([s * n[0], -c, s * n[2]], [-c * n[0], -s, -c * n[2]]); }
// when | yaw lean roll of the trunk | the right hand seen from the hips, turned with the trunk | angle of the blade | the hips
const HIGH = [[-64, -12, 7, -.30, -.04, .70, 150, -.03, .12, -.04], [0, 16, -6, .02, -.56, .50, 30, .02, -.12, -.12], [30, 24, -8, .02, -.50, .20, -36, .00, -.18, -.16], [56, 26, -8, .10, -.34, .00, -98, .00, -.17, -.17]];
const FLAT = [[-82, 2, -5, -.20, -.12, .36, 158, -.05, .08, -.10], [-12, 10, -3, -.05, -.52, .36, 36, .00, -.10, -.13], [30, 14, 2, .03, -.52, .34, -40, .03, -.16, -.15], [74, 12, 6, .10, -.38, .36, -128, .05, -.14, -.13]];
const LOW = [[-66, 20, -8, -.24, -.10, -.08, 142, -.04, .06, -.22], [-14, 16, -4, -.06, -.48, .12, 34, .00, -.10, -.16], [26, 2, 4, .06, -.56, .46, -44, .04, -.15, -.06], [56, -12, 9, .26, -.28, .78, -118, .06, -.08, .00]];
const STRAIGHT = [[-10, -20, 0, -.05, -.02, .80, 168, .00, .12, -.02], [-2, 18, 0, -.03, -.50, .50, 36, .00, -.12, -.12], [4, 34, 0, .00, -.52, .10, -34, .00, -.24, -.24], [10, 36, 0, .03, -.42, -.04, -64, .00, -.24, -.25]];
const other = L => L.map(([a, b, c, x, y, z, th, px, py, pz]) => [-a, b, -c, -x - .05, y, z, th, -px, py, pz]);
/** side: where the blade is afterwards (U high right, V high left, L left, R right)   feet: [left, right] after the step: how far to his left, how far back, turned out */
const RF = [[.15, .34, 38], [-.13, -.36, 0]], LF = [[.13, -.36, 0], [-.15, .34, -38]], WIDE = [[.17, .48, 46], [-.12, -.50, 0]], WIDL = [[.12, -.50, 0], [-.17, .48, -46]];
export const SWINGS = {
  kesa: { tau: 60, k: HIGH, side: 'L', feet: RF }, rise: { tau: -148, k: other(LOW), side: 'U', feet: LF }, flat: { tau: 86, k: FLAT, side: 'L', feet: RF }, back: { tau: -86, k: other(FLAT), side: 'R', feet: LF },
  kesaL: { tau: -60, k: other(HIGH), side: 'R', feet: LF }, low: { tau: 116, k: LOW, side: 'V', feet: RF }, split: { tau: 3, k: STRAIGHT, side: 'L', feet: WIDE }, rush: { tau: 72, k: FLAT, side: 'L', feet: WIDE },
};
export const STAND = { // the ways he waits, each where a cut has left the blade
  M: { yaw: -24, lean: 7, roll: 0, h: [-.15, -.34, .17], q: held([-.24, -.62, .75], [0, -1, -.4]), p: [0, 0, -.08], feet: RF },
  U: { yaw: -34, lean: 4, roll: 3, h: [-.20, -.14, .54], q: held([-.12, .42, .90], [0, -1, .3]), p: [0, .03, -.07], feet: LF }, V: { yaw: 30, lean: 4, roll: -3, h: [.10, -.16, .54], q: held([.16, .42, .90], [0, -1, .3]), p: [0, .03, -.07], feet: RF },
  L: { yaw: 40, lean: 14, roll: -3, h: [.08, -.28, .04], q: held([.74, -.30, -.60], [.1, -1, -.2]), p: [0, -.05, -.13], feet: RF }, R: { yaw: -46, lean: 12, roll: 3, h: [-.20, -.16, .03], q: held([-.60, .60, -.50], [-.5, -1, -.2]), p: [0, -.02, -.13], feet: LF },
};
export const GUARD = { // blade against the way his comes
  mid: { yaw: -8, lean: 8, roll: 0, h: [-.10, -.38, .22], q: held([.52, -.36, .78], [0, -1, -.2]), p: [0, .02, -.11], feet: RF },
  high: { yaw: -10, lean: -12, roll: 0, h: [-.24, -.38, .76], q: held([.94, -.18, .16], [0, -.4, 1]), p: [0, .05, -.21], feet: WIDE, to: { yaw: -60, lean: 4, roll: 12, h: [-.40, -.36, .62], q: held([-.34, -.30, .90], [-1, -.3, 0]), p: [-.03, -.05, -.09] }, side: 'U' },
  left: { yaw: 44, lean: 4, roll: -12, h: [.20, -.42, .14], q: held([.20, -.20, .95], [1, -.3, 0]), p: [-.12, .05, -.16], feet: WIDL, to: { yaw: 84, lean: 10, roll: -16, h: [.16, -.48, .22], q: held([.80, -.40, .44], [.6, -.5, -.5]), p: [.04, -.06, -.12] }, side: 'L' },
  right: { yaw: -52, lean: 2, roll: 12, h: [-.24, -.42, .18], q: held([-.16, -.20, .96], [-1, -.3, 0]), p: [.12, .05, -.12], feet: RF, to: { yaw: -92, lean: 6, roll: 16, h: [-.22, -.48, .20], q: held([-.82, -.40, .40], [-.6, -.5, -.5]), p: [-.04, -.06, -.12] }, side: 'R' },
  low: { yaw: -24, lean: 28, roll: 4, h: [-.12, -.36, .32], q: held([.30, -.46, -.84], [1, -.2, 0]), p: [.06, .08, -.25], feet: RF, to: { yaw: 34, lean: 16, roll: -6, h: [.06, -.44, .24], q: held([.82, -.40, -.40], [.4, -.6, .6]), p: [-.06, -.04, -.17] }, side: 'L' },
};
/** The master's blows in the same way, and how he meets each of mine. */
export const HIS = { over: 'kesa', late: 'split', sweep: 'flat', one: 'kesa', two: 'back', rise: 'low', smash: 'split', last: 'kesa', lunge: 'rush', answer: 'back' }, MEETS = { kesa: 'high', split: 'high', kesaL: 'high', flat: 'left', low: 'left', rush: 'left', back: 'right', rise: 'right', whirl: 'left', dive: 'high' };
const COLS = 10; export const flat = o => [o.yaw, o.lean, o.roll, ...o.h, 0, ...o.p];
/** A smooth curve through the keys with the speed of both neighbours. */
function curve(t, ts, ks, j) { const n = ts.length; if (t <= ts[0]) return ks[0][j]; if (t >= ts[n - 1]) return ks[n - 1][j]; let i = 0; while (t > ts[i + 1]) i++; const sl = a => (ks[a + 1][j] - ks[a][j]) / (ts[a + 1] - ts[a]), m = a => a === 0 || a === n - 1 ? 0 : (sl(a - 1) * (ts[a + 1] - ts[a]) + sl(a) * (ts[a] - ts[a - 1])) / (ts[a + 1] - ts[a - 1]); const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * ks[i][j] + (u3 - 2 * u2 + u) * h * m(i) + (3 * u2 - 2 * u3) * ks[i + 1][j] + (u3 - u2) * h * m(i + 1); }
/** The pose of a cut at a moment.   from: how he stood when it began   hit: [first, last]   dur   big: how wide */
export function swing(name, t, hit, dur, from, big = 1, stand = STAND) {
  const S = typeof name === 'string' ? SWINGS[name] : name, [h0, h1] = hit, quick = min(.11, h0 * .62), w = h0 - quick, f = h1 + .11, r = min(dur, f + .30), end = stand[S.side], ts = [0, w, h0, h1, f, r], long = w > .3, K = S.k.map((k, i) => k.map((x, j) => j < 3 || j === 6 ? x * (i === 0 || i === 3 ? big : 1) : x)), E = flat(end); E[6] = K[3][6]; const A = from ? from.v.slice() : flat(end); A[6] = K[0][6]; const ks = [A, ...K, E], v = []; if (long) { /* he draws it back and holds it there */ ts.splice(1, 0, w * .62); ks.splice(1, 0, K[0].map((x, j) => j < 6 ? x * .93 : x)); } for (let j = 0; j < COLS; j++) v.push(curve(t, ts, ks, j));
  let q = onPlane(S.tau, v[6]); if (from && t < w) q = from.q.clone().slerp(onPlane(S.tau, K[0][6]), smooth(0, long ? w * .62 : w, t)); const back = smooth(f + .02, r, t); if (back > 0) q.slerp(end.q, back); return { v, q, feet: S.feet, side: S.side, step: h0 };
}
export const still = o => ({ v: flat(o), q: o.q.clone(), feet: o.feet });
export function between(a, b, u) { return { v: a.v.map((x, i) => lerp(x, b.v[i], u)), q: a.q.clone().slerp(b.q, u), feet: u > .5 ? b.feet : a.feet }; }

// Deep athletic stances for full-body cuts (1.08~1.20 m stride) and boss arts
const DRF = [[.20, .50, 52], [-.15, -.58, -4]], DLF = [[.15, -.58, 4], [-.20, .50, -52]];
const XRF = [[.22, .56, 56], [-.16, -.64, -4]], XLF = [[.16, -.64, 4], [-.22, .56, -56]];
const MRF = [[.18, .42, 46], [-.14, -.50, -4]], MLF = [[.14, -.50, 4], [-.18, .42, -46]]; const SPIN = [[.34, -.26, 28], [-.34, .26, -28]], SLIPF = [[.36, .34, 42], [-.36, -.34, -42]];
// Full-body player cuts: deep coil, wide side-readable blade arcs, low lunge finish into STAND[side]
const B_HIGH = [[-84, -18, 12, -.28, .02, .76, 150, -.06, .16, -.08], [-6, 20, -8, .00, -.56, .52, 34, .01, -.12, -.16], [38, 30, -14, .04, -.52, .16, -40, .03, -.20, -.24], [74, 34, -16, .10, -.36, .06, -112, .05, -.20, -.28]];
const B_FLAT = [[-88, 10, -10, -.22, -.04, .30, 150, -.08, .12, -.20], [-16, 18, -6, -.04, -.56, .34, 38, .00, -.12, -.22], [40, 24, 6, .04, -.54, .32, -42, .04, -.20, -.24], [84, 22, 12, .10, -.38, .30, -128, .07, -.18, -.24]];
const B_LOW = [[-84, 30, -14, -.24, -.06, -.04, 140, -.07, .10, -.30], [-16, 22, -6, -.06, -.52, .16, 36, .00, -.12, -.24], [36, 4, 8, .06, -.56, .52, -44, .05, -.18, -.14], [68, -8, 14, .20, -.22, .78, -120, .07, -.10, -.22]];
const B_SPLIT = [[-18, -26, 4, -.08, .04, .84, 150, -.02, .18, -.06], [-4, 22, -2, -.02, -.54, .52, 36, .00, -.14, -.18], [8, 36, -4, .02, -.52, .18, -36, .01, -.24, -.28], [22, 38, -6, .06, -.40, .18, -56, .02, -.24, -.32]];
const B_RUSH = [[-88, 16, -12, -.24, -.02, .26, 152, -.08, .16, -.22], [-14, 26, -6, -.04, -.58, .30, 36, .00, -.16, -.26], [44, 30, 8, .06, -.56, .28, -44, .05, -.24, -.28], [86, 28, 14, .12, -.38, .24, -128, .08, -.22, -.30]];
const B_WHIRL = [[-46, 22, -12, -.26, -.26, .24, 128, -.04, .04, -.24], [-10, 26, -6, -.10, -.58, .28, 34, .00, -.10, -.28], [28, 28, 6, .06, -.58, .28, -36, .03, -.12, -.30], [64, 24, 12, .12, -.42, .26, -118, .05, -.10, -.28]];
const B_DIVE = [[-14, -30, 0, -.06, .06, .84, 152, .00, .10, .18], [-4, 22, 0, -.02, -.54, .54, 40, .00, -.14, -.12], [6, 36, -2, .02, -.50, .20, -34, .01, -.24, -.28], [18, 38, -4, .06, -.38, .18, -56, .02, -.24, -.34]];
export const BIG = {
  kesa: { tau: 52, k: B_HIGH, side: 'L', feet: DRF },
  rise: { tau: -144, k: other(B_LOW), side: 'U', feet: DLF },
  flat: { tau: 86, k: B_FLAT, side: 'L', feet: DRF },
  back: { tau: -86, k: other(B_FLAT), side: 'R', feet: DLF },
  kesaL: { tau: -52, k: other(B_HIGH), side: 'R', feet: DLF },
  low: { tau: 120, k: B_LOW, side: 'V', feet: DRF },
  split: { tau: 27, k: B_SPLIT, side: 'L', feet: XRF },
  rush: { tau: 76, k: B_RUSH, side: 'L', feet: XRF },
  whirl: { tau: 88, k: B_WHIRL, side: 'L', feet: SPIN },
  dive: { tau: -24, k: B_DIVE, side: 'L', feet: XRF },
};
// Boss major arts: m1->m2->m3->m4 chain seamlessly end-to-start; draw/plunge match POSE.coil/air
export const ART = {
  m1: { tau: 50, side: 'L', feet: MRF, k: [[-86, -18, 12, -.28, .02, .78, 148, -.06, .16, -.08], [-8, 18, -6, .00, -.56, .52, 36, .00, -.14, -.16], [40, 28, -12, .05, -.52, .18, -40, .04, -.22, -.24], [82, 22, -10, .14, -.20, .24, -122, .06, -.16, -.24]] },
  m2: { tau: -86, side: 'R', feet: MLF, k: [[86, 16, -10, .18, -.08, .26, 148, .07, .08, -.22], [14, 20, -4, .00, -.56, .32, 38, .00, -.14, -.22], [-42, 24, 8, -.08, -.54, .30, -42, -.04, -.22, -.24], [-84, 26, 12, -.22, -.10, .06, -128, -.07, -.14, -.26]] },
  m3: { tau: 124, side: 'V', feet: MRF, k: [[-86, 28, -12, -.24, -.06, .00, 140, -.07, .08, -.28], [-16, 20, -6, -.06, -.52, .16, 36, .00, -.12, -.22], [32, 0, 6, .04, -.54, .54, -44, .04, -.18, -.12], [16, -24, 4, -.04, .00, .82, -132, .01, .06, -.06]] },
  m4: { tau: 16, side: 'L', feet: MRF, k: [[-10, -28, 0, -.06, .04, .86, 150, .00, .14, -.04], [-2, 22, 0, -.02, -.54, .52, 38, .00, -.14, -.16], [6, 36, -2, .02, -.50, .20, -34, .01, -.24, -.28], [16, 40, -4, .06, -.38, .18, -56, .02, -.24, -.34]] },
  draw: { tau: -90, side: 'R', feet: XLF, k: [[86, 30, -10, .22, -.02, .08, 152, .06, .12, -.30], [16, 28, -4, .04, -.54, .22, 38, .00, -.14, -.28], [-48, 24, 10, -.10, -.56, .26, -44, -.05, -.24, -.26], [-88, 20, 14, -.18, -.36, .24, -130, -.08, -.20, -.26]] },
  plunge: { tau: 0, side: 'L', feet: XRF, k: [[-8, -34, 0, -.06, .08, .84, 152, .00, .10, .22], [-2, 20, 0, -.02, -.54, .54, 42, .00, -.14, -.10], [6, 36, -2, .02, -.50, .22, -32, .01, -.24, -.28], [14, 40, -4, .04, -.36, .24, -52, .02, -.22, -.38]] },
  cutV: { tau: 176, side: 'U', feet: DRF, k: [[-34, 32, -6, -.18, -.16, .10, 138, -.03, .10, -.26], [-10, 22, -2, -.06, -.52, .14, 38, .00, -.08, -.22], [12, -8, 4, .00, -.54, .56, -44, .02, -.14, -.08], [22, -20, 6, -.04, -.16, .82, -124, .02, -.06, -.06]] },
  cutH: { tau: 90, side: 'L', feet: XRF, k: [[-88, 22, -12, -.24, -.04, .18, 152, -.08, .10, -.28], [-18, 24, -6, -.04, -.56, .22, 38, .00, -.08, -.28], [44, 24, 6, .04, -.56, .22, -44, .05, -.14, -.28], [88, 22, 12, .12, -.36, .22, -130, .08, -.10, -.26]] },
};
// Held stances for boss tells, glides, airborne apex and openings
export const POSE = {
  coil: { yaw: 86, lean: 30, roll: -10, h: [.22, -.02, .08], q: onPlane(-90, 152), p: [.06, .12, -.30], feet: XLF },
  slip: { yaw: -48, lean: 24, roll: -8, h: [-.26, .04, .14], q: held([-.48, .82, -.32], [-.3, -.4, -.85]), p: [-.04, .06, -.24], feet: SLIPF },
  spent: { yaw: 22, lean: 38, roll: -6, h: [.06, -.36, .16], q: held([.14, -.48, -.86], [0, -1, .5]), p: [.02, -.16, -.26], feet: DRF },
  high: { yaw: -14, lean: -14, roll: 2, h: [-.06, -.08, .82], q: held([-.04, .34, .94], [0, -1, .35]), p: [.00, .06, -.06], feet: WIDE },
  air: { yaw: -8, lean: -34, roll: 0, h: [-.06, .08, .84], q: onPlane(0, 152), p: [.00, .10, .22], feet: XRF },
};
