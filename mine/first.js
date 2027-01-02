// The first chapter, before the mountain is cut: with my friend in the old shelter, up in the lift, out on the path along the cliff, back to back with the strongest of us, and the cage that comes up empty. Everything from the cut on is in rules.js.
// What has to have happened before the duel means anything: I have fought beside my friend, I know that somebody is still down there, and the man I have to stop has just covered my back.
import { KIND, MOVES, POSE, P, clamp, lerp, runPose } from '../sim.js';
import { Disciple } from '../disciple.js';
import { LIFT, WEST, CAVE } from './pit.js';
import { Mine, walker as later, LINES } from './rules.js';
Object.assign(LINES, {
  hold: '나루야, 잠깐만 막아 줘!', back: '넌 뒤 좀 보라니까.', you: '네가 있잖아.', see: '솔아, 저기 사람 있어.', saw: '응. 나도 봤어.', mind: '여긴 내가 볼게. 가!', hero: '흰재 대장님이다!', loose: '손에 힘 좀 빼.', why: '손목은 왜 치신 거예요?', late: '돌아가신 스승님 버릇이야.',
  fetch: '아까 그 사람 데려올게.', along: '잠깐, 같이 가자!', soon: '금방 올게.', clear: '사람들부터 빼. 길 끊는다.', soul: '그 스승님 혼도 칼에 남았겠네요.', bits: '글쎄. 칼이 산산조각 났거든.', where: '……솔이는?',
});
const kin = (k, of, foe, o = {}) => { KIND[k] = { ...KIND[of], ...o, fam: of, foe: { ...KIND[of].foe, ...foe } }; };
kin('soldier', 'bandit', { moves: ['b1 b2', 'b3', 'b1', 'b2 b1', 'b1 b2 b3'], wind: .36, cd: [.45, 1], guard: .22, dmg: 1.5 }, { size: 1.04 });
kin('chief', 'baron', { moves: ['a2', 'a1', 'a1 a2'], wind: .44, cd: [.5, 1.05], guard: 0, dmg: .72 });
/** Before the chief nobody strikes a blow that cannot be stopped: that is learnt later. */
const RED = 6, EARLY = ['deep', 'go', 'up', 'yard', 'path', 'axe', 'home', 'empty'];
/** How far along the mountain their torches have come. */
const COME = { deep: .1, go: .1, up: .14, yard: .3, path: .46, axe: .7, home: .86, empty: 1 };
/** Where the spearman stands in the yard, where the arrows begin, and the far end of the path. */
/** How much each of them takes from me with one blow, of 110. */
const HURTS = { 3: 17, 4: 22, 5: 22, 6: 23 };
const DEEP = 3.4, FIRST = LIFT - 620, RAIN = -760, END = -1620, HERE = 0;

const STAND = P({ cr: -2, ln: .04, hx: 30, hy: -30, sa: 20, th: 0, ox: -14, oy: -46, fa: 10, fb: -12, hd: .03 }), HELP = P({ cr: 42, ln: .5, hx: 42, hy: -30, sa: 0, th: 0, ox: 34, oy: -40, fa: 30, fb: -32, hd: .3 }), ARM = P({ cr: 4, ln: .16, hx: 36, hy: -30, sa: 0, th: 0, ox: 30, oy: -24, fa: 12, fb: -16, hd: .1 });
const SIT = P({ cr: 74, ln: -.16, hx: 20, hy: -46, sa: 0, th: 0, ox: 10, oy: -50, fa: 62, fb: 50, hd: .5 }), LEAN = P({ cr: 9, ln: .3, hx: 26, hy: 2, sa: 0, th: 0, ox: -2, oy: -50, fa: 6, fb: -12, hd: .3 }), LIFTED = P({ cr: -2, ln: 0, hx: 34, hy: 48, sa: 0, th: 0, ox: -16, oy: -44, fa: 9, fb: -12, hd: -.16 });
const STAB = P({ cr: 30, ln: .66, hx: 66, hy: -4, sa: 0, th: 1, fa: 88, fb: -62, hd: .1 }), PARRY = P({ cr: 20, ln: .1, hx: 46, hy: 44, sa: 74, th: 1, fa: 44, fb: -44, hd: -.1 }), WARY = P({ cr: 14, ln: .12, hx: 34, hy: -20, sa: 30, th: 1, fa: 38, fb: -32, hd: -.02 }), PAT = P({ cr: 0, ln: .12, hx: 60, hy: 10, sa: 10, th: 0, ox: -10, oy: -44, fa: 16, fb: -16, hd: .04 });
const HIGH = P({ cr: 12, ln: -.16, hx: 4, hy: 58, sa: 118, th: 1, fa: 34, fb: -40, hd: -.22 }), DOWN = P({ cr: 26, ln: .42, hx: 40, hy: -34, sa: -34, th: 1, fa: 50, fb: -46, hd: .1 }), CALM = P({ cr: -7, ln: -.04, hx: 12, hy: -50, sa: -41, th: 0, ox: -6, oy: -52, fa: 10, fb: -13, hd: .05 }), LANDED = P({ cr: 50, ln: .4, hx: 40, hy: -44, sa: -30, th: 1, fa: 46, fb: -48, hd: .1 });
const TAP = P({ cr: 2, ln: .16, hx: -14, hy: -48, sa: 200, th: 0, ox: 56, oy: -32, fa: 14, fb: -16, hd: .12 });
const CLIMB = P({ cr: 34, ln: .5, hx: 50, hy: 20, sa: 30, th: 0, ox: 44, oy: 10, fa: 40, fb: -10, ya: 30, yb: 0, hd: -.1 }), HIT = P({ cr: 18, ln: -.5, hx: -16, hy: 30, sa: 150, th: 0, ox: -40, oy: 20, fa: 30, fb: -30, hd: -.5 }), DRAG = P({ cr: 2, ln: .1, hx: -8, hy: -48, sa: 196, th: 0, ox: 4, oy: -46, fa: 14, fb: -16, hd: .04 }), KNEEL = P({ cr: 46, ln: .36, hx: 30, hy: -34, sa: -62, th: 1, fa: 30, fb: -34, hd: .2 }), SWAT = P({ cr: 14, ln: -.1, hx: 30, hy: 62, sa: 112, th: 1, fa: 40, fb: -42, hd: -.2 }), EASY = P({ cr: -3, ln: .03, hx: 12, hy: -52, sa: -36, th: 0, ox: -8, oy: -52, fa: 12, fb: -14, hd: .04 });
let uid = 0;

