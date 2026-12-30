// The trial of another frame (?master): nobody's body is stolen. An ordinary person picks up a sword in which a dead sword master lives,
// and takes in a part of that soul after every strong foe that falls. Built on the rules of sim.js, which know nothing about it.
import { Game, KIND, MOVES, IMPACT, FIRM, OF, POSE, P, poseAt, mix, clamp, lerp, runPose, STEP, FIRST_KING } from './sim.js';
import { GAP, DUAL, goHome, stepHome, before, after, shut, camp, stepFolk, openDual, lookDual, stepDual, stepOther, late as lateX } from './tale.js';
import { feat, stepFeat, stepMarks, isFeat, drop, threat } from './feats.js';

// What the hero is after 0, 1, 2 and 3 parts of the soul. foe is never used for fighting.
const hero = (name, o) => ({ name, rank: 2, light: 1, size: 1, foe: KIND.farmer.foe, fam: 'hero', ...o });
Object.assign(KIND, {
  hero0: hero('일반인', { hp: 110, bal: 72, run: 280, size: .97, combo: ['f1', 'f2'], power: .8, idle: 'idleFarmer' }),
  hero1: hero('초보 검사', { hp: 125, bal: 90, run: 305, size: .99, combo: ['t1', 't2', 'b3'], power: .95, idle: 'idle' }),
  hero2: hero('검사', { rank: 3, hp: 155, bal: 112, run: 325, size: 1.01, combo: ['t1', 't2', 'k1', 'som'], power: 1.08, idle: 'idleMonk' }),
  hero3: hero('고수', { rank: 3, hp: 205, bal: 150, run: 345, size: 1.03, combo: ['r1', 'r2', 'fl', 'som', 'fin'], power: 1.2, idle: 'idleKing' }),
  soul: { name: '검의 영혼', rank: 4, light: 1, hp: 1, bal: 1, run: 300, size: 1.08, combo: ['r1'], power: 1, idle: 'idleKing', fam: 'soul', foe: KIND.farmer.foe },
  pupil: { name: '소드마스터의 제자', rank: 4, light: 1, hp: 150, bal: 100, run: 325, size: 1.03, combo: ['r1', 'r2', 'k1'], power: 1, idle: 'idleCount', fam: 'blade', foe: { hp: 150, bal: 120, moves: ['r1 r2', 'r1 k1', 'r2 r1'], wind: .30, cd: [.4, 1], guard: .45, dmg: 1.4, reach: 2, far: 180 } },
  blade: { name: '소드마스터', rank: 4, light: 1, hp: 200, bal: 130, run: 330, size: 1.07, combo: ['r1', 'r2', 'k2'], power: 1, idle: 'idleCount', fam: 'blade', foe: { hp: 300, bal: 170, moves: ['r1 r2', 'r1 k1', 'r2 r1 k1'], wind: .30, cd: [.3, .8], guard: .6, dmg: 1.4, reach: 2, far: 185 } },
});
/** Blows taken in are given back with one cut: the more of them, the further it goes. */
const W = (dur, hit, reach, dmg, bal, step, next, k, o) => ({ dur, hit, reach, dmg, bal, step, next, k, heavy: 1, crush: 1, thru: 1, ...o });
MOVES.w1 = W(.50, [.08, .18], 215, 46, 44, 520, .30, [[.06, P({ cr: 24, ln: .1, hx: -26, hy: 16, sa: 168, fa: 24, fb: -50 }), .6], [.16, P({ cr: 27, ln: .56, hx: 60, hy: -24, sa: -26, fa: 80, fb: -56 }), 1.8], [.32, P({ cr: 27, ln: .54, hx: 48, hy: -44, sa: -56, fa: 80, fb: -56 }), .5]], {});
MOVES.w2 = W(.58, [.10, .24], 235, 104, 92, 1500, .36, [[.08, P({ cr: 32, ln: .2, hx: -34, hy: -8, sa: 184, fa: 26, fb: -54 }), .6], [.21, P({ cr: 31, ln: .66, hx: 64, hy: 4, sa: 4, fa: 90, fb: -62 }), 1.7], [.36, P({ cr: 24, ln: .4, hx: 34, hy: 40, sa: 84, fa: 84, fb: -56 }), .5]], { through: 1 });
MOVES.w3 = W(.80, [.15, .33], 300, 200, 175, 3100, .52, [[.13, P({ cr: 38, ln: .34, hx: -30, hy: -30, sa: -168, fa: 34, fb: -56 }), .5], [.27, P({ cr: 38, ln: .8, hx: 66, hy: 0, sa: 2, fa: 98, fb: -70 }), 1.9], [.50, P({ cr: 34, ln: .7, hx: 60, hy: 6, sa: 8, fa: 98, fb: -70 }), .5], [.70, P({ cr: 14, ln: .1, hx: 26, hy: -30, sa: 30, fa: 40, fb: -40 }), .7]], { through: 1 });
Object.assign(IMPACT, { w1: { stop: .14, ang: .6, pop: 'hurtDown', push: 420, lift: 260 }, w2: { stop: .18, ang: -.35, pop: 'hurtUp', push: 520, lift: 360 }, w3: { stop: .24, ang: .04, pop: 'hurtUp', push: 620, lift: 460 } });

// More ways to cut, one after another. som: over the foe's head, once round. fl: three thrusts in one breath. fin: the widest cut there is.
// Holding the button lets the cut run on into another one: br1 after the first (a long low thrust), br2 after the second (up from below, through a guard, off his feet), br3 after the third (past him, the soul from the other side).
// rc: straight out of a roll.
const C = (dur, hit, reach, dmg, bal, step, next, k, o) => ({ dur, hit, reach, dmg, bal, step, next, k, ...o });
MOVES.som = C(.62, [.20, .33], 205, 30, 30, 380, .44, [[.09, P({ cr: 30, ln: .2, hx: -22, hy: 30, sa: 160, fa: 20, fb: -40 }), .6], [.19, P({ cr: 20, ln: .3, hx: -6, hy: 56, sa: 132, fa: 22, fb: 4, ya: 24, yb: 30, up: 62, rot: 2.6 }), .8], [.31, P({ cr: 34, ln: .5, hx: 54, hy: -34, sa: -40, fa: 60, fb: -30, up: 6, rot: 6.2832 }), 1.1], [.3101, P({ cr: 34, ln: .5, hx: 54, hy: -34, sa: -40, fa: 60, fb: -30, up: 6 }), 1], [.44, P({ cr: 38, ln: .56, hx: 48, hy: -58, sa: -62, fa: 74, fb: -50 }), .6]], { heavy: 1 });
MOVES.fl = C(.60, [.07, .43], 225, 9, 8, 240, .46, [[.06, P({ cr: 20, ln: .06, hx: -20, hy: -8, sa: 4, th: 0, ox: -26, oy: 6, fa: 34, fb: -44 }), .6], [.11, P({ cr: 24, ln: .46, hx: 67, hy: 6, sa: 6, th: 0, ox: -44, oy: 8, fa: 76, fb: -50 }), 1.8], [.18, P({ cr: 21, ln: .22, hx: -8, hy: -14, sa: -4, th: 0, ox: -30, oy: 6, fa: 66, fb: -48 }), .6], [.23, P({ cr: 25, ln: .48, hx: 67, hy: -10, sa: -5, th: 0, ox: -44, oy: 8, fa: 80, fb: -52 }), 1.8], [.31, P({ cr: 21, ln: .2, hx: -14, hy: 0, sa: 2, th: 0, ox: -30, oy: 6, fa: 70, fb: -48 }), .6], [.37, P({ cr: 27, ln: .56, hx: 69, hy: 0, sa: 0, th: 0, ox: -50, oy: 10, fa: 92, fb: -58 }), 2], [.48, P({ cr: 24, ln: .4, hx: 52, hy: -8, sa: 4, th: 0, ox: -36, oy: 4, fa: 80, fb: -52 }), .5]], { again: [.17, .30] });
MOVES.fin = C(.74, [.21, .32], 250, 46, 46, 520, .56, [[.18, P({ cr: 32, ln: .02, hx: -36, hy: 4, sa: 182, fa: 22, fb: -56 }), .5], [.30, P({ cr: 27, ln: .5, hx: 62, hy: 10, sa: 14, fa: 88, fb: -58 }), 2], [.42, P({ cr: 16, ln: .14, hx: 22, hy: 56, sa: 116, fa: 80, fb: -52 }), .6], [.58, P({ cr: 14, ln: .06, hx: 26, hy: 40, sa: 96, fa: 60, fb: -48 }), .6]], { heavy: 1 });
MOVES.br1 = C(.58, [.12, .25], 275, 27, 26, 820, .42, [[.10, P({ cr: 40, ln: .16, hx: -36, hy: -20, sa: 2, fa: 18, fb: -56 }), .6], [.20, P({ cr: 42, ln: .84, hx: 68, hy: 4, sa: 1, fa: 102, fb: -72 }), 2], [.36, P({ cr: 39, ln: .74, hx: 60, hy: 0, sa: 0, fa: 98, fb: -68 }), .5]], {});
MOVES.br2 = C(.66, [.15, .27], 215, 34, 40, 420, .44, [[.13, P({ cr: 42, ln: .5, hx: -20, hy: -58, sa: -152, fa: 42, fb: -46 }), .6], [.25, P({ cr: 2, ln: -.16, hx: 34, hy: 60, sa: 96, fa: 46, fb: -40, up: 26, ya: 12 }), 1.8], [.42, P({ cr: 4, ln: -.22, hx: 6, hy: 66, sa: 138, fa: 40, fb: -38, up: 6 }), .5]], { heavy: 1, crush: 1 });
MOVES.br3 = C(.74, [.15, .32], 290, 50, 48, 2700, .50, [[.13, P({ cr: 36, ln: .26, hx: -34, hy: -20, sa: 190, fa: 30, fb: -56 }), .5], [.26, P({ cr: 36, ln: .78, hx: 66, hy: 2, sa: 0, fa: 98, fb: -68 }), 1.9], [.46, P({ cr: 30, ln: .5, hx: 40, hy: 34, sa: 66, fa: 90, fb: -60 }), .5]], { heavy: 1, crush: 1, thru: 1, through: 1 });
MOVES.rc = C(.50, [.08, .19], 205, 20, 22, 560, .32, [[.06, P({ cr: 44, ln: .7, hx: -14, hy: -54, sa: -168, fa: 40, fb: -44 }), .6], [.17, P({ cr: 24, ln: .3, hx: 60, hy: 8, sa: 24, fa: 80, fb: -52 }), 1.8], [.32, P({ cr: 14, ln: .04, hx: 30, hy: 44, sa: 96, fa: 70, fb: -48 }), .5]], {});
Object.assign(IMPACT, { som: { stop: .15, ang: 1.1, pop: 'hurtDown', push: 420, lift: 300 }, fl: { stop: .04, ang: .02, pop: 'hurt', push: 90 }, fin: { stop: .2, ang: -.3, pop: 'hurtUp', push: 640, lift: 420 }, br1: { stop: .11, ang: 0, pop: 'hurt', push: 330 }, br2: { stop: .16, ang: -1.2, pop: 'hurtUp', push: 150, lift: 620 }, br3: { stop: .19, ang: .06, pop: 'hurtUp', push: 380, lift: 340 }, rc: { stop: .09, ang: -.5, pop: 'hurtUp', push: 220, lift: 230 } });
/** The soul comes in eight parts, one after every fifth fight. TIER: what the others see in me (0..3): body, number of cuts, light. */
export const PARTS = 8, TIER = [0, 1, 1, 1, 2, 2, 2, 3, 3];
/** What I am called: another name after every part of the soul, the last one once the sword master has fallen. */
export const NAMES = ['일반인', '견습 검사', '검사', '숙련된 검사', '일류 검사', '고수', '검의 달인', '왕국 제일검', '제국 제일검', '소드마스터'];
/** What I look like (figure.js): it changes at every second name, ten fights apart. */
export const LOOKS = ['hero0', 'hero1', 'hero1', 'hero2', 'hero2', 'hero4', 'hero4', 'hero3', 'hero3', 'hero3'];
/** The part of the soul a stretch of my life was lived with. Runs kept before the names came only know the kind. */
export const partOf = l => l.part ?? [0, 1, 4, 7][+l.kind[4]] ?? 0;
/** How many blows the sword can keep, how many of the cuts run on when the button is held, how long after me the soul cuts again (0: not yet) and how hard. */
const CAP = [1, 1, 1, 1, 2, 2, 2, 3, 3], RUNS = [0, 0, 0, 1, 1, 2, 2, 2, 3], LAG = [0, 0, 0, 0, 0, 0, .15, .09, .09], ECHO = [0, 0, 0, 0, 0, 0, .32, .42, .42], RED = 2, DIVE = 3;
/** How far a plain cut reaches, by TIER. */
const FAR = [1, 1.06, 1.14, 1.24];

