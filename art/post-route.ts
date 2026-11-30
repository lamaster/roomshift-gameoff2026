import { Curve, CurvePath, LineCurve3, Vector3 } from 'three';
import type { XYZ, Words } from '../src/objects/types';

export type PostPoint = XYZ;
export type PostRead = (id: string) => number;
export type Port = 0 | 1 | 2 | 3;
export type PipePath = Curve<Vector3>;
export const postRadius = 3.35;
export const postGaugeOffset = 0.108;
export const postSender: XYZ = [postRadius, -1.49, postRadius];
export const postReceiver: XYZ = [postRadius, -1.52, -postRadius];
export const postDelivery: XYZ = [-4.26, -2.13, -1.08];
export const incomingMail: XYZ = [5.55, -2.85, postRadius];
export const postBend = 0.48;
export const capsuleHalfLength = 0.187;
const east: XYZ = [0, 0, 1],
  north: XYZ = [1, 0, 0],
  west: XYZ = [0, 0, -1];
const up = new Vector3(0, 1, 0);
const vec = (p: XYZ) => new Vector3(...p);

class CircularBend extends Curve<Vector3> {
  constructor(
    private center: Vector3,
    private radiusVector: Vector3,
    private axis: Vector3,
    private sweep: number
  ) {
    super();
  }
  getPoint(t: number, out = new Vector3()) {
    return out
      .copy(this.radiusVector)
      .applyAxisAngle(this.axis, t * this.sweep)
      .add(this.center);
  }
  getPointAt(t: number, out = new Vector3()) {
    return this.getPoint(t, out);
  }
  getTangent(t: number, out = new Vector3()) {
    return out
      .copy(this.radiusVector)
      .applyAxisAngle(this.axis, t * this.sweep)
      .cross(this.axis)
      .normalize()
      .negate();
  }
  getTangentAt(t: number, out = new Vector3()) {
    return this.getTangent(t, out);
  }
  getLength() {
    return this.radiusVector.length() * Math.abs(this.sweep);
  }
}

class ConduitPath extends CurvePath<Vector3> {
  getPointAt(t: number, out = new Vector3()) {
    return this.getPoint(t, out);
  }
  getTangentAt(t: number, out = new Vector3()) {
    const distance = t * this.getLength(),
      ends = this.getCurveLengths();
    let i = 0;
    while (i + 1 < ends.length && distance > ends[i]) i++;
    const section = this.curves[i],
      u = 1 - (ends[i] - distance) / section.getLength();
    return section.getTangentAt(Math.max(0, Math.min(1, u)), out);
  }
}
function roundedPath(points: Vector3[], bend: number) {
  const path = new ConduitPath(),
    last = points.length - 1;
  const headings = points.slice(1).map((v, i) => v.clone().sub(points[i]).normalize());
  const folds = points.map((_, i) => (i > 0 && i < last ? Math.tan(headings[i - 1].angleTo(headings[i]) / 2) : 0));
  const offsets = folds.map((k) => k * bend);
  for (let i = 0; i < last; i++) {
    const needed = offsets[i] + offsets[i + 1],
      available = points[i].distanceTo(points[i + 1]);
    if (needed > available) {
      const fraction = available / needed;
      offsets[i] *= fraction;
      offsets[i + 1] *= fraction;
    }
  }
  let head = points[0];
  for (let i = 1; i < last; i++) {
    if (offsets[i] < 1e-7) continue;
    const incoming = headings[i - 1],
      outgoing = headings[i],
      axis = incoming.clone().cross(outgoing).normalize();
    const begin = points[i].clone().addScaledVector(incoming, -offsets[i]);
    const center = begin.clone().addScaledVector(axis.clone().cross(incoming), offsets[i] / folds[i]);
    if (head.distanceToSquared(begin) > 1e-12) path.add(new LineCurve3(head, begin));
    path.add(new CircularBend(center, begin.clone().sub(center), axis, incoming.angleTo(outgoing)));
    head = points[i].clone().addScaledVector(outgoing, offsets[i]);
  }
  if (head.distanceToSquared(points[last]) > 1e-12) path.add(new LineCurve3(head, points[last]));
  return path;
}
export function postConduit(points: XYZ[], bend: number) {
  return roundedPath(points.map(vec), bend);
}

