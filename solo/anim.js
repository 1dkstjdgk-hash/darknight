// How a body moves. A movement is taken from a clip, every change from one to the next keeps the speed the limbs already had,
// standing feet stay where they are, and the second hand finds the hilt by itself. Space: metres, x along the road, y away from the eye, z up.
import * as T from './three.js';
const V = T.Vector3, Q = T.Quaternion, { sin, cos, PI, min, max, abs, exp, hypot, acos, sqrt } = Math; export const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export let REST, BONES, CLIPS, DATA, FPS; const PARENT = [], HEAD = [], TAIL = []; export const B = {};
export async function loadClips(base = './data/') {
  const [j, b, p] = await Promise.all([fetch(base + 'clips.json').then(r => r.json()), fetch(base + 'clips.bin').then(r => r.arrayBuffer()), fetch(base + 'people.json').then(r => r.json())]);
  CLIPS = j.clips; FPS = j.fps; DATA = new Int16Array(b); BONES = p.bones; REST = p.rest; BONES.forEach((n, i) => { B[n] = i; }); j.bones.forEach((n, i) => { if (BONES[i] !== n) throw Error('bones differ ' + n); });
  BONES.forEach((n, i) => { const r = REST[n]; if (r) { PARENT[i] = r[2] ? B[r[2]] : -1; HEAD[i] = new V(...r[0]); TAIL[i] = new V(...r[1]); } else { const k = +n.slice(4); PARENT[i] = k > 1 ? B['hair' + (k - 1)] : B.head; HEAD[i] = new V(0, .10 + .04 * k, 1.67 - .03 * k * k * .5); TAIL[i] = HEAD[i].clone(); } }); NB = BONES.length; NC = j.bones.length; return p;
}
let NB, NC; const _q = new Q, _q2 = new Q, _q3 = new Q, _v = new V, _w = new V, _u = new V, _s = new V;
export class Pose { constructor() { this.hip = new V(0, 0, .9); this.q = Array.from({ length: NB }, () => new Q()); } copy(p) { this.hip.copy(p.hip); for (let i = 0; i < NB; i++) this.q[i].copy(p.q[i]); return this; } }
/** The clip at a moment (seconds). wrap: it goes round. */
export function sample(name, t, out, wrap) {
  const c = CLIPS[name]; if (!c) throw Error('no clip ' + name); const w = 3 + NC * 4, last = c.n - 1; let f = t * FPS; if (wrap) f = ((f % last) + last) % last; f = clamp(f, 0, last); const i = min(last, Math.floor(f)), j = min(last, i + 1), u = f - i, a = c.at + i * w, b = c.at + j * w, D = DATA;
  out.hip.set(lerp(D[a], D[b], u) / 8000, lerp(D[a + 1], D[b + 1], u) / 8000, lerp(D[a + 2], D[b + 2], u) / 8000); for (let k = 0; k < NC; k++) { const p = a + 3 + k * 4, q = b + 3 + k * 4, d = D[p] * D[q] + D[p + 1] * D[q + 1] + D[p + 2] * D[q + 2] + D[p + 3] * D[q + 3] < 0 ? -1 : 1; out.q[k].set(lerp(D[p], D[q] * d, u), lerp(D[p + 1], D[q + 1] * d, u), lerp(D[p + 2], D[q + 2] * d, u), lerp(D[p + 3], D[q + 3] * d, u)).normalize(); } return out;
}
export function mix(a, b, k) { a.hip.lerp(b.hip, k); for (let i = 0; i < NC; i++) a.q[i].slerp(b.q[i], k); return a; }
// ---- turning vectors: the logarithm of a turn
function log(q, out) { let { x, y, z, w } = q; if (w < 0) { x = -x; y = -y; z = -z; w = -w; } const s = hypot(x, y, z); return s < 1e-7 ? out.set(2 * x, 2 * y, 2 * z) : out.set(x, y, z).multiplyScalar(2 * Math.atan2(s, w) / s); }
function expq(v, out) { const a = v.length(); if (a < 1e-7) return out.set(v.x / 2, v.y / 2, v.z / 2, 1).normalize(); const s = sin(a / 2) / a; return out.set(v.x * s, v.y * s, v.z * s, cos(a / 2)); }
/** What is left of the old movement dies away softly, with the speed it had. */
function fade(x, v, half, dt) { const y = 1.3863 / max(half, 1e-4), e = exp(-y * dt), a = v.x + x.x * y, b = v.y + x.y * y, c = v.z + x.z * y; x.set(e * (x.x + a * dt), e * (x.y + b * dt), e * (x.z + c * dt)); v.set(e * (v.x - a * y * dt), e * (v.y - b * y * dt), e * (v.z - c * y * dt)); }
export const spring = (o, k, goal, half, dt) => { const y = 1.3863 / half, e = exp(-y * dt), x = o[k] - goal, v = o['v' + k] || 0, j = v + x * y; o[k] = goal + e * (x + j * dt); o['v' + k] = e * (v - j * y * dt); return o[k]; };
const rotTo = (a, b, out) => out.setFromUnitVectors(_u.copy(a).normalize(), _s.copy(b).normalize());
const ROT = (x, y, z, d) => new Q().setFromAxisAngle(new V(x, y, z).normalize(), d * PI / 180);

