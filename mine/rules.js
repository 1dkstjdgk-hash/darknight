// The first minute of the empty mountain. Fighting is the one of the trial ?master (its very first meeting: nobody new can stop that man); what happens around it is here.
import { KIND, MOVES, POSE, P, clamp, lerp, runPose } from '../sim.js';
import { Disciple, pupil } from '../disciple.js';
import { LIFT, WEST, STAKE, CAVE } from './pit.js';
import { ROWS } from './ash.js'; // his cuts: wide ones, as befits a man who splits a mountain
const HOME = STAKE - 70, FROM = -52, HIS = LIFT - 125; // where I cut the rope, how far before it I stand at first, and where he stops
/** Down below: where the guard, I, and the northerner are when the spear comes. */
export const AT = { guard: 93, me: 318, north: 512 };

const STAND = P({ cr: -7, ln: -.04, hx: 12, hy: -50, sa: -41, th: 0, ox: -6, oy: -52, fa: 10, fb: -13, hd: .05 }), HIGH = P({ cr: 12, ln: -.16, hx: 4, hy: 58, sa: 118, th: 1, fa: 34, fb: -40, hd: -.22 }), DOWN = P({ cr: 26, ln: .42, hx: 40, hy: -34, sa: -34, th: 1, fa: 50, fb: -46, hd: .1 });
const DRAW = P({ cr: 10, ln: .05, hx: -16, hy: -38, sa: 168, th: 0, ox: 12, oy: -40, fa: 30, fb: -30 }), LOWER = P({ cr: -7, ln: .0, hx: 12, hy: -52, sa: -40, th: 0, ox: -4, oy: -52, fa: 10, fb: -14, hd: .16 }), UP = P({ cr: -3, ln: .03, hx: 12, hy: -52, sa: -36, th: 0, ox: -8, oy: -52, fa: 12, fb: -14, hd: .04 }), KNEEL = P({ cr: 46, ln: .36, hx: 30, hy: -34, sa: -62, th: 1, fa: 30, fb: -34, hd: .2 });
const POINT = P({ cr: -5, ln: .03, hx: 54, hy: 12, sa: 26, th: 0, ox: -8, oy: -50, fa: 14, fb: -16, hd: -.12 }), MEET = P({ cr: 24, ln: .3, hx: 46, hy: 34, sa: 66, th: 1, fa: 52, fb: -48, hd: -.2 }), STOPPED = P({ cr: 20, ln: .26, hx: 46, hy: 40, sa: 62, th: 1, fa: 44, fb: -44, hd: .05 }), THROWN = P({ cr: 20, ln: -.34, hx: 26, hy: -20, sa: 20, th: 0, ox: -34, oy: -10, fa: 36, fb: -44, hd: -.2 }), LOOK = { hd: -.34, ln: -.05 }, PEER = P({ cr: 11, ln: .47, hx: 12, hy: -52, sa: -48, th: 0, ox: -8, oy: -52, fa: 28, fb: -22, hd: -.08 }), SKY = P({ cr: 5, ln: -.07, hx: 22, hy: -36, sa: -14, th: 0, ox: -14, oy: -44, fa: 20, fb: -20, hd: -.4 }), BAT = P({ cr: 24, ln: .16, hx: 42, hy: -34, sa: 52, th: 1, fa: 42, fb: -46, hd: -.05 }), BATTED = P({ cr: 14, ln: -.1, hx: 30, hy: 62, sa: 112, th: 1, fa: 40, fb: -42, hd: -.1 }), READY = P({ cr: 17, ln: .13, hx: 36, hy: -24, sa: 32, th: 1, fa: 46, fb: -38, hd: -.02 }), SHOVE = P({ cr: 14, ln: .24, hx: 62, hy: -20, sa: 84, th: 1, fa: 40, fb: -36 });
/** The sign of the mine: two short, one long. [second, long] */
export const SIGN = [[0, 0], [.72, 0], [1.44, 1]], LINES = { ask: '굴로 물을 뺀다. 다 나왔나?', yes: '……다 나왔습니다.', still: '안에 사람이 있어요!', way: '둑이 터지면 마을이 잠긴다. 비켜.', fetch: '제가 데려오겠습니다.', dawn: '동이 트면 벤다.', first: '이 사람부터 올려.', foe: '비켜. 북군이야.' };
/** How much life is left after each blow that gets through in the duel; the last one throws me down. */
const DEEP = 3.5, LEFT = [.86, .7, .54, .38, .22], TOUGH = 1.8;