// Strong foes. Every one has to be beaten: only then the soul gives its next part. ~ comes late, ! must be rolled.
const T = (tell, steps, rest, o = {}) => ({ tell, steps: steps.split(' '), rest, on: 1, near: 60, far: 620, ...o });
/** A row that begins from any distance. */
const F = (tell, steps, rest, o = {}) => T(tell, steps, rest, { far: 1400, ...o });
const ROWS = {
  // @: what no ordinary person can do (feats.js). Everyone has his own way: the spear comes from above, the knight from the sides, the smith from below, the archbishop with light and from behind.
  spear: [F('level', '@vault s1~', 1.8), F('back', '@dive s1~', 1.8), F('level', 's1 @vault s2~', 1.8), F('back', '@vault @dive', 1.9)],
  knight: [F('back', '@pass @pass~', 1.8), F('back', '@pass @wheel~', 1.8), F('back', '@wheel k1~', 1.8), F('high', 'k1 @pass k1~', 1.8)],
  smith: [F('high', '@burst h1~', 1.8), F('high', '@dive @burst', 1.9), F('high', 'h1 @dive', 1.8), F('high', 'h1 h2~ @burst', 1.9)],
  archbishop: [F('level', '@blink t1~ @burst', 1.8), F('down', '@burst t1 @blink t2~', 1.8), F('bait', 'mr @blink t1~', 1.6, { bait: 1, far: 260 }), F('level', '@blink t1 @blink t2~', 1.7)],
  captain: [F('level', '@blink k1 @pass~', 1.7), F('back', '@pass @pass~', 1.7), F('level', '@pass @blink k1~', 1.8), F('high', 'k1 @blink k1~', 1.7)],
  duke: [F('back', '@wave @wave~', 1.7), F('back', '@dive @wave~', 1.8), F('back', '@wave g1!~', 1.8), F('level', 'g1 @dive', 1.8)],
  king: [F('level', '@blink k1 @wave', 1.7), F('down', '@burst k1~', 1.7), F('level', 'k1 s1 @blink k1~', 1.7), F('back', '@wave @blink s1~', 1.7), F('level', '@blink k1 @blink s1~', 1.8, { on: 2 }), F('down', '@burst @wave~', 1.8, { on: 2 })],
  emperor: [F('back', '@dive @wheel', 1.9), F('down', '@burst r1~', 1.8), F('level', 'r1 g2~ @wheel', 1.8), F('back', '@wheel k1~', 1.7), F('down', '@burst @dive', 2, { on: 2 }), F('level', 'r1 r2 @dive', 1.9, { on: 2 })],
  blade: [T('level', 'r1 r2 r3~', 1.8), F('level', '@blink r1 r2~', 1.6), F('back', '@pass @pass~', 1.6), F('back', '@wave @pass', 1.6), F('back', '@wheel r1~', 1.7), F('level', '@blink k1 @wheel', 1.8, { on: 2 }), F('back', '@pass r1 @wave~', 1.7)],
};
// What they add once half of their last life is gone: the row turns red at its end, or comes at another beat.
const RAGE = {
  spear: [F('level', '@vault s1 @vault s1~ s1', 2), F('back', '@dive @vault s1', 2)],
  knight: [F('back', '@pass @pass~ @pass', 2), F('back', '@pass @wheel k1~', 2)],
  smith: [F('high', '@burst @dive h1~', 2.1), F('high', '@dive h1 @burst', 2.1)],
  archbishop: [F('level', '@blink t1 @blink t1~ @blink t3', 2.1), F('down', '@burst @blink t1 t2~', 2)],
  captain: [F('level', '@blink k1 @blink k1~ @pass', 2), F('back', '@pass @blink k1 @pass~', 2)],
  duke: [F('back', '@wave @wave~ @dive', 2.1), F('back', '@dive g1 @wave~', 2)],
  king: [F('level', '@blink k1 @blink s1~ @wave', 2), F('down', '@burst @blink k1 @wave~', 2)],
  emperor: [F('down', '@burst @wheel r1~', 2.1), F('back', '@dive r1 @wheel~', 2.1)],
  blade: [F('level', '@blink r1 @pass~ @pass', 2), F('back', '@wheel @blink r1 @wave~', 2.1)],
};
const STRONG_TWICE = ['king', 'emperor', 'blade'], FIRST_ROW = ROWS.blade[0]; // the row that throws the beginner down in the first fight is the first one he meets again in the last
for (const k in RAGE) ROWS[k] = [...ROWS[k], ...RAGE[k].map(p => ({ ...p, on: STRONG_TWICE.includes(k) ? 3 : 2 }))];
/** How much more life a strong foe has than TOUGH says. A great cut takes as much from him as before, so he really lasts this much longer. */
export const BIG = 2;
/** The sword master on the road, the second time: first with one hand, then with both. The last row is how he begins when somebody has told him how I fight. */
const ONE = [T('level', 'r1 r2~', 1.9), T('high', 'r2 r1~', 1.8), T('level', 'r1 r1 r2~', 1.9)], TWO = [F('back', '@pass r1 @blink k1~', 1.5), F('back', '@pass @pass~', 1.4), F('level', '@blink r1 r2~', 1.4)], TOLD = T('level', 'r1~ r2', 1.9);
/** Those who lead others strike in short rows, by their way of fighting. */
const LEAD = { squire: [T('level', 'q1 q3~', 1.7)], smith: [T('high', 'h1 h1~', 1.7)], monk: [T('level', 't1 t2 t3~', 1.7)], baron: [T('high', 'a1 a1~', 1.7), T('back', 'a1 a2~', 1.9)], count: [T('level', 'r1 r3~', 1.6), T('level', 'r1 r1 r2~', 1.7)], duke: [T('back', 'g1 g2~', 1.8)], blade: [T('level', 'r1 r2~', 1.6), T('high', 'r1 k1~ k2', 1.8)] };
Object.assign(FIRM, { spear: 1.5, blade: 1.9, smith: 1.7 });
// The road: 45 fights, nine places, the last of every five is a strong foe. Letters are the people of sim.js (OF), x: a pupil of the sword master.
// + those who come later; > in front: everybody stands before me, those with long arms behind the others (without it every second one comes from behind); * after a letter: this one leads and strikes in rows.
// No way of mixing them comes twice in a row: a wall with spears behind it, one on each side, many weak ones, a leader with his men.
const WAY = { ...OF, x: 'pupil' }, ROAD = [
  [0, 'B'], [1, 'b+b'], [1, '>bv+vb'], [1, 's+b'], [1, 'S'],
  [10, 'qs'], [10, '>qs+s'], [10, 'qq+ss'], [10, 'q*+qs'], [10, 'K'],
  [4, 'B'], [9, 'aa+aj'], [9, '>js+a'], [9, 'h*+aa'], [9, 'H'],
  [4, '>ks'], [6, 'mm+m'], [6, '>mms+s'], [6, 'p*+mm'], [6, 'P'],
  [2, 'kq'], [2, '>kss+q'], [2, 'ss+qqs'], [2, 't*+ks'], [2, 'C'],
  [5, '>ts+k'], [5, 'qq+tqq'], [7, 'i*+q'], [7, '>nss'], [7, 'D'],
  [8, 'kC'], [8, 'ss+kss'], [8, '>Cp+k'], [8, 'n*+kk'], [8, 'R'],
  [3, 'ci'], [3, '>rcs'], [3, 'kk+ikk'], [3, 'r*+Cc'], [3, 'E'],
  [0, 'x*'], [0, 'xx+x'], [0, '>Cx+x'], [0, 'x*+xx'], [0, 'B'],
];
/** Whoever has to be beaten: how many lives. */
const STRONG = { S: ['spear', 1], K: ['knight', 1], H: ['smith', 1], P: ['archbishop', 1], C: ['captain', 1], D: ['duke', 1], R: ['king', 2], E: ['emperor', 2], B: ['blade', 2] };
/** How hard they hit and how much life they have, fight by fight. Found with tools/tune.mjs. */
const EASE = [0.80, 1.45, 1.42, 1.20, 1.50, 1.39, 1.41, 1.43, 1.45, 0.78, 1.40, 1.50, 1.43, 1.20, 0.83, 0.55, 1.08, 1.24, 0.89, 0.85, 0.84, 0.91, 1.12, 0.83, 0.62, 1.07, 1.51, 1.07, 0.92, 0.61, 1.03, 1.57, 1.29, 1.07, 0.76, 1.60, 1.20, 1.71, 1.18, 0.76, 2.03, 2.05, 1.52, 1.92, 1.13];
const TOUGH = [1.00, 2.12, 0.83, 1.73, 3.24, 1.94, 1.30, 0.80, 1.10, 3.21, 4.60, 1.06, 1.50, 1.54, 5.00, 2.82, 1.67, 1.56, 1.67, 5.00, 2.72, 1.91, 1.69, 1.65, 5.00, 2.05, 1.58, 3.00, 3.00, 5.00, 2.60, 1.76, 2.01, 1.87, 3.24, 3.00, 3.00, 1.51, 2.23, 3.40, 3.00, 3.00, 3.00, 3.00, 2.90];
/** The fight in which he comes back to take the sword. Nobody dies in it, and whoever loses it walks on. */
export const AGAIN = 10;
const PLAN = ROAD.map(([zone, s], i) => {
  if (i === AGAIN) return { zone, s, ease: EASE[i], tough: TOUGH[i], squads: [['blade']], again: 1, lead: [] };
  const st = (i + 1) % 5 === 0 || !i ? STRONG[s] : null, w = { zone, s, ease: EASE[i], tough: TOUGH[i] }; if (st) return { ...w, squads: [[st[0]]], ...(i ? { strong: st[1] } : { pro: 1 }), ...(i === ROAD.length - 1 && { end: 1 }) };
  const front = s[0] === '>', lead = []; let n = 0; const squads = s.replace('>', '').split('+').map(q => { const o = []; for (const c of q) if (c === '*') lead.push(n - 1); else { o.push(WAY[c]); n++; } return o; }); return { ...w, squads, front, lead };
});
/** What a plain cut does to the sword master, by how much of the soul is mine; the last one is the very first meeting. A beginner wins about once in a hundred. */
export const RAW = [[.42, .33], [.42, .33], [.45, .36], [.38, .30], [.73, .63]];
/** Untrained hands cannot stop his blade: life and balance lost by a block, by how much of the soul is mine. The soul does not help against him either: he killed it. */
export const WEAR = [[.4, 1.7], [.3, 1.5], [.18, 1.1], [.18, 1.1], [.4, 1.58]];
/** How much harder he hits with both hands. */
const FIRMER = 3.4;
/** What one great cut takes from somebody whose stance is broken, as a part of all his life. */
export const BITE = .25;
export const HOLD = 5, WINDOW = .28;
/** The slow moment lasts at least this long, however fast I click; and a guard raised this short before the blow still gets a short one. */
const SLOWEST = .26, EARLY = .5;
const NONE = { mx: 0, atk: 0, hold: 0, guard: 0, guardEdge: 0, roll: 0, swap: 0, q: 0, r: 0, f: 0 };

