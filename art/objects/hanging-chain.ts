import { Matrix4, Quaternion, Vector3 } from 'three';
import type { XYZ } from '../../src/objects/types';

const step = 1 / 120,
  drag = Math.exp(-2.3 * step),
  skin = 0.034;
const identity = new Matrix4(),
  unit = new Vector3(1, 1, 1);

export interface ChainCabinet {
  hinge: XYZ;
  left: number;
  right: number;
  bottom: number;
  top: number;
  faceDepth: number;
  bodyHalfWidth: number;
  bodyDepth: number;
}

export class HangingChain {
  readonly positions: Float64Array;
  readonly pitch: number;
  private readonly previous: Float64Array;
  private readonly weights: Float64Array;
  private readonly normals: Float64Array;
  private readonly diagonal: Float64Array;
  private readonly lower: Float64Array;
  private readonly impulse: Float64Array;
  private readonly lastEnd = new Vector3();
  private readonly target = new Vector3();
  private readonly mount = new Matrix4();
  private readonly sample = new Matrix4();
  private readonly relative = new Matrix4();
  private readonly translation = new Vector3();
  private readonly rotation = new Quaternion();
  private readonly nextTranslation = new Vector3();
  private readonly nextRotation = new Quaternion();
  private readonly sampleTranslation = new Vector3();
  private readonly sampleRotation = new Quaternion();
  private readonly gravity = new Vector3();
  private readonly point = new Vector3();
  private accumulated = 0;
  private lastAngle = 0;
  private quiet = 0;
  private asleep = false;
  private wasFree = false;

  constructor(
    private count: number,
    private anchor: XYZ,
    length: number,
    private cabinet?: ChainCabinet
  ) {
    this.pitch = length / count;
    this.positions = new Float64Array((count + 1) * 3);
    this.previous = new Float64Array(this.positions.length);
    this.normals = new Float64Array((count + 1) * 3);
    this.weights = new Float64Array(count + 1).fill(1);
    this.weights[0] = 0;
    this.diagonal = new Float64Array(count);
    this.lower = new Float64Array(count);
    this.impulse = new Float64Array(count);
  }

  reset(end: Vector3, frame: Matrix4 | undefined, angle: number) {
    const [x, y, z] = this.anchor,
      dx = end.x - x,
      dy = end.y - y,
      dz = end.z - z;
    const span = Math.max(0.00001, Math.hypot(dx, dz)),
      length = Math.max(this.pitch * this.count, Math.hypot(span, dy) + 0.00001);
    const stretch = Math.sqrt(length * length - dy * dy) / span;
    let lo = 0.00001,
      hi = 17;
    for (let i = 0; i < 28; i++) {
      const mid = (lo + hi) * 0.5;
      if (Math.sinh(mid) / mid < stretch) lo = mid;
      else hi = mid;
    }
    const u = (lo + hi) * 0.5,
      radius = span / (2 * u),
      slope = Math.atanh(dy / length) - u;
    const startArc = Math.sinh(slope),
      startHeight = Math.cosh(slope);
    for (let i = 0; i <= this.count; i++) {
      const current = Math.asinh((i * length) / (this.count * radius) + startArc);
      const fraction = (radius * (current - slope)) / span;
      this.positions.set(
        [x + dx * fraction, y + radius * (Math.cosh(current) - startHeight), z + dz * fraction],
        i * 3
      );
    }
    this.lastEnd.copy(end);
    this.weights[this.count] = 0;
    this.pin(end);
    for (let i = 0; i < 10; i++) {
      this.contacts(angle);
      this.projectLength();
    }
    this.previous.set(this.positions);
    this.mount.copy(frame ?? identity);
    this.accumulated = 0;
    this.lastAngle = angle;
    this.quiet = 0;
    this.asleep = false;
    this.wasFree = false;
  }

