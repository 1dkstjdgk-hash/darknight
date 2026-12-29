// The rules of the fight. No drawing, no sound: things that happen are pushed to `events`.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;

// Poses: cr hip lowered, ln lean, hx/hy sword hand from the shoulder (y up), sa blade angle in degrees (0 ahead, 90 up), th both hands on the hilt,
// ox/oy other hand, fa/fb feet, ya/yb feet lifted, hd head tilt, rot whole body turned, up body raised.
const base = { cr: 9, ln: .1, hx: 30, hy: -34, sa: 38, th: 1, ox: 20, oy: -40, fa: 27, fb: -31, ya: 0, yb: 0, hd: 0, rot: 0, up: 0 };
export const P = (o = {}) => ({ ...base, ...o });
export const POSE = {
  idle: P(), idleBandit: P({ cr: 20, ln: .26, hx: 36, hy: -26, sa: 12, th: 0, ox: 6, oy: -34, fa: 34, fb: -36 }), idleKnight: P({ cr: 6, ln: .02, hx: 24, hy: -30, sa: 62, fa: 25, fb: -30 }), idleSpear: P({ cr: 14, ln: .12, hx: 26, hy: -30, sa: 8, th: 1, fa: 34, fb: -38 }), idleKing: P({ cr: 3, ln: -.04, hx: 26, hy: -44, sa: -38, th: 0, ox: -14, oy: -46, fa: 22, fb: -24, hd: -.06 }), sit: P({ cr: 40, ln: -.14, hx: 34, hy: -34, sa: 84, th: 0, ox: 24, oy: -44, fa: 46, fb: 30, hd: .18 }), idleFarmer: P({ cr: 13, ln: .2, hx: 30, hy: -40, sa: 22, hd: .1 }),
  idleSlave: P({ cr: 17, ln: .3, hx: 24, hy: -48, sa: -12, th: 0, ox: 12, oy: -52, fa: 26, fb: -30, hd: .06 }), idleSmith: P({ cr: 10, ln: .06, hx: 4, hy: -8, sa: 128, th: 0, ox: 24, oy: -50, fa: 30, fb: -34 }), idleMonk: P({ cr: 5, ln: .02, hx: 30, hy: -26, sa: 68, th: 1, fa: 18, fb: -24 }), awe: P({ cr: 13, ln: -.26, hx: 22, hy: -12, sa: 66, th: 0, ox: 34, oy: -8, fa: 12, fb: -40, hd: -.2 }),
  guard: P({ cr: 16, ln: .02, hx: 34, hy: 0, sa: 82, fa: 28, fb: -40 }), parry: P({ cr: 14, ln: .16, hx: 50, hy: 12, sa: 118, fa: 42, fb: -38 }),
  hurt: P({ cr: 14, ln: -.34, hx: 8, hy: -30, sa: 70, th: 0, ox: 30, oy: -4, fa: 16, fb: -42, hd: -.3 }), hurtDown: P({ cr: 27, ln: .62, hx: 4, hy: -60, sa: -30, th: 0, ox: 18, oy: -60, fa: 12, fb: -42, hd: .6 }), hurtUp: P({ cr: 3, ln: -.6, hx: -16, hy: 18, sa: 130, th: 0, ox: 36, oy: 28, fa: 4, fb: -46, hd: -.65 }), fly: P({ cr: 4, ln: -.35, hx: 16, hy: 34, sa: 120, th: 0, ox: 40, oy: 22, fa: 44, fb: 24, ya: 18, yb: 2, rot: -1.0, hd: -.5 }), broken: P({ cr: 45, ln: .5, hx: 24, hy: -62, sa: -52, th: 0, ox: 4, oy: -56, fa: 26, fb: -30, hd: .5 }),
  roll: P({ cr: 40, ln: 1.0, hx: 20, hy: -30, sa: 150, fa: 12, fb: -10, ya: 16, yb: 22, hd: .7 }), lift: P({ cr: 4, ln: -.12, hx: 12, hy: 58, sa: 92, th: 0, ox: -22, oy: -30, fa: 26, fb: -34, hd: -.35 }),
  empty: P({ cr: 12, ln: -.2, hx: 34, hy: 6, sa: 40, th: 0, ox: 26, oy: 14, fa: 14, fb: -40, hd: -.25 }), dead: P({ cr: 8, ln: -.1, hx: -10, hy: -36, sa: -30, th: 0, ox: 24, oy: -20, fa: 18, fb: -12, rot: -1.5, hd: -.3, up: -46 }), grab: P({ cr: 40, ln: .75, hx: 36, hy: -56, sa: -88, fa: 30, fb: -36, hd: .3 }),
};
// Moves: k = [time, pose, easing power]; hit window, reach, damage, balance damage, push forward, when the next one may follow
const M = (dur, hit, reach, dmg, bal, step, next, k, o = {}) => ({ dur, hit, reach, dmg, bal, step, next, k, ...o });
export const MOVES = {
  f1: M(.56, [.20, .29], 168, 13, 13, 210, .40, [[.19, P({ cr: 8, ln: -.16, hx: -8, hy: 34, sa: 150, fa: 20, fb: -38 }), .6], [.28, P({ cr: 20, ln: .42, hx: 44, hy: -44, sa: -50, fa: 58, fb: -40 }), 1.5], [.40, P({ cr: 22, ln: .46, hx: 36, hy: -56, sa: -68, fa: 58, fb: -40 }), .5]]),
  f2: M(.62, [.22, .32], 172, 17, 17, 190, .5, [[.21, P({ cr: 20, ln: .3, hx: -22, hy: -36, sa: -165, fa: 40, fb: -34 }), .6], [.31, P({ cr: 8, ln: -.04, hx: 40, hy: 40, sa: 74, fa: 50, fb: -44 }), 1.4], [.45, P({ cr: 6, ln: -.14, hx: 18, hy: 58, sa: 118, fa: 50, fb: -44 }), .5]]),
  b1: M(.37, [.10, .17], 160, 9, 9, 260, .25, [[.08, P({ cr: 16, ln: .05, hx: -4, hy: 26, sa: 140, th: 0, ox: 34, oy: -22, fa: 30, fb: -40 }), .6], [.155, P({ cr: 26, ln: .46, hx: 48, hy: -34, sa: -44, th: 0, ox: -18, oy: -26, fa: 66, fb: -46 }), 1.3], [.24, P({ cr: 27, ln: .48, hx: 40, hy: -46, sa: -62, th: 0, ox: -20, oy: -28, fa: 66, fb: -46 }), .5]]),
  b2: M(.37, [.10, .17], 162, 9, 9, 240, .25, [[.08, P({ cr: 26, ln: .42, hx: -8, hy: -48, sa: -150, th: 0, ox: 28, oy: -30, fa: 44, fb: -40 }), .6], [.155, P({ cr: 14, ln: .1, hx: 50, hy: 22, sa: 52, th: 0, ox: -20, oy: -24, fa: 62, fb: -46 }), 1.3], [.24, P({ cr: 12, ln: .02, hx: 34, hy: 40, sa: 86, th: 0, ox: -22, oy: -26, fa: 62, fb: -46 }), .5]]),
  b3: M(.52, [.15, .25], 188, 21, 20, 420, .40, [[.14, P({ cr: 30, ln: .1, hx: -26, hy: 8, sa: 176, th: 1, fa: 26, fb: -46 }), .6], [.24, P({ cr: 30, ln: .62, hx: 60, hy: -16, sa: -16, th: 1, fa: 84, fb: -56 }), 1.6], [.38, P({ cr: 32, ln: .62, hx: 50, hy: -34, sa: -40, th: 1, fa: 84, fb: -56 }), .5]]),
  k1: M(.60, [.22, .32], 192, 25, 24, 230, .42, [[.21, P({ cr: 8, ln: -.12, hx: -16, hy: 24, sa: 172, fa: 24, fb: -44 }), .6], [.31, P({ cr: 20, ln: .36, hx: 50, hy: -26, sa: -34, fa: 66, fb: -46 }), 1.6], [.44, P({ cr: 22, ln: .4, hx: 32, hy: -52, sa: -78, fa: 66, fb: -46 }), .5]]),
  k2: M(.82, [.38, .48], 204, 38, 42, 300, .64, [[.36, P({ cr: 2, ln: -.24, hx: -10, hy: 62, sa: 160, fa: 14, fb: -48 }), .5], [.47, P({ cr: 34, ln: .56, hx: 54, hy: -52, sa: -42, fa: 80, fb: -52 }), 1.8], [.66, P({ cr: 36, ln: .58, hx: 50, hy: -58, sa: -48, fa: 80, fb: -52 }), .4]], { heavy: 1 }),
  dash: M(.44, [.10, .25], 150, 28, 24, 0, .36, [[.09, P({ cr: 32, ln: .3, hx: -30, hy: -10, sa: 186, fa: 30, fb: -48 }), .6], [.24, P({ cr: 34, ln: .74, hx: 62, hy: -10, sa: -10, fa: 88, fb: -64 }), 1.2], [.34, P({ cr: 26, ln: .5, hx: 40, hy: 26, sa: 60, fa: 80, fb: -54 }), .6]], { skill: 'bandit', through: 1 }),
  slam: M(.86, [.49, .57], 270, 40, 60, 120, .74, [[.24, P({ cr: 0, ln: -.2, hx: 0, hy: 64, sa: 140, fa: 14, fb: -20, ya: 26, yb: 16, up: 78 }), .6], [.42, P({ cr: 0, ln: -.05, hx: 6, hy: 66, sa: 128, fa: 20, fb: -18, ya: 30, yb: 22, up: 92 }), 1], [.52, P({ cr: 42, ln: .6, hx: 50, hy: -62, sa: -60, fa: 52, fb: -46 }), 2.2], [.72, P({ cr: 42, ln: .6, hx: 50, hy: -62, sa: -60, fa: 52, fb: -46 }), 1]], { skill: 'knight', heavy: 1, both: 1 }),
  s1: M(.46, [.12, .20], 205, 13, 12, 200, .32, [[.11, P({ cr: 16, ln: -.12, hx: -16, hy: -10, sa: 6, fa: 22, fb: -46 }), .6], [.18, P({ cr: 25, ln: .5, hx: 64, hy: -8, sa: -2, fa: 66, fb: -50 }), 1.6], [.29, P({ cr: 24, ln: .44, hx: 52, hy: -14, sa: -6, fa: 66, fb: -50 }), .5]]),
  s2: M(.50, [.14, .23], 200, 13, 14, 150, .36, [[.13, P({ cr: 12, ln: -.05, hx: 6, hy: 46, sa: 130, fa: 26, fb: -42 }), .6], [.21, P({ cr: 24, ln: .4, hx: 50, hy: -46, sa: -30, fa: 58, fb: -46 }), 1.5], [.33, P({ cr: 24, ln: .42, hx: 40, hy: -56, sa: -46, fa: 58, fb: -46 }), .5]]),
  s3: M(.60, [.17, .27], 262, 24, 22, 470, .46, [[.16, P({ cr: 30, ln: -.05, hx: -30, hy: -8, sa: 2, fa: 20, fb: -52 }), .6], [.25, P({ cr: 32, ln: .7, hx: 66, hy: -4, sa: 0, fa: 90, fb: -62 }), 1.8], [.42, P({ cr: 31, ln: .66, hx: 60, hy: -8, sa: -3, fa: 90, fb: -62 }), .5]]),
  pierce: M(.66, [.20, .34], 345, 32, 28, 620, .52, [[.19, P({ cr: 34, ln: -.1, hx: -34, hy: -4, sa: 0, fa: 16, fb: -56 }), .6], [.30, P({ cr: 36, ln: .8, hx: 68, hy: 0, sa: 0, fa: 98, fb: -70 }), 2], [.50, P({ cr: 34, ln: .74, hx: 62, hy: -4, sa: -2, fa: 98, fb: -70 }), .5]], { skill: 'spear' }),
  reap: M(.86, [.44, .50], 130, 24, 22, 90, .7, [[.40, P({ cr: 24, ln: -.1, hx: -30, hy: -20, sa: -170, fa: 14, fb: -50 }), .5], [.48, P({ cr: 14, ln: .3, hx: 52, hy: 30, sa: 60, fa: 62, fb: -48 }), 1.8], [.68, P({ cr: 10, ln: .1, hx: 34, hy: 52, sa: 96, fa: 62, fb: -48 }), .5]], { shot: 1 }),
  // slave: two short cuts, then the blade flies out on its chain and drags the foe in
  c1: M(.36, [.10, .17], 162, 10, 10, 250, .24, [[.08, P({ cr: 20, ln: .1, hx: -6, hy: 22, sa: 145, th: 0, ox: 30, oy: -34, fa: 30, fb: -36 }), .6], [.155, P({ cr: 26, ln: .48, hx: 48, hy: -38, sa: -46, th: 0, ox: -14, oy: -34, fa: 62, fb: -44 }), 1.4], [.25, P({ cr: 26, ln: .48, hx: 38, hy: -50, sa: -64, th: 0, ox: -16, oy: -36, fa: 62, fb: -44 }), .5]]),
  c2: M(.38, [.11, .18], 166, 11, 11, 220, .25, [[.09, P({ cr: 26, ln: .4, hx: -14, hy: -44, sa: -160, th: 0, ox: 26, oy: -36, fa: 42, fb: -38 }), .6], [.165, P({ cr: 15, ln: .12, hx: 50, hy: 18, sa: 48, th: 0, ox: -18, oy: -30, fa: 58, fb: -44 }), 1.4], [.26, P({ cr: 14, ln: .04, hx: 30, hy: 40, sa: 92, th: 0, ox: -20, oy: -32, fa: 58, fb: -44 }), .5]]),
  c3: M(.60, [.17, .27], 335, 21, 24, 70, .38, [[.15, P({ cr: 18, ln: -.2, hx: -32, hy: 20, sa: 168, th: 0, ox: 34, oy: -14, fa: 18, fb: -48 }), .6], [.21, P({ cr: 24, ln: .5, hx: 64, hy: 2, sa: -1, th: 0, ox: -22, oy: -20, fa: 60, fb: -50 }), 1.8], [.28, P({ cr: 25, ln: .46, hx: 62, hy: 0, sa: -2, th: 0, ox: -20, oy: -22, fa: 60, fb: -50 }), 1], [.39, P({ cr: 24, ln: -.16, hx: -6, hy: -18, sa: 24, th: 1, fa: 34, fb: -52 }), .6]], { chain: 1, pull: 1 }),
  // smith: slow, wide and heavy; both can be held back to hit harder
  h1: M(.60, [.18, .28], 188, 22, 26, 220, .40, [[.16, P({ cr: 10, ln: -.14, hx: -30, hy: 14, sa: 176, fa: 22, fb: -46 }), .6], [.27, P({ cr: 24, ln: .46, hx: 54, hy: -24, sa: -26, fa: 66, fb: -48 }), 1.8], [.40, P({ cr: 27, ln: .5, hx: 30, hy: -56, sa: -84, fa: 66, fb: -48 }), .5]], { charge: 1 }),
  h2: M(.76, [.27, .37], 200, 33, 42, 250, .56, [[.24, P({ cr: 2, ln: -.28, hx: -14, hy: 60, sa: 166, fa: 14, fb: -50 }), .5], [.36, P({ cr: 36, ln: .6, hx: 54, hy: -56, sa: -46, fa: 78, fb: -52 }), 2], [.56, P({ cr: 37, ln: .6, hx: 50, hy: -60, sa: -52, fa: 78, fb: -52 }), .4]], { heavy: 1, charge: 1 }),
  // monk: both ends of a staff, and the answer to a blow that was turned away
  t1: M(.42, [.11, .19], 188, 11, 14, 210, .28, [[.09, P({ cr: 12, ln: -.04, hx: -8, hy: 28, sa: 138, fa: 24, fb: -40 }), .6], [.17, P({ cr: 20, ln: .36, hx: 50, hy: -30, sa: -32, fa: 58, fb: -44 }), 1.5], [.27, P({ cr: 20, ln: .38, hx: 40, hy: -42, sa: -48, fa: 58, fb: -44 }), .5]]),
  t2: M(.42, [.11, .19], 184, 11, 14, 190, .28, [[.09, P({ cr: 20, ln: .34, hx: -16, hy: -30, sa: -170, fa: 40, fb: -38 }), .6], [.17, P({ cr: 12, ln: .06, hx: 48, hy: 30, sa: 58, fa: 54, fb: -44 }), 1.5], [.27, P({ cr: 10, ln: -.02, hx: 32, hy: 44, sa: 92, fa: 54, fb: -44 }), .5]]),
  t3: M(.60, [.17, .27], 222, 21, 26, 380, .42, [[.16, P({ cr: 24, ln: .02, hx: -32, hy: 2, sa: 178, fa: 20, fb: -50 }), .6], [.26, P({ cr: 27, ln: .58, hx: 62, hy: -10, sa: -8, fa: 80, fb: -56 }), 1.8], [.40, P({ cr: 28, ln: .56, hx: 52, hy: -28, sa: -34, fa: 80, fb: -56 }), .5]]),
  mr: M(.50, [.09, .19], 230, 30, 42, 460, .34, [[.07, P({ cr: 24, ln: .1, hx: -28, hy: -6, sa: 4, fa: 24, fb: -50 }), .6], [.17, P({ cr: 28, ln: .64, hx: 66, hy: -2, sa: 0, fa: 84, fb: -58 }), 1.8], [.32, P({ cr: 27, ln: .58, hx: 58, hy: -8, sa: -4, fa: 84, fb: -58 }), .5]]),
  kill: M(.70, [.24, .34], 999, 0, 0, 0, .60, [[.22, P({ cr: 4, ln: -.2, hx: -12, hy: 54, sa: 165, fa: 22, fb: -44 }), .5], [.32, P({ cr: 28, ln: .5, hx: 52, hy: -48, sa: -56, fa: 60, fb: -48 }), 1.8], [.52, P({ cr: 28, ln: .5, hx: 48, hy: -56, sa: -66, fa: 60, fb: -48 }), .5]]),
};
// Shorter wind-up, same swing: the blade answers the button sooner.
for (const [n, d] of [['f1', .05], ['f2', .05], ['b1', .02], ['b2', .02], ['b3', .02], ['k1', .045], ['k2', .07]]) { const m = MOVES[n]; m.hit = m.hit.map(t => t - d); m.k.forEach(k => { k[0] -= d; }); m.dur -= d; m.next -= d; }
// How a hit lands. stop: freeze in seconds, in clear steps like fighting games (light 5, medium 8, heavy 12 frames; thin blades cut through with less). ang: direction of the cut. pop: how the body bends.
export const IMPACT = {
  f1: { stop: .085, ang: .75, pop: 'hurtDown', push: 210 }, f2: { stop: .11, ang: -.95, pop: 'hurtUp', push: 300, lift: 0 },
  b1: { stop: .05, ang: .7, pop: 'hurtDown', push: 150 }, b2: { stop: .055, ang: -.8, pop: 'hurtUp', push: 160 }, b3: { stop: .13, ang: -.06, pop: 'hurt', push: 560, lift: 330 },
  s1: { stop: .065, ang: .02, pop: 'hurt', push: 230 }, s2: { stop: .075, ang: .7, pop: 'hurtDown', push: 200 }, s3: { stop: .13, ang: .0, pop: 'hurt', push: 560, lift: 260 }, pierce: { stop: .15, ang: .0, pop: 'hurt', push: 640, lift: 300 }, reap: { stop: .13, ang: -.9, pop: 'hurtUp', push: 420, lift: 300 },
  c1: { stop: .055, ang: .7, pop: 'hurtDown', push: 150 }, c2: { stop: .06, ang: -.8, pop: 'hurtUp', push: 150 }, c3: { stop: .11, ang: 0, pop: 'hurtDown', push: 0 }, h1: { stop: .14, ang: .5, pop: 'hurtDown', push: 330 }, h2: { stop: .21, ang: 1.1, pop: 'hurtDown', push: 640, lift: 440 },
  t1: { stop: .065, ang: .65, pop: 'hurtDown', push: 200 }, t2: { stop: .065, ang: -.75, pop: 'hurtUp', push: 200 }, t3: { stop: .13, ang: .05, pop: 'hurt', push: 560, lift: 300 }, mr: { stop: .16, ang: 0, pop: 'hurt', push: 520, lift: 280 },
  k1: { stop: .125, ang: .55, pop: 'hurtDown', push: 300 }, k2: { stop: .2, ang: 1.1, pop: 'hurtDown', push: 620, lift: 420 }, dash: { stop: .12, ang: .04, pop: 'hurt', push: 260, lift: 300 }, slam: { stop: .2, ang: 1.3, pop: 'hurtUp', push: 520, lift: 560 },
};
// rank is the standing in the world, from slave to king. Two steps or more between two fighters matter: see GAP.
export const KIND = {
  slave: { name: '노예', rank: 0, light: 1, hp: 98, bal: 64, run: 335, size: .96, combo: ['c1', 'c2', 'c3'], power: .97, idle: 'idleSlave', foe: { hp: 70, bal: 56, moves: ['c1', 'c1 c2', 'c2'], wind: .40, cd: [.5, 1.2], guard: .05, dmg: 1.35, reach: -14, long: ['c3', 290, .5] } },
  smith: { name: '장인', rank: 2, light: 1, hp: 125, bal: 90, run: 264, size: 1.07, combo: ['h1', 'h2'], power: .96, idle: 'idleSmith', foe: { hp: 160, bal: 125, moves: ['h1', 'h1 h2', 'h2'], wind: .38, cd: [.35, .95], guard: .1, dmg: 1.35, reach: -10 } },
  monk: { name: '수도사', rank: 2, light: 1, hp: 115, bal: 95, run: 300, size: 1.01, combo: ['t1', 't2', 't1', 't3'], power: 1, idle: 'idleMonk', foe: { hp: 118, bal: 96, moves: ['t1', 't1 t2', 't3'], wind: .33, cd: [.5, 1.2], guard: .68, dmg: 1.4, reach: -4, far: 165 } },
  farmer: { name: '농부', rank: 1, light: 1, hp: 95, bal: 60, run: 285, size: .97, combo: ['f1', 'f2'], power: .95, idle: 'idleFarmer', foe: { hp: 74, bal: 60, moves: ['f1', 'f1 f2', 'f2'], wind: .40, cd: [.5, 1.2], guard: .1, dmg: 1.4, reach: -14 } },
  bandit: { name: '도적', rank: 1, light: 1, hp: 105, bal: 64, run: 375, size: 1, combo: ['b1', 'b2', 'b3'], power: 1, idle: 'idleBandit', foe: { hp: 88, bal: 76, moves: ['b1', 'b1 b2', 'b1 b2 b3', 'b3'], wind: .30, cd: [.3, .95], guard: .14, dmg: 1.8, reach: -28 } },
  spear: { name: '창병', rank: 2, light: 1, hp: 120, bal: 80, run: 300, size: 1.02, combo: ['s1', 's1', 's2', 's3'], power: 1.02, idle: 'idleSpear', foe: { hp: 112, bal: 88, moves: ['s1', 's1 s1', 's1 s2', 's3'], wind: .34, cd: [.4, 1.05], guard: .2, dmg: 1.45, reach: 26, far: 205 } },
  knight: { name: '기사', rank: 3, hp: 150, bal: 95, run: 275, size: 1.07, combo: ['k1', 'k1', 'k2'], power: 1.08, idle: 'idleKnight', foe: { hp: 225, bal: 140, moves: ['k1', 'k1 k1', 'k2'], wind: .36, cd: [.25, .8], guard: .55, dmg: 1.3, reach: -8 } },
  captain: { name: '기사단장', rank: 4, hp: 200, bal: 130, run: 310, size: 1.17, combo: ['k1', 'k1', 'k2'], power: 1.2, idle: 'idleKnight', foe: { hp: 270, bal: 170, moves: ['k1 k1', 'k2', 'k1 k2', 'k1 k1 k2'], wind: .30, cd: [.15, .55], guard: .5, dmg: 1.35, reach: 6 } },
  king: { name: '왕', rank: 5, hp: 220, bal: 150, run: 300, size: 1.2, combo: ['k1', 's1', 'k1', 'k2'], power: 1.25, idle: 'idleKing', foe: { hp: 290, bal: 180, moves: ['k1 k1', 'k1 s1 k2', 's3 k1', 'k1 k1 k2', 's1 s1 k1'], wind: .30, cd: [.2, .6], guard: .4, dmg: 1.35, reach: 8 } },
};
// What a skill is, which body it is torn from, and how long it rests.
export const SKILL = { bandit: { move: 'dash', cd: 6, inv: .26 }, knight: { move: 'slam', cd: 10, inv: .42 }, spear: { move: 'pierce', cd: 7, inv: .12 } };
// The same three skills, changed by the body that uses them.
export const TRAIT = {
  slave: { pull: 1, reach: 1.15 }, farmer: { trip: 1 }, bandit: { twice: .55 }, smith: { heavy: 1, bal: 2, rate: .86 }, monk: { ward: 1 }, spear: { far: 1, reach: 1.4 }, knight: { armor: 1 }, captain: { wave: 1 }, king: { wave: 1 },
};
const ways = {}; for (const k in TRAIT) { const t = TRAIT[k]; ways[k] = Object.fromEntries(Object.values(SKILL).map(({ move }) => { const m = MOVES[move]; return [move, { ...m, ...t, heavy: m.heavy || t.heavy, reach: m.reach * (t.reach || 1), bal: m.bal * (t.bal || 1) }]; })); }
// GAP: how far apart two standings must be. awe: lower foes hesitate this long when they first meet you. A body that far below its victim learns twice as much, once a fight.
export const GAP = 2, AWE = 1.5, below = (a, b) => KIND[a.kind].rank <= KIND[b.kind].rank - GAP;
/** How far a chained blade has flown from the hand, 0..1. */
export const reel = f => { const m = f.move; if (!m?.chain) return 0; const t = f.mt, a = m.hit[0]; return t < a - .03 ? 0 : t < a + .05 ? (t - a + .03) / .08 : t < m.hit[1] ? 1 : clamp(1 - (t - m.hit[1]) / .15, 0, 1); };
export const FULL = .75; // seconds until a held blow is at its strongest
export const GIVES = { smith: 'knight', monk: 'spear', bandit: 'bandit', spear: 'spear', knight: 'knight', captain: 'knight', king: 'knight' }, OF = { l: 'slave', h: 'smith', m: 'monk', f: 'farmer', b: 'bandit', s: 'spear', k: 'knight', C: 'captain', K: 'king' };
// One run: four places. Each fight picks one of its line-ups; after a + come those who arrive later.
const ROAD = [
  [['b'], ['lb', 'bl', 'fb'], ['lb+b', 'lf+b', 'bb+l'], ['h'], ['bb+f', 'lf+bb', 'lbl+b'], ['s']],
  [['sb', 'hb', 'b+sb'], ['m'], ['k'], ['ss', 'hb+s', 's+mb'], ['hb+b', 'bb+m', 'ls+h'], ['kb', 'k+hb', 'kl+b']],
  [['ks', 'k+sm', 'hs+k'], ['kk', 'k+k', 'kh+k'], ['msb+k', 'hbs+k', 'sb+kb'], ['sm+bb', 'bs+hs', 'k+lbs'], ['kk+s', 'km+k', 'kh+bs'], ['C']],
  [['sm+bs', 'kb+h', 'mb+k'], ['ks+m', 'hs+ks', 'kb+km'], ['kk+k', 'km+k', 'kk+sh'], ['K']],
];
const EASE = [1.1, 1.56, 1.86, 1.94], TOUGH = [1.3, 1.7, 2.1, 2.2];
export function makePlan(rnd, rev) {
  const plan = []; ROAD.forEach((slots, zone) => slots.forEach((v, i) => { const pick = v[Math.floor(rnd() * v.length)], squads = pick.split('+').map(q => [...q].map(c => OF[c])); plan.push({ zone, squads, ease: EASE[zone] * (pick === 'k' ? .72 : 'shm'.includes(pick) ? .85 : 1), boss: pick === 'C' || pick === 'K', king: pick === 'K', first: pick }); }));
  if (rev) { const i = REV_AT[rev.kind]; plan.splice(i, 0, { zone: plan[i - 1].zone, squads: [[rev.kind]], ease: 1, rev: 1 }); }
  plan.forEach((w, i) => { w.x = 760 + i * STEP; }); return plan;
}
// OWN: a body rests less after the skill that is its own.
// ROLL: two rolls, each comes back in `back` seconds, one after the other; untouchable for the first `safe` seconds; `gap` before the next one.
export const ROLL = { max: 2, back: 1.5, safe: .22, gap: .15 };
// MEND: between fights the owner's life fills up by itself, this much of it a second.
export const MEND = { speed: .5 };
export const OWN = .6, HEAL = .15, REACH = 235, STEP = 880, REV_AT = { slave: 4, smith: 9, monk: 11, farmer: 4, bandit: 7, spear: 11, knight: 15, captain: 19, king: 19 };
/** Who sits on the throne next: the body that was held when the last king fell. */
export function nextKing(g) { const l = g.lineage.at(-1); return { n: g.king.n + 1, kind: l.kind, kills: g.kills, skills: Object.keys(g.skill).filter(k => g.skill[k]) }; }
export const FIRST_KING = { n: 1, kind: 'king', kills: 0, skills: ['bandit', 'knight'] };
/** Who comes back next time: the strongest owner the sword threw away. If nobody was thrown away, one who is still waiting keeps waiting. */
export function revenant(g) {
  const c = g.lineage.filter(l => l.end === 'traded').sort((a, b) => KIND[b.kind].rank - KIND[a.kind].rank || b.kills - a.kills)[0];
  if (c) { const u = Object.entries(c.used || {}).sort((a, b) => b[1] * SKILL[b[0]].cd - a[1] * SKILL[a[0]].cd)[0]; return { kind: c.kind, kills: c.kills, skill: u ? u[0] : GIVES[c.kind] || 'bandit', times: (c.times || 0) + 1 }; } return g.rev && !g.revDone ? g.rev : null;
}

