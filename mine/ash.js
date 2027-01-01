// Wide, two-handed cuts for Ash (KIND.blade) in the first minute: the duel carries the same arc that split the mountain.
import { P, MOVES, IMPACT, KIND } from '../sim.js';

const M = (dur, hit, reach, dmg, bal, step, next, k, o = {}) => ({ dur, hit, reach, dmg, bal, step, next, k, ...o });

Object.assign(MOVES, {
  // z1: overhead to ground, echoing the mountain-splitting cleave (sa 148 -> -68)
  z1: M(.60, [.20, .31], 235, 16, 15, 260, .42, [
    [.19, P({ cr: 8, ln: -.18, hx: -4, hy: 60, sa: 148, th: 1, fa: 26, fb: -42, hd: -.18 }), .6],
    [.30, P({ cr: 26, ln: .44, hx: 48, hy: -44, sa: -42, th: 1, fa: 64, fb: -48, hd: .12 }), 1.7],
    [.44, P({ cr: 28, ln: .46, hx: 36, hy: -58, sa: -68, th: 1, fa: 64, fb: -48, hd: .14 }), .5],
  ]),
  // z2: low ground sweep up past the head (sa -156 -> 118)
  z2: M(.58, [.19, .30], 230, 16, 15, 230, .41, [
    [.18, P({ cr: 26, ln: .34, hx: -18, hy: -52, sa: -156, th: 1, fa: 42, fb: -40, hd: .14 }), .6],
    [.29, P({ cr: 8, ln: -.06, hx: 46, hy: 44, sa: 64, th: 1, fa: 56, fb: -46, hd: -.12 }), 1.6],
    [.43, P({ cr: 6, ln: -.16, hx: 14, hy: 62, sa: 118, th: 1, fa: 54, fb: -46, hd: -.2 }), .5],
  ]),
  // z3: deep wind-up from behind into a wide waist-high arc (sa 176 -> -62)
  z3: M(.66, [.23, .34], 255, 19, 18, 360, .46, [
    [.22, P({ cr: 22, ln: -.04, hx: -34, hy: -8, sa: 176, th: 1, fa: 24, fb: -50, hd: .04 }), .6],
    [.33, P({ cr: 26, ln: .52, hx: 62, hy: -12, sa: -16, th: 1, fa: 78, fb: -54, hd: .08 }), 1.8],
    [.48, P({ cr: 26, ln: .48, hx: 36, hy: -34, sa: -62, th: 1, fa: 76, fb: -54, hd: .1 }), .5],
  ]),
  // z4: he crouches with the sword far behind him, then splits the ground; must be rolled. The crouch, not the colour, tells it from z1
  z4: M(.88, [.42, .52], 250, 25, 24, 340, .68, [
    [.10, P({ cr: 38, ln: .40, hx: -22, hy: 34, sa: 196, th: 1, fa: 34, fb: -56, hd: .1 }), .7],
    [.40, P({ cr: 43, ln: .46, hx: -28, hy: 30, sa: 206, th: 1, fa: 38, fb: -60, hd: .06 }), .8],
    [.51, P({ cr: 34, ln: .58, hx: 52, hy: -56, sa: -48, th: 1, fa: 80, fb: -52, hd: .16 }), 1.9],
    [.70, P({ cr: 38, ln: .60, hx: 46, hy: -64, sa: -62, th: 1, fa: 80, fb: -52, hd: .18 }), .4],
  ], { heavy: 1 }),
});

Object.assign(IMPACT, {
  z1: { stop: .11, ang: .7, pop: 'hurtDown', push: 280 },
  z2: { stop: .11, ang: -.8, pop: 'hurtUp', push: 280 },
  z3: { stop: .13, ang: .08, pop: 'hurt', push: 380 },
  z4: { stop: .20, ang: 1.15, pop: 'hurtDown', push: 580, lift: 380 },
});

// Replace blade's thrust-heavy moves. A row is often broken off after its first cut, so every one begins differently; no thrusts.
KIND.blade.foe.moves = ['z1 z2', 'z3 z1', 'z2 z3', 'z4', 'z3 z4'];

// His rows, in the shape of T in disciple.js. The first one opens the duel; after that never the same one twice running.
const T = (tell, steps, rest) => ({ tell, steps: steps.split(' '), rest, on: 1, near: 60, far: 620 });
export const ROWS = [T('high', 'z1 z2 z3~', 1), T('high', 'z4', .9), T('back', 'z3 z2~', 1), T('back', 'z3 z4~', 1)];
