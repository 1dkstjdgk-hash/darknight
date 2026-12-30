// What happens between the fights of the trial (?master): people on the road, a home, a fire, and two fights where two things happen at once.
// Only rules and words: props.js draws the things, main.js shows the lines. Nothing here stops the walk with a menu; whoever comes near is spoken to.
import { KIND, POSE, P, MOVES, runPose, clamp, lerp } from './sim.js';

const F0 = KIND.farmer.foe;
KIND.mother = { name: '어머니', rank: 0, light: 1, hp: 1, bal: 1, run: 220, size: .95, combo: ['f1'], power: 1, idle: 'stand', fam: 'folk', foe: F0 };
KIND.child = { name: '아이', rank: 0, light: 1, hp: 1, bal: 1, run: 220, size: .66, combo: ['f1'], power: 1, idle: 'stand', fam: 'folk', foe: F0 };
Object.assign(POSE, {
  stand: P({ cr: 5, ln: .05, hx: 9, hy: -57, sa: -60, th: 0, ox: 3, oy: -58, fa: 12, fb: -13, hd: .04 }),
  sitting: P({ cr: 50, ln: .2, hx: 36, hy: -26, sa: -10, th: 0, ox: 33, oy: -30, fa: 44, fb: 30, hd: .2 }),
  resting: P({ cr: 50, ln: .16, hx: 28, hy: -34, sa: 78, th: 0, ox: 30, oy: -40, fa: 44, fb: 30, hd: .22 }),
  dragged: P({ cr: 16, ln: .5, hx: 50, hy: -34, sa: 0, th: 0, ox: 50, oy: -36, fa: 30, fb: -38, hd: -.3 }),
  cower: P({ cr: 42, ln: .62, hx: 20, hy: 10, sa: 100, th: 0, ox: 14, oy: 8, fa: 20, fb: -22, hd: .4 }),
  kneel: P({ cr: 46, ln: .4, hx: -14, hy: -48, sa: 200, th: 0, ox: -16, oy: -46, fa: -8, fb: -30, hd: .5 }),
  forge: P({ cr: 12, ln: .34, hx: 34, hy: -34, sa: -20, th: 0, ox: 40, oy: -44, fa: 28, fb: -28, hd: .3 }),
  forge2: P({ cr: 8, ln: .1, hx: 14, hy: 40, sa: 110, th: 0, ox: 38, oy: -42, fa: 28, fb: -28, hd: .2 }),
  hurried: P({ cr: 8, ln: .16, hx: 40, hy: -6, sa: 60, th: 0, ox: 34, oy: -10, fa: 22, fb: -28, hd: .1 }),
  /* one hand on the sword, the other behind his back: he does not take me seriously */
  one: P({ cr: 3, ln: -.03, hx: 25, hy: -44, sa: -34, th: 0, ox: -17, oy: -40, fa: 15, fb: -18, hd: .03 }),
  two: P({ cr: 15, ln: .13, hx: 20, hy: -22, sa: 58, th: 1, fa: 33, fb: -37, hd: .04 }),
  face: P({ cr: 12, ln: -.18, hx: 10, hy: -54, sa: -60, th: 0, ox: 26, oy: 14, fa: 14, fb: -34, hd: .2 }),
});

/** Room on the road for what happens before a fight, by the number of the fight. */
export const GAP = { 1: 1200, 3: 500, 4: 900, 7: 450, 9: 650, 10: 1000 };
/** The fights where two things happen at once. ward: who is in danger on the left; men: who holds him, who comes after them; guards and the one who gets away on the right. */
export const DUAL = {
  3: { k: 'farmer', men: ['bandit', 'bandit'], more: ['bandit', 'spear'], guards: ['bandit', 'bandit'], run: 'pupil', won: 'letter', cry: '살려 주세요!', runs: '이 편지부터 전해야 한다!', thanks: '고맙습니다. 저는 숲길로 빠질게요.' },
  8: { k: 'smith', men: ['squire', 'spear'], more: ['squire', 'spear'], guards: ['squire', 'spear'], run: 'captain', won: 'officer', cry: '난 칼만 고쳤을 뿐이야!', runs: '본대에 알려라! 검을 쥔 놈이 여기 있다!', thanks: '살았군. 앞에서 기다리마. 그 칼 좀 보자.' },
};
export const LIFE = 4;
const LOOKING = 2, LATEST = 20, FLED = 15, COMMIT = 190;