export class Disciple extends Game {
  constructor(seed = 1) {
    super(seed, null, FIRST_KING, false); this.path = true; let X = 760 - STEP; this.plan = PLAN.map((w, i) => ({ ...w, ease0: w.ease, boss: !!(w.strong || w.pro || w.again), king: false, first: w.s, x: X += STEP + (GAP[i] || 0) })); this.tale = { seen: {} }; this.folk = []; this.props = []; this.marks = []; this.now = this.dual = this.place = null; this.night = this.gift = this.lent = this.down = 0; this.end = Infinity; this.skill = {}; this.cd = {}; this.part = 0; this.soul = 0; this.soulT = 0; this.scene = null; this.ghost = null; this.took = 0; this.echoes = []; this.past = [];
    const h = this.host = this.make('hero0', -230, true), p = { ...POSE.idleSlave, cr: 5, ln: .1, hx: 4, hy: -56, sa: 0, th: 0 }; h.dir = 1; h.pose = p;
  }
  /** What the others see in me, 0..3; and how many blows the sword can keep. */
  get step() { return TIER[this.part]; } set step(v) { this.part = [0, 3, 6, 8][v]; }
  get cap() { return CAP[this.part]; }
  get upset() { return true; } set upset(v) { } // standing in the world means nothing here
  open() { return false; }
  bow() { }
  /** Everything needed to try the fight after this one again. */
  keep(w) { return { stage: w + 2, wave: w, seed: this.seed, part: this.part, kind: this.host.kind, kills: this.kills, t: this.t, lineage: this.lineage.map(l => ({ ...l })), skill: {}, lost: 0, won1: !!this.won1, tale: { ...this.tale, seen: { ...this.tale.seen } } }; }
  static from(s) { const g = new Disciple(s.seed); g.phase = 'play'; g.sword.free = false; g.t = s.t; g.wave = s.wave; if (s.part === undefined) g.step = s.step; else g.part = s.part; g.won1 = s.won1; const n = s.wave + 1; g.tale = s.tale ? { ...s.tale, seen: { ...s.tale.seen } } : { seen: Object.fromEntries(Array.from({ length: n + 1 }, (_, i) => [i, 1])) }; g.kills = s.kills; g.lineage = s.lineage.map(l => ({ ...l })); const W = g.plan[s.wave + 1]; W.ease = W.ease0 * Math.max(W.strong ? .4 : .62, 1 - .07 * (s.lost || 0)); const h = g.host = g.make('hero' + g.step, g.tale.seen[n] || !GAP[n] ? g.plan[n].x - STEP + 440 : g.plan[s.wave].x + 440, true); h.dir = 1; g.shade2(0, true); if (n === 9 && g.tale.sharp) { g.gift = g.soul = 1; g.soulT = HOLD; } /* what the smith did is still on the blade */ return g; }

