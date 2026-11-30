import * as T from 'three';
import type {
  Control,
  DiagnosticRun,
  HouseObject,
  InstrumentHandle,
  Pose,
  ReadControl,
  Words,
  XYZ
} from '../../src/objects/types';
import {
  allGardenSeats,
  atGardenGate,
  gardenLayouts,
  gardenMove,
  gardenNext,
  initialGarden,
  names,
  pathMasks,
  pitch,
  rackNames,
  racks,
  readGarden,
  validGarden,
  valuesFor,
  walkingDirections,
  walks,
  type GardenState
} from './trellis-layout';
import { archPoint, buildTrellis, gatePivot, gripPoint, keyPoint, latchPoint, winches } from './trellis-craft';

const origin: XYZ = [0.16, -4.79, -0.18],
  eye: XYZ = [0.07, 5.95, 4.3],
  look: XYZ = [0, 0.31, -0.18];
const rackLabels: Words[] = [
  ['Северный ряд', 'North row'],
  ['Южный ряд', 'South row'],
  ['Средняя аллея', 'Middle avenue']
];
const lampLabel: Words = ['Фонарь садовника', 'Gardener’s lantern'];
const stepLabel: Words[] = [
  ['На север', 'Roll north'],
  ['На восток', 'Roll east'],
  ['На юг', 'Roll south'],
  ['На запад', 'Roll west']
];
const offscreen: XYZ = [1000, 0, 0],
  up: XYZ = [0, 1, 0];
const canonical = initialGarden.slice() as GardenState;
let end = canonical;
for (let next = gardenNext(end); next; next = gardenNext(end)) end = gardenMove(end, next)!;
const start = valuesFor(initialGarden),
  goal = valuesFor(end);
const stateOf = (raw: number[]): GardenState => [raw[0], raw[1], raw[2]];
const bedPoint = (state: GardenState, tile: number, height: number): XYZ => {
  const [x, z] = gardenLayouts[state[0]].places[tile];
  return [x * pitch, height, z * pitch];
};
const lookupStep = (state: GardenState, id: string) => walks(state).find((option) => option.dir === id);
function stepPoint(state: GardenState, id: string): XYZ {
  const link = lookupStep(state, id);
  if (!link || state[2] === 2) return offscreen;
  const a = bedPoint(state, state[1], 0.2),
    b = bedPoint(state, link.tile, 0.2);
  return [a[0] + (b[0] - a[0]) * 0.71, 0.2, a[2] + (b[2] - a[2]) * 0.71];
}

const bellNote = (r: ReadControl) =>
  gardenLayouts[r('layout')].where[r('lanternSeat')] === 5 ? 698.46 : undefined;
const handles: InstrumentHandle[] = [
  {
    id: 'lampCart',
    label: lampLabel,
    kind: 'trace',
    tone: bellNote,
    point: (r) => bedPoint(readGarden(r), r('lanternSeat'), 0.56),
    targets: (r) => {
      const state = readGarden(r);
      return walks(state).map((w) => ({ value: w.tile, point: bedPoint(state, w.tile, 0.56) }));
    }
  },
  ...rackNames.flatMap((id, rack): InstrumentHandle[] => [
    { id, label: rackLabels[rack], kind: 'tap', point: () => winches[rack] },
    {
      id: id + 'Grip',
      label: rackLabels[rack],
      kind: 'drop',
      planeNormal: [0, 1, 0],
      point: (r) => gripPoint(rack, r(id + 'Offset')),
      targets: (r) => {
        const target = 1 - r(id + 'Offset');
        return [{ value: target, point: gripPoint(rack, target) }];
      }
    }
  ]),
  ...walkingDirections.map(
    (d, i): InstrumentHandle => ({
      id: d.id,
      label: stepLabel[i],
      kind: 'tap',
      tone: bellNote,
      available: (r) => !!lookupStep(readGarden(r), d.id),
      point: (r) => stepPoint(readGarden(r), d.id)
    })
  ),
  {
    id: 'gateLatch',
    label: ['Задвижка калитки', 'Gate bolt'],
    kind: 'tap',
    point: () => latchPoint,
    available: (r) => atGardenGate(readGarden(r)),
    tone: 442
  }
];

const controls: Control[] = names.map((id, i) => ({
  id,
  label: i === 1 ? lampLabel : ['Садовая каретка', 'Garden carriage'],
  point: [-0.18, 0.21, 0.28],
  min: i < 3 || id.endsWith('Offset') ? 0 : -2,
  max: i === 0 ? gardenLayouts.length - 1 : i === 1 ? pathMasks.length - 1 : id.endsWith('Offset') ? 1 : 2,
  start: start[i],
  goal: goal[i],
  axis: [1, 0, 0],
  step: 0,
  voice: i === 2 ? 'bell' : 'wheel'
}));