export const near = (g, x, r) => Math.abs(g.host.x - x) < r;
const talk = (g, f, s, d = 3.2) => g.say('talk', { f, s, d }), voice = (g, s, d = 3) => g.say('voice', { s, d }), note = (g, s, d = 3.4) => g.say('note', { s, d }), ask = (g, k, s) => g.say('ask', { k, s });
const later = (c, d, f) => c.q.push([c.t + d, f]), first = (c, k, f) => { if (!c[k]) { c[k] = 1; f(); } };
/** Somebody on the road who does not fight. act: how he stands; go: where he walks to. */
export function person(g, kind, x, o = {}) { const f = g.make(kind, x, false); Object.assign(f, { dir: -1, act: 'stand', folk: 1, bare: kind !== 'smith', sp: 95 }, o); f.pose = { ...POSE[f.act] }; g.folk.push(f); return f; }
const thing = (g, k, x, o = {}) => { const p = { k, x, t: 0, ...o }; g.props.push(p); return p; };

export function stepFolk(g, dt) {
  for (const f of g.folk) {
    f.t += dt; f.x += f.vx * dt; f.vx *= Math.exp(-7 * dt); if (f.state === 'dead') { g.stepBody(f, dt); continue; } f.flinch = Math.max(0, (f.flinch || 0) - dt); f.flash = Math.max(0, f.flash - dt);
    if (f.go !== undefined && Math.abs(f.go - f.x) > 4) { f.dir = Math.sign(f.go - f.x); f.x += f.dir * Math.min(f.sp * dt, Math.abs(f.go - f.x)); f.ph += f.sp * dt / (f.sp > 200 ? 31 : 22); const s = Math.sin(f.ph), c = Math.cos(f.ph), q = f.sp > 200 ? 1 : .55; g.blend(f, { ...runPose(f.ph, 'farmer'), ln: .1 + .24 * q, th: 0, hx: -26 * c * q + 4, hy: -48, sa: -60, ox: 26 * c * q, oy: -46, fa: c * 46 * q, fb: -c * 46 * q, ya: Math.max(0, -s) * 26 * q, yb: Math.max(0, s) * 26 * q }, dt, 14); }
    else { if (f.go !== undefined) { f.go = undefined; if (f.then) { f.dir = f.then; f.then = 0; } } const p = POSE[f.act], b = Math.sin(g.t * 2.3 + f.look * 9) * 1.6; g.blend(f, f.act === 'forge' && Math.sin(f.t * 7) > .2 ? POSE.forge2 : { ...p, cr: p.cr + b }, dt, f.act === 'forge' ? 18 : 8); }
    if (f.away) f.fade = Math.min(1, (f.fade || 0) + dt * f.away); else if (f.fade > 0) f.fade = Math.max(0, f.fade - dt * 2.5);
  }
  const X = g.host.x; g.folk = g.folk.filter(f => !(f.fade >= 1) && (Math.abs(f.x - X) < 1500 || f.stay)); for (const p of g.props) p.t += dt; g.props = g.props.filter(p => p.x > X - 2200);
}