  /** The evening before, played by those who start from the beginning; begin() goes straight to the sword. */
  home() { goHome(this); }
  idle(f) { return f.one ? POSE.one : f.two ? POSE.two : super.idle(f); }
  active(f) { return !f.leaving && super.active(f); }
  set(f, s) { if (f.feat) drop(f); super.set(f, s); }
  crack(f) { if (f.big) this.marks = []; super.crack(f); }
  update(real, inp) {
    if (this.phase === 'home') return stepHome(this, real, inp);
    if (this.par > 0) { /* a blow stopped: time nearly stands still and comes back by itself. A click in the first moment is kept, so that nobody misses the moment by clicking fast; then the blade snaps out of it */
      if (inp.atk) this.late = 1; inp = { ...inp, atk: 0 }; if (this.stop <= 0) { this.par -= real; this.parT += real; const q = clamp(1 - this.par / this.parL, 0, 1); this.slow = .05; this.slowK = .2 + .8 * q * q * q; if (this.late && (this.parT > SLOWEST || this.par <= 0)) { inp.atk = 1; this.par = 0; this.slow = 0; } if (this.par <= 0) this.late = 0; } }
    if (this.scene && this.phase === 'play') { this.heldT = 0; if (this.scene.k === 'duel') { const c = this.scene; c.buf = inp.atk ? .5 : (c.buf || 0) - real; } for (const f of [this.host, ...this.foes]) { f.flash = Math.max(0, f.flash - real); f.flinch = Math.max(0, (f.flinch || 0) - real); } if (this.stop > 0) { this.stop -= real; return 0; } if (this.slow > 0) this.slow -= real; const dt = real * (this.slow > 0 ? this.slowK : 1); this.t += dt; for (const b of this.bodies) if (b.air || b.t < 2.6) this.stepBody(b, dt); this.settleDead(dt); this.stepScene(dt, inp); stepFolk(this, dt); this.shade2(dt); return dt; }
    if (this.phase === 'win') { this.pt += real; const h = this.host; h.sat = (h.sat || 0) + real; this.t += real; this.blend(h, { ...this.idle(h), cr: 3 + Math.sin(this.t * 2) * 1.5 }, real, 6); for (const b of this.bodies) if (b.air || b.t < 2.6) this.stepBody(b, real); this.settleDead(real); return real; }
    if (this.phase === 'play') inp = lookDual(this, before(this, inp)); const dt = super.update(real, { ...inp, swap: 0, q: 0, r: 0, f: 0 }); if (this.phase === 'play' && dt) { if (this.marks.length) { if (this.scene || !this.fight) this.marks = []; else stepMarks(this, dt); } after(this, dt); if (this.dual) stepDual(this, dt); this.foes = this.foes.filter(f => !(f.leaving && f.fade >= 1)); } if (this.lineage[0]?.kind === 'slave') this.lineage[0].kind = 'hero0'; if (this.phase === 'play') { if (!this.fin && this.plan[this.wave]?.end) { const f = this.foes.find(f => f.strong && f.lives === 1 && f.state === 'broken' && f.hp <= 1); if (f) this.finale(f); } this.shade2(dt); } return dt;
  }
  /** Whoever is falling goes on falling while the soul speaks. */
  settleDead(dt) { for (const f of this.foes) if (f.state === 'dead') this.stepBody(f, dt); }
  spawn(w, squad, late) {
    if (!late && DUAL[this.wave]) { openDual(this, this.wave); return; } const n = this.foes.length; if (!late) this.n = 0; super.spawn(w, squad, late);
    if (late && this.dual) { this.foes.slice(n).forEach((f, j) => { f.x = lateX(this, f, j); f.dir = Math.sign(this.dual.ward.x - f.x) || 1; f.fade = 1; f.appear = 1; f.balMax *= w.tough ** .85; f.cd = .2; }); return; }
    if (w.again) { const f = this.foes[n]; f.lives = f.all = 1; f.strong = f.one = f.rival = 1; f.big = BIG; f.pcd = 1.5; f.x = w.x + 250; f.pose = { ...POSE.one }; f.told = this.tale.letter === 0 || this.tale.officer === 0; return; }
    if (!w.boss) { const L = this.foes.slice(n), long = f => KIND[f.kind].foe.far || 130, side = late && this.host.x > w.x + 300 ? -1 : 1, near = [...L].sort((a, b) => long(a) - long(b)); for (const f of L) { f.balMax *= w.tough ** .85; if (w.lead.includes(this.n++)) { f.lives = f.all = 1; f.phase = 1; f.pcd = 1.4; f.lead = 1; f.balMax *= 1.25; f.hp = f.max *= 1.25; } if (w.front) { f.x = clamp((late ? this.host.x : w.x) + side * ((late ? 560 : 430) + near.indexOf(f) * 120), w.x - 900, w.x + 900); f.dir = Math.sign(this.host.x - f.x) || 1; } } return; }
    for (const f of this.foes.slice(n)) { f.lives = f.all = w.pro ? 1 : w.strong; f.pcd = w.pro ? .9 : 1.1; f.strong = 1; if (!w.pro) { f.balMax *= Math.max(1, w.tough / 2.5) ** .8; f.big = BIG; f.hp = f.max *= BIG; } if (w.pro) { f.above = 1; f.x = this.host.x + 430; } if (f.kind === 'blade' && this.tale.met === 'won') f.scar = 1; }
    if (this.wave === 9 && this.tale.officer === 0) { /* the one who got away has sent somebody */ const f = this.make('spear', w.x + 640, false); f.ease = w.ease * .9; f.hp = f.max *= .9; f.extra = 1; this.foes.push(f); }
  }
  /** Somebody on the other side of me is striking or has just struck: nobody can look both ways. */
  crossed(f) { const h = this.host, s = Math.sign(f.x - h.x); return this.foes.some(e => e !== f && this.active(e) && Math.sign(e.x - h.x) !== s && (e.state === 'move' || e.state === 'tell' || this.t - (e.struck ?? -9) < .4)); }
  stepFoe(f, dt) {
    if (stepOther(this, f, dt)) { f.x += f.vx * dt; f.vx *= Math.exp(-7 * dt); return; } if (f.after && this.dual?.live) { const H = this.real = this.host; this.host = this.dual.ward; if (f.state === 'move') f.did = 1; super.stepFoe(f, dt); this.host = H; return; }
    if (f.rival) { if (f.state === 'grip') { f.t += dt; f.x += f.vx * dt; f.vx *= Math.exp(-7 * dt); f.dir = Math.sign(this.host.x - f.x) || 1; this.blend(f, f.t < .7 ? { ...POSE.two, hx: 8, hy: -4, sa: 86, cr: 6 } : POSE.two, dt, f.t < .7 ? 6 : 10); if (f.t > 1.25) { this.set(f, 'idle'); f.pcd = .1; } return; } if (f.one && f.hp < f.max * 2 / 3 && (f.state === 'idle' || f.state === 'guard' || f.state === 'tired' || f.state === 'hurt' && f.t > .15)) { this.grip(f); return; } }
    if (f.state === 'feat') { f.t += dt; f.balWait -= dt; f.struck = this.t; if (f.balWait < 0) f.bal = Math.max(0, f.bal - 13 * dt); stepFeat(this, f, dt); return; } if (f.big && this.furious(f)) this.enrage(f); if (f.fin) { f.cd = 9; f.angry = 0; } if (f.state === 'move') f.struck = this.t; else if ((f.state === 'idle' || f.state === 'guard') && !f.above && this.foes.length > 1 && this.crossed(f)) { f.cd = Math.max(f.cd, .12); f.angry = 0; } const was = f.state; super.stepFoe(f, dt); if (f.big && !f.fin && !f.one && f.state === 'idle') this.roam(f, dt, was); if (f.one && f.state !== 'broken' && f.state !== 'hurt') { f.pose.th = 0; f.pose.ox = -17; f.pose.oy = -40; } }
  /** Between his rows a strong one does not simply walk: he is suddenly here, or turns over backwards out of my reach. */
  roam(f, dt, was) { const D = Math.abs(this.host.x - f.x); f.zip = (f.zip ?? 1) - dt; if (was === 'tired' && this.rnd() < .6) { feat(this, f, '@flip'); return; } if (f.zip < 0 && D > 390 && this.fight && !this.scene) { f.zip = 2.4; feat(this, f, '@close'); } }
  /** A third of his life is gone: he takes his hand from behind his back. */
  grip(f) { f.one = 0; f.two = 1; f.phase = 2; f.ease *= FIRMER; f.bal = 0; f.queue = []; f.chain = 0; this.set(f, 'grip'); f.vx = -f.dir * 420; this.slow = .9; this.slowK = .3; this.tale.met = 'two'; this.say('twohand', { f }); }
  /** Half of his last life is gone: he gets up roaring, strikes sooner, rests less and knows more rows. */
  furious(f) { return !f.rival && !f.rage && !f.fin && f.lives === 1 && f.hp < f.max / 2 && (f.state === 'idle' || f.state === 'guard' || f.state === 'tired' || f.state === 'hurt' && f.t > .2); }
  enrage(f) { f.rage = 1; f.phase++; f.bal = 0; f.queue = []; f.chain = 0; f.pat = null; f.was = null; this.set(f, 'rise'); f.pcd = .2; }
  /** The rows of this trial instead of those of the real bosses. */
  scheme(f, D) { if (f.fin) { this.set(f, 'tell'); f.pat = f.was = FIRST_ROW; f.queue = []; f.chain = 0; f.row = 0; this.say('tell', { f }); return true; } const R = f.rival ? f.two ? TWO : f.told && !f.was ? [TOLD] : ONE : f.lead ? LEAD[KIND[f.kind].fam] : ROWS[f.kind], all = f.above ? [FIRST_ROW] : R.filter(p => p.on <= f.phase && (p !== f.was || R.length < 2) && D < p.far); if (!all.length || this.crossed(f)) return false; f.rip = 0; const p = f.kind === 'blade' && !f.was && !f.rival ? FIRST_ROW : all[Math.floor(this.rnd() * all.length)]; this.set(f, 'tell'); f.pat = f.was = p; f.queue = []; f.chain = 0; f.row = 0; this.say('tell', { f }); return true; }
  start(f, name) { if (!f.host && !f.chain) f.row = 0; if (isFeat(name)) { feat(this, f, name); return; } super.start(f, name); if (f.host) { f.beat = 0; f.ran = false; if (name !== 'kill') f.move = { ...f.move, reach: f.move.reach * FAR[this.step] }; } }
  /** Nobody is spared here. */
  weaken(f, dir) { this.say('execute', { f, dir, quick: true, end: false }); this.die(f, dir, 1); }
  waves() {
    const was = this.fight, n = this.wave, D = this.fight && this.dual, h = this.host, X = D ? [h.x, ...this.foes.map(f => f.x)] : 0, L = D && [...this.foes]; super.waves(); if (this.wave !== n) shut(this, this.wave); if (D) { h.x = clamp(X[0], D.x - 1100, D.x + 1300); L.forEach((f, i) => { f.x = X[i + 1]; }); } if (was && !this.fight) this.gift = 0;
    const w = this.plan[this.wave]; if (was && !this.fight && w.strong) this.scene = { k: w.end ? 'last' : 'accept', t: 0 };
  }

