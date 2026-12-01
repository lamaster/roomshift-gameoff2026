import * as T from 'three';
import type { Builder, Cell } from '../geometry';
import type { RoomGrid } from '../grid';
import type { RoomKey } from '../campaign';
import { houseObjects } from './catalog';
import { mechanismOpening, type MechanismMove } from './mechanism-sequence';
import type {
  Control,
  Craft,
  DiagnosticRun,
  HouseObject,
  InstrumentHandle,
  InstrumentMove,
  Pose,
  XYZ
} from './types';

const v = (p: XYZ) => new T.Vector3(...p);
const limit = (x: number, a: number, b: number) => Math.max(a, Math.min(x, b));
const modulo = (x: number, p: number) => ((x % p) + p) % p;
export function detent(c: Control, n: number) {
  return c.wrap ? c.min + modulo(n - c.min, c.max - c.min + 1) : limit(n, c.min, c.max);
}
export function difference(c: Control, from: number, to: number) {
  const n = c.max - c.min + 1;
  return c.wrap ? modulo(to - from + n * 0.5, n) - n * 0.5 : to - from;
}
export function validObjectValues(design: HouseObject, input: unknown): input is number[] {
  const cs = design.controls;
  if (
    !Array.isArray(input) ||
    input.length !== cs.length ||
    !cs.every((c, i) => Number.isInteger(input[i]) && input[i] >= c.min && input[i] <= c.max)
  )
    return false;
  const layout = design.placement;
  const read = (id: string) => input[cs.findIndex((c) => c.id === id)];
  if (design.validValues && !design.validValues(read)) return false;
  if (!layout) return true;
  return (
    new Set(input).size === cs.length &&
    cs.every((c, i) => !!layout.seats[input[i]] && (!layout.canOccupy || layout.canOccupy(c.id, input[i], read)))
  );
}
const unitY = new T.Vector3(0, 1, 0);
const prefix = 'item/';
export function objectId(role?: string) {
  return role?.startsWith(prefix) && !role.endsWith('/support') ? role.split('/')[1] : null;
}
export function placement(item: HouseObject) {
  return new T.Matrix4().makeRotationY(item.yaw || 0).setPosition(...item.origin);
}

export function attachHouseObjects(a: Builder, room: RoomKey) {
  for (const item of houseObjects.filter((entry) => entry.room === room)) {
    const initial = a.parts.length,
      before = a.kind,
      cast = a.cast,
      home = placement(item),
      role = prefix + item.id + '/';
    const craft: Craft = {
      a,
      part(name, draw) {
        const old = a.kind;
        a.kind = role + name;
        draw();
        a.kind = old;
      },
      face(at, w, h, material, r = [0, 0, 0]) {
        a.mesh(new T.PlaneGeometry(w, h), material, ...at, ...r);
      }
    };
    a.kind = role + 'base';
    a.cast = 1;
    item.build(craft);
    a.kind = before;
    a.cast = cast;
    const assembled = assembledPartFrames(item);
    for (let i = initial; i < a.parts.length; i++) {
      const part = a.parts[i],
        frame = assembled.get(part.kind.slice(role.length));
      if (frame) part.m.premultiply(frame);
      part.m.premultiply(home);
    }
  }
}

const motion = new T.Matrix4(),
  localTransform = new T.Matrix4(),
  transform = new T.Matrix4(),
  origin = new T.Vector3(),
  axis = new T.Vector3();