// ---- the evening before: the only part of the road where I have no sword yet
const HOME = -1600;
export function goHome(g) {
  const h = g.host; g.phase = 'home'; h.x = -2750; h.dir = 1; h.vx = 0; h.pose = { ...POSE.stand }; g.place = 11; const c = g.now = { n: 0, t: 0, q: [], wall: HOME + 60 };
  c.farmer = person(g, 'farmer', -2420, { act: 'stand' }); c.smith = person(g, 'smith', -2060, { act: 'forge' }); thing(g, 'anvil', -2098, { lit: 1 }); c.home = thing(g, 'home', HOME, { lit: 0, open: 0, burn: 0, end: 0 }); c.t0 = 0;
}
export function stepHome(g, real, inp) {
  const h = g.host, c = g.now, dt = real; g.t += dt; c.t += dt; for (const e of c.q.filter(e => e[0] <= c.t)) e[1](); c.q = c.q.filter(e => e[0] > c.t);
  if (inp.roll && c.t > .4) { h.x = -232; g.folk = []; g.props = []; g.place = 0; g.now = null; g.phase = 'grab'; g.gt = 0; h.vx = 0; g.say('skipped'); return dt; }
  if (c.want && inp.atk) { const f = c.want; c.want = null; f(); }
  const mx = c.hold ? 0 : inp.mx, slow = !c.bell && (near(g, c.farmer.x, 260) || near(g, c.smith.x, 260) || near(g, HOME, 300)) ? .62 : c.bell ? 1.12 : .86, v = mx * 280 * slow; h.vx = lerp(h.vx, v, 1 - Math.exp(-12 * dt)); const x0 = h.x; h.x = clamp(h.x + h.vx * dt, -2900, c.wall); h.t += dt;
  if (mx && Math.abs(h.x - x0) > .1) { h.dir = mx; const was = Math.floor(h.ph / Math.PI); h.ph += Math.abs(h.vx) * dt / (slow < .7 ? 24 : 31); if (Math.floor(h.ph / Math.PI) !== was) g.say('step', { x: h.x }); const s = Math.sin(h.ph), k = Math.cos(h.ph), q = slow < .7 ? .62 : slow > 1 ? 1.05 : .85; g.blend(h, { ...runPose(h.ph, 'farmer'), ln: .08 + .24 * q, th: 0, hx: -28 * k * q + 4, hy: -46, sa: -60, ox: 28 * k * q, oy: -44, fa: k * 48 * q, fb: -k * 48 * q, ya: Math.max(0, -s) * 27 * q, yb: Math.max(0, s) * 27 * q }, dt, 18); }
  else g.blend(h, { ...POSE.stand, cr: 5 + Math.sin(g.t * 2.4) * 1.6 }, dt, 9);
  if (near(g, c.farmer.x, 330)) first(c, 'f', () => talk(g, c.farmer, '오늘도 늦었네요. 밥은 먹었어요?'));
  if (near(g, c.smith.x, 300)) first(c, 's', () => { c.smith.act = 'stand'; talk(g, c.smith, '호미 다 고쳐 놨다. 내일 가져가.'); });
  if (h.x > HOME - 90) first(c, 'l', () => { ask(g, 'lamp', '<kbd>왼쪽 클릭</kbd> 문 앞 등불 켜기'); c.want = () => {
    c.home.lit = 1; g.say('lamp', { x: c.home.x + 74 }); g.say('unask');
    later(c, .7, () => { c.opening = 1; g.say('door'); }); later(c, 1.2, () => { c.mother = person(g, 'mother', HOME - 6, { act: 'stand', dir: -1, fade: 1 }); }); later(c, 1.7, () => talk(g, c.mother, '왔구나. 국 식기 전에 들어와.', 2.8));
    later(c, 4.6, () => { c.bell = 1; g.say('bell'); h.dir = 1; c.mother.dir = 1; }); later(c, 5.5, () => { g.place = 0; c.burning = 1; g.say('fire', { x: HOME }); });
    later(c, 5.9, () => talk(g, c.mother, '우물 쪽으로 뛰어! 옆집 아이만 데리고 갈게.', 3.4)); later(c, 6.9, () => { c.wall = 1e4; ask(g, 'run', '<kbd>D</kbd> 우물 쪽으로 달리기'); for (const [k, x, sp] of [['apprentice', -560, 330], ['serf', -760, 350], ['farmer', -980, 340]]) person(g, k, h.x + x, { go: 900, sp, dir: 1 }); }); later(c, 8, () => { c.mother.go = HOME - 1400; c.mother.sp = 230; }); later(c, 9.5, () => { c.mother.away = .7; });
  }; });
  if (c.opening) c.home.open = Math.min(1, c.home.open + dt * 1.8); if (c.burning) c.home.burn = Math.min(1, c.home.burn + dt * .5);
  stepFolk(g, dt); if (h.x > -232 && c.bell) { g.phase = 'grab'; g.gt = 0; g.now = null; h.vx = 0; g.place = 0; g.say('unask'); g.say('homeleft'); }
  return dt;
}