  stepHost(dt, inp) {
    const h = this.host; if (this.fin && this.fight && this.fin.n < 3 && !this.scene) { this.soul = this.fin.n; this.soulT = HOLD; } if (this.gift) { if (this.soul) this.soulT = HOLD; else this.gift = 0; } this.soulT -= dt; if (this.soul && this.soulT < 0) { this.soul--; this.soulT = 1; } if (this.slide) { const s = this.slide; h.x += s.v * dt; s.v *= Math.exp(-(s.k || 9) * dt); if ((s.t -= dt) < 0) this.slide = null; }
    if (h.state === 'guard' && !inp.guard && h.guardT < .55 && this.nearing()) inp = { ...inp, guard: 1 }; /* a short press holds here as well */
    const m = h.move, free = h.state === 'idle' || h.state === 'guard' || h.state === 'move' && h.mt > m.next || h.state === 'parry' && h.t > .05 || h.state === 'roll' && h.t > .24, press = inp.atk || (h.state === 'roll' || h.state === 'parry') && this.buf.atk > 0; /* a click during a roll is kept until it can be used */
    if (inp.roll) { const n = this.near(h, 420); h.toward = !!n && Math.sign(n.x - h.x) === (inp.mx ? Math.sign(inp.mx) : h.dir); h.under = false; }
    if (this.soul && !this.fin && press && free && !(this.gift && !this.fight) && !(this.prey() && (this.soul < 2 || !this.prey().lives))) { /* a fallen foe is finished first; only a strong one may be given everything */ const n = this.soul; this.buf.atk = 0; this.soul = 0; if (h.state === 'roll') { h.pose.rot = 0; h.vx = 0; } this.slide = null; this.face(inp); h.under = false; const B = this.foes.find(f => f.big && this.active(f) && !f.off && f.state !== 'rise' && Math.abs(f.x - h.x) < 640); if (B) { /* right into him, wherever he has landed */ const d = Math.abs(B.x - h.x); h.dir = Math.sign(B.x - h.x) || h.dir; if (d > 170) this.slide = { v: h.dir * (d - 130) * 18, t: .24, k: 18 }; } this.start(h, 'w' + n); h.combo = 0; h.inv = Math.max(h.inv, .26 + n * .05); h.ki = n; this.say('release', { n, x: h.x, dir: h.dir, f: h }); inp = { ...inp, atk: 0 }; }
    this.heldT = inp.hold ? inp.atk ? 0 : (this.heldT || 0) + dt : 0;
    if (RUNS[this.part] && h.state === 'move' && !h.ran && h.combo > 0 && KIND[h.kind].combo.includes(h.name) && this.heldT > .22 && h.mt > h.move.hit[1] + .02) { const n = Math.min(RUNS[this.part], h.combo); this.buf.atk = 0; this.face(inp); this.start(h, 'br' + n); h.combo = 0; h.ran = true; if (n === 3) { h.inv = Math.max(h.inv, .3); if (this.ghost) this.ghost.act = { t: 0, cross: 1, x0: h.x, dir: -h.dir }; } this.say('runon', { n, x: h.x, dir: h.dir, f: h }); inp = { ...inp, atk: 0 }; }
    if (this.part >= DIVE && h.state === 'roll' && h.t > .2 && !h.under && this.buf.atk > 0 && !this.soul && !this.prey()) { this.buf.atk = 0; h.pose.rot = 0; h.vx *= .4; this.face(inp); this.start(h, 'rc'); h.combo = 0; h.ran = true; this.say('runon', { n: 0, x: h.x, dir: h.dir, f: h }); inp = { ...inp, atk: 0 }; }
    super.stepHost(dt, inp); const m2 = h.state === 'move' && h.move; if (m2?.again && h.beat < m2.again.length && h.mt > m2.again[h.beat]) { h.beat++; h.hit.clear(); this.say('swing', { f: h }); }
    for (const e of this.echoes) if ((e.t -= dt) < 0) this.echo(e); this.echoes = this.echoes.filter(e => e.t > 0);
  }
  /** The soul cuts where I have just cut. */
  echo({ f, m, dir, ang }) {
    if (!this.active(f) || f.off || f.fin || f.state === 'rise' || Math.abs(f.x - this.host.x) > 330) return; const K = KIND[this.host.kind], raw = f.strong ? f.kind === 'blade' ? RAW[this.step] : [.7, .55] : [1, 1]; f.hp -= m.dmg * K.power * ECHO[this.part] * raw[0]; f.bal += m.bal * ECHO[this.part] * raw[1]; f.balWait = 1.4; f.flash = .04; this.hold(.035); this.say('echo', { x: f.x, f, dir, ang });
    if (f.hp <= 0) { if (f.lives) { f.hp = 1; if (f.state !== 'broken') this.crack(f); } else this.weaken(f, dir); } else if (f.bal >= f.balMax && f.state !== 'broken') this.crack(f);
  }
  /** The moment of a stopped blow, in seconds of the player. */
  moment(s) { const was = this.par > 0 && this.late; this.par = this.parL = s; this.late = was || this.buf.atk > 0 ? 1 : 0; this.parT = 0; this.buf.atk = 0; }
  /** One blow taken in: it slides off, the sword keeps its strength, and I am inside the other's reach. */
  gain(a, under) {
    const h = this.host; a.hit.add(h); a.row = (a.row || 0) + 1; this.parries++; this.took++; this.soul = Math.min(this.cap, this.soul + 1); this.soulT = HOLD; h.bal = Math.max(0, h.bal - 22); a.bal += under ? 30 : 24; a.balWait = 2.4; this.hold(.09); this.moment(a.lives && a.queue?.length ? .38 : .62);
    if (under) { /* out behind him */ h.under = true; h.inv = Math.max(h.inv, .34); a.vx *= .3; const d = (a.x - h.x) * h.dir, more = d + 165 - 640 * Math.max(0, .4 - h.t) * .5; if (more > 0) this.slide = { v: h.dir * more * 9.6, t: .3 }; } else { this.contact(a); this.set(h, 'parry'); h.pose = mix(h.pose, POSE.parry, .8); h.inv = .26; const d = a.pose ? Math.abs(a.x - h.x) - 92 : 0; if (d > 0) this.slide = { v: h.dir * d * 18, t: .3, k: 18 }; a.vx = 0; a.flinch = .25; }
    this.say('parry', { x: (a.x + h.x) / 2, dir: h.dir }); this.say('soul', { n: this.soul, under, x: h.x }); if (a.fin) { a.bal = 0; if (++this.fin.n > 2) this.duel(a); return; } if (!a.pose) return; /* a cut along the ground: it goes back where it came from */ if (a.bal >= a.balMax) { this.crack(a); return; }
    if (!a.lives) { a.queue = []; a.chain = 0; this.set(a, 'hurt'); a.t = -.5; this.bend(a, 'hurtDown'); a.cd = Math.max(a.cd, .7); }
  }
  strike(a) {
    if (a.after && this.dual?.live && this.host === this.dual.ward) { this.strikeWard(a); return; }
    const h = this.host, m = a.move; if (!a.host && this.part >= RED && m.heavy && h.state === 'roll' && h.toward && h.t < .36 && !a.hit.has(h) && Math.abs(h.x - a.x) < m.reach) { this.gain(a, true); return; }
    const b = a.name === 'kill' && a.victim; if (b && !b.lives && !a.hit.has(b) && b.hp > b.max * BITE) { this.bite(a, b); return; } if (!b || !b.big || a.hit.has(b)) { super.strike(a); return; }
    const n = b.lives; b.max /= b.big; super.strike(a); b.max *= b.big; if (b.lives < n && b.state === 'rise') b.hp = b.max; // the great cut takes a quarter of the life he would have had
  }
  /** An ordinary foe whose stance is gone does not simply die any more: he takes a deep cut, flies back and gets up again. */
  bite(a, b) { a.hit.add(b); this.contact(a); this.hold(.16); this.slow = .2; this.slowK = .3; b.hp -= b.max * BITE; b.bal = 0; b.queue = []; b.chain = 0; b.press = 0; this.set(b, 'knock'); b.dir = -a.dir; this.launch(b, KIND[b.kind].light ? 330 : 210, a.dir * (KIND[b.kind].light ? 480 : 330)); b.pose.rot = -.3; b.cd = Math.max(b.cd, .5); this.say('execute', { f: b, dir: a.dir, quick: true, part: true }); }
  /** A blow meant for the one behind me. Whoever stands in between takes it, or stops it. */
  strikeWard(a) {
    const w = this.host, h = this.real, m = a.move, at = e => (e.x - a.x) * a.dir, on = e => at(e) > -26 && at(e) < m.reach + KIND[a.kind].foe.reach; if (a.hit.has(w)) return;
    if (on(h) && at(h) < at(w) && !(h.inv > 0)) { this.host = h; a.after = 0; this.strike(a); a.after = 1; this.host = w; a.hit?.add(w); return; }
    if (!on(w)) return; a.hit.add(w); w.life--; w.flinch = .3; w.flash = .06; w.vx = a.dir * 200; this.hold(.07); this.say('wardhit', { f: w, dir: a.dir, left: w.life }); if (w.life < 1) { const D = this.dual; D.live = 0; this.tale[D.W.k] = 0; this.fell(w, a.dir); this.say('lostone', { k: D.W.k }); }
  }
  fell(w, dir) { this.set(w, 'dead'); this.bend(w, 'hurtUp', .8); this.launch(w, 260, dir * 260); w.stay = 0; }
  hitFoe(a, f, m) {
    if (f.off) return; const row = f.big && f.pat && a.host && /^w\d/.test(a.name);
    if (f.state === 'grip') { a.hit.add(f); a.vx = -a.dir * 260; this.hold(.05); this.say('block', { x: f.x - a.dir * 34, f }); return; }
    if (f.fin) { a.hit.add(f); a.vx = -a.dir * 220; this.hold(.05); this.say('block', { x: f.x - a.dir * 34, f }); return; }
    const raw = f.kind === 'blade' ? RAW[f.above ? 4 : this.step] : [.7, .55]; const plain = a.host && a.name !== 'kill' && !/^w/.test(a.name), n0 = this.events.length; if (a.name === 'fl') f.press = 0; if (/^w\d/.test(a.name)) this.say('kihit', { x: f.x, n: +a.name[1], dir: a.dir, ang: IMPACT[a.name].ang }); super.hitFoe(a, f, plain && f.strong ? { ...m, dmg: m.dmg * raw[0], bal: m.bal * raw[1] } : m); if (row && f.pat && this.active(f)) this.rip(f, a.dir, +a.name[1]); if (plain && this.step) this.answer(f, m); if (plain && LAG[this.part] && this.active(f) && !this.events.slice(n0).some(e => e.type === 'block')) { this.echoes.push({ t: LAG[this.part], f, m, dir: a.dir, ang: IMPACT[a.name].ang }); if (a.name === 'br3') this.echoes.push({ t: .2, f, m, dir: -a.dir, ang: .3 }); }
  }
  /** A blue cut in the middle of his row: he reels and goes on. The second one in the same row (or one with the strength of two) ends it, and he slides away on his back foot. */
  rip(f, dir, n) { f.rip = (f.rip || 0) + n; f.flinch = .3; if (f.rip < 2) return; f.rip = 0; const r = f.pat.rest; this.marks = []; this.set(f, 'idle'); f.phase ||= 1; this.tire(f, r + .3); f.vx = dir * 1150; this.hold(.12); this.slow = .3; this.slowK = .35; this.say('skid', { f, dir }); }
  /** Nobody lets himself be cut to pieces: after two cuts he jumps back, or strikes in between. Only a heavy cut stops that blow. */
  answer(f, m) {
    if (f.lives || f.runner || !this.active(f) || f.state !== 'hurt') return; f.cuts = this.t - (f.cutT ?? -9) < 1.2 ? f.cuts + 1 : 1; f.cutT = this.t; if (m.heavy || f.cuts < 2 || this.t < (f.wise || 0) || this.crossed(f)) return;
    f.cuts = 0; f.wise = this.t + 1.8; f.queue = []; f.chain = 0; f.dir = Math.sign(this.host.x - f.x) || 1; if (this.rnd() < .4) { this.set(f, 'hop'); f.vx = -f.dir * 640; f.cd = .1; f.angry = 1; this.say('roll', { x: f.x }); } else { const q = KIND[f.kind].foe.moves; this.start(f, q[Math.floor(this.rnd() * q.length)].split(' ')[0]); f.sure = true; }
  }
  hitHost(a, h, m) {
    if (h.inv > 0 || h.state === 'dead') { const new1 = !a.hit.has(h) && h.state === 'roll'; super.hitHost(a, h, m); if (new1 && a.hit.has(h) && !a.above && (a.big || a.mark || a.name === 'reap' && this.plan[this.wave].strong) && !a.fin && !a.one) this.slip(a); return; }
    const facing = Math.sign(a.x - h.x) === h.dir, up = h.state === 'guard' || h.state === 'parry' || h.guardT < .16 && h.state === 'idle', pro = this.plan[this.wave].pro;
    // As long as I cannot take a whole row by myself, my sword stops the rest of it without me.
    if (a.kind !== 'blade' && this.step < 2 && a.lives && (a.row || 0) > this.step && !m.heavy) { a.hit.add(h); a.row++; a.bal += 20; a.balWait = 2; a.vx = -a.dir * 160; a.flinch = .2; h.inv = .15; this.hold(.09); if (this.soul) this.soulT = HOLD; if (h.state === 'idle' || h.state === 'guard' || h.state === 'parry') { h.dir = Math.sign(a.x - h.x) || 1; this.set(h, 'parry'); h.pose = mix(h.pose, POSE.parry, .8); } this.moment(.3); this.say('block', { x: (a.x + h.x) / 2, f: h }); if (a.bal >= a.balMax) this.crack(a); return; }
    if (up && facing && !m.heavy) {
      const sharp = h.guardT < WINDOW; if (!pro && (h.guardT < WINDOW + (a.fin ? .04 * this.fin.tries : 0) || a.fin && this.fin.tries > 2)) { this.gain(a); return; }
      const K = KIND[a.kind], dmg = m.dmg * K.foe.dmg * (a.ease || 1) * (m.skill ? .62 : 1); a.hit.add(h); a.row = (a.row || 0) + 1; h.balWait = 1.2; const wear = a.kind === 'blade' ? WEAR[pro ? 4 : this.step] : [.18, 1.1]; h.hp -= dmg * wear[0]; h.bal += m.bal * wear[1]; h.vx = a.dir * 180; h.x += a.dir * 10; this.contact(a); if (a.fin) { h.hp = Math.max(h.hp, h.max * .15); h.bal = Math.min(h.bal, h.balMax - 1); } this.hold(.07); h.flinch = .12; if (sharp) this.moment(.62); else if (h.guardT < EARLY) this.moment(.3); this.say(sharp ? 'parry' : 'block', { x: h.x + h.dir * 40, f: h, dir: h.dir });
      if (h.bal >= h.balMax) { h.bal = h.balMax; this.set(h, 'broken'); if (!pro) this.say('hostbroken', { x: h.x }); } if (pro) { if (h.state === 'broken') this.proHit(h); else if (h.hp < h.max * .12) this.beaten(); return; } if (h.hp <= 0) this.fall(a); return;
    }
    this.soul = 0; if (a.fin) { const was = h.hp; h.hp = 1e4; super.hitHost(a, h, m); h.hp = Math.max(h.max * .15, was - 1e4 + h.hp); return; } if (pro) { const was = h.hp; h.hp = 1e4; super.hitHost(a, h, m); h.hp = was; this.proHit(h); return; } super.hitHost(a, h, m);
  }
  /** A blow of a strong one, rolled through in the last moment: the sword takes that in as well. */
  slip(a) { this.soul = Math.min(this.cap, this.soul + 1); this.soulT = HOLD; this.slow = Math.max(this.slow, .3); this.slowK = .3; this.say('slip', { x: this.host.x }); this.say('soul', { n: this.soul, x: this.host.x }); }
  proHit(h) { this.proN = (this.proN || 0) + 1; h.hp = Math.min(h.hp, h.max * [1, .62, .34, .12][Math.min(3, this.proN)]); if (this.proN >= 3) this.beaten(); }
  /** The one time in a hundred: the beginner wins the first meeting, and the master leaves on his own feet. */
  die(f, dir, big) { if (f.rival) { this.tale.met = 'won'; this.host.inv = 9; this.set(f, 'hurt'); f.vx = dir * 420; f.scar = 1; this.bend(f, 'hurtUp', .7); this.set(this.host, 'idle'); this.scene = { k: 'met', t: 0, f, won: 1 }; this.say('scar', { f, dir }); return; } if (f.strong && !f.fin && this.plan[this.wave].end) { this.finale(f); return; } if (!f.above) { super.die(f, dir, big); return; } this.won1 = true; this.host.inv = 9; this.set(f, 'hurt'); f.vx = dir * 420; this.set(this.host, 'idle'); this.scene = { k: 'saved', t: 1.2, f, hit: 1, up: 1, l1: 1, yield: 1 }; this.say('line', { n: 'yield' }); }
  /** He does not kill me on the road either: he wants the sword, and he waits for something. */
  fall(a) { const w = this.plan[this.wave]; if (!w.again || a.kind !== 'blade') { super.fall(a); return; } const h = this.host, f = this.foes.find(f => f.rival); h.hp = Math.max(1, h.max * .08); this.tale.met ||= 'one'; this.shots = []; this.soul = 0; this.set(h, 'broken'); h.vx = a.dir * 340; h.inv = 9; f.queue = []; f.chain = 0; this.set(f, 'idle'); this.hold(.2); this.slow = .5; this.slowK = .3; this.scene = { k: 'met', t: 0, f }; this.say('hostbroken', { x: h.x, quiet: 1 }); this.say('beaten', {}); }
  stepMet(dt, c, h, once) {
    const f = c.f, won = c.won; f.x += f.vx * dt; f.vx *= Math.exp(-5 * dt); f.t += dt; h.inv = 1; if (won) this.blend(h, this.idle(h), dt, 7); else this.blend(h, c.t < 5.2 ? POSE.broken : this.idle(h), dt, c.t < 5.2 ? 12 : 5);
    if (c.t < (won ? 2.6 : 1.1)) { this.blend(f, won ? c.t < .5 ? POSE.hurt : POSE.face : POSE.one, dt, 7); if (!won) f.dir = Math.sign(h.x - f.x) || 1; if (won && c.t > 1) once('l', () => this.say('line', { n: 'chosen' })); return; }
    if (!won) once('l', () => this.say('line', { n: this.tale.met === 'two' ? 'longer' : 'same' })); const T = won ? 3.6 : 3.1; if (c.t < T) { this.blend(f, POSE.one, dt, 6); return; }
    if (c.t < T + 2.6) { f.dir = Math.sign(f.x - h.x) || 1; f.x += f.dir * 170 * dt; f.ph += 170 * dt / 29; const p = runPose(f.ph, 'knight'); this.blend(f, { ...p, ln: .06, th: 0, ox: -17, oy: -40, hx: 20, hy: -46, sa: -40 }, dt, 10); f.fade = clamp((c.t - T - 1.2) / 1.3, 0, 1); return; }
    this.foes = this.foes.filter(e => e !== f); this.set(h, 'idle'); h.bal = 0; h.inv = 0; this.fight = false; this.shots = []; this.scene = null; this.quiet(); this.say('mend'); this.say('clear', { n: this.wave, spare: null, boss: false });
  }
  /** The last fight ends as the first one did: he cannot be cut any more, and the three blows that once threw me down come again until I have taken in all three. Nobody dies here, and every failure makes it a little easier. */
  finale(f) { const h = this.host; this.fin = { n: 0, tries: 0 }; f.fin = 1; f.hp = 1; f.bal = 0; f.lives = 1; f.queue = []; f.chain = 0; f.phase = 2; this.echoes = []; this.soul = 0; f.dir = Math.sign(h.x - f.x) || 1; this.set(f, 'rise'); f.roared = 1; f.vx = -f.dir * 760; f.pcd = .1; if (h.state === 'move') this.set(h, 'idle'); h.hp = Math.max(h.hp, h.max * .6); h.bal = 0; this.say('finale', { f }); }
  tire(f, rest) { if (!f.fin) { super.tire(f, f.big && !f.rival ? rest * .78 : rest); if (f.big && !f.rival) { /* a strong one does not stroll about for long: the next row is near */ f.pcd = [.6, .5, .4][f.phase - 1] ?? .5; f.cd = 1.2; } return; } this.fin.tries++; super.tire(f, .45); f.pcd = .1; this.say('again', { n: this.fin.tries }); }
  /** All three taken in. Now it is my turn: three cuts through him, each at my own click, and none of them was ever taught to me. */
  duel(f) { const h = this.host; this.scene = { k: 'duel', t: 0, p: 'ready', n: 0, own: 1, f }; this.shots = []; this.echoes = []; this.soul = 0; this.slide = null; this.set(f, 'hurt'); f.queue = []; f.chain = 0; f.vx = -f.dir * 260; this.bend(f, 'hurtUp'); this.set(h, 'idle'); h.inv = 9; this.quiet(); this.say('duel', { x: (f.x + h.x) / 2, f }); }
  stepDuel(dt, inp, c, h, go, once) {
    const f = c.f; f.x += f.vx * dt; f.vx *= Math.exp(-6 * dt); f.t += dt;
    if (c.p === 'ready') { this.blend(f, c.n === 1 ? POSE.hurtDown : POSE.hurtUp, dt, 3); this.blend(h, MOVES['r' + (c.n + 1)].k[0][1], dt, 12); if (c.buf > 0 && c.t > (c.n ? .05 : .2)) { c.buf = 0; c.n++; c.dir = Math.sign(f.x - h.x) || 1; h.dir = c.dir; c.x0 = h.x; c.x1 = f.x + c.dir * [0, 150, 160, 250][c.n]; c.from = { ...h.pose }; h.move = MOVES['r' + c.n]; h.name = 'r' + c.n; h.from = c.from; this.say('swing', { f: h, heavy: 1 }); go('pass'); } return; }
    if (c.p === 'pass') { const q = clamp(c.t / .19, 0, 1), m = MOVES['r' + c.n]; h.mt = lerp(m.hit[0] - .04, m.hit[1] + .04, q); h.pose = poseAt(m, h.mt, c.from); h.x = lerp(c.x0, c.x1, 1 - (1 - q) * (1 - q)); if (q > .3) once('h' + c.n, () => { f.dir = -c.dir; f.flash = .09; f.vx = c.dir * 60; this.bend(f, c.n === 1 ? 'hurtDown' : 'hurtUp', .8); this.hold(.07 + .04 * c.n); this.say('mine', { n: c.n, x: f.x, dir: c.dir, f }); }); if (c.t > .24) { h.move = null; if (c.n < 3) { h.dir = -c.dir; go('ready'); } else go('still'); } return; }
    this.blend(h, { ...POSE.idleKing, sa: -58, hy: -50 }, dt, 5); if (c.t < 1.05) { this.blend(f, POSE.hurt, dt, 1.5); return; }
    once('cut', () => { this.hold(.2); this.bend(f, 'hurtUp', .6); f.flash = .1; this.say('final', { f, dir: c.dir }); }); this.blend(f, POSE.broken, dt, 6); if (c.t > 1.7) h.dir = -c.dir; if (c.t > 2.9) { this.scene = null; h.inv = 0; this.quiet(); this.die(f, c.dir, 0); }
  }
  /** The beginner is on his knees; the soul in the sword stops the last blow. */
  beaten() { const h = this.host, f = this.foes.find(f => f.above); if (!f || this.scene) return; h.hp = Math.min(h.hp, h.max * .12); this.echoes = []; this.scene = { k: 'saved', t: 0, f }; h.dir = Math.sign(f.x - h.x) || 1; this.set(h, 'broken'); h.vx = -h.dir * 340; h.inv = 9; this.say('hostbroken', { x: h.x, quiet: 1 }); }