export class First extends Mine {
  constructor(seed = 1) {
    super(seed); this.foes = []; this.raid = 0; this.low = 0; this.torch = .1; this.act = { p: 'deep', t: 0 }; this.stage = 0; this.soft = 0; this.glow = 0; /* the light that answers, far inside */ this.bolts = []; this.climbers = []; const h = this.host; h.x = CAVE + 330; h.dir = 1;
    this.cast = [this.sol = this.actor('sol', CAVE + 176, { pose: { ...HELP }, lamp: 0, len: 98 }), this.hurt = this.actor('hurt', CAVE + 222, { dir: -1, pose: { ...SIT } })];
  }
  get early() { return EARLY.includes(this.act.p); }
  /** Is the picture the one under the mountain? */
  get under() { return ['deep', 'go', 'cave'].includes(this.act.p); }
  actor(who, x, o = {}) { return { id: 'cast' + ++uid, who, x, dir: 1, vx: 0, ph: 0, t: 0, z: 1, pose: { ...STAND }, omen: 0, flash: 0, ...o }; }
  /** One of theirs. n: which one of the chapter; what is special about 1 and 2 stands in rules.js. */
  foe(n, kind, x, hp, o = {}) { const f = this.make(kind, x, false); Object.assign(f, { n, who: 'north', armed: 1, len: 108, mark: 1, cuts1: 0, cd: .7, ease: .9 * .8 ** this.soft, ...o }); f.hp = f.max = hp * .88 ** this.soft; f.dir = Math.sign(this.host.x - x) || 1; this.raid = n; this.foes.push(f); return f; }

  begin() { this.phase = 'play'; this.t = 0; this.say('play'); this.fight = true; this.stage = 1; this.raider(1, CAVE + 1260); Object.assign(this.foes[0], { cd: .5, dir: -1 }); this.say('first'); this.say('line', { n: 'hold', f: 'sol', d: 2.2 }); }
  /** What is put back when I am thrown down: the same fight, a little easier. */
  rematch() { const n = this.raid, h = this.host; this.foes = []; this.soft++; h.hp = h.max; h.bal = 0; h.inv = .6; this.set(h, 'idle'); this.fight = true; if (n <= 2) this.raider(n, CAVE + 900); else if (n === 3) this.pikeman(3, h.x - 380); else if (n === 4) this.pikeman(4, h.x - 460); else if (n === 5) this.soldier(h.x - 480); else this.chief(h.x - 420); this.say('again'); }
  pikeman(n, x) { return this.foe(n, 'spear', x, n === 3 ? 62 : 128, { pike: 1, armed: 0, len: 150, cd: n === 3 ? .5 : .8 }); }
  soldier(x) { return this.foe(5, 'soldier', x, 165); }
  chief(x) { return this.foe(6, 'chief', x, 300, { who: 'chief', axe: 1, armed: 0, len: 122 }); }

  update(real, inp) { const dt = super.update(real, inp); if (this.early) { this.torch = Math.min(this.torch, COME[this.act.p]); this.cross = 0; if (this.stop > 0 && !dt) return dt; if (this.phase === 'play') this.people(dt); else this.waiting(real); } return dt; }

