// The first minute of the empty mountain. Fighting is the one of the trial ?master (its very first meeting: nobody new can stop that man); what happens around it is here.
import { KIND, MOVES, POSE, P, clamp, lerp, runPose } from '../sim.js';
import { Disciple, pupil } from '../disciple.js';
import { TREE, LIFT, BOARD } from './pit.js';

const STAND = P({ cr: -7, ln: -.04, hx: 12, hy: -50, sa: -41, th: 0, ox: -6, oy: -52, fa: 10, fb: -13, hd: .05 }), HIGH = P({ cr: 12, ln: -.16, hx: 4, hy: 58, sa: 118, th: 1, fa: 34, fb: -40, hd: -.22 }), DOWN = P({ cr: 26, ln: .42, hx: 40, hy: -34, sa: -34, th: 1, fa: 50, fb: -46, hd: .1 });
const DRAW = P({ cr: 10, ln: .05, hx: -16, hy: -38, sa: 168, th: 0, ox: 12, oy: -40, fa: 30, fb: -30 }), LOWER = P({ cr: -7, ln: .0, hx: 12, hy: -52, sa: -40, th: 0, ox: -4, oy: -52, fa: 10, fb: -14, hd: .16 }), PULL = P({ cr: 24, ln: -.16, hx: 44, hy: 4, sa: 6, th: 1, fa: 42, fb: -30 }), UP = P({ cr: -3, ln: .03, hx: 12, hy: -52, sa: -36, th: 0, ox: -8, oy: -52, fa: 12, fb: -14, hd: .04 }), KNEEL = P({ cr: 46, ln: .36, hx: 30, hy: -34, sa: -62, th: 1, fa: 30, fb: -34, hd: .2 });
/** The sign of the mine: two short, one long. [second, long] */
export const SIGN = [[0, 0], [.72, 0], [1.44, 1]], LINES = { ask: '산 안은 비었나?', yes: '예.', still: '아직 사람이 있어요!', sure: '네가 직접 확인했다며.', go: '해 뜨기 전까지 데리고 나와.' };

export class Mine extends Disciple {
  constructor(seed = 1) {
    super(seed); this.plan = [{ ...this.plan[0], x: 560, pro: 1, strong: 0, left: [] }]; this.wave = 0; this.fight = false; this.sword.free = false; this.lineage = [{ kind: 'hero0', part: 0, kills: 0, t: 0 }]; this.act = { p: 'walk', t: 0 }; this.gap = 0; this.branch = 0; this.bells = []; this.rang = 0; this.ended = 0; const h = this.host; h.x = BOARD + 150; h.dir = 1; h.armed = 1; h.pose = { ...this.idle(h) };
  }
  /** Outside the fight he does not stand like a fighter. */
  idle(f) { return f.host && !this.fight && this.act && this.scene?.k !== 'stuck' ? UP : super.idle(f); }
  begin() { this.phase = 'play'; this.t = 0; this.say('play'); }
  go(p) { this.act = { p, t: 0, was: this.act }; this.say('act', { p }); }
  once(k, f) { if (!this.act[k]) { this.act[k] = 1; f(); } }
  /** Nobody comes in waves here; there are only the edges of the yard, and the branch. */
  waves() {
    const h = this.host, free = this.branch || this.freed; h.x = clamp(h.x, BOARD + 60, free ? LIFT - 130 : TREE - 92); if (!free && h.x > TREE - 98) this.once('barred', () => this.say('barred')); const f = this.master; if (f) f.x = clamp(f.x, BOARD + 20, LIFT - 60);
    if (this.fight && !this.foes.includes(f)) this.fight = false;
  }
  /** The bell is rung: the sign begins now. */
  /** For tests: starts at a later place. */
  jump(p) { this.host.x = 260; const f = this.master = this.make('blade', TREE + 330, false); Object.assign(f, { above: 1, strong: 1, lives: 1, all: 1, phase: 1, off: true, armed: +(p !== 'hush'), sheath: 1, dir: -1, pose: { ...STAND }, state: 'act' }); this.foes.push(f); this.freed = 1; this.branch = 9; this.gap = .99; this.go(p); if (p === 'end') { this.act.p = 'duel'; this.beaten(); } }
  ring(k = 1) { for (const [s, long] of SIGN) this.bells.push({ t: s, long, k }); }

