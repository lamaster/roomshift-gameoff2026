import { Vector2 } from 'three';

const sampleWindow = 90; // milliseconds
const damping = 9; // per second

export class LookInertia {
  private samples: { time: number; yaw: number; pitch: number }[] = [];
  private velocity = new Vector2();
  private step = new Vector2();

  stop() {
    this.samples.length = 0;
    this.velocity.set(0, 0);
  }
  begin(time: number) {
    this.stop();
    this.samples.push({ time, yaw: 0, pitch: 0 });
  }
  move(time: number, yaw: number, pitch: number) {
    const last = this.samples.at(-1);
    if (!last || (!yaw && !pitch)) return;
    if (time - last.time > sampleWindow) this.begin(time - sampleWindow);
    const previous = this.samples.at(-1)!;
    if (time <= previous.time && this.samples.length > 1) {
      // Two fingers can report their share of a pan at the same timestamp.
      previous.yaw += yaw;
      previous.pitch += pitch;
    } else {
      this.samples.push({ time, yaw: previous.yaw + yaw, pitch: previous.pitch + pitch });
      while (this.samples.length > 2 && this.samples[1].time <= time - sampleWindow) this.samples.shift();
    }
  }
  release(time: number) {
    const first = this.samples[0],
      last = this.samples.at(-1);
    if (!last) return;
    const idle = Math.max(0, time - last.time);
    const scale = (1000 * Math.max(0, 1 - idle / sampleWindow)) / Math.max(16, last.time - first.time);
    this.velocity
      .set(last.yaw - first.yaw, last.pitch - first.pitch)
      .multiplyScalar(scale)
      .clampLength(0, 4.2);
    this.samples.length = 0;
  }
  advance(dt: number) {
    if (this.velocity.lengthSq() < 0.0004) return;
    const decay = Math.exp(-damping * dt);
    this.step.copy(this.velocity).multiplyScalar((1 - decay) / damping);
    this.velocity.multiplyScalar(decay);
    return this.step;
  }
}