export class Mine extends Disciple {
  constructor(seed = 1) {
    super(seed); this.plan = [{ ...this.plan[0], x: 560, pro: 1, strong: 0, left: [] }]; this.wave = 0; this.fight = false; this.sword.free = false; this.lineage = [{ kind: 'hero0', part: 0, kills: 0, t: 0 }]; this.act = { p: 'rain', t: 0 }; this.gate = 1; this.fell = this.gap = this.branch = 0; this.bells = []; this.rang = 0; this.ended = this.ward = this.flow = this.charge = this.sink = this.depth = 0; this.broke = this.drown = false; const h = this.host; h.x = HOME + FROM; h.dir = 1; h.armed = 1; h.pose = { ...this.idle(h) };
  }
  /** Outside the fight he does not stand like a fighter. */
  idle(f) {
    if (!f.host || this.fight || !this.act) return super.idle(f); const { p, t } = this.act; if (this.phase !== 'play') return UP;
    if (p === 'rain') return t > .22 && t < 1.4 ? SKY : UP; if (p === 'bolt') return t < .9 ? SKY : UP; if (p === 'check') { const w = clamp((t - .1) / .5, 0, 1), s = Math.sin(w * 6.283), c = Math.cos(w * 6.283); if (w > 0 && w < 1) return { ...UP, fa: s * 24, fb: -s * 24, ya: Math.max(0, -c) * 9, yb: Math.max(0, c) * 9 }; return t > .65 && t < 1.1 ? PEER : UP; } return UP;
  }
  /** The first click starts it, the second strikes an arrow out of the air, the third goes through the rope that holds the gate. */
  begin() { this.phase = 'play'; this.t = 0; this.say('play'); this.say('rain'); }
  go(p) { this.act = { p, t: 0, was: this.act }; this.say('act', { p }); }
  once(k, f) { if (!this.act[k]) { this.act[k] = 1; f(); } }
  ring(k = 1) { for (const [s, long] of SIGN) this.bells.push({ t: s, long, k }); }
  /** Nobody comes in waves here; there are only the edges of the yard, the gate, and him. */
  waves() {
    if (this.act.p === 'cave') { const c = this.cave; this.right = CAVE + 328; this.host.x = clamp(this.host.x, CAVE + (c.out ? 250 : -30), this.right); return; }
    const h = this.host, f = this.master, p = this.act.p, right = p === 'rain' || p === 'check' || p === 'rope' ? HOME + 50 : p === 'after' ? this.gate > .8 ? LIFT : LIFT - 104 : this.fight ? LIFT - 120 : Math.min(f ? f.x - (p === 'stand' || p === 'hush' && this.act.t > .3 ? 84 : 250) : 9999, LIFT - 150); h.x = clamp(h.x, p === 'rope' || p === 'come' || p === 'bolt' ? 380 : WEST + 60, right); this.right = right; if (f && p !== 'come' && p !== 'rope') f.x = clamp(f.x, WEST + 20, LIFT - 90);
    if (this.fight && !this.foes.includes(f)) this.fight = false;
  }
  /** For tests: starts at a later place. */
  jump(p) {
    const h = this.host, f = this.enter(HIS); this.buf.atk = 0; this.events.length = 0; h.x = HIS - 360; f.state = 'act'; f.dir = -1; f.armed = +(p !== 'hush'); f.sheath = 1; this.gate = 0; this.branch = 9; this.gap = .99; this.go(['hush', 'stand', 'after'].includes(p) ? p : 'duel');
    if (p === 'duel') { h.x = f.x - 200; this.bar(); } if (p === 'down' || p === 'won') { h.x = f.x - 130; this.finish(f, p === 'won'); } if (p === 'after') { this.broke = true; this.ward = 1; } if (p === 'cave' || p === 'spear') { this.broke = true; this.ward = 1; this.land(); if (p === 'spear') { this.cave.out = 1; this.cave.p = 'lay'; this.cave.t = 2; h.x = CAVE + 262; this.north = AT.north; } } if (p === 'ride') { this.broke = true; this.ward = this.gate = 1; h.x = LIFT; this.ride(); }
  }
  enter(x) { const f = this.master = this.make('blade', x, false); Object.assign(f, { above: 1, strong: 1, lives: 1, all: 1, phase: 1, off: true, armed: 1, sheath: 2, dir: -1, pose: { ...STAND }, state: 'act' }); this.foes.push(f); return f; }