  advance(dt: number, end: Vector3, frame: Matrix4 | undefined, angle: number, free: boolean) {
    const next = frame ?? identity;
    this.accumulated += Math.min(dt, 0.135);
    const ticks = Math.min(17, Math.floor((this.accumulated + 1e-9) / step));
    if (!ticks) return false;
    this.accumulated = Math.max(0, this.accumulated - ticks * step);
    let movingMount = !this.mount.equals(next);
    const movingEnd = !free && this.lastEnd.distanceToSquared(end) > 1e-12;
    const changing =
      free !== this.wasFree || movingMount || movingEnd || Math.abs(angle - this.lastAngle) > 0.000001;
    if (this.asleep && !changing) return false;
    if (changing) {
      this.quiet = 0;
      this.asleep = false;
    }
    if (this.wasFree && !free) this.lastEnd.fromArray(this.positions, this.count * 3);
    this.weights[this.count] = free ? 0.28 : 0;
    if (movingMount) {
      this.mount.decompose(this.translation, this.rotation, this.point);
      next.decompose(this.nextTranslation, this.nextRotation, this.point);
      const maxTranslation = Math.min(3.1, 0.14 + 0.34 * ticks),
        maxAngle = Math.min(1.31, 0.08 + 0.26 * ticks);
      if (
        this.translation.distanceToSquared(this.nextTranslation) > maxTranslation * maxTranslation ||
        Math.abs(this.rotation.dot(this.nextRotation)) < Math.cos(maxAngle * 0.5)
      ) {
        this.mount.copy(next);
        this.previous.set(this.positions);
        movingMount = false;
      }
    }
    for (let tick = 1; tick <= ticks; tick++) {
      const f = tick / ticks;
      if (movingMount) {
        this.sampleTranslation.lerpVectors(this.translation, this.nextTranslation, f);
        this.sampleRotation.slerpQuaternions(this.rotation, this.nextRotation, f);
        this.sample.compose(this.sampleTranslation, this.sampleRotation, unit);
        this.relative.copy(this.sample).invert().multiply(this.mount);
        this.moveFrame(this.relative);
        this.mount.copy(this.sample);
      }
      const e = this.mount.elements;
      this.gravity.set(-9.81 * e[1], -9.81 * e[5], -9.81 * e[9]).multiplyScalar(step * step);
      this.target.lerpVectors(this.lastEnd, end, f);
      this.integrate();
      this.pin(this.target);
      const panelAngle = this.lastAngle + (angle - this.lastAngle) * f;
      for (let i = 0; i < 9; i++) {
        this.contacts(panelAngle);
        this.projectLength();
      }
      this.contacts(panelAngle);
      let maxSpeedSquared = 0;
      for (let k = 3; k < this.positions.length; k += 3) {
        const a = this.positions,
          b = this.previous,
          dx = a[k] - b[k],
          dy = a[k + 1] - b[k + 1],
          dz = a[k + 2] - b[k + 2];
        maxSpeedSquared = Math.max(maxSpeedSquared, dx * dx + dy * dy + dz * dz);
      }
      if (!changing && maxSpeedSquared < 1.1e-8) this.quiet += step;
      else this.quiet = 0;
    }
    this.lastEnd.copy(end);
    this.mount.copy(next);
    this.lastAngle = angle;
    this.wasFree = free;
    if (this.quiet > 0.35) this.asleep = true;
    return true;
  }

  private moveFrame(frame: Matrix4) {
    const a = this.positions,
      b = this.previous;
    for (let k = 3; k < a.length; k += 3) {
      this.point.fromArray(a, k).applyMatrix4(frame).toArray(a, k);
      this.point.fromArray(b, k).applyMatrix4(frame).toArray(b, k);
    }
  }

  private integrate() {
    const a = this.positions,
      b = this.previous,
      g = this.gravity;
    for (let k = 3; k < a.length; k += 3) {
      if (!this.weights[k / 3]) continue;
      const x = a[k],
        y = a[k + 1],
        z = a[k + 2];
      a[k] += (x - b[k]) * drag + g.x;
      a[k + 1] += (y - b[k + 1]) * drag + g.y;
      a[k + 2] += (z - b[k + 2]) * drag + g.z;
      b[k] = x;
      b[k + 1] = y;
      b[k + 2] = z;
    }
  }

  private pin(end: Vector3) {
    this.positions.set(this.anchor, 0);
    if (this.weights[this.count] === 0) {
      const offset = this.count * 3;
      this.previous[offset] = this.positions[offset];
      this.previous[offset + 1] = this.positions[offset + 1];
      this.previous[offset + 2] = this.positions[offset + 2];
      end.toArray(this.positions, offset);
    }
  }