function diagnostic(read: ReadControl): DiagnosticRun {
  const state = readGarden(read),
    [layout, tile, stage] = state,
    frame = gardenLayouts[layout];
  const target = stage === 0 ? 5 : 0,
    queue = [tile],
    visited = new Map<number, number>([[tile, -1]]);
  for (let i = 0; i < queue.length; i++)
    for (const link of walks([layout, queue[i], stage])) {
      if (!visited.has(link.tile)) {
        visited.set(link.tile, queue[i]);
        queue.push(link.tile);
      }
    }
  const [tx, tz] = frame.places[frame.slots[target]];
  const distance = (id: number) => {
    const [x, z] = frame.places[id];
    return Math.abs(tx - x) + Math.abs(tz - z);
  };
  const closest = queue.reduce(
    (best, candidate) => (distance(candidate) < distance(best) ? candidate : best),
    tile
  );
  const path: XYZ[] = [];
  for (let id = closest; id >= 0; id = visited.get(id)!) path.unshift(bedPoint(state, id, 0.27));
  const last = path[path.length - 1];
  if (frame.where[closest] === target) {
    path.push(
      target === 5 ? [archPoint[0], 0.78, archPoint[2]] : [latchPoint[0], latchPoint[1], latchPoint[2] + 0.12]
    );
  } else {
    const [x, z] = frame.places[closest];
    const dir = walkingDirections
      .filter((d) => Math.abs(tx - x - d.dx) + Math.abs(tz - z - d.dz) < distance(closest))
      .sort((a, b) => (pathMasks[closest] & b.out ? 1 : 0) - (pathMasks[closest] & a.out ? 1 : 0))[0];
    if (dir) {
      const reach = pathMasks[closest] & dir.out ? pitch * 0.48 : 0.4;
      path.push([last[0] + dir.dx * reach, 0.3, last[2] + dir.dz * reach]);
    } else path.push([last[0], 0.43, last[2]]);
  }
  const travel = (path.length - 1) * 0.38;
  return {
    duration: travel + 0.75,
    sample: (t) => {
      const index = Math.min(path.length - 2, Math.floor(t / 0.38)),
        a = path[index],
        b = path[index + 1],
        fraction = Math.min(1, t / 0.38 - index);
      return {
        point: [a[0] + (b[0] - a[0]) * fraction, a[1] + (b[1] - a[1]) * fraction, a[2] + (b[2] - a[2]) * fraction],
        stage: t < travel ? 'travel' : 'stop'
      };
    }
  };
}

const gateMatrix = new T.Matrix4();
function compoundGatePose(p: Pose, angle: number, pull: number) {
  const [x, , z] = gatePivot,
    cs = Math.cos(angle),
    sn = Math.sin(angle);
  gateMatrix.makeRotationY(angle);
  gateMatrix.setPosition(x * (1 - cs) - z * sn - cs * pull, 0, z * (1 - cs) + x * sn + sn * pull);
  p.matrix('gateLatch', gateMatrix);
}