  update(real, inp) {
    const A = this.act; if (this.phase === 'play' && (A.p === 'rain' || A.p === 'bolt' || A.p === 'check' || A.p === 'rope' && !(A.t > A.ct + .12))) { /* these blows go where they are meant to go, and are carried through; a click too early or too late is none */
      this.host.dir = 1; if (inp.atk && (A.p === 'rain' ? A.t > .35 && A.t < 1.25 : A.p === 'bolt' ? A.t > .12 && A.t < .88 : A.p === 'rope') && !A.go) { A.go = 1; this.buf.atk = .26; } inp = { ...inp, mx: 0, atk: 0, roll: 0, guard: 0, guardEdge: 0 };
    }
    if (A.p === 'cave' && !this.cave.out) inp = { ...inp, mx: this.act.t > .25 ? Math.max(0, inp.mx) : 0, atk: 0, roll: 0 }; /* nothing but out of the cage, towards the light */
    if (A.p === 'cave' && this.cave.grip) inp = { ...inp, atk: 0, roll: 0 };
    if (A.p === 'hush' && A.push) { if (!(inp.mx > 0)) this.let = true; inp = { ...inp, mx: Math.min(0, inp.mx), atk: 0, roll: 0 }; }
    if (A.p === 'stand' && !this.let) { if (inp.atk || !(inp.mx > 0) || A.t > .55) this.let = true; else inp = { ...inp, mx: Math.min(0, inp.mx) }; } /* a key still held from before counts only after a moment, when it has been seen that he raises his sword */
    if (!this.fight && inp.mx > 0 && this.host.x > (this.right ?? 9999) - 2) inp = { ...inp, mx: 0 }; /* nobody runs on the spot against a shut gate */
    const dt = super.update(real, inp); if (!dt || this.phase !== 'play') return dt; const h = this.host; for (const b of this.bells) if ((b.t -= dt) <= 0) { b.done = 1; this.rang = this.t; this.say('bell', { long: b.long, k: b.k }); } this.bells = this.bells.filter(b => !b.done);
    if (this.branch) this.branch += dt; if (this.gap) this.gap = Math.min(1, this.gap + dt / 2.5); if (this.fight) this.ward = Math.min(.72, Math.max(.29, this.ward) + dt / 42); const a = this.act; a.t += dt;
    if (a.p === 'rain') { const m = h.state === 'move' && h.move; a.at ??= 1.35; if (m && !a.cut) { a.at = a.t + Math.max(0, m.hit[1] - .02 - h.mt); if (h.mt >= m.hit[1] - .02) { a.cut = 1; this.hold(.03); this.say('snick', { x: h.x + 62, y: -132 }); } } if (!a.go && a.t > 1.35) this.once('miss', () => this.say('miss')); if (a.t > 1.5 && h.state === 'idle') this.go('check'); }
    if (a.p === 'bolt') { /* while he waits for the answer: one more arrow, for the guard who stands behind me. A little late costs nothing but the guard's nerves */ const m = h.state === 'move' && h.move; a.at ??= .95; if (m && !a.cut) { a.at = a.t + Math.max(0, m.hit[1] - .02 - h.mt); if (h.mt >= m.hit[1] - .02) { a.cut = 1; this.hold(.03); this.say('snick', { x: h.x + 62, y: -132 }); } } if (!a.go && a.t > 1.15) this.once('past', () => this.say('past')); }
    if (a.p === 'check') { h.x = HOME + FROM * (1 - clamp((a.t - .1) / .5, 0, 1)); if (a.t > 1.2) { this.go('rope'); this.say('ready'); } }
    if (a.p === 'cave') this.stepCave(dt);
    if (a.p === 'rope') {
      const m = h.state === 'move' && h.move; if (!a.cut && m && h.mt >= m.hit[1] - .02) { a.cut = 1; a.ct = a.t; this.say('rope'); this.enter(LIFT + 430); this.say('enter'); }
      if (a.cut && !a.still) { this.fell += 11 * dt; this.gate -= this.fell * dt; if (this.gate <= 0) { this.gate = 0; this.once('shut', () => { a.at = a.t; this.hold(.05); this.say('shut'); }); if (this.fell > .9) this.fell *= -.2; else a.still = 1; } }
      if (a.at && a.t > a.at + .35) this.go('come');
    }
    return dt;
  }

