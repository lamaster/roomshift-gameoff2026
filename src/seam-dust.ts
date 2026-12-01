import * as T from 'three';
import { vec, type Cell } from './geometry';
import { grids, type RoomGrid } from './grid';
import { axes } from './feedback';
import type { Turn } from './puzzle';
import type { DustField } from './dust';

interface RimPoint {
  axis: number;
  point: T.Vector3;
  normal: T.Vector3;
}
export class SeamDust {
  private rims: RimPoint[][];
  private chosen = [vec(), vec(), vec()];
  private focus = [vec(), vec(), vec()];
  private valid = false;
  private axis = 0;
  private emission = 0;
  private point = vec();
  private velocity = vec();
  private transformed = vec();
  private normal = vec();
  private offset = vec();
  constructor(
    private cells: Cell[],
    grid: RoomGrid = grids[3]
  ) {
    this.rims = cells.map((c) => {
      const result: RimPoint[] = [],
        taken = new Set<string>();
      const a = vec(),
        b = vec(),
        n = vec();
      for (const object of c.group.children) {
        if (!(object instanceof T.Mesh) || !['body', 'leaf'].includes(object.userData.role)) continue;
        const indices = object.geometry.index?.array,
          p = object.geometry.getAttribute('position'),
          normal = object.geometry.getAttribute('normal');
        const corner = (i: number) => indices?.[i] ?? i;
        for (let i = 0; i < (indices?.length ?? p.count); i += 3)
          for (let axis = 0; axis < 3; axis++) {
            for (let j = 0; j < 3; j++) {
              const ia = corner(i + j),
                ib = corner(i + ((j + 1) % 3)),
                ic = corner(i + ((j + 2) % 3)),
                cut = p.getComponent(ia, axis);
              if (
                !grid.onCut(cut, 0.00014) ||
                Math.abs(p.getComponent(ib, axis) - cut) > 0.00014 ||
                Math.abs(p.getComponent(ic, axis) - cut) < 0.00022
              )
                continue;
              a.fromBufferAttribute(p, ia);
              b.fromBufferAttribute(p, ib);
              const length = a.distanceTo(b);
              if (length < 0.025) continue;
              n.fromBufferAttribute(normal, ia).add(this.normal.fromBufferAttribute(normal, ib)).normalize();
              const steps = Math.min(12, Math.max(1, Math.ceil(length / 0.22)));
              for (let h = 0; h < steps; h++) {
                const point = vec().lerpVectors(a, b, (h + 0.5) / steps);
                if (Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) > grid.halfExtent + 0.02)
                  continue;
                const key =
                  axis +
                  '/' +
                  Math.round(point.x * 6) +
                  '/' +
                  Math.round(point.y * 6) +
                  '/' +
                  Math.round(point.z * 6);
                if (!taken.has(key)) {
                  taken.add(key);
                  result.push({ axis, point, normal: n.clone() });
                }
              }
            }
          }
      }
      return result;
    });
  }
  prepare(turn: Turn, gap: number, focus: T.Vector3, eye: T.Vector3) {
    this.valid = false;
    this.axis = turn.a;
    this.emission = 0;
    const scores = [Infinity, Infinity, Infinity],
      u = (turn.a + 1) % 3,
      v = (turn.a + 2) % 3;
    for (let j = 0; j < 3; j++) {
      this.focus[j].copy(focus);
      if (j) {
        this.focus[j].setComponent(u, this.focus[j].getComponent(u) + (j === 1 ? 1.1 : -1.32));
        this.focus[j].setComponent(v, this.focus[j].getComponent(v) + (j === 1 ? -0.58 : 1.05));
      }
    }
    for (const c of this.cells) {
      if (c.coord.getComponent(turn.a) !== turn.l) continue;
      this.offset.copy(c.home).multiplyScalar(gap);
      const localAxis = this.normal.copy(axes[turn.a]).applyQuaternion(c.q.clone().invert());
      const axis = Math.abs(localAxis.x) > 0.9 ? 0 : Math.abs(localAxis.y) > 0.9 ? 1 : 2;
      for (const rim of this.rims[c.id]) {
        if (rim.axis !== axis) continue;
        this.normal.copy(rim.normal).applyQuaternion(c.q);
        this.transformed.copy(rim.point).add(this.offset).applyQuaternion(c.q);
        const away = this.normal.dot(this.velocity.subVectors(this.transformed, eye).normalize());
        const penalty = Math.max(0, away) * 1.4;
        for (let j = 0; j < 3; j++) {
          const score = this.focus[j].distanceToSquared(this.transformed) + penalty;
          if (score < scores[j]) {
            scores[j] = score;
            this.chosen[j].copy(this.transformed).addScaledVector(this.normal, 0.026);
            this.valid = true;
          }
        }
      }
    }
  }
  emit(field: DustField, angle: number, omega: number, amount: number, settle = false) {
    if (!this.valid) return;
    const sites = settle ? 3 : Math.abs(omega) > 1.4 ? 2 : 1;
    for (let i = 0; i < sites; i++) {
      const chosen = settle ? i : (this.emission++ % 5) % 3;
      this.point.copy(this.chosen[chosen]).applyAxisAngle(axes[this.axis], angle);
      this.velocity
        .crossVectors(axes[this.axis], this.point)
        .multiplyScalar(Math.max(-3.4, Math.min(3.4, omega)) * 0.75);
      field.emit(this.point, this.velocity, amount);
    }
  }
}
