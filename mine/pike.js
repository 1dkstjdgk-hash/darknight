// Spear techniques for the watchman in the second duel: wide sweeps, a quick butt-end lift, one thrust, and a clear overhead slam.
import { P, MOVES, IMPACT } from '../sim.js';

const M = (dur, hit, reach, dmg, bal, step, next, k, o = {}) => ({ dur, hit, reach, dmg, bal, step, next, k, ...o });

Object.assign(MOVES, {
  // v1: wide horizontal shaft sweep from a low crouched wind-up (sa 172 -> -54)
  v1: M(.66, [.24, .35], 215, 12, 12, 230, .46, [
    [.23, P({ cr: 22, ln: -.06, hx: -30, hy: -10, sa: 172, th: 1, fa: 26, fb: -48, hd: .04 }), .6],
    [.34, P({ cr: 24, ln: .46, hx: 56, hy: -14, sa: -22, th: 1, fa: 72, fb: -52, hd: .08 }), 1.6],
    [.48, P({ cr: 24, ln: .42, hx: 36, hy: -34, sa: -54, th: 1, fa: 70, fb: -52, hd: .1 }), .5],
  ]),
  // v2: short, quick upward strike from below with the butt end (sa -148 -> 92)
  v2: M(.56, [.21, .31], 175, 10, 13, 170, .39, [
    [.20, P({ cr: 24, ln: .28, hx: -16, hy: -44, sa: -148, th: 1, fa: 40, fb: -38, hd: .12 }), .6],
    [.30, P({ cr: 10, ln: .02, hx: 44, hy: 34, sa: 56, th: 1, fa: 54, fb: -44, hd: -.1 }), 1.5],
    [.42, P({ cr: 8, ln: -.08, hx: 22, hy: 50, sa: 92, th: 1, fa: 52, fb: -44, hd: -.16 }), .5],
  ]),
  // v3: deep two-handed forward thrust (slower and lighter than s3)
  v3: M(.70, [.26, .37], 260, 18, 17, 420, .50, [
    [.25, P({ cr: 26, ln: -.14, hx: -32, hy: -8, sa: 4, th: 1, fa: 20, fb: -52, hd: .02 }), .6],
    [.36, P({ cr: 30, ln: .68, hx: 66, hy: -4, sa: 0, th: 1, fa: 88, fb: -60, hd: .06 }), 1.8],
    [.52, P({ cr: 28, ln: .62, hx: 58, hy: -10, sa: -3, th: 1, fa: 86, fb: -60, hd: .06 }), .5],
  ]),
  // v4: tall upright overhead lift into a heavy slam; must be rolled (clearly distinct from crouched v1)
  v4: M(.88, [.40, .50], 225, 22, 22, 260, .66, [
    [.38, P({ cr: 2, ln: -.26, hx: -6, hy: 64, sa: 132, th: 1, fa: 16, fb: -48, hd: -.24 }), .5],
    [.49, P({ cr: 38, ln: .56, hx: 50, hy: -54, sa: -48, th: 1, fa: 76, fb: -50, hd: .16 }), 1.9],
    [.68, P({ cr: 40, ln: .58, hx: 44, hy: -60, sa: -60, th: 1, fa: 76, fb: -50, hd: .18 }), .4],
  ], { heavy: 1 }),
});

Object.assign(IMPACT, {
  v1: { stop: .09, ang: .12, pop: 'hurt', push: 240 },
  v2: { stop: .07, ang: -.85, pop: 'hurtUp', push: 160 },
  v3: { stop: .12, ang: 0, pop: 'hurt', push: 420, lift: 180 },
  v4: { stop: .18, ang: 1.05, pop: 'hurtDown', push: 480, lift: 300 },
});

// His rows. Each is often broken off after its first blow, so they begin differently; one in six is a thrust.
export const GUARD_MOVES = ['v1 v2', 'v2 v1', 'v4', 'v3', 'v1 v4', 'v2 v1 v4'];