export function poseAt(m, t, from) {
  let t0 = 0, a = from; for (const [t1, p, e] of m.k) { if (t <= t1) return mix(a, p, Math.pow(clamp((t - t0) / (t1 - t0), 0, 1), e)); t0 = t1; a = p; } const q = clamp((t - t0) / (m.dur - t0), 0, 1); return mix(a, from, q * q * (3 - 2 * q));
}
export function mix(a, b, t) { const o = {}; for (const k in base) o[k] = lerp(a[k], b[k], t); return o; }
export function runPose(ph, kind, back) { const s = Math.sin(ph), c = Math.cos(ph), b = kind === 'bandit', w = b ? 58 : 46; return P({ cr: (b ? 20 : 11) - Math.abs(s) * 5, ln: back ? -.06 : b ? .52 : .3, hx: b ? -10 + s * 5 : 18 + s * 4, hy: b ? -34 : -36, sa: b ? 192 : 30 + s * 5, th: b ? 0 : 1, ox: 22 * c, oy: -26, fa: c * w, fb: -c * w, ya: Math.max(0, -s) * 27, yb: Math.max(0, s) * 27 }); }

// Stages: every fight on the road except the visit of a returning owner. After each fifth one the run is kept.
export const STAGE = 5;
export const stageOf = (plan, i) => plan.slice(0, i + 1).filter(w => !w.rev).length, stages = plan => plan.filter(w => !w.rev).length;
/** Everything needed to stand here again. w: the last fight that was won. Returns null where nothing is kept. */
export function snapshot(g, w) {
  const done = stageOf(g.plan, w); if (w < 0 || done % STAGE || !done || !g.plan[w + 1]) return null; const h = g.host, s = g.foes.find(f => f.follow && f.weak && f.state !== 'dead');
  return { stage: done + 1, wave: w, seed: g.seed, rev: g.rev, revDone: g.revDone || null, kind: h.kind, old: !!h.rev, own: h.kills, skill: { ...g.skill }, kills: g.kills, t: g.t, lineage: g.lineage.map(l => ({ ...l, used: { ...l.used } })), spare: s ? { kind: s.kind, old: !!s.rev } : null };
}
export function resume(s, king) {
  const g = new Game(s.seed, s.rev, king), K = KIND[s.kind], x = g.plan[s.wave].x + 440; g.phase = 'play'; g.t = s.t; g.wave = s.wave; g.revDone = s.revDone; g.skill = { ...g.skill, ...s.skill }; g.kills = s.kills; g.lineage = s.lineage.map(l => ({ ...l, used: { ...l.used } })); g.sword.free = false;
  const h = g.host = g.make(s.kind, x, true); h.kills = s.own; if (s.old) { h.rev = s.rev; h.hp = h.max = K.hp * 1.25; }
  if (s.spare) { const f = g.make(s.spare.kind, x - 200, false); f.dir = 1; if (s.spare.old) f.rev = s.rev; f.weak = f.follow = true; f.hp = f.max * .12; f.wcd = 4; f.ease = g.plan[s.wave].ease; f.skills = []; g.foes.push(f); } return g;
}

