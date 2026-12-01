import { playDraught } from '../../art/objects/parlour-foley';
import * as T from 'three';
import type { InstrumentHandle, InstrumentMove } from './types';
import type { PlacedObject } from './estate';
import type { Sound } from '../feedback';
import { haptic } from '../feedback';

type Callbacks = {
  project: (p: T.Vector3) => T.Vector2;
  ray: (x: number, y: number) => T.Raycaster;
  change: (id: string) => void;
};
type Stroke = {
  pointer: number;
  handle: InstrumentHandle;
  origin: T.Vector2;
  last: T.Vector2;
  dragged: boolean;
  angle: number;
  steps: number;
  plane?: T.Plane;
  offset?: T.Vector3;
  secondary: boolean;
};
const guide = () => document.getElementById('objectGuide')!;
const angle = (p: T.Vector2, center: T.Vector2) => Math.atan2(p.y - center.y, p.x - center.x);

export class InstrumentView {
  private readonly design;
  private readonly handles: InstrumentHandle[];
  private readonly buttons = new Map<string, HTMLButtonElement>();
  private destinations: HTMLButtonElement[] = [];
  private active?: InstrumentHandle;
  private stroke?: Stroke;
  private selected?: InstrumentHandle;
  private seen = false;
  private cueIndex = -1;
  private beat = 0;
  private hintTime = 0;
  private clock = 0;
  private dirty = true;
  constructor(
    private item: PlacedObject,
    private canvas: HTMLCanvasElement,
    private container: HTMLElement,
    private sound: Sound,
    independent: boolean,
    private ui: Callbacks
  ) {
    this.design = item.design.instrument!;
    this.handles = this.design.handles.filter((h) => !h.practiceOnly || independent);
    for (const h of this.handles) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'object-handle';
      button.dataset.control = h.id;
      button.onfocus = () => {
        this.active = h;
        this.gaze(h.id);
      };
      button.onblur = () => {
        if (this.item.pose.hovered === h.id) this.gaze();
      };
      button.onkeydown = (e) => {
        this.key(e, h);
      };
      button.onclick = (e) => {
        if (e.detail === 0) this.activate(h);
      };
      this.buttons.set(h.id, button);
      container.append(button);
    }
    this.active = this.handles[0];
    this.language();
  }
  private gaze(id?: string) {
    if (this.design.lossHint) this.item.pose.hovered = id;
  }
  leaveHover() {
    if (!this.stroke) this.gaze();
  }
  language() {
    for (const h of this.handles) this.buttons.get(h.id)!.setAttribute('aria-label', h.label);
    this.dirty = true;
  }
  private point(h: InstrumentHandle) {
    return this.ui.project(this.item.world(this.item.handlePoint(h)));
  }
  private options(h: InstrumentHandle) {
    return (h.targets?.(this.item.pose.value) ?? []).map((t) => ({
      value: t.value,
      point: this.ui.project(this.item.world(t.point))
    }));
  }
  private pick(p: T.Vector2, pad: number) {
    const hits = this.ui.ray(p.x, p.y).intersectObjects(
      this.item.solids.filter((o) => o.visible),
      false
    );
    for (const hit of hits.slice(0, 1)) {
      const id = String(hit.object.userData.role).split('/')[2] || '';
      const part = id.split(':')[0];
      const h = this.handles.find(
        (handle) => id === (handle.part ?? handle.id) || part === (handle.part ?? handle.id)
      );
      if (h) return this.buttons.get(h.id)!.hidden ? undefined : h;
    }
    let nearest = pad,
      result: InstrumentHandle | undefined;
    for (const h of this.handles) {
      if (this.buttons.get(h.id)!.hidden) continue;
      const d = this.point(h).distanceTo(p);
      if (d < nearest) {
        nearest = d;
        result = h;
      }
    }
    return result;
  }
  private nearest(h: InstrumentHandle, p: T.Vector2, pad: number) {
    let distance = pad,
      value: number | undefined;
    for (const t of this.options(h)) {
      const d = t.point.distanceTo(p);
      if (d < distance) {
        distance = d;
        value = t.value;
      }
    }
    return value;
  }
  private dragPlane(h: InstrumentHandle) {
    const point = this.item.world(this.item.handlePoint(h));
    const normal = this.item
      .world(h.planeNormal ?? [0, 1, 0])
      .sub(this.item.world([0, 0, 0]))
      .normalize();
    return new T.Plane().setFromNormalAndCoplanarPoint(normal, point);
  }
  private onPlane(p: T.Vector2, plane: T.Plane) {
    return this.ui.ray(p.x, p.y).ray.intersectPlane(plane, new T.Vector3()) ?? undefined;
  }
  private carriedPoint(s: Stroke, p: T.Vector2) {
    if (!s.plane || !s.offset) return;
    return this.onPlane(p, s.plane)?.sub(s.offset);
  }
  private dropTarget(h: InstrumentHandle, p: T.Vector2, pad: number, carried?: T.Vector3) {
    const accepts = h.acceptsDrop;
    if (accepts) {
      const point = carried ?? this.onPlane(p, this.dragPlane(h));
      if (!point) return;
      const local = this.item.local(point).toArray();
      return h.targets?.(this.item.pose.value).find((t) => accepts(local, t.point))?.value;
    }
    return this.nearest(h, carried ? this.ui.project(carried) : p, pad);
  }
  private play(h: InstrumentHandle) {
    const tone = typeof h.tone === 'function' ? h.tone(this.item.pose.value) : h.tone;
    if (tone === undefined || !this.sound.enabled) return false;
    this.sound.note(tone, 0, 0.45, 0.095, 'sine');
    this.sound.note(tone * 2.006, 0, 0.19, 0.039, 'triangle');
    return true;
  }
  feedback(id: string) {
    const h = this.handles.find((h) => h.id === id);
    const duration = this.item.pose.act?.duration ?? 0;
    if (this.sound.enabled) {
      if (this.item.design.id === 'shelflift' && duration) {
        this.sound.puff(Math.min(0.28, duration * 0.23), 0.095, 840);
        for (const beat of [0.28, 0.41, 0.54])
          this.sound.note(428, duration * beat, 0.036, 0.027, 'triangle', 260, 0.22);
        this.sound.note(123, duration * 0.91, 0.13, 0.12, 'triangle', 79);
      } else if (this.item.design.id === 'lantern' && duration) {
        this.sound.note(310, 0, 0.05, 0.065, 'triangle', 144);
        this.sound.puff(duration * 0.72, 0.095, 750);
        for (const beat of [0.19, 0.37, 0.53]) this.sound.note(427, duration * beat, 0.039, 0.03, 'triangle', 248);
        this.sound.note(115, duration * 0.84, 0.105, 0.082, 'triangle', 77);
      } else if (this.item.design.id === 'tableautomaton' && duration) {
        playDraught(this.sound, this.item.pose, id, duration);
      } else if (!(h && this.play(h))) {
        this.sound.puff(0.065, 0.072, 1220);
        this.sound.note(153, 0, 0.11, 0.068, 'triangle', 101);
      }
    }
    haptic(id.startsWith('rival') ? 4 : 9);
    this.hintTime = 0;
    this.dirty = true;
  }
  private perform(move: InstrumentMove) {
    if (
      this.item.solved ||
      this.item.staged ||
      this.item.moving ||
      this.item.response ||
      this.container.inert ||
      this.cueIndex >= 0
    )
      return false;
    if (!this.item.operate(move)) {
      const handle = this.handles.find((h) => h.id === move.id);
      if (handle?.tone !== undefined) {
        const before = this.item.snapshot(),
          after = this.design.apply(before, move);
        if (after && after.every((value, index) => value === before[index])) {
          this.item.pulse(move.id);
          this.feedback(move.id);
          return true;
        }
      }
      if (this.sound.enabled) this.sound.note(90, 0, 0.075, 0.038, 'triangle', 72);
      return false;
    }
    this.feedback(move.id);
    this.ui.change(move.id);
    return true;
  }
  private cue() {
    if (!this.design.cue || this.item.solved) return;
    this.cueIndex = 0;
    this.beat = 0.13;
    this.hintTime = 0;
    this.item.pulse(this.design.cue.id);
  }
  private select(h?: InstrumentHandle) {
    if (this.selected === h) return;
    this.selected = h;
    this.item.pose.selected = h?.id;
    this.dirty = true;
  }
  private activate(h: InstrumentHandle, reverse = false) {
    if (
      this.item.solved ||
      this.item.staged ||
      this.item.moving ||
      this.item.response ||
      this.container.inert ||
      (h.available && !h.available(this.item.pose.value))
    )
      return;
    this.active = h;
    this.sound.init();
    if (h.id === this.design.cue?.id) {
      this.cue();
      return;
    }
    if (this.cueIndex >= 0) return;
    if (h.kind === 'drop' || h.kind === 'trace') {
      if (h.rotate) this.perform({ id: h.id, target: -1 });
      this.select(h);
      return;
    }
    this.perform(h.kind === 'dial' ? { id: h.id, target: reverse ? -1 : 1 } : { id: h.id });
  }
  private place(h: InstrumentHandle, target: number) {
    if (!this.perform({ id: h.id, target })) return false;
    this.select(h.kind === 'trace' || this.design.retain?.(h.id, this.item.pose.value) ? h : undefined);
    return true;
  }
  private followRail(h: InstrumentHandle, movement: T.Vector3) {
    const read = this.item.pose.value;
    while (movement.lengthSq() > 1e-10 && (!h.available || h.available(read))) {
      const origin = new T.Vector3(...h.point(read));
      const offset = new T.Vector3(...this.item.handlePoint(h)).sub(origin);
      // Between junctions only the occupied rail is available, even if the pointer crosses another groove.
      const heading = offset.lengthSq() > 1e-8 ? offset : movement;
      let best = heading.length() * 0.2;
      let edge: { target: number; direction: T.Vector3; length: number } | undefined;
      for (const t of h.targets?.(read) ?? []) {
        const direction = new T.Vector3(...t.point).sub(origin);
        const length = direction.length();
        const alignment = direction.normalize().dot(heading);
        if (alignment > best) {
          best = alignment;
          edge = { target: t.value, direction, length };
        }
      }
      if (!edge) return;
      const { target, direction, length } = edge;
      const along = movement.dot(direction);
      if (Math.abs(along) < 1e-6) return;
      const start = offset.dot(direction);
      const next = start + along;
      // A small detent makes turning a corner possible without hitting its exact pixel.
      const reached = along > 0 && next >= length * 0.94;
      const travel = reached ? length : Math.max(0, next);
      this.item.previewDrag(h.id, direction.multiplyScalar(travel).toArray(), target);
      if (travel > 0 && !reached) return;
      this.item.previewDrag(h.id);
      if (reached && !this.place(h, target)) return;
      movement.multiplyScalar(Math.max(0, 1 - (travel - start) / along));
    }
  }
  down(e: PointerEvent) {
    if (
      !e.isPrimary ||
      this.stroke ||
      this.item.solved ||
      this.item.moving ||
      this.item.response ||
      this.container.inert ||
      (e.button !== 0 && e.button !== 2)
    )
      return false;
    const p = new T.Vector2(e.clientX, e.clientY),
      pad = e.pointerType === 'touch' ? 30 : 18;
    const h = this.pick(p, pad);
    if (this.selected) {
      const handleDistance = h ? this.point(h).distanceTo(p) : Infinity;
      let radius = Math.max(24, pad);
      if (this.selected.kind === 'drop') radius = Math.min(radius, Math.max(5, handleDistance));
      else if (h && (h !== this.selected || handleDistance <= pad * 0.62)) radius = 0;
      const to =
        this.selected.kind === 'drop'
          ? this.dropTarget(this.selected, p, radius)
          : this.nearest(this.selected, p, radius);
      if (to !== undefined) {
        e.preventDefault();
        this.gaze('square' + to);
        this.place(this.selected, to);
        return true;
      }
    }
    this.gaze(h?.id);
    if (!h) {
      this.select();
      return false;
    }
    this.sound.init();
    this.active = h;
    const s: Stroke = {
      pointer: e.pointerId,
      handle: h,
      origin: p,
      last: p.clone(),
      dragged: false,
      angle: 0,
      steps: 0,
      secondary: e.button === 2 || e.shiftKey
    };
    if (h.kind === 'drop' || (h.kind === 'trace' && h.planeNormal)) {
      s.plane = this.dragPlane(h);
      if (!h.railAnchor) s.offset = this.onPlane(p, s.plane)?.sub(this.item.world(h.point(this.item.pose.value)));
    }
    if (h.kind === 'trace' || h.kind === 'drop') this.select(h);
    e.preventDefault();
    this.stroke = s;
    this.canvas.setPointerCapture(e.pointerId);
    this.canvas.focus({ preventScroll: true });
    return true;
  }
  move(e: PointerEvent) {
    const p = new T.Vector2(e.clientX, e.clientY),
      s = this.stroke;
    if (!s) {
      if (e.pointerType === 'mouse') {
        const h = this.pick(p, 17);
        const to =
          this.design.lossHint && this.selected
            ? this.dropTarget(this.selected, p, Math.min(23, h ? this.point(h).distanceTo(p) : 23))
            : undefined;
        this.gaze(to !== undefined ? 'square' + to : h?.id);
        this.canvas.style.cursor = h ? 'grab' : to !== undefined ? 'pointer' : '';
      }
      return;
    }
    if (s.pointer !== e.pointerId) return;
    const previous = s.dragged ? s.last : s.origin;
    if (p.distanceTo(s.origin) > 5) s.dragged = true;
    const h = s.handle;
    if (s.dragged && h.railAnchor && s.plane) {
      const from = this.onPlane(previous, s.plane);
      const to = this.onPlane(p, s.plane);
      if (from && to) this.followRail(h, this.item.local(to).sub(this.item.local(from)));
    } else if (s.dragged && h.kind === 'trace') {
      const carried = this.carriedPoint(s, p),
        previous = this.carriedPoint(s, s.last);
      const start = previous ? this.ui.project(previous) : s.last,
        end = carried ? this.ui.project(carried) : p;
      const steps = Math.max(1, Math.ceil(start.distanceTo(end) / 7));
      for (let k = 1; k <= steps; k++) {
        const probe = start.clone().lerp(end, k / steps),
          at = this.point(h);
        const adjacent = this.options(h).find((t) => t.point.distanceTo(probe) < at.distanceTo(t.point) * 0.45);
        if (adjacent) this.place(h, adjacent.value);
      }
      if (carried && (!h.available || h.available(this.item.pose.value))) {
        const at = h.point(this.item.pose.value);
        const delta = this.item.local(carried).sub(new T.Vector3(...at));
        this.item.previewDrag(h.id, delta.toArray());
      }
    } else if (s.dragged && h.kind === 'drop') {
      const carried = this.carriedPoint(s, p);
      if (carried) {
        if (this.design.lossHint) {
          const to = this.dropTarget(h, p, 26, carried);
          this.gaze(to !== undefined ? 'square' + to : h.id);
        }
        const at = h.point(this.item.pose.value);
        const delta = this.item.local(carried).sub(new T.Vector3(...at));
        this.select(h);
        this.item.previewDrag(h.id, delta.toArray());
      }
    } else if (h.kind === 'dial' && h.dial) {
      const c = this.ui.project(this.item.world(h.dial.pivot));
      const delta = angle(p, c) - angle(s.last, c);
      s.angle += Math.atan2(Math.sin(delta), Math.cos(delta));
      const ticks = Math.round((s.angle * h.dial.detents) / (2 * Math.PI));
      for (let i = s.steps; i !== ticks; i += Math.sign(ticks - s.steps))
        this.perform({ id: h.id, target: Math.sign(ticks - s.steps) });
      s.steps = ticks;
    }
    s.last.copy(p);
  }
  up(e: PointerEvent, abort = false) {
    const s = this.stroke;
    if (!s || s.pointer !== e.pointerId) return;
    const h = s.handle;
    if (!abort && !h.railAnchor) this.move(e);
    const railTarget = this.item.pose.drag?.railTarget;
    let landing: number | undefined;
    if (!abort && h.railAnchor && railTarget !== undefined) {
      const at = new T.Vector3(...this.item.handlePoint(h));
      const target = h.targets?.(this.item.pose.value).find((t) => t.value === railTarget);
      const origin = new T.Vector3(...h.point(this.item.pose.value));
      if (target && at.distanceToSquared(new T.Vector3(...target.point)) <= at.distanceToSquared(origin))
        landing = target.value;
    }
    this.item.previewDrag(h.id);
    this.stroke = undefined;
    if (this.canvas.hasPointerCapture(e.pointerId)) this.canvas.releasePointerCapture(e.pointerId);
    if (abort) {
      this.select();
      return;
    }
    if (landing !== undefined) this.place(h, landing);
    else if (s.dragged && h.kind === 'drop') {
      const p = new T.Vector2(e.clientX, e.clientY);
      const destination = this.dropTarget(h, p, e.pointerType === 'touch' ? 39 : 31, this.carriedPoint(s, p));
      if (destination !== undefined) this.place(h, destination);
    } else if (!s.dragged) this.activate(h, s.secondary);
  }
  key(e: KeyboardEvent, chosen?: InstrumentHandle) {
    const h = chosen ?? this.active;
    if (!h || this.buttons.get(h.id)!.hidden || this.item.staged || this.item.solved || this.container.inert)
      return false;
    if (!chosen && e.target !== this.canvas) return false;
    const arrows: Record<string, number[]> = {
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1]
    };
    const dir = arrows[e.key],
      confirm = e.key === 'Enter' || e.key === ' ';
    if (!dir && !confirm && !(e.code === 'KeyR' && h.rotate)) return false;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat && confirm) return true;
    this.sound.init();
    if (h.kind === 'dial' && dir) this.perform({ id: h.id, target: dir[0] + dir[1] > 0 ? 1 : -1 });
    else if (h.rotate && e.code === 'KeyR') {
      this.perform({ id: h.id, target: -1 });
      this.select(h);
    } else if (dir && h.targets) {
      const at = this.ui.project(this.item.world(h.point(this.item.pose.value)));
      let best = Infinity,
        to: number | undefined;
      for (const t of this.options(h)) {
        const d = t.point.clone().sub(at),
          along = d.x * dir[0] + d.y * dir[1],
          across = Math.abs(d.x * dir[1] - d.y * dir[0]);
        if (along > 2 && across < along * 1.1 && along + across * 3 < best) {
          best = along + across * 3;
          to = t.value;
        }
      }
      if (to !== undefined) this.place(h, to);
    } else if (confirm) this.activate(h, e.shiftKey);
    return true;
  }
  cancel() {
    if (this.stroke) {
      const s = this.stroke;
      this.item.previewDrag(s.handle.id);
      if (this.canvas.hasPointerCapture(s.pointer)) this.canvas.releasePointerCapture(s.pointer);
    }
    this.stroke = undefined;
    this.gaze();
    this.select();
    this.cueIndex = -1;
    this.hintTime = 0;
    this.canvas.style.cursor = '';
  }
  prepare() {
    this.gaze();
    this.seen = false;
    this.cueIndex = -1;
    this.select();
    this.dirty = true;
  }
  hint() {
    this.hintTime = 6;
    this.select();
    const n = this.design.next(this.item.snapshot());
    this.active = this.handles.find((h) => h.id === n?.id);
  }
  private mark(el: HTMLElement, p: T.Vector2) {
    el.style.left = p.x + 'px';
    el.style.top = p.y + 'px';
  }
  private drawOptions() {
    this.destinations.forEach((el) => el.remove());
    this.destinations = [];
    this.dirty = false;
    const h = this.selected;
    if (!h || this.item.solved) return;
    for (const t of this.options(h)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'instrument-destination';
      button.classList.toggle('physical-socket', h.kind === 'drop');
      button.dataset.target = String(t.value);
      button.setAttribute(
        'aria-label',
        h.targetLabel ? h.targetLabel(t.value) : 'Place here' + ' ' + (t.value + 1)
      );
      button.onfocus = () => this.gaze('square' + t.value);
      button.onblur = () => {
        if (this.item.pose.hovered === 'square' + t.value) this.gaze();
      };
      button.onclick = (e) => {
        if (e.detail === 0) this.place(h, t.value);
      };
      this.mark(button, t.point);
      this.container.append(button);
      this.destinations.push(button);
    }
  }
  update(dt: number) {
    this.clock += dt;
    this.hintTime = Math.max(0, this.hintTime - dt);
    if (!this.seen) {
      this.seen = true;
      if (!this.item.solved) this.cue();
    }
    if (this.cueIndex >= 0 && this.design.cue) {
      this.beat -= dt;
      if (this.beat <= 0) {
        const cue = this.design.cue,
          h = this.handles.find((h) => h.id === cue.pattern[this.cueIndex]);
        if (h) {
          this.item.pulse(h.id);
          this.play(h);
          this.cueIndex++;
          this.beat = cue.gap ?? 0.46;
        } else this.cueIndex = -1;
      }
    }
    for (const h of this.handles) {
      const button = this.buttons.get(h.id)!;
      if (this.dirty && h.available) button.hidden = !h.available(this.item.pose.value);
      if (button.hidden) {
        button.tabIndex = -1;
        continue;
      }
      if (this.dirty && h.labelAt) button.setAttribute('aria-label', h.labelAt(this.item.pose.value));
      this.mark(button, this.point(h));
      button.setAttribute('aria-disabled', String(this.item.solved));
      button.tabIndex = this.item.solved ? -1 : 0;
    }
    if (this.dirty) this.drawOptions();
    else if (this.selected && this.item.design.installation && this.destinations.length) {
      const targets = this.options(this.selected);
      targets.forEach((target, i) => {
        if (this.destinations[i]) this.mark(this.destinations[i], target.point);
      });
    }
    if (!this.hintTime || this.item.solved) {
      guide().setAttribute('hidden', '');
      return;
    }
    const move = this.design.next(this.item.snapshot()),
      h = this.handles.find((a) => a.id === move?.id);
    if (!h || !move) {
      guide().setAttribute('hidden', '');
      return;
    }
    const a = this.point(h),
      pulse = Math.sin(this.clock * 4) * 0.5 + 0.5;
    const target = this.options(h).find((t) => t.value === move.target);
    let finger = a.clone(),
      path = '';
    if (target) {
      const b = target.point;
      if (a.distanceTo(b) > 3) path = 'M ' + a.x + ' ' + a.y + ' L ' + b.x + ' ' + b.y;
      finger.lerp(b, pulse);
    } else if (h.dial) {
      const center = this.ui.project(this.item.world(h.dial.pivot)),
        radius = a.distanceTo(center);
      const direction = (move.target ?? 1) > 0 ? 1 : -1;
      const sweep = (direction * 2 * Math.PI) / h.dial.detents,
        start = angle(a, center);
      const at = (t: number) =>
        new T.Vector2(
          center.x + radius * Math.cos(start + t * sweep),
          center.y + radius * Math.sin(start + t * sweep)
        );
      const b = at(1);
      finger = at(pulse);
      path =
        'M ' +
        a.x +
        ' ' +
        a.y +
        ' A ' +
        radius +
        ' ' +
        radius +
        ' 0 0 ' +
        (direction > 0 ? 1 : 0) +
        ' ' +
        b.x +
        ' ' +
        b.y;
    }
    guide().removeAttribute('hidden');
    guide().setAttribute('viewBox', '0 0 ' + this.canvas.clientWidth + ' ' + this.canvas.clientHeight);
    document.getElementById('objectGuideLine')!.setAttribute('d', path);
    document
      .getElementById('objectGuideTouch')!
      .setAttribute('transform', 'translate(' + finger.x + ' ' + finger.y + ') scale(' + (1 + 0.22 * pulse) + ')');
  }
}
