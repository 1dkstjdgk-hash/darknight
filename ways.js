// One strong foe, one question. The spear and the knight have theirs in feats.js; here are the others, and nobody borrows from anybody:
// smith: where can I stand? archbishop: send his light back. captain: a rally of blades, faster and faster. duke: get in, get out. king: get past the shield, then white and red in one breath.
// emperor: cuts that go off later, in the order they were made. sword master: nothing but a sword, a held blade, and a stance that must not be cut.
import { P, POSE, MOVES, clamp, lerp } from './sim.js';
import { FEAT, cut, warn, blow, inside, side, end } from './feats.js';

const low = P({ cr: 40, ln: .5, hx: -18, hy: -30, sa: 190, fa: 40, fb: -46 }), up = P({ cr: 0, ln: -.16, hx: -2, hy: 66, sa: 126, fa: 16, fb: -22 }), down = P({ cr: 38, ln: .5, hx: 46, hy: -34, sa: -40, fa: 54, fb: -46 }), wide = P({ cr: 36, ln: .1, hx: -36, hy: -30, sa: 186, fa: 24, fb: -56 }), swept = P({ cr: 34, ln: .46, hx: 62, hy: -26, sa: -4, fa: 72, fb: -56 }), butt = P({ cr: 12, ln: .1, hx: 20, hy: 34, sa: 78, fa: 30, fb: -34 }), staff = P({ cr: 2, ln: -.06, hx: 16, hy: 52, sa: 92, fa: 12, fb: -16 });
const bash = P({ cr: 28, ln: .5, hx: -24, hy: -6, sa: 176, fa: 58, fb: -56 }), lifted = P({ cr: 0, ln: -.24, hx: -14, hy: 40, sa: 150, fa: 12, fb: -30 });
/** Half the width of the ground, of one piece of it, how near the duke it is safe, how far his blade goes, how far the hilt and the shield reach. */
export const HALF = 720, CELL = 124, INNER = 150, OUTER = 560, HILT = 178, SLAM = 300, LINE = 66;
const at = (g, i) => g.plan[g.wave].x + (i - Math.floor(HALF / CELL)) * CELL, count = Math.floor(HALF / CELL) * 2 + 1;
/** Is this piece of ground burning, by the way the fire was laid. */
export const burns = (F, i) => ((i + F.o) % F.n + F.n) % F.n !== 0;
export const cellOf = (g, x) => clamp(Math.round((x - g.plan[g.wave].x) / CELL) + Math.floor(HALF / CELL), 0, count - 1), cells = g => Array.from({ length: count }, (_, i) => ({ i, x: at(g, i) }));

/** Beats: every letter is a blow. w white, r red, f only looks like one: the blade comes up and is held. The number is how long after the last one it lands, in hundredths. ! at the end: a rally, which goes on only as long as I stop him, and breaks him when I have stopped them all. */
const BEATS = {
  rally3: 'w72 w60 w52!', rally5: 'w70 w58 w50 w46 w43!', rally7: 'w66 w55 w48 w44 w42 w40 w38!', press: 'w64 w52 r66', press2: 'w62 w50 w46 r64',
  twin1: 'w66 r62 w56', twin2: 'r66 w56 w46 r64', twin3: 'w62 w46 r62 w52 r64', twin4: 'r64 w52 r62 w50 w44',
  held1: 'w62 f52 w46 w42', held2: 'f58 w50 w40 f46 w48', held3: 'w58 w42 w42 f50 w44 r66', long: 'w58 w42 w40 w46 f48 w42 w40', chase: 'w56 r64 w48 w42 f48 w44',
};
const WIND = { captain: ['k1', 'g2', 'k2'], king: ['k1', 's1', 'k2'], blade: ['r1', 'r2', 'r3'] };
const script = s => { const all = s.endsWith('!'); return { all, L: s.replace('!', '').split(' ').map(b => ({ k: b[0], T: +b.slice(1) / 100 })) }; };
const beats = name => ({
  open(g, f, c) { const S = script(BEATS[name]); c.beats = S.L; c.all = S.all; c.i = 0; c.b = -(c.late || 0); c.won = 0; f.dir = side(g, f); },
  step(g, f, c, dt) {
    const h = g.host, B = c.beats[c.i]; if (!B) { c.rest += dt; if (c.rest > .14) end(g, f); return; } c.b += dt; const quick = f.rage ? .93 : 1, T = B.T * quick, left = T - c.b, D = Math.abs(h.x - f.x), W = MOVES[WIND[f.kind]?.[c.i % 3] || 'k1'].k, red = B.k === 'r', K = c.feint || 0;
    if (left > .1) { f.dir = side(g, f); if (D > 112) { const v = Math.min((D - 104) / Math.max(.08, left - .08), D > 260 ? 2600 : 900); f.x += f.dir * v * dt; f.fast = v > 1100 ? 1 : 0; } } else f.fast = 0;
    f.eta = left; if (B.k === 'f') { g.blend(f, c.b < T * .55 ? W[0][1] : up, dt, c.b < T * .55 ? 22 : 12); c.held = 1; } else { g.blend(f, red ? up : W[0][1], dt, 22); if (left < (red ? .5 : .42)) warn(g, f, red); }
    if (left > 0) return; c.i++; c.b = 0; c.held = 0; const last = c.i >= c.beats.length; if (last) c.rest = 0; if (B.k === 'f') return;
    f.fast = 0; f.pose = { ...(red ? MOVES.k2 : MOVES[WIND[f.kind]?.[(c.i - 1) % 3] || 'k1']).k[1][1] }; g.say('swing', { f, heavy: red ? 1 : 0 }); f.vx = f.dir * 120; c.more = !last; let won = false; if (D < 215) won = blow(g, f, red ? cut(30, 30, 1) : cut(c.all ? 22 : 17, 15)); if (f.state !== 'feat' || f.feat !== c) return;
    f.warned = f.red = false; f.hit = new Set(); if (!c.all) return; if (won) { c.won++; f.bal = Math.max(0, f.bal - 14); g.say('clash', { x: (h.x + f.x) / 2, f, n: c.won, all: c.beats.length, dir: f.dir }); if (last) { c.i = 99; g.say('outdone', { f, dir: -f.dir }); f.vx = -f.dir * 420; g.crack(f); } } else { c.i = 99; c.rest = -.1; } /* he has got through: it is over */
  },
});

