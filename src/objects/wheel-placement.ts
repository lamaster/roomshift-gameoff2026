import { Vector2, Vector3, type Raycaster } from 'three';
import type { PlacedObject } from './estate';
import type { Control, Words } from './types';

type Actions = {
  pick: (x: number, y: number, pad: number) => Control | null;
  ray: (x: number, y: number) => Raycaster;
  screen: (point: Vector3) => Vector2;
  visible: (point: Vector3) => boolean;
  exposed: (point: Vector3, x: number, y: number) => boolean;
  aim: (point: Vector3) => void;
  hold: () => void;
  selected: (c: Control | null) => void;
  changed: (c: Control) => void;
  blocked: (c: Control) => void;
  text: (words: Words) => string;
};
type Hand = {
  pointer: number;
  origin: Vector2;
  offset: Vector3;
  target: number | null;
  alreadyHeld: boolean;
  dragged: boolean;
};

export class WheelPlacementView {
  selected: Control | null = null;
  private hand: Hand | null = null;
  private buttons: HTMLButtonElement[];
  private readonly pegs: Vector3[];
  private readonly captureRadiusSq: number[];
  private targetable: boolean[] = [];
  private hovered = -1;
  constructor(
    private item: PlacedObject,
    private canvas: HTMLCanvasElement,
    container: HTMLElement,
    private actions: Actions
  ) {
    const seats = item.design.placement!.seats;
    this.pegs = seats.map((seat) => new Vector3(...seat.point));
    this.captureRadiusSq = this.pegs.map(
      (peg, i) =>
        Math.min(...this.pegs.filter((_, j) => i !== j).map((other) => peg.distanceToSquared(other))) * 0.48 ** 2
    );
    this.buttons = seats.map((seat, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'object-seat';
      b.dataset.seat = String(i);
      b.hidden = true;
      b.tabIndex = -1;
      b.onfocus = () => {
        if (this.selected && !actions.visible(item.seatWorld(i))) actions.aim(item.seatWorld(i));
      };
      b.onclick = (e) => {
        if (e.detail === 0 && this.selected) {
          this.put(i);
          this.canvas.focus({ preventScroll: true });
        }
      };
      container.append(b);
      return b;
    });
  }
  get dragging() {
    return !!this.hand;
  }
  private seatAt(point: Vector3, range = 1) {
    let best = -1,
      nearest = Infinity;
    for (let i = 0; i < this.pegs.length; i++) {
      const distance = point.distanceToSquared(this.pegs[i]);
      if (distance < nearest) {
        best = i;
        nearest = distance;
      }
    }
    if (best < 0) return -1;
    const wheelRadius = this.selected?.radius;
    const reachSq = Math.min(
      this.captureRadiusSq[best],
      wheelRadius === undefined ? Infinity : (wheelRadius + 0.09) ** 2
    );
    if (nearest > reachSq * range * range) return -1;
    const at = this.item.seatWorld(best),
      screen = this.actions.screen(at);
    return this.actions.visible(at) && this.actions.exposed(at, screen.x, screen.y) ? best : -1;
  }
  private pointedSeat(c: Control, x: number, y: number) {
    const point = this.item.wheelPlanePoint(c.id, this.actions.ray(x, y).ray);
    return point ? this.seatAt(point) : -1;
  }
  private grab(c: Control) {
    if (this.selected === c) return;
    if (this.selected) this.item.place(this.selected.id, this.item.value(this.selected.id));
    this.selected = c;
    this.item.begin(c.id);
    this.actions.hold();
    this.targetable = this.buttons.map((_, i) => i !== this.item.value(c.id) && this.item.canSet(c.id, i));
    this.buttons.forEach((b, i) => {
      b.hidden = !this.targetable[i];
      b.tabIndex = this.targetable[i] ? 0 : -1;
      b.setAttribute('aria-label', this.actions.text(this.item.design.placement!.seats[i].label));
    });
    this.actions.selected(c);
  }
  private clear() {
    this.selected = null;
    this.hovered = -1;
    this.buttons.forEach((b) => {
      b.hidden = true;
      b.tabIndex = -1;
    });
    this.actions.selected(null);
  }
  private put(seat: number) {
    const c = this.selected;
    if (!c) return;
    const blocked = seat >= 0 && seat !== this.item.value(c.id) && !this.item.canSet(c.id, seat);
    const moved = this.item.place(c.id, seat < 0 ? this.item.value(c.id) : seat);
    this.clear();
    if (blocked) this.actions.blocked(c);
    if (moved) this.actions.changed(c);
  }
  private releasePointer() {
    const pointer = this.hand?.pointer;
    this.hand = null;
    if (pointer !== undefined && this.canvas.hasPointerCapture(pointer))
      this.canvas.releasePointerCapture(pointer);
    this.canvas.style.cursor = '';
  }
  cancel() {
    this.releasePointer();
    if (this.selected) this.put(-1);
  }
  key(c: Control) {
    if (this.selected === c) {
      this.cancel();
      return;
    }
    this.grab(c);
    const first = this.buttons.find((_, i) => this.targetable[i]);
    first?.focus({ preventScroll: true });
  }
  down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0 || this.hand) return false;
    const x = e.clientX,
      y = e.clientY,
      pad = e.pointerType === 'touch' ? 37 : 22;
    const seat = this.selected ? this.pointedSeat(this.selected, x, y) : -1;
    const occupant = seat < 0 ? null : this.item.occupant(seat);
    const dropping = !!this.selected && seat >= 0 && (!occupant || occupant === this.selected);
    const wheel = dropping ? this.selected : this.actions.pick(x, y, pad);
    if (!wheel) {
      this.cancel();
      return false;
    }
    const alreadyHeld = this.selected === wheel;
    this.grab(wheel);
    const source = this.item.design.placement!.seats[this.item.value(wheel.id)].point;
    const at = this.item.wheelPlanePoint(wheel.id, this.actions.ray(x, y).ray);
    this.hand = {
      pointer: e.pointerId,
      origin: new Vector2(x, y),
      offset: at ? new Vector3(...source).sub(at) : new Vector3(),
      target: dropping ? seat : null,
      alreadyHeld,
      dragged: false
    };
    this.canvas.setPointerCapture(e.pointerId);
    this.canvas.focus({ preventScroll: true });
    this.canvas.style.cursor = 'grabbing';
    e.preventDefault();
    return true;
  }
  move(e: PointerEvent) {
    const c = this.selected,
      h = this.hand;
    if (!c) return false;
    const x = e.clientX,
      y = e.clientY;
    if (!h) {
      if (e.pointerType === 'mouse') {
        this.hovered = this.pointedSeat(c, x, y);
        this.canvas.style.cursor = this.targetable[this.hovered] ? 'pointer' : 'grab';
      }
      return true;
    }
    if (h.pointer !== e.pointerId) return true;
    if (!h.dragged && Math.hypot(x - h.origin.x, y - h.origin.y) < (e.pointerType === 'touch' ? 8 : 5))
      return true;
    h.dragged = true;
    this.hovered = -1;
    const pointer = this.item.wheelPlanePoint(c.id, this.actions.ray(x, y).ray);
    if (pointer) {
      const hub = pointer.clone().add(h.offset);
      this.item.carry(c.id, hub);
      this.hovered = this.seatAt(hub);
      if (this.hovered < 0) this.hovered = this.seatAt(pointer, 0.45);
    }
    return true;
  }
  up(e: PointerEvent, aborted: boolean) {
    const h = this.hand;
    if (!h || h.pointer !== e.pointerId) return false;
    if (!aborted) this.move(e);
    this.releasePointer();
    if (aborted) this.put(-1);
    else if (h.dragged) this.put(this.hovered);
    else if (h.target !== null) this.put(h.target);
    else if (h.alreadyHeld) this.put(-1);
    return true;
  }
  update() {
    if (!this.selected) return;
    this.buttons.forEach((b, i) => {
      if (!this.targetable[i]) return;
      const at = this.item.seatWorld(i),
        visible = this.actions.visible(at);
      b.classList.toggle('outside', !visible);
      if (!visible) return;
      const point = this.actions.screen(at);
      b.style.left = point.x + 'px';
      b.style.top = point.y + 'px';
      b.classList.toggle('aimed', i === this.hovered);
    });
  }
}