// ---- what stands beside the road, by the fight that comes after it
const ROADSIDE = {
  // dawn: the same door, the same lamp, and nobody who opens
  1: {
    open(g, c) { c.X = Math.max(1780, g.host.x + 560); c.home = thing(g, 'home', c.X, { end: 1, lit: 0, open: 0, burn: 0 }); c.beam = thing(g, 'beam', c.X + 330, { cut: 0 }); c.from = g.host.x + 130; },
    step(g, c, dt) {
      const h = g.host; g.place = h.x > c.from && h.x < g.plan[1].x - 560 ? 12 : null; c.calm = near(g, c.X, 330) ? .6 : 1;
      if (Math.abs(h.x - c.X - 40) < 130 && !c.home.lit) { first(c, 'l', () => ask(g, 'lamp2', '<kbd>왼쪽 클릭</kbd> 문 앞 등불 켜기')); c.want = () => { c.home.lit = 1; g.say('lamp', { x: c.X + 74 }); g.say('unask'); later(c, 2.6, () => voice(g, '“……해가 뜨는구나.”', 3.4)); }; } else if (!c.home.lit) c.want = null;
      if (!c.beam.cut) { h.x = Math.min(h.x, c.beam.x - 62); if (h.x > c.beam.x - 150) { first(c, 'b', () => ask(g, 'beam', '<kbd>왼쪽 클릭</kbd> 베기')); c.bot = 1; if (h.state === 'move' && h.dir > 0 && h.mt > h.move.hit[0] - .02 && h.mt < h.move.hit[1] + .06) { c.beam.cut = 1; c.beam.t = 0; c.bot = 0; g.hold(.08); g.say('cutbeam', { x: c.beam.x }); g.say('unask'); } } }
    },
  },
  // those who had to leave
  3: {
    open(g, c) { c.X = g.plan[3].x - 640; c.L = [['serf', 0], ['mother', 120], ['apprentice', 250]].map(([k, d]) => person(g, k, c.X + 420 + d, { stay: 1, dir: -1, sp: 88, dress: k === 'mother' ? 'widow' : undefined })); },
    step(g, c) { const f = c.L[1]; c.calm = c.L.some(e => near(g, e.x, 240)) ? .62 : 1; if (near(g, c.X + 420, 760)) first(c, 'go', () => { for (const e of c.L) { e.go = c.X - 1700; e.stay = 0; } }); if (near(g, f.x, 300)) first(c, 's', () => { talk(g, f, '그 검사가 집마다 검 한 자루만 찾았어.', 3.6); later(c, 2.8, () => voice(g, '“내 검을 노린 놈이니까.”', 3)); }); },
  },
  // the fire: who sits there depends on what I did a moment ago
  4: {
    open(g, c) { const T = g.tale; c.X = g.plan[4].x - 640; c.fire = thing(g, 'fire', c.X, { lit: T.farmer ? 1 : 0 }); if (T.farmer) c.f = person(g, 'farmer', c.X + 78, { act: 'sitting', stay: 1 }); else if (T.farmer === 0) thing(g, 'rope', c.X + 66); },
    step(g, c) {
      const T = g.tale, letter = d => { if (T.letter) later(c, d, () => { g.say('letter', { s: '그 검을 주운 자는 살려 둬라.\n내가 직접 간다.', d: 4.8 }); }); }; c.calm = near(g, c.X, 420) ? .5 : 1;
      if (c.f && near(g, c.X, 430)) first(c, 's', () => { talk(g, c.f, '여기예요. 불 좀 쬐고 가요.', 2.2); later(c, 2.2, () => talk(g, c.f, '앞에 창잡이가 있어요. 창을 뒤로 빼면 늦게 찌릅니다.', 4.4)); letter(6.6); });
      if (!c.f && near(g, c.X, 190)) first(c, 's', () => { if (T.farmer === 0) note(g, '불은 꺼졌고, 농부를 묶었던 밧줄만 남아 있다.', 3.4); letter(T.farmer === 0 ? 3.2 : .4); });
    },
  },
  // a child with a wooden sword
  7: {
    open(g, c) { c.X = g.plan[7].x - 560; c.f = person(g, 'child', c.X, { act: 'stand', stay: 1 }); c.stick = thing(g, 'stick', c.X, { f: c.f }); },
    step(g, c, dt) {
      const f = c.f; c.calm = near(g, c.X, 330) ? .55 : 1; if (!c.s) { const q = f.t % 1.5, m = MOVES.f1; g.blend(f, q < .5 ? m.k[0][1] : q < .8 ? m.k[1][1] : POSE.idleFarmer, dt, 16); } f.dir = Math.sign(g.host.x - f.x) || -1;
      if (near(g, c.X, 270)) first(c, 's', () => { talk(g, f, '저도 그 검 한번 쥐어 봐도 돼요?', 3); later(c, 2.5, () => voice(g, '“아직 작구나.”', 2.8)); });
    },
  },
  // the smith of my village, or what is left of his fire
  9: {
    open(g, c) { const T = g.tale; if (T.smith === undefined) return; c.X = g.plan[9].x - 640; thing(g, 'anvil', c.X + 38, { lit: T.smith, cold: !T.smith }); if (T.smith) { c.f = person(g, 'smith', c.X + 84, { act: 'stand', stay: 1 }); c.wall = c.X - 30; } },
    step(g, c, dt) {
      if (!c.X) return; const h = g.host; c.calm = near(g, c.X, 380) ? .6 : 1; if (!c.f) { if (near(g, c.X, 190)) first(c, 's', () => note(g, '화덕은 식었고, 대장장이의 망치만 놓여 있다.')); return; }
      if (c.wall) h.x = Math.min(h.x, c.wall); if (near(g, c.X, 420)) first(c, 's', () => talk(g, c.f, '왔구나. 그 칼 이리 줘 봐라.', 2.6));
      if (h.x > c.X - 130) first(c, 'l', () => { ask(g, 'lend', '<kbd>왼쪽 클릭</kbd> 검을 건네기'); c.want = () => {
        g.say('unask'); g.lent = 1; c.hold = 1; h.vx = 0; c.f.act = 'forge'; c.sword = thing(g, 'blade', c.X + 38); later(c, .5, () => { c.work = 1; }); later(c, 1.3, () => talk(g, c.f, '손잡이가 묘하네. 꼭 네 손에 맞춰 감겨 있어.', 3.6));
        later(c, 3.6, () => { c.work = 0; c.hold = 0; c.wall = 0; g.lent = 0; g.gift = g.tale.sharp = 1; g.soul = 1; g.soulT = 9; g.props = g.props.filter(p => p !== c.sword); c.f.act = 'stand'; g.say('soul', { n: 1, x: h.x }); g.say('sharp', { x: h.x }); });
      }; });
      if (c.work && (c.tick = (c.tick || 0) - dt) < 0) { c.tick = .9; g.say('hammer', { x: c.X + 38 }); }
    },
  },
  // night: the hand does not let go
  10: {
    open(g, c) { c.X = Math.max(g.plan[10].x - 860, g.host.x + 420); c.from = g.host.x + 170; c.fire = thing(g, 'fire', c.X, { lit: 1 }); c.foe = person(g, 'blade', g.plan[10].x + 250, { act: 'one', stay: 1, bare: false, held: 'steel', scar: 0 }); },
    step(g, c) { const h = g.host; g.place = h.x > c.from && h.x < Math.max(c.X + 260, g.plan[10].x - 620) ? 1 : null; g.night = g.place === 1 ? 1 : 0; c.calm = near(g, c.X, 330) ? .6 : 1; if (!c.sat && g.place === 1 && Math.abs(h.x - c.X + 84) < 40 && h.state === 'idle') { c.sat = 1; g.scene = { k: 'camp', t: 0, n: 0, x: c.X - 84 }; } },
  },
};
/** The stretch before the next fight: opens what waits there, once. Gives back what the player's hands still may do. */
export function before(g, inp) {
  const n = g.wave + 1, R = ROADSIDE[n]; if (g.fight || g.scene) return inp; if (!g.now && R && !g.tale.seen[n]) { g.now = { n, t: 0, q: [], calm: 1 }; R.open(g, g.now); } const c = g.now; if (!c) return inp;
  if (c.want && inp.atk) { const f = c.want; c.want = null; f(); g.buf.atk = 0; inp = { ...inp, atk: 0 }; } if (c.hold) inp = { mx: 0, atk: 0, hold: 0, guard: 0, guardEdge: 0, roll: 0 }; c.x0 = g.host.x; return inp;
}
export function after(g, dt) {
  stepFolk(g, dt); const c = g.now; if (!c) return; c.t += dt; for (const e of c.q.filter(e => e[0] <= c.t)) e[1](); c.q = c.q.filter(e => e[0] > c.t); if (g.fight) { if (!c.q.length) g.now = null; return; }
  const h = g.host; if (c.calm < 1 && h.state === 'idle') { const d = h.x - c.x0; h.x = c.x0 + d * c.calm; h.ph -= Math.abs(d) * (1 - c.calm) / 40; } if (!g.scene) ROADSIDE[c.n].step(g, c, dt);
}
/** A fight begins: what stood before it is over, and does not come again after a loss. */
export function shut(g, n) { g.tale.seen[n] = 1; g.place = null; g.night = 0; if (g.lent) { g.lent = 0; } if (g.now) { g.now.want = null; g.now.q = g.now.n === n ? [] : g.now.q; } g.events.unshift({ type: 'unask' }); if (n === 10) g.folk = g.folk.filter(f => f.kind !== 'blade'); }
/** By the fire at night. Twice I put the sword down, twice my fingers close around it again. */
export function camp(g, dt, inp, c, h, go) {
  const pose = p => g.blend(h, p, dt, 8); h.vx = 0; h.inv = 1; if (h.state !== 'idle') g.set(h, 'idle');
  if (!c.p) { h.dir = 1; h.x = lerp(h.x, c.x, 1 - Math.exp(-6 * dt)); pose(POSE.resting); if (c.t > .9) go('ask'); return; }
  if (c.p === 'ask') { pose({ ...POSE.resting, cr: 50 + Math.sin(g.t * 2) * 1.5 }); if (!c.asked) { c.asked = 1; g.say('ask', { k: 'down' + c.n, s: c.n ? '<kbd>왼쪽 클릭</kbd> 다시 내려놓기' : '<kbd>왼쪽 클릭</kbd> 검을 내려놓기' }); } if (inp.atk && c.t > .25) { g.say('unask'); g.say('putdown', { x: h.x + 52 }); g.down = h.x + 52; c.asked = 0; go('down'); } return; }
  if (c.p === 'down') { const q = c.t; pose(q < .35 ? { ...POSE.resting, hx: 46, hy: -44, ln: .4 } : q < 1.5 ? POSE.sitting : { ...POSE.sitting, hx: 46 + Math.sin(q * 60) * 2, hy: -46, ln: .42 }); if (q > 1.95) { g.down = 0; c.n++; g.hold(.12); g.say('regrip', { x: h.x + 46, n: c.n }); go(c.n > 1 ? 'end' : 'back'); } return; }
  pose({ ...POSE.resting, hd: .4, hx: 30 + (c.t < .5 ? Math.sin(c.t * 70) * 2 : 0) }); if (c.p === 'back') { if (c.t > 1.5) go('ask'); return; }
  if (c.t > 1) { if (!c.said) { c.said = 1; voice(g, '“피곤한 게다.”', 3); } } if (c.t > 3.1) { g.scene = null; h.inv = 0; g.quiet(); }
}

