// The five-minute trial (?cut): somebody who cannot cut a branch cuts a hammer, then a falling tower. Built on the trial ?master, which knows nothing about it.
// Its pictures and effects are in cleave.js.
import { KIND, MOVES, IMPACT, POSE, P, mix, clamp, lerp, runPose } from './sim.js';
import { Disciple, pupil } from './disciple.js';

const row = (tell, steps, rest) => ({ tell, steps: steps.split(' '), rest, on: 1, near: -10, far: 1500 });
/** The road. x: where each fight begins. */
const ROAD = [
  { zone: 0, x: 760, s: 'B', squads: [['blade']] },
  { zone: 9, x: 1900, s: 'H', squads: [['smith']], strong: 1, tough: 1.1, ease: .8 },
  { zone: 9, x: 2900, s: 'a', squads: [['apprentice', 'apprentice'], ['journeyman', 'apprentice'], ['journeyman', 'apprentice', 'journeyman'], ['journeyman', 'apprentice', 'apprentice', 'journeyman']], tough: .7, ease: .7 },
  { zone: 2, x: 4000, s: 'D', squads: [['duke']], strong: 1, tough: .9, ease: .8 },
];
/** The tower: where its foot is from the middle of the last fight, how tall and wide it is, and how long it takes to come down. */
export const TOWER = { at: 680, H: 1180, W: 210, T: 2.7, FROM: 2.1, REACH: 20 }, TREES = [330, 5150];
const ROCKS = [1.15, 1.8, 2.45], MORE = [3.05, 3.55];
/** The upward cut that opens the tower. */
MOVES.wT = { dur: 2.1, hit: [.17, .27], reach: 10, dmg: 0, bal: 0, step: 0, next: 1.7, heavy: 1, thru: 1, k: [[.13, P({ cr: 44, ln: .52, hx: -22, hy: -58, sa: -158, fa: 40, fb: -52 }), .6], [.25, P({ cr: 0, ln: -.2, hx: 26, hy: 62, sa: 98, fa: 44, fb: -44, up: 12, ya: 6 }), 2], [.6, P({ cr: 3, ln: -.24, hx: 12, hy: 66, sa: 124, fa: 42, fb: -42 }), .6], [1.7, P({ cr: 8, ln: -.06, hx: 24, hy: -20, sa: 62, fa: 32, fb: -36 }), 1]] };
IMPACT.wT = { stop: .2, ang: -1.4, pop: 'hurtUp', push: 0 };
const weak = f => f.kind === 'apprentice' || f.kind === 'journeyman', blue = a => /^w/.test(a.name || '');

export class Cut extends Disciple {
  constructor(seed = 1) {
    super(seed); this.cutting = true; this.plan = ROAD.map(w => ({ tough: 1, ease: 1, ...w, squads: w.squads.map(q => [...q]), lead: [], front: false, ease0: w.ease || 1, boss: !!w.strong, king: false, first: w.s }));
    this.trees = TREES.map((x, i) => ({ x, i, cut: 0 })); this.big = null; this.rocks = []; this.shoved = 0; this.mount = 0; this.fell = 0;
  }
  get cap() { return 3; }
  /** part: the soul is mine from the second half of the first real fight on. */
  keep(w) { return { ...super.keep(w), part: this.part, met: this.part > 0 }; }
  static from(s) {
    const g = new Cut(s.seed); g.phase = 'play'; g.sword.free = false; g.t = s.t; g.wave = s.wave; g.part = s.part; g.kills = s.kills; g.lineage = s.lineage.map(l => ({ ...l })); g.mount = 1; g.trees[0].cut = 9; const W = g.plan[s.wave + 1]; if (W) W.ease = W.ease0 * Math.max(.5, 1 - .1 * (s.lost || 0));
    const h = g.host = g.make('hero' + g.step, W ? W.x - 430 : g.plan[s.wave].x, true); h.dir = 1; g.shade2(0, true); return g;
  }
  /** What is said and shown when a fight begins again after a fall. */
  spawn(w, squad, late) { super.spawn(w, squad, late); for (const f of this.foes) if (f.strong && f.state !== 'dead') { f.pcd = this.part ? .5 : .2; if (f.kind === 'duke') f.x = w.x + 250; } }