  // ---- the fights
  hitFoe(a, f, m) {
    if (!f.n) return super.hitFoe(a, f, m); if (f.n === 2 && !f.struck1 && f.state !== 'broken') return super.hitFoe(a, f, m); /* he turns everything away until he has struck himself */ if (f.state === 'broken' || f.open) { /* whoever has been stopped often enough falls to the next cut; the chief loses a good part of what he has */ Disciple.prototype.hitFoe.call(this, a, f, f.n === 6 ? { ...m, dmg: m.dmg * 1.5 } : { ...m, dmg: 999 }); return; }
    Disciple.prototype.hitFoe.call(this, a, f, f.n === 1 ? { ...m, dmg: 23 } : m);
  }
  hitHost(a, h, m) {
    this.by = a; if (!a.n) { super.hitHost(a, h, m); return; } if (!a.hit.has(h)) a.struck1 = 1;
    if (m.heavy && !a.hit.has(h) && a.redT !== undefined && (h.rolledT ?? -9) >= a.redT - .03) { /* out of the red blow: he stands there with his axe in the ground */ a.hit.add(h); this.say('evade', { x: h.x }); this.slow = .22; this.slowK = .4; a.missed = 1; return; }
    const n0 = this.events.length; Disciple.prototype.hitHost.call(this, a, h, m); const e = this.events.slice(n0), exact = e.some(q => q.type === 'parry'), near = e.some(q => q.type === 'block') && this.sharpT > 0 && h.guardT < .6; if (!exact && !near) return;
    a.queue = []; a.chain = 0; a.bal += exact ? { 1: 99, 2: 46, 3: 99, 4: 46, 5: 62, 6: 52 }[a.n] : 20; a.balWait = 3; if (a.bal >= a.balMax) { this.crack(a); this.say('opened', { f: a }); return; } if (exact) { this.tire(a, .8); a.vx = -a.dir * 520; a.flinch = .2; this.bend(a, 'hurtUp', .9); this.say('reel', { f: a, x: (a.x + h.x) / 2, dir: h.dir }); }
  }
  /** The first two teach and cannot throw anybody down. From the spear on it is meant. */
  proHit(h) { if (!this.early || this.raid < 3 || !this.by) { super.proHit(h); return; } h.hp -= HURTS[this.raid] * .85 ** this.soft; if (h.state === 'broken' && h.hp > 0) { h.bal = 0; this.set(h, 'idle'); } if (h.hp <= 0) this.fall(this.by); }
  stepFoe(f, dt) { if (f.n === 6 && f.missed && f.state !== 'move') { f.missed = 0; if (f.state === 'idle' || f.state === 'guard') { this.tire(f, 1.25); this.say('stuck', { f }); } } super.stepFoe(f, dt); }
  start(f, name) { if (f.n && f.n < RED && MOVES[name.replace(/[~!]/g, '')]?.heavy) { name = 'v1'; f.queue = []; } return super.start(f, name); }
  fall(a) { if (!this.early) { super.fall(a); return; } if (this.scene) return; const h = this.host; this.fight = false; h.hp = 1; this.set(h, 'broken'); h.vx = a.dir * 320; h.inv = 99; this.quiet(); this.scene = { k: 'tumble', t: 0 }; this.say('lost', { x: h.x }); }

