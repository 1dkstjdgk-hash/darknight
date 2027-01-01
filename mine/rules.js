// The first minute: two raiders come for my friend and I cut them down, he goes down for one more man, the strongest swordsman splits the mountain he is in, and my broken sword begins to speak. Fighting is the one of the trial ?master (its very first meeting: nobody new can stop that man); what happens around it is here.
import { KIND, MOVES, POSE, P, clamp, lerp, runPose } from '../sim.js';
import { Disciple, pupil } from '../disciple.js';
import { LIFT, WEST, CAVE } from './pit.js';
import { GUARD_MOVES } from './pike.js'; Object.assign(KIND.spear.foe, { moves: GUARD_MOVES, cd: [.2, .55] }); // the watchman: wide blows with the shaft, hardly a thrust
import { ROWS } from './ash.js'; // his cuts: wide ones, as befits a man who splits a mountain
const HOME = LIFT - 372, HIS = LIFT - 228; // where I stand at first, and where he stops: on open ground, not under the tower
Object.assign(KIND.bandit.foe, { guard: 0, moves: ['b1', 'b1 b2'], cd: [.15, .5] }); // the two raiders of the beginning strike, they do not block
/** How far to the right the duel may go: the legs of the tower must not stand behind two swords. */
const WALL = LIFT - 205;
/** Down below: where the guard, I, and the northerner are when the spear comes. */
export const AT = { guard: 93, me: 318, north: 512 };

const STAND = P({ cr: -7, ln: -.04, hx: 12, hy: -50, sa: -41, th: 0, ox: -6, oy: -52, fa: 10, fb: -13, hd: .05 }), HIGH = P({ cr: 12, ln: -.16, hx: 4, hy: 58, sa: 118, th: 1, fa: 34, fb: -40, hd: -.22 }), DOWN = P({ cr: 26, ln: .42, hx: 40, hy: -34, sa: -34, th: 1, fa: 50, fb: -46, hd: .1 });
const HEED = P({ cr: -2, ln: .1, hx: 40, hy: 22, sa: 78, th: 0, ox: -10, oy: -46, fa: 20, fb: -18, hd: .02 }), DRAW = P({ cr: 10, ln: .05, hx: -16, hy: -38, sa: 168, th: 0, ox: 12, oy: -40, fa: 30, fb: -30 }), LOWER = P({ cr: -7, ln: .0, hx: 12, hy: -52, sa: -40, th: 0, ox: -4, oy: -52, fa: 10, fb: -14, hd: .16 }), UP = P({ cr: -3, ln: .03, hx: 12, hy: -52, sa: -36, th: 0, ox: -8, oy: -52, fa: 12, fb: -14, hd: .04 }), KNEEL = P({ cr: 46, ln: .36, hx: 30, hy: -34, sa: -62, th: 1, fa: 30, fb: -34, hd: .2 });
const MEET = P({ cr: 24, ln: .3, hx: 46, hy: 34, sa: 66, th: 1, fa: 52, fb: -48, hd: -.2 }), STOPPED = P({ cr: 20, ln: .26, hx: 46, hy: 40, sa: 62, th: 1, fa: 44, fb: -44, hd: .05 }), THROWN = P({ cr: 20, ln: -.34, hx: 26, hy: -20, sa: 20, th: 0, ox: -34, oy: -10, fa: 36, fb: -44, hd: -.2 }), LOOK = { hd: -.34, ln: -.05 }, SKY = P({ cr: 5, ln: -.07, hx: 22, hy: -36, sa: -14, th: 0, ox: -14, oy: -44, fa: 20, fb: -20, hd: -.4 }), BAT = P({ cr: 24, ln: .16, hx: 42, hy: -34, sa: 52, th: 1, fa: 42, fb: -46, hd: -.05 }), BATTED = P({ cr: 14, ln: -.1, hx: 30, hy: 62, sa: 112, th: 1, fa: 40, fb: -42, hd: -.1 }), READY = P({ cr: 17, ln: .13, hx: 36, hy: -24, sa: 32, th: 1, fa: 46, fb: -38, hd: -.02 }), SHOVE = P({ cr: 14, ln: .24, hx: 62, hy: -20, sa: 84, th: 1, fa: 40, fb: -36 });
const PRESSED = P({ cr: 42, ln: .2, hx: 40, hy: 30, sa: 58, th: 1, fa: 42, fb: -44, hd: -.3 }), OFFER = P({ cr: 6, ln: .1, hx: 46, hy: -18, sa: 6, th: 0, ox: -10, oy: -46, fa: 26, fb: -24, hd: -.02 }), DOWNED = P({ cr: 58, ln: -.12, hx: 20, hy: -44, sa: -30, th: 0, ox: -26, oy: -50, fa: 40, fb: -30, hd: .12 });
/** Every word of it. soft and good are spoken by swords, and nobody says so. */
export const LINES = { more: '한 명만 더 데려올게.', still: '솔이가 아직 안에 있어요!', into: '굴까지 막아야겠어.', way: '봤다. 비켜.', soft: '손에 힘 좀 빼.', teacher: '……스승님?', hurry: '가서 데려와.', who: '불 흔든 게…… 너야?', out: '얘가 날 꺼내 줬어.', blade: '내 칼이 얘도 데려가래.', foe: '야, 쟤 적이잖아!', know: '알아.', good: '힘 빼니까 되지?' };
/** How much life is left after each blow that gets through in the duel; the last one throws me down. */
const DEEP = 3.5, LEFT = [.8, .56, .34, .15], TOUGH = 1.8;
/** When he stops waving, when he is in the yard, and when he has to stand there. */
const SINKS = .75, ENTER = .42;