Object.assign(FEAT, {
  /** The hammer goes down where he stands, and the ground catches fire: some pieces of it burn, some do not. Struck again, they change places. */
  forge: fire(0), forge2: fire(1), turn: fire(2),
  /** Lights over his staff that come one after another, each at its own speed. Stopped in the last moment they go back and break what is around him. */
  light2: lights('ww'), light3: lights('www'), light4: lights('wwww'), light5: lights('wwrww'),
  /** The great sword goes round him on its whole length: only next to him there is room. Twice, so that no roll is long enough. */
  sweep: {
    open(g, f, c) { c.T = (.94 + clamp((Math.abs(g.host.x - f.x) - INNER) / 850, 0, .42)) * (f.rage ? .9 : 1) + c.late; /* whoever is far away gets the time to come in */ f.dir = side(g, f); },
    step(g, f, c, dt) {
      const h = g.host, two = c.T + .36, hit = n => { f.dir = n ? -c.d : c.d; f.pose = { ...swept }; f.vx = 0; c.at = c.t; c.n = n + 1; g.say('swing', { f, heavy: 1 }); g.say('sweep', { x: f.x, f, dir: f.dir }); const D = Math.abs(h.x - f.x); f.hit = new Set(); if (D > INNER && D < OUTER) { const d = f.dir; f.hit.has(h) || g.hitHost(f, h, cut(30, 30, 1)); f.dir = d; } };
      if (c.t < c.T) { if (c.t < c.T * .5) f.dir = side(g, f); c.d = f.dir; g.blend(f, wide, dt, 12); f.eta = c.T - c.t; if (f.eta < .5) warn(g, f, 1); return; } if (!c.n) hit(0); if (f.state !== 'feat') return; if (c.t >= two && c.n < 2) hit(1); if (f.state !== 'feat') return;
      if (c.n === 1 && c.t > c.T + .1) g.blend(f, wide, dt, 14); f.eta = c.n < 2 ? two - c.t : 9; if (c.t > two + .22) { f.dir = side(g, f); end(g, f); }
    },
  },
  /** And whoever stays next to him gets the other end of it. */
  hilt: {
    open(g, f, c) { c.T = .84 * (f.rage ? .92 : 1) + c.late; },
    step(g, f, c, dt) { const h = g.host; if (c.t < c.T) { f.dir = side(g, f); g.blend(f, butt, dt, 14); f.eta = c.T - c.t; if (f.eta < .5) warn(g, f, 1); return; } if (!c.done) { c.done = 1; f.eta = 9; f.pose = { ...down }; g.hold(.04); g.say('plant', { x: f.x, f }); g.say('hilt', { x: f.x, f }); if (Math.abs(h.x - f.x) < HILT) { blow(g, f, cut(26, 34, 1)); if (f.state !== 'feat') return; } } g.blend(f, down, dt, 18); if (c.t > c.T + .22) end(g, f); },
  },
  /** Behind the shield, straight through everything. When he stops, his back is turned to me. */
  charge: {
    open(g, f, c) { c.d = side(g, f); c.go = .74 * (f.rage ? .9 : 1) + c.late; },
    step(g, f, c, dt) {
      const h = g.host, V = 1050; if (c.t < c.go) { if (!f.warned) c.d = side(g, f); f.dir = c.d; g.blend(f, bash, dt, 16); f.eta = c.go - c.t + Math.max(0, Math.abs(h.x - f.x) - 74) / V; if (f.eta < .52) warn(g, f, 1); return; }
      if (!c.e) { c.e = inside(g, f.x + c.d * (Math.max(60, (h.x - f.x) * c.d) + 250)); f.fast = f.ram = 1; /* nobody's body stops him */ g.say('dart', { f, x: f.x, cut: 1 }); }
      if (!c.end) { f.eta = Math.max(0, (h.x - f.x) * c.d - 74) / V; warn(g, f, 1); f.x += c.d * V * dt; f.dir = c.d; f.pose = { ...bash }; if (Math.abs(h.x - f.x) < 76 && (h.x - f.x) * c.d > -20 && !f.hit.has(h)) { g.hitHost(f, h, cut(30, 34, 1)); if (f.state !== 'feat') return; f.dir = c.d; } if ((c.e - f.x) * c.d <= 0 || c.t > c.go + 1.9) { c.end = c.t; c.hit = 1; f.fast = f.ram = 0; f.bare2 = 1; f.vx = c.d * 160; g.say('land', { x: f.x, f, hard: 1 }); } return; }
      f.eta = 9; f.dir = c.d; g.blend(f, POSE.broken, dt, 9); if (c.t > c.end + (f.rage ? .75 : .95)) { f.bare2 = 0; f.dir = side(g, f); end(g, f); }
    },
  },
  /** The shield goes up over his head, to come down on everything around. So long nothing covers him. */
  heave: {
    open(g, f, c) { c.T = 1.02 * (f.rage ? .9 : 1) + c.late; f.bare2 = 1; },
    step(g, f, c, dt) { const h = g.host; if (c.t < c.T) { f.dir = side(g, f); const D = Math.abs(h.x - f.x); if (c.t < .4 && D > 190) f.x += f.dir * Math.min(420 * dt, D - 190); g.blend(f, lifted, dt, 12); f.eta = c.T - c.t; if (f.eta < .52) warn(g, f, 1); return; } if (!c.done) { c.done = 1; f.bare2 = 0; f.eta = 9; f.pose = { ...down }; g.hold(.06); g.say('crash', { x: f.x, f }); if (Math.abs(h.x - f.x) < SLAM) { blow(g, f, cut(34, 40, 1)); if (f.state !== 'feat') return; } } g.blend(f, down, dt, 18); if (c.t > c.T + .3) end(g, f); },
  },
  /** For a breath everything stands still but him: he cuts the air again and again, and the cuts stay there. Then they go off in the order they were made. */
  rain: lines('ripple'), halves: lines('halves'), gap: lines('gap'), comb: lines('comb'),
  /** He lets a cut slide off his blade and is behind me with it. */
  glide: { open(g, f, c) { c.a = f.x; c.b = inside(g, g.host.x - side(g, f) * 118); f.fast = 1; }, step(g, f, c, dt) { const q = clamp(c.t / .2, 0, 1); f.x = lerp(c.a, c.b, q * q * (3 - 2 * q)); g.blend(f, low, dt, 26); if (q >= 1) { f.fast = 0; f.dir = side(g, f); end(g, f); } } },
  ...Object.fromEntries(Object.keys(BEATS).map(k => [k, beats(k)])),
});