  // ---- the road between the fights
  waves() {
    const h = this.host, first = this.trees[0], last = this.trees[1];
    if (this.wave < 0) { h.x = clamp(h.x, -120, first.x - 92); if (h.x > first.x - 96 && !first.told) { first.told = 1; this.say('barred', { i: 0 }); } return; }
    const was = this.fight; super.waves(); if (was && !this.fight) { this.scene = null; this.big = this.big?.k === 'tower' ? this.big : null; }
    if (!this.fight && !last.cut) { h.x = Math.min(h.x, last.x - 92); if (h.x > last.x - 96 && !last.told) { last.told = 1; this.say('barred', { i: 1 }); } }
    if (this.fight && this.wave === 3) { const w = this.plan[3]; h.x = clamp(h.x, w.x - 560, w.x + TOWER.at - 340); }
  }
  /** My cut meets a tree: at first the blade stays in the branch, at the end it goes through. */
  chop() {
    const h = this.host, m = h.state === 'move' && h.move; if (!m || h.mt < m.hit[0] || h.mt > m.hit[1] + .04 || h.dir < 0) return;
    for (const t of this.trees) { if (t.cut || t.stuck || Math.abs(t.x - h.x) > 190) continue; if (t.i) { t.cut = .001; this.hold(.16); this.say('fell', { x: t.x, mine: 1 }); this.done = 1.9; } else { t.stuck = 1; this.dawn(t); } }
  }
  dawn(t) {
    const h = this.host; h.x = t.x - 104; h.vx = 0; h.move = null; this.set(h, 'idle'); this.hold(.1); this.wave = 0; this.fight = true; const f = this.make('blade', t.x + 1000, false); f.dir = -1; f.above = 1; this.foes.push(f); this.scene = { k: 'dawn', p: 'stuck', t: 0, f, tree: t }; this.quiet(); this.say('stuck', { x: t.x, f: h });
  }