export class Mine extends Disciple {
  constructor(seed = 1) {
    super(seed); this.plan = [{ ...this.plan[0], x: 560, pro: 1, strong: 0, left: [] }]; this.wave = 0; this.fight = false; this.sword.free = false; this.lineage = [{ kind: 'hero0', part: 0, kills: 0, t: 0 }]; this.act = { p: 'raid', t: 0 }; this.gap = this.branch = this.low = this.ended = this.flow = this.charge = this.sink = this.depth = this.cross = this.blue = 0; /* low: how far down the cage is without me */ this.torch = .34; this.broke = this.buried = this.two = false; this.mercy = 0; const h = this.host; h.x = HOME; h.dir = -1; h.armed = 1; h.pose = { ...this.idle(h) }; this.raider(1, HOME - 196);
  }
  /** Outside the fight he does not stand like a fighter. */
  idle(f) {
    if (!f.host || this.fight || !this.act) return super.idle(f); const { p, t } = this.act; if (this.phase !== 'play') return UP;
    return p === 'cave' && this.cave?.heed > 0 ? HEED : UP;
  }
  /** Two of the other side, one after the other: the first falls to whoever clicks, the second strikes first and can be stopped. */
  raider(n, x) { const f = this.make('bandit', x, false); Object.assign(f, { n, who: 'north', armed: 1, len: 108, mark: 1, dir: 1, cuts1: 0, cd: n === 1 ? .9 : .05, ease: .9, pose: { ...POSE.guard } }); f.hp = f.max = n === 1 ? 60 : 72; this.raid = n; this.foes.push(f); return f; }
  /** The first click is the first cut already, and he runs right into it. */
  begin() { this.phase = 'play'; this.t = 0; this.fight = true; this.buf.atk = .3; this.foes[0].rush = .24; this.say('play'); this.say('raid'); }
  go(p) { this.act = { p, t: 0, was: this.act }; this.say('act', { p }); }
  once(k, f) { if (!this.act[k]) { this.act[k] = 1; f(); } }
  /** Nobody comes in waves here; there are only the edges of the yard, the gate, and him. */
  waves() {
    if (this.two) { const h = this.host, f = this.watch; /* he never gets past me: whom I stand for is behind me all the time */ const gap = 104 - (f.x < h.x ? h.x - f.x : 0); if (gap > 0) { f.x -= gap * .5; h.x += gap * .5; } f.x = clamp(f.x, CAVE + 50, CAVE + 300); h.x = clamp(h.x, f.x + 84, CAVE + 415); this.right = 1e5; return; }
    if (this.act.p === 'cave') { const c = this.cave; this.right = CAVE + 328; this.host.x = clamp(this.host.x, CAVE + (c.out ? 250 : -30), this.right); return; }
    if (this.act.p === 'raid') {
      const h = this.host, f = this.foes.find(q => q.n === this.raid); h.x = clamp(h.x, 350, LIFT - 300); this.right = LIFT - 300; for (const q of this.foes) if (q.state !== 'dead') q.x = clamp(q.x, -420, LIFT - 250);
      if (!f || f.state === 'dead') { this.lull = (this.lull || 0) + this.real; if (this.raid === 1 && this.lull > .45) { const g = this.raider(2, Math.max(-380, h.x - 620)); this.lull = 0; this.say('second', { f: g }); } else if (this.raid === 2 && this.lull > .05) { this.fight = false; h.hp = h.max; this.go('leave'); this.say('leave'); } } return;
    }
    const h = this.host, f = this.master, p = this.act.p, right = p === 'leave' && !(f && this.act.t > 1.6) ? LIFT - 150 : p === 'after' ? this.low < .12 ? LIFT : LIFT - 104 : this.fight ? WALL : Math.min(f ? f.x - (p === 'stand' || p === 'hush' && this.act.t > .3 ? 84 : 190) : 9999, LIFT - 150); h.x = Math.max(h.x, WEST + 60); if (h.x > right) h.x = p === 'leave' || p === 'raise' ? Math.max(right, h.x - 560 * this.real) : right; /* he comes, and one makes room for him */ this.right = right; if (f && p !== 'leave') f.x = clamp(f.x, WEST + 20, this.fight ? WALL + 30 : LIFT - 90);
    if (this.fight && !this.foes.includes(f)) this.fight = false;
  }
  /** For tests: starts at a later place. */
  jump(p) {
    this.foes = []; this.fight = false; const h = this.host, f = this.enter(HIS); this.buf.atk = 0; this.events.length = 0; h.x = HIS - 360; f.state = 'act'; f.dir = -1; f.armed = +(p !== 'hush'); f.sheath = 1; this.torch = 1; this.low = 1; this.branch = 9; this.gap = .99; this.cross = .35; this.go(['hush', 'stand', 'after'].includes(p) ? p : 'duel');
    if (p === 'duel') { h.x = f.x - 200; this.bar(); } if (p === 'down' || p === 'won') { h.x = f.x - 130; this.finish(f, p === 'won'); } if (p === 'after') { this.broke = true; this.blue = 1; } if (p === 'cave' || p === 'spear' || p === 'two') { this.broke = true; this.land(); if (p !== 'cave') { this.cave.out = 1; this.cave.p = 'lay'; this.cave.t = 2.4; h.x = CAVE + 262; this.north = AT.north; } if (p === 'two') { h.x = CAVE + AT.me; this.cave.grip = 1; this.begin2(); } } if (p === 'ride') { this.broke = true; this.low = 0; h.x = LIFT; this.ride(); }
  }
  enter(x) { const f = this.master = this.make('blade', x, false); Object.assign(f, { above: 1, strong: 1, lives: 1, all: 1, phase: 1, off: true, armed: 1, sheath: 2, dir: -1, pose: { ...STAND }, state: 'act' }); this.foes.push(f); return f; }