function rotate(point: XYZ, direction: XYZ, radians: number) {
  axis.set(...direction).normalize();
  origin.set(...point);
  motion.makeRotationAxis(axis, radians);
  const rotated = axis.copy(origin).applyMatrix4(motion);
  return motion.setPosition(origin.sub(rotated));
}
function controlMotion(c: Control, value: number) {
  const change = (value - c.start) * c.step;
  if (c.pivot) return rotate(c.pivot, c.axis, change);
  const d = axis
    .set(...c.axis)
    .normalize()
    .multiplyScalar(change);
  return motion.makeTranslation(d.x, d.y, d.z);
}
const assembledFrames = new WeakMap<HouseObject, Map<string, T.Matrix4>>();
function assembledPartFrames(design: HouseObject) {
  const cached = assembledFrames.get(design);
  if (cached) return cached;
  const solved = mechanismOpening(design).assembled,
    values = new Map(design.controls.map((c, i) => [c.id, solved[i]]));
  const frames = new Map<string, T.Matrix4>(),
    shifted = new Map<string, T.Vector3>(),
    hidden = new Set<string>();
  const read = (id: string) => values.get(id)!;
  const record = (name: string, frame: T.Matrix4) => {
    frames.set(name, frame.clone());
  };
  const shift = (name: string, x: number, y: number, z: number) => record(name, motion.makeTranslation(x, y, z));
  for (const c of design.controls) {
    if (design.placement) {
      const seats = design.placement.seats,
        offset = v(seats[read(c.id)].point).sub(v(seats[c.start].point));
      shifted.set(c.id, offset);
      shift(c.id, offset.x, offset.y, offset.z);
    } else record(c.id, controlMotion(c, read(c.id)));
  }
  design.pose?.({
    time: 0,
    phase: 0,
    done: 0,
    previewCover: 1,
    homeLighting: true,
    diagnostic: null,
    keyTaken: false,
    value: read,
    shown: read,
    shift,
    matrix: record,
    turn: (name, pivot, direction, angle) => record(name, rotate(pivot, direction, angle)),
    displaceAndTurn: (name, id, pivot, direction, angle) => {
      const frame = rotate(pivot, direction, angle),
        offset = shifted.get(id);
      if (offset) {
        frame.elements[12] += offset.x;
        frame.elements[13] += offset.y;
        frame.elements[14] += offset.z;
      }
      record(name, frame);
    },
    scale: (name, pivot, factors) =>
      record(
        name,
        motion
          .makeScale(...factors)
          .setPosition(pivot[0] * (1 - factors[0]), pivot[1] * (1 - factors[1]), pivot[2] * (1 - factors[2]))
      ),
    visible: (name, visible) => {
      if (visible) hidden.delete(name);
      else hidden.add(name);
    }
  });
  const identity = new T.Matrix4();
  for (const [name, frame] of frames) {
    if (hidden.has(name) || Math.abs(frame.determinant()) < 1e-8 || frame.equals(identity)) frames.delete(name);
  }
  assembledFrames.set(design, frames);
  return frames;
}
type Part = { meshes: T.Mesh[]; transform: T.Matrix4; inverseBind?: T.Matrix4 };
type WheelMotion = {
  position: T.Vector3;
  target: T.Vector3;
  from: T.Vector3;
  normal: T.Vector3;
  home: T.Vector3;
  progress: number;
  duration: number;
};
export class PlacedObject {
  readonly home: T.Matrix4;
  private inverse: T.Matrix4;
  private parts = new Map<string, Part>();
  private host: Cell;
  private inertialCell?: Cell;
  private participants: Cell[];
  private owners = new Map<string, Cell>();
  private indices = new Map<string, number>();
  private posedWheels = new Set<string>();
  private wheelMotion: WheelMotion[] | null = null;
  private seatCells: Cell[] = [];
  private readonly localRay = new T.Ray();
  private readonly localPlane = new T.Plane();
  private readonly inverseFrame = new T.Matrix4();
  private readonly delta = new T.Vector3();
  private values: number[];
  response: InstrumentMove | null = null;
  private display: number[];
  private held = -1;
  private time = 0;
  private progress = 0;
  private collected = false;
  staged = false;
  private diagnosticRun: DiagnosticRun | null = null;
  private diagnosticElapsed = 0;
  done = 0;
  readonly solids: T.Mesh[] = [];
  readonly handles: T.Mesh[] = [];
  readonly pose: Pose;
  constructor(
    readonly design: HouseObject,
    root: T.Group,
    cells: Cell[],
    grid: RoomGrid
  ) {
    this.home = placement(design);
    this.inverse = this.home.clone().invert();
    const cellAt = (point: XYZ) => {
      const x = v(point).applyMatrix4(this.home);
      return cells[grid.index(grid.layerAt(x.x), grid.layerAt(x.y), grid.layerAt(x.z))];
    };
    this.host = cellAt(design.controls[0].point);
    if (design.inertialMount) this.inertialCell = cellAt(design.inertialMount);
    this.values = design.controls.map((c) => c.start);
    this.display = this.values.slice();
    if (design.placement) {
      const seats = design.placement.seats;
      this.seatCells = seats.map((s) => cellAt(s.point));
      this.wheelMotion = design.controls.map((c) => {
        const home = v(seats[c.start].point);
        return {
          home,
          position: home.clone(),
          target: home.clone(),
          from: home.clone(),
          normal: v(c.axis).normalize(),
          progress: 1,
          duration: 0.36
        };
      });
    }
    const groups = new Set<Cell>(),
      role = prefix + design.id + '/',
      frames = assembledPartFrames(design);
    root.traverse((o) => {
      if (!(o instanceof T.Mesh) || !o.userData.role?.startsWith(role)) return;
      const key = o.userData.role.slice(role.length);
      let part = this.parts.get(key);
      if (!part) {
        const bind = frames.get(key);
        part = { meshes: [], transform: bind?.clone() ?? new T.Matrix4(), inverseBind: bind?.clone().invert() };
        this.parts.set(key, part);
      }
      part.meshes.push(o);
      o.matrixAutoUpdate = false;
      if (key !== 'support') {
        this.solids.push(o);
        groups.add(cells[o.userData.cell]);
      }
      if (design.controls.some((c) => c.id === key.split(':')[0])) this.handles.push(o);
    });
    this.participants = Array.from(groups);
    design.controls.forEach((c, i) => {
      this.owners.set(c.id, cellAt(c.point));
      this.indices.set(c.id, i);
    });
    this.pose = {
      value: (id) => this.value(id),
      shown: (id) => this.shown(id),
      mountFrame: this.inertialCell ? new T.Matrix4() : undefined,
      done: 0,
      phase: 0,
      time: 0,
      diagnostic: null,
      shift: (part, x, y, z) => this.put(part, motion.makeTranslation(x, y, z)),
      turn: (part, pivot, axis, radians) => this.put(part, rotate(pivot, axis, radians)),
      displaceAndTurn: (part, control, pivot, direction, angle) => {
        const w = this.wheelMotion?.[this.index(control)];
        const m = rotate(pivot, direction, angle);
        if (w) {
          if (part === control) this.posedWheels.add(control);
          this.delta.subVectors(w.position, w.home);
          m.elements[12] += this.delta.x;
          m.elements[13] += this.delta.y;
          m.elements[14] += this.delta.z;
        }
        this.put(part, m);
      },
      scale: (part, pivot, factors) => {
        motion.makeScale(...factors);
        motion.setPosition(pivot[0] * (1 - factors[0]), pivot[1] * (1 - factors[1]), pivot[2] * (1 - factors[2]));
        this.put(part, motion);
      },
      matrix: (part, m) => this.put(part, m),
      visible: (part, on) => {
        for (const m of this.parts.get(part)?.meshes || []) m.visible = on;
      }
    };
    this.update(0);
  }
  private put(name: string, m: T.Matrix4) {
    const part = this.parts.get(name);
    if (!part || part.transform.equals(m)) return;
    part.transform.copy(m);
    transform.multiplyMatrices(this.home, m);
    if (part.inverseBind) transform.multiply(part.inverseBind);
    transform.multiply(this.inverse);
    for (const mesh of part.meshes) {
      mesh.matrix.copy(transform);
      mesh.matrixWorldNeedsUpdate = true;
    }
  }
  private index(id: string) {
    return this.indices.get(id) ?? -1;
  }
  value(id: string) {
    return this.values[this.index(id)];
  }
  shown(id: string) {
    const i = this.index(id),
      wheel = this.wheelMotion?.[i];
    return wheel && (this.held === i || wheel.progress < 1) ? -1 : this.display[i];
  }
  partVisible(name: string) {
    return this.parts.get(name)?.meshes.some((mesh) => mesh.visible) ?? false;
  }
  occupant(seat: number) {
    const i = this.values.indexOf(seat);
    return i < 0 ? null : this.design.controls[i];
  }
  seatWorld(seat: number) {
    return this.world(this.design.placement!.seats[seat].point, this.seatCells[seat]);
  }
  slideTarget(id: string) {
    const layout = this.design.placement;
    if (!layout?.slide) return -1;
    const empty = layout.seats.findIndex((_, slot) => !this.occupant(slot));
    return empty >= 0 && this.canSet(id, empty) ? empty : -1;
  }
  canSet(id: string, to: number) {
    const from = this.value(id),
      layout = this.design.placement;
    if (layout && from !== to) {
      if (!Number.isInteger(to) || !layout.seats[to] || this.occupant(to)) return false;
      if (layout.slide) {
        const columns = Math.sqrt(layout.seats.length);
        const distance =
          Math.abs((from % columns) - (to % columns)) +
          Math.abs(Math.floor(from / columns) - Math.floor(to / columns));
        if (distance !== 1) return false;
      }
      if (layout.canOccupy && !layout.canOccupy(id, to, this.pose.value)) return false;
    }
    return from === to || !this.design.canSet || this.design.canSet(id, from, to, this.pose.value);
  }
  get solved() {
    return this.design.isSolved
      ? this.design.isSolved(this.pose.value)
      : this.design.controls.every((c, i) => c.goal === this.values[i]);
  }
  get phase() {
    return this.progress;
  }
  get finished() {
    return this.progress === 1 && this.solved;
  }
  get keyTaken() {
    return this.collected;
  }
  rewardFocus(aspect: number) {
    const frame = (aspect < 0.82 && this.design.portraitRewardView) || this.design.rewardView;
    return frame ? this.camera(aspect, frame) : null;
  }
  rewardFramingProgress(reducedMotion: boolean) {
    const cue = this.design.rewardView?.reveal;
    if (!cue) return reducedMotion ? Number(this.phase > 0.26) : T.MathUtils.smoothstep(this.phase, 0.26, 0.88);
    return reducedMotion
      ? Number(this.phase >= (cue.from + cue.to) / 2)
      : T.MathUtils.smoothstep(this.phase, cue.from, cue.to);
  }
  get keyAvailable() {
    return !!this.design.pickup && this.finished && !this.collected;
  }
  get moving() {
    const act = this.pose.act;
    return !!act && act.t < (act.duration ?? 0);
  }
  setPractice(on: boolean) {
    this.pose.practice = on;
    this.apply();
  }
  takeKey() {
    if (!this.keyAvailable) return false;
    this.collected = true;
    this.apply();
    return true;
  }
  hint() {
    if (this.solved) return null;
    if (this.design.instrument) {
      const move = this.design.instrument.next(this.snapshot());
      return move ? { id: move.id, target: move.target ?? 0 } : null;
    }
    if (this.design.hint) return this.design.hint(this.pose.value);
    const c = this.design.controls.find((c, i) => c.goal !== this.values[i]);
    return c ? { id: c.id, target: c.goal } : null;
  }
  snapshot() {
    return this.values.slice();
  }
  startDiagnostic(run: DiagnosticRun) {
    this.diagnosticRun = run;
    this.diagnosticElapsed = 0;
    this.pose.diagnostic = { ...run.sample(0), elapsed: 0 };
    this.apply();
  }
  stopDiagnostic() {
    if (!this.diagnosticRun) return;
    this.diagnosticRun = null;
    this.pose.diagnostic = null;
    this.apply();
  }
  restore(input: unknown, elapsedFraction = 1, keyTaken = false) {
    this.stopDiagnostic();
    this.staged = false;
    this.pose.previewCover = 0;
    this.pose.act = undefined;
    this.pose.drag = undefined;
    this.pose.selected = undefined;
    this.pose.hovered = undefined;
    this.pose.parlour = undefined;
    const cs = this.design.controls,
      valid = validObjectValues(this.design, input);
    this.values = cs.map((c, i) => (valid ? input[i] : c.start));
    this.display = this.values.slice();
    this.held = -1;
    this.response = this.design.instrument?.automatic?.(this.values) ?? null;
    this.wheelMotion?.forEach((w, i) => {
      w.position.set(...this.design.placement!.seats[this.values[i]].point);
      w.target.copy(w.position);
      w.progress = 1;
    });
    this.progress = this.solved ? limit(Number.isFinite(elapsedFraction) ? elapsedFraction : 0, 0, 1) : 0;
    this.collected = valid && !!this.design.pickup && this.finished && keyTaken === true;
    this.done = this.progress * this.progress * (3 - 2 * this.progress);
    this.time = 0;
    this.pose.reset = true;
    this.update(0);
    this.pose.reset = false;
  }
  stageAssembled() {
    this.restore(mechanismOpening(this.design).assembled, 0);
    this.staged = true;
    this.pose.previewCover = 1;
    this.apply();
  }
  pulse(id: string) {
    this.pose.act = { id, t: 0 };
    this.apply();
  }
  operate(action: InstrumentMove, prior?: number[]) {
    const instrument = this.design.instrument;
    if (!instrument || (this.solved && !this.staged) || (prior && !this.staged) || this.moving) return false;
    const next = prior ?? instrument.apply(this.snapshot(), action);
    if (!next || !validObjectValues(this.design, next) || next.every((v, i) => v === this.values[i])) return false;
    const seconds = instrument.moveSeconds?.(action);
    this.pose.act = {
      id: action.id,
      t: 0,
      before: seconds ? this.values : undefined,
      duration: prior && action.id !== instrument.setup?.action.id ? Math.min(seconds ?? 0, 0.2) : seconds,
      reverse: !!prior
    };
    this.values = next.slice();
    this.response = instrument.automatic?.(this.values) ?? null;
    this.apply();
    return true;
  }
  rewindMatchMove(id: string, previous: number[], duration: number) {
    if (
      !this.design.instrument?.lossHint ||
      this.staged ||
      this.moving ||
      !validObjectValues(this.design, previous)
    )
      return false;
    this.pose.act = { id, t: 0, before: this.values, duration, reverse: true };
    this.values = previous.slice();
    this.response = null;
    this.apply();
    return true;
  }
  previewDrag(id: string, delta?: XYZ, railTarget?: number) {
    this.pose.drag = delta ? { id, delta, railTarget } : undefined;
    this.apply();
  }
  movePart(move: MechanismMove) {
    if (move.action) return this.operate(move.action, move.prior);
    const { control, target } = move;
    if (!this.canSet(control.id, target)) return false;
    if (this.design.placement) {
      this.begin(control.id);
      return this.place(control.id, target);
    }
    return this.step(control.id, difference(control, this.value(control.id), target));
  }
  begin(id: string) {
    this.held = this.design.latches && this.solved && !this.staged ? -1 : this.index(id);
    const wheel = this.wheelMotion?.[this.held];
    if (wheel) {
      if (this.design.placement!.slide) wheel.target.copy(wheel.position);
      else
        wheel.target
          .set(...this.design.placement!.seats[this.values[this.held]].point)
          .addScaledVector(wheel.normal, 0.34);
    }
  }
  slideToward(id: string, seat: number, fraction: number) {
    const i = this.index(id),
      layout = this.design.placement;
    if (this.held !== i || !layout?.slide || !this.canSet(id, seat)) return;
    const wheel = this.wheelMotion![i];
    wheel.target.set(...layout.seats[seat].point);
    wheel.position.set(...layout.seats[this.values[i]].point).lerp(wheel.target, limit(fraction, 0, 1));
    wheel.target.copy(wheel.position);
    this.apply();
  }
  wheelPlanePoint(id: string, ray: T.Ray) {
    const i = this.index(id),
      w = this.wheelMotion![i],
      cell = this.seatCells[this.values[i]];
    cell.group.updateWorldMatrix(true, false);
    this.inverseFrame.multiplyMatrices(cell.group.matrixWorld, this.home).invert();
    this.localRay.copy(ray).applyMatrix4(this.inverseFrame);
    this.localPlane.setFromNormalAndCoplanarPoint(
      w.normal,
      this.delta.set(...this.design.placement!.seats[this.values[i]].point)
    );
    return this.localRay.intersectPlane(this.localPlane, new T.Vector3());
  }
  carry(id: string, point: T.Vector3) {
    const i = this.index(id);
    if (i !== this.held) return;
    const wheel = this.wheelMotion![i];
    wheel.target.copy(point).addScaledVector(wheel.normal, 0.34);
  }
  place(id: string, to: number) {
    const i = this.index(id);
    if (!this.wheelMotion || this.held !== i) return false;
    const changed = to !== this.values[i] && this.canSet(id, to);
    if (changed) this.values[i] = to;
    this.display[i] = this.values[i];
    this.held = -1;
    const w = this.wheelMotion[i];
    w.from.copy(w.position);
    w.target.set(...this.design.placement!.seats[this.values[i]].point);
    const distance = w.from.distanceTo(w.target);
    w.duration = this.design.placement!.slide
      ? Math.min(0.18, 0.055 + distance * 0.26)
      : Math.min(0.54, 0.17 + distance * 0.07);
    w.progress = distance < 0.0001 ? 1 : 0;
    return changed;
  }
  drag(id: string, value: number) {
    const i = this.index(id),
      c = this.design.controls[i];
    if (this.held !== i || !c) return;
    const start = this.values[i];
    let proposed = c.wrap ? value : limit(value, c.min, c.max);
    if (this.design.canSet && !this.design.placement && !c.wrap) {
      const direction = Math.sign(proposed - start);
      const last = direction > 0 ? Math.ceil(proposed) : Math.floor(proposed);
      for (let notch = start; notch !== last; notch += direction) {
        if (!this.canSet(id, notch + direction)) {
          proposed = notch;
          break;
        }
      }
    } else if (!this.canSet(id, detent(c, Math.round(proposed)))) proposed = start;
    this.display[i] = proposed;
    this.apply();
  }
  release(id: string, cancel = false) {
    const i = this.index(id);
    if (i < 0) return false;
    const was = this.values[i],
      next = detent(this.design.controls[i], Math.round(this.display[i]));
    if (!cancel && this.canSet(id, next)) this.values[i] = next;
    this.held = -1;
    return this.values[i] !== was;
  }
  step(id: string, d: number) {
    const i = this.index(id),
      c = this.design.controls[i];
    if (!c || (this.design.latches && this.solved && !this.staged)) return false;
    const last = this.values[i],
      next = detent(c, last + d);
    if (!this.canSet(id, next)) return false;
    this.values[i] = next;
    return next !== last;
  }
  private apply() {
    this.design.controls.forEach((c, i) => {
      const w = this.wheelMotion?.[i];
      if (!w) {
        this.put(c.id, controlMotion(c, this.display[i]));
        return;
      }
      if (this.posedWheels.has(c.id)) return;
      this.delta.subVectors(w.position, w.home);
      this.put(c.id, motion.makeTranslation(this.delta));
    });
    this.pose.held = this.design.controls[this.held]?.id;
    if (this.design.usesHomeLighting) this.pose.homeLighting = this.atHome();
    if (this.inertialCell && this.pose.mountFrame) {
      this.inertialCell.group.updateWorldMatrix(true, false);
      this.pose.mountFrame.multiplyMatrices(this.inertialCell.group.matrixWorld, this.home);
    }
    this.pose.keyTaken = this.collected;
    this.pose.done = this.done;
    this.pose.phase = this.progress;
    this.pose.time = this.time;
    this.design.pose?.(this.pose);
  }
  update(dt: number) {
    this.time += dt;
    if (this.pose.act) this.pose.act.t += dt;
    if (this.diagnosticRun) {
      this.diagnosticElapsed += dt;
      if (this.diagnosticElapsed >= this.diagnosticRun.duration) {
        this.diagnosticRun = null;
        this.pose.diagnostic = null;
      } else
        this.pose.diagnostic = {
          ...this.diagnosticRun.sample(this.diagnosticElapsed),
          elapsed: this.diagnosticElapsed
        };
    }
    const k = 1 - Math.exp(-(this.design.slidingRails ? 17 : 23) * dt);
    this.display.forEach((x, i) => {
      if (this.held !== i) {
        const diff = difference(this.design.controls[i], x, this.values[i]);
        this.display[i] = Math.abs(diff) < 0.0002 ? this.values[i] : x + diff * k;
      }
    });
    this.wheelMotion?.forEach((w, i) => {
      if (i === this.held) {
        w.position.lerp(w.target, k);
        return;
      }
      if (w.progress === 1) return;
      w.progress = Math.min(1, w.progress + dt / w.duration);
      const t = w.progress,
        e = t * t * (3 - 2 * t);
      w.position.lerpVectors(w.from, w.target, e);
      if (!this.design.placement!.slide) w.position.addScaledVector(w.normal, 0.19 * Math.sin(Math.PI * t));
    });
    const settled =
      !this.staged &&
      !this.moving &&
      this.solved &&
      this.design.controls.every((c, i) => Math.abs(difference(c, this.shown(c.id), this.values[i])) < 0.05);
    this.progress = limit(
      this.progress + ((settled ? 1 : -1) * dt) / (this.design.completionSeconds ?? 1.2),
      0,
      1
    );
    this.done = this.progress * this.progress * (3 - 2 * this.progress);
    this.apply();
  }
  aligned() {
    const home = this.host.group;
    return this.participants.every(
      (c) =>
        Math.abs(home.quaternion.dot(c.group.quaternion)) > 0.99995 &&
        home.position.distanceToSquared(c.group.position) < 0.000001
    );
  }
  atHome() {
    return (
      this.host.group.position.lengthSq() < 0.000001 &&
      Math.abs(this.host.group.quaternion.w) > 0.99995 &&
      this.aligned()
    );
  }
  local(worldPoint: T.Vector3) {
    return this.host.group.worldToLocal(worldPoint.clone()).applyMatrix4(this.inverse);
  }
  handlePoint(h: InstrumentHandle): XYZ {
    const part = h.railAnchor && this.parts.get(h.part ?? h.id);
    return part ? v(h.railAnchor).applyMatrix4(part.transform).toArray() : h.point(this.pose.value);
  }
  world(point: XYZ, cell = this.host) {
    cell.group.updateWorldMatrix(true, false);
    return v(point).applyMatrix4(this.home).applyMatrix4(cell.group.matrixWorld);
  }
  anchor(id: string, value?: number) {
    const i = this.index(id),
      c = this.design.controls[i],
      wheel = this.wheelMotion?.[i];
    if (wheel) {
      const at = this.values[i],
        index = value === undefined ? at : limit(Math.round(value), c.min, c.max);
      const p = value === undefined ? wheel.position.clone() : v(this.design.placement!.seats[index].point);
      return this.world(p.sub(wheel.home).add(v(c.point)).toArray(), this.seatCells[index]);
    }
    const cell = this.owners.get(id)!;
    cell.group.updateWorldMatrix(true, false);
    return v(c.point)
      .applyMatrix4(controlMotion(c, value ?? this.shown(id)))
      .applyMatrix4(this.home)
      .applyMatrix4(cell.group.matrixWorld);
  }
  plane(c: Control) {
    const cell = this.owners.get(c.id)!;
    const normal = v(c.axis).transformDirection(this.home).transformDirection(cell.group.matrixWorld);
    return { normal, pivot: this.world(c.pivot!, cell) };
  }
  camera(
    aspect: number,
    d: Pick<HouseObject, 'eye' | 'look' | 'width' | 'height'> = aspect < 0.82
      ? (this.design.portraitView ?? this.design)
      : this.design
  ) {
    const target = v(d.look),
      eye = v(d.eye),
      forward = target.clone().sub(eye).normalize();
    const dist = eye.distanceTo(target);
    const height = Math.max(d.height, d.width / Math.max(0.34, aspect));
    const desired = (2 * Math.atan(height / (2 * Math.max(0.08, dist))) * 180) / Math.PI;
    const fov = limit(desired, 29, 80);
    if (desired > 80) eye.copy(target).addScaledVector(forward, -height / (2 * Math.tan((40 * Math.PI) / 180)));
    const rot = new T.Matrix4().lookAt(eye, target, unitY),
      frame = this.host.group;
    frame.updateWorldMatrix(true, false);
    const q = new T.Quaternion()
      .setFromRotationMatrix(localTransform.extractRotation(frame.matrixWorld))
      .multiply(new T.Quaternion().setFromRotationMatrix(this.home))
      .multiply(new T.Quaternion().setFromRotationMatrix(rot));
    return { position: eye.applyMatrix4(this.home).applyMatrix4(frame.matrixWorld), quaternion: q, fov };
  }
}

export function createHouseObjects(room: RoomKey, root: T.Group, cells: Cell[], grid: RoomGrid) {
  return new Map(
    houseObjects.filter((x) => x.room === room).map((x) => [x.id, new PlacedObject(x, root, cells, grid)])
  );
}
