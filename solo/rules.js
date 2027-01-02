// The fight: who stands where, which blow lands when and what it does. Knows nothing of pictures. Metres and seconds.
const { min, max, abs, sign, random } = Math, clamp = (x, a, b) => min(b, max(a, x));
export const PLACE = { lantern: -3.2, start: 1.6, left: -20.4, right: 13.2 }, CALM = .9, ROLL = { T: .46, v: 7.0, safe: .24, near: .15, back: 1.5, n: 2 };
/** A blow: hit = from, to; step = how far he goes along with it, and when; white ones can be stopped, red ones not. */
const M = (act, dur, hit, reach, dmg, bal, o = {}) => ({ act, dur, hit, reach, dmg, bal, step: .5, when: [max(0, hit[0] - .22), hit[0]], next: dur * .72, ...o });
// What my sword does. There is no first, second and third: which cut comes depends on where the blade is, where I am going and what I have just done. side: where the blade ends (U high right, V high left, L left, R right)
const C = (act, side, o = {}) => M(act, .60, [.17, .24], 2.2, 13, 12, { step: .45, when: [.02, .19], next: .34, side, ...o });
export const MINE = {
  kesa: C('kesa', 'L'), rise: C('rise', 'U'), low: C('low', 'V'), kesaL: C('kesaL', 'R'),
  split: C('split', 'L', { dur: .80, hit: [.25, .32], when: [.03, .27], step: 1.7, dmg: 22, bal: 24, next: .52, heavy: 1 }),
  toL: C('back', 'R', { step: .75, lat: -1.25 }), toR: C('flat', 'L', { step: .75, lat: 1.25 }),
  cross: C('back', 'R'), wide: C('flat', 'L'), riseR: C('rise', 'U', { step: .75, lat: 1.25 }), kesaR: C('kesa', 'L', { step: .75, lat: 1.25 }), lowL: C('low', 'V', { step: .75, lat: -1.25 }), kesaLL: C('kesaL', 'R', { step: .75, lat: -1.25 }),
  riseF: C('rise', 'U', { step: 1.3, dmg: 13, bal: 12, next: .46 }), lowF: C('low', 'V', { step: 1.3, dmg: 13, bal: 12, next: .46 }),
  offL: C('back', 'R', { step: -1.0, when: [.19, .44], dmg: 11, bal: 9 }), offR: C('flat', 'L', { step: -1.0, when: [.19, .44], dmg: 11, bal: 9 }),
  rush: C('rush', 'L', { dur: .78, hit: [.24, .31], when: [0, .26], step: 2.3, reach: 2.35, dmg: 20, bal: 20, next: .50, heavy: 1 }), up: C('low', 'V', { dmg: 17, bal: 16, step: .9 }),
  // asked for twice to the same side: all the way round. running at full speed: off the ground and down on him
  whirlL: C('whirl', 'L', { dur: .86, hit: [.32, .40], when: [.02, .30], step: .6, lat: -1.3, reach: 2.4, dmg: 21, bal: 20, next: .50, heavy: 1, round: 1 }), whirlR: C('whirl', 'L', { dur: .86, hit: [.32, .40], when: [.02, .30], step: .6, lat: 1.3, reach: 2.4, dmg: 21, bal: 20, next: .50, heavy: 1, round: 1 }),
  dive: C('dive', 'L', { dur: 1.0, hit: [.40, .48], when: [.02, .40], step: 3.4, reach: 2.4, dmg: 28, bal: 30, next: .70, heavy: 1, leap: .85 }),
  ripU: C('kesa', 'L', { dur: .62, hit: [.12, .19], when: [0, .14], reach: 2.35, step: .95, dmg: 26, bal: 34, next: .38, heavy: 1, blue: 1 }), ripL: C('rise', 'U', { dur: .62, hit: [.12, .19], when: [0, .14], reach: 2.35, step: .95, dmg: 26, bal: 34, next: .38, heavy: 1, blue: 1 }), ripR: C('flat', 'L', { dur: .62, hit: [.12, .19], when: [0, .14], reach: 2.35, step: .95, dmg: 26, bal: 34, next: .38, heavy: 1, blue: 1 }),
  deep: C('split', 'L', { dur: .62, hit: [.14, .21], when: [0, .16], reach: 2.3, step: 1.2, dmg: 22, bal: 20, next: .36, heavy: 1, deep: 1 }),
};
/** Where the blade is, and where I am going: two ways to go on. The second one when the first was among my last two, so nothing goes round in circles. n nowhere, x he has just blocked me, f b l r the keys */
const WAYS = {
  n: { M: ['kesa', 'wide'], U: ['kesa', 'kesaL'], V: ['kesaL', 'kesa'], L: ['rise', 'cross'], R: ['low', 'wide'] },
  x: { M: ['wide', 'kesaL'], U: ['wide', 'kesaL'], V: ['cross', 'kesa'], L: ['cross', 'rise'], R: ['wide', 'low'] },
  f: { M: ['split', 'lowF'], U: ['split', 'kesaL'], V: ['split', 'kesa'], L: ['riseF', 'cross'], R: ['lowF', 'wide'] },
  b: { M: ['offR', 'offL'], U: ['offR', 'offL'], V: ['offL', 'offL'], L: ['offL', 'offL'], R: ['offR', 'offR'] },
  l: { M: ['toL', 'lowL'], U: ['toL', 'kesaLL'], V: ['kesaLL', 'toL'], L: ['toL', 'lowL'], R: ['lowL', 'toL'] },
  r: { M: ['toR', 'riseR'], U: ['kesaR', 'toR'], V: ['toR', 'kesaR'], L: ['riseR', 'toR'], R: ['toR', 'riseR'] },
};
/** From which side each blow of theirs comes, seen by me, and where my blade is after I threw it back. */
export const COMES = { over: 'high', late: 'high', last: 'high', smash: 'high', one: 'high', hew: 'high', leap: 'high', sweep: 'left', rise: 'left', hew2: 'left', lunge: 'left', two: 'right', answer: 'right', m1: 'high', m2: 'right', m3: 'left', m4: 'high', draw: 'right', plunge: 'high', cutV: 'mid', cutH: 'mid', swing: 'right', cleave: 'right', jab: 'low', jab2: 'low', jabLate: 'low' }, AFTER = { high: 'U', left: 'L', right: 'R', low: 'L', mid: 'U' };
const W = { white: 1 }, R = { red: 1 };
export const BLOWS = {
  // the master, one hand
  over: M('over', 1.02, [.55, .61], 2.15, 34, 30, { ...W, step: .55 }), late: M('late', 1.32, [.85, .91], 2.15, 38, 34, { ...W, step: .6 }), sweep: M('sweep', 1.15, [.65, .73], 2.3, 36, 0, { ...R, flat: 1, step: .45 }),
  // two hands
  one: M('one', .84, [.48, .54], 2.1, 30, 28, { ...W, link: .44 }), two: M('two', .92, [.40, .46], 2.15, 32, 30, { ...W, flat: 1, link: .44 }), rise: M('rise', .95, [.50, .56], 2.1, 34, 32, { ...W }), smash: M('smash', 1.35, [.78, .86], 2.35, 52, 0, { ...R, step: 1.1, when: [.45, .78] }),
  // in earnest
  last: M('last', 1.25, [.76, .82], 2.2, 42, 38, { ...W, step: .6 }), lunge: M('lunge', 1.1, [.58, .66], 2.4, 46, 0, { ...R, flat: 1, step: 1.7, when: [.34, .6] }), answer: M('answer', .8, [.24, .30], 2.3, 36, 32, { ...W, flat: 1, step: .6, when: [0, .24] }),
  // the man with the spear
  jab: M('jab', .95, [.52, .58], 2.9, 24, 24, { ...W, step: .5 }), jab2: M('jab2', .85, [.40, .46], 2.9, 24, 24, { ...W, step: .5, link: .5 }), jabLate: M('jabLate', 1.2, [.84, .90], 2.9, 28, 28, { ...W, step: .6 }), swing: M('swing', 1.25, [.74, .82], 2.9, 32, 0, { ...R, flat: 1, step: .75 }),
  // the knight
  hew: M('hew', 1.25, [.70, .77], 2.45, 40, 40, { ...W, step: .7 }), hew2: M('hew2', 1.15, [.56, .63], 2.45, 40, 40, { ...W, step: .6, link: .62 }), leap: M('leap', 1.5, [.90, .98], 2.5, 60, 0, { ...R, step: 1.9, when: [.5, .9] }), cleave: M('cleave', 1.35, [.80, .89], 2.7, 50, 0, { ...R, flat: 1, step: .7 }),
};
export const FOES = {
  master: { wakes: .84, serious: .68, home: 8.6, from: .6, to: 13.6, far: 6.4, sees: 11, rush: 4.6, slips: [.6, .6, .65], hp: 740, bal: 280, walk: 1.5, size: 1.08, gap: 2.0, dmg: 1, plans: { 1: [['over', 1.2], ['late', 1], ['sweep', 1.2], ['*march', 2.6], ['*pass', 2.4], ['*dive', 1.4]], 2: [['one two', 2.2], ['smash', 1.2], ['rise sweep', 1.2], ['late', .8], ['*march', 2.2], ['*pass', 1.8], ['*dive', 2], ['*crescent', 1.8]], 3: [['one two last', 1.8], ['rise lunge', 1.6], ['stance', .8], ['two smash', 1], ['*march', 2], ['*pass', 1.6], ['*dive', 1.7], ['*crescent', 1.6], ['*mist', 1.8]] }, wait: { 1: [.55, 1.15], 2: [.3, .8], 3: [.16, .55] }, open: .46, guard: .94, mend: 15 },
  spear: { home: -9.6, from: -13.6, to: -5.6, hp: 210, bal: 130, walk: 1.5, size: 1.02, gap: 2.7, far: 4.2, sees: 7, rush: 1.4, dmg: 1.15, plans: { 1: [['jab', 3], ['jab jab2', 2], ['jabLate', 1.6], ['swing', 1.2]] }, wait: { 1: [.35, .9] }, open: .56, guard: .5, mend: 12 },
  knight: { home: -17, from: -20.6, to: -13.4, hp: 270, bal: 170, walk: 1.2, size: 1.1, gap: 2.2, far: 4.2, sees: 7, rush: 1.9, dmg: 1, plans: { 1: [['hew', 2], ['leap', 2.4], ['cleave', 2.4], ['hew hew2', 1.5], ['hew cleave', 1.2]] }, wait: { 1: [.5, 1.05] }, open: .62, guard: .5, mend: 12 },
};
export class Fight {
  /** save: what stays when I fall. say(type, data): everything the picture and the sound want to know. */
  constructor(save = {}, say = () => { }, rnd = random) { this.save = Object.assign({ stage: 1, spear: 0, knight: 0, tries: 0, won: 0 }, save); this.say = say; this.rnd = rnd; this.time = 0; this.real = 0; this.stop = 0; this.phase = 'play'; this.pt = 0; this.foes = Object.keys(FOES).map(k => this.foe(k)); this.me = this.body(PLACE.start, 1); this.me.hp = this.me.full = 150; this.me.bal = this.me.fullBal = 100; this.me.rolls = ROLL.n; this.seen = {}; this.lesson = this.save.tries ? null : { i: 0, t: 0 }; this.in = { mx: 0, atk: 0, roll: 0, guard: false }; this.press = 0; this.pressT = -9; this.sharp = 0; this.parries = this.hits = 0; }
  body(x, dir) { return { x, dir, st: 'idle', t: 0, v: 0, push: 0, move: null, done: false, wait: 0 }; }
  foe(k) { const K = FOES[k], f = this.body(K.home, -1); return Object.assign(f, { k, K, felt: 0, hp: K.hp, full: K.hp, bal: K.bal, fullBal: K.bal, cd: .8, plan: [], dead: k !== 'master' && !!this.save[k], stage: 1, away: 0, chain: 0, blocks: 0 }); }
  get master() { return this.foes[0]; } stage(f) { return f.k === 'master' ? this.save.stage : 1; }
  set(f, st, o) { f.st = st; f.t = 0; f.move = null; f.done = false; Object.assign(f, o); }
  // ---- the keys
  key(k, down) { const i = this.in; if (k === 'atk' && down) i.atk = .26; if (k === 'roll' && down) i.roll = .32; if (k === 'guard') { if (down && !i.guard) { const again = this.real - this.pressT < CALM; this.press = again ? min(this.press + 1, 3) : 0; this.pressT = this.real; this.fresh = [.2, .1, 0, 0][this.press]; i.edge = .2; } i.guard = down; } if (k === 'mx') i.mx = down; }
  near(d = 5.2) { let b = null, m = d; for (const f of this.foes) { if (f.dead) continue; const q = this.gap(f); if (q < m) { m = q; b = f; } } return b; }
  /** How far he is. Seen from behind, `place` knows where everybody really stands; the line m.x belongs only to the man I face. */
  gap(f) { return this.place ? this.place.gap(f) : abs(f.x - this.me.x); }
  /** Something between me and one foe, with me on his own line while it lasts. */
  facing(f, go) { const m = this.me, x = m.x, v = this.place?.x(f), p = m.push; if (v === undefined) return go(); m.x = v; go(); m.x = x; if (m.push !== p) m.push = this.place.push(f, abs(m.push || 0)); }
  step(dt) {
    this.real += dt; if (this.phase !== 'won') this.save.time = (this.save.time || 0) + dt; if (this.stop > 0) { this.stop -= dt; return; } this.time += dt; this.pt += dt; const i = this.in; i.atk -= dt; i.roll -= dt; i.edge -= dt; this.fresh = max(0, (this.fresh || 0) - dt);
    if (this.phase === 'fallen') { this.move(this.me, dt); this.me.t += dt; for (const f of this.foes) this.calm(f, dt); if (this.pt > 2.0) this.again(); return; }
    this.mine(dt); for (const f of this.foes) if (!f.dead) this.facing(f, () => this.his(f, dt)); else f.t += dt; this.apart(dt); if (this.phase === 'won') this.ending(dt);
  }
  /** I get up at the lantern. */
  again() { const m = this.me; this.save.tries++; this.lesson = null; for (const f of this.foes) Object.assign(f, this.foe(f.k)); Object.assign(m, this.body(PLACE.lantern, 1)); m.hp = m.full; m.bal = m.fullBal; m.rolls = ROLL.n; m.blue = 0; m.deep = 0; this.set(m, 'rise'); this.phase = 'play'; this.pt = 0; this.in.atk = this.in.roll = 0; this.say('again'); this.say('save'); }
  move(f, dt) { if (f.push) { f.x += f.push * dt; f.push *= Math.exp(-9 * dt); if (abs(f.push) < .05) f.push = 0; } }
  go(f, dt, foe) { const m = f.move, [a, b] = m.when, u = clamp((f.t - a) / (b - a), 0, 1), d = max(0, u - (f.u || 0)) * m.step; f.u = u; const gap = foe ? (foe.x - f.x) * f.dir : 9; if (gap > 1.54 || gap < 0) f.x += d * f.dir; }
  /** Nobody stands inside another, and the road has two ends. */
  apart(dt) { const m = this.me, roll = m.st === 'roll'; for (const f of this.foes) { if (f.dead || f.gone || f.quick || f.up || f.st === 'bow' || f.st === 'kneel') continue; const v = this.place?.x(f), other = v !== undefined, d = f.x - (other ? v : m.x), D = 1.50; if (abs(d) < D && !roll) { const s = sign(d) || 1, e = min(D - abs(d), 6 * dt); if (!other) m.x -= s * e * .75; f.x += s * e * (other ? 1 : .25); } if (!this.art) f.x = clamp(f.x, f.K.from, f.K.to); } m.x = clamp(m.x, PLACE.left, PLACE.right); }
  // ---- me
  mine(dt) {
    const m = this.me, i = this.in; m.t += dt; m.wait -= dt; m.blue = max(0, (m.blue || 0) - dt); m.deep = max(0, (m.deep || 0) - dt); this.move(m, dt); if (m.rolls < ROLL.n && (m.back += dt) > ROLL.back) { m.rolls++; m.back = 0; } if (m.wait <= 0) m.bal = min(m.fullBal, m.bal + 26 * dt); const n = this.mark && !this.mark.dead && this.gap(this.mark) < 5.2 ? this.mark : this.near(); if (!n && m.hp < m.full && this.foes.every(f => f.dead || this.gap(f) > 5.5)) m.hp = min(m.full, m.hp + 50 * dt);
    const free = m.st === 'idle' || m.st === 'run'; const look = () => { const a = this.mark && !this.mark.dead ? this.mark : n; /* whom the eye has chosen, else the nearest */ if (a) m.dir = sign(a.x - m.x) || 1; };
    const roll = () => { if (i.roll > 0 && m.rolls > 0 && (m.gapT || 0) <= 0) { i.roll = i.atk = 0; if (m.rolls === ROLL.n) m.back = 0; m.rolls--; const d = i.mx || m.dir; if (i.mx) m.dir = sign(i.mx); this.set(m, 'roll', { dir: sign(d), clean: 0, far: 1 }); const L = ROLL.v * ROLL.T * .61; for (const f of this.foes) { const g = (f.x - m.x) * m.dir; if (!f.dead && g > .3 && g < L + 1.25) m.far = clamp((g + 1.3) / L, 1, 1.5); } /* all the way past him, never into him */ this.say('roll', { f: m }); return true; } };
    m.gapT = max(0, (m.gapT || 0) - dt);
    const cut = id => { i.atk = 0; look(); const mv = { ...MINE[id] }; this.set(m, 'cut'); m.last = mv.act; m.id2 = m.id; m.air = 0; m.was = m.side; m.side = mv.side; m.sideT = 0; m.move = mv; m.id = id; m.u = 0; this.say('cut', { f: m, move: mv, id }); };
    const next = () => { if (m.blue > 0) { m.blue = 0; return cut({ L: 'ripL', R: 'ripR' }[m.side] || 'ripU'); } if (m.deep > 0) { m.deep = 0; return cut('deep'); } const s = m.side || 'M', w = i.way; if (m.after > 0) return cut('up'); if (i.run) return cut(i.run > 1 ? 'dive' : 'rush'); if ((w === 'l' || w === 'r') && m.lastWay === w && this.time - m.wayT < .75 && !(m.move?.round || m.wasRound)) { m.wasRound = 1; m.lastWay = ''; return cut(w === 'l' ? 'whirlL' : 'whirlR'); } m.wasRound = 0; m.lastWay = w; m.wayT = this.time; const a = n ? this.gap(n) : 9; /* he lies open: the heaviest one. he has just blocked me: round his blade */
      const k = w || (n && (n.st === 'broken' || n.st === 'stagger' && n.until - n.t > .3) && (s === 'U' || s === 'V') ? 'f' : m.blocked > 0 ? 'x' : 'n'); const [p, q] = WAYS[k][s]; cut(p === m.id || p === m.id2 ? q : p); if (k === 'f' && !w) { m.move.dmg = min(m.move.dmg, 13); m.move.bal = min(m.move.bal, 12); m.move.heavy = 0; } /* the full weight is only for who goes into him */ };
    m.after = max(0, (m.after || 0) - dt); m.blocked = max(0, (m.blocked || 0) - dt); m.sideT = (m.sideT || 0) + dt; if (m.side !== 'M' && (m.st === 'idle' || m.st === 'run') && m.sideT > (n ? .8 : .5)) m.side = 'M'; { /* from where his blade comes now */ const q = this.foes.find(f => !f.dead && f.st === 'blow' && f.t < f.move.hit[1] + .05 && f.t > f.move.hit[0] - .42 && this.gap(f) < 3.8); if (q) m.comes = COMES[q.id] || 'mid'; else if (m.st !== 'parry') m.comes = 'mid'; }
    switch (m.st) {
      case 'idle': case 'run': {
        if (roll()) return; if (i.guard || i.edge > 0) { look(); i.edge = 0; this.set(m, 'guard'); this.say('guard', { f: m, n: this.press }); return; } if (i.atk > 0) { next(); return; }
        const v = i.mx > 0 && m.x >= PLACE.right || i.mx < 0 && m.x <= PLACE.left ? 0 : i.mx * (n && this.gap(n) < 3.4 && i.mx * (n.x - m.x) < 0 ? 2.3 : 3.4); m.v += (v - m.v) * min(1, dt * 14); m.x += m.v * dt; if (i.mx) m.dir = n && this.gap(n) < 3.4 ? sign(n.x - m.x) : sign(i.mx); else look(); const st = abs(m.v) > .35 ? 'run' : 'idle'; if (st !== m.st) { m.st = st; m.t = 0; } return; }
      case 'guard': { m.v = 0; if (roll()) return; if (i.atk > 0 && (m.blue > 0 || this.fresh <= 0 && m.t > .1)) { next(); return; } look(); m.x += i.mx * .9 * dt; const due = this.foes.some(f => !f.dead && f.st === 'blow' && f.move.white && f.t < f.move.hit[1] && f.t > f.move.hit[0] - .45 && this.gap(f) < 3.4); if (!i.guard && m.t > .16 && !(m.t < .55 && due && this.press < 2)) this.set(m, 'idle'); return; }
      case 'parry': if (m.t > .10) { if (roll()) return; if (i.atk > 0) { next(); return; } if (i.edge > 0) { i.edge = 0; look(); this.set(m, 'guard'); this.say('guard', { f: m, n: this.press }); return; } } if (m.t > .24) this.set(m, i.guard ? 'guard' : 'idle'); return;
      case 'cut': {
        const mv = m.move, live = m.t >= mv.hit[0] && m.t <= mv.hit[1]; m.v = 0; this.go(m, dt, n); if (live && !m.done) for (const f of this.foes) if (!f.dead && !f.gone && (this.place || (f.x - m.x) * m.dir > -.3) && this.gap(f) < mv.reach && (!this.onHim || this.onHim(f, mv))) { m.done = true; this.strike(f, mv); if (!mv.round) break; if (m.st !== 'cut') break; }
        if (!live && m.t < mv.hit[0] + 9) { if (roll()) return; if ((i.edge > 0) && m.st === 'cut') { i.edge = 0; look(); this.set(m, 'guard'); this.say('guard', { f: m, n: this.press }); return; } }
        if (m.st !== 'cut') return; if (m.t > mv.hit[1] && !m.done && !m.air) { m.air = 1; if (n && abs(n.x - m.x) < 4) { mv.next += .12; mv.dur += .16; } } /* a cut into the air carries me away */ if (m.t > mv.next && i.atk > 0) { next(); return; } if (m.t > mv.dur || i.go && m.t > mv.next + (m.air ? .05 : .03)) { /* who wants to go on may go: the end of a cut does not hold him */ m.sideT = 0; this.set(m, 'idle'); } return; }
      case 'roll': { const q = m.t / ROLL.T; m.x += m.dir * ROLL.v * m.far * (1 - .78 * q) * dt; if (m.t > ROLL.T) { m.gapT = .12; m.after = .30; m.side = 'R'; m.sideT = 0; this.set(m, 'idle'); look(); m.v = i.mx * 2.4; } return; }
      case 'bounce': if (m.t > .12 && roll()) return; if (m.t > .14 && i.edge > 0) { i.edge = 0; this.set(m, 'guard'); this.say('guard', { f: m, n: this.press }); return; } if (m.t > .30) this.set(m, 'idle'); return;
      case 'hurt': if (m.t > .16 && roll()) return; if (m.t > .30) this.set(m, 'idle'); return;
      case 'broken': if (m.t > .9) { m.bal = m.fullBal * .6; this.set(m, 'idle'); } return;
      case 'rise': if (m.t > .9 || m.t > .5 && (i.mx || i.roll > 0 || i.atk > 0)) this.set(m, 'idle'); return;
    }
  }
  /** My blade reaches somebody. */
  strike(f, mv) {
    const m = this.me, K = f.K; const open = f.st === 'stagger' || f.st === 'broken' || f.st === 'hurt' || f.st === 'spent' || f.st === 'blow' && !f.art && f.t > f.move.hit[1] && !f.plan.length || f.st === 'wake', busy = f.art && !open; f.seenCut = true; if (f.st === 'change' || f.st === 'kneel' || f.st === 'bow') return;
    if (f.st === 'stance') { this.say('clash', { f, by: m, soft: 1 }); m.push = -m.dir * 2.2; this.set(m, 'bounce'); m.bal = max(1, m.bal - 10); m.wait = .9; f.plan = []; this.blow(f, 'answer'); this.stop = .05; return; }
    const sure = this.lesson && f.k === 'master' && this.lesson.i < 1; if (!open && !busy && f.st !== 'blow' && (sure || this.rnd() < (mv.blue || this.flank?.(f) ? 0 : K.guard))) { f.by = mv.act; m.blocked = .9; this.set(f, 'flick', { dir: sign(m.x - f.x) || f.dir }); f.blocks++; f.bal = max(1, f.bal - mv.bal * .35); f.wait = 1; m.push = -m.dir * 2.6; f.push = m.dir * (mv.heavy ? 2.4 : 1.3); if (mv.heavy || this.save.stage > 1 || f.blocks % 2 === 0) this.set(m, 'bounce'); this.stop = .055; this.say('clash', { f, by: m, soft: 1 }); return; }
    const armor = busy || f.st === 'blow' && !open; /* in the middle of a great blow he takes it and goes on */ let d = mv.dmg, b = mv.bal; if (mv.blue && this.save.spear) { d *= 1.35; b *= 1.3; } if (busy) { d *= .9; b *= .6; } else if (armor) { d *= .55; b *= .5; } if (f.st === 'broken') d *= 1.45; if (this.flank?.(f)) { d *= 1.35; b *= 1.3; } /* from the side he has nothing between us */ f.hp -= d; this.hits++; f.by = mv.act; f.row = this.time - (f.rowT ?? -9) < 1.1 ? f.row + 1 : 1; f.rowT = this.time; this.stop = mv.blue ? .14 : mv.heavy ? .115 : .07; this.say('hit', { f, by: m, move: mv, dmg: d, armor });
    if (f.hp <= 0) return this.fall(f); this.tilt(f, b); if (f.st === 'broken' || armor) return; if (f.st !== 'broken') { const left = f.st === 'stagger' || f.st === 'spent' ? f.until - f.t : 0; if (mv.blue) { this.set(f, 'hurt'); f.hard = 1; } else if ((f.st === 'stagger' || f.st === 'spent') && left > .16) { f.jolt = 1; } else if (f.k !== 'master' || !f.chain) { this.set(f, 'hurt'); } else this.set(f, 'hurt'); f.push = m.dir * (mv.blue ? 8 : mv.heavy ? 5.6 : f.st === 'spent' ? 1.2 : 3.0); f.chain++; }
    if (f.k === 'master' && (this.save.stage === 1 && (mv.blue && (f.felt = (f.felt || 0) + 1) >= 3 || f.hp < f.full * f.K.wakes) )) this.change(f, 2); else if (f.k === 'master' && this.save.stage === 2 && f.hp < f.full * f.K.serious) this.change(f, 3); /* whoever wounds him is taken in earnest */
  }
  tilt(f, b) { f.bal -= b; f.wait = 1.3; if (f.bal <= 0 && f.st !== 'broken') { f.plan = []; this.say('broken', { f }); this.stop = max(this.stop, .12); if (f.k === 'master' && this.save.stage < 3) { f.bal = f.fullBal; if (this.save.stage === 2) { this.change(f, 3); return; } } f.bal = f.fullBal; this.set(f, 'broken'); f.push = this.me.dir * 2; } }
  /** He takes me more seriously, and will not forget it. */
  change(f, to) { this.save.stage = to; this.lesson = null; f.plan = []; f.chain = 0; f.bal = f.fullBal; this.set(f, 'change', { to }); if (to === 3) f.push = this.me.dir * 4.2; this.say('change', { f, to }); this.say('save'); }
  fall(f) { f.hp = 0; f.plan = []; this.say('fall', { f }); this.stop = .2; if (f.k === 'master') { this.set(f, 'kneel'); this.phase = 'won'; this.pt = 0; this.save.won++; this.say('save'); } else { this.set(f, 'dead', { dead: true }); f.push = this.me.dir * 1.6; this.save[f.k] = 1; this.say('gift', { f, k: f.k }); this.say('save'); } }
  ending(dt) { const f = this.master, m = this.me; m.peace = clamp((m.peace || 0) + (f.t > .7 || f.st === 'bow' ? dt / .9 : 0), 0, 1); m.nod = f.st === 'bow' ? clamp((f.t - 1.3) / .6, 0, 1) * (1 - clamp((f.t - 2.9) / .6, 0, 1)) : 0; if (f.st === 'kneel' && f.t > 2.6) { this.set(f, 'bow'); this.say('bow', { f }); } else if (f.st === 'bow' && f.t > 3.4 && !this.ended) { this.ended = true; this.say('end'); } }
  /** After the end he is there again when I ask for him. */
  rematch() { const f = this.master; Object.assign(f, this.foe('master')); this.phase = 'play'; this.pt = 0; this.ended = false; this.me.peace = this.me.nod = 0; this.again(); }
  // ---- them
  blow(f, id) { let mv = BLOWS[id]; const K = f.K, a = this.art ? abs(this.me.x - f.x) - 1.9 : 0; if (a > .5 && K.rush) { const h = mv.hit[0], far = min(a, K.rush) + .3; mv = { ...mv, step: max(mv.step, far), when: [h - .12 - far * .045, h - .01], rush: far > 1.2 }; } this.set(f, 'blow', { dir: sign(this.me.x - f.x) || f.dir }); f.move = mv; f.id = id; f.u = 0; f.warned = false; this.say('wind', { f, move: mv, id }); }
  /** One cut out of a great blow; where it goes and whom it meets is the business of arts.js. */
  strikeWith(f, mv) { this.set(f, 'blow', { warned: false, missed: false }); f.move = mv; f.id = mv.id; f.u = 0; this.say('wind', { f, move: mv, id: mv.id }); }
  calm(f, dt) { if (f.dead) { f.t += dt; return; } f.t += dt; this.move(f, dt); if (f.st === 'blow' && f.t > f.move.dur || f.st !== 'blow' && f.st !== 'idle' && f.t > 1) this.set(f, 'idle'); }
  his(f, dt) {
    const m = this.me, K = f.K, g = this.stage(f), d = m.x - f.x, a = abs(d), on = a < (this.art && f.awake ? K.sees : 4.6) && (this.place ? this.place.home(f) : m.x > K.from - 1.2 && m.x < K.to + 1.2) && this.phase === 'play'; f.t += dt; f.wait -= dt; this.move(f, dt); if (f.wait <= 0) f.bal = min(f.fullBal, f.bal + K.mend * dt);
    if (on) { f.away = 0; f.awake = true; } else if ((f.away += dt) > 2.5 && f.hp < f.full && this.phase === 'play') { f.hp = min(f.full, f.hp + 200 * dt); }
    switch (f.st) {
      case 'idle': case 'walk': {
        f.chain = 0; let v = 0; if (on) { f.dir = sign(d) || f.dir; f.cd -= dt; const gap = K.gap; if (a > gap + .35) v = f.dir * K.walk * (g > 1 ? 1.5 : 1) * (a > 3.2 ? 1.5 : 1); else if (a < gap - .75 && g < 2 && f.cd > .2) v = -f.dir * K.walk * .7; if (this.lesson && f.k === 'master' && !this.lesson.i && !f.blocks && f.hp === f.full && (this.lesson.t += dt) < 9) { v = 0; f.cd = .5; } /* the first time he lets me come and waits for my first cut */ if (f.cd <= 0 && a < (this.art && K.far || gap + .55)) { this.choose(f, g); return; } } else if (this.art) { f.dir = sign(d) || f.dir; f.cd = .55; if (f.homing) return; } else { const h = K.home - f.x; if (abs(h) > .12) { f.dir = sign(h); v = f.dir * K.walk * 1.3; } else if (this.phase === 'play') f.dir = sign(d) || f.dir; f.cd = .55; }
        if (!this.art && (v > 0 && f.x >= K.to || v < 0 && f.x <= K.from)) v = 0; /* at the end of his ground he stands, he does not walk on the spot */ f.v += (v - f.v) * min(1, dt * 7); f.x += f.v * dt; const st = abs(f.v) > .2 ? 'walk' : 'idle'; if (st !== f.st) { f.st = st; f.t = 0; } return; }
      case 'blow': { f.v = 0; const mv = f.move, [h0, h1] = mv.hit; if (f.art) { if (!f.warned && !mv.fly && f.t > h0 - (mv.red ? .48 : .45)) { f.warned = true; this.say('sign', { f, red: !!mv.red, left: h0 - f.t }); } return; } if (f.t < h0 - .18) { f.dir = sign(d) || f.dir; } this.go(f, dt, m); if (!f.warned && f.t > h0 - (mv.red ? .48 : .45)) { f.warned = true; this.say('sign', { f, red: !!mv.red, left: h0 - f.t }); }
        if (f.t >= h0 && f.t <= h1 && !f.done && d * f.dir > -.35 && a < mv.reach && (!this.meets || this.meets(f, mv))) this.land(f, mv); if (f.st !== 'blow') return; if (f.t > h1 && !f.done && !f.missed) { f.missed = true; this.say('miss', { f }); }
        if (f.plan.length && f.t > mv.hit[1] + .02 && a < 4) { const nx = f.plan[0]; if (f.t > h1 + .04) { f.plan.shift(); f.missed = false; if (nx === 'stance') this.set(f, 'stance'); else { this.blow(f, nx); } return; } } if (f.t > mv.dur - .1 + (f.done ? 0 : .12)) { f.missed = false; this.rest(f, g); } return; }
      case 'art': case 'slip': case 'spent': f.v = 0; return;
      case 'stance': f.v = 0; f.dir = sign(d) || f.dir; if (f.t > 1.25) { this.rnd() < .5 && a < 3 ? this.blow(f, 'rise') : this.rest(f, g); } return;
      case 'flick': if (f.t > .30) { if (f.blocks >= (g > 1 ? 2 : 3) && a < 2.7 || g > 2 && this.rnd() < .4) { f.blocks = 0; if (this.art && f.k === 'master' && this.rnd() < .45) this.art(f, 'slip'); else this.choose(f, g); } else { this.set(f, 'idle'); f.cd = min(f.cd, .25); } } return;
      case 'hurt': if (this.art && f.k === 'master' && f.row > (f.bears ?? 3) && f.t > .13) { f.row = f.chain = 0; f.hard = 0; f.bears = 2 + (this.rnd() * 3 | 0); f.plan = []; if (this.rnd() < .75) this.art(f, 'slip'); else this.blow(f, 'answer'); return; } if (f.t > (f.hard ? .44 : .26)) { f.hard = 0; if (f.chain > 2) { f.chain = 0; f.plan = []; if (f.k === 'master') { if (this.art && this.rnd() < .7) this.art(f, 'slip'); else this.choose(f, g); return; } } this.set(f, 'idle'); f.cd = .18 + .2 * this.rnd(); } return;
      case 'stagger': if (f.t > f.until) { this.set(f, 'idle'); f.cd = .22 + .25 * this.rnd(); } return;
      case 'broken': if (f.t > 1.15) { this.set(f, 'idle'); f.cd = .35; } return;
      case 'change': if (f.t > (f.to === 2 ? .95 : 1.25)) { this.set(f, 'idle'); f.cd = .1; } return;
    }
  }
  rest(f, g) { const was = f.art; this.set(f, 'idle'); if (this.art && !was && f.K.slips && this.phase === 'play' && this.rnd() < f.K.slips[g - 1] && this.gap(f) < 3) { this.art(f, 'slip'); return; } const w = f.K.wait[g] || f.K.wait[1]; f.cd = w[0] + (w[1] - w[0]) * this.rnd(); }
  choose(f, g) {
    const L = this.lesson; if (L && f.k === 'master') { const order = ['over', 'over', 'sweep', '*march', 'sweep', '*pass']; if (L.i < order.length) { const id = order[L.i++]; if (id[0] !== '*') this.blow(f, id); else this.art ? this.art(f, id.slice(1)) : this.blow(f, 'late'); return; } this.lesson = null; }
    const list = f.K.plans[g] || f.K.plans[1]; let s = 0; const ws = list.map(([p, w]) => { const q = p[0] === '*' && !this.art ? 0 : p === f.lastPlan ? w * .15 : w; s += q; return q; }); let r = this.rnd() * s, k = 0; while ((r -= ws[k]) > 0 && k < list.length - 1) k++; f.lastPlan = list[k][0]; const p = list[k][0].split(' '); if (p[0][0] === '*') { this.art(f, p[0].slice(1)); return; } if (p[0] === 'stance') { this.set(f, 'stance'); this.say('stance', { f }); return; } f.plan = p.slice(1); this.blow(f, p[0]);
  }
  /** His blade reaches me. */
  land(f, mv) {
    const m = this.me, face = this.place?.x(f) !== undefined ? this.place.face(f) : sign(f.x - m.x) === m.dir, K = f.K; if (this.phase !== 'play') return; if (m.st === 'rise' && m.t < .6) return; if (m.st === 'hurt' && (f.art || mv.far)) return; /* one great blow does not hold me fast for the next */
    if (m.st === 'roll' && m.t < ROLL.safe) { f.done = true; if (!m.clean) { m.clean = 1; const near = m.t < ROLL.near + .03; if (near && this.save.knight) m.deep = 1.0; this.say('dodge', { f, near }); if (mv.red) this.seen.roll = (this.seen.roll || 0) + 1; } return; }
    f.done = true; const guard = m.st === 'guard' || m.st === 'parry';
    if (mv.white && guard && face) {
      if (this.fresh > 0 && this.press < 2) { this.parries++; this.fresh = 0; this.press = 0; this.pressT = -9; const last = mv.last ?? !(f.art || f.plan.length); m.blue = 1.0; m.comes = COMES[f.id] || 'mid'; m.side = AFTER[m.comes]; m.sideT = 0; this.set(m, 'parry'); m.bal = min(m.fullBal, m.bal + 18); m.push = f.dir * 1.2; this.stop = .1; this.seen.guard = (this.seen.guard || 0) + 1; this.say('parry', { f, last, far: mv.far }); if (mv.far) { f.push = 0; return; } this.tilt(f, mv.bal * .95); if (f.st === 'broken' || f.st === 'change') return; if (last) { this.set(f, 'stagger', { until: K.open + .12 }); f.push = -f.dir * 4.2; f.chain = 0; } else if (!f.art) f.push = -f.dir * 1.1; return; }
      if (this.press < 3) { m.bal -= mv.bal * 1.05; m.wait = 1; m.push = f.dir * 3.4; this.stop = .055; if (m.bal <= 0) { m.bal = 0; this.set(m, 'broken'); m.push = f.dir * 3.4; this.say('mebroken', { f }); } else { this.say('clash', { f, by: f, far: mv.far }); } return; }
    }
    m.hp -= mv.dmg * K.dmg; m.blue = 0; m.deep = 0; this.stop = .09; m.push = f.dir * (mv.red ? 6 : 4); m.bal = max(1, m.bal - 10); m.wait = .8; this.say('hurt', { f, red: !!mv.red, move: mv }); if (m.hp <= 0) { m.hp = 0; this.set(m, 'down'); this.phase = 'fallen'; this.pt = 0; this.stop = .16; this.say('down', { f }); } else this.set(m, 'hurt');
  }
}