  // ---- things that come down
  update(real, inp) {
    const dt = super.update(real, inp); if (!dt) return dt; if (this.phase === 'play' && !this.scene) this.chop();
    for (const t of this.trees) if (t.cut) t.cut += dt; if (this.mount && this.mount < 1) this.mount = Math.min(1, this.mount + dt / 3.4); if (this.big) this.stepBig(dt); this.stepRocks(dt);
    if (this.done && this.phase === 'play' && (this.done -= dt) <= 0) { this.done = 0; this.end = this.host.x - 40; this.win(); } return dt;
  }
  /** How far the tower has turned, in degrees. */
  lean() { const b = this.big; return b?.k === 'tower' ? b.a : 0; }
  get foot() { return this.plan[3].x + TOWER.at; }
  /** Can the blade reach the falling tower already? */
  get ready() { const b = this.big; return !!b && b.k === 'tower' && !b.cut && !b.down && b.a > TOWER.REACH; }
  stepBig(dt) {
    const b = this.big, h = this.host; b.t += dt; if (b.cut) { b.ct += dt; if (!b.fell && b.ct > .95) { b.fell = 1; this.say('ruin', { x: h.x - 330, x2: this.foot - 130, n: b.n }); } if (b.ct > 1.75 && !b.end) { b.end = 1; const f = b.f; f.off = false; this.say('through', { f, dir: 1 }); f.hp = 0; this.die(f, 1, 0); } return; }
    if (b.down) { b.a = lerp(b.a, 89, 1 - Math.exp(-11 * dt)); return; } const D = Math.max(60, this.foot - 80 - h.x), end = Math.atan2(D, 118) * 180 / Math.PI, q = clamp((b.t - TOWER.FROM) / TOWER.T, 0, 1); b.a = b.t < TOWER.FROM ? Math.max(0, Math.sin(b.t * 31)) * .35 : 1.2 + (end - 1.2) * Math.pow(q, 2.1);
    if (b.t > TOWER.FROM && !b.creak) { b.creak = 1; this.say('creak', { x: this.foot }); }
    const plan = [...ROCKS, ...(b.none ? MORE : [])]; if (b.i < plan.length && b.t > plan[b.i] - .85) { b.i++; this.rocks.push({ x: h.x, y: -900, t: .85, T: .85, s: b.i, hit: new Set(), a: this.rnd() * 6 }); } if (b.i === ROCKS.length && !b.none && b.t > ROCKS[2] + .1 && !this.soul) b.none = 1;
    if (q >= 1) { b.down = 1; if (this.phase === 'play' && h.state !== 'dead') { h.inv = 0; this.say('crushed', { x: h.x }); if (this.scene) this.scene = null; this.fall({ dir: -1 }); } }
  }
  /** Stones shaken off the tower, one after another: every one can be stopped like a blow. */
  stepRocks(dt) {
    const h = this.host; for (const r of this.rocks) { r.t -= dt; r.a += dt * 3; if (r.t > .3) r.x = lerp(r.x, h.x, 1 - Math.exp(-9 * dt)); r.y = lerp(-138, -900, clamp(r.t / r.T, 0, 1) ** .8); if (r.t < .45 && !r.warned) { r.warned = 1; this.say('glint', { r }); } if (r.t > 0) continue; r.gone = 1; if (this.phase !== 'play' || this.big?.cut) { this.say('crumble', { x: r.x, y: -40 }); continue; }
      if (h.state === 'move' && !blue(h) && h.mt < h.move.hit[1] + .12) { this.hold(.05); this.say('crumble', { x: r.x, y: -140, cut: 1 }); continue; } if (Math.abs(r.x - h.x) > 80) { this.say('crumble', { x: r.x, y: -20 }); continue; }
      const n = this.parries, a = { x: h.x + h.dir * 60, dir: -h.dir, kind: 'duke', name: 'reap', hit: r.hit, vx: 0, bal: 0, balMax: 1e9, ease: .7, stone: 1 }; this.hitHost(a, h, { ...MOVES.reap, dmg: 15, bal: 16, heavy: 0, skill: null }); this.say('crumble', { x: r.x, y: -150, cut: this.parries > n, hurt: this.parries === n && !(h.inv > 0 && h.state === 'roll') });
    } this.rocks = this.rocks.filter(r => !r.gone);
  }
  /** Stones come one after another: the moment after one must not swallow the next. */
  moment(s) { super.moment(this.big ? Math.min(s, .2) : s); }
  /** He goes behind the tower and cuts its foot. */
  topple(f) { if (f.top) return; f.top = 1; this.shots = []; this.echoes = []; this.set(f, 'bury'); f.queue = []; f.chain = 0; f.bal = 0; f.off = true; f.x0 = f.x; f.flinch = 0; this.say('leave', { f, x: f.x }); if (this.host.state === 'broken') this.set(this.host, 'idle'); this.host.bal = 0; }
  stepBury(f, dt) {
    f.t += dt; const X = this.foot + 120; if (f.t < .7) { const q = f.t / .7; f.x = lerp(f.x0, X, q * q * (3 - 2 * q)); f.dir = f.t < .35 ? 1 : -1; this.blend(f, { ...POSE.lift, cr: 26, up: 250 * 4 * q * (1 - q) }, dt, 30); return; } f.x = X; f.dir = -1; f.pose.up = lerp(f.pose.up, 0, 1 - Math.exp(-20 * dt)); if (!f.line) { f.line = 1; this.say('bury', { f }); }
    if (f.t < 1.75) { this.blend(f, { ...MOVES.g1.k[0][1], up: 0 }, dt, 9); return; } if (!f.cutIt) { f.cutIt = 1; this.hold(.08); this.big = { k: 'tower', t: 0, a: 0, i: 0, f, ct: 0, cut: 0 }; this.say('swing', { f, heavy: 1 }); this.say('topple', { x: this.foot }); }
    this.blend(f, f.t < 2.3 ? MOVES.g1.k[1][1] : this.big?.cut ? { ...this.idle(f), hd: -.3 } : this.idle(f), dt, f.t < 2.3 ? 26 : 5);
  }
  /** The tower is above me and the sword is blue: one cut from the ground to its top. */
  cleave() {
    const h = this.host, b = this.big; if (h.state === 'roll') h.pose.rot = 0; this.buf.atk = 0; this.slide = null; b.n = this.soul; this.soul = 0; h.dir = 1; h.vx = 0; this.start(h, 'wT'); h.combo = 0; h.inv = 9; h.ki = 3; b.meet = b.a; this.say('release', { n: 3, x: h.x, dir: 1, f: h, up: 1 }); b.going = 1;
  }
  /** The blade goes up: the tower is where it has to be, and it is open. */
  split() {
    const h = this.host, b = this.big, D = Math.max(60, this.foot - 80 - h.x); b.going = 0; b.a = Math.max(b.a, Math.min(76, Math.atan2(D, 250) * 180 / Math.PI)); b.cut = 1; b.ct = 0; b.x = h.x; this.rocks = []; this.hold(.5); this.slow = 1.5; this.slowK = .42; if (b.n < 3) h.hp = Math.max(1, h.hp - h.max * (3 - b.n) * .1); this.say('cleft', { x: h.x, n: b.n });
  }