  // ---- what comes after what
  waves() {
    if (!this.early) { super.waves(); return; } const a = this.act, h = this.host, f = this.foes.find(q => q.state !== 'dead'), done = s => { if (f) { this.lull = 0; return false; } this.lull = (this.lull || 0) + this.real; if (this.lull < s) return false; this.lull = 0; return true; };
    const [lo, hi] = a.p === 'deep' ? [CAVE + 120, CAVE + 660] : a.p === 'go' ? [CAVE - 10, CAVE + 660] : a.p === 'yard' ? [WEST - 200, LIFT + 60] : a.p === 'path' ? [END, a.met ? RAIN + 300 : LIFT] : a.p === 'axe' ? [END, WEST - 60] : a.p === 'home' ? [END, LIFT - 420] : [-120, LIFT - 420]; h.x = clamp(h.x, lo, hi); this.right = hi; for (const q of this.foes) if (q.state !== 'dead') q.x = clamp(q.x, lo - 330, Math.max(hi + 140, h.x + 960));
    if (a.p === 'deep') {
      if (this.stage === 1 && done(1.7)) { this.stage = 2; const g = this.raider(2, h.x + 760); g.dir = -1; this.say('second', { f: g }); } else if (this.stage === 2 && done(1.15)) { this.stage = 3; this.ambush(); } else if (this.stage === 3 && done(.9)) { this.fight = false; this.go('go'); this.say('quiet'); } return;
    }
    if (a.p === 'go') { if (a.t > 2.4) this.once('way', () => this.say('way', { k: 'A', s: '승강기로' })); if (h.x < CAVE + 92 && a.t > 2.6 && this.ready) { this.scene = { k: 'signal', t: 0, x0: h.x }; this.far = this.actor('someone', CAVE + 846, { dir: -1, pose: { ...SIT } }); this.cast.push(this.far); h.vx = 0; this.set(h, 'idle'); this.quiet(); this.say('signal'); } return; }
    if (a.p === 'yard') { if (a.t > 1.1) this.once('foe', () => { this.pikeman(4, FIRST - 460); this.say('way', { k: 'A', s: '막으러 가기' }); }); if (!a.foe) return; if (!this.fight && f && Math.abs(f.x - h.x) < 430) { this.fight = true; this.say('clash4'); } if (this.fight && done(.7)) { this.fight = false; this.go('path'); this.say('quiet'); this.say('way', { k: 'A', s: '산길로' }); } return; }
    if (a.p === 'path') { if (!a.met && h.x < RAIN + 150) this.once('rain', () => this.say('rain', { x: h.x })); if (!a.met && h.x < RAIN) { a.met = 1; this.land1(); return; } if (a.met && this.fight && done(.45)) { this.fight = false; this.go('axe'); this.say('quiet'); } return; }
    if (a.p === 'axe') {
      if (a.t > .05) this.once('l0', () => this.say('line', { n: 'why', f: 'naru', d: 1.6 })); if (a.t > 1.7) this.once('l1', () => this.say('line', { n: 'late', f: 'ash', d: 2.1 })); if (a.t > 2.9) this.once('come', () => { this.cast = this.cast.filter(q => q !== this.sol); this.sol = this.actor('sol', h.x + 700, { lamp: 1, dir: -1 }); this.cast.push(this.sol); /* he has left the wounded: nobody with a yellow cloth stands up there any more */ }); /* not before my friend has gone: two things at once, and nobody sees the goodbye */ if (a.off && a.t > a.here + 4.7) this.once('chief', () => { const g = this.chief(h.x - 760); g.state = 'act'; g.pose = { ...DRAG }; this.say('chief', { f: g }); });
      if (!this.fight && f && f.t > 2.3) { this.set(f, 'idle'); f.cd = .5; this.fight = true; this.say('axe', { f }); } if (this.fight && !this.climbers.some(c => !c.hit) /* first the one behind him falls, then he speaks */ && done(1)) { this.fight = false; this.go('home'); this.say('quiet'); this.say('line', { n: 'clear', f: 'ash', d: 2 }); this.say('way', { k: 'D', s: '승강기로' }); } return;
    }
    if (a.p === 'home' && a.t > 2.05) this.once('l2', () => this.say('line', { n: 'soul', f: 'naru', d: 1.9 })); /* what a sword can keep, and what became of his: said on the way, where nothing else happens */ if (a.p === 'home' && a.t > 4.05) this.once('l3', () => this.say('line', { n: 'bits', f: 'ash', d: 1.9 })); /* he walks beside me until he has said it */ if (a.p === 'home') { if (h.x > HERE && a.t > 5.9) { this.go('empty'); this.say('empty'); } return; } /* nobody to fight on the way back: a breath, and then the cage */
    // the cage comes up, and nobody is in it
    this.low = a.t < .3 ? 1 : 1 - clamp((a.t - .3) / 1.4, 0, 1); /* I walk up to it myself and see it */ if (a.t > 1.5 && (h.x > LIFT - 500 || a.t > 5)) this.once('where', () => { a.saw = a.t; this.say('quiet'); this.say('line', { n: 'where', f: 'naru', d: 2 }); }); if (a.saw && a.t > a.saw + .5) this.once('run', () => { const q = this.ash; if (q) q.run = LIFT - 228; }); if (a.saw && a.t > a.saw + 1.9 && this.ash && Math.abs(this.ash.x - (LIFT - 228)) < 5) { const q = this.ash, g = this.enter(q.x); g.pose = { ...q.pose }; g.dir = -1; this.cast = []; this.ash = null; this.up = 1; this.go('raise'); }
  }
  /** The blow I do not see, and my friend who does. */
  ambush() { const h = this.host, f = this.pikeman(3, h.x - 600); f.state = 'act'; f.dir = 1; this.fight = false; this.set(h, 'idle'); h.vx = 0; h.dir = 1; this.quiet(); this.scene = { k: 'ambush', t: 0, f }; this.say('ambush', { f }); }
  /** He comes down out of the rain between me and the arrows. */
  land1() { const h = this.host; this.set(h, 'idle'); h.vx = 0; h.dir = -1; this.quiet(); this.ash = this.actor('ash', h.x - 158, { kind: 'blade', z: 0, armed: 1, sheath: 1, len: 118, dir: -1, pose: { ...LANDED }, dy: -760 }); this.cast.push(this.ash); this.scene = { k: 'hero', t: 0 }; this.say('sky', { x: h.x }); }