function pose(p: Pose) {
  const state = readGarden(p.value),
    [index, cart, stage] = state,
    layout = gardenLayouts[index],
    home = gardenLayouts[0];
  const dragRack = p.drag ? rackNames.findIndex((id) => p.drag!.id === id + 'Grip') : -1;
  let offset = 0,
    dx = 0,
    dz = 0;
  if (dragRack >= 0 && p.drag) {
    const t = layout.flags & (1 << dragRack) ? -1 : 1;
    offset = t * T.MathUtils.clamp(t * p.drag.delta[dragRack === 2 ? 2 : 0], 0, pitch);
    if (dragRack === 2) dz = offset;
    else dx = offset;
  }
  const rides = (tile: number) =>
    dragRack >= 0 && (layout.where[tile] === 9 + dragRack || racks[dragRack].includes(layout.where[tile]));
  for (const tile of allGardenSeats) {
    const [x, z] = home.places[tile],
      riding = rides(tile);
    p.shift(
      'bed' + tile,
      (p.shown('bedX' + tile) - x) * pitch + (riding ? dx : 0),
      0,
      (p.shown('bedZ' + tile) - z) * pitch + (riding ? dz : 0)
    );
  }
  const ride = rides(cart),
    motion = p.act?.t ?? 3;
  const pass = p.act?.id === 'lampCart' || walkingDirections.some((d) => d.id === p.act?.id);
  const bounce = pass && motion < 0.42 ? 0.021 * Math.sin(motion * 35) * Math.exp(-motion * 8) : 0;
  p.shift(
    'lampCart',
    (p.shown('cartX') + 1) * pitch + (ride ? dx : 0),
    bounce,
    p.shown('cartZ') * pitch + (ride ? dz : 0)
  );
  for (const [rack, id] of rackNames.entries()) {
    const progress = p.shown(id + 'Offset'),
      d = rack === dragRack ? offset : 0,
      turn = (progress * pitch + d) / pitch;
    p.shift(id + 'Grip', rack === 2 ? 0 : progress * pitch + d, 0, rack === 2 ? progress * pitch + d : 0);
    p.turn(id, winches[rack], up, turn * 2.5);
  }
  for (const d of walkingDirections) {
    const dest = stepPoint(state, d.id),
      visible = dest !== offscreen && dragRack < 0;
    if (visible) p.shift(d.id, dest[0], 0.004 + 0.009 * (0.5 + 0.5 * Math.sin(p.time * 3.2)), dest[2]);
    p.visible(d.id, visible);
  }
  const atBell = layout.where[cart] === 5;
  const ring = atBell && pass && motion < 1.0 ? Math.sin(motion * 24) * 0.55 * Math.exp(-motion * 3.6) : 0;
  p.turn('garden-bell', [archPoint[0] + 0.03, 0.988, archPoint[2]], [1, 0, 0], ring);
  p.visible('arch-light', stage === 0);
  p.visible('arch-shade', stage !== 0);
  p.visible('gate-light', stage > 0);
  p.visible('gate-shade', stage === 0);
  const preview = Math.max(0, Math.min(1, p.shown('gateStage') - 1)) * (p.previewCover ?? 0);
  const open = Math.max(preview, T.MathUtils.smootherstep(p.phase, 0.12, 0.8));
  const pull = Math.max(preview, T.MathUtils.smootherstep(p.phase, 0, 0.23)) * 0.144;
  p.turn('gateLeaf', gatePivot, up, -1.88 * open);
  compoundGatePose(p, -1.88 * open, pull);
  p.visible('reward-key', !p.keyTaken);
  const d = p.diagnostic;
  p.visible('test-firefly', !!d);
  if (d)
    p.shift(
      'test-firefly',
      d.point[0],
      d.point[1] + (d.stage === 'stop' ? 0.06 * Math.abs(Math.sin(d.elapsed * 14)) : 0),
      d.point[2]
    );
  p.visible('latch-glint', atGardenGate(state) && stage === 1);
}

export const trellisMaze: HouseObject = {
  id: 'trellismaze',
  room: 'garden',
  revision: 'glasshouse-walks-1',
  name: ['Подвижные шпалеры', 'The sliding trellises'],
  goal: [
    'Сдвигайте ряды, чтобы провести фонарь по гравийной дорожке. Сначала позвоните в колокол справа, затем откройте калитку у ключа.',
    'Slide the beds to make a gravel path. Roll the lantern to the bell on the right, then to the key gate.'
  ],
  success: ['Ключ висит на крюке открытой калитки.', 'The key hangs inside the open gate.'],
  origin,
  eye,
  look,
  width: 7.65,
  height: 5.85,
  voice: 'wheel',
  completionSeconds: 1.42,
  pickup: { point: keyPoint, radius: 0.34 },
  practical: { point: [-pitch, 1.49, -2.06], power: 0.29, color: [1, 0.73, 0.46] },
  installation: {
    stations: [
      {
        id: 'gallery',
        label: ['Галерея садовника', 'Garden gallery'],
        eye,
        look,
        fov: 62,
        minHorizontalFov: 70,
        controls: handles.map((h) => h.id)
      }
    ],
    arrivalView: { eye: [-0.49, 2.73, 0.35], look: [keyPoint[0], keyPoint[1], keyPoint[2]], fov: 49 }
  },
  controls,
  isSolved: (r) => r('gateStage') === 2,
  validValues: validGarden,
  diagnose: diagnostic,
  instrument: {
    handles,
    apply: (raw, action) => {
      const next = gardenMove(stateOf(raw), action);
      return next ? valuesFor(next) : null;
    },
    next: (raw) => gardenNext(stateOf(raw))
  },
  build(kit) {
    buildTrellis(kit);
    kit.part('test-firefly', () => kit.a.ball(0, 0, 0, 0.048, 0.048, 0.048, 'trellisSignal', 8));
    kit.part('latch-glint', () =>
      kit.a.torus(
        latchPoint[0],
        latchPoint[1] + 0.095,
        latchPoint[2] + 0.059,
        0.057,
        0.012,
        'trellisSignal',
        -0.82
      )
    );
  },
  pose
};
