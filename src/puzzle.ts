import * as T from 'three';
import type { Cell } from './geometry';
import { axes } from './feedback';
import { grids, type RoomGrid } from './grid';
export interface Turn {
  a: number;
  l: number;
  s: number;
}
export const sameTurn = (a: Turn, b: Turn) => a.a === b.a && a.l === b.l && a.s === b.s;
export const inverse = (m: Turn): Turn => ({ a: m.a, l: m.l, s: -m.s });
export const legal = (m: any, grid: RoomGrid) =>
  m && Number.isInteger(m.a) && m.a >= 0 && m.a < 3 && grid.hasLayer(m.l) && (m.s === 1 || m.s === -1);
export class Puzzle {
  cells: Cell[];
  gap = 0;
  trail: Turn[] = [];
  undo: Turn[] = [];
  moves = 0;
  action: Turn | null = null;
  selected: Cell[] = [];
  angle = 0;
  constructor(
    cells: Cell[],
    readonly grid: RoomGrid = grids[3]
  ) {
    this.cells = cells;
  }
  reset() {
    this.cancel();
    this.trail = [];
    this.undo = [];
    this.moves = 0;
    this.gap = 0;
    for (const c of this.cells) {
      c.q.identity();
      c.coord.copy(c.home);
    }
    this.pose();
  }
  start(m: Turn) {
    this.action = m;
    this.angle = 0;
    this.selected = this.cells.filter((c) => c.coord.getComponent(m.a) === m.l);
  }
  pose() {
    for (const c of this.cells) {
      c.group.quaternion.copy(c.q);
      c.group.position.copy(c.home).applyQuaternion(c.q).multiplyScalar(this.gap);
    }
  }
  showAssembled() {
    for (const cell of this.cells) {
      cell.group.position.set(0, 0, 0);
      cell.group.quaternion.identity();
    }
  }
  show(angle: number) {
    if (!this.action) return;
    this.angle = angle;
    const q = new T.Quaternion().setFromAxisAngle(axes[this.action.a], angle);
    for (const c of this.selected) {
      c.group.quaternion.copy(c.q).premultiply(q);
      c.group.position.copy(c.home).applyQuaternion(c.group.quaternion).multiplyScalar(this.gap);
    }
  }
  cancel() {
    this.action = null;
    this.angle = 0;
    this.selected = [];
    this.pose();
  }
  commit(m: Turn, source: 'shuffle' | 'player' | 'undo' | 'load') {
    if (!this.action) this.start(m);
    const rot = new T.Quaternion().setFromAxisAngle(axes[m.a], (m.s * Math.PI) / 2),
      matrix = new T.Matrix4();
    for (const c of this.selected) {
      c.q.premultiply(rot);
      matrix.makeRotationFromQuaternion(c.q);
      for (let i = 0; i < 16; i++) matrix.elements[i] = Math.round(matrix.elements[i]);
      c.q.setFromRotationMatrix(matrix).normalize();
      c.coord.copy(c.home).applyQuaternion(c.q).addScalar(this.grid.radius).round().subScalar(this.grid.radius);
    }
    if (source === 'player') {
      this.moves++;
      this.undo.push({ ...m });
    }
    if (source === 'undo') {
      this.moves++;
      this.undo.pop();
    }
    const last = this.trail.at(-1),
      prev = this.trail.at(-2);
    if (last && last.a === m.a && last.l === m.l && last.s === -m.s) this.trail.pop();
    else if (
      last &&
      prev &&
      last.a === m.a &&
      last.l === m.l &&
      last.s === m.s &&
      prev.a === m.a &&
      prev.l === m.l &&
      prev.s === m.s
    ) {
      this.trail.pop();
      this.trail.pop();
      this.trail.push(inverse(m));
    } else this.trail.push({ ...m });
    this.cancel();
  }
  solved() {
    const active = this.cells.filter((c) =>
      c.group.children.some((item) => item.userData.role === 'body' || item.userData.role === 'leaf')
    );
    const q = active[0].q;
    return active.every((c) => Math.abs(q.dot(c.q)) > 0.999999);
  }
  signature() {
    return this.cells
      .map((c) => {
        const m = new T.Matrix4().makeRotationFromQuaternion(c.q).elements;
        return [0, 1, 2, 4, 5, 6, 8, 9, 10].map((i) => Math.round(m[i])).join('');
      })
      .join('/');
  }
}