  private projectLength() {
    const n = this.normals,
      d = this.diagonal,
      l = this.lower,
      j = this.impulse,
      w = this.weights,
      a = this.positions;
    for (let i = 0; i < this.count; i++) {
      const k = i * 3,
        dx = a[k + 3] - a[k],
        dy = a[k + 4] - a[k + 1],
        dz = a[k + 5] - a[k + 2];
      const length = Math.max(0.000001, Math.sqrt(dx * dx + dy * dy + dz * dz));
      n[k] = dx / length;
      n[k + 1] = dy / length;
      n[k + 2] = dz / length;
      d[i] = w[i] + w[i + 1] + 0.00002;
      j[i] = this.pitch - length;
      if (i) {
        l[i] = -w[i] * (n[k] * n[k - 3] + n[k + 1] * n[k - 2] + n[k + 2] * n[k - 1]);
        const ratio = l[i] / d[i - 1];
        d[i] -= ratio * l[i];
        j[i] -= ratio * j[i - 1];
      }
    }
    for (let i = this.count - 1; i >= 0; i--) {
      if (i + 1 < this.count) j[i] -= l[i + 1] * j[i + 1];
      j[i] /= d[i];
    }
    for (let i = 1; i <= this.count; i++) {
      if (!w[i]) continue;
      const k = i * 3,
        current = i < this.count ? j[i] : 0,
        prior = j[i - 1];
      const x = w[i] * (n[k - 3] * prior - n[k] * current),
        y = w[i] * (n[k - 2] * prior - n[k + 1] * current);
      const z = w[i] * (n[k - 1] * prior - n[k + 2] * current);
      const magnitude = x * x + y * y + z * z,
        limit = 0.052;
      const scale = magnitude > limit * limit ? limit / Math.sqrt(magnitude) : 1;
      a[k] += x * scale;
      a[k + 1] += y * scale;
      a[k + 2] += z * scale;
    }
  }

  private box(
    k: number,
    x: number,
    y: number,
    z: number,
    left: number,
    right: number,
    low: number,
    high: number,
    back: number,
    front: number,
    cos: number,
    sin: number
  ) {
    if (x <= left || x >= right || y <= low || y >= high || z <= back || z >= front) return;
    const dx = x - left,
      dy = y - low,
      dz = z - back,
      rx = right - x,
      ry = high - y,
      rz = front - z;
    const depth = Math.min(dx, dy, dz, rx, ry, rz);
    const normalX = depth === dx ? -1 : depth === rx ? 1 : 0;
    const normalY = depth === dy ? -1 : depth === ry ? 1 : 0;
    const normalZ = depth === dz ? -1 : depth === rz ? 1 : 0;
    this.positions[k] += depth * (cos * normalX + sin * normalZ);
    this.positions[k + 1] += depth * normalY;
    this.positions[k + 2] += depth * (cos * normalZ - sin * normalX);
  }

  private contacts(angle: number) {
    const a = this.positions,
      c = this.cabinet;
    const cos = Math.cos(angle),
      sin = Math.sin(angle);
    for (let i = 1; i <= this.count; i++) {
      if (!this.weights[i]) continue;
      const k = i * 3,
        padding = i === this.count ? 0.09 : skin;
      a[k + 1] = Math.max(padding, a[k + 1]);
      if (!c) continue;
      this.box(
        k,
        a[k],
        a[k + 1],
        a[k + 2],
        -c.bodyHalfWidth - padding,
        c.bodyHalfWidth + padding,
        0.16 - padding,
        c.top + 0.06 + padding,
        -0.55 - padding,
        c.bodyDepth + padding,
        1,
        0
      );
      const dx = a[k] - c.hinge[0],
        dz = a[k + 2] - c.hinge[2];
      const x = c.hinge[0] + dx * cos - dz * sin,
        z = c.hinge[2] + dx * sin + dz * cos;
      this.box(
        k,
        x,
        a[k + 1],
        z,
        c.left - padding,
        c.right + padding,
        c.bottom - padding,
        c.top + padding,
        -0.035 - padding,
        c.faceDepth + padding,
        cos,
        sin
      );
    }
    const spacing = 0.056;
    for (let i = 0; i <= this.count - 3; i++)
      for (let j = i + 3; j <= this.count; j++) {
        const k = i * 3,
          s = j * 3,
          dx = a[s] - a[k],
          dy = a[s + 1] - a[k + 1],
          dz = a[s + 2] - a[k + 2];
        const distance2 = dx * dx + dy * dy + dz * dz;
        if (distance2 >= spacing * spacing) continue;
        const w1 = this.weights[i],
          w2 = this.weights[j];
        if (w1 + w2 === 0) continue;
        const distance = Math.sqrt(Math.max(1e-12, distance2)),
          push = (spacing - distance) / (distance * (w1 + w2));
        a[k] -= dx * push * w1;
        a[k + 1] -= dy * push * w1;
        a[k + 2] -= dz * push * w1;
        a[s] += dx * push * w2;
        a[s + 1] += dy * push * w2;
        a[s + 2] += dz * push * w2;
      }
  }
}