  // ---- fights
  stepHost(dt, inp) {
    const h = this.host, b = this.big; if (b?.going) { h.t += dt; h.inv = 9; this.stepMove(h, dt); if (h.mt > .24) this.split(); return; } if (b?.cut && b.ct < 1.7) { h.inv = 1; if (h.state === 'move') this.stepMove(h, dt); else super.stepHost(dt, { ...inp, atk: 0, roll: 0 }); return; }
    const free = h.state === 'idle' || h.state === 'guard' || h.state === 'move' && h.mt > Math.min(h.move.next, h.move.hit[1] + .03) || h.state === 'parry' && h.t > .05 || h.state === 'roll' && h.t > .2;
    if (this.ready && this.soul && (inp.atk || this.buf.atk > 0) && free) { this.cleave(); return; }
    if (b?.k === 'tower' && !b.cut && this.soul) { /* what the sword has taken in waits for the tower */ const n = this.soul; this.soul = 0; super.stepHost(dt, inp); this.soul = Math.min(3, this.soul + n); this.soulT = 5; return; }
    if (this.soul && this.wave > 0 && this.fight) this.soulT = Math.max(this.soulT, 1); super.stepHost(dt, inp);
  }
  scheme(f, D) {
    const go = p => { f.rip = 0; this.set(f, 'tell'); f.pat = f.was = p; f.queue = []; f.chain = 0; f.row = 0; this.say('tell', { f }); return true; };
    if (f.kind === 'smith') return go(this.part ? row('high', this.rnd() < .5 ? 'h1~' : 'h1', .8) : row('high', 'h1 h1 h1', .25));
    if (f.kind === 'duke') { const R = ['g1 g1~', 'g1 g2~', 'g1~ g2'], i = f.next = ((f.next ?? -1) + 1) % 3; return go(row('back', R[i], 1)); } return super.scheme(f, D);
  }
  stepFoe(f, dt) {
    if (f.state === 'bury') { this.stepBury(f, dt); return; } if (f.state === 'bring') { this.stepBring(f, dt); return; }
    if (f.kind === 'smith' && f.split && f.state === 'broken') { f.t = Math.min(f.t, .5); super.stepFoe(f, dt); return; }
    if (f.sev && this.active(f) && (f.state === 'idle' || f.state === 'guard' || f.state === 'move')) { /* nothing left in his hands: he backs away */ const d = this.host.x - f.x, D = Math.abs(d); if (f.state !== 'idle') this.set(f, 'idle'); f.t += dt; f.dir = Math.sign(d) || 1; f.fear = 1; f.x += f.vx * dt; f.vx *= Math.exp(-7 * dt); const v = D < 300 ? -.42 : 0; f.x += f.dir * v * KIND[f.kind].run * dt; f.ph += Math.abs(v) * KIND[f.kind].run * dt / 31 * -1; this.walk(f, v, false, dt); return; }
    super.stepFoe(f, dt); if (f.kind === 'duke' && !f.top && this.active(f)) { f.age2 = (f.age2 || 0) + dt; if ((f.hp < f.max * .5 || f.age2 > 45) && (f.state === 'idle' || f.state === 'tired' || f.state === 'guard')) this.topple(f); }
  }
  roam(f, dt, was) { if (f.kind !== 'smith' && f.kind !== 'duke') super.roam(f, dt, was); }
  furious() { return false; }
  crack(f) { if (f.kind === 'duke' && !f.top) { this.topple(f); this.hold(.15); return; } if (f.kind === 'smith' && !f.split) { f.bal = 0; return; } super.crack(f); }
  /** His blow has been stopped: now he leaps, and the whole hammer comes down from above. */
  gain(a, under) { super.gain(a, under); if (a.kind === 'smith' && this.active(a) && !a.split) { a.queue = []; a.chain = 0; this.set(a, 'bring'); a.x0 = a.x; a.hit = new Set(); } }
  stepBring(f, dt) {
    const h = this.host, U = .38, L = 1.2; f.t += dt; f.balWait = 2; if (f.t < U) { f.dir = Math.sign(h.x - f.x) || 1; this.blend(f, { ...MOVES.h2.k[0][1], cr: 34 }, dt, 14); f.x0 = f.x; return; } if (!f.up1) { f.up1 = 1; f.side = -Math.sign(h.x - f.x) || 1; this.say('leap', { x: f.x, f }); this.say('loom', { f }); }
    const q = clamp((f.t - U) / (L - U), 0, 1); if (q < 1) { f.x = lerp(f.x0, h.x + f.side * 104, 1 - (1 - q) * (1 - q)); f.dir = Math.sign(h.x - f.x) || 1; const up = 128 * Math.sin(Math.PI * Math.pow(q, .8)); this.blend(f, { ...MOVES.h2.k[0][1], up }, dt, 26); f.pose.up = up; if (q > .62) { const m = MOVES.h2, u = (q - .62) / .38; f.pose = { ...mix(m.k[0][1], m.k[1][1], u * u), up }; } return; }
    if (!f.down) { f.down = 1; f.pose = { ...MOVES.h2.k[1][1], up: 0 }; this.say('forge', { x: f.x + f.dir * 90, f }); if (Math.abs(h.x - f.x) < 210) { const a = { ...f, name: 'h2', move: null, hit: new Set(), ease: .95, big: 0, lives: 0 }; if (!(h.state === 'roll' && h.inv > 0)) { this.set(h, h.state === 'dead' ? 'dead' : 'idle'); h.guardT = 9; this.soul = 0; } this.hitHost(a, h, { ...MOVES.h2, dmg: 34 }); } }
    this.blend(f, MOVES.h2.k[1][1], dt, 10); if (f.t > L + .5) { f.up1 = f.down = 0; this.set(f, 'idle'); f.phase ||= 1; this.tire(f, .8); f.pcd = .4; }
  }
  /** The hammer that threw me about is in two. */
  sunder(a, f) {
    a.hit.add(f); this.contact(a); f.split = 1; f.up1 = f.down = 0; const up = f.pose.up; this.set(f, 'broken'); f.pose.up = up; f.pat = null; f.queue = []; f.chain = 0; f.hp = 1; f.lives = 1; f.bal = f.balMax; f.vx = a.dir * 620; this.bend(f, 'hurtUp', .8); f.pose.up = Math.min(up, 60); this.hold(.34); this.slow = .7; this.slowK = .3; this.host.inv = 1; this.say('sunder', { f, x: f.x, dir: a.dir });
  }
  sever(a, f) { a.hit?.add(f); f.sev = 1; f.hp = Math.min(f.hp, 1); f.queue = []; f.chain = 0; this.set(f, 'hurt'); f.t = -.25; f.cd = 9; this.bend(f, 'hurtUp', .8); f.vx = a.dir * 260; f.flash = .05; this.hold(.12); this.say('sever', { f, x: f.x, dir: a.dir }); }
  hitFoe(a, f, m) {
    if (a.host && a.name !== 'kill' && !f.off) {
      if (f.kind === 'smith' && !f.split) { if (this.part && blue(a)) { this.sunder(a, f); return; } if (a.hit.has(f) && a.rang === a.move) return; a.hit.add(f); a.rang = a.move; this.contact(a); a.vx = -a.dir * (this.part ? 170 : 320); f.flinch = .1; this.hold(.07); this.say('clang', { x: f.x + f.dir * 46, f, dir: a.dir }); return; }
      if (weak(f) && !f.sev) { this.sever(a, f); return; }
    } super.hitFoe(a, f, m);
  }
  hitHost(a, h, m) {
    if (a.kind === 'smith' && !this.part && !a.hit.has(h) && h.state !== 'dead') { /* nothing I do holds that hammer */
      a.hit.add(h); const n = ++this.shoved, up = h.state === 'guard' || h.state === 'parry' || h.guardT < .16, last = n > 2; this.contact(a); h.dir = Math.sign(a.x - h.x) || 1; this.hold(last ? .2 : .13); h.hp = Math.max(h.max * .16, h.hp - h.max * (last ? .3 : .24)); h.flash = .06; h.pose.rot = 0; this.set(h, last ? 'broken' : 'hurt'); this.bend(h, up ? 'hurtUp' : 'hurt'); this.buf.atk = 0; this.slide = last ? null : { v: a.dir * 2300, t: .3 }; h.vx = 0; h.inv = .3; this.press = 0; this.say('shove', { x: h.x, dir: a.dir, n, up });
      if (last) { a.queue = []; a.chain = 0; this.set(a, 'idle'); h.vx = a.dir * 1700; this.scene = { k: 'accept', t: 0, mid: 1, f: a }; this.quiet(); } return;
    }
    if (weak(a) && !a.sev && h.state === 'move' && h.mt < h.move.hit[1] + .12 && Math.sign(a.x - h.x) === h.dir && !a.hit.has(h)) { /* my cut and his hammer meet, and it is not my blade that gives way */ a.hit.add(h); this.sever({ dir: h.dir, hit: h.hit }, a); return; }
    super.hitHost(a, h, m);
  }

