import { Vector3 } from 'three';
import { pressureChange } from './post-dispatch';
import { haptic, type Sound } from '../../src/feedback';
import type { Pose, XYZ } from '../../src/objects/types';
import {
  dispatchTrace,
  distanceFraction,
  postalJoints,
  postDelivery,
  postSender,
  sampleDispatchDistance,
  type DispatchTrace
} from '../post-route';

const manifold = new Map(postalJoints.map((j) => [j.id, j]));
export class PostFoley {
  private route: DispatchTrace;
  private phase = 0;
  private travel = 0;
  private soundTime = -1;
  private lastCollar = -1;
  private readonly pos = new Vector3();
  private readonly direction = new Vector3();
  private readonly at: XYZ = [0, 0, 0];
  constructor(
    private sound: Sound,
    private pose: Pose,
    private panAt: (p: XYZ) => number
  ) {
    this.route = dispatchTrace(pose.value);
    this.reset(pose);
  }
  reset(pose: Pose) {
    this.pose = pose;
    this.route = dispatchTrace(pose.value);
    this.phase = pose.phase;
    this.travel = distanceFraction(pose.phase) * this.route.distance;
    this.lastCollar = this.travel;
    this.soundTime = pose.time;
    this.sound.stopPostTravel();
  }
  grip(id: string) {
    const joint = manifold.get(id);
    if (joint) this.sound.postal('grip', this.panAt(joint.center));
  }
  ratchet(id: string) {
    const joint = manifold.get(id);
    if (joint) this.sound.postal('ratchet', this.panAt(joint.center));
  }
  seat(id: string) {
    const joint = manifold.get(id);
    if (!joint) return;
    const before = this.route,
      after = dispatchTrace(this.pose.value),
      pan = this.panAt(joint.center);
    const change = pressureChange(before, after);
    this.sound.postal(change > 0 ? 'seal' : change < 0 ? 'break' : 'seat', pan);
    if (after.complete && !before.complete) this.sound.postal('charge', this.panAt(postSender));
    this.route = after;
  }
  update(p: Pose) {
    if (p.phase < this.phase || p.time < this.soundTime) {
      this.reset(p);
      return;
    }
    if (!this.route.complete || p.phase <= 0.001 || this.phase >= 0.95) return;
    const t = p.phase,
      trace = this.route,
      distance = distanceFraction(t) * trace.distance;
    if (t >= 0.06 && this.phase < 0.06) this.sound.postal('launch', this.panAt(postSender));
    if (this.travel < distance) {
      for (let i = 1; i < trace.segments.length; i += 2) {
        const collar = trace.segments[i].end;
        if (collar > distance) break;
        if (collar <= this.travel || collar - this.lastCollar < 1.7) continue;
        if (this.sound.enabled) {
          sampleDispatchDistance(trace, collar, this.pos, this.direction);
          this.pos.toArray(this.at);
          this.sound.postal('collar', this.panAt(this.at), 0.64 + 0.075 * (i % 5));
        }
        this.lastCollar = collar;
        break;
      }
    }
    if (t >= 0.95) {
      this.sound.stopPostTravel();
      this.sound.postal('arrival', this.panAt(postDelivery));
      haptic(22);
    } else if (t >= 0.06 && this.sound.enabled && p.time - this.soundTime >= 0.036) {
      sampleDispatchDistance(trace, distance, this.pos, this.direction);
      this.pos.toArray(this.at);
      const ramp = Math.max(0, Math.min(1, (t - 0.06) / 0.08, (0.95 - t) / 0.08));
      this.sound.postTravel(this.panAt(this.at), (trace.distance / 15) * ramp, distance);
      this.soundTime = p.time;
    }
    this.phase = t;
    this.travel = distance;
  }
}