// ---- two things at once
export function openDual(g, i) {
  const W = DUAL[i], w = g.plan[i], c = g.host.x, D = g.dual = { i, W, x: c, t: 0, p: 'look', side: 0, aw: 3, live: 1 }; g.host.vx *= .2; w.left = [];
  const foe = (k, x, dir, o) => { const f = g.make(k, x, false); Object.assign(f, { dir, ease: w.ease, fade: 1 }, o); f.hp = f.max *= w.tough; f.balMax *= w.tough ** .85; g.foes.push(f); return f; };
  D.ward = person(g, W.k, c - 500, { act: W.k === 'smith' ? 'kneel' : 'dragged', bare: true, dir: W.k === 'smith' ? 1 : -1, stay: 1, life: LIFE, fade: 1, ward: 1 });
  D.men = W.men.map((k, j) => foe(k, c + (j ? -400 : -590), j ? -1 : W.k === 'smith' ? 1 : -1, { captor: 1 })); D.guards = W.guards.map((k, j) => foe(k, c + 350 + j * 105, -1, { post: 1 }));
  const r = D.run = foe(W.run, c + 560, 1, { runner: 1 }); r.hp = r.max = 26; r.balMax = 999; for (const f of [...D.men, ...D.guards, r]) f.appear = 1; g.say('dual', { i, ward: D.ward, run: r, cry: W.cry });
}
/** Whoever leaves this fight without being beaten. */
const leave = (g, f, v) => { f.leaving = v; f.captor = f.post = f.runner = 0; };
export function lookDual(g, inp) {
  const D = g.dual; if (D?.p !== 'look' || !g.fight) return inp; if (D.t > LOOKING && (inp.mx || inp.atk || inp.roll || inp.guard)) { D.p = 'go'; D.t = 0; g.say('dualgo'); return inp; } return { mx: 0, atk: 0, hold: 0, guard: 0, guardEdge: 0, roll: 0 };
}
export function stepDual(g, dt) {
  const D = g.dual; if (!D) return; D.t += dt; const h = g.host, w = D.ward, T = g.tale, k = D.W.k; for (const f of g.foes) if (f.appear && !f.leaving) { f.fade = Math.max(0, f.fade - dt * 2.6); if (!f.fade) f.appear = 0; } if (D.p === 'look') return;
  const r = D.run; if (r.state === 'dead' && T[D.W.won] === undefined) { T[D.W.won] = 1; g.say('caught', { f: r, k: D.W.won }); if (D.W.won === 'letter') thing(g, 'letter', r.x + 40); for (const f of D.guards) if (f.state !== 'dead' && f.state !== 'broken') leave(g, f, 330); if (D.live && D.side > 0) D.t1 = Math.min(D.t1, D.t - 2.4); }
  if (!g.fight) { if (!D.done) { D.done = 1; if (D.live && D.side < 0) saved(g, D); else if (D.live) { D.live = 0; T[k] = 0; w.away = 1.2; g.say('lostone', { k }); } } if (Math.abs(h.x - D.x) > 1500 || g.wave !== D.i) g.dual = null; return; }
  const off = h.x - D.x; if (!D.side && off < -COMMIT) { D.side = -1; for (const f of D.men) f.captor = 0; if (k === 'farmer') D.cut = 1; w.act = 'cower'; if (T[D.W.won] === undefined) { T[D.W.won] = 0; g.say('fled', { f: D.run }); } for (const f of [D.run, ...D.guards]) if (f.state !== 'dead') leave(g, f, 300); g.plan[D.i].left = [D.W.more]; }
  if (!D.side && off > COMMIT) { D.side = 1; D.t1 = D.t; for (const f of D.guards) f.post = 0; }
  // the left side when I am not there
  if (D.side >= 0 && D.live) { const rush = D.side > 0; if (k === 'farmer') { const v = rush ? 150 : 24; for (const f of [w, ...D.men]) if (f.state !== 'dead') f.x -= v * dt; w.ph += dt * (rush ? 9 : 5); const c = Math.cos(w.ph); w.pose.fa = 30 * c; w.pose.fb = -34 * c; for (const f of D.men) f.drag = v; } if (rush ? D.t - D.t1 > (k === 'smith' ? 1.7 : 3) : D.t > LATEST) { D.live = 0; T[k] = 0; if (k === 'smith') { const f = D.men[0]; if (f.state !== 'dead') { f.captor = 2; f.mt = 0; f.chop = .45; } g.fell(w, 1); } else w.away = 1.2; for (const f of D.men) if (f.state !== 'dead') later2(D, k === 'smith' ? 1 : 0, () => leave(g, f, -170)); g.say('lostone', { k }); } }
  D.q = (D.q || []).filter(e => (e[0] -= dt) > 0 || (e[1](), false));
  // the right side: he limps away and does not wait
  if (r.runner && r.state !== 'dead' && D.t > FLED) { T[D.W.won] = 0; g.say('fled', { f: r }); leave(g, r, 260); for (const f of D.guards) if (f.state !== 'dead' && D.side < 1) leave(g, f, 240); }
  // somebody always goes for the one behind me
  if (D.side < 0 && D.live) { D.aw -= dt; const L = g.foes.filter(f => g.active(f) && !f.leaving && !f.appear), A = L.find(f => f.after); w.dir = L.length ? Math.sign(L.reduce((a, b) => Math.abs(b.x - w.x) < Math.abs(a.x - w.x) ? b : a).x - w.x) || 1 : w.dir; if (!A && D.aw < 0 && L.length) { const f = L.filter(f => f.state === 'idle').sort((a, b) => Math.abs(a.x - w.x) - Math.abs(b.x - w.x))[0]; if (f) { f.after = 1; f.angry = 1; f.cd = 0; f.afterT = 0; g.say('after', { f, ward: w }); } } if (A) { A.afterT += dt; if (A.state === 'hurt' || A.state === 'broken' || A.state === 'knock' || A.afterT > 5 || A.state === 'idle' && A.did) { A.after = 0; A.did = 0; D.aw = L.length > 1 ? 2.4 : 3; } } }
}
const later2 = (D, d, f) => (D.q ||= []).push([d, f]);
function saved(g, D) { const w = D.ward; g.tale[D.W.k] = 1; w.act = 'stand'; w.dir = Math.sign(g.host.x - w.x) || 1; talk(g, w, D.W.thanks, 3.4); w.leaveT = 1; g.folk.includes(w) && setGo(w); }
const setGo = w => { w.stay = 0; w.go = w.x - 900; w.sp = 120; w.away = .3; w.fade = 0; };
/** Foes who are not simply fighting: those who hold somebody, those who guard the way, the one who runs, those who leave. true: handled. */
export function stepOther(g, f, dt) {
  const D = g.dual; if (f.leaving && f.state !== 'dead') { f.state === 'idle' || g.set(f, 'idle'); f.dir = Math.sign(f.leaving); f.x += f.leaving * dt; f.ph += Math.abs(f.leaving) * dt / 31; g.blend(f, runPose(f.ph, 'knight'), dt, 14); f.gone3 = (f.gone3 || 0) + dt; f.fade = clamp((f.gone3 - .7) / .9, 0, 1); return true; }
  if (!D || f.state === 'dead') return false; const calm = () => { const p = g.idle(f), b = Math.sin(g.t * 2.4 + f.look * 9) * 2; g.blend(f, { ...p, cr: p.cr + b }, dt, 9); };
  if (f.runner && f.state === 'idle') { f.t += dt; f.dir = 1; if (D.p === 'look') { g.blend(f, POSE.hurried, dt, 8); f.dir = f.t % 1.6 < .7 ? -1 : 1; return true; } const v = D.side > 0 ? 58 : 46; f.x += v * dt; f.ph += v * dt / 11; const p = runPose(f.ph, 'knight'); p.cr += 9; p.ln += .2; p.ox = 10; p.oy = -34; p.th = 0; g.blend(f, p, dt, 11); return true; }
  if (f.captor === 2) { f.t += dt; f.chop -= dt; const m = MOVES.k2; g.blend(f, f.chop > .2 ? m.k[0][1] : m.k[1][1], dt, f.chop > .2 ? 9 : 22); return true; }
  if (f.captor && f.state === 'idle') { f.t += dt; if (D.W.k === 'smith') { if (f === D.men[0]) g.blend(f, { ...MOVES.k2.k[0][1], cr: 6 }, dt, 6); else calm(); } else if (D.p === 'look') g.blend(f, POSE.hurried, dt, 8); else { f.dir = -1; f.ph += (f.drag || 24) * dt / 20; const p = runPose(f.ph, 'knight'); if (f === D.men[0]) { p.th = 0; p.ox = -34; p.oy = -30; p.ln = .34; } g.blend(f, p, dt, 11); } return true; }
  if ((f.post || D.p === 'look') && f.state === 'idle') { f.t += dt; f.dir = Math.sign(g.host.x - f.x) || 1; calm(); return true; }
  return false;
}
/** Where those who come later stand: behind the one I protect. */
export const late = (g, f, j) => { const w = g.dual.ward; return w.x + (j ? 1 : -1) * (j ? 660 : 560); };