  stepScene(dt, inp) {
    const c = this.scene, h = this.host; if (!['ambush', 'signal', 'up', 'hero', 'tumble'].includes(c.k)) { super.stepScene(dt, inp); return; }
    c.t += dt; const t = c.t, f = c.f, s = this.sol, once = (k, g) => { if (!c[k]) { c[k] = 1; g(); } }, line = (n, who, d) => once('l' + n, () => this.say('line', { n, f: who, d })); h.t += dt; h.state = 'idle'; h.move = null; h.pose.rot = 0;
    if (c.k === 'ambush') {
      f.t += dt; f.state = 'act'; if (t < .48) { this.blend(h, EASY, dt, 8); this.walkTo(f, h.x - 176, 1150, dt); } else if (t < .68) { f.dir = 1; this.blend(f, STAB, dt, 26); } else { f.x += f.vx * dt; f.vx *= Math.exp(-5 * dt); this.blend(f, t < 1 ? POSE.hurtUp : POSE.broken, dt, 12); }
      if (t > .3 && !s.armed) { s.armed = 1; s.lamp = 0; this.say('bare', { f: s }); } if (t > .3 && t < .64) { s.fast = 1; this.walkTo(s, h.x - 62, 1500, dt); s.dir = -1; } if (t > .6) { s.dir = -1; this.blend(s, t < 1.3 ? PARRY : WARY, dt, t < .8 ? 40 : 7); }
      if (t > .68) once('ring', () => { f.vx = -760; s.pose = { ...PARRY }; this.hold(.15); this.say('saved', { x: h.x - 118, f }); }); if (t > .82) { h.dir = -1; this.blend(h, WARY, dt, 9); } if (t > 1.15) line('back', 'sol', 2.1); if (t > 1.7) { this.scene = null; h.inv = 0; this.set(f, 'idle'); f.dir = 1; f.bal = 0; this.tire(f, .9); this.fight = true; s.fast = 0; this.say('third', { f }); } return;
    }
    if (c.k === 'signal') { /* he swings his lamp twice, as they always do before the last ride up; and far inside somebody swings his, twice as well */
      h.x = lerp(h.x, CAVE + 40, Math.min(1, dt * 8)); h.dir = 1; this.blend(h, { ...EASY, hd: t > 1.6 ? -.02 : .04 }, dt, 7); s.dir = 1; const two = q => q > 0 && q < 1.1 ? Math.abs(Math.sin(q / 1.1 * Math.PI * 2)) : 0; this.lampUp = two(t - .2); this.glow = two(t - 1.55) + (t > 1.5 ? .25 : 0); this.blend(s, this.lampUp > .02 ? { ...LIFTED, hy: 20 + 40 * this.lampUp } : STAND, dt, 14); if (t > .25) once('w1', () => this.say('lamp')); if (t > 1.6) once('w2', () => this.say('answer')); if (this.far) { const q = this.far; q.t += dt; q.lamp = t > 1.5 ? 1 : 0; this.blend(q, { ...SIT, cr: 60, hx: 30, hy: -4 + 62 * Math.min(1, this.glow), hd: .05 }, dt, 14); } if (t > 2.05) line('see', 'naru', 1.7); if (t > 3.3) this.ascend(); return;
    }
    if (c.k === 'up') {
      h.x = LIFT + 34; h.dir = 1; /* the way down backwards: the shaft first, then the last bit through the yard */ this.ud = Math.max(.25, (this.ud ?? .7 + DEEP / 2.2) - dt * (t < .5 ? 0 : this.ud > .7 ? .27 : .55)); this.depth = Math.max(0, (this.ud - .7) * 2.2); this.sink = 90 * (this.ud - .25) ** 2 + 80 * (this.ud - .25); if (t > .5) line('saw', 'sol', 1.8); this.sway = (this.sway || 0) - dt;
      if (inp.atk && !(this.sway > .1)) { this.sway = .34; this.say('swing', { f: h }); const b = this.bolts.find(b => !b.done && b.at - t < .5 && b.at - t > -.12); if (b) { b.done = 1; b.gone = t; this.hold(.07); this.say('batted', { b }); } } for (const b of this.bolts) { if (t > b.at - 1) { if (!b.said) { b.said = 1; this.say('bolt', { b }); } } if (!b.done && t > b.at) { b.done = 2; b.gone = t; this.say('wood', { b }); } } this.blend(h, this.sway > 0 ? { ...SWAT, sa: this.sway > .2 ? 150 : 84 } : { ...WARY, hy: -10, hd: -.34 }, dt, this.sway > 0 ? 34 : 9); this.blend(s, { ...ARM, hd: -.2 }, dt, 5); this.blend(this.hurt, { ...SIT, ln: -.1 }, dt, 5);
      if (this.ud <= .25) { this.scene = null; this.sink = this.depth = 0; h.inv = 0; this.set(h, 'idle'); h.dir = -1; this.go('yard'); this.say('yard'); } return;
    }
    if (c.k === 'hero') {
      const q = this.ash; h.dir = -1; this.blend(h, t < .9 ? { ...WARY, hd: -.4, cr: 22 } : WARY, dt, 8); if (t < .5) { q.dy = -760 * (1 - (t / .5) ** 2); this.blend(q, { ...HIGH, fa: 20, fb: -50, ya: 20 }, dt, 20); } else { q.dy = 0; once('down', () => { q.pose = { ...LANDED }; this.hold(.08); this.say('landed', { x: q.x, f: q }); }); if (t < .86) { this.blend(q, HIGH, dt, 12); } else { once('sweep', () => { q.pose = { ...HIGH }; q.cut = .2; this.hold(.1); this.say('sweep', { x: q.x - 90, f: q }); }); this.blend(q, t < 1.3 ? DOWN : CALM, dt, t < 1.3 ? 30 : 6); } }
      if (t > 1.15) line('hero', 'guard', 1.6); if (t > 2.1) { /* two taps on the wrist that holds the sword too tightly: this comes again, from somebody else */ if (Math.abs(q.x - (h.x - 92)) > 5) this.walkTo(q, h.x - 92, 420, dt); else { q.dir = 1; this.blend(q, { ...TAP, oy: TAP.oy + (c.t1 && t < c.t1 + .09 || c.t2 && t < c.t2 + .09 ? -12 : 0) }, dt, 22); } if (t > 2.75) once('p1', () => { c.t1 = t; h.pose.hy -= 7; this.say('tap', { f: h }); }); if (t > 3.07) once('p2', () => { c.t2 = t; h.pose.hy -= 7; this.say('tap', { f: h }); }); if (t > 2.9) line('loose', 'ash', 2.1); }
      if (t > 4) { this.scene = null; h.inv = 0; this.fight = true; const g = this.soldier(h.x - 640); g.dir = 1; q.post = h.x + 290; this.say('fifth', { f: g }); } return;
    }
    // thrown down: a breath of darkness, and the same man once more
    this.blend(h, KNEEL, dt, 7); h.x += h.vx * dt; h.vx *= Math.exp(-6 * dt); for (const q of this.foes) if (q.state !== 'dead') { q.state = 'act'; this.blend(q, this.idle(q), dt, 6); } if (t > 1.45) { this.scene = null; this.rematch(); }
  }
  ascend() { const h = this.host, s = this.sol; this.go('up'); this.scene = { k: 'up', t: 0 }; this.foes = []; this.depth = DEEP; h.inv = 99; this.cast = [s, this.hurt]; s.armed = 0; s.lamp = 1; s.x = LIFT - 22; this.hurt.x = LIFT - 52; this.hurt.dir = s.dir = 1; this.bolts = [{ at: 2 }, { at: 3.7 }, { at: 5.2 }]; this.say('up'); }

