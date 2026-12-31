// The list of strong foes in the trial (?master): what the cards show. main.js opens it and starts the fight.
import { KIND, POSE, MOVES } from './sim.js';
import { drawFighter, forget } from './figure.js';
import { NAMES } from './disciple.js';
import { HUE } from './dazzle.js';

/** Number of the fight, who waits there, where, and the blow he is drawn in. */
export const BOSSES = [[5, 'spear', '숲', 's1'], [10, 'knight', '시합장', 'k2'], [15, 'smith', '대장간', 'h1'], [20, 'archbishop', '신전', 't1'], [25, 'captain', '성문', 'k1'], [30, 'duke', '저택', 'g1'], [35, 'king', '궁전', 'k2'], [40, 'emperor', '옥좌', 'r1'], [45, 'blade', '불타는 마을', 'r2']];
export const cards = () => BOSSES.map(([n, k], i) => `<button data-boss="${n}"><canvas width="340" height="250"></canvas><kbd>${i + 1}</kbd><b class="brush">${KIND[k].name}</b><span>${n}번째 싸움 · 나는 ${NAMES[(n / 5 | 0) - 1]}</span></button>`).join('');
export function portrait(v, i) {
  const [, k, , blow] = BOSSES[i], x = v.getContext('2d'), hue = HUE[k], q = x.createRadialGradient(170, 120, 8, 170, 130, 190); q.addColorStop(0, `rgba(${hue},.62)`); q.addColorStop(.5, `rgba(${hue},.16)`); q.addColorStop(1, `rgba(${hue},0)`);
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#0d0709'; x.fillRect(0, 0, 340, 250); x.fillStyle = q; x.fillRect(0, 0, 340, 250); x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.ellipse(176, 236, 120, 11, 0, 0, 7); x.fill();
  const f = { id: 'pick' + k, kind: k, x: 0, dir: -1, vx: 0, state: 'idle', age: 1, flash: 0, len: 118, pose: { ...POSE[KIND[k].idle], ...MOVES[blow].k[1][1] } }; const z = 1.06 / (KIND[k].size || 1); x.translate(206, 234); x.scale(z, z); drawFighter(x, null, f, 60 + i, { rim: hue.split(',').map(Number), rimA: .95, amb: [58, 40, 48], ambA: .2, side: -1, k: 1.2, lamp: null, mirror: 0 }, 1 / 30, 'steel'); forget(f);
}
