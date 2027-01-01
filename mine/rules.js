// The first minute of the empty mountain. Fighting is the one of the trial ?master (its very first meeting: nobody new can stop that man); what happens around it is here.
import { KIND, MOVES, POSE, P, clamp, lerp, runPose } from '../sim.js';
import { Disciple, pupil } from '../disciple.js';
import { LIFT, WEST, STAKE } from './pit.js';
const HOME = STAKE - 70, HIS = LIFT - 125; // where I stand at first, and where he stops

const STAND = P({ cr: -7, ln: -.04, hx: 12, hy: -50, sa: -41, th: 0, ox: -6, oy: -52, fa: 10, fb: -13, hd: .05 }), HIGH = P({ cr: 12, ln: -.16, hx: 4, hy: 58, sa: 118, th: 1, fa: 34, fb: -40, hd: -.22 }), DOWN = P({ cr: 26, ln: .42, hx: 40, hy: -34, sa: -34, th: 1, fa: 50, fb: -46, hd: .1 });
const DRAW = P({ cr: 10, ln: .05, hx: -16, hy: -38, sa: 168, th: 0, ox: 12, oy: -40, fa: 30, fb: -30 }), LOWER = P({ cr: -7, ln: .0, hx: 12, hy: -52, sa: -40, th: 0, ox: -4, oy: -52, fa: 10, fb: -14, hd: .16 }), UP = P({ cr: -3, ln: .03, hx: 12, hy: -52, sa: -36, th: 0, ox: -8, oy: -52, fa: 12, fb: -14, hd: .04 }), KNEEL = P({ cr: 46, ln: .36, hx: 30, hy: -34, sa: -62, th: 1, fa: 30, fb: -34, hd: .2 });
const POINT = P({ cr: -5, ln: .03, hx: 54, hy: 12, sa: 26, th: 0, ox: -8, oy: -50, fa: 14, fb: -16, hd: -.12 }), MEET = P({ cr: 24, ln: .3, hx: 46, hy: 34, sa: 66, th: 1, fa: 52, fb: -48, hd: -.2 }), STOPPED = P({ cr: 20, ln: .26, hx: 46, hy: 40, sa: 62, th: 1, fa: 44, fb: -44, hd: .05 }), THROWN = P({ cr: 20, ln: -.34, hx: 26, hy: -20, sa: 20, th: 0, ox: -34, oy: -10, fa: 36, fb: -44, hd: -.2 }), LOOK = { hd: -.34, ln: -.05 }, SHOVE = P({ cr: 14, ln: .24, hx: 62, hy: -20, sa: 84, th: 1, fa: 40, fb: -36 });
/** The sign of the mine: two short, one long. [second, long] */
export const SIGN = [[0, 0], [.72, 0], [1.44, 1]], LINES = { ask: '갱도로 물을 뺀다. 다 나왔나?', yes: '……다 나왔습니다.', still: '아직 사람이 남았어요!', way: '둑이 터지면 마을이 잠긴다. 비켜.', time: '……이제 좀 버티겠군.', sure: '다 나왔다고 했지.', fetch: '제가 데려오겠습니다.', dawn: '동이 트기 전까지다.' };
/** How much life is left after each blow that gets through in the duel; the last one throws me down. */
const LEFT = [.86, .7, .54, .38, .22], TOUGH = 1.8;