  // ---- scenes
  stepScene(dt, inp) {
    const c = this.scene, h = this.host; if (c.k === 'dawn') { this.stepDawn(dt, inp, c, h); return; } super.stepScene(dt, inp); if (!c.mid) return;
    const f = c.f; f.t += dt; this.blend(f, c.p === 'out' || c.p === 'in' ? this.idle(f) : { ...MOVES.h2.k[0][1], cr: 6 + Math.sin(this.t * 2) * 1.5 }, dt, 4); if (!c.p || c.p === 'wait') { this.blend(h, POSE.broken, dt, 40); } if (!this.scene) { f.pcd = .5; f.cd = .5; f.x = clamp(f.x, h.x - 520, h.x + 520); h.dir = Math.sign(f.x - h.x) || 1; }
  }
  stepDawn(dt, inp, c, h) {
    const f = c.f, t = c.tree, go = p => { c.p = p; c.t = 0; }, once = (k, fn) => { if (!c[k]) { c[k] = 1; fn(); } }; c.t += dt * (c.fast ? 2.4 : 1); f.t += dt;
    if (c.p === 'stuck') { // he comes while I am still pulling at the sword
      const w = Math.sin(this.t * 21) * Math.max(0, Math.sin(this.t * 4.2)); h.dir = 1; this.blend(h, { ...POSE.idle, cr: 24, ln: -.1 + w * .05, hx: 47 + w * 2, hy: 6, sa: 6, th: 1, fa: 42, fb: -30 }, dt, 18); const to = t.x + 330, v = f.x > to + 4 ? 330 : 0; if (v) { f.x = Math.max(to, f.x - v * dt); f.ph += v * dt / 31; this.blend(f, runPose(f.ph, 'knight'), dt, 12); } else this.blend(f, this.idle(f), dt, 8);
      if (f.x <= to + 4) { c.w = (c.w || 0) + dt; once('l1', () => this.say('line', { n: 'branch' })); if (c.w > 1.9) { go('draw'); this.say('drawn', { f }); } } return;
    }
    if (c.p === 'draw') { // one cut. Whoever rolls goes under it; whoever does not is thrown down by the wind of it
      this.blend(f, { ...MOVES.g1.k[0][1], cr: 30 }, dt, 9); if (c.roll === undefined) { this.blend(h, { ...POSE.idle, cr: 26, ln: -.16, hx: 45, hy: 4, sa: 5 }, dt, 14); if (inp.roll && c.t > .15) { c.roll = c.t; h.pose.rot = 0; this.rolls = 2; this.rollGap = 0; this.buf.roll = .3; h.dir = -1; this.set(h, 'idle'); super.stepHost(dt, { mx: -1, roll: 1, atk: 0, guard: 0, hold: 0 }); } } else super.stepHost(dt, { mx: 0, roll: 0, atk: 0, guard: 0, hold: 0 });
      if (c.roll !== undefined ? c.t > Math.max(.5, c.roll + .13) : c.t > 1.7) { go('cut'); f.pose = { ...f.pose, ...MOVES.g1.k[1][1] }; t.cut = .001; t.his = 1; this.hold(.16); this.say('sweepall', { f, x: t.x }); this.say('fell', { x: t.x }); if (c.roll === undefined) { h.pose.rot = 0; this.set(h, 'broken'); h.dir = 1; h.vx = -520; h.hp = h.max * .3; h.flash = .06; } } return;
    }
    if (c.p === 'cut') { // silence, and then the mountain
      if (h.state === 'roll') super.stepHost(dt, { mx: 0, roll: 0, atk: 0, guard: 0, hold: 0 }); else { h.x += h.vx * dt; h.vx *= Math.exp(-6 * dt); if (c.t > .9) { h.dir = -1; if (h.state !== 'idle') this.set(h, 'idle'); this.blend(h, c.roll === undefined ? { ...POSE.broken, hd: -.3, ln: .2 } : { ...POSE.idle, hx: 14, hy: -46, sa: -40, hd: -.35, ln: -.12 }, dt, 6); } else this.blend(h, h.state === 'broken' ? POSE.broken : this.idle(h), dt, 9); }
      this.blend(f, c.t < .5 ? MOVES.g1.k[1][1] : { ...this.idle(f), sa: -50, hy: -52 }, dt, 6); if (c.t > .85) once('line', () => { this.mount = .001; this.say('slit', {}); }); if (c.t > 1.7) once('slide', () => this.say('slip2', {})); if (c.t > 2 && inp.atk) c.fast = 1; if (c.t > 4.7) { go('after'); this.say('line', { n: 'mountain' }); } return;
    }
    this.blend(h, { ...this.idle(h), hx: 14, hy: -46, sa: -40 }, dt, 5); if (c.t > .3) h.dir = 1; if (inp.atk && c.t > 1) c.fast = 1; if (c.t > 2.3) { const v = 230; f.dir = 1; f.x += v * dt; f.ph += v * dt / 31; this.blend(f, runPose(f.ph, 'knight'), dt, 10); f.fade = clamp((c.t - 3) / 1.1, 0, 1); } else this.blend(f, this.idle(f), dt, 6);
    if (c.t > 4.3) { this.foes = this.foes.filter(e => e !== f); this.scene = null; this.fight = false; this.set(h, 'idle'); h.inv = 0; this.quiet(); if (h.hp < h.max) this.say('mend'); this.say('clear', { n: 0 }); }
  }
  /** Where the camera has to look for the things that are bigger than a fighter; null: as always. */
  view() {
    const c = this.scene, h = this.host, b = this.big; if (c?.k === 'dawn') return c.p === 'cut' && c.t > .5 || c.p === 'after' && c.t < 1 ? { x: h.x - 30, z: 1.02, k: 2.6 } : { x: c.tree.x + 110, z: c.p === 'draw' ? 1.34 : 1.24, k: 3 };
    if (b?.k === 'tower' && (b.ct < 3)) { const m = (h.x + this.foot) / 2; return { x: b.cut ? h.x + 60 : clamp(m, h.x - 40, h.x + 430), z: b.cut ? 1.0 : 1.02, k: 4 }; } if (this.foes[0]?.state === 'bury') return { x: (h.x + this.foot) / 2, z: 1.03, k: 3 }; return null;
  }
}
/** A player for tests and pictures: the one of ?master, who also knows trees, stones and the tower. */
export function cutter(bot, g, st, dt, skill, o = {}) {
  const i = { mx: 0, atk: 0, hold: 0, guard: 0, guardEdge: 0, roll: 0, swap: 0, q: 0, r: 0, f: 0 }, h = g.host, c = g.scene; if (g.phase !== 'play') return i; const tap = (k, s) => { st[k] = (st[k] || 0) - dt; if (st[k] < 0) { st[k] = s; return 1; } return 0; };
  if (c?.k === 'dawn') { if (c.p === 'draw' && c.t > .3 && !o.still) i.roll = tap('rl', 9); return i; }
  const t = g.trees.find(t => !t.cut && !t.stuck && Math.abs(t.x - h.x) < 150); if (t && !g.fight) { i.atk = tap('tr', .5); i.mx = h.dir < 0 ? 1 : 0; return i; }
  const b = g.big; if (b?.k === 'tower' && !b.cut) { if (o.lazy) return i; const r = g.rocks[0]; if (r && r.t < .2 + (r.j ??= g.rnd() * .1) && r.t > 0) { if (!r.seen) { r.seen = 1; if (g.rnd() < skill) { i.guard = i.guardEdge = 1; } } else i.guard = 1; return i; } if (g.ready && b.a > 34 && !g.rocks.length) i.atk = tap('cl', .3); return i; }
  const s = g.foes.find(f => f.state === 'bring'); if (s && !o.lazy) { if (g.soul && s.t > .85) i.atk = tap('sm', .2); return i; } if (g.foes.some(f => f.state === 'bury')) return i; return pupil(bot, g, st, dt, skill, false);
}