let uid = 0;
export class Game {
  constructor(seed = 1, rev = null, king = FIRST_KING) { this.rev = rev; this.king = king; this.shots = []; this.rolls = ROLL.max; this.rollT = 0; this.rollGap = 0; this.r = this.seed = seed >>> 0 || 1; this.events = []; this.t = 0; this.stop = 0; this.slow = 0; this.slowK = 1; this.phase = 'title'; this.foes = []; this.bodies = []; this.wave = -1; this.fight = false; this.kills = 0; this.skill = { bandit: 0, knight: 0, spear: 0 }; this.cd = { bandit: 0, knight: 0, spear: 0 }; this.plan = makePlan(() => this.rnd(), rev); this.end = this.plan.at(-1).x + 560; this.lineage = []; this.host = this.make('slave', -230, true); this.host.dir = 1; this.host.pose = P({ cr: 3, ln: .06, hx: 4, hy: -58, sa: 0, th: 0, ox: 2, oy: -60, fa: 14, fb: -14, hd: .12 }); this.sword = { x: 0, free: true }; this.cut = null; this.last = null; this.buf = { atk: 0, roll: 0, swap: 0, q: 0, r: 0, f: 0 }; this.best = 0; this.parries = 0; }
  rnd() { this.r = (this.r + 0x6D2B79F5) | 0; let t = Math.imul(this.r ^ this.r >>> 15, 1 | this.r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  say(type, o = {}) { this.events.push({ type, ...o }); }
  make(kind, x, host) { const K = KIND[kind]; return { id: ++uid, kind, x, dir: host ? 1 : -1, vx: 0, host, state: 'idle', t: 0, hp: host ? K.hp : K.foe.hp, max: host ? K.hp : K.foe.hp, bal: 0, balMax: host ? K.bal : K.foe.bal, balWait: 0, combo: 0, move: null, mt: 0, hit: null, inv: 0, ph: 0, pose: { ...POSE[K.idle] }, from: { ...POSE[K.idle] }, cd: .5 + this.rnd() * .6, queue: [], flash: 0, guardT: 9, seen: 0, look: this.rnd(), kills: 0, since: this.t }; }
  /** The thrown-away owner: more life for every kill made in that body, and one skill it still remembers. */
wake(f) { const v = this.rev, k = Math.min(16, v.kills), grudge = Math.min(3, v.times - 1) * .1, L = KIND[f.kind].light; f.rev = v; f.skills = v.skill ? [v.skill] : []; f.max = f.hp = f.max * (L ? 2.3 : 1.45) * (1 + k * .016 + grudge); f.balMax *= L ? 1.7 : 1.25; f.ease = (L ? 1.0 : 1.25) + k * .01 + grudge * .5; f.scd = 1.6; }
  /** The one on the throne: whoever wore the sword last time, or the very first owner. Later kings are harder. */
  crown(f) { const v = this.king, n = Math.min(6, v.n - 1), K = KIND[f.kind]; f.king = v; f.lives = 3; f.phase = 1; f.max = f.hp = Math.max(K.foe.hp, 215) * (K.light ? 1.5 : 1.38) * (1 + n * .05); f.bal = 0; f.balMax = Math.max(K.foe.bal, 140) * (1 + n * .04); f.ease = 1.26 + n * .04; f.skills = v.skills; f.scd = 3; }
  /** The picture freezes with the blade in the body, not on its way there. */
  contact(a) { const m = a.move; if (!m) return; const k = m.k.find(k => k[0] > m.hit[0] + .02), t = k ? k[0] - (a.name === 'slam' || a.name === 'dash' ? 0 : .012) : a.mt; if (a.mt < t) { if (a.name !== 'dash') a.mt = t; a.pose = poseAt(m, t, a.from); } }
  hold(t) { this.stop = Math.max(this.stop, t); }
  bend(f, name, k = .92) { f.pop = POSE[name]; const u = f.pose.up, q = f.pose.rot; f.pose = mix(f.pose, f.pop, k); f.pose.up = u; f.pose.rot = q; }
  launch(f, vy, vx) { f.h = Math.max(1, f.h || 0); f.vy = vy; f.vx = vx; f.air = true; f.bounced = false; }
  /** Flight after a heavy blow: up, down, one small bounce, then flat on the ground. */
  fly(f, dt) { if (!f.air) return false; f.vy -= 1900 * dt; f.h += f.vy * dt; f.x += f.vx * dt; if (f.h <= 0) { if (!f.bounced && f.vy < -260) { f.bounced = true; f.vy *= -.28; f.vx *= .55; f.h = 1; this.say('land', { x: f.x, f, hard: 1 }); } else { f.h = 0; f.air = false; f.vx *= .6; f.landT = 0; this.say('land', { x: f.x, f }); } } this.blend(f, f.bounced ? POSE.dead : POSE.fly, dt, f.bounced ? 14 : 18); f.pose.up = f.h + (f.bounced ? -40 : 0); return true; }
  set(f, s) { if (s !== 'dead' && s !== 'knock' && (f.air || f.h)) { f.air = false; f.h = 0; f.pose.rot = 0; f.pose.up = 0; } f.state = s; f.t = 0; f.move = null; f.hit = null; }
  start(f, name) { f.state = 'move'; f.t = 0; f.mt = 0; f.name = name; f.move = f.host && TRAIT[f.kind] && ways[f.kind][name] || MOVES[name]; f.ch = 0; f.again = 0; f.hit = new Set(); f.from = { ...f.pose }; f.swung = false; f.warned = false; }
  active(f) { return f.state !== 'dead' && !f.weak; }
  open(f) { return f.state !== 'dead' && f.state !== 'rise' && (f.weak || f.state === 'broken' && !(f.lives > 1)); }
  /** The body the sword can move to: one whose stance is broken, or one that is nearly beaten and marked. Broken ones come first. */
  pick() { const h = this.host; let best = null, d0 = 1e9; for (const f of this.foes) { if (!this.open(f)) continue; const d = Math.abs(f.x - h.x); if (d < REACH && d + (f.state === 'broken' ? 0 : 500) < d0) { d0 = d + (f.state === 'broken' ? 0 : 500); best = f; } } return best; }
  /** The one a click would finish. A marked foe is safe behind your back, or while somebody dangerous is near. */
  prey() { const h = this.host; let best = null, d0 = 1e9; for (const f of this.foes) { const d = Math.abs(f.x - h.x); if (f.state === 'dead' || f.state === 'rise' || d > REACH || f.state !== 'broken' && !f.weak || f.weak && d > 40 && Math.sign(f.x - h.x) !== h.dir) continue; const c = d + (f.state === 'broken' && !f.weak ? 0 : 500) + (d > 40 && Math.sign(f.x - h.x) !== h.dir ? 150 : 0); if (c < d0) { d0 = c; best = f; } } if (best?.weak && this.foes.some(f => this.active(f) && f.state !== 'broken' && Math.abs(f.x - h.x) < 360)) return null; return best; }
  idle(f) { return POSE[KIND[f.kind].idle]; }
  /** Nearly beaten: marked in red, falls back, still dangerous now and then, and does not heal. */
  weaken(f, dir, I, big) { f.weak = true; f.hp = f.max * .12; f.queue = []; f.chain = 0; f.press = 0; f.angry = 0; f.wcd = 3.6 + this.rnd() * 2; this.hold(.12); this.slow = Math.max(this.slow, .16); this.slowK = .4; this.set(f, 'knock'); f.dir = -dir; this.launch(f, big ? 380 : 240, dir * (big ? 520 : 330)); f.pose.rot = -.3; this.say('weak', { f, dir }); }
  /** A boss loses one of its lives and gets up angrier. */
  wound(f, dir) { f.lives--; f.phase = (f.phase || 1) + 1; f.hp = f.max; f.bal = 0; this.set(f, 'rise'); f.queue = []; f.chain = 0; this.bend(f, 'hurtUp'); f.vx = dir * 620; f.scd = 1; this.say('phase', { f, dir }); }

  begin() { this.phase = 'grab'; this.gt = 0; }
  update(real, inp) {
    const B = this.buf; if (inp.atk) B.atk = .26; if (inp.roll) B.roll = .22; if (inp.swap) B.swap = .2; if (inp.q) B.q = .2; if (inp.r) B.r = .2; if (inp.f) B.f = .2; if (inp.guardEdge) this.host.guardT = 0; this.held = !!inp.hold;
    for (const f of [this.host, ...this.foes]) { f.flash = Math.max(0, f.flash - real); f.flinch = Math.max(0, (f.flinch || 0) - real); }
    if (this.stop > 0) { this.stop -= real; return 0; }
    if (this.slow > 0) this.slow -= real; const dt = real * (this.slow > 0 ? this.slowK : 1); this.t += dt;
    for (const b of this.bodies) if (b.air || b.t < 2.6) this.stepBody(b, dt);
    if (this.phase === 'title') return dt;
    if (this.phase === 'grab') { this.gt += dt; const h = this.host; if (h.x < -34) { h.x += 150 * dt; h.ph += dt * 7; h.pose = runPose(h.ph, 'farmer'); h.pose.hx = 10; h.pose.sa = 0; h.pose.th = 0; } else { h.gr = (h.gr || 0) + dt; const p = h.gr < .7 ? POSE.grab : POSE.lift; this.blend(h, p, dt, h.gr < .7 ? 7 : 11); if (h.gr > .55 && this.sword.free) { this.sword.free = false; this.say('grab', { x: h.x + 34 }); this.lineage.push({ kind: 'slave', kills: 0, t: 0 }); } if (h.gr > 1.7) { this.phase = 'play'; this.t = 0; this.say('play'); } } return dt; }
    if (this.phase === 'win') { this.pt += dt; const h = this.host, d = this.end + 118 - h.x; if (d > 4) { const v = Math.min(190, 60 + d * 3); h.x += v * dt; h.dir = 1; h.ph += v * dt / 31; this.blend(h, runPose(h.ph, h.kind), dt, 14); } else { h.sat = (h.sat || 0) + dt; h.dir = -1; this.blend(h, POSE.sit, dt, 5); } for (const f of this.foes) this.blend(f, this.idle(f), dt, 6); return dt; }
    if (this.phase === 'over') { this.pt += dt; this.host && this.stepBody(this.host, dt); for (const f of this.foes) this.blend(f, this.idle(f), dt, 6); return dt; }
    if (this.last) { this.last.t += real; const f = this.last.f; if (inp.swap && f) { this.last = null; this.slow = 0; this.betray(f, true); } else if (this.last.t > this.last.len) { this.last = null; this.slow = 0; this.lose(); } else { for (const b of [this.host, ...this.foes]) this.stepBody(b, dt); } return dt; }
    if (this.cut) { this.stepCut(dt); return dt; }
    for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt);
    this.stepHost(dt, inp); this.stepShots(dt); for (const f of this.foes) if (!this.cut && !this.last) this.stepFoe(f, dt); this.foes = this.foes.filter(f => !(f.state === 'dead' && f.t > 1.7 && !f.air && (f.gone || this.bodies.push(f))));
    this.separate(); this.waves(); return dt;
  }
  blend(f, p, dt, k = 16) { const q = 1 - Math.exp(-k * dt); for (const i in p) f.pose[i] = lerp(f.pose[i], p[i], q); }
  stepBody(f, dt) { f.t += dt; if (this.fly(f, dt)) return; f.x += f.vx * dt; f.vx *= Math.exp(-6 * dt); if (f.state === 'dead') this.blend(f, POSE.dead, dt, f.t < .12 ? 5 : 9); else if (f.state === 'broken') this.blend(f, POSE.broken, dt, 12); else this.blend(f, this.idle(f), dt, 7); }

  spawn(w, squad, late) { let l = 0, q = 0; squad.forEach((k, i) => { const back = squad.length > 1 && i % 2 === 1, d = back ? -(late ? 640 : 520) - 90 * l++ : (late ? 640 : 450) + 110 * q++; const f = this.make(w.king ? this.king.kind : k, clamp(late ? this.host.x + d * (this.rnd() < .5 && !back ? -1 : 1) : w.x + d, w.x - 900, w.x + 900), false); f.dir = Math.sign(this.host.x - f.x) || 1; f.ease = w.ease || 1; if (!w.rev && !w.king) f.hp = f.max *= TOUGH[w.zone]; if (w.rev) this.wake(f); if (w.king) { this.crown(f); f.x = this.end + 118; f.state = 'throne'; f.pose = { ...POSE.sit }; f.dir = -1; } if (k === 'captain' && !w.king) { f.lives = 2; f.phase = 1; f.skills = ['knight']; f.scd = 4; f.ease *= .95; } this.foes.push(f); }); this.bow(); }
  /** Those far below the owner's standing hesitate at first sight. */
  bow() { let n = 0; for (const f of this.foes) if (this.active(f) && !f.rev && !f.lives && f.bowed !== this.host.id && below(f, this.host)) { f.bowed = this.host.id; f.awe = AWE; n++; } if (n) this.say('awe', { n }); }
  waves() {
    const h = this.host, live = this.foes.filter(f => this.active(f)).length; if (!this.fight) { const w = this.plan[this.wave + 1]; if (w && h.x > w.x - 180) { this.wave++; this.fight = true; this.upset = false; w.left = w.squads.slice(1); this.spawn(w, w.squads[0]); this.say('wave', { n: this.wave, king: w.king ? this.king : null, rev: w.rev ? this.rev : null }); } else if (!w && h.x > this.end) this.win(); }
    else { const w = this.plan[this.wave]; if (w.left?.length && live <= 1) { this.spawn(w, w.left.shift(), true); this.say('more', {}); } else if (!live) { this.fight = false; this.shots = []; if (!w.king && h.hp < h.max) this.say('mend'); const weak = this.foes.filter(f => f.weak && f.state !== 'dead').sort((a, b) => KIND[b.kind].rank - KIND[a.kind].rank || Math.abs(a.x - h.x) - Math.abs(b.x - h.x)); weak.forEach((f, i) => { f.follow = i === 0; }); this.say('clear', { n: this.wave, spare: weak[0] || null, boss: w.boss }); } }
    // Only one marked foe follows; the others are left where they lie.
    if (!this.fight) for (const f of this.foes) if (f.weak && f.state !== 'dead' && !f.follow && Math.abs(f.x - h.x) > 560) { this.set(f, 'dead'); f.t = 0; }
    // Nobody ends up where the owner cannot go.
    const w = this.plan[this.wave]; if (this.fight) for (const f of this.foes) { const o = f.x - w.x; if (Math.abs(o) > 690 && (f.weak || f.state !== 'idle' && f.state !== 'move')) f.x -= Math.sign(o) * Math.min(Math.abs(o) - 690, 15); }
    if (this.fight) h.x = clamp(h.x, w.x - 720, w.x + 720); else h.x = Math.max(h.x, w ? w.x - 860 : -120); for (const f of this.foes) if (f.follow && Math.abs(f.x - h.x) > 760) f.x = h.x - Math.sign(h.x - f.x) * 760;
  }
  /** A cut that runs along the ground. It can be blocked, rolled through, or thrown back. */
  stepShots(dt) {
    const h = this.host; for (const s of this.shots) { s.t += dt; s.x += s.dir * 780 * dt; if (s.mine) { for (const f of this.foes) if (this.active(f) && f.state !== 'rise' && !s.hit.has(f) && !s.by.hit?.has(f) && Math.abs(f.x - s.x) < 50) { s.hit.add(f); this.hitFoe({ x: s.x, dir: s.dir, kind: s.kind, name: 'reap', combo: 1, vx: 0 }, f, s.mine); } } else if (s.back) { const f = this.foes.find(f => this.active(f) && f.state !== 'rise' && Math.abs(f.x - s.x) < 46); if (f) { s.t = 9; f.bal += 46; f.balWait = 1.5; f.flinch = .25; f.flash = .05; this.hold(.1); this.say('hit', { x: f.x, f, dir: s.dir, heavy: true, metal: !KIND[f.kind].light, ang: -.9, n: 1 }); if (f.bal >= f.balMax && f.state !== 'broken') this.crack(f); } }
      else if (Math.abs(s.x - h.x) < 44 && !s.hit.has(h)) { const a = { x: s.x - s.dir * 60, dir: s.dir, kind: s.kind, name: 'reap', hit: s.hit, vx: 0, bal: 0, balMax: 1e9, ease: s.ease }; const p = this.parries; this.hitHost(a, h, MOVES.reap); if (this.parries > p) { s.back = true; s.dir = -s.dir; s.t = 0; } else if (s.hit.has(h)) s.t = Math.max(s.t, 1.1); } }
    this.shots = this.shots.filter(s => s.t < 1.5);
  }
  separate() { const all = [this.host, ...this.foes.filter(f => f.state !== 'dead')]; /* fighters walk past the ones that were spared */ for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]; if (a.state === 'roll' || a.move?.through || !a.weak !== !b.weak) continue; const d = b.x - a.x, m = i ? 74 : 62; if (Math.abs(d) < m) { const p = (m - Math.abs(d)) * (d < 0 ? -1 : 1) * .5; a.x -= p * (i ? 1 : .6); b.x += p * (i ? 1 : 1.4); } } }

  stepHost(dt, inp) {
    const h = this.host, K = KIND[h.kind]; h.t += dt; h.inv = Math.max(0, h.inv - dt); h.guardT += dt; h.answer = Math.max(0, (h.answer || 0) - dt); h.balWait -= dt; if (h.balWait < 0) h.bal = Math.max(0, h.bal - 26 * dt);
    for (const k in this.buf) this.buf[k] = Math.max(0, this.buf[k] - dt);
    if (this.buf.swap > 0) { this.buf.swap = 0; const f = this.pick(); if (f && h.state !== 'broken') { this.betray(f, false); return; } else this.say('no', { why: h.state === 'broken' ? 'self' : this.foes.some(e => e.state === 'broken' && e.lives > 1) ? 'boss' : this.foes.some(e => this.open(e)) ? 'far' : 'strong' }); }
    const free = h.state === 'idle' || h.state === 'guard' || h.state === 'move' && h.mt > h.move.next || h.state === 'parry' && h.t > .12, cancel = h.state === 'move' && (h.mt < h.move.hit[0] * .55 || h.ch > 0 && h.mt < h.move.hit[0]) || h.state === 'move' && h.mt > h.move.hit[1] + .03;
    if (!this.fight && this.wave >= 0 && !this.plan[this.wave].king) this.mend = 1 - h.hp / h.max;
    if (this.mend > 0) { const q = Math.min(this.mend, MEND.speed * dt); this.mend -= q; h.hp = Math.min(h.max, h.hp + h.max * q); if (h.hp >= h.max) this.mend = 0; }
    this.rollGap = Math.max(0, this.rollGap - dt); if (this.rolls < ROLL.max && (this.rollT += dt) >= ROLL.back) { this.rolls++; this.rollT = 0; }
    if (inp.roll && !this.rolls) this.say('noroll');
    if (this.buf.roll > 0 && this.rolls && !this.rollGap && (free || cancel)) { this.buf.roll = 0; this.rolls--; this.rollGap = .4 + ROLL.gap; this.set(h, 'roll'); h.dir = inp.mx ? Math.sign(inp.mx) : h.dir; h.from = { ...h.pose }; this.say('roll', { x: h.x }); }
    else if (free && [['q', 'bandit'], ['r', 'knight'], ['f', 'spear']].some(([k, n]) => { if (!(this.buf[k] > 0) || !this.skill[n] || this.cd[n]) return false; this.buf[k] = 0; this.used(n); this.face(inp); this.start(h, SKILL[n].move); this.cd[n] = SKILL[n].cd * (GIVES[h.kind] === n ? OWN : 1); h.inv = SKILL[n].inv; if (h.move.ward) h.bal = 0; return true; })) { }
    else if (this.buf.atk > 0 && free) { this.buf.atk = 0; this.face(inp); const b = this.prey(); if (b) { h.dir = Math.sign(b.x - h.x) || 1; this.start(h, 'kill'); h.victim = b; h.inv = 1; b.t = Math.min(b.t, 1); h.vx = (b.x - h.dir * 96 - h.x) * 5; } else if (h.answer > 0) { h.answer = 0; h.combo = 0; h.inv = Math.max(h.inv, .2); this.start(h, 'mr'); } else { h.combo = h.state === 'move' || h.t < .28 && h.combo ? h.combo % K.combo.length : 0; this.start(h, K.combo[h.combo]); h.combo++; } }
    else if ((inp.guard || h.guardT < .16) && (h.state === 'idle' || cancel && h.mt > (h.move?.hit[1] ?? 0))) { this.set(h, 'guard'); }
    if (h.state === 'move') { this.stepMove(h, dt); h.x += h.vx * dt; h.vx *= Math.exp(-7 * dt); return; }
    if (h.state === 'roll') { const q = h.t / .40; h.vx = h.dir * 640 * (1 - q * .72); h.x += h.vx * dt; h.inv = Math.max(h.inv, h.t < ROLL.safe ? .02 : 0); this.blend(h, { ...POSE.roll, rot: Math.min(1, q * 1.08) * 6.283 }, dt, 40); h.pose.rot = Math.min(1, q * 1.05) * 6.283; if (q >= 1) { h.pose.rot = 0; this.set(h, 'idle'); h.vx *= .4; } return; }
    if (h.state === 'hurt') { this.blend(h, h.pop || POSE.hurt, dt, 12); h.x += h.vx * dt; h.vx *= Math.exp(-8 * dt); if (h.t > .26) this.set(h, 'idle'); return; }
    if (h.state === 'broken') { this.blend(h, POSE.broken, dt, 14); h.x += h.vx * dt; h.vx *= Math.exp(-8 * dt); if (h.t > .9) { h.bal = 0; this.set(h, 'idle'); } return; }
    if (h.state === 'parry') { this.blend(h, POSE.parry, dt, 40); if (h.t > .2) this.set(h, inp.guard ? 'guard' : 'idle'); return; }
    if (h.state === 'guard') { if (!inp.guard && h.guardT > .16) this.set(h, 'idle'); this.blend(h, POSE.guard, dt, 30); const n = this.near(h, 420); if (n) h.dir = Math.sign(n.x - h.x) || 1; h.x += inp.mx * 95 * dt; return; }
    const n = this.near(h, 330), v = inp.mx * K.run; h.vx = lerp(h.vx, v, 1 - Math.exp(-15 * dt)); h.x += h.vx * dt;
    if (inp.mx) { h.dir = Math.sign(inp.mx); h.ph += Math.abs(h.vx) * dt / 31; const old = Math.floor((h.ph - Math.abs(h.vx) * dt / 31) / Math.PI), now = Math.floor(h.ph / Math.PI); if (old !== now) this.say('step', { x: h.x }); this.blend(h, runPose(h.ph, h.kind), dt, 20); } else { if (n) h.dir = Math.sign(n.x - h.x) || 1; const b = Math.sin(this.t * 2.6) * 2.2; this.blend(h, { ...this.idle(h), cr: this.idle(h).cr + b, hy: this.idle(h).hy - b }, dt, 13); }
  }
  used(k) { const l = this.lineage.at(-1); l.used ||= {}; l.used[k] = (l.used[k] || 0) + 1; }
  face(inp) { const h = this.host, n = this.near(h, 300, inp.mx); if (inp.mx) h.dir = Math.sign(inp.mx); else if (n) h.dir = Math.sign(n.x - h.x) || 1; }
  near(h, R, side) { let b = null, d0 = R; for (const f of this.foes) { if (!this.active(f)) continue; if (side && Math.sign(f.x - h.x) !== Math.sign(side)) continue; const d = Math.abs(f.x - h.x); if (d < d0) { d0 = d; b = f; } } return b; }

  stepMove(f, dt) {
    const m = f.move, wind = f.host ? 0 : KIND[f.kind].foe.wind * (f.phase > 1 ? .88 : 1) * (f.weak ? 1.5 : 1) * (f.name === 'k2' || f.name === 'b3' || f.name === 'h2' || f.name === 'c3' ? 1.35 : f.name === 'mr' ? .8 : f.move.skill ? 1.7 : f.name === 's3' ? 1.3 : 1) * (f.chain ? .45 : 1), t0 = m.hit[0], total = t0 + wind; f.wt = (f.wt || 0) + dt; if (f.t <= dt * 1.01) f.wt = 0;
    if (f.host && m.charge && this.held && f.mt < t0 && f.mt + dt >= t0 - .03 && f.ch < 1.5) { const c = f.ch; f.mt = t0 - .03; f.ch += dt; f.pose = poseAt(m, f.mt, f.from); f.pose.hx += Math.sin(f.ch * 70) * Math.min(1, f.ch / FULL) * 1.6; if (c < FULL && f.ch >= FULL) this.say('charged', { f }); return; }
    f.mt += dt * (f.mt < t0 && wind ? t0 / total : m.rate || 1); const left = (t0 - f.mt) * total / t0;
    if (!f.host && !f.warned && left < .27) { f.warned = true; this.say('warn', { f, red: !!m.heavy }); }
    f.pose = poseAt(m, f.mt, f.from); if (f.mt >= t0 - .03 && !f.swung) { f.swung = true; f.vx += f.dir * m.step * (f.host ? 1 : 1.25); if (f.name === 'dash') f.vx = f.dir * (f.host ? m.far ? 2650 : 2100 : 1700); if (m.wave) this.shots.push({ x: f.x + f.dir * 70, dir: f.dir, t: 0, hit: new Set(), kind: f.kind, mine: { ...MOVES.reap, dmg: m.dmg * .7, bal: m.bal * .7, skill: m.skill }, by: f }); if (m.shot && !f.host) this.shots.push({ x: f.x + f.dir * 70, dir: f.dir, t: 0, hit: new Set(), kind: f.kind, ease: f.ease }); this.say('swing', { f, heavy: m.heavy }); }
    if (f.name === 'dash' && f.mt > .25) f.vx *= Math.exp(-22 * dt);
    if (f.mt >= t0 && f.mt <= m.hit[1] + .02) this.strike(f); if (m.twice && !f.again && f.mt > m.hit[1] + .06) { f.again = 1; for (const e of f.hit) if (this.active(e) && e.state !== 'rise' && Math.abs(e.x - f.x) < 420) this.hitFoe(f, e, { ...m, dmg: m.dmg * m.twice, bal: m.bal * m.twice }); if (!f.move) return; } if (f.name === 'slam' && f.mt >= t0 && !f.boom) { f.boom = 1; this.say('boom', { x: f.x + f.dir * 70 }); } if (f.name !== 'slam') f.boom = 0;
    if (f.mt >= m.dur) { f.boom = 0; if (f.host) { this.set(f, 'idle'); } else { const q = f.queue.shift(); if (q) { f.chain = 1; this.start(f, q); } else { f.chain = 0; this.set(f, 'idle'); const c = KIND[f.kind].foe.cd; f.cd = lerp(c[0], c[1], this.rnd()) * (f.rev ? .7 : 1) * (f.phase > 2 ? .6 : f.phase > 1 ? .8 : 1); f.long = null; f.retreat = KIND[f.kind].light ? .5 : .15; if (f.weak) f.retreat = 1.2; } } }
  }
  strike(a) {
    const K = KIND[a.kind], c = a.host && a.move.charge ? Math.min(1, a.ch / FULL) : 0, m = c > .15 ? { ...a.move, dmg: a.move.dmg * (1 + c), bal: a.move.bal * (1 + 1.5 * c), heavy: a.move.heavy || c >= 1 } : a.move;
    if (a.name === 'kill') { const b = a.victim; if (b && !a.hit.has(b)) { a.hit.add(b); this.contact(a); this.hold(.2); this.slow = .34; this.slowK = .26; const quick = b.weak && KIND[b.kind].light; if (quick) { this.stop = .13; this.slow = .14; this.slowK = .4; } a.hp = Math.min(a.max, a.hp + a.max * (b.lives ? .3 : KIND[b.kind].light ? HEAL : HEAL * 1.7)); const left = b.lives > 1; this.say('execute', { f: b, dir: a.dir, quick, end: !left && this.fight && !this.foes.some(e => e !== b && this.active(e)) && !this.plan[this.wave].left?.length }); if (left) this.wound(b, a.dir); else this.die(b, a.dir, 1); } return; }
    if (a.host) { for (const f of this.foes) { if (!this.active(f) || f.state === 'rise' || a.hit.has(f)) continue; const d = (f.x - a.x) * a.dir; if (m.both ? Math.abs(d) < m.reach : d > -30 && d < m.reach + (KIND[f.kind].size - 1) * 40) { a.hit.add(f); this.hitFoe(a, f, m); } } }
    else { const h = this.host, d = (h.x - a.x) * a.dir; if (!a.hit.has(h) && (m.both ? Math.abs(d) < m.reach * .8 : d > -26 && d < m.reach + K.foe.reach)) this.hitHost(a, h, m); }
  }
  hitFoe(a, f, m) {
    const K = KIND[a.kind], I = IMPACT[a.name], pow = K.power * (a.rev ? 1.12 : 1) * (1 + Math.min(40, this.kills) * .008), sk = m.skill ? 1 + Math.min(12, this.skill[m.skill] - 1) * .2 : 1, light = !!KIND[f.kind].light, metal = !light; f.balWait = 1.4;
    if (f.state === 'guard' && !m.heavy) { f.bal += m.bal * 1.15; this.contact(a); this.hold(.07); this.say('block', { x: f.x - f.dir * 40, f }); f.vx = a.dir * 190; a.vx = -a.dir * 90; f.flinch = .1; f.guard = Math.max(f.guard, .3); if (f.bal >= f.balMax) this.crack(f); else if (f.kind === 'monk' && a === this.host) { f.queue = []; f.chain = 0; f.angry = 0; f.dir = -a.dir; this.start(f, 'mr'); } return; }
    const down = f.state === 'broken', finish = a.combo === K.combo.length && K.combo.length > 1 || m.heavy; f.hp -= m.dmg * pow * sk * (down ? 1.5 : 1); f.bal += m.bal * (m.skill ? 1.1 : 1); f.flash = .05; this.hold(I.stop); a.vx *= .35; this.contact(a); this.say('hit', { x: f.x, f, dir: a.dir, heavy: m.heavy || I.stop >= .12, metal, ang: I.ang, n: a.combo || 1 });
    if (f.hp <= 0) { if (f.lives) { f.hp = 1; if (!down) this.crack(f); } else this.weaken(f, a.dir, I, m.heavy || finish); return; } if (f.air && f.state === 'knock' && f.bal < f.balMax) { f.vy = Math.max(f.vy, f.juggle < 3 ? 230 : 60); f.juggle = (f.juggle || 0) + 1; f.vx = a.dir * 170; f.bounced = false; return; } f.flinch = m.heavy ? .3 : .2; if (down) return;
    if (m.pull && !f.lives && !f.king) { const s = Math.sign(f.x - a.x) || a.dir, gap = Math.max(0, Math.abs(f.x - a.x) - 84); if (f.bal >= f.balMax) this.crack(f); else if (light || m.skill) { f.queue = []; f.chain = 0; this.set(f, 'hurt'); f.t = -.16; this.bend(f, 'hurtDown'); } f.vx = a.name === 'dash' ? a.dir * 1500 : -s * gap * (light ? 7 : 4.6); this.say('drag', { f, dir: -s }); return; }
    if (m.trip && !f.lives && !f.king && !f.rev && f.bal < f.balMax) { f.queue = []; f.chain = 0; this.set(f, 'knock'); f.dir = -a.dir; this.launch(f, 330, a.dir * 330); f.pose.rot = -.35; return; }
    const kb = I.push / KIND[f.kind].size * (light ? 1 : .55); f.vx = a.dir * kb; if (f.bal >= f.balMax) { this.crack(f); return; }
    f.press = (f.press || 0) + 1; const armored = f.state === 'move' && (f.warned || !light) || (f.rev || f.lives) && !light || f.king;
    if (armored && !(m.heavy && !f.rev)) { f.vx *= .5; if (!light && f.press >= 2) { f.press = 0; f.cd = 0; f.angry = 1; } return; }
    if (!light && !m.heavy) { f.vx *= .7; if (f.press >= 2) { f.press = 0; f.cd = 0; f.angry = 1; } return; }
    if (light && f.press >= 3 && !m.heavy && !I.lift) { f.press = 0; if (this.rnd() < .5) { this.set(f, 'hop'); f.vx = a.dir * 620; f.queue = []; f.cd = .12; f.angry = 1; this.say('roll', { x: f.x }); } else { const q = KIND[f.kind].foe.moves[1].split(' '); f.queue = []; f.chain = 1; f.dir = -a.dir; this.start(f, q[0]); f.queue = q.slice(1); } return; }
    f.queue = []; f.chain = 0; if (I.lift && (light || m.heavy) && (f.juggle || 0) < 2) { f.juggle = (f.juggle || 0) + 1; this.set(f, 'knock'); f.dir = -a.dir; this.launch(f, I.lift * (light ? 1 : .55), a.dir * I.push * (light ? 1 : .6)); f.pose.rot = -.35; } else { this.set(f, 'hurt'); this.bend(f, I.pop); }
  }
  crack(f) { f.queue = []; f.chain = 0; f.bal = f.balMax; this.set(f, 'broken'); f.air = false; f.h = 0; f.pose.rot = 0; this.bend(f, 'hurtUp'); f.vx *= .4; this.hold(.15); this.slow = .3; this.slowK = .3; this.say('broken', { f }); }
  hitHost(a, h, m) {
    if (h.state === 'move' && h.move.ward && h.mt < h.move.hit[1] + .1 && !a.hit.has(h) && Math.sign(a.x - h.x) === h.dir) { a.hit.add(h); a.bal += 40; a.balWait = 2; a.vx = -a.dir * 300; a.flinch = .25; this.parries++; this.hold(.09); this.say('parry', { x: (a.x + h.x) / 2, dir: h.dir }); if (a.bal >= a.balMax) this.crack(a); return; }
    if (h.inv > 0 || h.state === 'dead') { if (h.state === 'roll' && !a.hit.has(h)) { a.hit.add(h); this.say('evade', { x: h.x }); this.slow = .22; this.slowK = .4; } return; }
    a.hit.add(h); const K = KIND[a.kind], dmg = m.dmg * K.foe.dmg * (a.ease || 1) * (m.skill ? .62 : 1), I = IMPACT[a.name] || IMPACT.f1, facing = Math.sign(a.x - h.x) === h.dir; h.balWait = 1.2;
    if (!m.heavy && facing && (h.state === 'guard' || h.state === 'parry' || h.guardT < .16 && h.state === 'idle')) {
      const monk = h.kind === 'monk'; if (h.guardT < (monk ? .3 : .2)) { if (monk) h.answer = .8; this.contact(a); this.set(h, 'parry'); h.pose = mix(h.pose, POSE.parry, .8); h.bal = Math.max(0, h.bal - 20); a.bal += monk ? 48 : 34; a.balWait = 2; this.hold(.13); this.slow = .16; this.slowK = .45; this.parries++; h.inv = .22; a.vx = -a.dir * 300; a.flinch = .25; this.say('parry', { x: (a.x + h.x) / 2, dir: h.dir }); if (a.bal >= a.balMax) this.crack(a); return; }
      h.hp -= dmg * .18; h.bal += m.bal * 1.25; h.vx = a.dir * 180; h.x += a.dir * 10; this.contact(a); this.hold(.07); h.flinch = .12; this.say('block', { x: h.x + h.dir * 40, f: h }); if (h.bal >= h.balMax) { h.bal = h.balMax; this.set(h, 'broken'); this.say('hostbroken', { x: h.x }); } if (h.hp <= 0) this.fall(a); return;
    }
    if (h.state === 'move' && (h.move.armor || h.move.charge && (h.ch > 0 || h.move.heavy) && h.mt < h.move.hit[1])) { /* a smith at work is not stopped */ this.contact(a); h.hp -= dmg * (h.move.armor ? .5 : 1); h.flash = .06; h.flinch = .12; h.inv = .25; this.hold(.06); this.taken = (this.taken || 0) + 1; this.say('block', { x: h.x + h.dir * 40, f: h }); if (h.hp <= 0) this.fall(a); return; }
    this.contact(a); h.hp -= dmg; h.flash = .06; h.inv = .38; h.vx = a.dir * (m.heavy ? 460 : 240); this.hold(m.heavy ? .18 : .11); this.taken = (this.taken || 0) + 1; if (h.state !== 'broken') { this.set(h, 'hurt'); this.bend(h, I.pop); if (m.pull) { h.vx = -a.dir * Math.max(0, Math.abs(h.x - a.x) - 100) * 8; this.say('drag', { f: h, dir: -a.dir }); } } this.buf.atk = 0; this.say('ouch', { x: h.x, dir: a.dir, heavy: m.heavy }); if (h.hp <= 0) this.fall(a);
  }
  die(f, dir, big) { const up = !this.upset && below(this.host, f) && !f.rev && !f.king; this.set(f, 'dead'); this.bend(f, 'hurtUp', .8); this.launch(f, big ? 430 : 260, dir * (big ? 640 : 380)); if (!big) { this.slow = Math.max(this.slow, .12); this.slowK = .4; } f.dir = -dir; f.hp = 0; f.weak = false; this.kills++; this.host.kills++; const l = this.lineage.at(-1); if (l) l.kills++; const s = GIVES[f.kind]; if (f.rev) { this.revDone = 'killed'; if (f.rev.skill) { const q = f.rev.skill; this.skill[q] += 2; this.cd[q] = 0; } this.host.hp = this.host.max; this.say('avenged', { rev: f.rev }); } else if (s in this.skill) { if (up) this.upset = true; this.skill[s] += (f.lives ? 2 : 1) * (up ? 2 : 1); this.cd[s] = 0; this.say('learn', { kind: s, level: this.skill[s], up }); } this.say('die', { f, dir }); }
  fall(a) { const h = this.host; this.shots = []; h.hp = 0; this.mend = 0; this.set(h, 'dead'); this.bend(h, 'hurtUp', .8); this.launch(h, 300, a.dir * 420); this.hold(.22); let best = null, d0 = 900; for (const f of this.foes) if (this.open(f) && Math.abs(f.x - h.x) < d0) { d0 = Math.abs(f.x - h.x); best = f; } this.lineage.at(-1).end = 'slain'; this.last = { t: 0, len: best ? 1.7 : .7, f: best }; this.slow = 9; this.slowK = .16; this.say('fall', { f: best }); }
  lose() { this.phase = 'over'; this.pt = 0; this.lineage.at(-1).t = this.t; this.sword = { x: this.host.x + this.host.dir * 46, free: true }; this.say('over'); }
  win() { this.phase = 'win'; this.pt = 0; this.lineage.at(-1).t = this.t; this.say('win'); }

  betray(f, late) { const o = this.host; this.shots = []; this.cut = { t: 0, old: o, f, late, x0: o.x, struck: false, got: false }; f.dir = Math.sign(o.x - f.x) || 1; o.dir = -f.dir; o.pose.rot = 0; f.queue = []; f.move = null; f.air = false; f.h = 0; f.pose.rot = 0; f.pose.up = 0; if (!late) this.set(o, 'betrayed'); this.say('betray', { from: o, to: f }); this.stop = .06; }
  stepCut(dt) {
    const c = this.cut, { f, old: o } = c; c.t += dt; f.t += dt; o.t += dt; for (const e of this.foes) if (e !== f && e.state !== 'dead' && e.state !== 'rise') { this.set(e, 'idle'); this.blend(e, this.idle(e), dt, 8); e.cd = Math.max(e.cd, .9); }
    if (c.t < .42) { this.blend(f, POSE.empty, dt, 11); if (!c.late) this.blend(o, POSE.empty, dt, 12); else this.stepBody(o, dt); } else if (!c.got) { c.got = true; f.host = true; this.say('take', { f }); this.stop = .05; }
    else if (c.t < .72) { this.blend(f, POSE.lift, dt, 18); if (c.late) this.stepBody(o, dt); }
    else { if (!f.move) { this.start(f, 'kill'); f.mt = .1; const gap = Math.abs(o.x - f.x); if (gap > 130) f.vx = Math.sign(o.x - f.x) * (gap - 110) * 7; } f.mt += dt; f.pose = poseAt(f.move, f.mt, f.from); f.x += f.vx * dt; f.vx *= Math.exp(-7 * dt); if (f.mt > .22 && !f.swung) { f.swung = true; this.say('swing', { f, heavy: 1 }); }
      if (f.mt > .28 && !c.struck) { c.struck = true; this.contact(f); this.set(o, 'dead'); o.dir = -f.dir; this.launch(o, 460, f.dir * 700); o.host = false; this.hold(.22); this.slow = .3; this.slowK = .3; this.say('traded', { f, old: o }); for (const e of this.foes) if (e !== f && e.state !== 'dead' && Math.abs(e.x - f.x) < 330) { e.vx = Math.sign(e.x - f.x) * 560; this.set(e, 'hurt'); } }
      if (c.struck) this.stepBody(o, dt); if (f.mt > .62) { this.cut = null; o.host = false; this.bodies.push(o); this.foes = this.foes.filter(e => e !== f); const K = KIND[f.kind], l = this.lineage.at(-1); l.t = this.t; l.end = l.end || 'traded'; if (f.rev) this.revDone = 'taken'; const whole = clamp(f.hp / f.max, 0, 1); f.max = K.hp * (f.rev ? 1.25 : 1); f.hp = f.max * (f.weak ? .6 : .6 + .4 * whole); f.weak = f.follow = false; f.lives = 0; if (f.king) this.kingTaken = true; f.air = false; f.h = 0; f.balMax = K.bal; f.bal = 0; f.inv = 1; f.combo = 0; f.kills = 0; f.guardT = 9; let lost = false; for (const k in this.skill) if (this.skill[k] > 1) { this.skill[k] = 1; lost = true; } // a new body has to learn everything again from the first step
      this.host = f; this.rolls = ROLL.max; this.rollT = 0; this.set(f, 'idle'); this.lineage.push({ kind: f.kind, kills: 0, t: 0, times: f.rev ? f.rev.times : 0 }); this.say('host', { f, back: !!f.rev, lost }); this.bow(); } }
  }
  stepFoe(f, dt) {
    const h = this.host, F = KIND[f.kind].foe, d = h.x - f.x, D = Math.abs(d); f.t += dt; f.balWait -= dt; if (f.state !== 'broken' && f.balWait < 0) f.bal = Math.max(0, f.bal - 13 * dt);
    if (f.state === 'dead') { this.stepBody(f, dt); return; }
    if (f.state === 'knock') { if (this.fly(f, dt)) return; f.landT += dt; f.x += f.vx * dt; f.vx *= Math.exp(-8 * dt); if (f.landT < .2) this.blend(f, POSE.dead, dt, 14); else this.blend(f, { ...POSE.broken }, dt, 13); if (f.landT > .46) { f.pose.rot = 0; f.pose.up = 0; f.juggle = 0; f.press = 0; this.set(f, 'idle'); f.cd = .1 + this.rnd() * .35; } return; }
    f.x += f.vx * dt; f.vx *= Math.exp(-7 * dt);
    if (f.state === 'broken') { this.blend(f, POSE.broken, dt, 13); if (f.t > (f.lives ? 3.4 : 2.8)) { f.bal = 0; if (f.lives) f.hp = Math.max(f.hp, f.max * .3); this.set(f, 'idle'); f.cd = .3; } return; }
    if (f.state === 'hurt') { this.blend(f, f.pop || POSE.hurt, dt, 10); if (f.t > .3) this.set(f, 'idle'); return; }
    if (f.state === 'throne') { f.dir = -1; this.blend(f, POSE.sit, dt, 8); if (f.t > 2.4 || D < 330) { this.set(f, 'idle'); f.cd = .4; } return; }
    if (f.state === 'rise') { this.blend(f, f.t < .5 ? POSE.broken : POSE.lift, dt, f.t < .5 ? 9 : 12); if (f.t > .75 && !f.roared) { f.roared = 1; this.say('roar', { f }); if (D < 300) { h.vx = -Math.sign(f.x - h.x || 1) * 700; } } if (f.t > 1.25) { f.roared = 0; this.set(f, 'idle'); f.cd = .15; } return; }
    if (f.state === 'hop') { this.blend(f, POSE.roll, dt, 12); f.pose.rot = 0; if (f.t > .3) this.set(f, 'idle'); return; }
    if (f.state === 'move') { this.stepMove(f, dt); return; }
    f.dir = Math.sign(d) || 1; f.cd -= dt; f.retreat = Math.max(0, (f.retreat || 0) - dt);
    if (f.awe > 0 && !f.weak && D < 480) { f.awe -= dt; f.cd = Math.max(f.cd, .25); const v = D < 210 ? -.45 : 0; f.x += f.dir * v * KIND[f.kind].run * dt; const s = Math.sin(this.t * 38 + f.look * 9) * 1.3; this.blend(f, { ...POSE.awe, hx: POSE.awe.hx + s, oy: POSE.awe.oy - s }, dt, 9); return; }
    if (f.state === 'guard') { this.blend(f, POSE.guard, dt, 26); if ((f.guard -= dt) < 0) this.set(f, 'idle'); return; }
    if (h.state === 'move' && h.move !== f.seen && h.mt < h.move.hit[0] && D < 250) { f.seen = h.move; if (this.rnd() < F.guard && f.cd > .15) { this.set(f, 'guard'); f.guard = .55; return; } } if (h.state !== 'move') f.seen = 0; f.easy = (f.easy || 0) + dt; if (h.state !== 'move' && f.easy > .8) { f.press = 0; f.easy = 0; }
    if (f.weak) { // the spare body: keeps away, limps after you, and strikes once in a while during a fight
      const others = this.foes.some(e => e !== f && this.active(e)); if (this.fight && others) f.wcd -= dt; const go = f.wcd < 0 && !this.foes.some(e => e !== f && e.state === 'move'), F0 = F.moves[0].split(' ')[0]; if (go && D < (F.far || 130)) { f.wcd = 3.4 + this.rnd() * 2; f.queue = []; f.chain = 0; this.start(f, F0); return; }
      const ring = go ? 60 : this.fight ? 330 : 235, v = D > ring + 35 ? 1 : D < ring - 70 && this.fight ? -.8 : 0, sp = KIND[f.kind].run * (D > 520 ? 1.1 : .55); f.x += f.dir * v * sp * dt; if (v) { f.ph += v * sp * dt / 31; const p = runPose(f.ph, 'knight', v < 0); p.cr += 14; p.ln += .22; this.blend(f, p, dt, 12); } else { const b = Math.sin(this.t * 4 + f.look * 9) * 3; this.blend(f, { ...this.idle(f), cr: 26 + b, ln: .42, hy: -52, hd: .3 }, dt, 9); } return; }
    if ((f.skills?.length || f.king && f.phase > 2) && !(f.lives && f.phase < 2)) { f.scd -= dt; const n = !f.skills.length || f.king && f.phase > 2 && f.lastSk !== 'reap' ? 'reap' : SKILL[f.skills[Math.floor(this.rnd() * f.skills.length)]].move, range = { dash: 400, slam: 230, pierce: 330, reap: 620 }[n]; if (f.scd < 0 && D < range && D > (n === 'reap' ? 170 : 90)) { f.scd = (f.king ? 3.4 : 4.6) + this.rnd() * 2; f.lastSk = n; f.queue = []; f.chain = 0; this.start(f, n); return; } }
    const busy = this.foes.filter(e => e !== f && e.state === 'move').length, n = this.foes.filter(e => this.active(e)).length, cap = n > 1 && KIND[h.kind].rank > 2 || n > 2 && KIND[h.kind].rank > 0 ? 2 : 1, far = F.long && (f.long ??= this.rnd() < F.long[2]), want = far ? F.long[1] : F.far || (f.kind === 'bandit' ? 125 : 140); const hold = !f.angry && (f.cd > 0 || busy >= cap);
    let v = 0; if (hold) { const ring = want + (f.retreat ? 130 : 65) + f.look * 60; if (D > ring + 30) v = f.dir; else if (D < ring - 45) v = -f.dir * .6; } else if (D > want) v = f.dir; else { const s = far && D > 170 ? F.long[0] : F.moves[Math.floor(this.rnd() * F.moves.length)], q = s.split(' '); f.queue = q.slice(1); f.angry = 0; this.start(f, q[0]); return; }
    const sp = KIND[f.kind].run * (f.kind === 'bandit' ? .72 : .66) * (hold ? .62 : 1); f.x += v * sp * dt; if (v) { f.ph += Math.abs(v) * sp * dt / 31 * (v * f.dir < 0 ? -1 : 1); this.blend(f, runPose(f.ph, f.kind === 'bandit' && !hold ? 'bandit' : 'knight', v * f.dir < 0), dt, 14); } else { const b = Math.sin(this.t * 2.4 + f.look * 9) * 2.4; this.blend(f, { ...this.idle(f), cr: this.idle(f).cr + b, hy: this.idle(f).hy - b }, dt, 11); }
  }
}
// A player for tests. skill 0..1: how often it reads an attack in time. keep: spares one marked foe as a second life.
export function bot(g, st, dt, skill = .7, keep = true) {
  const h = g.host, i = { mx: 0, atk: 0, guard: 0, guardEdge: 0, roll: 0, swap: 0, q: 0, r: 0, f: 0, hold: 0 }; if ((st.h = (st.h || 0) - dt) > 0) i.hold = 1; if (g.last) { if (g.last.t > .5) i.swap = 1; return i; } if (g.phase !== 'play' || g.cut) return i; st.a = (st.a || 0) - dt; st.g = (st.g || 0) - dt;
  const act = g.foes.filter(f => g.active(f) && f.state !== 'rise'), weak = g.foes.filter(f => f.weak && f.state !== 'dead'), rank = f => KIND[f.kind].rank;
  const th = g.foes.find(f => f.state === 'move' && f.warned && f.mt < f.move.hit[0] && Math.abs(f.x - h.x) < (f.move.skill || f.move.shot ? 380 : 270)) || g.shots.find(s => !s.back && Math.sign(h.x - s.x) === s.dir && Math.abs(s.x - h.x) < 170);
  const key = th && (th.hit || th); if (th && st.th !== key) { st.th = key; st.ok = g.rnd() < skill; st.g = .13; st.used = 0; } if (th && st.ok && st.g <= 0 && !st.used) { st.used = 1; if (th.move?.heavy) { i.roll = 1; i.mx = Math.sign(th.x - h.x); } else { i.guardEdge = 1; i.guard = 1; h.dir = Math.sign(th.x - h.x) || 1; } return i; }
  const spare = weak.slice().sort((a, b) => rank(b) - rank(a))[0], near = g.pick(); if (near && !near.king && (rank(near) > rank(h) && (near.state === 'broken' || h.hp < h.max * .75) || h.hp < h.max * .25)) { st.w = (st.w || 0) + dt; if (st.w > .3) { i.swap = 1; st.w = 0; } return i; } st.w = 0;
  if (h.hp < h.max * .25 && spare && Math.abs(spare.x - h.x) > 200) { i.mx = Math.sign(spare.x - h.x); return i; }
  let n = act.length ? act.reduce((a, b) => Math.abs(b.x - h.x) < Math.abs(a.x - h.x) ? b : a) : null; if (!n) { const pr = g.prey(), ok = f => f && f.weak && !(keep && f === spare), kill = ok(pr) ? pr : weak.filter(f => ok(f) && Math.abs(f.x - h.x) < 520 && f.x > h.x - 60)[0]; if (kill) n = kill; else { if (g.foes.some(f => f.state === 'rise')) return i; i.mx = 1; return i; } }
  const D = Math.abs(n.x - h.x), reach = MOVES[KIND[h.kind].combo[0]].reach - 34; if (D > reach || n.weak && g.prey() !== n && D > 12) i.mx = Math.sign(n.x - h.x); else if (st.a <= 0 && !(th && st.ok) && !(keep && spare && n !== spare && g.prey() === spare)) { if (n.kind === 'monk' && n.state === 'guard' && g.rnd() < skill) return i; i.atk = 1; if (h.kind === 'smith' && !act.some(f => f !== n && f.cd < .5 && Math.abs(f.x - h.x) < 300) && (n.state === 'broken' || n.cd > .5)) st.h = .8; st.a = .17 + g.rnd() * .12 + (1 - skill) * .16; }
  if (g.skill.bandit && !g.cd.bandit && D < 330 && D > 150) i.q = 1; if (g.skill.knight && !g.cd.knight && D < 180) i.r = 1; if (g.skill.spear && !g.cd.spear && D < 300 && D > 120) i.f = 1; return i;
}
