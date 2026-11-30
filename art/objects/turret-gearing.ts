import type { Builder } from '../../src/geometry';
import type { Control, ReadControl, Words, XYZ } from '../../src/objects/types';
import { circle, solid, tau, type Point2 } from '../era-craft';

export const pitchUnit = 0.023;
export const gearModule = 2 * pitchUnit;
export const gearZ = -2.34;
export const axisZ: XYZ = [0, 0, 1];
const origin: Point2 = [-2.64, -2.0];
const pegLayout: Point2[] = [
  [30, 0],
  [66, 0],
  [66, 42],
  [36, 42],
  [36, 78],
  [90, 60],
  [90, 96],
  [126, 96],
  [6, -57],
  [66, -57],
  [126, -57]
];
const fixedLayout: Point2[] = [
  [0, 0],
  [36, 120],
  [144, 72]
];
const geometry = pegLayout.concat(fixedLayout);
export const pegCount = pegLayout.length;
export const fixedNames = ['powerWheel', 'clockWheel', 'strikeWheel'] as const;
const coordinate = ([x, y]: Point2): XYZ => [origin[0] + x * pitchUnit, origin[1] + y * pitchUnit, gearZ];
export const fixedPoints = fixedLayout.map(coordinate);
export const workingSeats = 8;
const letters = 'ABCDEFGH';
export const seats = pegLayout.map((coordinatePair, i) => ({
  point: coordinate(coordinatePair),
  label: (i < workingSeats
    ? ['Ось ' + letters[i], 'Spindle ' + letters[i]]
    : ['Стойка ' + (i - workingSeats + 1), 'Rack ' + (i - workingSeats + 1)]) as Words
}));

export const wheels = [
  { id: 'smallWheelOne', teeth: 12, start: 0, goal: 0 },
  { id: 'largeWheelOne', teeth: 24, start: 3, goal: 1 },
  { id: 'middleWheel', teeth: 18, start: 9, goal: 2 },
  { id: 'smallWheelTwo', teeth: 12, start: 4, goal: 3 },
  { id: 'largeWheelTwo', teeth: 24, start: 5, goal: 4 },
  { id: 'smallWheelThree', teeth: 12, start: 6, goal: 5 },
  { id: 'largeWheelThree', teeth: 24, start: 10, goal: 6 },
  { id: 'strikeIdler', teeth: 12, start: 8, goal: 7 }
];
const namesBySize: Record<number, Words> = {
  12: ['Малая шестерня', 'Small gear'],
  18: ['Средняя шестерня', 'Medium gear'],
  24: ['Большая шестерня', 'Large gear']
};
export const controls: Control[] = wheels.map((wheel) => ({
  id: wheel.id,
  label: namesBySize[wheel.teeth],
  point: seats[wheel.start].point,
  axis: axisZ,
  step: 1,
  radius: wheel.teeth * pitchUnit,
  min: 0,
  max: pegCount - 1,
  start: wheel.start,
  goal: wheel.goal,
  voice: 'gear'
}));
const wheelIndex = new Map(wheels.map((wheel, i) => [wheel.id, i]));
export const bodyTeeth = [18, 18, 18, ...wheels.map((wheel) => wheel.teeth)];
const squaredDistances = geometry.map(([x, y]) => geometry.map(([xx, yy]) => (x - xx) ** 2 + (y - yy) ** 2));
const size = (teeth: number) => teeth / 6 - 1;
const toothCount = (size: number) => (size + 1) * 6;
const insertionClearance = (1.72 * gearModule + 0.012) / pitchUnit;
function fits(a: number, teethA: number, b: number, teethB: number) {
  const distanceSquared = squaredDistances[a][b],
    mesh = teethA + teethB;
  return distanceSquared === mesh * mesh || distanceSquared > (mesh + insertionClearance) ** 2;
}
const fixedFit = pegLayout.map((unused, peg) => [
  false,
  ...[12, 18, 24].map((teeth) => fixedLayout.every((point, i) => fits(peg, teeth, pegCount + i, 18)))
]);
const blockedMasks = pegLayout.map((unused, peg) => [
  [],
  ...[12, 18, 24].map((teeth) =>
    pegLayout.map((point, other) => {
      let mask = 0;
      for (let n = 1; n <= 3; n++) if (!fits(peg, teeth, other, toothCount(n))) mask |= 1 << n;
      return mask;
    })
  )
]);
export function canOccupy(id: string, peg: number, read: ReadControl) {
  const index = wheelIndex.get(id);
  if (index === undefined || !Number.isInteger(peg) || peg < 0 || peg >= pegCount) return false;
  const n = size(wheels[index].teeth);
  if (!fixedFit[peg][n]) return false;
  for (let other = 0; other < wheels.length; other++) {
    if (other === index) continue;
    const seat = read(wheels[other].id);
    if (seat >= 0 && blockedMasks[peg][n][seat] & (1 << size(wheels[other].teeth))) return false;
  }
  return true;
}

