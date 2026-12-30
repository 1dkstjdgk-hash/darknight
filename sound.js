// Real recordings and orchestral pieces (all CC0, see snd/CREDITS.txt). Nothing plays before start() is called by a real click.
/** Where each recording sits inside snd/sfx.flac: [start, length] in seconds, several takes per name. */
const TAKES = { swing: [[0.0,0.286],[0.3198,0.286],[0.6394,0.282],[0.9557,0.24],[1.23,0.271]], swingH: [[1.5354,0.463],[2.0323,0.448],[2.514,0.383]], hit: [[2.9307,0.214],[3.1788,0.217],[3.4295,0.211],[3.675,0.214],[3.9228,0.216]], hitH: [[4.1725,0.477],[4.6838,0.433],[5.1505,0.485]], plate: [[5.6694,0.329],[6.0327,0.38],[6.4471,0.389],[6.8702,0.351]], plateH: [[7.2554,0.727],[8.0161,0.767],[8.8171,0.726]], ouch: [[9.5772,0.34],[9.9509,0.334],[10.319,0.321]], ouchH: [[10.6739,0.532],[11.2399,0.52]], block: [[11.7944,0.313],[12.1417,0.303],[12.4786,0.3]], parry: [[12.8124,0.985],[13.8318,0.974],[14.8394,0.954]], broken: [[15.8279,0.862],[16.7241,0.783]], execute: [[17.541,0.569],[18.1437,0.557]], land: [[18.7343,0.295],[19.0632,0.284]], landH: [[19.3812,0.41]], step: [[19.8251,0.181],[20.0399,0.182],[20.2556,0.179],[20.4684,0.184]], roll: [[20.6865,0.422]], warn: [[21.1428,0.219]], warnR: [[21.3954,0.74]], learn: [[22.1696,1.219]], gong: [[23.4228,2.326]], grab: [[25.7826,1.476]], take: [[27.2923,1.013]], betray: [[28.3398,0.756]], weak: [[29.1299,0.775]], drum: [[29.9393,0.945],[30.9187,1.095]], thunder: [[32.0479,3.951]], boom: [[36.0331,1.273]], roar: [[37.3397,1.977]], evade: [[39.3504,0.387]], no: [[39.7719,0.188]], charged: [[39.9944,0.662]], chain: [[40.6906,0.681],[41.406,0.609]] };
/** Seconds one round of each piece lasts. Every file has PAD seconds of its other end on both sides, so going round is never heard. */
const ROUND = { forest: 108.0, boss: 123.4286, hall: 92.0548, field: 234.115, end: 79.0338, wall: 120.0, city: 82.5, estate: 82.4635, 'amb-fire': 20.0, 'amb-wind': 20.0, 'amb-rain': 20.0, 'amb-hall': 20.0 }, PAD = .1;
/** By the number of the place, and the order in which the road goes through them. */
const PLACE = ['field', 'forest', 'wall', 'hall', 'city', 'estate', 'city', 'estate', 'estate', 'city', 'forest', 'city', 'end'], ROAD = ['field', 'forest', 'city', 'wall', 'estate', 'hall'], AIR = [['amb-fire', .13], ['amb-wind', .13], ['amb-rain', .16], ['amb-hall', .14], ['amb-wind', .08], ['amb-wind', .17], ['amb-hall', .14], ['amb-fire', .06], ['amb-hall', .1], ['amb-fire', .16], ['amb-wind', .1], ['amb-wind', .1], ['amb-wind', .16]];
/** Base loudness of effects and of music. A third of the signal is heard as about half as loud. */
const BLOWS = .19, BACK = .12;
/** Some recordings are softer than the rest: steps, and steel on steel. */
const SOFT = { step: .33, block: .5, parry: .5, plate: .5, plateH: .35, take: .5, charged: .5 };
/** What the player chose on the pause screen, 0 to 100. 50 is the loudness the game was made for. */
const KEY = 'magum.sound', chosen = (() => { let v = {}; try { v = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { } const n = x => Number.isFinite(x) ? Math.min(100, Math.max(0, x)) : 50; return { music: n(v.music), fx: n(v.fx) }; })(), curve = v => Math.pow(v / 50, 1.7);
const FULL = .8, LOUD = { city: .72, estate: 1.2, field: 1, forest: 1.05, wall: .72, hall: 1, boss: .66, end: .8 };
let ac = null, blows, back, out, wet, bus, room, muted = false, sprite = null, raw = null, tune = '', air = '', calm = null;
const bank = {}, playing = {}, lastTake = {}, lastAt = {};
const rnd = (a, b) => a + Math.random() * (b - a), url = n => new URL(`./snd/${n}`, import.meta.url);
const load = n => fetch(url(n)).then(r => { if (!r.ok) throw Error(`${n} ${r.status}`); return r.arrayBuffer(); });
/** The effects are fetched while the title is still showing. */
export const early = () => raw ||= load('sfx.flac').catch(e => { raw = null; console.warn('sound', e); });
export async function build(ctx) {
  ac = ctx; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 8; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .14; out = ac.createGain(); out.gain.value = FULL; blows = ac.createGain(); back = ac.createGain(); out.connect(lim); lim.connect(blows); blows.connect(ac.destination); back.connect(ac.destination); level(0);
  const ir = ac.createBuffer(2, ac.sampleRate * 1.3, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let v = 0; for (let i = 0; i < q.length; i++) { v += ((Math.random() * 2 - 1) - v) * .35; q[i] = v * Math.pow(1 - i / q.length, 3.4); } } const rv = ac.createConvolver(); rv.buffer = ir; wet = ac.createGain(); wet.gain.value = .5; wet.connect(rv); rv.connect(out);
  bus = ac.createGain(); room = ac.createBiquadFilter(); room.type = 'lowpass'; room.frequency.value = 900; room.Q.value = .3; calm = ac.createGain(); calm.gain.value = .5; room.connect(calm); calm.connect(bus); bus.connect(back);
  for (let i = 0; i < 20 && !sprite; i++) { const b = await early(); if (b) sprite = await ac.decodeAudioData(b.slice(0)); else await new Promise(r => setTimeout(r, 3000)); }
}
export function start() { if (!ac) { build(new AudioContext()).catch(e => console.warn('sound', e)); document.addEventListener('visibilitychange', () => document.hidden ? ac.suspend() : ac.resume()); } ac.resume(); } // a hidden tab makes no sound
function level(soft = .03) { if (!ac) return; for (const [n, v] of [[blows, BLOWS * curve(chosen.fx)], [back, BACK * curve(chosen.music)]]) { const to = muted ? 0 : v; if (soft) n.gain.setTargetAtTime(to, ac.currentTime, soft); else n.gain.value = to; } }
export function mute() { muted = !muted; level(); return muted; }
export const volume = () => ({ ...chosen });
/** which: 'music' or 'fx', v: 0 to 100. Kept in this browser. */
export function setVolume(which, v) { chosen[which] = Math.min(100, Math.max(0, +v || 0)); level(); try { localStorage.setItem(KEY, JSON.stringify(chosen)); } catch { } }
/** One take of a recording; never the same take twice in a row, and never quite the same height. */
function hit(name, t, vol = 1, o = {}) {
  vol *= SOFT[name] ?? 1;
  if (!sprite || t - (lastAt[name] ?? -9) < .028 && t >= lastAt[name]) return; lastAt[name] = t;
  const all = TAKES[name]; let i = Math.floor(Math.random() * all.length); if (all.length > 1 && i === lastTake[name]) i = (i + 1) % all.length; lastTake[name] = i;
  const s = ac.createBufferSource(), g = ac.createGain(), rate = (o.rate ?? 1) * rnd(.95, 1.05), [at, len] = all[i], real = Math.min(len, o.len ?? 9) / rate; s.buffer = sprite; s.playbackRate.value = rate; g.gain.setValueAtTime(vol * rnd(.9, 1), t); g.gain.setValueAtTime(vol * .9, t + real * .8); g.gain.linearRampToValueAtTime(0, t + real);
  let end = s; if (o.low) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.low; s.connect(f); end = f; } end.connect(g); g.connect(out); if (o.rev !== 0) { const r = ac.createGain(); r.gain.value = o.rev ?? .25; g.connect(r); r.connect(wet); }
  s.start(t, at, Math.min(len, o.len ?? 9)); s.onended = () => { g.disconnect(); };
}
/** The music steps back for a moment, so a heavy blow stands alone. */
const duck = (t, to, len) => { bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(to, t, .012); bus.gain.setTargetAtTime(1, t + .09, len / 2.5); };
const PLATE = new Set(['knight', 'baronet', 'captain', 'baron', 'marquess', 'duke', 'king', 'emperor']);
/** What is heard for each thing that happens in the game. */
export const FX = {
  vanish: t => { hit('evade', t, .45, { rate: 1.25, rev: .5 }); hit('swing', t, .2, { rate: 1.6 }); }, appear: t => { hit('swingH', t, .4, { rate: 1.35 }); hit('charged', t, .24, { rate: 1.5 }); }, leap: (t, e) => { hit('swingH', t, e.low ? .22 : .42, { rate: .8 }); hit('land', t, .3); }, dart: (t, e) => e.cut ? (hit('swingH', t, .6, { rate: 1.2, rev: .5 }), hit('evade', t, .4, { rate: .8 })) : hit('evade', t, .4, { rate: 1.1 }),
  crash: t => { duck(t, .3, .7); hit('boom', t, .8, { rate: 1.05 }); hit('landH', t, .7, { rate: .85 }); }, plant: t => { hit('landH', t, .6, { rate: .8 }); hit('block', t, .4, { rate: .6 }); }, erupt: t => hit('boom', t, .4, { rate: 1.4 }), moon: t => { hit('swingH', t, .6, { rate: .72, rev: .6 }); hit('charged', t, .2, { rate: .7 }); }, slip: t => { hit('evade', t, .5, { rate: 1.2 }); }, skid: t => { duck(t, .25, .6); hit('broken', t, .65, { rate: .9 }); hit('landH', t, .6); },
  step: t => hit('step', t, .22, { rev: .1 }), roll: t => hit('roll', t, .34, { rev: .1 }), evade: t => hit('evade', t, .4),
  swing: (t, e) => e.heavy ? hit('swingH', t, .5) : hit('swing', t, .32),
  warn: (t, e) => e.red ? hit('warnR', t, .5) : hit('warn', t, .8, { rev: .1 }),
  hit: (t, e) => { const r = 1 + Math.min(4, (e.n || 1) - 1) * .035; if (e.heavy) { duck(t, .35, .5); hit(e.metal ? 'plateH' : 'hitH', t, .95, { rate: r }); if (e.metal) hit('block', t, .7, { rate: .85 * r }); hit('landH', t, e.metal ? .14 : .45, { rev: 0 }); } else hit(e.metal ? 'plate' : 'hit', t, .72, { rate: r }); },
  ouch: (t, e) => { duck(t, .35, .6); hit(e.heavy ? 'ouchH' : 'ouch', t, .9); if (e.heavy) hit('landH', t, .6, { rev: 0 }); },
  land: (t, e) => e.hard ? hit('landH', t, .55) : hit('land', t, .3), block: t => hit('block', t, .7), parry: t => { duck(t, .25, .55); hit('parry', t, 1.5, { rev: .5 }); hit('plateH', t, .4, { rate: 1.15 }); },
  broken: t => { duck(t, .35, .5); hit('broken', t, .8); }, hostbroken: t => { duck(t, .3, .6); hit('broken', t, .8, { rate: .82 }); }, weak: t => { duck(t, .35, .5); hit('weak', t, .8); },
  execute: (t, e) => { duck(t, .12, e.quick && !e.end ? .5 : 1.1); hit('execute', t, 1, { rev: .4 }); if (!e.f || PLATE.has(e.f.kind)) hit('block', t, .6, { rate: .8 }); if (!e.quick || e.end) hit('drum', t, .38, { rev: .5 }); },
  traded: (t, e) => FX.execute(t, { f: e.old }), die: t => hit('land', t + .3, .4), fall: t => { duck(t, .3, 1.2); hit('landH', t, .7); hit('drum', t + .05, .6, { rate: .8, rev: .6 }); },
  betray: t => { duck(t, .25, .9); hit('betray', t, .75, { rev: .5 }); }, take: t => { hit('take', t, .85, { rev: .4 }); hit('drum', t, .22); }, host: t => hit('drum', t, .5, { rate: .9, rev: .6 }),
  charged: t => hit('charged', t, .65), drag: t => hit('chain', t, .5), awe: t => { duck(t, .4, .8); hit('drum', t, .6, { rate: .85, rev: .6 }); },
  gift: t => { hit('take', t, .7); hit('learn', t + .15, .45); }, riposte: t => hit('swingH', t, .6), homeward: t => hit('swing', t, .4), shade: t => { hit('drum', t, .5, { rate: .9 }); hit('betray', t, .5, { rev: .5 }); }, offer: t => hit('gong', t, .3, { rate: 1.1, rev: .5 }),
  kihit: (t, e) => { duck(t, .3, .4); hit('hitH', t, .7, { rate: .86 }); hit('take', t, .2 + (e.n || 1) * .06, { rate: .8, rev: .5 }); hit('drum', t, .34, { rate: .8, rev: .4 }); }, sweet: t => { hit('take', t, .2, { rate: .62, rev: .7 }); hit('drum', t + .02, .2, { rate: .6, rev: .5 }); }, fear: t => hit('chain', t + .12, .32, { rate: 1.9, len: .3 }), speak: t => { duck(t, .3, 1.4); hit('drum', t, .5, { rate: .62, rev: .8 }); hit('gong', t, .3, { rate: .7, rev: .8 }); }, finale: t => { duck(t, .2, 1.4); hit('drum', t, .6, { rate: .7, rev: .7 }); hit('gong', t, .4, { rate: .8, rev: .6 }); }, duel: t => { duck(t, .08, 2.4); hit('gong', t, .4, { rate: 1.3, rev: .8 }); },
  snap: t => { hit('broken', t, .7, { rate: 1.12, rev: .4 }); hit('plateH', t, .5, { rate: 1.3 }); }, stick: t => { duck(t, .25, .8); hit('landH', t, .9, { rate: .8 }); hit('boom', t, .42, { rate: 1.1 }); hit('block', t, .8, { rate: .62, rev: .5 }); },
  echo: t => hit('swing', t, .2, { rate: 1.3 }), runon: (t, e) => { hit('swingH', t, .4, { rate: 1.12 - (e.n || 0) * .05 }); if (e.n > 1) hit('charged', t, .22 + e.n * .05, { rate: 1.1 }); },
  soul: (t, e) => hit('charged', t + .02, .3 + (e.n || 1) * .12, { rate: .9 + (e.n || 1) * .12 }), release: (t, e) => { hit('swingH', t, .45 + e.n * .12); if (e.n > 1) hit('take', t, .14 + e.n * .1); }, soulblock: (t, e) => { duck(t, .25, .55); hit('parry', t, e.big ? 1.5 : 1.1, { rev: .5 }); if (e.big) hit('drum', t, .5, { rev: .6 }); }, come: t => hit('gong', t, .26, { rate: 1.25, rev: .6 }), merge: t => hit('take', t, .4, { rev: .5 }), accept: t => { duck(t, .2, 1); hit('learn', t, .6, { rev: .5 }); hit('drum', t, .55, { rate: .9, rev: .6 }); hit('gong', t + .1, .4, { rev: .6 }); },
  lamp: t => { hit('charged', t, .3, { rate: 1.3 }); }, door: t => { hit('land', t, .4, { rate: .8 }); hit('chain', t + .05, .16, { rate: .7 }); }, bell: t => { duck(t, .2, 2.4); for (let i = 0; i < 6; i++) hit('gong', t + i * .52, .5, { rate: 1.75, len: .9, rev: .5 }); }, fire: t => { duck(t, .3, 1.2); hit('boom', t, .7, { rate: .8 }); hit('roar', t, .2, { rate: .6, rev: .5 }); },
  cutbeam: t => { duck(t, .4, .6); hit('hitH', t, .6, { rate: .8 }); hit('landH', t + .28, .9, { rate: .9 }); }, hammer: t => { hit('block', t, .8, { rate: 1.25, rev: .5 }); hit('plate', t + .01, .3, { rate: 1.2 }); }, sharp: t => { hit('take', t, .4, { rev: .5 }); hit('learn', t, .3); }, putdown: t => { hit('land', t, .5); hit('block', t, .4, { rate: .7 }); }, regrip: t => { duck(t, .15, 1.6); hit('grab', t, .7, { rev: .7 }); hit('drum', t, .5, { rate: .7, rev: .7 }); },
  dual: t => { duck(t, .5, 1); hit('drum', t, .5, { rate: 1.1 }); hit('drum', t + .2, .4); }, wardhit: t => { hit('ouch', t, .7, { rate: 1.1 }); hit('hit', t, .5); }, caught: t => hit('learn', t + .2, .4), lostone: t => { duck(t, .3, 1.2); hit('gong', t, .4, { rate: .6, rev: .7 }); }, twohand: t => { duck(t, .1, 1.4); hit('drum', t, .7, { rate: .7, rev: .7 }); hit('swingH', t + .25, .6, { rate: .8 }); hit('gong', t, .35, { rate: .8, rev: .6 }); }, scar: t => { duck(t, .1, 1.2); hit('execute', t, .9, { rev: .5 }); },
  tell: t => { hit('warnR', t, .34, { rate: .8 }); hit('drum', t, .3, { rate: 1.1 }); }, hire: t => { hit('chain', t, .3, { rate: 1.7 }); hit('drum', t + .1, .3); }, more: t => { hit('drum', t, .38); hit('drum', t + .2, .48); }, wave: t => { hit('drum', t, .45); hit('drum', t + .24, .38); hit('drum', t + .48, .58, { rate: .9, rev: .5 }); }, phase: t => { duck(t, .3, 1); hit('drum', t, .6, { rate: .8, rev: .6 }); hit('gong', t, .4); },
  roar: t => { duck(t, .3, 1.1); hit('roar', t, .8, { rev: .5 }); hit('drum', t, .7, { rate: .85 }); }, thunder: t => hit('thunder', t + .35, .5, { rev: 0 }), boom: t => { duck(t, .3, .7); hit('boom', t, .95); }, grab: t => { duck(t, .3, 1.2); hit('grab', t, .7, { rev: .6 }); },
  learn: t => hit('learn', t + .1, .45), avenged: t => hit('gong', t + .2, .5, { rev: .5 }), clear: t => hit('gong', t, .22, { rate: 1.2 }), over: t => { hit('gong', t, .7, { rate: .75, rev: .6 }); }, win: t => { hit('drum', t, .55, { rev: .6 }); hit('gong', t + .3, .7, { rev: .6 }); }, mend: () => {}, noroll: t => hit('no', t, .3, { rate: .85, rev: 0 }), no: t => hit('no', t, .3, { rev: 0 }),
};
export function play(e) { if (ac && !muted && FX[e.type]) FX[e.type](ac.currentTime + .001, e); }
/** Reads a piece only when it is needed. Only this place's piece and the one being heard stay in memory; the next place is just fetched ahead. */
const piece = n => bank[n] ||= load(`${n}.mp3`).then(b => ac.decodeAudioData(b)).catch(e => { console.warn('sound', e); delete bank[n]; return null; });
function fade(slot, n, vol, into, len) {
  const old = playing[slot]; playing[slot] = null; if (old) { old.gone = true; if (old.g) { old.g.gain.setTargetAtTime(0, ac.currentTime, len / 3); old.s.stop(ac.currentTime + len * 1.7); } } if (!n) return;
  const me = playing[slot] = { n }; piece(n).then(b => { if (me.gone) return; if (!b) { setTimeout(() => { if (me.gone) return; playing[slot] = null; if (slot === 'tune') tune = ''; else air = ''; }, 6000); return; } // could not be read: try again a little later
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + ROUND[n]; g.gain.setValueAtTime(0, ac.currentTime); g.gain.setTargetAtTime(vol, ac.currentTime, len / 3); s.connect(g); g.connect(into); s.onended = () => g.disconnect(); s.start(0, PAD); me.s = s; me.g = g; });
}
/** What is being heard now, for the tests. */
export const heard = () => ({ tune, air, effects: !!sprite, on: playing.tune?.g ? +playing.tune.g.gain.value.toFixed(2) : 0, cut: room ? Math.round(room.frequency.value) : 0, kept: Object.keys(bank), muted, loud: blows ? [+blows.gain.value.toFixed(3), +back.gain.value.toFixed(3)] : [], state: ac?.state });
/** Called every frame. The same piece goes on through a whole place; between fights it only gets quiet and dull, as if heard from afar. */
export function tick(fight, boss, place, phase) {
  if (!ac || muted && !tune) return; const over = phase === 'over' || phase === 'win', want = over ? 'end' : boss && (fight || tune === 'boss') ? 'boss' : PLACE[place], a = AIR[place];
  if (want !== tune) { tune = want; fade('tune', want, LOUD[want], room, over ? 3 : 1.6); for (const k of Object.keys(bank)) if (!k.startsWith('amb') && k !== want && k !== PLACE[place]) delete bank[k]; const ahead = ROAD[ROAD.indexOf(PLACE[place]) + 1]; if (ahead) fetch(url(`${ahead}.mp3`)).catch(() => {}); }
  if (a[0] !== air) { air = a[0]; fade('air', a[0], a[1], back, 3); }
  const near = fight || over, t = ac.currentTime; room.frequency.setTargetAtTime(near ? 18000 : 750, t, near ? .12 : .7); calm.gain.setTargetAtTime(near ? 1 : .55, t, near ? .1 : .8);
}