export class Mine extends Disciple {
  constructor(seed = 1) {
    super(seed); this.plan = [{ ...this.plan[0], x: 560, pro: 1, strong: 0, left: [] }]; this.wave = 0; this.fight = false; this.sword.free = false; this.lineage = [{ kind: 'hero0', part: 0, kills: 0, t: 0 }]; this.act = { p: 'rope', t: 0 }; this.gate = 1; this.fell = this.gap = this.branch = 0; this.bells = []; this.rang = 0; this.ended = this.ward = this.flow = this.charge = this.sink = this.depth = 0; this.broke = this.drown = false; const h = this.host; h.x = HOME; h.dir = 1; h.armed = 1; h.pose = { ...this.idle(h) };
  }
  /** Outside the fight he does not stand like a fighter. */
  idle(f) { return f.host && !this.fight && this.act ? UP : super.idle(f); }
  /** The first click is the first blow: it goes through the rope that holds the gate of the shaft. */
  begin() { this.phase = 'play'; this.t = 0; this.buf.atk = .26; this.say('play'); }
  go(p) { this.act = { p, t: 0, was: this.act }; this.say('act', { p }); }
  once(k, f) { if (!this.act[k]) { this.act[k] = 1; f(); } }
  ring(k = 1) { for (const [s, long] of SIGN) this.bells.push({ t: s, long, k }); }
  /** Nobody comes in waves here; there are only the edges of the yard, the gate, and him. */
  waves() {
    const h = this.host, f = this.master, p = this.act.p, right = p === 'rope' ? HOME + 50 : p === 'after' ? this.gate > .8 ? LIFT : LIFT - 104 : this.fight ? LIFT - 120 : Math.min(f ? f.x - (p === 'stand' || p === 'hush' && this.act.t > 4.6 ? 84 : 250) : 9999, LIFT - 150); h.x = clamp(h.x, WEST + 60, right); this.right = right; if (f && p !== 'come') f.x = clamp(f.x, WEST + 20, LIFT - 90);
    if (this.fight && !this.foes.includes(f)) this.fight = false;
  }
  /** For tests: starts at a later place. */
  jump(p) {
    const h = this.host, f = this.enter(HIS); this.buf.atk = 0; h.x = HIS - 360; f.state = 'act'; f.dir = -1; f.armed = +(p !== 'hush'); f.sheath = 1; this.gate = 0; this.branch = 9; this.gap = .99; this.go(['hush', 'stand', 'after'].includes(p) ? p : 'duel');
    if (p === 'duel') { h.x = f.x - 200; this.bar(); } if (p === 'down' || p === 'won') { h.x = f.x - 130; this.finish(f, p === 'won'); } if (p === 'after') { this.broke = true; this.ward = 1; } if (p === 'ride') { this.ward = this.gate = 1; h.x = LIFT; this.ride(); }
  }
  enter(x) { const f = this.master = this.make('blade', x, false); Object.assign(f, { above: 1, strong: 1, lives: 1, all: 1, phase: 1, off: true, armed: 1, sheath: 2, dir: -1, pose: { ...STAND }, state: 'act' }); this.foes.push(f); return f; }

  update(real, inp) {
    const A = this.act; if (this.phase === 'play' && A.p === 'rope' && !(A.t > A.ct + .12)) { this.host.dir = 1; inp = { ...inp, mx: 0, atk: 0, roll: 0, guard: 0, guardEdge: 0 }; } /* the first blow goes where the rope is, and is carried through */
    if (A.p === 'hush' && A.push) { if (!(inp.mx > 0)) this.let = true; inp = { ...inp, mx: Math.min(0, inp.mx), atk: 0, roll: 0 }; }
    if (A.p === 'stand' && !this.let) { if (inp.atk || !(inp.mx > 0)) this.let = true; else inp = { ...inp, mx: Math.min(0, inp.mx) }; } /* stepping in front of him has to be meant: a key still held from before does not count */
    if (!this.fight && inp.mx > 0 && this.host.x > (this.right ?? 9999) - 2) inp = { ...inp, mx: 0 }; /* nobody runs on the spot against a shut gate */
    const dt = super.update(real, inp); if (!dt || this.phase !== 'play') return dt; const h = this.host; for (const b of this.bells) if ((b.t -= dt) <= 0) { b.done = 1; this.rang = this.t; this.say('bell', { long: b.long, k: b.k }); } this.bells = this.bells.filter(b => !b.done);
    if (this.branch) this.branch += dt; if (this.gap) this.gap = Math.min(1, this.gap + dt / 3.3); if (this.fight) this.ward = Math.min(.72, Math.max(.29, this.ward) + dt / 42); const a = this.act; a.t += dt;
    if (a.p === 'rope') {
      const m = h.state === 'move' && h.move; if (!a.cut && m && h.mt >= m.hit[1] - .02) { a.cut = 1; a.ct = a.t; this.say('rope'); }
      if (a.cut && !a.still) { this.fell += 11 * dt; this.gate -= this.fell * dt; if (this.gate <= 0) { this.gate = 0; this.once('shut', () => { a.at = a.t; this.hold(.05); this.say('shut'); }); if (this.fell > .9) this.fell *= -.2; else a.still = 1; } }
      if (a.at && a.t > a.at + .75) { this.enter(LIFT + 430); this.go('come'); this.say('enter'); }
    }
    return dt;
  }