  // ---- what the master does while there is no fight
  stepFoe(f, dt) { if (f.state === 'act') { this.stepAct(f, dt); return; } super.stepFoe(f, dt); }
  walkTo(f, x, v, dt, pose) { const d = x - f.x; if (Math.abs(d) < 4) { f.x = x; return true; } f.dir = Math.sign(d); f.x += Math.sign(d) * Math.min(Math.abs(d), v * dt); f.ph += v * dt / 34; const r = runPose(f.ph, 'knight'), q = { ...r, cr: -4 + Math.abs(Math.sin(f.ph)) * 2.4, ln: .05, fa: r.fa * .74, fb: r.fb * .74, ya: r.ya * .5, yb: r.yb * .5, hx: pose?.hx ?? 10, hy: -50, sa: -40, th: 0, ox: -r.fa * .22, oy: -50 }; this.blend(f, q, dt, 14); return false; }
  stepAct(f, dt) {
    const a = this.act, h = this.host, t = a.t, line = (n, who, d) => this.once(n, () => this.say('line', { n, f: who, d })); f.t += dt; f.ph ||= 0;
    if (a.p === 'rope') { this.walkTo(f, HIS, 560, dt); return; }
    if (a.p === 'come') { const there = this.walkTo(f, HIS, 560, dt); if (!there) { a.t = Math.min(a.t, 0); return; } f.dir = -1; this.blend(f, { ...POINT, hy: 20, sa: 32 }, dt, 9); line('ask', f, 2.3); if (t > .25) this.once('leak', () => this.say('leak')); if (t > 1.5) { this.go('bolt'); this.say('bolt'); } return; }
    if (a.p === 'bolt') { f.dir = -1; this.blend(f, STAND, dt, 6); if (t > .9 && h.state === 'idle') line('yes', h, 2); if (a.yes && t > 1.85) this.go('raise'); return; }
    if (a.p === 'raise') { f.dir = -1; this.blend(f, HIGH, dt, 6); if (t > .68) { this.go('cut'); f.pose = { ...DOWN }; this.branch = .001; this.hold(.14); this.say('cut', { f }); } return; }
    if (a.p === 'cut') { this.blend(f, t < .9 ? DOWN : STAND, dt, t < .9 ? 12 : 5); if (t > .25) this.once('crack', () => this.say('crack')); if (t > .5) this.once('gap', () => { this.gap = .001; this.say('part'); }); if (t > .8) this.once('dark', () => this.say('dark')); if (t > 1.05 && f.armed) { f.armed = 0; this.say('ash', { f }); } if (t > .85) this.once('ring', () => this.ring()); /* first the bell, then the light, and only then I cry out */ if (t > 1.42) this.go('hush'); return; }
    if (a.p === 'hush') { /* the bell hangs over the gate I have shut: I look there first, and only then up to the light */
      if (t < .55) { f.dir = 1; this.blend(f, { ...STAND, hx: 2, hy: -56, ...LOOK }, dt, 6); }
      if (t > .2) this.once('gasp', () => { h.dir = Math.sign(f.x - h.x) || 1; this.say('plead'); }); if (t > .2) line('still', h, 1.5);
      if (t >= .55) { f.dir = -1; if (t < .75) this.blend(f, DRAW, dt, 13); else { if (!f.armed) { f.armed = 1; f.sheath = 1; this.say('draw', { f }); } this.blend(f, a.push && t < a.push + .4 ? SHOVE : { ...STAND, hx: 30, hy: -30, sa: -20 }, dt, a.push ? 24 : 10); } } if (a.push) line('way', f, 2.4);
      if (!a.push && t > 2.2) { line('way', f, 2.4); this.let = false; this.go('stand'); this.say('stand', { f }); return; } /* nobody in his way: nobody to push aside, he goes on with the mountain */
      if (!a.push && t > .9 && f.x - h.x < 112) { a.push = t; this.let = false; if (f.x - h.x < 170) { /* whoever stands in his way is moved aside */ this.set(h, 'idle'); h.pose.rot = 0; h.dir = 1; this.slide = { v: -1750, t: .4, k: 7 }; this.bend(h, 'hurt', .9); this.say('push', { x: h.x + 40 }); } } if (a.push && t > a.push + .5) { this.go('stand'); this.say('stand', { f }); } return;
    }
    if (a.p === 'stand') { /* he raises his sword against the rock that holds the lake, and I am the only one who can step in between */ const X = Math.max(LIFT - 330, h.x + 290); if (!a.up && t < 1.2 && f.x > X + 8) this.walkTo(f, X, 330, dt); else { a.up = 1; f.dir = -1; this.blend(f, HIGH, dt, 6); } this.charge = clamp(t / 5, 0, 1); this.ward = Math.max(this.ward, .29 * clamp(t / .9, 0, 1)); if (h.x > f.x - 236 && t > .25) this.bar(); else if (t > 5) this.flood('stand'); return; }
    if (a.p === 'after') {
      const X = LIFT - 270, near = Math.abs(f.x - h.x) < 100; if (f.x > X + 8 && t > .3 && !this.scene) this.walkTo(f, X, 170, dt); else { f.dir = Math.sign(h.x - f.x) || 1; this.blend(f, near ? { ...LOWER, ln: -.13, hx: 2 } : LOWER, dt, 4); }
      if (t > .4) line('fetch', h, 1.7); if (t > .2) { this.once('lift', () => this.say('lift')); this.gate = clamp((t - .2) / .9, 0, 1); } if (this.scene?.k === 'board') line('dawn', f, 1.9); if (!this.scene && h.x > LIFT - 30) { this.scene = { k: 'board', t: 0, f }; h.inv = 99; h.vx = 0; this.set(h, 'idle'); this.quiet(); this.say('board'); } return;
    }
    if (this.charge) this.charge = 0;
  }
  /** I stand in his way, and the fight begins. */
  bar() { const h = this.host, f = this.master; this.go('duel'); this.charge = 0; f.off = false; this.set(f, 'idle'); f.pcd = .9; f.cd = .9; f.max = KIND.blade.foe.hp * TOUGH; f.hp = f.max; f.balMax = KIND.blade.foe.bal * 2.6; this.fight = true; this.proN = this.reels = 0; h.bal = 0; h.hp = h.max; this.say('duel', { f }); }