  update(real, inp) {
    const dt = super.update(real, inp); if (!dt || this.phase !== 'play') return dt; const h = this.host; for (const b of this.bells) if ((b.t -= dt) <= 0) { b.done = 1; this.rang = this.t; this.say('bell', { long: b.long, k: b.k }); } this.bells = this.bells.filter(b => !b.done);
    if (this.branch) this.branch += dt; if (this.gap) this.gap = Math.min(1, this.gap + dt / 3.3); if (this.scene?.k === 'end') return dt; const a = this.act; a.t += dt;
    if (a.p === 'walk') { const m = h.state === 'move' && h.move; if (m && h.dir > 0 && h.mt >= m.hit[0] && h.mt < m.hit[1] + .05 && h.x > TREE - 190) this.stuck(); }
    return dt;
  }
  stuck() {
    const h = this.host; h.x = TREE - 104; h.vx = 0; h.move = null; this.set(h, 'idle'); this.hold(.1); const f = this.master = this.make('blade', TREE + 900, false); Object.assign(f, { above: 1, strong: 1, lives: 1, all: 1, phase: 1, off: true, armed: 1, sheath: 2, dir: -1, pose: { ...STAND } }); f.state = 'act'; this.foes.push(f); this.scene = { k: 'stuck', t: 0 }; this.quiet(); this.go('come'); this.say('stuck', { x: TREE, f: h });
  }

  // ---- what the master does while there is no fight
  stepFoe(f, dt) { if (f.state === 'act') { this.stepAct(f, dt); return; } super.stepFoe(f, dt); }
  walkTo(f, x, v, dt, pose) { const d = x - f.x; if (Math.abs(d) < 4) { f.x = x; return true; } f.dir = Math.sign(d); f.x += Math.sign(d) * Math.min(Math.abs(d), v * dt); f.ph += v * dt / 34; const r = runPose(f.ph, 'knight'), q = { ...r, cr: -4 + Math.abs(Math.sin(f.ph)) * 2.4, ln: .05, fa: r.fa * .74, fb: r.fb * .74, ya: r.ya * .5, yb: r.yb * .5, hx: pose?.hx ?? 10, hy: -50, sa: -40, th: 0, ox: -r.fa * .22, oy: -50 }; this.blend(f, q, dt, 14); return false; }
  stepAct(f, dt) {
    const a = this.act, h = this.host, t = a.t; f.t += dt; f.ph ||= 0;
    if (a.p === 'come') { const there = this.walkTo(f, TREE + 330, 300, dt); if (!there) { a.t = Math.min(a.t, 0); return; } f.dir = -1; this.blend(f, { ...STAND, cr: -7 + Math.sin(this.t * 1.8) * .8 }, dt, 7); this.once('ask', () => this.say('line', { n: 'ask', f, d: 1.9 })); if (t > 1.75) this.once('yes', () => this.say('line', { n: 'yes', f: h, d: 1.1 })); if (t > 2.35) this.once('free', () => this.loosen()); if (t > 2.95) this.go('raise'); return; }
    if (a.p === 'raise') { f.dir = -1; this.blend(f, HIGH, dt, 6); if (t > 1.3) { this.go('cut'); f.pose = { ...DOWN }; this.branch = .001; this.freed = 1; this.hold(.14); this.say('cut', { f }); } return; }
    if (a.p === 'cut') { this.blend(f, t < 1.5 ? DOWN : STAND, dt, t < 1.5 ? 12 : 3.2); if (t > .28) this.once('gap', () => { this.gap = .001; this.say('part'); }); if (t > 1.15) this.once('dark', () => this.say('dark')); if (t > 2.3 && f.armed) { f.armed = 0; this.say('ash', { f }); } if (t > 4.3) this.go('hush'); return; }
    if (a.p === 'hush') { this.blend(f, { ...STAND, hx: 2, hy: -56, hd: t > 2 ? .02 : .1 }, dt, 4); if (t > .5) this.once('ring', () => this.ring()); if (t > 1.6) f.dir = 1; if (t > 3.5) this.once('still', () => this.say('line', { n: 'still', f: h, d: 1.9 })); if (t > 4.5) f.dir = Math.sign(h.x - f.x) || -1; if (t > 5.1) this.go('draw'); return; }
    if (a.p === 'draw') { f.dir = Math.sign(h.x - f.x) || -1; if (t < .42) { this.blend(f, DRAW, dt, 13); return; } if (!f.armed) { f.armed = 1; f.sheath = 1; this.say('draw', { f }); } this.blend(f, { ...this.idle(f) }, dt, 11); if (t > 1.15) { this.go('duel'); f.off = false; this.set(f, 'idle'); f.pcd = .35; f.cd = .3; f.hp = f.max; this.fight = true; h.bal = 0; h.hp = h.max; this.say('duel', { f }); } return; }
  }
  /** The sword comes out of the branch: from here on he can go and roll wherever he wants. */
  loosen() { const h = this.host; this.scene = null; this.freed = 1; h.inv = 0; this.set(h, 'idle'); h.vx = -210; this.bend(h, 'hurt', .5); this.quiet(); this.say('freed', { x: TREE }); }

