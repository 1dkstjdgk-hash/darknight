// What the strong foes do that no ordinary person can: they vanish, leap out of the picture, pass through me in one breath, spin through the air, break the ground.
// Every one of these asks for one answer only. White: stop it. Red: roll, or do not stand there. No names are ever shown.
// Whoever strikes with one of them begins where he stands, on whichever side of me that is: nobody goes to another place first (tools/place.mjs).
import { P, POSE, MOVES, KIND, mix, clamp, lerp } from './sim.js';

const cut = (dmg, bal, heavy) => ({ dmg, bal, heavy: heavy ? 1 : 0 });
const CROUCH = P({ cr: 40, ln: .5, hx: -18, hy: -30, sa: 190, fa: 40, fb: -46 }), BACK = P({ cr: 34, ln: .42, hx: -30, hy: -6, sa: 184, fa: 34, fb: -54 }), PAST = P({ cr: 36, ln: .76, hx: 64, hy: -6, sa: -4, fa: 96, fb: -68 }), SPIN = P({ cr: 30, ln: .3, hx: 52, hy: 8, sa: 4, th: 0, ox: -30, oy: 6, fa: 22, fb: -14, ya: 26, yb: 22 }), UP = P({ cr: 0, ln: -.1, hx: 4, hy: 64, sa: 120, fa: 16, fb: -20, ya: 28, yb: 18 }), DOWN = P({ cr: 14, ln: .34, hx: 40, hy: -62, sa: -88, fa: 26, fb: -18, ya: 30, yb: 22 }), PLANT = P({ cr: 22, ln: .46, hx: 48, hy: 0, sa: -58, fa: 40, fb: -44 }), FLIP = P({ cr: 34, ln: .2, hx: 24, hy: -20, sa: 60, fa: 18, fb: -10, ya: 24, yb: 24 });
/** The weapon in the ground: only its point goes in, however long it is. */
const LONG = { spear: 138, knight: 108, smith: 90, archbishop: 124, captain: 118, duke: 150, king: 126, emperor: 134, blade: 128 }, stuck = f => { const L = LONG[f.kind] || 110; return P({ cr: 38, ln: .5, hx: 46, hy: -34, sa: -Math.asin(Math.min(.96, 66 / L)) * 57.3, fa: 54, fb: -46 }); };
/** How far around a landing, a spinning blade and a crack in the ground it hurts. */
export const WIDE = { dive: 124, wheel: 80, burst: 62 };
const DASH = 4800; // how fast somebody passes
const TOP = 780; // how high somebody leaps: well out of the picture
/** How far from the middle of the ground he may go: I stop at 720, so there is always room for him behind me. */
const EDGE = 830;
const quick = f => f.rage ? .88 : 1, inside = (g, x) => { const w = g.plan[g.wave]; return clamp(x, w.x - EDGE, w.x + EDGE); }, side = (g, f) => Math.sign(g.host.x - f.x) || f.dir;
const warn = (g, f, red) => { if (f.warned) return; f.warned = true; f.red = !!red; g.say('warn', { f, red: !!red }); };
/** The moment the blade meets me. True when I have stopped it. */
const blow = (g, f, m) => { const n = g.parries; if (f.hit.has(g.host)) return false; f.dir = Math.sign(g.host.x - f.x) || f.dir; g.hitHost(f, g.host, m); return g.parries > n; };