  /** His rows are his own. */
  scheme(f, D) { const was = f.was, r = super.scheme(f, D); if (r && f === this.master) { const all = ROWS.filter(q => q !== was); f.pat = f.was = ROWS.includes(was) ? all[Math.floor(this.rnd() * all.length)] : ROWS[0]; } return r; }
  hitFoe(a, f, m) { if (f.off) { if (f.armed && !a.hit.has(f)) { a.hit.add(f); this.contact(a); this.hold(.05); a.vx = -a.dir * 240; this.say('block', { x: f.x + f.dir * 44, f }); if (this.act.p === 'stand') this.bar(); } return; } super.hitFoe(a, f, m); }
  /** He can be stopped, even by a beginner: a blow met in the last moment throws his sword back, and he needs a moment to stand again. */
  hitHost(a, h, m) { const n0 = this.events.length; super.hitHost(a, h, m); if (!this.fight || this.scene || !this.events.slice(n0).some(e => e.type === 'parry')) return; this.set(a, 'idle'); a.pat = null; const n = this.reels = (this.reels || 0) + 1; this.tire(a, Math.max(.1, .56 - .09 * n)); a.pcd = Math.max(.1, .5 - .08 * n); /* every time a little less: he learns me faster than I learn him */ a.vx = -a.dir * 620; a.flinch = .2; this.bend(a, 'hurtUp', .9); this.say('reel', { f: a, x: (a.x + h.x) / 2, dir: h.dir }); }
  proHit(h) { const n = this.proN = (this.proN || 0) + (this.act.t > 7 ? 2 : 1); /* the dam does not wait: after a while he strikes in earnest */ h.hp = Math.min(h.hp, h.max * (LEFT[n - 1] ?? 0)); if (h.state === 'broken') h.bal = 0; if (n > LEFT.length) this.beaten(); }