  // ---- the others, as long as nobody is cut
  stepAct(f, dt) { if (!this.early) { super.stepAct(f, dt); return; } if (f.n !== 6) return; f.t += dt; f.ph ||= 0; /* the chief comes slowly, his axe behind him on the planks */ const X = this.host.x - 330; if (f.t < 2) { if (!this.walkTo(f, Math.min(X, f.x + 400), 215, dt)) { f.pose.hx = lerp(f.pose.hx, DRAG.hx, .3); f.pose.hy = DRAG.hy; f.pose.sa = DRAG.sa; } else this.blend(f, DRAG, dt, 8); } else { f.dir = 1; this.blend(f, this.idle(f), dt, 9); } }
  waiting(dt) { const b = Math.sin((this.now = (this.now || 0) + dt) * 2); this.blend(this.sol, { ...HELP, ln: .5 + .03 * b }, dt, 5); this.blend(this.hurt, { ...SIT, hd: .5 + .05 * b }, dt, 5); this.sol.dir = 1; }
  people(dt) {
    const a = this.act, h = this.host, s = this.sol, u = this.hurt, sc = this.scene?.k, t = a.t; for (const q of this.cast) { q.t += dt; if (q.cut) q.cut = Math.max(0, q.cut - dt); } if (!dt) return;
    if (a.p === 'deep' && sc !== 'ambush') {
      if (this.stage < 2) { s.dir = 1; this.blend(s, HELP, dt, 6); this.blend(u, this.t > 1.2 ? { ...SIT, cr: 60, ln: .1 } : SIT, dt, 3); } else if (this.stage === 2) { /* he has him on his feet and brings him to the cage while I hold the way */ const X = CAVE - 34; if (this.lull > 0 && this.stage > 2) return; if (!this.walkTo(u, X, 62, dt)) { u.dir = -1; u.pose.ln = .34; u.pose.hx = 26; s.dir = -1; this.walkTo(s, u.x + 40, 90, dt, { hx: 34 }); s.pose.ln = .16; } else { u.dir = 1; this.blend(u, SIT, dt, 4); s.dir = 1; this.blend(s, WARY, dt, 6); } }
      else { /* back to back: he looks into the dark while I have to do with the spear */ if (this.walkTo(u, CAVE - 34, 160, dt)) { u.dir = 1; this.blend(u, SIT, dt, 5); } const X = Math.min(h.x + 130, CAVE + 760); if (Math.abs(s.x - X) < 50 || this.walkTo(s, X, 300, dt, { hx: 24 })) { s.dir = 1; this.blend(s, WARY, dt, 7); } }
    } else if (a.p === 'go' && !sc) {
      if (t < 2.3) { const X = h.x + (s.x > h.x ? 64 : -64); if (Math.abs(s.x - X) > 8) this.walkTo(s, X, 260, dt, { hx: 20 }); else { s.dir = Math.sign(h.x - s.x) || 1; if (t > .9) this.once('pat', () => this.say('pat', { x: s.x })); this.blend(s, t > .8 && t < 1.5 ? PAT : STAND, dt, 10); } if (t > .55) this.once('l1', () => this.say('line', { n: 'you', f: 'naru', d: 1.7 })); if (s.armed && t > .5) { s.armed = 0; s.lamp = 1; } } else if (this.walkTo(s, CAVE + 2, 330, dt, { hx: 20 })) { s.dir = 1; this.ready = 1; this.blend(s, STAND, dt, 7); } if (this.walkTo(u, CAVE - 34, 160, dt)) { u.dir = 1; this.blend(u, SIT, dt, 5); }
    } else if (a.p === 'yard' || a.p === 'path') { /* up in the yard he brings him to the others, and goes back to the cage */ if (u) { if (this.walkTo(u, LIFT + 158, 96, dt)) { u.dir = -1; this.blend(u, SIT, dt, 4); u.down = 1; } else { u.pose.ln = .34; u.pose.hx = 26; } } if (a.p === 'yard') { if (t > .55) this.once('l2', () => this.say('line', { n: 'mind', f: 'guard', d: 1.9 })); if (u && !u.down) { this.walkTo(s, u.x - 44, 130, dt, { hx: 34 }); s.dir = 1; } else { s.dir = 1; this.blend(s, HELP, dt, 6); } } }
    else if (a.p === 'axe') {
      if (a.here !== undefined) this.darts(t - a.here); if (a.come && !a.off) { if (this.walkTo(s, h.x + 150, 780, dt, { hx: 26 })) { s.dir = -1; this.blend(s, { ...STAND, hx: 40, ln: .1 }, dt, 9); a.here ??= t; } if (a.here !== undefined) { const w = t - a.here, say = (k, n, who, d) => this.once(k, () => this.say('line', { n, f: who, d })); if (w > .05) say('l3', 'fetch', 'sol', 2); if (w > 2.1) say('l4', 'along', 'naru', 1.6); if (w > 3.75) say('l5', 'soon', 'sol', 1.7); if (w > 4.5) a.off = 1; } } else if (a.off && s) { const w = t - a.here; this.walkTo(s, WEST + 900, w < 5.2 ? 170 : 520, dt, { hx: 26 }); if (w < 5.3) this.blend(s, { ...s.pose, hx: 30, hy: 40 }, dt, 14); if (s.x > h.x + 1000) { this.cast = this.cast.filter(q => q !== s); this.sol = null; } }
    }
    if (this.ash && sc !== 'hero') this.stepAsh(dt);
  }
  /** While we talk they shoot at my friend's back. At the beginning that back was mine. */
  darts(w) {
    const h = this.host, s = this.sol; if (h.state === 'move') this.cutT = this.t; if (!s || this.act.chief) return; for (const d of this.shafts ||= [{ at: 1.75 }, { at: 3.35 }]) { if (w > d.at - 1 && !d.said) { d.said = 1; this.say('dart', { x: s.x - 26, left: 1 }); } if (d.done || w < d.at - .9) continue; if (h.state === 'idle' && w > d.at - .7) h.dir = -1; if (w > d.at - .1) { d.done = 1; if (this.t - (this.cutT ?? -9) < .26 && h.x < s.x) { this.hold(.07); this.say('darted', { x: h.x - 46 }); } } }
  }
  /** He has his own ones: they climb up over the edge behind me, one after the other, and none of them ever reaches me. */
  stepAsh(dt) {
    const q = this.ash, h = this.host, p = this.act.p; for (const c of this.climbers) { c.t += dt; if (c.hit) { c.x += c.vx * dt; c.fy += 1700 * dt; c.dy += c.fy * dt; c.pose.rot -= 5 * dt * Math.sign(c.vx); } else { c.dy = 190 * Math.max(0, 1 - c.t / .75) ** 1.4; this.blend(c, c.t < .7 ? CLIMB : { ...WARY, hy: 30, sa: 120 }, dt, 10); } } this.climbers = this.climbers.filter(c => c.dy < 620); this.cast = this.cast.filter(c => !c.climb || this.climbers.includes(c));
    if (p === 'empty' || p === 'home') { if (q.run !== undefined) { if (this.walkTo(q, q.run, 980, dt)) { q.dir = -1; this.blend(q, CALM, dt, 12); } } else if (p === 'home' && this.act.t > .8 && h.x - q.x > 176) this.walkTo(q, h.x - 170, Math.min(470, (h.x - q.x - 170) * 6), dt); else { q.dir = p === 'home' ? 1 : -1; this.blend(q, WARY, dt, 6); if (q.x < h.x - 700) q.x = h.x - 700; } return; }
    q.post = lerp(q.post ?? q.x, clamp(h.x + 290, END + 300, WEST - 20), Math.min(1, dt * .9)); const live = this.climbers.find(c => !c.hit); q.next = (q.next ?? 1.1) - dt; if (q.next < 0 && !live && (p === 'axe' && !this.act.chief || this.foes.some(f => f.state !== 'dead'))) { q.next = 1.35 + this.rnd() * .7; const c = this.actor('north', q.post + 150 + this.rnd() * 40, { climb: 1, dir: -1, armed: 1, len: 104, dy: 190, pose: { ...CLIMB }, fy: 0 }); this.climbers.push(c); this.cast.unshift(c); this.say('climb', { x: c.x }); }
    if (Math.abs(q.post - q.x) > 46 && !(q.cut > 0)) { this.walkTo(q, q.post, 330, dt); return; } q.dir = 1; if (live && live.t > .55) { q.pose = live.t > .9 ? q.pose : q.pose; this.blend(q, HIGH, dt, 14); if (live.t > .98) { live.hit = 1; live.vx = 420 + this.rnd() * 160; live.fy = -420; live.pose = { ...HIT }; q.cut = .24; q.pose = { ...HIGH }; this.say('felled', { x: live.x, f: q }); } } else this.blend(q, q.cut > 0 ? DOWN : { ...WARY, cr: 6, hx: 24, hy: -36, sa: -16 }, dt, q.cut > 0 ? 30 : 5);
  }