const FEAT = {
  /** Gone, and there again behind me. Light gathers where he will stand. What follows is an ordinary blow. */
  blink: {
    open(g, f, c) { c.T = .66 * quick(f) + c.late; const s = side(g, f) * (g.rnd() < .78 ? 1 : -1); const x = g.host.x + s * 128; c.s = Math.abs(inside(g, x) - x) > 4 ? -s : s; c.x = inside(g, g.host.x + c.s * 128); },
    step(g, f, c, dt) {
      const h = g.host; if (c.t < .15) { g.blend(f, CROUCH, dt, 26); return; } if (!f.off) { f.off = 1; f.fade = 1; g.say('vanish', { f, x: f.x }); } if (c.t < c.T - .26) c.x = inside(g, h.x + c.s * 128);
      if (c.t < c.T) return; f.x = c.x; f.dir = Math.sign(h.x - f.x) || 1; f.off = 0; f.fade = 0; f.pose = { ...BACK }; g.say('appear', { f, x: f.x }); end(g, f);
    },
  },
  /** Over my head on the shaft of the spear, or with one turn in the air. */
  vault: {
    open(g, f, c) { c.a = f.x; c.d = side(g, f); },
    step(g, f, c, dt) {
      const h = g.host, A = .30, L = .50; if (c.t < A) { f.dir = side(g, f); c.d = f.dir; g.blend(f, PLANT, dt, 18); c.a = f.x; c.b = inside(g, h.x + c.d * 170); return; } if (!c.up) { c.up = 1; f.fast = 1; g.say('leap', { f, x: f.x }); }
      const q = clamp((c.t - A) / L, 0, 1); f.x = lerp(c.a, c.b, q); f.off = q > .12 && q < .9 ? 1 : 0; f.pose = mix(PLANT, FLIP, Math.min(1, q * 3)); f.pose.up = Math.sin(Math.PI * q) * 215; f.pose.rot = 6.2832 * q; if (q < 1) return; f.pose = { ...CROUCH }; f.fast = 0; f.off = 0; f.dir = side(g, f); g.say('land', { x: f.x, f, hard: 1 }); end(g, f);
    },
  },
  /** Out of the picture, and down again on the spot his shadow has chosen. Then the weapon sticks in the ground for a moment. */
  dive: {
    open(g, f, c) { c.x = f.x; c.lock = .98 * quick(f) + c.late; c.fall = c.lock + Math.max(.48, .52 * quick(f)); },
    step(g, f, c, dt) {
      const h = g.host; if (c.t < .22) { g.blend(f, CROUCH, dt, 22); return; } if (!c.up) { c.up = 1; f.off = 1; f.fast = 1; c.from = f.x; g.say('leap', { f, x: f.x }); }
      if (c.t < .46) { const q = (c.t - .22) / .24; f.pose = mix(CROUCH, UP, Math.min(1, q * 3)); f.pose.up = TOP * q * (2 - q); c.x = f.x; return; } f.fast = 0;
      if (c.t < c.lock) { f.fade = 1; c.x = inside(g, lerp(c.x, h.x, 1 - Math.exp(-13 * dt))); f.x = c.x; return; } warn(g, f, 1); f.eta = c.fall - c.t;
      if (c.t < c.fall) { const q = clamp((c.t - c.fall + .12) / .12, 0, 1); f.fade = q > 0 ? 0 : 1; f.fast = q > 0 ? 1 : 0; f.x = c.x; f.pose = { ...DOWN, up: TOP * (1 - q * q) }; return; }
      if (!c.hit) { c.hit = 1; f.off = 0; f.fast = 0; f.fade = 0; f.pose = { ...stuck(f) }; g.hold(.05); g.say('crash', { x: f.x, f }); if (Math.abs(h.x - f.x) < WIDE.dive) { blow(g, f, cut(34, 38, 1)); if (f.state !== 'feat') return; } }
      g.blend(f, stuck(f), dt, 20); if (c.t > c.fall + (f.queue.length ? .5 : .3)) end(g, f);
    },
  },
  /** He crouches where he stands, a thin line through the air, and he has already passed. */
  pass: {
    open(g, f, c) { c.d = side(g, f); c.go = .70 * quick(f) + c.late; },
    step(g, f, c, dt) {
      const h = g.host, A = .16; if (!f.warned) c.d = side(g, f); /* he turns with me until the sign, never after it */ if (c.t < A) { f.dir = c.d; g.blend(f, CROUCH, dt, 26); return; }
      if (c.t < c.go) { f.dir = c.d; g.blend(f, BACK, dt, 20); f.eta = c.go - c.t + Math.max(0, Math.abs(h.x - f.x) - 64) / DASH; c.line = 1; if (f.eta < .47) warn(g, f, 0); return; }
      if (!c.run) { c.run = c.t; c.a = f.x; c.e = inside(g, Math.max(0, (h.x - f.x) * c.d) * c.d + f.x + c.d * 290); c.L = Math.max(.1, Math.abs(c.e - f.x) / DASH); f.fast = 1; f.pose = { ...PAST }; g.say('dart', { f, x: f.x, cut: 1 }); g.say('swing', { f, heavy: 1 }); }
      const q = clamp((c.t - c.run) / c.L, 0, 1); if (!c.end) { const x = lerp(c.a, c.e, q); if (!c.hit && (h.x - x) * c.d < 64) { c.hit = 1; if ((h.x - c.a) * c.d > -30) { f.x = h.x - c.d * 60; f.dir = c.d; const n = g.parries; f.hit.has(h) || g.hitHost(f, h, cut(24, 20)); if (f.state !== 'feat') return; if (g.parries > n) { c.e = inside(g, h.x + c.d * 150); c.a = f.x; } } } f.x = lerp(c.a, c.e, q); f.dir = c.d; if (q >= 1) { c.end = c.t; f.fast = 0; f.vx = c.d * 260; } return; }
      g.blend(f, PAST, dt, 8); if (c.t > c.end + .24) { f.dir = side(g, f); end(g, f); }
    },
  },
  /** The whole body becomes a wheel with a blade on it. Under it there is room. */
  wheel: {
    open(g, f, c) { c.d = side(g, f); c.go = .62 * quick(f) + c.late; c.spin = 0; f.fast = 1; f.off = 1; g.say('leap', { f, x: f.x }); },
    step(g, f, c, dt) {
      const h = g.host, V = 720; if (c.t < c.go) { const q = clamp(c.t / Math.min(.4, c.go), 0, 1); if (!f.warned) c.d = side(g, f); f.dir = c.d; c.spin += dt * lerp(6, 25, c.t / c.go); f.pose = { ...SPIN, up: 70 * Math.sin(Math.PI * Math.min(1, q) * .5), rot: c.spin }; f.eta = Math.max(0, (h.x - f.x) * c.d - 70) / V + c.go - c.t; if (f.eta < .52) warn(g, f, 1); return; }
      if (!c.e) { c.e = inside(g, f.x + c.d * (Math.max(80, (h.x - f.x) * c.d) + 300)); g.say('dart', { f, x: f.x, cut: 1 }); } f.eta = Math.max(0, (h.x - f.x) * c.d - 70) / V; if (f.eta < .52) warn(g, f, 1);
      f.x += c.d * V * dt; c.spin += dt * 25; f.dir = c.d; f.pose = { ...SPIN, up: 40, rot: c.spin }; if (Math.abs(h.x - f.x) < WIDE.wheel && (h.x - f.x) * c.d > -24 && !f.hit.has(h)) { /* whoever has got behind him is safe */ const d = f.dir; g.hitHost(f, h, cut(30, 30, 1)); if (f.state !== 'feat') return; f.dir = d; }
      if ((c.e - f.x) * c.d > 0 && c.t < c.go + 2.4) return; f.off = 0; f.fast = 0; f.pose = { ...stuck(f) }; f.vx = c.d * 240; g.say('land', { x: f.x, f, hard: 1 }); f.feat = { k: 'rest', t: 0, T: .34 };
    },
  },
  rest: { step(g, f, c, dt) { g.blend(f, stuck(f), dt, 12); if (c.t > c.T) { f.dir = side(g, f); end(g, f); } } },
  /** The weapon goes into the ground, cracks run out from it, and what is below comes up. There is room between them, and he stands still so long. */
  burst: {
    open(g, f, c) { c.d = side(g, f); },
    step(g, f, c, dt) {
      const h = g.host, A = .40 + c.late; if (c.t < A) { f.dir = side(g, f); g.blend(f, UP, dt, 16); f.pose.ya = f.pose.yb = 0; return; } if (!c.down) { c.down = 1; f.pose = { ...stuck(f) }; g.hold(.03); g.say('plant', { x: f.x + f.dir * 60, f }); const near = Math.abs(h.x - f.x); for (const i of [0, -1, 1, -2, 2]) { const x = h.x + i * 192; if (Math.abs(x - f.x) < 70 && near > 90) continue; g.marks.push({ x, t: 0, T: .80 * Math.max(.94, quick(f)) + Math.abs(i) * .05, f, kind: f.kind, hit: new Set() }); } }
      g.blend(f, stuck(f), dt, 20); if (c.t > A + .92) end(g, f);
    },
  },
  /** A cut so wide that it leaves the blade and goes on along the ground. Stopped in the last moment it goes back. */
  wave: {
    open(g, f, c) { c.go = .58 * quick(f) + c.late; },
    step(g, f, c, dt) {
      if (c.t < c.go) { f.dir = side(g, f); g.blend(f, MOVES.a2.k[0][1], dt, 18); f.eta = c.go - c.t + Math.max(0, Math.abs(g.host.x - f.x) - 110) / 780; if (f.eta < .48) warn(g, f, 0); return; }
      if (!c.out) { c.out = 1; f.eta = 9; f.pose = { ...MOVES.a2.k[1][1] }; const at = f.x + f.dir * clamp(Math.abs(g.host.x - f.x) - 60, 10, 80); /* never behind me */ g.shots.push({ x: at, dir: f.dir, t: 0, hit: f.hit, kind: f.kind, ease: f.ease, moon: 1, from: f }); g.say('swing', { f, heavy: 1 }); g.say('moon', { x: at, dir: f.dir, f }); }
      g.blend(f, MOVES.a2.k[2][1], dt, 10); if (c.t > c.go + .3) end(g, f);
    },
  },
  /** Not a blow: how such a one comes near, and how he gets away again. */
  close: { open(g, f, c) { c.a = f.x; c.b = g.host.x - side(g, f) * 215; f.dir = side(g, f); f.fast = 1; g.say('dart', { f, x: f.x }); }, step(g, f, c, dt) { const q = clamp(c.t / .24, 0, 1); f.x = lerp(c.a, c.b, 1 - (1 - q) ** 3); g.blend(f, CROUCH, dt, 24); if (q >= 1) end(g, f); } },
  flip: { open(g, f, c) { c.d = side(g, f); c.a = f.x; c.b = inside(g, f.x - c.d * 250); f.fast = 1; g.say('leap', { f, x: f.x, low: 1 }); }, step(g, f, c) { const q = clamp(c.t / .44, 0, 1); f.x = lerp(c.a, c.b, q); f.dir = c.d; f.off = q > .1 && q < .8 ? 1 : 0; f.pose = { ...FLIP, up: Math.sin(Math.PI * q) * 105, rot: -6.2832 * q }; if (q >= 1) { f.pose = { ...CROUCH }; g.say('land', { x: f.x, f }); end(g, f); } } },
};
export const isFeat = n => n[0] === '@';
export function feat(g, f, name) { const k = name.replace(/[@~!]/g, ''); f.state = 'feat'; f.t = 0; f.move = null; f.name = k; f.hit = new Set(); f.warned = f.red = false; f.sure = true; f.eta = 9; f.fast = 0; f.off = 0; f.vx = 0; f.feat = { k, t: 0, late: name.includes('~') ? .26 : 0 }; FEAT[k].open?.(g, f, f.feat); }
export function stepFeat(g, f, dt) { const c = f.feat; c.t += dt; f.x += f.vx * dt; f.vx *= Math.exp(-7 * dt); FEAT[c.k].step(g, f, c, dt); }
/** What was left behind when he is stopped in the middle of it. */
export function drop(f) { f.feat = null; f.off = f.fast = 0; f.fade = 0; f.pose.up = 0; f.pose.rot = 0; }
function end(g, f) { drop(f); const q = f.queue.shift(); if (q) { f.chain = 1; g.start(f, q); return; } const p = f.pat; f.chain = 0; g.set(f, 'idle'); if (p) g.tire(f, p.rest * .85); else f.cd = Math.min(f.cd, .15); }
/** What comes up out of the ground. */
export function stepMarks(g, dt) {
  const h = g.host; for (const m of g.marks) { m.t += dt; if (m.t < m.T || m.up) continue; m.up = 1; g.say('erupt', { x: m.x, kind: m.kind }); if (Math.abs(h.x - m.x) < WIDE.burst) g.hitHost({ x: m.x + (h.x < m.x ? 6 : -6), dir: h.x < m.x ? -1 : 1, kind: m.kind, name: 'slam', hit: m.hit, vx: 0, bal: 0, balMax: 1e9, ease: m.f.ease, mark: 1 }, h, cut(26, 26, 1)); } g.marks = g.marks.filter(m => m.t < m.T + .55);
}
/** What is about to reach me, how soon in truth, and what answers it: for the one time each of these is shown slowly. */
export function coming(g) {
  const h = g.host, out = [], put = (k, key, f, eta, way) => out.push({ k, key, f, eta, way: way || Math.sign(f.x - h.x) || h.dir }), centre = Math.sign(g.plan[g.wave].x - h.x) || 1;
  for (const m of g.marks) if (!m.up && !m.hit.has(h) && Math.abs(m.x - h.x) < WIDE.burst) put('burst', 'roll', m.f, m.T - m.t, centre);
  for (const s of g.shots) if (s.moon && !s.back && !s.hit.has(h) && Math.sign(h.x - s.x) === s.dir) put('wave', 'guard', s.from, (Math.abs(h.x - s.x) - 44) / 780, -s.dir);
  for (const f of g.foes) {
    if (f.fin || f.above || f.hit?.has(h)) continue; const D = Math.abs(h.x - f.x), c = f.feat;
    if (f.state === 'bait') put('bait', 'wait', f, 0);
    else if (f.state === 'feat') {
      if (c.k === 'pass' && !c.hit && !c.end) put('pass', 'guard', f, (c.run ? 0 : c.go - c.t) + Math.max(0, D - 64) / DASH, -c.d);
      if (c.k === 'wheel' && (h.x - f.x) * c.d > 0) put('wheel', 'roll', f, Math.max(0, c.go - c.t) + Math.max(0, D - WIDE.wheel) / 720, -c.d);
      if (c.k === 'dive' && f.warned && !c.hit && D < WIDE.dive) put('dive', 'roll', f, c.fall - c.t, centre);
      if (c.k === 'wave' && !c.out) put('wave', 'guard', f, c.go - c.t + Math.max(0, D - clamp(D - 60, 10, 80) - 44) / 780);
    } else if (f.state === 'move' && f.mt < f.move.hit[0] && !f.move.shot && D < f.move.reach + KIND[f.kind].foe.reach + 40) put(f.sly || (f.strong ? 'plain' : f.move.heavy ? 'red' : 'white'), f.move.heavy ? 'roll' : 'guard', f, f.left ?? 9);
  }
  return out;
}
/** For the test players: what is coming, and what would answer it. */
export function threat(g) {
  const h = g.host; for (const m of g.marks) if (!m.up && Math.abs(m.x - h.x) < WIDE.burst + 14) return { key: m, walk: Math.sign(h.x - m.x) || 1, eta: m.T - m.t };
  for (const f of g.foes) if (f.state === 'feat' && f.warned && !f.hit.has(h) && f.eta < .6 && !f.feat.hit) return { key: f.hit, red: f.red, way: Math.sign(f.x - h.x) || 1, eta: f.eta };
  for (const s of g.shots) if (!s.back && !s.hit.has(h) && Math.sign(h.x - s.x) === s.dir && Math.abs(h.x - s.x) < 380) return { key: s.hit, red: false, way: -s.dir, eta: Math.abs(h.x - s.x) / 780 }; return null;
}
