// The master's great blows. He does not stand in front of me and swing: his body crosses the ground, and the steel leaves a cut in the wet earth that opens a moment later.
// Every one has a side on which he can be cut while he is still at it. Each is a small play written from top to bottom; a `yield` is one step of the rules. Metres, seconds, radians in the real place.
const { sin, cos, PI, min, max, abs, hypot, atan2, sign, random } = Math, clamp = (x, a, b) => min(b, max(a, x)), wrap = a => atan2(sin(a), cos(a)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** One cut of his. hit: when; go: how far he goes with it; arc: how far to each side it reaches; last: whoever throws this one back has stopped him */
const B = (act, hit, o = {}) => ({ act, id: act, hit: [hit, hit + .06], dur: hit + .14, reach: 2.45, arc: .80, dmg: 24, bal: 20, white: 1, go: 1.3, turn: .9, step: 0, when: [0, 1], ...o });
const SCAR = { act: 'scar', dmg: 24, bal: 0, red: 1, far: 1, hit: [0, 1] }, RED = { white: 0, red: 1 };
export class Arts {
  /** H: what the place gives me. F rules, me() and at(f) where we stand, put(f, x, y), ground [x0, x1, y0, y1], front() which way the eye looks, fx(what, data) */
  constructor(H) { this.H = H; this.F = H.F; this.zones = []; this.run = new Map(); this.time = 0; }
  clear() { for (const z of this.zones) z.end = 1; this.zones = []; for (const f of this.run.keys()) this.free(f); this.run.clear(); }
  free(f) { f.art = null; f.gone = f.quick = false; f.up = 0; f.pale = 0; f.look = undefined; f.a0 = undefined; f.orb = 0; }
  start(f, id) { if (!this[id]) return false; const g = this[id](f, this.F.stage(f)); f.art = id; f.look = this.face(f); f.orb = 0; this.run.set(f, g); this.F.set(f, 'art', { posed: 'slip' }); this.H.fx('art', { f, id }); return true; }
  // ---- where we are
  face(f) { return (f.th || 0) + (f.off || 0) + (f.dir < 0 ? PI : 0); } to(f) { const [x, y] = this.H.me(), [a, b] = this.H.at(f); return atan2(y - b, x - a); } gap(f) { const [x, y] = this.H.me(), [a, b] = this.H.at(f); return hypot(x - a, y - b); }
  turn(f, r, h) { const o = wrap(this.to(f) - f.look); f.look += clamp(o, -r * h, r * h); }
  /** How far he can go that way before the ground ends. */
  room(x, y, a, d) { const [x0, x1, y0, y1] = this.H.ground, c = cos(a), s = sin(a); let m = d; if (c > .01) m = min(m, (x1 - x) / c); if (c < -.01) m = min(m, (x0 - x) / c); if (s > .01) m = min(m, (y1 - y) / s); if (s < -.01) m = min(m, (y0 - y) / s); return max(0, m); }
  shift(f, a, d) { const [x, y] = this.H.at(f), m = this.room(x, y, a, d); this.H.put(f, x + cos(a) * m, y + sin(a) * m); return m; }
  // ---- marks on the ground and what flies
  /** A cut in the earth from (x, y) that way, `at` seconds before it opens. */
  scar(x, y, a, len, at, o = {}) { const z = { k: 'line', x, y, a, len, w: .55, t: 0, at, red: 1, mv: SCAR, life: .42, ...o }; this.zones.push(z); this.H.fx('scar', z); return z; }
  wave(f, flat) { const [x, y] = this.H.at(f), a = f.look, z = { k: 'wave', f, x: x + cos(a) * 1.0, y: y + sin(a) * 1.0, a, v: flat ? 12.5 : 14, d: 0, max: 13, w: flat ? 2.1 : .62, flat, t: 0, red: flat ? 1 : 0, mv: { act: flat ? 'cutH' : 'cutV', dmg: flat ? 30 : 28, bal: 26, far: 1, white: flat ? 0 : 1, red: flat ? 1 : 0, hit: [0, 1] } }; this.zones.push(z); this.H.fx('wave', z); return z; }
  hurt(f, mv) { if (this.F.phase !== 'play') return; const d = f.done; this.F.land(f, mv); f.done = d; }
  marks(h) {
    const [mx, my] = this.H.me(), F = this.F, f0 = F.master; this.zones = this.zones.filter(z => !z.end);
    for (const z of this.zones) { z.t += h; const c = cos(z.a), s = sin(z.a), dx = mx - z.x, dy = my - z.y, along = dx * c + dy * s, off = abs(-dx * s + dy * c);
      if (z.k === 'line') { if (z.t >= z.at && !z.open) { z.open = 1; this.H.fx('burst', z); } if (z.open && !z.done && z.t < z.at + .09 && along > -.2 && along < z.len + .2 && off < z.w) { z.done = 1; this.hurt(f0, z.mv); } if (z.t > z.at + z.life) z.end = 1; }
      else { const was = z.d; z.d += z.v * h; if (!z.done && along > was - .30 && along < z.d + .30 && off < z.w + .12) { z.done = 1; this.hurt(z.f, z.mv); if (F.me.st === 'parry' && F.me.t === 0) z.end = 1; } if (z.d > z.max) z.end = 1; } }
  }
  step(h) {
    this.time += h; this.marks(h);
    for (const [f, g] of [...this.run]) { const ok = !f.dead && ['art', 'blow', 'spent', 'slip'].includes(f.st) && f.art && this.F.phase === 'play'; if (!ok || g.next(h).done) { this.run.delete(f); const [x, y] = this.H.at(f); this.free(f); if (f.st === 'art' || f.st === 'blow' || f.st === 'slip' || f.st === 'spent') this.F.rest(f, this.F.stage(f)); for (const z of this.zones) if (z.own && !z.open) z.end = 1; } }
    for (const f of this.F.foes) if (f.look !== undefined) { const m = this.F.me; if (f === this.H.facing()) f.dir = sign(m.x - f.x) || f.dir; f.off = wrap(f.look - (f.th || 0) - (f.dir < 0 ? PI : 0)); }
  }
  // ---- words for the plays below
  *hold(f, pose, T, turn = 6) { this.F.set(f, 'art', { posed: pose }); let t = 0; while (t < T) { const h = yield; t += h; this.turn(f, turn, h); } }
  /** He stands open, out of breath. */
  *spent(f, T, turn = 0) { this.F.set(f, 'spent', { posed: 'spent', until: T }); let t = 0; while (t < T) { const h = yield; t += h; if (turn && t > T * .6) this.turn(f, turn, h); } }
  /** One cut that goes forward with him. on: what happens in the moment of the cut */
  *cut(f, mv, on) {
    const F = this.F; F.strikeWith(f, mv); let gone = 0, did = 0; const [h0, h1] = mv.hit;
    while (f.t < mv.dur) { const h = yield; if (f.t < h0 - .30) this.turn(f, mv.turn, h); else if (mv.fly) { this.turn(f, f.t < h0 - .08 ? 5 : 0, h); if (!f.warned) { f.warned = true; F.say('sign', { f, red: !!mv.red, left: h0 - f.t + max(0, this.gap(f) - 1.3) / 18 }); } } const want = mv.go * soft(h0 - .20, h0 + .03, f.t), d = want - gone; gone = want; if (d > 0) { const o = abs(wrap(this.to(f) - f.look)), g = this.gap(f); this.shift(f, f.look, o < .9 && g < 1.22 + d ? 0 : d); /* who stands in his way is driven back */ }
      if (f.t >= h0) { if (!did) { did = 1; on?.(); } if (f.t <= h1 + h && !f.done && this.gap(f) < mv.reach && abs(wrap(this.to(f) - f.look)) < mv.arc) this.F.land(f, mv); if (f.t > h1 && !f.done && !f.missed) { f.missed = true; this.F.say('miss', { f }); } } }
  }
  /** Straight through the place where I stand and out behind me. Throwing back his steel stops him cold. */
  *through(f, { wait = .5, past = 2.6, scar = .5, v = 24, pose = 'coil', mist = 0, last = 1 }) {
    const F = this.F; this.F.set(f, 'art', { posed: pose }); let t = 0, line = null; while (t < wait) { const h = yield; t += h; if (t < wait - .20) this.turn(f, 9, h); if (!line && t >= wait - .34) { line = {}; F.say('sign', { f, red: false, left: wait - t + max(0, this.gap(f) - 1.3) / (v + 4) }); } if (mist) f.pale = mist * (1 - soft(.05, .24, t)); }
    const a = f.look, [x, y] = this.H.at(f), D = this.room(x, y, a, this.gap(f) + past), T = D / v, near = max(0, this.gap(f) - 1.1) / v; f.quick = true; const mv = B('draw', max(.02, near), { dur: 9, dmg: 32, bal: 34, last, turn: 0 }); F.strikeWith(f, mv); f.warned = true; line = this.scar(x, y, a, D, T + scar, { own: 1 }); let d = 0;
    while (d < D) { const h = yield, go = min(D - d, v * h); d += go; this.H.put(f, x + cos(a) * d, y + sin(a) * d); const [mx, my] = this.H.me(), al = (mx - x) * cos(a) + (my - y) * sin(a), off = abs(-(mx - x) * sin(a) + (my - y) * cos(a)); if (!f.done && off < .85 && al > -.2 && d > al - 1.0 && d < al + 1.2) F.land(f, mv); if (F.me.st === 'parry' && f.done) line.end = 1; /* steel on steel: nothing was cut */ if (f.st !== 'blow') { line.end = 1; return; } }
    f.quick = false; line.own = 0; t = 0; while (t < .10) t += yield;
  }
  /** One long step to the side or back, lower than he stands; for a breath there is nothing to hit. */
  *glide(f, a, D, T = .30, pose = 'slip') { this.F.set(f, 'slip', { posed: pose }); f.gone = true; this.H.fx('slip', { f }); let t = 0, d = 0; while (t < T) { const h = yield; t += h; if (t > T * .55) f.gone = false; this.turn(f, 12, h); const q = min(1, t / T), want = D * (1 - (1 - q) ** 2.2); this.shift(f, a, want - d); d = want; } f.gone = false; }
  /** A way out: with room, in front of the eye, back or aside. With the wood behind him he goes past me instead. Gives back [angle, how far]. */
  way(f, back = .5, D = 2.8) {
    const e = this.H.front(), to = this.to(f), [x, y] = this.H.at(f), g = this.gap(f); let best = [to + PI, D], b = -9; for (let i = -6; i <= 6; i++) { const w = i * .262, a = to + PI + w, m = this.room(x, y, a, D + .8), o = abs(wrap(a - e)), q = min(m, D) / D * 2 - abs(abs(w) - (1 - back) * PI / 2) * .45 - .25 * o + .5 * random(); if (q > b) { b = q; best = [a, min(D, m)]; } }
    if (best[1] < D * .62) { const s = random() < .5 ? -1 : 1, [mx, my] = this.H.me(), d = this.room(mx, my, to + s * .35, D); if (d > best[1]) { const tx = mx + cos(to + s * .35) * d, ty = my + sin(to + s * .35) * d; return [atan2(ty - y, tx - x), hypot(tx - x, ty - y)]; } } return best;
  }
  /** Out of the mist, D away from me: that way, or the nearest way in which his ground is wide enough. He never leaves it. */
  appear(f, a, D) { const [mx, my] = this.H.me(), [x0, x1, y0, y1] = this.H.ground; let best = null, b = -9; for (let i = 0; i < 16; i++) { const w = a + (i + 1 >> 1) * (i % 2 ? 1 : -1) * PI / 8, x = clamp(mx + cos(w) * D, x0, x1), y = clamp(my + sin(w) * D, y0, y1), q = min(hypot(x - mx, y - my), D) / D - abs(wrap(w - a)) * .22; if (q > b) { b = q; best = [x, y]; } } this.H.put(f, ...best); }
  // ---- the plays
  /** Out of reach, and already thinking of something else. */
  *slip(f, s) { yield* this.glide(f, ...this.way(f, .2 + .5 * random(), 2.4 + random()), .30); yield* this.hold(f, 'slip', s > 1 ? .05 : .12); }
  /** He comes on and on, a cut with each step, and cannot turn any more: beside him I can go along and cut. In earnest the earth keeps his cuts. */
  *march(f, s) {
    const K = [1, .93, .86][s - 1], row = s === 1 ? ['m1', 'm2', 'm4'] : s === 2 ? ['m1', 'm2', 'm3', 'm4'] : ['m1', 'm2', 'm3', 'm2', 'm4']; if (this.gap(f) > 3.6) yield* this.glide(f, this.to(f), this.gap(f) - 3.0, .26); yield* this.hold(f, 'high', .24 * K, 8);
    for (let i = 0; i < row.length; i++) { const end = i === row.length - 1, red = end && s > 1; yield* this.cut(f, B(row[i], (i ? end ? .44 : .31 : .46) * K, { turn: i ? [.4, .7, 1.0][s - 1] : 5, dmg: end ? 36 : 24, bal: end ? 34 : 20, last: end ? 1 : 0, ...(red ? RED : {}), arc: end ? .5 : row[i] === 'm2' ? .78 : .46, go: end ? 1.5 : 1.35 }), s > 2 || end && s > 1 ? () => { const [x, y] = this.H.at(f); this.scar(x + cos(f.look) * .5, y + sin(f.look) * .5, f.look + (end ? 0 : i % 2 ? .5 : -.5), end ? 6 : 3.4, end ? .22 : .75 + .12 * i); } : undefined); }
    yield* this.spent(f, [1.05, .9, .8][s - 1]);
  }
  /** Low, still, and then he is behind me. The air he went through opens late. */
  *pass(f, s) { if (this.gap(f) < 3.2) yield* this.glide(f, ...this.way(f, .75, 3.0), .30); yield* this.through(f, { wait: [.72, .62, .52][s - 1], scar: .42 }); if (s > 2 && random() < .55) { yield* this.hold(f, 'coil', .10, 16); yield* this.through(f, { wait: .46, scar: .42 }); } yield* this.spent(f, [1.0, .85, .75][s - 1], 5); }
  /** Up, over me, and down with everything he weighs. The earth splits on from there; beside the split he is open. */
  *dive(f, s) {
    yield* this.hold(f, 'coil', [.34, .30, .24][s - 1], 9); const T = [.80, .74, .68][s - 1], mv = B('plunge', T, { ...RED, dmg: 44, go: 0, turn: 0, reach: 1.95, arc: .55, dur: T + .16 }); this.F.strikeWith(f, mv); const [x, y] = this.H.at(f); let tx = x, ty = y, did = 0; this.H.fx('leap', { f });
    while (f.t < mv.dur) { const h = yield, u = clamp((f.t - .05) / (T - .05), 0, 1); if (f.t < T - .36) { this.turn(f, 9, h); const g = hypot(this.H.me()[0] - x, this.H.me()[1] - y), a = atan2(this.H.me()[1] - y, this.H.me()[0] - x), d = this.room(x, y, a, max(0, min(8, g - 1.45))); tx = x + cos(a) * d; ty = y + sin(a) * d; } f.gone = u > .06 && u < .97; f.up = 1.4 * (u < .55 ? 1 - (1 - u / .55) ** 2 : 1 - ((u - .55) / .45) ** 2.4); const q = soft(0, 1, u); this.H.put(f, x + (tx - x) * q, y + (ty - y) * q);
      if (f.t >= T) { f.up = 0; if (!did) { did = 1; const [a, b] = this.H.at(f); this.H.fx('slam', { f }); this.scar(a + cos(f.look) * .4, b + sin(f.look) * .4, f.look, 6.5, .20, { w: .62 }); if (s > 2) for (const o of [-.62, .62]) this.scar(a + cos(f.look) * .4, b + sin(f.look) * .4, f.look + o, 5, .34, { w: .5 }); } if (f.t < T + .08 && !f.done && this.gap(f) < mv.reach && abs(wrap(this.to(f) - f.look)) < mv.arc) this.F.land(f, mv); } }
    f.up = 0; f.gone = false; yield* this.spent(f, [1.05, .95, .8][s - 1]);
  }
  /** The cut goes on without the sword: a standing one, which a step to the side or a blade lets by, and a lying one, which one goes under. He comes after it himself. */
  *crescent(f, s) { if (this.gap(f) < 4) yield* this.glide(f, ...this.way(f, .9, 3.4), .32); const K = s > 2 ? .88 : 1; yield* this.hold(f, 'slip', .12 * K, 10); for (const flat of s > 2 ? [0, 0, 1] : [0, 1]) yield* this.cut(f, B(flat ? 'cutH' : 'cutV', .42 * K, { go: .25, turn: 7, reach: 0, fly: 1, ...(flat ? RED : {}), dmg: 28 }), () => this.wave(f, flat)); if (s > 2) yield* this.through(f, { wait: .44, scar: .42 }); yield* this.spent(f, s > 2 ? .8 : .7, 4); }
  /** He is gone in the mist. Three times he comes through, always from where I can see it, and then everything he has cut opens at once. After that he stands before me with nothing left. */
  *mist(f) {
    yield* this.hold(f, 'coil', .30, 9); f.gone = true; this.H.fx('mist', { f }); let t = 0; while (t < .22) { t += yield; f.pale = t / .22; } const e = this.H.front(); let n = 0;
    for (const o of random() < .5 ? [.55, -.60, .08] : [-.55, .60, -.08]) { this.appear(f, e + o, 5.4); f.look = this.to(f); f.gone = false; f.pale = 1; this.H.fx('mist', { f }); yield* this.through(f, { wait: n ? .42 : .56, past: 3.0, scar: .95 - n * .30, mist: 1, last: n === 2 ? 1 : 0 }); if (f.st !== 'blow') return; f.gone = true; this.H.fx('mist', { f }); f.pale = 1; n++; t = 0; while (t < .10) t += yield; }
    this.appear(f, e, 2.5); f.look = this.to(f); this.F.set(f, 'art', { posed: 'spent' }); t = 0; while (t < .2) { t += yield; f.pale = 1 - t / .2; } f.pale = 0; f.gone = false; yield* this.spent(f, 1.35);
  }
}