  ride() { this.cast = []; super.ride(); }
  /** For tests and pictures: starts at a later place. */
  jump(p) {
    if (!EARLY.includes(p)) { this.cast = []; this.up = 1; this.go('leave'); super.jump(p); return; } const h = this.host; this.foes = []; this.fight = false; this.events.length = 0; this.stage = 3; if (p === 'go') { this.go('go'); this.hurt.x = CAVE - 34; return; } if (p === 'up') { this.ascend(); return; } this.cast = this.cast.filter(q => q === this.sol || q === this.hurt); this.sol.x = LIFT + 130; this.hurt.x = LIFT + 176; this.sol.armed = 0; h.x = { yard: LIFT + 20, path: RAIN + 260, axe: RAIN, home: RAIN, empty: LIFT - 560 }[p]; h.dir = -1; this.go(p); if (p === 'yard') this.say('yard'); if (p !== 'yard' && p !== 'path') { this.cast = [this.hurt]; this.ash = this.actor('ash', h.x + 290, { kind: 'blade', z: 0, armed: 1, sheath: 1, len: 118 }); this.cast.push(this.ash); } if (p === 'home') this.say('way', { k: 'D', s: '승강기로' }); if (p === 'path') this.say('way', { k: 'A', s: '산길로' }); if (p === 'empty') this.say('empty');
  }
  view() {
    const h = this.host, a = this.act, sc = this.scene; if (!this.early) return super.view(); if (this.phase !== 'play') return { x: CAVE + 318, z: 1.62, k: 6 };
    if (a.p === 'deep') return sc?.k === 'ambush' ? { x: clamp(h.x - 90, CAVE + 200, CAVE + 400), z: 1.62, k: 5 } : { x: clamp(h.x + (this.stage === 3 ? -50 : 60), CAVE + 210, CAVE + 470), z: 1.52, k: 2.8 }; if (a.p === 'go') return sc ? { x: CAVE + 440, z: 1.16, k: 2.4 } : { x: clamp(h.x + 20, CAVE + 130, CAVE + 420), z: 1.56, k: 2.4 };
    if (a.p === 'up') return { x: LIFT, z: 1.5, k: 9 }; if (a.p === 'yard') return { x: clamp(h.x - (this.fight ? 60 : 150), -200, LIFT - 60), z: 1.4, k: 2 }; if (a.p === 'path') return sc ? sc.k === 'hero' && sc.t > 2.1 ? { x: h.x - 50, z: 1.8, k: 4 } : { x: h.x - 60, z: 1.42, k: 3 } : { x: h.x + (this.fight ? 20 : -130), z: 1.42, k: 2.4 }; if (a.p === 'axe') return { x: h.x + (a.off && this.fight ? -10 : a.t > 1 && !this.fight ? -20 : 40), z: this.fight ? 1.42 : 1.34, k: 2 };
    if (a.p === 'home') return { x: h.x + 130, z: 1.38, k: 2.4 }; return a.t < 2.1 ? { x: LIFT - 400, z: 1.26, k: 2.4 } : { x: LIFT - 380, z: 1.14, k: 1.9 };
  }
}
/** The player for tests, for the whole chapter. */
export function walker(bot, g, st, dt, skill, o = {}) {
  const i = { mx: 0, atk: 0, hold: 0, guard: 0, guardEdge: 0, roll: 0, swap: 0, q: 0, r: 0, f: 0 }, p = g.act.p, c = g.scene; if (!g.early || g.fight || g.phase !== 'play') return later(bot, g, st, dt, skill, o);
  if (c) { if (c.k === 'up' && !o.still) { const b = g.bolts.find(b => !b.done); if (b && b.at - c.t < .2 && !(g.sway > .1)) i.atk = 1; } return i; } if (o.still) return i; i.mx = { go: g.act.way ? -1 : 0, yard: g.act.foe ? -1 : 0, path: -1, home: 1, empty: g.act.saw ? 0 : 1 }[p] || 0; if (p === 'axe' && g.act.here !== undefined && g.shafts?.some(d => !d.done && g.act.t - g.act.here > d.at - .25)) i.atk = 1; return i;
}