  /** Nobody sees the soul on the road: only its cuts, and its blade when it stops a blow. form: how much of him has come out of the sword, for the scenes. */
  shade2(dt, now) {
    const h = this.host, s = this.step, G = this.ghost ||= { x: h.x - h.dir * 60, dir: h.dir, form: 0, bow: 0, pose: { ...POSE.idleKing }, id: 'soul' };
    this.past.push({ t: this.t, x: h.x, dir: h.dir, pose: { ...h.pose }, on: h.state === 'move' && h.mt > h.move.hit[0] - .05 && h.mt < h.move.hit[1] + .06, cut: h.state === 'move' && h.name !== 'kill' }); while (this.past.length > 2 && this.past[1].t <= this.t - .2) this.past.shift(); const lag = LAG[this.part], old = lag ? this.past.findLast(p => p.t <= this.t - lag) || this.past[0] : null; G.on = false;
    if (this.scene?.own) return; G.form = Math.max(0, G.form - dt * 4); if (G.act?.cross) { const c = G.act, q = clamp((c.t += dt) / .34, 0, 1); G.dir = c.dir; G.x = c.x0 - c.dir * (420 - 470 * Math.pow(clamp((q - .25) / .5, 0, 1), .7)); if (old) { G.pose = { ...old.pose }; G.on = old.on; } if (q >= 1) G.act = null; return; }
    if (old?.cut) { G.pose = { ...old.pose }; G.dir = old.dir; G.x = old.x - old.dir * (s === 2 ? 20 : 6); G.on = old.on; return; }
    G.x = h.x; G.dir = h.dir;
  }
  stepScene(dt, inp) {
    const c = this.scene, h = this.host, G = this.ghost; c.t += dt * (c.fast ? 2.6 : 1); const go = to => { c.p = to; c.t = 0; }, pose = (p, k = 10) => { for (const i in p) G.pose[i] = lerp(G.pose[i], p[i], 1 - Math.exp(-k * dt)); }, once = (k, f) => { if (!c[k]) { c[k] = 1; f(); } }; h.x += h.vx * dt; h.vx *= Math.exp(-7 * dt); if (h.state !== 'idle') h.t += dt; if (c.k === 'duel') { this.stepDuel(dt, inp, c, h, go, once); return; } if (c.k === 'camp') { camp(this, dt, inp, c, h, go); return; } if (c.k === 'met') { this.stepMet(dt, c, h, once); return; }
    if (c.k === 'saved') { const f = c.f; c.own = 1; G.bow = 0; G.x = h.x - h.dir * 34; G.form = Math.min(clamp((c.t - (c.yield ? 5.1 : .45)) / .5, 0, 1), clamp((8.95 - c.t) / .75, 0, 1)); f.x += f.vx * dt; f.vx *= Math.exp(-5 * dt); f.t += dt; if (inp.atk && c.t > 2.4) c.fast = 1;
      if (c.t < 5.4) this.blend(h, c.yield ? this.idle(h) : POSE.broken, dt, 12); if (c.t < .95) { once('up', () => { this.set(f, 'idle'); f.dir = -h.dir; }); f.x = lerp(f.x, h.x + h.dir * 175, 1 - Math.exp(-5 * dt)); this.blend(f, MOVES.k2.k[0][1], dt, 9); }
      else if (c.t < 2.5) { once('hit', () => { f.pose = { ...MOVES.k2.k[1][1] }; this.hold(.2); this.slow = .5; this.slowK = .3; f.vx = h.dir * 560; this.say('soulblock', { x: h.x + h.dir * 92, dir: h.dir, big: 1 }); }); if (c.t > 1.35) this.blend(f, this.idle(f), dt, 7); if (c.t > 1.5) once('l1', () => this.say('line', { n: 'known' })); }
      else if (c.t < 5.4) { f.dir = h.dir; const v = 210; if (c.t > 3.2) { f.x += f.dir * v * dt; f.ph += v * dt / 31; this.blend(f, runPose(f.ph, 'knight'), dt, 10); f.fade = clamp((c.t - 4) / 1.2, 0, 1); } else this.blend(f, this.idle(f), dt, 8); }
      else if (c.t < 9) { once('gone', () => { this.foes = this.foes.filter(e => e !== f); }); if (c.t > 5.6) once('l2', () => this.say('line', { n: c.yield ? 'proud' : 'weak' })); this.blend(h, c.t > 6.4 || c.yield ? this.idle(h) : POSE.broken, dt, 6); }
      else { this.set(h, 'idle'); h.bal = 0; h.inv = 0; this.fight = false; this.shots = []; this.scene = null; c.own = 0; this.quiet(); this.say('mend'); this.say('clear', { n: this.wave, spare: null, boss: false, pro: 1 }); } return; }
    // after a strong foe: the soul comes out, waits for me, and goes in
    if (h.state !== 'idle' && !c.p) { if (h.state === 'move') { h.mt += dt; if (h.mt >= h.move.dur) this.set(h, 'idle'); else h.pose = { ...h.pose }; } else if (h.t > .4) { h.pose.rot = 0; this.set(h, 'idle'); } }
    if (!c.p) { this.blend(h, this.idle(h), dt, 7); if (c.t > 1.1) { c.own = 1; c.x0 = h.x; h.vx = 0; this.set(h, 'idle'); h.pose.rot = 0; const w = this.plan[this.wave]; c.side = h.x > w.x + 420 ? -1 : 1; h.dir = c.side; G.x = h.x + c.side * 205; G.dir = -c.side; G.form = 0; G.act = null; G.bow = 0; this.say('come', { part: this.part, last: c.k === 'last' }); go('wait'); } return; }
    if (c.p === 'wait') { G.form = clamp(c.t / .95, 0, 1); if (c.t > 1.3) G.bow = lerp(G.bow, c.k === 'last' ? 1 : this.part > 5 ? .55 : 0, 1 - Math.exp(-3 * dt)); if (c.t > .7) once('said', () => this.say('speak', { part: this.part, last: c.k === 'last' })); this.blend(h, { ...this.idle(h), cr: this.idle(h).cr + Math.sin(this.t * 2.6) * 2 }, dt, 7); if (inp.atk && c.t > 1.25) { this.say('merge', { x: h.x }); go('in'); } return; }
    if (c.p === 'in') { const q = clamp(c.t / .85, 0, 1); G.form = 1 - q * q * (3 - 2 * q); this.blend(h, POSE.lift, dt, 7); if (q >= 1) { this.grow(c.k === 'last'); go('out'); } return; }
    G.form = 0; this.blend(h, c.t < .9 ? POSE.lift : this.idle(h), dt, 9); if (c.t > 1.5) { const last = c.k === 'last'; c.own = 0; this.scene = null; this.quiet(); if (last) { this.end = h.x - 40; this.win(); } }
  }
  /** Something that can be stopped is on its way to me. */
  nearing() { const h = this.host; return this.foes.some(f => f.state === 'feat' && f.warned && !f.red && f.eta < .6 && !f.hit.has(h)) || this.shots.some(s => !s.back && !s.hit.has(h) && Math.sign(h.x - s.x) === s.dir && Math.abs(h.x - s.x) < 430); }
  /** What was pressed before or during a scene does not happen after it. */
  quiet() { for (const k in this.buf) this.buf[k] = 0; }
  /** One more part of the soul is mine. */
  grow(last) { const h = this.host; if (!last) { const was = h.kind; this.part++; h.kind = 'hero' + this.step; if (h.kind !== was) { const K = KIND[h.kind]; h.max = K.hp; h.balMax = K.bal; } } this.lineage.at(-1).t = this.t; this.lineage.at(-1).end = 'grown'; this.lineage.push({ kind: h.kind, part: last ? PARTS + 1 : this.part, kills: 0, t: 0 }); h.hp = h.max; h.bal = 0; h.combo = 0; this.mend = 0; this.soul = 0; this.hold(.12); this.say('accept', { part: this.part, last, f: h }); }
}
/** A player for tests, on top of the one of the real game: it only has to press a button in the scenes. */
export function pupil(bot, g, st, dt, skill, greedy = true, runs = .5) { const D = g.fight && g.dual; if (D && !D.side && D.p) return { ...NONE, mx: st.way ||= g.rnd() < .5 ? -1 : 1 }; if (!D) st.way = 0; if (g.phase === 'home' || !g.fight && !g.scene && g.phase === 'play' && (g.now?.want || g.now?.bot)) return { ...NONE, mx: g.now?.want ? 0 : 1, atk: (st.c = (st.c || 0) + dt) > .4 && !(st.c = 0) ? 1 : 0 }; if (g.scene) return { ...NONE, atk: (st.c = (st.c || 0) + dt) > .5 && !(st.c = 0) ? 1 : 0 }; const W = threat(g); if (W) { const i = { ...NONE }; if (W.walk) { if (st.mk !== W.key) { st.mk = W.key; st.mok = g.rnd() < skill; } if (st.mok && W.eta < .55) { i.mx = W.walk; if (W.eta < .12 && g.rolls) i.roll = 1; return i; } } else { if (st.fk !== W.key) { st.fk = W.key; st.fok = g.rnd() < skill; st.fg = .26 + g.rnd() * .16; st.fu = 0; } st.fg -= dt; if (st.fok && st.fg <= 0 && !st.fu) { st.fu = 1; if (W.red) { i.roll = 1; i.mx = W.way; } else { i.guard = i.guardEdge = 1; g.host.dir = W.way; } return i; } if (st.fok && (st.fu || W.eta < .3)) return i; } } const A = D && D.side < 0 && g.foes.find(f => f.after && g.active(f)), all = g.foes; if (A && skill > .4) g.foes = [A, ...all.filter(f => f !== A && f.state === 'move')]; const i = bot(g, st, dt, skill, false); g.foes = all; if (greedy && g.soul && g.soul < g.cap && g.soulT > 1.2 && g.foes.some(f => f.pat && f.state !== 'tired')) i.atk = 0; if (i.atk && g.part > 2) st.run = g.rnd() < runs ? .5 : 0; if ((st.run = (st.run || 0) - dt) > 0) { i.hold = 1; if (g.host.state === 'move' && !g.host.ran && !i.guard && !i.roll) i.atk = i.atk && st.run > .49 ? 1 : 0; } return i; }
