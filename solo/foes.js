// Hand-made stances and attacks for the spearman and the knight.
// Spearman: two hands on the shaft, rear hand shoving through the front hand.
// Knight: heavy greatsword, waist turns ahead while steel lags and drags him after impact.
// Body space: faces -y, +x is his left, z is up. Degrees and metres.
import { smooth } from './anim.js'; import { held, onPlane, flat } from './blade.js';
const { sin, cos, PI, min } = Math, D = PI / 180;
/** Weapon axis along z (up pitch, left yaw), edge down. */
function spearQ(up, left = 0) { const u = up * D, l = left * D; return held([sin(l) * cos(u), -cos(l) * cos(u), sin(u)], [0, 0, -1]); }
// Foot stances: [left, right] = [to his left, back, turned out deg]
const SP_IDLE = [[.14, -.34, 4], [-.18, .38, -44]], SP_LUNGE = [[.13, -.50, 2], [-.19, .50, -50]], SP_WIDE = [[.20, -.40, 12], [-.22, .44, -48]];
const KN_IDLE = [[.18, .30, 36], [-.18, -.32, -8]], KN_WIDE = [[.22, .46, 44], [-.18, -.48, -6]], KN_LEFT = [[.18, -.44, 6], [-.22, .44, -42]];
const SP_ST = [[.14, -.22, 6], [-.16, .22, -34]], KN_ST = [[.16, .14, 26], [-.16, -.17, -8]];
const SP_REST = [[.14, .06, 12], [-.17, -.12, -20]], KN_REST = [[.19, .05, 14], [-.19, -.05, -16]];
/** Relaxed combat guards for each foe. */
export const FOE_STAND = {
  spear: { yaw: -44, lean: 4, roll: -2, h: [-.19, -.02, .08], q: spearQ(5, -3), p: [0, .01, -.04], feet: SP_ST },
  knight: { yaw: -22, lean: 4, roll: 1, h: [-.15, -.20, .14], q: held([-.18, -.92, .34], [0, 0, -1]), p: [0, 0, -.04], feet: KN_ST },
};
/** Non-combat resting stances before engagement. */
export const FOE_REST = {
  spear: { yaw: -14, lean: 2, roll: -2, h: [-.27, -.20, .07], q: held([-.12, -.06, .99], [0, -1, 0]), p: [.02, 0, -.02], feet: SP_REST, left: 'hang', hip: 4, nod: 4 },
  knight: { yaw: -10, lean: 2, roll: 2, h: [-.27, -.06, -.08], q: held([-.38, -.58, -.72], [0, -1, 0]), p: [.02, 0, -.02], feet: KN_REST, left: 'hang', hip: 3, nod: 5 },
};
/** Directional deflections when they block a player cut. */
export const FOE_FLICK = {
  spear: {
    high: { yaw: -20, lean: -6, roll: 4, h: [-.24, -.28, .54], q: held([.86, -.20, .46], [0, -.5, .9]), p: [0, .04, -.14], feet: SP_IDLE, to: { yaw: -52, lean: 2, roll: 10, h: [-.32, -.28, .48], q: held([.48, -.28, .83], [-.5, -.4, .6]), p: [-.03, -.04, -.10] } },
    left: { yaw: 24, lean: 8, roll: -8, h: [-.06, -.30, .14], q: held([.36, -.24, .90], [1, -.2, 0]), p: [-.06, .04, -.14], feet: SP_IDLE, to: { yaw: 56, lean: 12, roll: -12, h: [.04, -.34, .20], q: held([.76, -.36, .54], [.6, -.5, -.4]), p: [.03, -.04, -.12] } },
    right: { yaw: -50, lean: 8, roll: 8, h: [-.24, -.26, .16], q: held([-.22, -.24, .94], [-1, -.2, 0]), p: [.06, .04, -.12], feet: SP_IDLE, to: { yaw: -78, lean: 10, roll: 12, h: [-.26, -.30, .20], q: held([-.68, -.38, .62], [-.6, -.5, -.4]), p: [-.03, -.04, -.12] } },
  },
  knight: {
    high: { yaw: -14, lean: -10, roll: 2, h: [-.22, -.34, .68], q: held([.90, -.20, .38], [0, -.4, 1]), p: [0, .05, -.16], feet: KN_WIDE, to: { yaw: -50, lean: 4, roll: 10, h: [-.34, -.32, .56], q: held([-.26, -.32, .91], [-1, -.3, 0]), p: [-.03, -.05, -.10] } },
    left: { yaw: 38, lean: 8, roll: -10, h: [.16, -.36, .16], q: held([.24, -.22, .94], [1, -.3, 0]), p: [-.08, .04, -.15], feet: KN_LEFT, to: { yaw: 72, lean: 12, roll: -14, h: [.14, -.42, .22], q: held([.78, -.38, .48], [.6, -.5, -.5]), p: [.04, -.05, -.12] } },
    right: { yaw: -48, lean: 6, roll: 10, h: [-.22, -.36, .18], q: held([-.22, -.22, .95], [-1, -.3, 0]), p: [.08, .04, -.13], feet: KN_IDLE, to: { yaw: -82, lean: 10, roll: 14, h: [-.22, -.42, .20], q: held([-.78, -.38, .48], [-.6, -.5, -.5]), p: [-.04, -.05, -.12] } },
  },
};
// Key layout: [yaw, lean, roll, hx, hy, hz, angle, px, py, pz] (+ side yaw at index 10 for thrusts).
// Cuts use onPlane(tau, angle); thrusts use spearQ(angle, side).
const MOVES = {
  // ---- spearman
  // Straight hip-level coil then rear-hand sliding thrust
  jab: {
    who: 'spear', kind: 'thrust', feet: SP_LUNGE,
    ts: (h0, h1, d) => [0, h0 * .52, h0 - .12, h0, h1, min(d - .15, h1 + .14), d],
    k: [
      [-56, 4, -5, -.30, -.02, .08, 2, -.03, .16, -.10, -4],
      [-60, 6, -6, -.32, .00, .06, 1, -.04, .19, -.13, -3],
      [-14, 22, 3, .04, -.36, .24, 3, .01, -.22, -.19, 0],
      [-8, 26, 4, .06, -.40, .24, 2, .02, -.28, -.21, 1],
      [-2, 30, 5, .08, -.36, .14, -6, .03, -.29, -.24, 3],
    ],
  },
  // Fast follow-up: hoisted to right shoulder, driving forward-down
  jab2: {
    who: 'spear', kind: 'thrust', feet: SP_LUNGE,
    ts: (h0, h1, d) => [0, h0 - .14, h0, h1, min(d - .15, h1 + .14), d],
    k: [
      [-52, -8, 6, -.24, -.04, .54, -16, -.03, .12, -.05, -4],
      [-12, 20, -3, .05, -.35, .30, -8, .02, -.20, -.18, 0],
      [-4, 26, -4, .08, -.39, .22, -6, .03, -.26, -.22, 2],
      [4, 31, -5, .10, -.32, .10, -14, .04, -.26, -.25, 5],
    ],
  },
  // Delayed deep-crouch coil held low by right thigh, then explosive lunging skewer
  jabLate: {
    who: 'spear', kind: 'thrust', feet: SP_LUNGE,
    ts: (h0, h1, d) => [0, h0 * .40, h0 - .15, h0, h1, min(d - .14, h1 + .14), d],
    k: [
      [-66, 16, -8, -.30, .06, -.02, 10, -.05, .18, -.23, -6],
      [-72, 20, -10, -.33, .08, -.06, 8, -.06, .23, -.27, -5],
      [-14, 26, 4, .06, -.38, .24, 4, .02, -.26, -.20, 0],
      [-4, 30, 5, .08, -.42, .22, 2, .03, -.32, -.22, 2],
      [6, 34, 6, .10, -.36, .10, -10, .04, -.32, -.26, 5],
    ],
  },
  // Unblockable wide horizontal sweep from his left to his right
  swing: {
    who: 'spear', kind: 'cut', tau: -88, feet: SP_WIDE,
    ts: (h0, h1, d) => [0, h0 * .46, h0 - .16, h0 - .08, h0, h1, h1 + .14, min(d - .14, h1 + .25), d],
    k: [
      [64, 6, -6, -.12, -.16, .26, 136, .05, .10, -.12],
      [74, 10, -9, -.14, -.18, .24, 148, .07, .14, -.15],
      [36, 12, -3, -.10, -.22, .26, 112, .04, -.02, -.16],
      [10, 16, 2, -.06, -.26, .26, 34, .00, -.16, -.18],
      [-28, 18, 6, .04, -.26, .24, -42, -.04, -.22, -.19],
      [-68, 20, 10, .08, -.24, .20, -108, -.06, -.18, -.20],
      [-78, 23, 12, .10, -.20, .14, -118, -.07, -.15, -.22],
    ],
  },
  // ---- knight
  // Heavy high-right overhead cleave: waist leads down, steel lags then drags him low
  hew: {
    who: 'knight', kind: 'cut', tau: 30, feet: KN_WIDE,
    ts: (h0, h1, d) => [0, h0 * .48, h0 - .16, h0 - .08, h0, h1, h1 + .13, min(d - .16, h1 + .26), d],
    k: [
      [-42, -13, 7, -.24, -.04, .66, 132, -.03, .10, -.05],
      [-48, -17, 9, -.26, .00, .72, 140, -.04, .14, -.04],
      [-14, 8, 1, -.16, -.28, .62, 118, .00, -.04, -.10],
      [10, 22, -6, -.02, -.50, .42, 38, .02, -.16, -.16],
      [34, 30, -10, .06, -.46, .22, -36, .03, -.22, -.22],
      [54, 35, -12, .12, -.34, .20, -56, .03, -.22, -.24],
      [60, 38, -13, .14, -.28, .20, -58, .04, -.20, -.25],
    ],
  },
  // Heavy rising cross-cut from low-right up over his left shoulder
  hew2: {
    who: 'knight', kind: 'cut', tau: 112, feet: KN_LEFT,
    ts: (h0, h1, d) => [0, h0 - .18, h0 - .09, h0, h1, h1 + .15, min(d - .16, h1 + .28), d],
    k: [
      [-74, 18, -10, -.24, -.06, .04, 148, -.05, .10, -.22],
      [-30, 14, -4, -.16, -.30, .08, 128, -.01, -.04, -.19],
      [2, 10, 0, -.02, -.50, .24, 34, .01, -.14, -.14],
      [34, 0, 6, .08, -.50, .48, -42, .04, -.18, -.08],
      [64, -10, 11, .20, -.26, .68, -114, .06, -.12, -.03],
      [72, -14, 13, .22, -.18, .72, -124, .07, -.08, -.02],
    ],
  },
  // Deep knee-bend crouch -> true airborne vertical leap (both feet off ground) -> heavy 28cm hip-drop slam
  leap: {
    who: 'knight', kind: 'cut', tau: 0, feet: KN_WIDE, air: [.50, .62],
    ts: (h0, h1, d) => [0, h0 * .38, h0 * .51, h0 * .75, h0 - .10, h0, h1, h1 + .14, min(d - .18, h1 + .28), d],
    k: [
      [-10, 28, 0, -.08, -.26, .22, 92, .00, .14, -.34],
      [-6, -10, 0, -.06, -.10, .66, 118, .00, .06, -.02],
      [-4, -28, 0, -.04, .00, .80, 136, .00, -.04, .46],
      [0, 12, 0, -.02, -.34, .66, 112, .00, -.16, .16],
      [2, 32, 0, .00, -.52, .38, 40, .00, -.26, -.24],
      [4, 44, 0, .02, -.44, .26, -28, .00, -.30, -.34],
      [5, 46, 0, .02, -.38, .24, -36, .00, -.29, -.36],
      [6, 44, 0, .02, -.34, .22, -38, .00, -.25, -.34],
    ],
  },
  // Wide-open left coil into heavy horizontal greatsword sweep spinning him right
  cleave: {
    who: 'knight', kind: 'cut', tau: -84, feet: KN_WIDE,
    ts: (h0, h1, d) => [0, h0 * .46, h0 - .18, h0 - .09, h0, h1, h1 + .15, min(d - .16, h1 + .26), d],
    k: [
      [76, 8, -7, .18, -.06, .30, 152, .05, .10, -.12],
      [86, 12, -10, .22, -.02, .26, 164, .07, .14, -.15],
      [36, 14, -4, .14, -.30, .28, 138, .03, -.02, -.16],
      [-2, 16, 2, .02, -.52, .30, 38, -.01, -.16, -.18],
      [-42, 18, 7, -.10, -.48, .28, -46, -.05, -.20, -.19],
      [-78, 22, 11, -.18, -.28, .24, -124, -.07, -.16, -.21],
      [-88, 25, 13, -.20, -.20, .18, -134, -.08, -.13, -.23],
    ],
  },
};
/** Velocity-continuous monotone cubic Hermite: smooth speed across hits, zero overshoot at holds. */
function curve(t, ts, ks, j) {
  const n = ts.length;
  if (t <= ts[0]) return ks[0][j];
  if (t >= ts[n - 1]) return ks[n - 1][j];
  let i = 0; while (t > ts[i + 1]) i++;
  const sl = a => (ks[a + 1][j] - ks[a][j]) / (ts[a + 1] - ts[a]);
  const m = a => {
    if (a === 0 || a === n - 1) return 0;
    const p = sl(a - 1), q = sl(a);
    if (p * q <= 0) return 0;
    const w1 = 2 * (ts[a + 1] - ts[a]) + (ts[a] - ts[a - 1]), w2 = (ts[a + 1] - ts[a]) + 2 * (ts[a] - ts[a - 1]);
    return (w1 + w2) / (w1 / p + w2 / q);
  };
  const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * ks[i][j] + (u3 - 2 * u2 + u) * h * m(i) + (3 * u2 - 2 * u3) * ks[i + 1][j] + (u3 - u2) * h * m(i + 1);
}
/** Evaluate a spearman or knight blow at time t (seconds), aligned to rules hit [h0, h1] and dur. */
export function foeSwing(id, t, hit, dur, from) {
  const S = MOVES[id]; if (!S) return null;
  const [h0, h1] = hit, end = FOE_STAND[S.who], ts = S.ts(h0, h1, dur), K = S.k, last = K.length - 1;
  const A = from ? from.v.slice() : flat(end), E = flat(end);
  A[6] = K[0][6]; E[6] = K[last][6];
  if (S.kind === 'thrust') { A.push(K[0][10]); E.push(K[last][10]); }
  const ks = [A, ...K, E], v = [];
  for (let j = 0; j < 10; j++) v.push(curve(t, ts, ks, j));
  let q = S.kind === 'thrust' ? spearQ(v[6], curve(t, ts, ks, 10)) : onPlane(S.tau, v[6]);
  if (from && t < ts[1]) q = from.q.clone().slerp(q, smooth(0, ts[1], t));
  const back = smooth(ts[ts.length - 2], ts[ts.length - 1], t);
  if (back > 0) q.slerp(end.q, back);
  let air = null;
  if (S.air) {
    const u = (t - h0 * .50) / (h0 * .48); // parabolic gravity arc: 0.45s takeoff -> 0.882s landing
    if (u > 0 && u < 1) { const g = 4 * u * (1 - u); air = [S.air[0] * g, S.air[1] * g]; }
  }
  return { v, q, feet: S.feet, step: h0, recover: ts[ts.length - 2], air };
}
