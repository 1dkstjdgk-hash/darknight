// How they stand when nothing happens, and what never stops in a living body: breath, weight that goes from one leg to the other, a hand that is not nailed to the air.
import { held } from './blade.js'; import { clamp, smooth, spring } from './anim.js'; const { sin, exp, PI, max, min, random } = Math;
// As in blade.js, and: left: 'hang' the left arm hangs, [x, y, z] where the left hand is seen from the hips, nothing: on the hilt   hip: degrees, his left side up (the weight is on that leg)   nod: degrees
/** Nobody near: upright, the sword in one hand, its point low beside him. The second is the same man on the other leg. */
export const REST = { pupil: [
  { yaw: -7, lean: 1, roll: 0, h: [-.28, -.07, -.05], q: held([-.56, -.42, -.71], [0, .7, -.7]), p: [0, .01, .03], feet: [[.10, .05, 24], [-.13, -.07, -12]], left: 'hang', hip: 3.5, nod: 3 },
  { yaw: 5, lean: 1, roll: 0, h: [-.29, -.05, -.05], q: held([-.60, -.36, -.71], [0, .7, -.7]), p: [0, .01, .03], feet: [[.13, -.08, 16], [-.10, .06, -26]], left: 'hang', hip: -3.5, nod: 3 }] };
/** A foe is near. As the swordsmen in the games we looked at: still upright, still one hand, the point low and a little out to the side; only the feet stand ready. */
export const READY = {
  pupil: { yaw: -12, lean: 4, roll: 0, h: [-.30, -.10, -.02], q: held([-.68, -.44, -.58], [0, .7, -.7]), p: [0, .01, .00], feet: [[.13, .13, 28], [-.14, -.16, -6]], left: 'hang', hip: 2, nod: 2 },
  tight: { yaw: -20, lean: 9, roll: 0, h: [-.30, -.17, .05], q: held([-.56, -.66, -.38], [0, .5, -.9]), p: [0, .01, -.07], feet: [[.14, .18, 32], [-.15, -.20, -4]], left: [.20, -.30, .12], hip: 0, nod: 0 }, /* his blow is on its way */
  master: [
    { yaw: -5, lean: -1, roll: 0, h: [-.27, -.06, -.05], q: held([-.24, -.66, -.70], [0, .7, -.7]), p: [0, .01, .02], feet: [[.11, .06, 22], [-.13, -.08, -10]], left: 'behind', hip: 2.5, nod: 2 },
    { yaw: -14, lean: 1, roll: 0, h: [-.27, -.20, .03], q: held([-.34, -.88, -.16], [0, .1, -1]), p: [0, .01, .01], feet: [[.13, .13, 28], [-.13, -.16, -6]], left: [.17, -.12, .05], hip: 2, nod: 2 }, /* the left hand on the scabbard */
    { yaw: -22, lean: 5, roll: 0, h: [-.15, -.25, .02], q: held([-.52, -.78, -.35], [-.1, .3, -1]), p: [0, 0, -.05], feet: [[.14, .22, 38], [-.14, -.24, -4]], hip: 1, nod: 1 }],
};
/** One living body. Everything between about -1 and 1. */
export class Life {
  constructor(calm = 1) { this.t = random() * 60; this.ph = random(); this.calm = calm; this.puff = 0; this.b = this.late = this.w = this.nx = this.ny = this.look = 0; this.to = 1; this.next = 4; this.lookTo = 0; this.lookAt = 5; }
  /** work: he is cutting, rolling or being hit   alone: nobody near, so he may look about */
  tick(dt, work, alone) {
    if (!(dt > 0)) return; this.t += dt; this.puff = work ? min(1, this.puff + dt * .30 * this.calm) : this.puff * exp(-dt / 4.5); const p = smooth(.05, .9, this.puff); this.deep = 1 + .9 * p; this.ph = (this.ph + dt / (3.8 - 2.2 * p)) % 1;
    const b = (smooth(0, .42, this.ph) - smooth(.46, .92, this.ph) - .42) * this.deep; this.b += (b - this.b) * (1 - exp(-dt * 14)); this.late += (b - this.late) * (1 - exp(-dt * (4.5 + 4 * p))); /* what hangs on the trunk comes after it */
    if ((this.next -= dt) < 0) { this.to = -Math.sign(this.to) * (.65 + .35 * random()); this.next = 6 + 6 * random(); } spring(this, 'w', this.to, .42, dt);
    if ((this.lookAt -= dt) < 0) { const back = this.lookTo !== 0; this.lookTo = back || !alone ? 0 : (random() < .5 ? -1 : 1) * (.5 + .5 * random()); this.lookAt = back ? 6 + 7 * random() : 1.3 + 1.2 * random(); } spring(this, 'look', alone ? this.lookTo : 0, .22, dt);
    const t = this.t; this.nx = .6 * sin(t * .67) + .4 * sin(t * 1.13 + 1); this.ny = .55 * sin(t * .53 + 2) + .45 * sin(t * .97); this.nz = .5 * sin(t * .81 + 4) + .5 * sin(t * 1.37 + .5);
  }
}