  update(real, inp) {
    const A = this.act; this.real = real;
    if (A.p === 'cave' && !this.cave.out) inp = { ...inp, mx: this.act.t > .25 ? Math.max(0, inp.mx) : 0, atk: 0, roll: 0 }; /* nothing but out of the cage, towards the light */
    if (A.p === 'cave' && this.cave.grip && !this.two) inp = { ...inp, atk: 0, roll: 0 };
    if (A.p === 'hush' && A.push) { if (!(inp.mx > 0)) this.let = true; inp = { ...inp, mx: Math.min(0, inp.mx), atk: 0, roll: 0 }; }
    if (A.p === 'stand' && !this.let) { if (inp.atk || !(inp.mx > 0) || A.t > .55) this.let = true; else inp = { ...inp, mx: Math.min(0, inp.mx) }; } /* a key still held from before counts only after a moment, when it has been seen that he raises his sword */
    if (!this.fight && inp.mx > 0 && this.host.x > (this.right ?? 9999) - 2) inp = { ...inp, mx: 0 }; /* nobody runs on the spot against a shut gate */
    inp = this.patient(inp); const dt = super.update(real, inp); if (!dt || this.phase !== 'play') return dt; const h = this.host; for (const f of this.foes) { if (f.state !== 'move' || !f.move?.heavy || !f.warned) f.redT = undefined; else f.redT ??= this.t; } if (h.state === 'roll' && !h.rolling) h.rolledT = this.t; h.rolling = h.state === 'roll';
    if (this.branch) this.branch += dt; if (this.fell) this.fell += dt; if (this.gap) this.gap = Math.min(1, this.gap + dt / 2.5); const a = this.act; a.t += dt; this.torch = Math.min(1, this.torch + dt * .11); /* they come over the mountain; cut off, they climb round the rocks */ if (this.gap > .3) { const most = a.p === 'hush' ? .5 : a.p === 'stand' ? .55 : a.p === 'duel' ? .9 : 1; this.cross = Math.min(Math.max(most, this.cross), this.cross + dt * (a.p === 'duel' ? .025 : .3)); }
    if (a.p === 'leave') { if (a.t > .08) this.once('more', () => this.say('line', { n: 'more', f: 'sol', d: 1.7 })); if (a.t > SINKS) { this.once('sinks', () => this.say('sinks')); this.low = clamp((a.t - SINKS) / 1.05, 0, 1); } if (a.t > ENTER && !this.master) { this.enter(LIFT + 430); this.say('enter'); } }
    if (this.low > 0 && (a.p === 'raise' || a.p === 'cut')) this.low = Math.min(1, this.low + dt / 1.05); /* the cage goes on sinking while he lifts his sword */
    if (a.p === 'cave') this.stepCave(dt);
    return dt;
  }

  // ---- what the master does while there is no fight
  stepFoe(f, dt) { if (f.rush > 0) { f.rush -= dt; const d = this.host.x - f.x; f.dir = Math.sign(d) || 1; if (Math.abs(d) > 100) f.x += f.dir * Math.min(Math.abs(d) - 100, 900 * dt); this.blend(f, HIGH, dt, 16); return; } if (f.state === 'act') { this.stepAct(f, dt); return; } super.stepFoe(f, dt); }
  walkTo(f, x, v, dt, pose) { const d = x - f.x; if (Math.abs(d) < 4) { f.x = x; return true; } f.dir = Math.sign(d); f.x += Math.sign(d) * Math.min(Math.abs(d), v * dt); f.ph += v * dt / 34; const r = runPose(f.ph, 'knight'), q = { ...r, cr: -4 + Math.abs(Math.sin(f.ph)) * 2.4, ln: .05, fa: r.fa * .74, fb: r.fb * .74, ya: r.ya * .5, yb: r.yb * .5, hx: pose?.hx ?? 10, hy: -50, sa: -40, th: 0, ox: -r.fa * .22, oy: -50 }; this.blend(f, q, dt, 14); return false; }
  stepAct(f, dt) {
    const a = this.act, h = this.host, t = a.t, line = (n, who, d) => this.once(n, () => this.say('line', { n, f: who, d })); f.t += dt; f.ph ||= 0;
    if (a.p === 'leave') { /* he comes running, past the shaft in which the cage has just gone down */ if (this.walkTo(f, HIS, 640, dt)) { f.dir = -1; this.blend(f, { ...STAND, hd: -.2 }, dt, 10); if (t > 1.48) this.go('raise'); } return; }
    if (a.p === 'raise') { f.dir = -1; this.blend(f, HIGH, dt, 6); if (t > .44) { this.go('cut'); f.pose = { ...DOWN }; this.branch = .001; this.bodies = []; this.foes = [f]; /* nobody lies where the two of us are going to stand */ this.hold(.14); this.say('cut', { f }); } return; }
    if (a.p === 'cut') { this.blend(f, t < .9 ? DOWN : STAND, dt, t < .9 ? 12 : 5); if (t > .25) this.once('crack', () => this.say('crack')); if (t > .5) this.once('gap', () => { this.gap = .001; this.say('part'); }); if (t > .8) this.once('dark', () => this.say('dark')); if (t > 1.05 && f.armed) { f.armed = 0; this.say('ash', { f }); } if (t > .95) this.once('seen', () => this.say('seen')); /* first the light with the yellow cloth, and only then I cry out */ if (t > 1.18) this.go('hush'); return; }
    if (a.p === 'hush') {
      /* he has seen the light as well, and his next sword is already going up when I cry out */
      if (t > .2) this.once('gasp', () => { h.dir = Math.sign(f.x - h.x) || 1; }); if (t > .9) line('into', f, 1.7); if (t > 2.5) this.once('cry', () => this.say('plead')); if (t > 2.6) line('still', h, 1.9);
      f.dir = -1; if (t < .2) this.blend(f, DRAW, dt, 16); else { if (!f.armed) { f.armed = 1; f.sheath = 1; this.say('draw', { f }); } this.blend(f, a.push && t < a.push + .4 ? SHOVE : HIGH, dt, a.push ? 24 : 7); this.charge = a.push ? 0 : .5; } if (a.push) line('way', f, 1.9);
      if (!a.push && t > 5.8) { line('way', f, 1.9); this.let = false; this.go('stand'); this.say('stand', { f }); return; } /* nobody in his way: nobody to push aside, he goes on with the mountain */
      if (!a.push && t > 4.2 /* my words are read to the end, however fast I ran */ && f.x - h.x < 112) { a.push = t; this.let = false; if (f.x - h.x < 170) { /* whoever stands in his way is moved aside */ this.set(h, 'idle'); h.pose.rot = 0; h.dir = 1; this.slide = { v: -1750, t: .4, k: 7 }; this.bend(h, 'hurt', .9); this.say('push', { x: h.x + 40 }); } } if (a.push && t > a.push + .5) { this.go('stand'); this.say('stand', { f }); } return;
    }
    if (a.p === 'stand') { /* the torches come round the rocks: he raises his sword once more, and I am the only one who can step in between */ const X = Math.max(LIFT - 330, h.x + 290); if (!a.up && t < 1.2 && f.x > X + 8) this.walkTo(f, X, 330, dt); else { a.up = 1; f.dir = -1; this.blend(f, HIGH, dt, 6); } this.charge = clamp(t / 5, 0, 1); if (h.x > f.x - 236 && t > .25) this.bar(); else if (t > 5) this.flood('stand'); return; }
    if (a.p === 'after') {
      /* he looks at the sword, not at me. Then the arrows come again, and he turns his back on me to cut them down */
      const cover = t > 1.5; if (!cover) { f.dir = Math.sign(h.x - f.x) || 1; this.blend(f, this.won1 ? { ...KNEEL, hd: .02 } : { ...LOWER, ln: .16, hd: .24 }, dt, 6); } else { f.dir = 1; const u = (t - 1.5) % .62, n = Math.floor((t - 1.5) / .62); this.blend(f, u < .3 ? { ...HIGH, hd: -.3 } : DOWN, dt, u < .3 ? 12 : 30); if (u > .33 && a.n !== n) { a.n = n; this.say('cover', { x: f.x + 84, y: -150, f }); } }
      if (t > 1) this.once('fell', () => { this.fell = .001; this.say('fell'); }); if (t > .9) this.once('volley', () => this.say('volley')); if (t > .08) { this.once('lift', () => this.say('lift')); this.low = Math.min(this.low, 1 - clamp((t - .08) / .85, 0, 1)); } if (t > .85) this.once('where', () => this.say('where')); /* first what he says, then what to do */ if (this.fell > .55) line('hurry', f, 1.7); if (!this.scene && h.x > LIFT - 30) { this.scene = { k: 'board', t: 0, f }; h.inv = 99; h.vx = 0; this.set(h, 'idle'); this.quiet(); this.say('board'); } return;
    }
    if (this.charge) this.charge = 0;
  }
  /** I stand in his way, and the fight begins. */
  bar() { const h = this.host, f = this.master; this.go('duel'); this.charge = 0; f.off = false; this.set(f, 'idle'); f.pcd = .9; f.cd = .9; f.max = KIND.blade.foe.hp * TOUGH; f.hp = f.max; f.balMax = KIND.blade.foe.bal * 2.6; this.fight = true; this.proN = this.reels = 0; h.bal = 0; h.hp = h.max; this.say('duel', { f }); }