function fire(way) {
  return { open(g, f, c) { c.T = .5 + c.late; }, step(g, f, c, dt) {
    if (c.t < c.T) { f.dir = side(g, f); g.blend(f, up, dt, 15); return; } if (!c.done) { c.done = 1; f.pose = { ...down }; g.hold(.05); g.say('plant', { x: f.x + f.dir * 60, f }); g.say('forge', { x: f.x, f }); const i = cellOf(g, g.host.x), was = g.fire, n = way === 1 ? 3 : was && way === 2 ? was.n : 2;
      let o; if (was && way === 2) { o = was.o + (g.rnd() < .5 && n > 2 ? 2 : 1); } else o = n - i % n + 1; /* where I stand is among the first to burn */ g.fire = { n, o, t: 0, T: n > 2 ? 1.2 : 1, L: 7.5, f, old: was && was.t > was.T && was.t < was.L ? { n: was.n, o: was.o } : null }; }
    g.blend(f, down, dt, 18); if (c.t > c.T + (way === 1 ? .95 : .75)) end(g, f); } }; /* the hammer sticks until everybody could have found a place */
}
/** The burning ground. A step through it does nothing; whoever stands in it burns. */
export function stepFire(g, dt) {
  const F = g.fire; if (!F) return; F.t += dt; if (F.t > F.L) { g.fire = null; g.heat = 0; return; } const h = g.host, i = cellOf(g, h.x), hot = F.t >= F.T ? burns(F, i) : F.old && F.t < F.T ? burns(F.old, i) : false; if (F.t >= F.T && !F.lit) { F.lit = 1; g.say('blaze', { x: h.x }); }
  const still = !['roll', 'parry', 'dead', 'hurt'].includes(h.state) && !(h.inv > 0) && !(g.par > 0); g.heat = hot && still ? (g.heat || 0) + dt : Math.max(0, (g.heat || 0) - dt * 3); if (g.heat > .34) { g.heat = 0; h.hp -= h.max * .06 * (F.f.ease || 1); h.bal += 8; h.inv = .12; h.flash = .06; h.flinch = .15; g.soul = Math.max(0, g.soul - 1); g.say('scorch', { x: h.x }); if (h.hp <= 0) g.fall(F.f); }
}
function lights(row) {
  return { open(g, f, c) { c.n = 0; c.T = .62 + c.late; const h = g.host, D = Math.abs(h.x - f.x); let t = c.T + .5; const V = [760, 560, 980, 680, 900]; c.L = [...row].map((k, i) => { const v = V[(i + (f.turnN || 0)) % 5]; t += i ? row[i - 1] === 'r' ? .86 : [.62, .46, .74, .5][(i + (f.turnN || 0)) % 4] * (f.rage ? .88 : 1) : 0; return { k, v, t, hit: new Set() }; }); f.turnN = (f.turnN || 0) + 1; c.D = Math.max(260, D); }, step(g, f, c, dt) {
    const h = g.host; f.dir = side(g, f); g.blend(f, staff, dt, 12); if (c.t < .16 && Math.abs(h.x - f.x) < 250) { f.vx = -f.dir * 760; } const D = Math.abs(h.x - f.x); c.t0 ??= 0; for (const L of c.L) if (!L.out && c.t >= L.t - Math.max(0, D - 104) / L.v && c.t > c.T * .7) { L.out = 1; g.shots.push({ x: f.x + f.dir * 60, dir: f.dir, t: -1.2, hit: L.hit, kind: f.kind, ease: f.ease, orb: 1, red: L.k === 'r', v: L.v, from: f }); g.say('orb', { x: f.x + f.dir * 60, f, dir: f.dir }); }
    if (c.L.every(L => L.out) && c.t > c.L.at(-1).t + .25) end(g, f); } };
}
function lines(way) {
  return { open(g, f, c) { c.T = .34; c.n = 0; const h = g.host, W = LINE * 2, o0 = h.x - g.plan[g.wave].x, edge = Math.abs(o0) > HALF - 170, s = edge && way === 'halves' ? Math.sign(o0) : g.rnd() < .5 ? -1 : 1, x0 = h.x, out = []; /* in a corner there is always room on the side he leaves */ const add = (x, t) => out.push({ x, T: t }); const q = f.rage ? .88 : 1;
      if (way === 'ripple') for (let i = -4; i < 5; i++) add(x0 + s * i * W, (i + 4) * .15); /* it runs over the ground towards me and past: into it, not away */
      else if (way === 'halves') { for (let i = 0; i < 4; i++) add(x0 + s * (i * W + 10), i * .03); for (let i = 1; i < 5; i++) add(x0 - s * (i * W - 10), 1 + i * .03); }
      else if (way === 'gap') { const e = (Math.abs(o0) > HALF - 340 ? -Math.sign(o0) : s) * (g.rnd() < .5 ? 1 : 2); for (let i = -4; i < 5; i++) if (i !== e) add(x0 + i * W, Math.abs(i) * .04); }
      else for (let i = -4; i < 5; i++) add(x0 + i * W, i % 2 ? 1 : 0);
      c.out = out.map((o, i) => ({ ...o, i, wait: (1.12 + o.T) * q })); const last = Math.max(...c.out.map(o => o.wait)); c.free = f.phase > 1 && ['halves', 'comb'].includes(way) ? 1.24 * q + .06 : last - .2; /* first he waits until all is over; in his second life his blade comes in between, with room to answer both */ f.fast = 1; g.say('still', { f }); },
    step(g, f, c, dt) { const h = g.host, all = c.out.length; f.dir = side(g, f); const n = Math.min(all, Math.floor((c.t - .12) / .05)); while (c.n < n) { const o = c.out[c.n++], w = g.plan[g.wave]; if (Math.abs(o.x - w.x) < HALF + 90) { (g.lines ||= []).push({ x: o.x, t: 0, T: o.wait - c.n * .05, a: (c.n * 2.4) % 1.1 - .55, f, ease: f.ease, i: o.i, hit: new Set() }); g.say('scar', { x: o.x, f }); } f.pose = { ...(c.n % 2 ? swept : up) }; } g.blend(f, c.n % 2 ? wide : butt, dt, 20); if (c.n >= all) f.fast = 0; if (c.t > Math.max(.12 + all * .05 + .16, c.free)) end(g, f); } };
}
export function stepLines(g, dt) {
  const L = g.lines; if (!L?.length) return; const h = g.host; for (const l of L) { l.t += dt; if (l.t < l.T || l.up) continue; l.up = 1; g.say('scarred', { x: l.x, a: l.a, kind: l.f.kind }); if (Math.abs(h.x - l.x) < LINE) g.hitHost({ x: l.x + (h.x < l.x ? 6 : -6), dir: h.x < l.x ? -1 : 1, kind: l.f.kind, name: 'slam', hit: l.hit, vx: 0, bal: 0, balMax: 1e9, ease: l.ease, mark: 1 }, h, cut(24, 24, 1)); } g.lines = L.filter(l => l.t < l.T + .4);
}
/** For the test players: where it is safe to stand, or nothing if it is safe here. */
export function refuge(g) {
  const h = g.host, w = g.plan[g.wave], ok = x => Math.abs(x - w.x) < HALF - 4;
  for (const f of g.foes) if (f.state === 'feat') { const c = f.feat, D = Math.abs(h.x - f.x), s = Math.sign(h.x - f.x) || 1; if (c.k === 'sweep' && c.n !== 2) { if (D > INNER - 14 && D < OUTER + 30) return { key: c, walk: D > OUTER ? s : -s, eta: f.eta, far: D > OUTER ? 0 : D - INNER + 14 }; return { key: c, hold: 1 }; } if (c.k === 'hilt' && !c.done) { if (D >= HILT + 12) return { key: c, hold: 1 }; const out = ok(h.x + s * (HILT + 14 - D)); return out ? { key: c, walk: s, eta: f.eta, far: HILT - D } : { key: c, red: true, way: -s, eta: f.eta }; } if (c.k === 'heave' && !c.done && f.eta < .5 && D < SLAM) return { key: c, red: true, way: -s, eta: f.eta }; }
  const L = (g.lines || []).filter(l => !l.up); if (L.length) { const near = L.filter(l => Math.abs(l.x - h.x) < LINE + 12); if (near.length) { const soon = Math.min(...near.map(l => l.T - l.t)); if (soon < .62) { let best = 0, b = 1e9; for (let d = -330; d <= 330; d += 30) { const x = h.x + d; if (!ok(x)) continue; const over = L.filter(l => Math.abs(l.x - x) < LINE + 10 && l.T - l.t < soon + .3); if (!over.length && Math.abs(d) < b) { b = Math.abs(d); best = Math.sign(d); } } const l0 = near.find(l => l.T - l.t === soon); if (best && b < (soon - .02) * 300 + 20) return { key: near[0], walk: best, eta: soon, far: b }; if (soon < .4) { /* no way out in time: through it, towards what has gone off already */ const later = L.filter(l => l !== l0), m = later.length ? later.reduce((a, l) => a + l.x, 0) / later.length : h.x + 1; return { key: l0, red: true, way: Math.sign(h.x - m) || 1, eta: soon }; } } } }
  const F = g.fire; if (F) { const now = F.t < F.T - .8 && F.old ? F.old : F, i = cellOf(g, h.x); if (burns(now, i)) { for (let d = 1; d < 4; d++) for (const s of [Math.sign(h.x - at(g, i)) || 1, -(Math.sign(h.x - at(g, i)) || 1)]) { const j = i + s * d; if (j >= 0 && j < count && !burns(now, j) && ok(at(g, j))) return { key: F, fire: 1, walk: s, eta: Math.max(.05, F.T - F.t + .3), calm: now === F && F.t < F.T ? 0 : 1, far: Math.abs(at(g, j) - h.x) - CELL / 2 + 12 }; } } }
  return null;
}