export interface PostalJoint {
  id: string;
  name: Words;
  center: XYZ;
  horizontal: XYZ;
  normal: XYZ;
  radius: number;
  straight: boolean;
  paired: boolean;
  start: number;
  goal: number;
  vectors: Vector3[];
  ports: XYZ[];
  paths: PipePath[];
}
export function openings(j: PostalJoint, angle: number): [Port, Port] {
  return [angle & 3, (angle + (j.straight ? 2 : 1)) & 3] as [Port, Port];
}
function joint(
  id: string,
  name: Words,
  center: XYZ,
  horizontal: XYZ,
  straight: boolean,
  start: number,
  goal: number,
  paired = false
): PostalJoint {
  const h = vec(horizontal),
    origin = vec(center);
  const vectors = [h, up, h.clone().negate(), up.clone().negate()];
  const ports = vectors.map((axis) => origin.clone().addScaledVector(axis, postBend).toArray());
  const result: PostalJoint = {
    id,
    name,
    center,
    horizontal,
    normal: h.clone().cross(up).toArray(),
    radius: postBend,
    straight,
    paired,
    start,
    goal,
    vectors,
    ports,
    paths: []
  };
  for (let s = 0; s < 4; s++) {
    const [from, to] = openings(result, s),
      a = vec(ports[from]),
      b = vec(ports[to]);
    if (straight) result.paths.push(new LineCurve3(a, b));
    else {
      const centerOfBend = a.clone().addScaledVector(vectors[to], postBend);
      const radial = a.clone().sub(centerOfBend),
        axis = radial.clone().cross(b.clone().sub(centerOfBend)).normalize();
      result.paths.push(new CircularBend(centerOfBend, radial, axis, Math.PI / 2));
    }
  }
  return result;
}
const r = postRadius,
  westX = postDelivery[0];
const highRailY = 3.59,
  transferX = -0.61,
  returnX = -0.45,
  upperRailZ = -2.65,
  lowerRailY = 0.2;
const eastReturnY = -0.555,
  northReturnY = -1.32,
  northStepX = 1.81,
  westHeaderY = 2.666,
  westReturnY = 0.155,
  farPipeZ = 2.945;