export interface GearTrain {
  seats: number[];
  order: number[];
  parents: number[];
  axisAngle: number[];
  direction: number[];
  powered: boolean[];
  jammed: boolean;
  clock: boolean;
  bell: boolean;
}
const graphCache = new Map<number, GearTrain>();
const rootOrder = [0, 2, 1, ...wheels.map((w, i) => i + 3)];
export function transmission(read: ReadControl): GearTrain {
  let key = 0;
  for (const w of wheels) key = key * (pegCount + 1) + (read(w.id) + 1);
  const cached = graphCache.get(key);
  if (cached) return cached;
  const bodySeats = [pegCount, pegCount + 1, pegCount + 2, ...wheels.map((w) => read(w.id))];
  const neighbors = bodySeats.map(() => [] as number[]);
  for (let i = 0; i < bodySeats.length; i++)
    for (let j = 0; j < i; j++) {
      const a = bodySeats[i],
        b = bodySeats[j];
      if (a < 0 || b < 0 || squaredDistances[a][b] !== (bodyTeeth[i] + bodyTeeth[j]) ** 2) continue;
      neighbors[i].push(j);
      neighbors[j].push(i);
    }
  const order: number[] = [],
    parents = bodySeats.map(() => -1),
    axisAngle = bodySeats.map(() => 0),
    direction = bodySeats.map(() => 0),
    powered = bodySeats.map(() => false);
  let jammed = false;
  for (const root of rootOrder) {
    if (direction[root] || bodySeats[root] < 0) continue;
    const first = order.length;
    order.push(root);
    direction[root] = 1;
    powered[root] = root === 0;
    for (let head = first; head < order.length; head++) {
      const current = order[head];
      for (const next of neighbors[current]) {
        if (direction[next]) {
          if (root === 0 && direction[next] === direction[current]) jammed = true;
          continue;
        }
        const a = geometry[bodySeats[current]],
          b = geometry[bodySeats[next]];
        parents[next] = current;
        direction[next] = -direction[current];
        powered[next] = powered[current];
        axisAngle[next] = Math.atan2(b[1] - a[1], b[0] - a[0]);
        order.push(next);
      }
    }
  }
  const result = {
    seats: bodySeats,
    order,
    parents,
    axisAngle,
    direction,
    powered,
    jammed,
    clock: powered[1] && !jammed,
    bell: powered[2] && !jammed
  };
  if (graphCache.size >= 20) graphCache.delete(graphCache.keys().next().value);
  graphCache.set(key, result);
  return result;
}
export function outputRate(read: ReadControl) {
  const train = transmission(read);
  if (train.clock && train.bell) return 1;
  return train.clock || train.bell ? 0.5 : 0;
}
export function readClock(read: ReadControl): Words {
  const { clock, bell } = transmission(read);
  if (clock && bell)
    return ['Стрелки идут, молот бьёт в колокол.', 'The hands are moving and the bell is striking.'];
  if (clock)
    return ['Стрелки идут. Доведите вращение до колокола.', 'The hands are moving. Carry the drive to the bell.'];
  if (bell)
    return ['Бой работает. Соедините привод со стрелками.', 'The bell train is running. Connect the clock hands.'];
  return ['Начните у гири. Соседние зубья должны зацепиться.', 'Start at the weight. Adjacent teeth must mesh.'];
}

export function endOfDrive(train: GearTrain) {
  const root = (body: number) => {
    while (train.parents[body] >= 0) body = train.parents[body];
    return body;
  };
  const missingRoots = new Set([1, 2].filter((i) => !train.powered[i]).map(root));
  const carrying = train.order.filter((i) => train.powered[i] && i !== 1 && i !== 2);
  const parents = new Set(train.parents);
  const ends = carrying.filter((i) => !parents.has(i));
  let closest = Infinity,
    last = 0;
  for (const body of ends.length ? ends : carrying) {
    for (const other of train.order) {
      if (!missingRoots.has(root(other))) continue;
      const distance = Math.sqrt(squaredDistances[train.seats[body]][train.seats[other]]);
      const gap = distance - bodyTeeth[body] - bodyTeeth[other];
      if (gap < closest) {
        closest = gap;
        last = body;
      }
    }
  }
  return last;
}

