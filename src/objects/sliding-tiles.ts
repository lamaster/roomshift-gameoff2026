import { Vector2, type Vector3 } from 'three';
import type { PlacedObject } from './estate';
import type { Control } from './types';

type TileGesture = {
  pointer: number;
  tile: Control;
  empty: number;
  origin: Vector2;
  axis: Vector2;
  travelled: number;
  engaged: boolean;
  fraction: number;
};
type TileActions = {
  project: (point: Vector3) => Vector2;
  pick: (x: number, y: number, pad: number) => Control | null;
  grip: (tile: Control) => void;
  changed: (tile: Control) => void;
  blocked: (tile: Control) => void;
};
export class SlidingTileView {
  private gesture: TileGesture | null = null;
  private lastHover = -Infinity;
  constructor(
    private item: PlacedObject,
    private canvas: HTMLCanvasElement,
    private actions: TileActions
  ) {}
  get dragging() {
    return !!this.gesture;
  }
  private direction(tile: Control, empty: number) {
    const start = this.actions.project(this.item.seatWorld(this.item.value(tile.id)));
    return this.actions.project(this.item.seatWorld(empty)).sub(start);
  }
  private finish(tile: Control, seat: number) {
    if (this.item.place(tile.id, seat)) this.actions.changed(tile);
  }
  activate(tile: Control) {
    if (this.item.solved || this.gesture) return;
    const empty = this.item.slideTarget(tile.id);
    if (empty < 0) {
      this.actions.blocked(tile);
      return;
    }
    this.actions.grip(tile);
    this.item.begin(tile.id);
    this.finish(tile, empty);
  }
  key(key: string, chosen?: Control) {
    const arrow: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1]
    };
    const axis = arrow[key];
    if (!axis) {
      if (chosen && (key === 'Enter' || key === ' ')) {
        this.activate(chosen);
        return true;
      }
      return false;
    }
    const tile = (chosen ? [chosen] : this.item.design.controls).find((c) => {
      const empty = this.item.slideTarget(c.id);
      if (empty < 0) return false;
      const v = this.direction(c, empty).normalize();
      return v.x * axis[0] + v.y * axis[1] > 0.72;
    });
    if (tile) this.activate(tile);
    else if (chosen) this.actions.blocked(chosen);
    return true;
  }
  down(e: PointerEvent) {
    if (this.gesture || !e.isPrimary || e.button !== 0 || this.item.solved) return;
    const tile = this.actions.pick(e.clientX, e.clientY, 0);
    if (!tile) return;
    const empty = this.item.slideTarget(tile.id);
    this.canvas.focus({ preventScroll: true });
    e.preventDefault();
    if (empty < 0) {
      this.actions.blocked(tile);
      return;
    }
    this.actions.grip(tile);
    this.item.begin(tile.id);
    this.gesture = {
      pointer: e.pointerId,
      tile,
      empty,
      origin: new Vector2(e.clientX, e.clientY),
      axis: this.direction(tile, empty),
      travelled: 0,
      engaged: false,
      fraction: 0
    };
    this.canvas.setPointerCapture(e.pointerId);
    this.canvas.style.cursor = 'grabbing';
  }
  move(e: PointerEvent) {
    const g = this.gesture;
    if (!g) {
      const now = performance.now();
      if (e.pointerType === 'mouse' && now - this.lastHover >= 55) {
        this.lastHover = now;
        const tile = this.item.solved ? null : this.actions.pick(e.clientX, e.clientY, 0);
        this.canvas.style.cursor = tile && this.item.slideTarget(tile.id) >= 0 ? 'grab' : 'default';
      }
      return;
    }
    if (g.pointer !== e.pointerId) return;
    const dx = e.clientX - g.origin.x,
      dy = e.clientY - g.origin.y;
    g.travelled = Math.max(g.travelled, Math.hypot(dx, dy));
    const span = Math.max(1, g.axis.length());
    const along = (dx * g.axis.x + dy * g.axis.y) / span;
    const across = Math.abs(dx * g.axis.y - dy * g.axis.x) / span;
    const threshold = Math.min(span * 0.3, e.pointerType === 'touch' ? 18 : 15);
    const directed = along > across * 0.8;
    if (along < threshold * 0.45) g.engaged = false;
    else if (directed && along >= threshold) g.engaged = true;
    g.fraction = directed || g.engaged ? Math.min(1, Math.max(0, along / span)) : 0;
    this.item.slideToward(g.tile.id, g.empty, g.fraction);
  }
  up(e: PointerEvent, abort: boolean) {
    const g = this.gesture;
    if (!g || g.pointer !== e.pointerId) return;
    if (!abort && g.fraction < 0.5) this.move(e);
    const tap = g.travelled <= (e.pointerType === 'touch' ? 9 : 5);
    this.release();
    this.finish(g.tile, !abort && (tap || g.engaged) ? g.empty : this.item.value(g.tile.id));
  }
  private release() {
    const g = this.gesture;
    this.gesture = null;
    if (g && this.canvas.hasPointerCapture(g.pointer)) this.canvas.releasePointerCapture(g.pointer);
    this.canvas.style.cursor = '';
  }
  cancel() {
    const g = this.gesture;
    if (!g) return;
    this.release();
    this.finish(g.tile, this.item.value(g.tile.id));
  }
}