  /** A cut clicked while my guard is up against a blow that is already falling waits for the clash; it does not take my own guard down. */
  patient(inp) {
    const f = this.foes.find(q => q.state !== 'dead'), on = this.fight && !this.scene && this.sharpT > 0 && this.rt - this.pressT < .6 && f?.state === 'move' && f.warned && !f.move.heavy && f.mt < f.move.hit[1] && !f.hit.has(this.host); if (!this.fight) this.wish = 0;
    if (on) { if (inp.atk) { this.wish = 1; inp = { ...inp, atk: 0 }; } } else if (this.wish) { this.wish = 0; inp = { ...inp, atk: 1 }; } return inp;
  }
  /** His rows are his own. */
  scheme(f, D) { const was = f.was, r = super.scheme(f, D); if (r && f === this.master) { const all = ROWS.filter(q => q !== was); f.pat = f.was = ROWS.includes(was) ? all[Math.floor(this.rnd() * all.length)] : ROWS[0]; } return r; }
  hitFoe(a, f, m) { if (f.n) { /* two cuts for the first, four for the second; once his blow has been stopped, one. The second one turns everything away until he has struck himself: whoever only clicks learns here that there is something else */ if (f.n === 2 && !f.struck1 && f.state !== 'broken') { a.hit.add(f); this.contact(a); a.vx = -a.dir * 200; this.hold(.05); f.cd = Math.min(f.cd, .05); this.say('block', { x: f.x + f.dir * 40, f }); return; } if (f.state !== 'broken') { const most = f.n === 1 ? 2 : 4; f.cuts1++; f.hp = f.open || f.cuts1 >= most ? 1 : Math.max(f.hp, 40); } super.hitFoe(a, f, m); return; } if (f === this.watch) { /* what is left of my sword does little; the blue blade does it */ super.hitFoe(a, f, /^w/.test(a.name) ? { ...m, dmg: m.dmg * 1.25 } : a.name === 'kill' ? m : { ...m, dmg: m.dmg * .18, bal: m.bal * .25 }); return; } if (f.off) { if (f.armed && !a.hit.has(f)) { a.hit.add(f); this.contact(a); this.hold(.05); a.vx = -a.dir * 240; this.say('block', { x: f.x + f.dir * 44, f }); if (this.act.p === 'stand') this.bar(); } return; } super.hitFoe(a, f, m); }
  /** He can be stopped, even by a beginner: a blow met in the last moment throws his sword back, and he needs a moment to stand again. */
  hitHost(a, h, m) { /* whoever rolls once the red light has been seen is out of its way, however quick he was */ if (m.heavy && !a.hit.has(h) && a.redT !== undefined && (h.rolledT ?? -9) >= a.redT - .03) { a.hit.add(h); this.say('evade', { x: h.x }); this.slow = .22; this.slowK = .4; return; } const n0 = this.events.length; super.hitHost(a, h, m); if (a.n) { a.struck1 = 1; if (this.events.slice(n0).some(e => e.type === 'parry' || e.type === 'block' && this.sharpT > 0 && h.guardT < .6 /* one press that came too soon is good enough here, a hail of them is not */)) { a.hp = Math.min(a.hp, 10); a.open = 1; a.queue = []; this.crack(a); this.say('opened', { f: a }); } return; } if (this.two || !this.fight || this.scene) return; /* he never tires, and my arms do: it cannot go on for ever */ if (this.act.t > 15 && this.events.slice(n0).some(e => e.type === 'block' || e.type === 'parry')) { h.hp -= h.max * .05; if (h.hp < h.max * .12) { this.beaten(); return; } } if (!this.events.slice(n0).some(e => e.type === 'parry')) return; this.set(a, 'idle'); a.pat = null; const n = this.reels = (this.reels || 0) + 1; this.tire(a, Math.max(.1, .56 - .09 * n)); a.pcd = Math.max(.1, .5 - .08 * n); /* every time a little less: he learns me faster than I learn him */ a.vx = -a.dir * 620; a.flinch = .2; this.bend(a, 'hurtUp', .9); this.say('reel', { f: a, x: (a.x + h.x) / 2, dir: h.dir }); }
  proHit(h) { if (this.raid && !this.master) { h.hp = Math.min(h.hp, Math.max(h.max * .3, h.hp - 15)); if (h.state === 'broken') { h.bal = 0; this.set(h, 'idle'); } return; } const n = this.proN = (this.proN || 0) + (this.act.t > 7 ? 2 : 1); /* the torches do not wait: after a while he strikes in earnest */ h.hp = Math.min(h.hp, h.max * (LEFT[n - 1] ?? 0)); if (h.state === 'broken') h.bal = 0; if (n > LEFT.length) this.beaten(); }