  // ---- thrown down, and once more in between
  beaten() { const h = this.host, f = this.master; if (!f || this.scene) return; this.finish(f, 0); h.hp = Math.min(h.hp, h.max * .1); this.set(h, 'broken'); h.vx = -h.dir * 340; this.say('hostbroken', { x: h.x, quiet: 1 }); }
  die(f, dir) { if (this.scene) return; this.won1 = true; this.set(f, 'hurt'); f.vx = dir * 420; f.hp = 1; this.finish(f, 1); this.say('broken', { f }); }
  fall() { this.beaten(); }
  finish(f, won) { const h = this.host; this.fight = false; f.off = true; this.shots = []; this.echoes = []; this.scene = { k: won ? 'won' : 'down', t: 0, f }; this.slide = null; h.dir = Math.sign(f.x - h.x) || 1; h.inv = 99; h.pose.rot = 0; this.quiet(); this.say('spared'); }
  /** Nobody stepped in between: the rock opens, the water takes the light. Then the same moment again. */
  flood(from) { this.scene = { k: 'flood', t: 0, f: this.master, from }; this.charge = 0; this.hold(.1); this.quiet(); this.say('cut2', { f: this.master }); }
  retry(from) {
    const h = this.host, f = this.master; this.flow = this.charge = 0; this.drown = false; this.scene = null; f.state = 'act'; f.off = true; f.dir = -1; f.pose = { ...STAND }; f.vx = h.vx = 0; this.quiet(); this.say('again');
    if (from === 'stand') { h.inv = 0; this.set(h, 'idle'); f.x = LIFT - 290; h.x = f.x - 340; h.dir = 1; this.go('stand'); this.let = false; this.act.t = -.4; this.say('stand', { f }); } else { this.scene = { k: 'down', t: 1, f, a: -.4 }; h.pose = { ...KNEEL }; h.x = f.x + 96; h.dir = -1; }
  }
  /** Down into the mountain. */
  ride() { const h = this.host; this.scene = { k: 'ride', t: 0, f: this.master }; h.inv = 99; h.vx = 0; this.set(h, 'idle'); this.gate = 1; this.quiet(); this.say('ride'); }
  stepScene(dt, inp) {
    const c = this.scene, h = this.host;
    const f = c.f || this.master, once = (k, g) => { if (!c[k]) { c[k] = 1; g(); } }, line = (n, who, d) => once(n, () => this.say('line', { n, f: who, d })), slide = () => { for (const q of [h, f]) { q.x += q.vx * dt; q.vx *= Math.exp(-6 * dt); } h.x = clamp(h.x, WEST + 60, LIFT - 120); f.x = clamp(f.x, WEST + 20, LIFT - 90); }; c.t += dt; const t = c.t; if (inp.guardEdge) { this.lone = (this.pressed ?? 9) > .35; /* one press that is meant, not a hail of them */ this.pressed = 0; } else this.pressed = (this.pressed ?? 9) + dt; h.t += dt; f.t += dt; f.state = 'act'; f.pat = null; f.move = null; f.ph ||= 0;
    if (c.k === 'down') { /* he walks past me and raises his sword against the mountain, not against me; I have to throw myself in between */
      slide(); this.blend(h, KNEEL, dt, 9); if (c.a === undefined) { if (t < .55) { this.blend(f, LOWER, dt, 5); return; } const X = clamp(h.x - 96, WEST + 240, LIFT - 330); if (h.x < X + 90) h.x += (X + 96 - h.x) * Math.min(1, dt * 5); if (!this.walkTo(f, X, 420, dt)) return; c.a = 0; }
      f.dir = h.dir = -1; c.a += dt;  this.blend(f, c.a < .25 ? { ...STAND, ...LOOK } : HIGH, dt, 7); this.charge = clamp(c.a / 4, 0, 1); if (c.a > .25) once('rise', () => this.say('rise', { f })); if (c.a > .35 && this.lone && this.pressed < .3) { this.scene = { k: 'clash', t: 0, f, x: f.x - 104, x0: h.x }; this.charge = 0; this.say('swing', { f, heavy: 1 }); return; } if (c.a > 4) this.flood('down'); return;
    }
    const held = at => { /* what I have bought: the last lights on the dam find each other, one after another */ c.w ??= this.ward; this.ward = lerp(c.w, .995, clamp((t - at) / .75, 0, 1)); if (t > at + .75) once('ward', () => { this.ward = 1; this.say('ward'); }); if (t > at + .9) this.after(); };
    if (c.k === 'clash') {
      if (t < .18) { if (inp.guardEdge) c.spam = 1; /* pressed again and again: that stops nobody */ const q = t / .18; h.x = lerp(c.x0, c.x, q * (2 - q)); h.dir = q < .5 ? -1 : 1; this.blend(h, MEET, dt, 30); this.blend(f, STOPPED, dt, 26); return; } if (c.spam) { this.flood('down'); return; } once('hit', () => { h.x = c.x; h.pose = { ...MEET }; f.pose = { ...STOPPED }; this.broke = true; this.hold(.16); h.vx = -560; f.vx = 380; this.say('clash', { x: (c.x + f.x) / 2, h, f }); });
      slide(); const far = t > .75; if (t > .5) once('ring', () => this.ring(.8)); h.dir = far ? -1 : 1; f.dir = -1; this.blend(h, far ? { ...UP, ...LOOK } : t < .55 ? THROWN : KNEEL, dt, far ? 4 : 9); this.blend(f, t < .6 ? THROWN : far ? { ...STAND, ...LOOK } : STAND, dt, t < .6 ? 9 : 5); held(.45); return;
    }
    if (c.k === 'won') { slide(); this.blend(h, { ...this.idle(h) }, dt, 8); this.blend(f, t < .9 ? POSE.broken : { ...STAND, ...LOOK }, dt, 6); if (t > .75) h.dir = f.dir = -1; if (t > .5) once('ring', () => this.ring(.8)); held(.6); return; }
    if (c.k === 'flood') { /* .15 s the rock gives way, by .55 s the water has reached the light, by 1.5 s it is dark */ this.blend(f, DOWN, dt, 24); if (c.from === 'down') this.blend(h, KNEEL, dt, 8); else this.blend(h, { ...UP, cr: 16, ln: .2, hd: -.3 }, dt, 6); this.flow = clamp((t - .15) / .8, 0, 1); if (t > .5) once('drown', () => { this.drown = true; this.say('drown'); }); if (t > 2.15) this.retry(c.from); return; }
    if (c.k === 'board') { h.x += (LIFT + 30 - h.x) * Math.min(1, dt * 9); h.dir = 1; this.blend(h, this.idle(h), dt, 7); for (const q of this.foes) this.stepFoe(q, dt); if (t > .75) this.ride(); return; }
    if (c.k === 'ride') { h.x += (LIFT + 30 - h.x) * Math.min(1, dt * 7); h.dir = 1; this.blend(h, { ...UP, hd: t > .7 ? .22 : -.1 }, dt, 5); this.blend(f, { ...LOWER, ...LOOK }, dt, 3); f.dir = -1; if (t > .25) once('go', () => this.say('sink')); this.sink = t < .25 ? 0 : 90 * (t - .25) ** 2 + 80 * (t - .25); if (t > .7) this.depth += dt * 2.2; if (this.depth > DEEP) this.land(); return; }
    if (c.k === 'spear') { /* his spear against the one who carried our man here. Nothing is asked of me but one press, in the last moment before it comes */
      if (inp.guardEdge && t > 0 && t < 1.32) { c.n = (c.n || 0) + 1; if (c.n === 1 && t > .35 && this.lone) { c.ok = t; c.x0 = h.x; this.say('step2'); } else c.ok = undefined; } const ok = c.ok !== undefined; if (t > 1.2) once('go', () => this.say('thrust'));
      if (ok) { h.dir = -1; h.x = lerp(c.x0, CAVE + AT.me, clamp((t - c.ok) / .2, 0, 1)); this.blend(h, BAT, dt, 26); } else this.blend(h, this.pressed < .25 && t > 0 ? { ...BAT, hy: 0 } : t > .2 ? { ...UP, hd: -.1, ln: -.04 } : UP, dt, 12);
      if (t > 1.32) { if (ok) { this.scene = { k: 'safe', t: 0 }; h.pose = { ...BAT }; h.x = CAVE + AT.me; this.hold(.12); this.say('turned', { x: CAVE + AT.me - 46, h }); return; } once('dead', () => { this.hold(.12); this.say('stab', { x: CAVE + AT.north - 30 }); }); }
      if (t > 2.9) { this.scene = { k: 'spear', t: -.7 }; this.set(h, 'idle'); h.dir = 1; this.say('aim', { again: 1 }); } return;
    }
    if (c.k === 'safe') { /* between my own side and the other one. The spear that was behind me all this time points at me now */
      h.dir = -1; this.blend(h, t < .5 ? BATTED : t < .95 ? { ...READY, sa: 12, cr: 10, fa: 30 } : READY, dt, t < .35 ? 22 : 7); if (t > .55) line('foe', 'guard', 1.8); if (t > .95) once('level', () => this.say('level')); if (t > 2.5) once('end', () => { this.ended = .001; this.say('end'); }); if (this.ended) this.ended += dt;
    }
  }
  /** The floor of the old shaft. */
  land() { const h = this.host; this.scene = null; this.depth = this.sink = 0; this.foes = []; this.bells = []; this.go('cave'); this.cave = { p: 'out', t: 0 }; this.north = 690; h.x = CAVE + 30; h.dir = 1; h.inv = 0; h.vx = 0; this.set(h, 'idle'); this.say('bottom'); }
  /** Someone comes out of the dark with a man on his back, and lays him down. */
  stepCave(dt) {
    const c = this.cave, h = this.host; if (this.scene) return; c.t += dt; if (!c.out && h.x > CAVE + 262) c.out = 1;
    if (c.p === 'out') { if (c.t > .1) this.north = Math.max(AT.north, this.north - 150 * dt); if (this.north <= AT.north) { c.p = 'lay'; c.t = 0; this.say('lay'); } return; }
    if (c.t > 1) this.once('first', () => this.say('line', { n: 'first', f: 'north', d: 2 })); if (!c.out) return; /* he waits until I have come nearer */ if (c.t > 1.6) this.once('grip', () => { this.say('grip'); c.grip = c.t; }); if (c.grip && c.t > c.grip + .45 && (h.state === 'idle' || h.state === 'guard')) { this.scene = { k: 'spear', t: 0 }; this.set(h, 'idle'); h.vx = 0; h.pose.rot = 0; h.dir = 1; this.say('aim'); }
  }
  /** From here on I may go again, while he is still talking. */
  after() { const h = this.host; this.scene = null; this.ward = 1; h.inv = 0; this.set(h, 'idle'); h.dir = 1; this.go('after'); this.say('after'); }
  separate() { if (!this.fight) return; super.separate(); }
  /** Where to look. x: the middle of the picture, z: how near, k: how fast. */
  view() {
    const h = this.host, f = this.master, a = this.act, c = this.scene, mid = f ? (h.x + f.x) / 2 : 0, t = a.t; if (this.phase !== 'play' || a.p === 'rain') return { x: LIFT - 180, z: 1.36, k: 6 }; if (a.p === 'check' || a.p === 'rope') return { x: LIFT - 130, z: 1.46, k: 2.2 }; if (a.p === 'cave') return this.cave.p === 'out' ? { x: CAVE + 322, z: 1.5, k: 3 } : { x: CAVE + 335, z: 1.68, k: 1.9 };
    if (c?.k === 'down') return { x: mid, z: 1.5, k: 3 }; if (c?.k === 'clash' || c?.k === 'won') return c.t < .5 ? { x: mid, z: 1.56, k: 6 } : { x: clamp(mid - 150, 60, 420), z: 1.14, k: 3.4 }; if (c?.k === 'flood') return { x: 430, z: 1, k: 5 }; if (c?.k === 'ride' || c?.k === 'board') return { x: LIFT, z: 1.5 + (c.k === 'ride' ? c.t * .05 : 0), k: 2.6 };
    if (a.p === 'come' || a.p === 'bolt') return { x: LIFT - 265, z: 1.24, k: 3 }; if (a.p === 'raise') return { x: 520, z: 1.2, k: 2.4 }; if (a.p === 'cut') return { x: 440, z: 1, k: t < .3 ? 8 : 2 }; if (a.p === 'hush') return t < .25 ? { x: 660, z: 1.16, k: 3.4 } : { x: clamp(mid + 60, 300, 720), z: 1.3, k: 2.8 };
    if (a.p === 'stand') return { x: clamp(mid, 250, 620), z: 1.22, k: 2.6 }; if (a.p === 'after') return { x: clamp(lerp(h.x, LIFT, .45), 300, LIFT - 40), z: 1.32, k: 2.2 };
    const d = Math.abs(h.x - f.x); return { x: clamp(mid, -60, 640), z: clamp(1.34 - Math.max(0, d - 260) * .0006, 1.12, 1.34), k: 4 }; /* never so near that the dam is lost */
  }
}
/** A player for tests and pictures. o.late: waits too long once at both places where he has to step in. */
export function walker(bot, g, st, dt, skill, o = {}) {
  const i = { mx: 0, atk: 0, hold: 0, guard: 0, guardEdge: 0, roll: 0, swap: 0, q: 0, r: 0, f: 0 }, tap = (k, s) => { st[k] = (st[k] || 0) - dt; if (st[k] < 0) { st[k] = s; return 1; } return 0; }, c = g.scene; if (g.phase !== 'play') return i; if (c?.k === 'flood') st['did' + c.from] = 1;
  if (c?.k === 'down' && c.a > .8 && !(o.late && !st.diddown)) i.guard = i.guardEdge = 1; if (c?.k === 'spear') { if (c.t > 2) st.didspear = 1; if (c.t > .75 && c.t < 1.3 && !(o.late && !st.didspear)) i.guard = i.guardEdge = tap('s', 9); } if (c) return i; const p = g.act.p;
  if (p === 'rain') { i.atk = g.act.t > .6 && !o.late ? tap('n', 9) : 0; return i; } if (p === 'check') return i; if (p === 'bolt') { i.atk = g.act.t > .4 && !o.late ? tap('b', 9) : 0; return i; } if (p === 'hush' && !o.roam) { i.mx = g.act.t > .6 && !g.act.push && !o.late ? 1 : 0; return i; } if (p === 'rope') { i.atk = g.act.t > .4 ? tap('k', 9) : 0; return i; } if (p === 'cave') { i.mx = o.roam ? Math.sin(g.t * 2) > 0 ? 1 : -1 : g.act.t > .5 && !g.cave.out ? 1 : 0; return i; } if (p === 'stand') { if (!(o.late && !st.didstand)) i.mx = g.act.t > .25 ? 1 : 0; return i; } if (p === 'after') { i.mx = g.act.t > .4 ? 1 : 0; return i; }
  if (!g.fight) { if (o.roam) { i.mx = Math.sin(g.t * 2) > 0 ? 1 : -1; i.roll = tap('r', 1.1); i.atk = tap('a', .7); } return i; } return pupil(bot, g, st, dt, skill, false);
}