export const postalJoints = [
  joint('sendSleeve', ['Муфта над отправителем', 'Despatch riser'], [r, -0.27, r], east, true, 3, 1),
  joint('sendElbow', ['Отправной отвод', 'Despatch elbow'], [r, 1.41, r], east, false, 2, 2),
  joint('eastIn', ['Восточный перекидной отвод', 'Despatch changeover'], [r, 1.41, 1.46], east, false, 0, 0, true),
  joint('eastCrown', ['Верхнее колено у окна', 'Upper window elbow'], [r, highRailY, 1.46], east, false, 0, 2),
  joint('eastReturn', ['Нижняя муфта у окна', 'Lower window sleeve'], [r, eastReturnY, 0.28], east, true, 1, 0),
  joint('eastOut', ['Слияние у шлюза', 'Exchange junction'], [r, 1.41, -0.91], east, false, 1, 0, true),
  joint('headerElbow', ['Колено над шлюзом', 'Transfer elbow'], [r, 2.52, -r], north, false, 0, 2),
  joint('northStep', ['Ступень магистрали', 'Header elbow'], [northStepX, 2.52, -r], north, false, 1, 3),
  joint('branchIn', ['Развилка компрессора', 'Compressor junction'], [0.52, 1.22, -r], north, false, 1, 0, true),
  joint('northCrown', ['Колено над манометром', 'Upper gauge elbow'], [0.52, 2.86, -r], north, false, 0, 2),
  joint(
    'northReturn',
    ['Муфта над манометром', 'Lower gauge sleeve'],
    [-0.67, northReturnY, -r],
    north,
    true,
    1,
    0
  ),
  joint('branchOut', ['Слияние у западной стены', 'West junction'], [-1.83, 1.22, -r], north, false, 1, 0, true),
  joint(
    'westDrop',
    ['Спуск у двери', 'Door downpipe elbow'],
    [westX, westReturnY, postDelivery[2]],
    west,
    false,
    0,
    2
  ),
  joint('westSleeve', ['Приёмная муфта', 'Delivery sleeve'], [westX, -1.14, postDelivery[2]], west, true, 0, 1),
  joint('northClimb', ['Подъём коллектора', 'Manifold riser'], [-3.03, 1.22, -r], north, false, 3, 0),
  joint('cornerCrown', ['Колено у карниза', 'Cornice feed'], [-3.03, westHeaderY, -r], north, false, 0, 2),
  joint(
    'westShuttle',
    ['Двойное колено', 'Paired return elbow'],
    [westX, westHeaderY, 0.28],
    west,
    false,
    1,
    0,
    true
  ),
  joint('corniceUp', ['Верхний ввод петли', 'Loop inlet'], [westX, 4.01, 0.28], west, false, 1, 3),
  joint('corniceTurn', ['Отвод над перемычкой', 'Overpass head'], [westX, 4.01, -2.14], west, false, 0, 2),
  joint('galleryHeel', ['Нижнее колено перемычки', 'Overpass foot'], [westX, 1.06, -2.14], west, false, 2, 1),
  joint('galleryRise', ['Возврат к двойному колену', 'Loop return'], [westX, 1.06, 0.28], west, false, 2, 0),
  joint('tailHead', ['Дальний спуск', 'Far downpipe head'], [westX, westHeaderY, farPipeZ], west, false, 1, 3),
  joint(
    'tailHeel',
    ['Отвод к приёмнику', 'Delivery return bend'],
    [westX, westReturnY, farPipeZ],
    west,
    false,
    2,
    0
  ),
  joint('eastFlyover', ['Отвод обратной линии', 'Exchange flyover'], [r, 2.66, -0.91], east, false, 0, 2),
  joint(
    'loftElbow',
    ['Колено чердачной линии', 'Crown return elbow'],
    [transferX, highRailY, upperRailZ],
    north,
    false,
    1,
    3
  ),
  joint(
    'heelElbow',
    ['Пятка обратной магистрали', 'Underpass heel'],
    [returnX, lowerRailY, -r],
    north,
    false,
    3,
    1
  )
];
type Socket = [joint: number, direction: Port];
type Relief = { approach: PipePath; outlet: PipePath; selector: string; backwards: boolean };
export type MainPipe = {
  id: string;
  a: Socket | null;
  b: Socket | null;
  curve: CurvePath<Vector3>;
  bands?: 1 | 2;
  relief?: Relief;
};
function link(id: string, a: Socket | null, b: Socket | null, vias: XYZ[] = [], bands?: 1 | 2): MainPipe {
  const from = a ? postalJoints[a[0]].ports[a[1]] : incomingMail,
    to = b ? postalJoints[b[0]].ports[b[1]] : postDelivery;
  return { id, a, b, bands, curve: postConduit([from, ...vias, to], postBend) };
}
const checkCenter: XYZ = [westX + 0.84, 2.5, -2.14];
const checkUpper = postConduit(
  [postalJoints[18].ports[3], [westX, 3.12, -2.14], [checkCenter[0], 3.12, -2.14], checkCenter],
  postBend
);
const checkLower = postConduit(
  [checkCenter, [checkCenter[0], 1.92, -2.14], [westX, 1.92, -2.14], postalJoints[19].ports[1]],
  postBend
);
export const postCheck = {
  cover: 'reliefCover',
  pipeId: 'westBridge',
  center: checkCenter,
  normal: [1, 0, 0] as XYZ,
  forward: [0, -1, 0] as XYZ,
  distance: checkUpper.getLength(),
  exhaust: postConduit([checkCenter, [checkCenter[0], 2.81, -2.14], [checkCenter[0] + 0.58, 2.81, -2.14]], 0.29)
};
const relayCenter: XYZ = [r, 0.24, -r];
const relayLower = postConduit(
  [postalJoints[5].ports[2], [r, 1.41, -2.08], [r, -2.64, -2.08], [r, -2.64, -r], relayCenter],
  postBend
);
const relayUpper = postConduit([relayCenter, postalJoints[6].ports[3]], postBend);
export const relayCheck = {
  cover: 'transferCover',
  pipeId: 'exchange',
  center: relayCenter,
  normal: [0, 0, 1] as XYZ,
  forward: [0, -1, 0] as XYZ,
  distance: relayLower.getLength(),
  exhaust: postConduit([relayCenter, [r, 0.59, -r], [r, 0.59, -r + 0.6]], 0.29)
};
export const postChecks = [postCheck, relayCheck];
function checkedMain(
  id: string,
  a: Socket,
  b: Socket,
  first: ConduitPath,
  second: ConduitPath,
  relief: Relief
): MainPipe {
  const curve = new ConduitPath();
  for (const section of [...first.curves, ...second.curves]) curve.add(section);
  return { id, a, b, curve, relief };
}
export const mainPipes = [
  link('inlet', null, [0, 3], [[r, incomingMail[1], r]]),
  link('riser', [0, 1], [1, 3]),
  link('eastHeader', [1, 2], [2, 0]),
  link('eastLift', [2, 1], [3, 3], [], 1),
  link('eastHigh', [3, 2], [24, 0], [[r, highRailY, upperRailZ]], 1),
  link(
    'crownDown',
    [24, 3],
    [11, 0],
    [
      [transferX, 2.19, upperRailZ],
      [transferX, 2.19, -r],
      [transferX, 1.22, -r]
    ],
    1
  ),
  link('eastMiddle', [2, 2], [5, 0]),
  link('flyoverRiser', [5, 1], [23, 3], [], 2),
  link(
    'flyover',
    [23, 2],
    [25, 2],
    [
      [r, 2.66, -1.97],
      [4.31, 2.66, -1.97],
      [4.31, 2.66, -3.9],
      [-1.42, 2.66, -3.9],
      [-1.42, lowerRailY, -3.9],
      [-1.42, lowerRailY, -r]
    ],
    2
  ),
  link('underpass', [25, 1], [8, 2], [[returnX, 1.22, -r]], 2),
  link('eastLowIn', [2, 3], [4, 0], [[r, eastReturnY, 1.46]]),
  link('eastLowOut', [4, 2], [5, 3], [[r, eastReturnY, -0.91]]),
  checkedMain('exchange', [5, 2], [6, 3], relayLower, relayUpper, {
    approach: relayLower,
    outlet: relayCheck.exhaust,
    selector: 'eastOut',
    backwards: false
  }),
  link('northHeader', [6, 2], [7, 0]),
  link('northStep', [7, 3], [8, 0], [[northStepX, 1.22, -r]]),
  link('northLift', [8, 1], [9, 3]),
  link('northHigh', [9, 2], [11, 1], [[-1.83, 2.86, -r]]),
  link('northLowIn', [8, 3], [10, 0], [[0.52, northReturnY, -r]]),
  link('northLowOut', [10, 2], [11, 3], [[-1.83, northReturnY, -r]]),
  link('manifoldFeed', [11, 2], [14, 0]),
  link('northClimb', [14, 1], [15, 3]),
  link('westCorner', [15, 2], [16, 0], [[westX, westHeaderY, -r]]),
  link('loopRiser', [16, 1], [17, 3]),
  link('corniceRun', [17, 0], [18, 2]),
  checkedMain('westBridge', [18, 3], [19, 1], checkUpper, checkLower, {
    approach: checkLower,
    outlet: postCheck.exhaust,
    selector: 'westShuttle',
    backwards: true
  }),
  link('galleryReturn', [19, 2], [20, 0]),
  link('loopReturn', [20, 1], [16, 3]),
  link('westHead', [16, 2], [21, 0]),
  link('farDrop', [21, 3], [22, 1]),
  link('counterReturn', [22, 0], [12, 2]),
  link('westDrop', [12, 3], [13, 1]),
  link('delivery', [13, 3], null)
];