  // ---- thrown down, and once more in between
  beaten() { const h = this.host, f = this.master; if (!f || this.scene) return; this.finish(f, 0); h.hp = Math.min(h.hp, h.max * .1); this.set(h, 'broken'); h.vx = -h.dir * 340; this.say('hostbroken', { x: h.x, quiet: 1 }); }
  die(f, dir) { if (f.n) { if (f.state !== 'dead') super.die(f, dir, 1); return; } if (this.scene) return; if (f === this.watch) { this.spare(f, dir); return; } this.won1 = true; this.set(f, 'hurt'); f.vx = dir * 420; f.hp = 1; this.finish(f, 1); this.say('broken', { f }); }
  fall(a) { if (this.two) this.lost(a); else this.beaten(); }
  finish(f, won) { const h = this.host; this.fight = false; f.off = true; this.shots = []; this.echoes = []; this.scene = { k: won ? 'won' : 'down', t: 0, f }; this.slide = null; h.dir = Math.sign(f.x - h.x) || 1; h.inv = 99; h.pose.rot = 0; this.quiet(); this.say('spared'); }
  /** Nobody stepped in between: the second cut brings the rocks down on the light. Then the same moment again. */
  flood(from) { this.scene = { k: 'flood', t: 0, f: this.master, from }; this.charge = 0; this.hold(.1); this.quiet(); this.say('cut2', { f: this.master }); }
  retry(from) {
    const h = this.host, f = this.master; this.flow = this.charge = 0; this.buried = false; this.scene = null; f.state = 'act'; f.off = true; f.dir = -1; f.pose = { ...STAND }; f.vx = h.vx = 0; this.quiet(); this.say('again');
    if (from === 'stand') { h.inv = 0; this.set(h, 'idle'); f.x = LIFT - 290; h.x = f.x - 340; h.dir = 1; this.go('stand'); this.let = false; this.act.t = -.4; this.say('stand', { f }); } else { this.scene = { k: 'down', t: 1, f, a: -.4 }; h.pose = { ...KNEEL }; h.x = f.x + 96; h.dir = -1; }
  }