export class Body {
  /** size: how tall against the body he was born with. */
  constructor(size = 1, small = .9) { this.size = size; this.small = small; this.goal = new Pose(); this.cur = new Pose(); this.old = new Pose(); this.ox = Array.from({ length: NB }, () => new V()); this.ov = Array.from({ length: NB }, () => new V()); this.hx = new V; this.hv = new V; this.P = Array.from({ length: NB }, () => new V()); this.W = Array.from({ length: NB }, () => new T.Matrix4()); this.yaw = 0; this.pos = new V; this.root = new T.Matrix4(); this.rq = new Q; this.sword = new T.Matrix4(); this.sq = new Q; this.two = 0; this.foot = [this.f0(), this.f0()]; this.first = true; this.half = .07; this.grip = { pitch: 24, roll: 0, slide: 0 }; this.hair = [0, 1, 2].map(() => ({ p: new V, o: new V })); this.twoW = 0; this.behind = 0; this.behindW = 0; this.lock = 1; this.swordAim = null; this.aimW = 0; this.hilt = null; this.hiltW = 0; }
  f0() { return { on: false, x: new V, off: new V, v: new V, w: 0, z: 0 }; }
  /** From now on another movement leads: remember how far away it is and how fast we were. */
  cutTo(goal, half = .07, dt = 1 / 60) { this.half = half; if (this.first) return; for (let i = 0; i < NC; i++) { log(_q.copy(this.cur.q[i]).multiply(_q2.copy(goal.q[i]).invert()), this.ox[i]); log(_q.copy(this.cur.q[i]).multiply(_q2.copy(this.old.q[i]).invert()), this.ov[i]).multiplyScalar(1 / dt); if (this.ov[i].length() > 14) this.ov[i].setLength(14); } this.hx.copy(this.cur.hip).sub(goal.hip); this.hv.copy(this.cur.hip).sub(this.old.hip).multiplyScalar(1 / dt); if (this.hv.length() > 3) this.hv.setLength(3); }
  fk(p) { const P = this.P; for (let i = 0; i < NB; i++) { const a = PARENT[i]; if (a < 0) P[i].copy(p.hip); else P[i].copy(HEAD[i]).sub(HEAD[a]).multiplyScalar(a === B.head ? this.small : 1).applyQuaternion(p.q[a]).add(P[a]); } }
  /** Two bones bend so that their end reaches `goal`; the joint keeps to the side `side` points to. */
  ik(p, a, b, c, goal, side, k = 1) {
    const P = this.P, L1 = HEAD[b].distanceTo(HEAD[a]), L2 = HEAD[c].distanceTo(HEAD[b]), A = P[a], d = _v.copy(goal).sub(A), full = L1 + L2; let n = d.length(); const soft = full * .955; if (n > soft) n = min(full * .9995, soft + (full - soft) * (1 - exp(-(n - soft) / (full - soft)))); d.normalize(); const s = _w.copy(side); s.addScaledVector(d, -s.dot(d)).normalize(); const ca = clamp((L1 * L1 + n * n - L2 * L2) / (2 * L1 * n), -1, 1), kn = new V().copy(A).addScaledVector(d, L1 * ca).addScaledVector(s, L1 * sqrt(1 - ca * ca)), end = new V().copy(A).addScaledVector(d, n); const q1 = rotTo(new V().subVectors(P[b], A), new V().subVectors(kn, A), new Q()); if (k < 1) q1.slerp(_q3.identity(), 1 - k); const na = new Q().multiplyQuaternions(q1, p.q[a]), nb = new Q().multiplyQuaternions(q1, p.q[b]), B2 = new V().copy(HEAD[b]).sub(HEAD[a]).applyQuaternion(na).add(A), C2 = new V().copy(HEAD[c]).sub(HEAD[b]).applyQuaternion(nb); const q2 = rotTo(C2, new V().subVectors(end, B2), new Q()); if (k < 1) q2.slerp(_q3.identity(), 1 - k); p.q[a].copy(na); p.q[b].multiplyQuaternions(q2, nb); P[b].copy(B2); P[c].copy(HEAD[c]).sub(HEAD[b]).applyQuaternion(p.q[b]).add(B2);
  }
  /** One moment. goal is already filled with the wanted pose. */
  solve(dt, o = {}) {
    const c = this.cur, g = this.goal; this.old.copy(c); if (this.first) { c.copy(g); this.first = false; } else { for (let i = 0; i < NC; i++) { fade(this.ox[i], this.ov[i], this.half * (o.lag?.[i] || 1), dt); expq(this.ox[i], _q); c.q[i].multiplyQuaternions(_q, g.q[i]); } fade(this.hx, this.hv, this.half * 1.1, dt); c.hip.copy(g.hip).add(this.hx); }
    const p = this.cur, S = this.size; this.rq.setFromAxisAngle(_v.set(0, 0, 1), this.yaw); this.root.compose(this.pos, this.rq, _v.set(S, S, S)); this.fk(p);
    if (o.plant) this.plant(p); else this.sink = 0; this.feet(p, dt, o); this.hands(p, dt, o); this.fk2(p); this.strands(dt); this.write(p); return this;
  }
  fk2(p) { this.fk(p); }
  /** One foot is always on the ground: when the hips were lifted, the legs stretch down, and what they cannot reach the hips give back. */
  plant(p) { const P = this.P, l = B['foot.L'], r = B['foot.R']; this.sink = max(0, min(P[l].z, P[r].z) - .088); if (this.sink < .002) return; const s = P[l].z < P[r].z ? 'L' : 'R', t = B['thigh.' + s], a = B['foot.' + s], full = HEAD[B['shin.' + s]].distanceTo(HEAD[t]) + HEAD[a].distanceTo(HEAD[B['shin.' + s]]); const x = P[a].x - P[t].x, y = P[a].y - P[t].y, z = P[t].z - (P[a].z - this.sink), can = Math.sqrt(max(.01, (full * .965) ** 2 - x * x - y * y)), d = max(0, z - can); if (d > 0) { p.hip.z -= d; this.fk(p); this.sink = max(0, this.sink - d); } }
  toWorld(v, out) { return out.copy(v).applyMatrix4(this.root); } toLocal(v, out) { return out.copy(v).sub(this.pos).applyQuaternion(_q3.copy(this.rq).invert()).divideScalar(this.size); }
  /** A foot that stands stays in its place on the ground until the movement takes it away. */
  feet(p, dt, o) {
    if (o.free) { for (const f of this.foot) { f.on = false; f.off.multiplyScalar(exp(-12 * dt)); } return; }
    ['L', 'R'].forEach((s, i) => {
      const f = this.foot[i], a = B['foot.' + s], t = B['thigh.' + s], k = B['shin.' + s], want = this.toWorld(this.P[a], new V()), low = this.P[a].z - (this.sink || 0) - .10; want.z -= (this.sink || 0) * this.size; const sp = f.last ? hypot(want.x - f.last.x, want.y - f.last.y) / max(dt, 1e-4) : 9; f.last ||= new V; f.last.copy(want);
      const still = low < .035 && this.lock; if (still) { if (!f.on) { f.on = true; f.x.copy(want).add(f.off); } f.off.set(f.x.x - want.x, f.x.y - want.y, 0); const far = hypot(f.off.x, f.off.y), lim = o.reach ?? .22; if (far > lim) { f.off.multiplyScalar(lim / far); f.x.set(want.x + f.off.x, want.y + f.off.y, 0); } if (o.slip) { const e = exp(-o.slip * dt); f.off.multiplyScalar(e); f.x.set(want.x + f.off.x, want.y + f.off.y, 0); } } else { f.on = false; f.off.multiplyScalar(exp(-14 * dt)); }
      const goal = new V(want.x + f.off.x, want.y + f.off.y, max(want.z, .10 * this.size)); const l = this.toLocal(goal, new V()); const knee = new V().subVectors(this.P[k], this.P[t]).multiplyScalar(.6).add(_w.set(0, -.55, 0).applyQuaternion(_q.copy(p.q[a]))); this.ik(p, t, k, a, l, knee);
      if (o.kneel) return; if (low < .03) { /* the sole lies flat */ const fwd = _v.set(0, -1, 0).applyQuaternion(p.q[a]), flat = Math.atan2(fwd.x, -fwd.y); _q.setFromAxisAngle(_w.set(0, 0, 1), flat); p.q[a].slerp(_q, .85); p.q[B['toe.' + s]].copy(p.q[a]); }
    });
  }
  /** The blade lies in the right hand; the left one comes to the hilt when it can reach it. */
  hands(p, dt, o) {
    if (this.hiltW > .01 && this.hilt) { const h = this.P[B.hips], c = new V(h.x, h.y, h.z).add(this.hilt); this.ik(p, B['arm.R'], B['fore.R'], B['hand.R'], c, new V(-.6, .45, -.7), this.hiltW); }
    const hr = B['hand.R'], hl = B['hand.L'], g = this.grip; const fr = this.handFrame(p, 'R'); const along = _v.copy(fr.z).multiplyScalar(cos(g.pitch * PI / 180)).addScaledVector(fr.y, sin(g.pitch * PI / 180)).normalize().clone(); const edge = fr.y.clone().addScaledVector(along, -fr.y.dot(along)).normalize(); let sx = new V().crossVectors(edge, along); let M = new T.Matrix4().makeBasis(sx, edge, along); this.sq.setFromRotationMatrix(M); const at = new V().copy(this.P[hr]).addScaledVector(fr.y, .085).addScaledVector(fr.x, -.021); 
    if (this.aimW > .001 && this.swordAim) { const q = _q.copy(this.sq); q.slerp(this.swordAim, this.aimW); this.turnHand(p, 'R', q, _q2.copy(this.sq).invert()); this.sq.copy(q); const f2 = this.handFrame(p, 'R'); at.copy(this.P[hr]).addScaledVector(f2.y, .085).addScaledVector(f2.x, -.021); }
    this.gripAt = at; const dir = new V(0, 0, 1).applyQuaternion(this.sq); 
    // the other hand
    const sh = this.P[B['arm.L']], hilt = new V().copy(at).addScaledVector(dir, o.pole ? .55 : -.125), L = .68, d = hilt.distanceTo(sh); const can = smooth(L * 1.08, L * .9, d); const w = this.two * can; spring(this, 'twoW', w, .05, dt); const k = clamp(this.twoW);
    if (k > .01) { const y = new V().subVectors(hilt, sh); const z = dir.clone().multiplyScalar(o.pole ? 1 : 1), u = y.clone().normalize(); z.addScaledVector(u, -z.dot(u) * .62).normalize(); y.addScaledVector(z, -y.dot(z)).normalize(); const x = new V().crossVectors(y, z); const mm = new T.Matrix4().makeBasis(x, y, z), want = new Q().setFromRotationMatrix(mm), R0 = this.handRest('L'); const wr = hilt.clone().addScaledVector(y, -.085).addScaledVector(x, -.021); this.reachL(p, wr, k, new V(.55, .5, -.55)); p.q[hl].slerp(want.multiply(R0.invert()), k); }
    spring(this, 'behindW', this.behind, .09, dt); const b = clamp(this.behindW || 0); if (b > .01) { const back = new V(-.03, .165, 1.02); back.sub(HEAD[B.spine]).applyQuaternion(p.q[B.spine]).add(this.P[B.spine]); this.reachL(p, back, b, new V(.9, .55, -.1).applyQuaternion(p.q[B.chest])); _q.copy(p.q[B.chest]).multiply(ROT(0, 0, 1, 70)).multiply(ROT(1, 0, 0, 25)); p.q[hl].slerp(_q, b); }
    for (const s of ['L', 'R']) { const h = p.q[B['hand.' + s]], f = this.handFrame(p, s), c = (s === 'R' ? 1 : max(k, .45 + .3 * b)) * 86 * PI / 180, sg = s === 'L' ? 1 : -1; _q.setFromAxisAngle(f.z, -c * sg); p.q[B['fin1.' + s]].multiplyQuaternions(_q, h); _q.setFromAxisAngle(f.z, -c * 2.05 * sg); p.q[B['fin2.' + s]].multiplyQuaternions(_q, h); }
  }
  reachL(p, goal, k, side) { this.ik(p, B['arm.L'], B['fore.L'], B['hand.L'], goal, side.clone(), k); }
  handRest(s) { const y = new V().subVectors(TAIL[B['hand.' + s]], HEAD[B['hand.' + s]]).normalize(), z = new V(0, -1, 0); z.addScaledVector(y, -z.dot(y)).normalize(); const x = new V().crossVectors(y, z); return new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); }
  /** Of a hand: y along the fingers, z to the side of the thumb, x across; the palm looks along x (left hand) or against it. */
  handFrame(p, s) { const q = _q3.copy(p.q[B['hand.' + s]]).multiply(this.handRest(s)).clone(), sg = s === 'L' ? 1 : -1; return { x: new V(-sg, 0, 0).applyQuaternion(q), y: new V(0, 1, 0).applyQuaternion(q), z: new V(0, 0, 1).applyQuaternion(q) }; }
  turnHand(p, s, q, inv) { p.q[B['hand.' + s]].premultiply(new Q().multiplyQuaternions(q, inv)); }
  /** The tail of hair: three weights on a string. */
  strands(dt) { const p = this.cur, n = max(1, Math.round(dt / .008)), h = dt / n; let base = this.toWorld(_v.copy(HEAD[B.hair1]).sub(HEAD[B.head]).multiplyScalar(this.small).applyQuaternion(p.q[B.head]).add(this.P[B.head]), new V()); this.hair.forEach((s, i) => { const L = .05 * this.size, a = i ? this.hair[i - 1].p : base; if (!s.set || s.p.distanceTo(a) > .5) { s.p.copy(a).add(_w.set(0, 0, -L)); s.o.copy(s.p); s.set = true; } for (let j = 0; j < n; j++) { _w.copy(s.p).sub(s.o).multiplyScalar(exp(-5 * h)); s.o.copy(s.p); s.p.add(_w); s.p.z -= 9.8 * h * h; const d = _w.copy(s.p).sub(a), l = d.length() || 1; s.p.copy(a).addScaledVector(d, L / l); } const d = new V().subVectors(s.p, a).applyQuaternion(_q.copy(this.rq).invert()).normalize(), r = new V(0, .6, -.8); p.q[B['hair' + (i + 1)]].setFromUnitVectors(r, d); }); }
  write(p) { const m = new T.Matrix4(), S = new V(1, 1, 1); for (let i = 0; i < NB; i++) { const k = i === B.head || BONES[i].startsWith('hair') ? this.small : 1; S.set(k, k, k); m.compose(this.P[i], p.q[i], S); m.multiply(new T.Matrix4().makeTranslation(-HEAD[i].x, -HEAD[i].y, -HEAD[i].z)); this.W[i].multiplyMatrices(this.root, m); } m.compose(this.gripAt, this.sq, S.set(1, 1, 1)); this.sword.multiplyMatrices(this.root, m); }
  at(bone, out = new V()) { return out.copy(this.P[B[bone]]).applyMatrix4(this.root); }
  blade(z, out = new V()) { return out.set(0, 0, z).applyMatrix4(this.sword); }
}