type DirectedSpan = { path: PipePath; reverse: boolean; length: number; end: number; pressureMask: number };
export interface DispatchTrace {
  complete: boolean;
  segments: DirectedSpan[];
  distance: number;
  joints: number;
  pipes: number;
  stop: string | null;
}
type Edge = { pipe: number; reverse: boolean };
const connected = new Map<number, Edge>();
for (const [i, pipe] of mainPipes.entries()) {
  if (pipe.a) connected.set(pipe.a[0] * 4 + pipe.a[1], { pipe: i, reverse: false });
  if (pipe.b) connected.set(pipe.b[0] * 4 + pipe.b[1], { pipe: i, reverse: true });
}
const jointIndex = new Map(postalJoints.map((joint, i) => [joint.id, i]));
function traceLine(states: ArrayLike<number>, collect: boolean, order?: number[]): DispatchTrace {
  const trace: DispatchTrace = { complete: false, segments: [], distance: 0, joints: 0, pipes: 0, stop: null };
  let pipe = 0,
    reverse = false;
  function span(path: PipePath, back: boolean) {
    if (!collect) return;
    const length = path.getLength();
    trace.distance += length;
    trace.segments.push({ path, reverse: back, length, end: trace.distance, pressureMask: trace.joints });
  }
  while (!(trace.pipes & (1 << pipe))) {
    const link = mainPipes[pipe];
    trace.pipes |= 1 << pipe;
    const relief = link.relief;
    if (relief && reverse === relief.backwards) {
      span(relief.approach, reverse);
      span(relief.outlet, false);
      trace.stop = relief.selector;
      return trace;
    }
    span(link.curve, reverse);
    const socket = reverse ? link.a : link.b;
    if (!socket) {
      trace.complete = pipe === mainPipes.length - 1 && !reverse;
      return trace;
    }
    const [i, entry] = socket,
      joint = postalJoints[i];
    let angle = states[i];
    trace.stop = joint.id;
    if (angle === 4) return trace;
    let [a, b] = openings(joint, angle);
    if (entry !== a && entry !== b) {
      if (!joint.paired) return trace;
      angle = (angle + 2) & 3;
      [a, b] = openings(joint, angle);
    }
    const back = entry === b,
      edge = connected.get(i * 4 + (back ? a : b));
    if (order && !(trace.joints & (1 << i))) order.push(i);
    trace.joints |= 1 << i;
    span(joint.paths[angle], back);
    if (!edge) return trace;
    pipe = edge.pipe;
    reverse = edge.reverse;
  }
  return trace;
}
function readDetents(read: PostRead, states: Uint8Array) {
  let changed = false;
  for (let i = 0; i < states.length; i++) {
    const value = read(postalJoints[i].id);
    const state = Number.isInteger(value) && value >= 0 && value < 4 ? value : 4;
    if (states[i] !== state) {
      states[i] = state;
      changed = true;
    }
  }
  return changed;
}
const traceStates = new Uint8Array(postalJoints.length).fill(4);
let cached: DispatchTrace | null = null;
export function dispatchTrace(read: PostRead) {
  const changed = readDetents(read, traceStates);
  if (changed || !cached) cached = traceLine(traceStates, true);
  return cached;
}
export const dispatchConnected = (read: PostRead) => dispatchTrace(read).complete;
const routes: { detents: number[]; order: number[]; length: number }[] = [];
function period(j: PostalJoint) {
  return j.straight || j.paired ? 2 : 4;
}
function discover(detents: number[]) {
  const trace = traceLine(detents, false);
  if (trace.complete) {
    const order: number[] = [];
    const route = traceLine(detents, true, order);
    routes.push({ detents: detents.slice(), order, length: route.distance });
    return;
  }
  const stop = trace.stop === null ? undefined : jointIndex.get(trace.stop);
  if (stop === undefined || detents[stop] !== 4) return;
  const count = period(postalJoints[stop]);
  for (let i = 0; i < count; i++) {
    detents[stop] = i;
    discover(detents);
  }
  detents[stop] = 4;
}
discover(postalJoints.map(() => 4));
export const postWorkingLength = Math.max(...routes.map((route) => route.length));
const hintStates = new Uint8Array(postalJoints.length).fill(255);
let lastHint: { id: string; target: number } | null = null;
export function dispatchHint(read: PostRead) {
  if (!readDetents(read, hintStates)) return lastHint;
  lastHint = null;
  if (hintStates.includes(4)) return null;
  let best = Infinity;
  for (const route of routes) {
    let cost = 0,
      first = -1,
      next = 0;
    for (const i of route.order) {
      const turns = period(postalJoints[i]);
      const current = hintStates[i],
        target = route.detents[i];
      const cw = (target - current + 4) % turns,
        ccw = (current - target + 4) % turns;
      const steps = Math.min(cw, ccw);
      if (steps && first < 0) {
        first = i;
        next = (current + (cw <= ccw ? 1 : 3)) & 3;
      }
      cost += steps;
    }
    if (cost >= best) continue;
    best = cost;
    lastHint = first < 0 ? null : { id: postalJoints[first].id, target: next };
  }
  return lastHint;
}