  hitFoe(a, f, m) { if (f.off) { if (f.armed && !a.hit.has(f)) { a.hit.add(f); this.contact(a); this.hold(.05); a.vx = -a.dir * 240; this.say('block', { x: f.x + f.dir * 44, f }); } return; } super.hitFoe(a, f, m); }

  // ---- the end: the bell stops his sword
  beaten() { const h = this.host, f = this.master; if (!f || this.scene) return; this.finish(f, 0); h.hp = Math.min(h.hp, h.max * .12); this.set(h, 'broken'); h.vx = -h.dir * 340; this.say('hostbroken', { x: h.x, quiet: 1 }); }
  die(f, dir) { if (this.scene) return; this.won1 = true; this.set(f, 'hurt'); f.vx = dir * 420; f.hp = 1; this.finish(f, 1); this.say('broken', { f }); }
  finish(f, won) { const h = this.host; this.fight = false; this.shots = []; this.echoes = []; this.bells = []; this.scene = { k: 'end', t: 0, f, won }; this.slide = null; h.dir = Math.sign(f.x - h.x) || 1; h.inv = 99; h.pose.rot = 0; this.quiet(); this.say('spared'); }
  fall() { this.beaten(); }
  stepScene(dt, inp) {
    const c = this.scene, h = this.host; if (c.k === 'stuck') { const w = Math.sin(this.t * 21) * Math.max(0, Math.sin(this.t * 4.2)); c.tug = w; h.dir = 1; this.blend(h, this.act.ask ? { ...PULL, ln: -.02, cr: 16, hd: -.1 } : { ...PULL, ln: PULL.ln + w * .05, hx: PULL.hx + w * 2.4 }, dt, 16); for (const f of this.foes) this.stepFoe(f, dt); return; }
    const f = c.f, once = (k, g) => { if (!c[k]) { c[k] = 1; g(); } }; c.t += dt * (c.fast ? 2.2 : 1); const t = c.t; if (inp.atk && t > 4.6) c.fast = 1; h.x += h.vx * dt; h.vx *= Math.exp(-6 * dt); h.x = clamp(h.x, BOARD + 60, LIFT - 130); h.t += dt; f.t += dt; f.state = 'act'; f.pat = null; f.move = null; f.omen = 0;
    const look = t > 2 && t < 4.3; /* both of them look at the light before he says it */
    if (t < 6.6) { if (look) h.dir = 1; else if (t > 4.3) h.dir = Math.sign(f.x - h.x) || 1; this.blend(h, c.won ? { ...this.idle(h), hd: look ? -.3 : -.1 } : look ? { ...KNEEL, ln: .2, hd: -.42 } : KNEEL, dt, look ? 5 : 10); } else { h.dir = 1; this.blend(h, { ...this.idle(h), hx: 12, hy: -52, sa: -38, hd: -.16, ln: .03 }, dt, 3.4); }
    if (t < 1.1 && !c.won) { const to = h.x + h.dir * 168; f.dir = -h.dir; f.x = lerp(f.x, to, 1 - Math.exp(-6 * dt)); this.blend(f, t < .86 ? HIGH : { ...DOWN, hx: 20, hy: 22, sa: 62, cr: 14, ln: .1 }, dt, t < .86 ? 9 : 20); } // his sword is already coming down
    if (t > .96) once('ring', () => { this.hold(.16); this.ring(); this.say('stay', { f }); }); if (t > 1.9 && t < 6.6) { this.blend(f, look ? { ...LOWER, hx: 8, hy: -58, sa: -58, hd: -.3, ln: -.05 } : LOWER, dt, 4); f.dir = look ? 1 : Math.sign(h.x - f.x) || -1; }
    if (t > 4.5) once('sure', () => this.say('line', { n: 'sure', f, d: 2.3 })); if (t > 6.6) { const X = BOARD - 700; if (f.x > h.x - 6 && !c.past) { /* he goes past the one who kneels */ } f.fade = clamp((t - 9.2) / 1.2, 0, 1); this.walkTo(f, X, 165, dt); if (f.x < h.x - 70 || t > 8) once('go', () => this.say('line', { n: 'go', f, d: 3 })); }
    if (t > 10.6) once('ring2', () => this.ring()); if (t > 11.6) once('end', () => { this.ended = .001; this.say('end'); }); if (this.ended) { this.ended += dt; if ((c.next = (c.next ?? 6.4) - dt) < 0) { c.next = 6.4; this.ring(.7); } }
  }
  separate() { if (!this.fight) return; super.separate(); }
  /** Where to look. x: the middle of the picture, z: how near, k: how fast. */
  view() {
    const h = this.host, f = this.master, a = this.act, c = this.scene; if (this.phase !== 'play') return { x: BOARD + 40, z: 2.3, k: 9 }; if (c?.k === 'end') return c.t < 6.6 ? { x: (h.x + f.x) / 2 + (c.t > 1 ? 70 : 0), z: 1.3, k: 2.4 } : c.t < 9.6 ? { x: h.x + 90, z: 1.22, k: 1.6 } : { x: lerp(h.x, LIFT, .62), z: 1.06, k: 1 };
    if (a.p === 'walk') return { x: h.x + 120, z: 1.36, k: 2.6 }; if (a.p === 'come') return { x: TREE + 130, z: 1.3, k: 3 }; if (a.p === 'raise') return { x: clamp((h.x + f.x) / 2, 320, 520), z: 1.24, k: 2.2 }; if (a.p === 'cut') return { x: 430, z: 1, k: a.t < .3 ? 7 : 3 }; if (a.p === 'hush') return a.t < 3.3 ? { x: clamp(lerp(h.x, LIFT, .55), 480, 620), z: 1.08, k: 1.8 } : { x: (h.x + f.x) / 2, z: 1.26, k: 2.6 };
    const d = Math.abs(h.x - f.x); return { x: clamp((h.x + f.x) / 2, -60, 560), z: clamp(1.42 - Math.max(0, d - 260) * .0006, 1.12, 1.42), k: 4 };
  }
}
/** A player for tests and pictures. */
export function walker(bot, g, st, dt, skill, o = {}) {
  const i = { mx: 0, atk: 0, hold: 0, guard: 0, guardEdge: 0, roll: 0, swap: 0, q: 0, r: 0, f: 0 }, tap = (k, s) => { st[k] = (st[k] || 0) - dt; if (st[k] < 0) { st[k] = s; return 1; } return 0; }; if (g.phase !== 'play' || g.scene) return i;
  if (g.act.p === 'walk') { i.mx = 1; if (g.host.x > TREE - 120) i.atk = tap('c', .6); return i; } if (!g.fight) { if (o.roam) { i.mx = Math.sin(g.t * 2) > 0 ? 1 : -1; i.roll = tap('r', 1.1); i.atk = tap('a', .7); } return i; } return pupil(bot, g, st, dt, skill, false);
}