  // ---- what the master does while there is no fight
  stepFoe(f, dt) { if (f.state === 'act') { this.stepAct(f, dt); return; } super.stepFoe(f, dt); }
  walkTo(f, x, v, dt, pose) { const d = x - f.x; if (Math.abs(d) < 4) { f.x = x; return true; } f.dir = Math.sign(d); f.x += Math.sign(d) * Math.min(Math.abs(d), v * dt); f.ph += v * dt / 34; const r = runPose(f.ph, 'knight'), q = { ...r, cr: -4 + Math.abs(Math.sin(f.ph)) * 2.4, ln: .05, fa: r.fa * .74, fb: r.fb * .74, ya: r.ya * .5, yb: r.yb * .5, hx: pose?.hx ?? 10, hy: -50, sa: -40, th: 0, ox: -r.fa * .22, oy: -50 }; this.blend(f, q, dt, 14); return false; }
  stepAct(f, dt) {
    const a = this.act, h = this.host, t = a.t, line = (n, who, d) => this.once(n, () => this.say('line', { n, f: who, d })); f.t += dt; f.ph ||= 0;
    if (a.p === 'come') { const there = this.walkTo(f, HIS, 390, dt); if (!there) { a.t = Math.min(a.t, 0); return; } f.dir = -1; this.blend(f, t < 2.2 ? POINT : STAND, dt, t < 2.2 ? 7 : 4); line('ask', f, 2.4); if (t > 2.6) line('yes', h, 1.7); if (t > 3.7) this.go('raise'); return; }
    if (a.p === 'raise') { f.dir = -1; this.blend(f, HIGH, dt, 6); if (t > 1.05) { this.go('cut'); f.pose = { ...DOWN }; this.branch = .001; this.hold(.14); this.say('cut', { f }); } return; }
    if (a.p === 'cut') { this.blend(f, t < 1.4 ? DOWN : STAND, dt, t < 1.4 ? 12 : 3.2); if (t > .3) this.once('crack', () => this.say('crack')); if (t > .6) this.once('gap', () => { this.gap = .001; this.say('part'); }); if (t > 1.2) this.once('dark', () => this.say('dark')); if (t > 1.9 && f.armed) { f.armed = 0; this.say('ash', { f }); } if (t > 3.1) this.go('hush'); return; }
    if (a.p === 'hush') { /* the bell hangs over the gate I have shut: I look there first, and only then up to the light */
      if (t > .25) this.once('ring', () => this.ring()); if (t > .5 && t < 1.9 && h.state === 'idle' && Math.abs(h.vx) < 9) h.dir = 1; if (t > .9 && t < 3.5) { f.dir = 1; this.blend(f, { ...STAND, hx: 2, hy: -56, ...LOOK }, dt, 5); } else if (t < .9) this.blend(f, { ...STAND, hx: 2, hy: -56 }, dt, 4);
      if (t > 2.25) this.once('gasp', () => { h.dir = Math.sign(f.x - h.x) || 1; if (h.state === 'idle') this.bend(h, 'hurt', .45); }); if (t > 2.25) line('still', h, 1.7);
      if (t > 3.5) { f.dir = -1; if (t < 3.9) this.blend(f, DRAW, dt, 13); else { if (!f.armed) { f.armed = 1; f.sheath = 1; this.say('draw', { f }); } if (t > 4.6 && !a.push && h.x > f.x - 400) { /* he comes up to me, and the flat of his sword reaches my chest */ f.x -= Math.min(Math.max(0, f.x - h.x - 104), 620 * dt); f.ph += 16 * dt; const r = runPose(f.ph, 'knight'); this.blend(f, { ...SHOVE, hx: 44, fa: r.fa * .8, fb: r.fb * .8 }, dt, 18); } else this.blend(f, a.push && t < a.push + .4 ? SHOVE : { ...STAND, hx: 30, hy: -30, sa: -20 }, dt, a.push ? 24 : 10); } } if (t > 4) line('way', f, 2.6);
      if (!a.push && t > 4.6 && (f.x - h.x < 112 || t > 5.1)) { a.push = t; this.let = false; if (f.x - h.x < 170) { /* whoever stands in his way is moved aside */ this.set(h, 'idle'); h.pose.rot = 0; h.dir = 1; this.slide = { v: -1750, t: .4, k: 7 }; this.bend(h, 'hurt', .9); this.say('push', { x: h.x + 40 }); } } if (a.push && t > a.push + .6) { this.go('stand'); this.say('stand', { f }); } return;
    }
    if (a.p === 'stand') { /* he raises his sword against the rock that holds the lake, and I am the only one who can step in between */ const X = Math.max(LIFT - 330, h.x + 290); if (!a.up && t < 1.2 && f.x > X + 8) this.walkTo(f, X, 330, dt); else { a.up = 1; f.dir = -1; this.blend(f, HIGH, dt, 6); } this.charge = clamp(t / 5, 0, 1); this.ward = Math.max(this.ward, .29 * clamp(t / .9, 0, 1)); if (h.x > f.x - 236) this.bar(); else if (t > 5) this.flood('stand'); return; }
    if (a.p === 'after') {
      const X = LIFT - 270, near = Math.abs(f.x - h.x) < 100; if (f.x > X + 8 && t > .3 && t < 4.6) this.walkTo(f, X, 170, dt); else { f.dir = t > 4.65 ? -1 : t > .7 && t < 2.5 ? 1 : Math.sign(h.x - f.x) || 1; this.blend(f, t > 4.65 ? { ...LOWER, ...LOOK } : near ? { ...LOWER, ln: -.13, hx: 2 } : LOWER, dt, 4); }
      if (t > .75) line('sure', f, 1.7); if (t > 2.6) line('fetch', h, 1.9); if (t > 2.75) { this.once('lift', () => this.say('lift')); this.gate = clamp((t - 2.75) / 1.25, 0, 1); } if (t > 4.65) line('dawn', f, 2.2); if (!this.scene && h.x > LIFT - 30) { this.scene = { k: 'board', t: 0, f }; h.inv = 99; h.vx = 0; this.set(h, 'idle'); this.quiet(); this.say('board'); } return;
    }
    if (this.charge) this.charge = 0;
  }
  /** I stand in his way, and the fight begins. */
  bar() { const h = this.host, f = this.master; this.go('duel'); this.charge = 0; f.off = false; this.set(f, 'idle'); f.pcd = .9; f.cd = .9; f.max = KIND.blade.foe.hp * TOUGH; f.hp = f.max; f.balMax = KIND.blade.foe.bal * 2.6; this.fight = true; this.proN = this.reels = 0; h.bal = 0; h.hp = h.max; this.say('duel', { f }); }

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
    const f = c.f, once = (k, g) => { if (!c[k]) { c[k] = 1; g(); } }, line = (n, who, d) => once(n, () => this.say('line', { n, f: who, d })), slide = () => { for (const q of [h, f]) { q.x += q.vx * dt; q.vx *= Math.exp(-6 * dt); } h.x = clamp(h.x, WEST + 60, LIFT - 120); f.x = clamp(f.x, WEST + 20, LIFT - 90); }; c.t += dt; const t = c.t; if (inp.guardEdge) { this.lone = (this.pressed ?? 9) > .35; /* one press that is meant, not a hail of them */ this.pressed = 0; } else this.pressed = (this.pressed ?? 9) + dt; h.t += dt; f.t += dt; f.state = 'act'; f.pat = null; f.move = null; f.ph ||= 0;
    if (c.k === 'down') { /* he walks past me and raises his sword against the mountain, not against me; I have to throw myself in between */
      slide(); this.blend(h, KNEEL, dt, 9); if (c.a === undefined) { if (t < .55) { this.blend(f, LOWER, dt, 5); return; } const X = clamp(h.x - 96, WEST + 240, LIFT - 330); if (h.x < X + 90) h.x += (X + 96 - h.x) * Math.min(1, dt * 5); if (!this.walkTo(f, X, 420, dt)) return; c.a = 0; }
      f.dir = h.dir = -1; c.a += dt;  this.blend(f, c.a < .25 ? { ...STAND, ...LOOK } : HIGH, dt, 7); this.charge = clamp(c.a / 4, 0, 1); if (c.a > .25) once('rise', () => this.say('rise', { f })); if (c.a > .35 && this.lone && this.pressed < .3) { this.scene = { k: 'clash', t: 0, f, x: f.x - 104, x0: h.x }; this.charge = 0; this.say('swing', { f, heavy: 1 }); return; } if (c.a > 4) this.flood('down'); return;
    }
    const held = at => { /* what I have bought: the last lights on the dam find each other, one after another */ c.w ??= this.ward; this.ward = lerp(c.w, .995, clamp((t - at) / 1.2, 0, 1)); if (t > at + 1.2) once('ward', () => { this.ward = 1; this.say('ward'); }); if (t > at + 1.9) line('time', f, 1.7); if (t > at + 2.9) this.after(); };
    if (c.k === 'clash') {
      if (t < .18) { const q = t / .18; h.x = lerp(c.x0, c.x, q * (2 - q)); h.dir = q < .5 ? -1 : 1; this.blend(h, MEET, dt, 30); this.blend(f, STOPPED, dt, 26); return; } once('hit', () => { h.x = c.x; h.pose = { ...MEET }; f.pose = { ...STOPPED }; this.broke = true; this.hold(.16); h.vx = -560; f.vx = 380; this.say('clash', { x: (c.x + f.x) / 2, h, f }); });
      slide(); const far = t > 1.1; if (t > 1.7) once('ring', () => this.ring(.8)); h.dir = far ? -1 : 1; f.dir = -1; this.blend(h, far ? { ...UP, ...LOOK } : t < .55 ? THROWN : KNEEL, dt, far ? 4 : 9); this.blend(f, t < .6 ? THROWN : far ? { ...STAND, ...LOOK } : STAND, dt, t < .6 ? 9 : 4); held(.9); return;
    }
    if (c.k === 'won') { slide(); this.blend(h, { ...this.idle(h) }, dt, 8); this.blend(f, t < .9 ? POSE.broken : { ...STAND, ...LOOK }, dt, 6); if (t > 1.1) h.dir = f.dir = -1; if (t > 1.7) once('ring', () => this.ring(.8)); held(.9); return; }
    if (c.k === 'flood') { /* .15 s the rock gives way, by .55 s the water has reached the light, by 1.5 s it is dark */ this.blend(f, DOWN, dt, 24); if (c.from === 'down') this.blend(h, KNEEL, dt, 8); else this.blend(h, { ...UP, cr: 16, ln: .2, hd: -.3 }, dt, 6); this.flow = clamp((t - .15) / .8, 0, 1); if (t > .5) once('drown', () => { this.drown = true; this.say('drown'); }); if (t > 2.15) this.retry(c.from); return; }
    if (c.k === 'board') { h.x += (LIFT - h.x) * Math.min(1, dt * 9); h.dir = 1; this.blend(h, this.idle(h), dt, 7); for (const q of this.foes) this.stepFoe(q, dt); if (this.act.t > 4.9 && t > .5) this.ride(); return; }
    if (c.k === 'ride') { h.x += (LIFT - h.x) * Math.min(1, dt * 7); h.dir = 1; this.blend(h, { ...UP, hd: t > 1.2 ? .22 : -.1 }, dt, 5); this.blend(f, { ...LOWER, ...LOOK }, dt, 3); f.dir = -1; if (t > .55) once('go', () => this.say('sink')); this.sink = t < .55 ? 0 : 46 * (t - .55) ** 2 + 60 * (t - .55); if (t > 1.66) this.depth += dt; if (t > 2.6) once('ring', () => this.ring(.75)); if (t > 4.2) once('end', () => { this.ended = .001; this.say('end'); }); if (this.ended) { this.ended += dt; if ((c.next = (c.next ?? 6) - dt) < 0) { c.next = 6.4; this.ring(.6); } } }
  }
  /** From here on I may go again, while he is still talking. */
  after() { const h = this.host; this.scene = null; this.ward = 1; h.inv = 0; this.set(h, 'idle'); h.dir = 1; this.go('after'); this.say('after'); }
  separate() { if (!this.fight) return; super.separate(); }
  /** Where to look. x: the middle of the picture, z: how near, k: how fast. */
  view() {
    const h = this.host, f = this.master, a = this.act, c = this.scene, mid = f ? (h.x + f.x) / 2 : 0, t = a.t; if (this.phase !== 'play' || a.p === 'rope') return { x: LIFT - 180, z: 1.36, k: 6 };
    if (c?.k === 'down') return { x: mid, z: 1.5, k: 3 }; if (c?.k === 'clash' || c?.k === 'won') return c.t < .82 ? { x: mid, z: 1.56, k: 6 } : { x: clamp(mid - 150, 60, 420), z: 1.14, k: 3.4 }; if (c?.k === 'flood') return { x: 430, z: 1, k: 5 }; if (c?.k === 'ride' || c?.k === 'board') return { x: LIFT, z: 1.5 + (c.k === 'ride' ? c.t * .05 : 0), k: 2.6 };
    if (a.p === 'come') return { x: LIFT - 250, z: 1.18, k: 2.4 }; if (a.p === 'raise') return { x: 500, z: 1.24, k: 2.4 }; if (a.p === 'cut') return { x: 440, z: t < 2.3 ? 1 : 1.06, k: t < .3 ? 8 : 2 }; if (a.p === 'hush') return t < 1.15 ? { x: 690, z: 1.3, k: 3.4 } : t < 2.2 ? { x: 590, z: 1.14, k: 2.6 } : { x: clamp(mid, 300, 680), z: 1.36, k: 3 };
    if (a.p === 'stand') return { x: clamp(mid, 250, 620), z: 1.22, k: 2.6 }; if (a.p === 'after') return { x: clamp(lerp(h.x, LIFT, .45), 300, LIFT - 40), z: 1.32, k: 2.2 };
    const d = Math.abs(h.x - f.x); return { x: clamp(mid, -60, 640), z: clamp(1.34 - Math.max(0, d - 260) * .0006, 1.12, 1.34), k: 4 }; /* never so near that the dam is lost */
  }
}
/** A player for tests and pictures. o.late: waits too long once at both places where he has to step in. */
export function walker(bot, g, st, dt, skill, o = {}) {
  const i = { mx: 0, atk: 0, hold: 0, guard: 0, guardEdge: 0, roll: 0, swap: 0, q: 0, r: 0, f: 0 }, tap = (k, s) => { st[k] = (st[k] || 0) - dt; if (st[k] < 0) { st[k] = s; return 1; } return 0; }, c = g.scene; if (g.phase !== 'play') return i; if (c?.k === 'flood') st['did' + c.from] = 1;
  if (c?.k === 'down' && c.a > .8 && !(o.late && !st.diddown)) i.guard = i.guardEdge = 1; if (c) return i; const p = g.act.p;
  if (p === 'rope') return i; if (p === 'stand') { if (!(o.late && !st.didstand)) i.mx = g.act.t > .25 ? 1 : 0; return i; } if (p === 'after') { i.mx = g.act.t > 1 ? 1 : 0; return i; }
  if (!g.fight) { if (o.roam) { i.mx = Math.sin(g.t * 2) > 0 ? 1 : -1; i.roll = tap('r', 1.1); i.atk = tap('a', .7); } return i; } return pupil(bot, g, st, dt, skill, false);
}