const feedBendExitDistance = incomingMail[0] - r - postBend + (Math.PI * postBend) / 2;
export const inletSightStart = feedBendExitDistance + (postSender[1] - 0.272 - incomingMail[1] - postBend);
export const inletSightEnd = inletSightStart + 0.638;
export const senderDistance = inletSightStart + 0.272;
export function distanceFraction(phase: number) {
  const t = Math.max(0, Math.min(1, (phase - 0.06) / 0.89)),
    ramp = 0.09;
  if (t < ramp) return (t * t) / (2 * ramp * (1 - ramp));
  if (t > 1 - ramp) return 1 - ((1 - t) * (1 - t)) / (2 * ramp * (1 - ramp));
  return (t - ramp / 2) / (1 - ramp);
}
export const capsuleVisible = (trace: DispatchTrace, phase: number) =>
  trace.complete && distanceFraction(phase) * trace.distance + capsuleHalfLength > inletSightStart;
export function sampleDispatchDistance(
  trace: DispatchTrace,
  distance: number,
  position: Vector3,
  tangent: Vector3
) {
  const travel = Math.min(trace.distance, Math.max(0, distance));
  let previousMask = 0;
  for (const span of trace.segments) {
    if (travel <= span.end) {
      const u = Math.max(0, Math.min(1, 1 - (span.end - travel) / span.length));
      const t = span.reverse ? 1 - u : u;
      span.path.getPointAt(t, position);
      span.path.getTangentAt(t, tangent);
      if (span.reverse) tangent.negate();
      return u < 0.5 ? previousMask : span.pressureMask;
    }
    previousMask = span.pressureMask;
  }
  position.set(...incomingMail);
  tangent.set(-1, 0, 0);
  return previousMask;
}
export function sampleCapsule(trace: DispatchTrace, phase: number, position: Vector3, tangent: Vector3) {
  if (!trace.complete) {
    position.set(...incomingMail);
    tangent.set(-1, 0, 0);
    return;
  }
  sampleDispatchDistance(trace, distanceFraction(phase) * trace.distance, position, tangent);
}