  // ---- the second fight: one of my own side, and the first one I can win. The blue blade is there only when a blow is met exactly
  begin2() {
    const h = this.host, f = this.watch = this.make('spear', CAVE + 104, false); this.foes = [f]; this.scene = null; this.two = this.fight = true; this.plan[0].pro = 0; Object.assign(f, { dir: 1, who: 'guard', cd: .75, ease: 1.15 * .75 ** this.mercy }); f.hp = f.max = KIND.spear.foe.hp * 1.05 * .85 ** this.mercy; f.balMax = KIND.spear.foe.bal * 1.5; h.hp = h.max; h.bal = 0; h.inv = 0; h.dir = -1; this.soul = 0; this.set(h, 'idle'); this.shots = []; this.say('duel2', { f });
  }
  /** His first blows are all such that can be stopped: that is what I have just been told. The red one comes later. */
  start(f, n) { if (f === this.watch && MOVES[n]?.heavy && (f.rows = f.rows || 0) < 2) { n = 'v1'; f.queue = []; } if (f === this.watch) f.rows = (f.rows || 0) + 1; return super.start(f, n); }
  /** Thrown down by him: the same fight again, and he strikes a little less hard. */
  lost(a) { const h = this.host; this.mercy++; this.fight = false; this.scene = { k: 'lost', t: 0, f: this.watch }; h.hp = 1; this.set(h, 'broken'); h.vx = a.dir * 300; h.inv = 99; this.quiet(); this.say('lost', { x: h.x }); }
  spare(f, dir) { const h = this.host; this.fight = false; this.scene = { k: 'spare', t: 0, f }; f.hp = 1; f.dir = -dir; f.vx = dir * 900; h.vx = -dir * 240; h.inv = 99; h.pose.rot = 0; this.slide = null; this.quiet(); this.say('spare', { f, dir }); }
  /** Down into the mountain. */
  ride() { const h = this.host; this.scene = { k: 'ride', t: 0, f: this.master }; h.inv = 99; h.vx = 0; this.set(h, 'idle'); this.low = 0; this.quiet(); this.say('ride'); }
  stepScene(dt, inp) {
    const c = this.scene, h = this.host;
    const f = c.f || this.master, once = (k, g) => { if (!c[k]) { c[k] = 1; g(); } }, line = (n, who, d) => once(n, () => this.say('line', { n, f: who, d })), slide = () => { for (const q of [h, f]) { q.x += q.vx * dt; q.vx *= Math.exp(-6 * dt); } const [a, b] = this.two ? [CAVE - 20, CAVE + 400] : [WEST + 60, WALL]; h.x = clamp(h.x, a, b); f.x = clamp(f.x, a - 40, b + 30); }; c.t += dt; const t = c.t; if (inp.guardEdge) { this.lone = (this.pressed ?? 9) > .35; /* one press that is meant, not a hail of them */ this.pressed = 0; } else this.pressed = (this.pressed ?? 9) + dt; h.t += dt; f.t += dt; f.state = 'act'; f.pat = null; f.move = null; f.ph ||= 0;
    if (c.k === 'down') { /* he walks past me and raises his sword against the mountain, not against me; I have to throw myself in between */
      slide(); this.blend(h, KNEEL, dt, 9); if (c.a === undefined) { if (t < .55) { this.blend(f, LOWER, dt, 5); return; } const X = clamp(h.x - 96, WEST + 240, LIFT - 330); if (h.x < X + 90) h.x += (X + 96 - h.x) * Math.min(1, dt * 5); if (!this.walkTo(f, X, 420, dt)) return; c.a = 0; }
      f.dir = h.dir = -1; c.a += dt;  this.blend(f, c.a < .25 ? { ...STAND, ...LOOK } : HIGH, dt, 7); this.charge = clamp(c.a / 4, 0, 1); if (c.a > .25) once('rise', () => this.say('rise', { f })); if (c.a > .35 && this.lone && this.pressed < .3) { this.scene = { k: 'clash', t: 0, f, x: f.x - 104, x0: h.x }; this.charge = 0; this.say('swing', { f, heavy: 1 }); return; } if (c.a > 4) this.flood('down'); return;
    }
    if (c.k === 'clash') { /* my sword breaks, and he presses me down. Then somebody speaks out of what is left of it, and the blue blade throws him back */
      if (t < .18) { if (inp.guardEdge) c.spam = 1; /* pressed again and again: that stops nobody */ const q = t / .18; h.x = lerp(c.x0, c.x, q * (2 - q)); h.dir = q < .5 ? -1 : 1; this.blend(h, MEET, dt, 30); this.blend(f, STOPPED, dt, 26); return; } if (c.spam) { this.flood('down'); return; } once('hit', () => { h.x = c.x; h.pose = { ...MEET }; f.pose = { ...STOPPED }; this.broke = true; this.blue = .3; this.hold(.16); this.say('clash', { x: (c.x + f.x) / 2, h, f }); });
      slide(); h.dir = 1; f.dir = -1; if (t < 1.25) { const sway = Math.sin(t * 31) * 1.5; this.blend(h, { ...PRESSED, hy: 30 + sway }, dt, 7); this.blend(f, { ...STOPPED, cr: 26, ln: .38, hy: 30 + sway, hd: t > .7 ? .3 : .05 }, dt, 7); if (t > .2) { once('wake', () => this.say('wake', { h })); this.blue = Math.min(.72, this.blue + dt * 2); } if (t > .55) line('soft', 'mine', 1.5); return; }
      once('burst', () => { this.blue = 1; this.hold(.12); f.vx = 760; h.vx = -60; this.say('blue', { x: (h.x + f.x) / 2, h, f }); }); this.blend(h, t < 1.6 ? BATTED : { ...OFFER, hy: 4, sa: 30 }, dt, t < 1.6 ? 24 : 8); this.blend(f, t < 1.6 ? THROWN : { ...LOWER, ln: .1, hd: .3 }, dt, t < 1.6 ? 16 : 9); if (t > 1.62) line('teacher', f, 1.75); if (t > 1.9) this.after(); return;
    }
    if (c.k === 'won') { const gap = 200 - Math.abs(f.x - h.x), sd = Math.sign(f.x - h.x) || 1; if (gap > 0) { f.x += sd * Math.min(gap, 420 * dt) * .6; h.x -= sd * Math.min(gap, 420 * dt) * .6; } slide(); f.dir = Math.sign(h.x - f.x) || -1; this.blend(h, { ...OFFER, hx: 34, hy: -8, sa: 72 }, dt, 8); this.blend(f, t < .7 ? POSE.broken : { ...KNEEL, hd: .02 }, dt, 6); if (t > .5) { once('burst', () => { this.blue = 1; this.say('blue', { x: h.x + h.dir * 70, h, f, calm: 1 }); }); line('soft', 'mine', 1.3); } if (t > 1.9) line('teacher', f, 1.75); if (t > 2.15) this.after(); return; }
    if (c.k === 'flood') { /* .15 s the rock gives way, by .6 s it has closed over the light, by 1.5 s it is dark */ this.blend(f, DOWN, dt, 24); if (c.from === 'down') this.blend(h, KNEEL, dt, 8); else this.blend(h, { ...UP, cr: 16, ln: .2, hd: -.3 }, dt, 6); this.flow = clamp((t - .15) / .8, 0, 1); if (t > .45) once('bury', () => { this.buried = true; this.say('bury'); }); if (t > 2.15) this.retry(c.from); return; }
    if (c.k === 'board') { h.x += (LIFT + 30 - h.x) * Math.min(1, dt * 9); h.dir = 1; this.blend(h, this.idle(h), dt, 7); for (const q of this.foes) this.stepFoe(q, dt); if (t > .75) this.ride(); return; }
    if (c.k === 'ride') { h.x += (LIFT + 30 - h.x) * Math.min(1, dt * 7); h.dir = 1; this.blend(h, { ...UP, hd: t > .7 ? .22 : -.1 }, dt, 5); this.blend(f, { ...LOWER, ...LOOK }, dt, 3); f.dir = -1; if (t > .25) once('go', () => this.say('sink')); this.sink = t < .25 ? 0 : 90 * (t - .25) ** 2 + 80 * (t - .25); if (t > .7) this.depth += dt * 2.2; if (this.depth > DEEP) this.land(); return; }
    if (c.k === 'spear') { if (t > .28 && !c.ok) line('foe', 'guard', 1.4); /* his spear against the one who carried our man here. Nothing is asked of me but one press, in the last moment before it comes */
      if (inp.guardEdge && t > 0 && t < 1.32) { c.n = (c.n || 0) + 1; if (c.n === 1 && t > .35 && this.lone) { c.ok = t; c.x0 = h.x; this.say('step2'); } else c.ok = undefined; } const ok = c.ok !== undefined; if (t > 1.2) once('go', () => this.say('thrust'));
      if (ok) { h.dir = -1; h.x = lerp(c.x0, CAVE + AT.me, clamp((t - c.ok) / .2, 0, 1)); this.blend(h, BAT, dt, 26); } else this.blend(h, this.pressed < .25 && t > 0 ? { ...BAT, hy: 0 } : t > .2 ? { ...UP, hd: -.1, ln: -.04 } : UP, dt, 12);
      if (t > 1.32) { if (ok) { this.scene = { k: 'safe', t: 0 }; h.pose = { ...BAT }; h.x = CAVE + AT.me; this.hold(.12); this.say('turned', { x: CAVE + AT.me - 46, h }); return; } once('dead', () => { this.hold(.12); this.say('stab', { x: CAVE + AT.north - 30 }); }); }
      if (t > 2.9) { this.scene = { k: 'spear', t: -.7 }; this.set(h, 'idle'); h.dir = 1; this.say('aim', { again: 1 }); } return;
    }
    if (c.k === 'safe') { /* between my own side and the other one */
      h.dir = -1; this.blend(h, t < .5 ? BATTED : READY, dt, t < .35 ? 22 : 7); if (t > .55) line('know', h, 1.1); if (t > .9) once('level', () => this.say('level')); if (t > 1.55) this.begin2(); return;
    }
    if (c.k === 'lost') { slide(); this.blend(h, KNEEL, dt, 7); this.blend(f, { ...POSE.idleSpear }, dt, 7); if (t > 1.5) { const x = CAVE + AT.me; h.x = x; h.vx = 0; this.begin2(); this.say('again'); } return; }
    if (c.k === 'spare') { /* his spear is gone, I do not strike. And then the other sword says something, with the same voice */
      slide(); this.blend(f, t < .35 ? POSE.hurtUp : DOWNED, dt, 9); f.dir = Math.sign(h.x - f.x) || 1; if (t < 1.25) { h.dir = Math.sign(f.x - h.x) || -1; this.blend(h, t < .4 ? BATTED : t < .95 ? OFFER : LOWER, dt, t < .4 ? 20 : 8); } else if (t < 1.4 || this.walkTo(h, CAVE + 330, 230, dt)) { h.dir = 1; this.blend(h, { ...UP, ln: .1, hd: .22 }, dt, 6); } if (t > 1.05) line('good', 'his', 2.6); if (t > 3.1) once('end', () => { this.ended = .001; this.say('end'); }); if (this.ended) this.ended += dt; return;
    }
  }
  /** The floor of the old shaft. */
  land() { const h = this.host; this.scene = null; this.depth = this.sink = 0; this.foes = []; this.go('cave'); this.blue = 0; this.two = false; this.cave = { p: 'out', t: 0 }; this.north = 690; h.x = CAVE + 30; h.dir = 1; h.inv = 0; h.vx = 0; this.set(h, 'idle'); this.say('bottom'); }
  /** Someone comes out of the dark with a man on his back, and lays him down. */
  stepCave(dt) {
    const c = this.cave, h = this.host; if (this.scene || this.two) return; c.t += dt; if (!c.out && h.x > CAVE + 262) c.out = 1;
    if (c.p === 'out') { if (c.t > .1) this.north = Math.max(AT.north, this.north - 175 * dt); if (this.north <= AT.north) { c.p = 'lay'; c.t = 0; this.say('lay'); } return; }
    /* .95 s he looks down at the cheap sword at his hip, which is the same as mine; only then he says it */ if (c.t > .7) this.once('who', () => this.say('line', { n: 'who', f: 'naru', d: 1.9 })); if (!c.out) return; /* he waits until I have come nearer */ c.o = (c.o || 0) + dt; if (c.t > 2.5) this.once('out', () => { c.o = 0; this.say('line', { n: 'out', f: 'north', d: 1.9 }); }); if (!this.act.out) return; if (c.o > 1.3) this.once('hip', () => this.say('hip')); if (c.o > 1.9) this.once('blade', () => this.say('line', { n: 'blade', f: 'north', d: 2 })); c.heed = c.o > 2.1 && c.o < 3.5; if (c.heed) this.blue = .8 * Math.sin(Math.min(1, (c.o - 2.1) / 1.1) * Math.PI); /* mine is made by the same hand: I look at it */ if (c.o > 3.15) this.once('grip', () => { this.say('grip'); c.grip = c.t; }); if (c.grip && c.t > c.grip + .4 && (h.state === 'idle' || h.state === 'guard')) { this.scene = { k: 'spear', t: 0 }; this.set(h, 'idle'); h.vx = 0; h.pose.rot = 0; h.dir = 1; this.say('aim'); }
  }
  /** From here on I may go again, while he is still talking. */
  after() { const h = this.host; this.scene = null; h.inv = 0; this.set(h, 'idle'); h.dir = 1; this.go('after'); this.say('after'); }
  /** In the second fight one press that comes a little early counts as well; a hail of them still does not. */
  arm(real, inp) { super.arm(real, inp); if (this.two && inp.guardEdge && !this.press) this.sharpT = Math.max(this.sharpT, .42); }
  separate() { if (!this.fight) return; super.separate(); if (this.two) return; /* two long swords need room: nobody stands in the other's coat */ const h = this.host, f = this.foes.find(q => q.state !== 'dead' && !q.air); if (!f) return; const d = f.x - h.x, gap = 96 - Math.abs(d); if (gap > 0 && h.state !== 'roll' && f.state !== 'hurt') { const q = Math.min(gap * .5, 6) * (Math.sign(d) || 1); h.x -= q; f.x += q; } }
  /** Where to look. x: the middle of the picture, z: how near, k: how fast. */
  view() {
    const h = this.host, f = this.master, a = this.act, c = this.scene, mid = f ? (h.x + f.x) / 2 : 0, t = a.t; if (this.two) { const w = this.watch, m = (h.x + w.x) / 2; return c?.k === 'spare' && c.t > 1 ? { x: CAVE + this.north - 110, z: 1.72, k: 2.2 } : { x: clamp(m + 14, CAVE + 170, CAVE + 340), z: clamp(1.66 - Math.max(0, Math.abs(h.x - w.x) - 220) * .0008, 1.4, 1.66), k: 3.6 }; }
    if (this.phase !== 'play') return { x: LIFT - 262, z: 1.4, k: 6 }; if (a.p === 'raid') return { x: clamp(h.x + 50, 430, LIFT - 262), z: 1.5, k: 3.2 }; if (a.p === 'leave') return t < 1.5 ? { x: LIFT - 210, z: 1.42, k: 3.2 } : { x: LIFT - 300, z: 1.26, k: 3 }; if (a.p === 'cave') return this.cave.p === 'out' ? { x: CAVE + 322, z: 1.5, k: 3 } : { x: CAVE + 335, z: 1.68, k: 1.9 };
    if (a.p === 'after' && t > .7 && c?.k !== 'ride' && (this.fell || 0) < .95) return { x: 575, z: 1.24, k: 5 }; /* the stones come down on my friend: that is seen, however fast I run */ if (c?.k === 'down') return { x: mid, z: 1.5, k: 3 }; if (c?.k === 'clash' || c?.k === 'won') return { x: mid, z: c.t < 1.3 ? 1.66 : 1.5, k: 5 }; if (c?.k === 'flood') return { x: 430, z: 1, k: 5 }; if (c?.k === 'ride' || c?.k === 'board') return { x: LIFT, z: 1.5 + (c.k === 'ride' ? c.t * .05 : 0), k: 2.6 };
    if (a.p === 'raise') return { x: 520, z: 1.2, k: 2.4 }; if (a.p === 'cut') return { x: 440, z: 1, k: t < .3 ? 8 : 2 }; if (a.p === 'hush') return t < .25 ? { x: 660, z: 1.16, k: 3.4 } : { x: clamp(mid, 300, 590), z: 1.24, k: 2.8 } /* never so far that the tower hides him I shout for */;
    if (a.p === 'stand') return { x: clamp(mid, 250, 590), z: 1.22, k: 2.6 }; if (a.p === 'after') return t < .9 && !c ? { x: mid, z: 1.5, k: 2.4 } : { x: clamp(lerp(h.x, LIFT, .45), 300, LIFT - 40), z: 1.32, k: 2.2 };
    const d = Math.abs(h.x - f.x); return { x: clamp(mid, -60, 600), z: clamp(1.58 - Math.max(0, d - 240) * .0009, 1.2, 1.58), k: 3.4 }; /* as near as in the other fights of the game */
  }
}
/** A player for tests and pictures. o.late: waits too long once at both places where he has to step in. */
export function walker(bot, g, st, dt, skill, o = {}) {
  const i = { mx: 0, atk: 0, hold: 0, guard: 0, guardEdge: 0, roll: 0, swap: 0, q: 0, r: 0, f: 0 }, tap = (k, s) => { st[k] = (st[k] || 0) - dt; if (st[k] < 0) { st[k] = s; return 1; } return 0; }, c = g.scene; if (g.phase !== 'play') return i; if (c?.k === 'flood') st['did' + c.from] = 1;
  if (c?.k === 'down' && c.a > .8 && !(o.late && !st.diddown)) i.guard = i.guardEdge = 1; if (c?.k === 'spear') { if (c.t > 2) st.didspear = 1; if (c.t > .75 && c.t < 1.3 && !(o.late && !st.didspear)) i.guard = i.guardEdge = tap('s', 9); } if (c) return i; const p = g.act.p;
  if (p === 'hush' && !o.roam) { i.mx = g.act.t > .6 && !g.act.push && !o.late ? 1 : 0; return i; } if (p === 'cave' && !g.fight) { i.mx = o.roam ? Math.sin(g.t * 2) > 0 ? 1 : -1 : g.act.t > .5 && !g.cave.out ? 1 : 0; return i; } if (p === 'stand') { if (!(o.late && !st.didstand)) i.mx = g.act.t > .25 ? 1 : 0; return i; } if (p === 'after') { i.mx = g.act.t > .4 ? 1 : 0; return i; }
  if (!g.fight) { if (o.roam) { i.mx = Math.sin(g.t * 2) > 0 ? 1 : -1; i.roll = tap('r', 1.1); i.atk = tap('a', .7); } return i; } return pupil(bot, g, st, dt, skill, false);
}