const solution = new Uint8Array(pegCount);
for (const wheel of wheels) solution[wheel.goal] = size(wheel.teeth);
function encode(state: Uint8Array) {
  let code = 0;
  for (let i = 0; i < pegCount; i++) code |= state[i] << (2 * i);
  return code;
}
let advice: Map<number, number> | undefined;
function buildAdvice() {
  const first = encode(solution),
    queue = [first],
    seen = new Map([[first, -1]]);
  const state = new Uint8Array(pegCount);
  for (let head = 0; head < queue.length; head++) {
    const code = queue[head];
    for (let i = 0; i < pegCount; i++) state[i] = (code >> (2 * i)) & 3;
    for (let from = 0; from < pegCount; from++) {
      const toothSize = state[from];
      if (!toothSize) continue;
      state[from] = 0;
      for (let to = 0; to < pegCount; to++) {
        if (from === to || state[to] || !fixedFit[to][toothSize]) continue;
        const next = code - (toothSize << (2 * from)) + (toothSize << (2 * to));
        if (seen.has(next)) continue;
        const exclusions = blockedMasks[to][toothSize];
        let fits = true;
        for (let k = 0; k < pegCount; k++)
          if (exclusions[k] & (1 << state[k])) {
            fits = false;
            break;
          }
        if (!fits) continue;
        seen.set(next, to * pegCount + from);
        queue.push(next);
      }
      state[from] = toothSize;
    }
  }
  return seen;
}
export function shiftHint(read: ReadControl): { id: string; target: number } | null {
  let key = 0;
  for (const w of wheels) {
    const peg = read(w.id);
    if (peg < 0 || peg >= pegCount) return null;
    key |= size(w.teeth) << (2 * peg);
  }
  advice ??= buildAdvice();
  const move = advice.get(key);
  if (move === undefined || move < 0) return null;
  const target = move % pegCount,
    from = (move - target) / pegCount;
  return { id: wheels.find((w) => read(w.id) === from)!.id, target };
}
export function alignedAngle(parent: number, teethA: number, teethB: number, direction: number, previous: number) {
  const ideal = ((teethA + teethB) * direction + Math.PI * (teethB - 1) - teethA * parent) / teethB;
  const pitch = tau / teethB;
  return ideal - Math.round((ideal - previous) / pitch) * pitch;
}

function involute(radius: number, base: number) {
  const roll = Math.sqrt(Math.max(0, (radius / base) ** 2 - 1));
  return roll - Math.atan(roll);
}
export function toothOutline(teeth: number, module = gearModule): Point2[] {
  const pitch = (module * teeth) / 2,
    base = pitch * Math.cos(Math.PI / 9),
    root = pitch - 1.2 * module,
    tip = pitch + 0.86 * module,
    step = tau / teeth;
  const half = step * 0.225,
    inv = involute(pitch, base),
    width = (r: number) => half + inv - involute(r, base),
    w = width(base);
  const points: Point2[] = [
    [-step * 0.5, root],
    [-w - step * 0.029, root],
    [-w, base],
    [-half, pitch],
    [-width(tip), tip],
    [width(tip), tip],
    [half, pitch],
    [w, base],
    [w + step * 0.029, root]
  ];
  const outline: Point2[] = [];
  for (let i = 0; i < teeth; i++)
    for (const [a, r] of points) {
      const t = i * step + a;
      outline.push([r * Math.cos(t), r * Math.sin(t)]);
    }
  return outline;
}
function spokeWindows(x: number, y: number, r: number, count: number) {
  const holes: Point2[][] = [];
  for (let i = 0; i < count; i++) {
    const lo = ((i + 0.09) * tau) / count,
      hi = ((i + 0.91) * tau) / count,
      h: Point2[] = [];
    for (let j = 0; j <= 5; j++) {
      const a = lo + ((hi - lo) * j) / 5;
      h.push([x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75]);
    }
    for (let j = 4; j >= 0; j--) {
      const a = lo + 0.12 + ((hi - lo - 0.24) * j) / 4;
      h.push([x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3]);
    }
    holes.push(h.reverse());
  }
  return holes;
}
export function rim(
  a: Builder,
  point: XYZ,
  z: number,
  outer: number,
  inner: number,
  depth: number,
  material: string,
  sides = 26
) {
  const [x, y] = point;
  solid(a, circle(x, y, outer, sides), z - depth / 2, depth, material, [circle(x, y, inner, sides).reverse()]);
}
export function cog(a: Builder, point: XYZ, teeth: number, module: number, colour: string, loose = false) {
  const [x, y, z] = point,
    r = (teeth * module) / 2,
    depth = loose ? 0.078 : 0.095;
  const outline = toothOutline(teeth, module).map(([u, v]) => [x + u, y + v] as Point2);
  const hole = loose ? 0.058 : Math.min(0.057, r * 0.11);
  const holes = spokeWindows(x, y, r, teeth <= 12 ? 3 : teeth <= 18 ? 4 : 6);
  holes.push(circle(x, y, hole, 16).reverse());
  solid(a, outline, z - depth / 2, depth, colour, holes);
  const band = new a.T.RingGeometry(r * 0.784, r * 0.813, teeth + 12);
  a.mesh(band, loose ? 'trainEdge' : 'towerCopper', x, y, z + depth * 0.509);
  rim(a, point, z, Math.max(hole + 0.022, r * 0.228), hole, depth * 1.8, loose ? 'towerCopper' : 'towerFrame', 18);
  rim(
    a,
    point,
    z + depth * 0.8,
    Math.max(hole + 0.018, r * 0.184),
    hole,
    depth * 0.48,
    loose ? 'trainEdge' : 'towerGold',
    16
  );
  a.cyl(x + r * 0.857, y, z + depth * 0.54, 0.011, 0.011, 0.008, 'trainIvory', 7, Math.PI / 2);
}
