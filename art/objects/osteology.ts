import * as T from 'three';
import type { Builder } from '../../src/geometry';
import type {
  Control,
  HouseObject,
  Instrument,
  InstrumentHandle,
  Pose,
  ReadControl,
  Words,
  XYZ
} from '../../src/objects/types';
import { finish } from '../era-craft';
import { chapterKeyLength, drawWardKey } from './ward-key';
import { boneMaterials, drawBones, type Bones } from './human-bones';

type Specimen = { id: Bones; label: Words; joint: XYZ; holder: XYZ; incline: number };
const specimens: Specimen[] = [
  {
    id: 'spine',
    label: ['Позвоночник', 'Vertebral column'],
    joint: [0, 2.19, 0.156],
    holder: [-1.78, 2.636, 0.156],
    incline: -0.07
  },
  { id: 'pelvis', label: ['Таз', 'Pelvis'], joint: [0, 1.988, 0.16], holder: [1.72, 2.89, 0.16], incline: -0.14 },
  {
    id: 'ribcage',
    label: ['Грудная клетка', 'Rib cage'],
    joint: [0, 2.47, 0.271],
    holder: [-1.142, 2.94, 0.271],
    incline: 0.1
  },
  {
    id: 'skull',
    label: ['Череп с нижней челюстью', 'Skull and mandible'],
    joint: [0, 3.055, 0.259],
    holder: [1.074, 2.9, 0.259],
    incline: -0.13
  },
  {
    id: 'rightHumerus',
    label: ['Правая плечевая кость', 'Right humerus'],
    joint: [-0.384, 2.453, 0.155],
    holder: [1.73, 1.18, 0.155],
    incline: -0.24
  },
  {
    id: 'leftHumerus',
    label: ['Левая плечевая кость', 'Left humerus'],
    joint: [0.384, 2.453, 0.155],
    holder: [-1.12, 1.18, 0.155],
    incline: 0.16
  },
  {
    id: 'rightForearm',
    label: ['Правое предплечье', 'Right radius and ulna'],
    joint: [-0.461, 2.006, 0.159],
    holder: [1.08, 1.17, 0.159],
    incline: 0.16
  },
  {
    id: 'leftForearm',
    label: ['Левое предплечье', 'Left radius and ulna'],
    joint: [0.461, 2.006, 0.159],
    holder: [-1.1, 2.07, 0.159],
    incline: -0.17
  },
  {
    id: 'rightFemur',
    label: ['Правая бедренная кость', 'Right femur'],
    joint: [-0.162, 1.607, 0.182],
    holder: [-1.74, 2.03, 0.182],
    incline: -0.21
  },
  {
    id: 'leftFemur',
    label: ['Левая бедренная кость', 'Left femur'],
    joint: [0.162, 1.607, 0.182],
    holder: [1.72, 2.04, 0.182],
    incline: 0.22
  },
  {
    id: 'rightShin',
    label: ['Правая голень', 'Right tibia and fibula'],
    joint: [-0.155, 1.019, 0.168],
    holder: [1.1, 2.07, 0.168],
    incline: -0.13
  },
  {
    id: 'leftShin',
    label: ['Левая голень', 'Left tibia and fibula'],
    joint: [0.155, 1.019, 0.168],
    holder: [-1.72, 1.15, 0.168],
    incline: 0.14
  }
];
const latch = 'cabinetLatch',
  latchAt: XYZ = [0.593, 0.36, 0.264],
  latchStroke = -Math.PI * 0.48;
const plinthHeight = 0.594;
const travel = 0.147,
  drawAt: XYZ = [0, 0.355, 0.328],
  lid: XYZ = [0, 0.213, 0.251],
  latchLabel: Words = ['Рычаг выдвижного ящика', 'Specimen drawer lever'];
const byId = new Map(specimens.map((f, i) => [f.id, i]));
function knobAt(open: number): XYZ {
  const a = open * latchStroke,
    c = Math.cos(a),
    s = Math.sin(a),
    [x, y, z] = latchAt;
  return [x + 0.116 * c - 0.076 * s, y + 0.116 * s + 0.076 * c, z + 0.037];
}
const controls: Control[] = specimens.map((f) => ({
  id: f.id,
  label: f.label,
  min: 0,
  max: 1,
  start: 0,
  goal: 1,
  point: f.holder,
  axis: [0, 0, 0],
  step: 0,
  voice: 'wood'
}));
controls.push({
  id: latch,
  label: latchLabel,
  min: 0,
  max: 1,
  start: 0,
  goal: 1,
  point: knobAt(0),
  axis: [0, 0, 0],
  step: 0,
  voice: 'metal'
});
const l = specimens.length;
function joints(read: ReadControl) {
  return specimens.every((f) => read(f.id) === 1);
}
const handles: InstrumentHandle[] = specimens.map((f) => ({
  id: f.id,
  label: f.label,
  kind: 'drop',
  part: f.id,
  planeNormal: [0, 0, 1],
  point: (r) => (r(f.id) === 1 ? f.joint : f.holder),
  targets: (r) =>
    r(f.id) === 1
      ? [{ value: 0, point: f.holder }]
      : specimens.flatMap((s, i) => (r(s.id) ? [] : [{ value: i + 1, point: s.joint }]))
}));
handles.push({
  id: latch,
  label: latchLabel,
  kind: 'dial',
  point: (r) => knobAt(r(latch)),
  dial: { pivot: latchAt, axis: [0, 0, 1], detents: 4 },
  part: latch
});
const instrument: Instrument = {
  handles,
  apply(values, move) {
    if (values[l]) return null;
    if (move.id === latch) {
      if (move.target !== 1 || !specimens.every((_, i) => values[i] === 1)) return null;
      const next = values.slice();
      next[l] = 1;
      return next;
    }
    const i = byId.get(move.id as Bones);
    if (i === undefined || move.target !== (values[i] ? 0 : i + 1)) return null;
    const next = values.slice();
    next[i] = 1 - values[i];
    return next;
  },
  next(values) {
    if (values[l]) return null;
    const i = specimens.findIndex((_, index) => values[index] === 0);
    return i < 0 ? { id: latch, target: 1 } : { id: specimens[i].id, target: i + 1 };
  }
};

const wood = 'osteology-walnut',
  edge = 'osteology-ebonised',
  brass = 'osteology-brass',
  relief = 'osteology-patinated',
  steel = 'osteology-steel',
  velvet = 'osteology-velvet',
  linen = 'osteology-twill',
  drawerLining = 'osteology-morocco';
function cabinetMaterials(a: Builder) {
  boneMaterials(a);
  a.canvasMat(
    wood,
    256,
    144,
    (c, w, h) => {
      c.fillStyle = '#624346';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 88; j++) {
        c.strokeStyle = j % 3 ? 'rgba(44,26,33,.34)' : 'rgba(164,104,78,.39)';
        c.lineWidth = 0.6 + (j % 4) * 0.22;
        c.beginPath();
        for (let i = 0; i <= 32; i++) {
          const x = (i * w) / 32,
            y = (j * h) / 88 + 2.1 * Math.sin(i * 0.27 + j * 0.03) + 1.05 * Math.sin(i * 0.61 + j * 0.13);
          if (i) c.lineTo(x, y);
          else c.moveTo(x, y);
        }
        c.stroke();
      }
    },
    { roughness: 0.59, metalness: 0.075 }
  );
  a.canvasMat(
    velvet,
    196,
    196,
    (c, w, h) => {
      c.fillStyle = '#34404e';
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) {
        c.fillStyle = y % 9 ? 'rgba(112,107,111,.10)' : 'rgba(19,27,42,.20)';
        c.fillRect(0, y, w, 1);
      }
      for (let x = 0; x < w; x += 3) {
        c.fillStyle = 'rgba(14,25,43,.12)';
        c.fillRect(x, 0, 1, h);
      }
    },
    { roughness: 0.96 }
  );
  finish(a, edge, '#493138', 0.12, 0.59);
  finish(a, brass, '#cba372', 0.58, 0.43, 0.056);
  finish(a, relief, '#977254', 0.45, 0.55);
  finish(a, steel, '#72828f', 0.5, 0.54);
  finish(a, linen, '#513e4a', 0.035, 0.92);
  finish(a, drawerLining, '#613d4a', 0.025, 0.85);
}
function pin(a: Builder, x: number, y: number, z: number, r: number, metal = brass) {
  a.rod([x, y, z - 0.015], [x, y, z + 0.009], r, metal, undefined, 9);
}
function cradle(a: Builder, point: XYZ, half: number, wall = false) {
  const [x, y, z] = point,
    at = wall ? -0.052 : -0.097,
    tip = z - 0.035;
  const metal = wall ? relief : brass;
  pin(a, x, y, at + 0.015, wall ? 0.028 : 0.023, metal);
  a.rod([x, y, at], [x, y, tip - 0.012], 0.0084, metal, undefined, 7);
  for (const k of [-1, 1]) {
    a.rod([x, y, tip - 0.022], [x + k * half, y - 0.012, tip], 0.0055, metal, undefined, 6);
    a.rod([x + k * half, y - 0.012, tip], [x + k * half, y + 0.004, tip + 0.014], 0.0057, metal, 0.004, 6);
  }
}
function articulation(a: Builder, x: number, y: number, z: number, r: number, tilt = 0) {
  const contour = (t: number): XYZ => [x + Math.cos(t + tilt) * r, y + Math.sin(t + tilt) * r, z];
  const low = contour(1.5 * Math.PI);
  a.rod([x, y, -0.042], [x, y, z - 0.024], 0.0065, steel, undefined, 6);
  a.rod([x, y, z - 0.024], low, 0.0058, relief, undefined, 6);
  for (let i = 0; i < 6; i++)
    a.rod(
      contour(Math.PI * (0.91 + i * 0.195)),
      contour(Math.PI * (0.91 + (i + 1) * 0.195)),
      0.0045,
      relief,
      undefined,
      6
    );
}
function panel(a: Builder, center: number, width: number, material: string) {
  const lo = 0.485,
    hi = 3.376;
  a.box(center, (lo + hi) / 2, -0.18, width, hi - lo, 0.155, wood);
  a.box(center, (lo + hi) / 2, -0.093, width - 0.072, hi - lo - 0.075, 0.024, material);
  for (const k of [-1, 1]) {
    a.box(center + k * (width / 2 - 0.021), (lo + hi) / 2, -0.062, 0.042, hi - lo, 0.07, edge);
    a.box(center + k * (width / 2 - 0.047), (lo + hi) / 2, -0.053, 0.01, hi - lo - 0.056, 0.012, relief);
  }
  for (const y of [lo + 0.017, hi - 0.017]) {
    a.box(center, y, -0.054, width, 0.039, 0.061, wood);
    a.box(center, y + (y > 1 ? -0.027 : 0.027), -0.047, width - 0.057, 0.008, 0.014, relief);
  }
}
function plinth(a: Builder) {
  a.box(0, -plinthHeight + 0.041, -0.046, 4.208, 0.082, 0.668, edge);
  a.box(0, -plinthHeight + 0.095, -0.046, 4.164, 0.026, 0.627, wood);
  a.box(0, -0.279, -0.052, 4.05, 0.426, 0.54, wood);
  for (const [x, w] of [
    [-1.432, 0.985],
    [0, 1.63],
    [1.432, 0.985]
  ]) {
    a.box(x, -0.287, 0.226, w, 0.302, 0.024, edge);
    a.box(x, -0.287, 0.24, w - 0.065, 0.236, 0.019, wood);
  }
  a.box(0, -0.068, -0.046, 4.115, 0.064, 0.591, edge);
  a.box(0, -0.033, -0.046, 4.183, 0.018, 0.652, wood);
  a.box(0, -0.013, -0.046, 4.22, 0.026, 0.668, wood);
}
function woodwork(a: Builder) {
  const w = 2.055;
  plinth(a);
  for (const x of [-1.71, 1.71])
    for (const z of [-0.22, 0.12]) {
      a.lathe(
        x,
        0.0,
        z,
        [
          [0.077, 0],
          [0.089, 0.035],
          [0.085, 0.065],
          [0.056, 0.085],
          [0.065, 0.131],
          [0.084, 0.15],
          [0.07, 0.24]
        ],
        edge,
        10
      );
      a.cyl(x, 0.073, z, 0.07, 0.076, 0.012, relief, 10);
    }
  a.box(0, 0.153, -0.035, 2 * w + 0.06, 0.078, 0.53, edge);
  a.box(0, 0.199, -0.04, 2 * w + 0.013, 0.033, 0.53, wood);
  a.box(0, 0.453, -0.036, 2 * w + 0.043, 0.073, 0.53, wood);
  a.box(0, 0.492, -0.048, 2 * w + 0.069, 0.024, 0.55, relief);
  a.box(0, 0.331, -0.243, 2 * w, 0.247, 0.068, edge);
  for (const k of [-1, 1]) {
    a.box(k * 1.265, 0.324, -0.036, 1.555, 0.23, 0.443, wood);
    a.box(k * 1.265, 0.324, 0.19, 1.465, 0.17, 0.022, edge);
    a.box(k * 1.265, 0.324, 0.207, 1.411, 0.137, 0.014, wood);
  }
  panel(a, 0, 1.528, velvet);
  panel(a, -1.42, 1.26, linen);
  panel(a, 1.42, 1.26, linen);
  for (const k of [-1, 1]) {
    for (const y of [1.625, 2.485]) a.box(k * 1.42, y, -0.061, 1.13, 0.017, 0.092, wood);
    a.box(k * 1.421, 1.93, -0.063, 0.012, 2.78, 0.044, edge);
    for (const y of [1.1, 2.75]) {
      a.cyl(k * 0.777, y, -0.053, 0.022, 0.022, 0.107, brass, 9);
      a.box(k * 0.777, y, -0.059, 0.117, 0.072, 0.012, relief);
    }
    a.lathe(
      k * 2.047,
      0.45,
      -0.042,
      [
        [0.043, 0],
        [0.052, 0.024],
        [0.045, 0.11],
        [0.031, 0.15],
        [0.03, 2.68],
        [0.04, 2.74],
        [0.052, 2.79],
        [0.048, 2.91]
      ],
      wood,
      10
    );
    for (const y of [0.6, 3.22]) a.cyl(k * 2.047, y, -0.042, 0.04, 0.041, 0.021, brass, 10);
  }
  a.box(0, 3.397, -0.115, 4.15, 0.074, 0.25, wood);
  a.box(0, 3.442, -0.121, 4.199, 0.025, 0.27, edge);
  a.box(0, 3.428, 0.006, 4.131, 0.009, 0.014, brass);
  for (const x of [-1.92, -0.7, 0.7, 1.92]) for (const y of [0.57, 3.302]) pin(a, x, y, -0.05, 0.017);
  a.box(0, 1.865, -0.023, 0.018, 2.711, 0.024, steel);
  for (const f of specimens) {
    const clip = f.id === 'ribcage' ? 0.042 : f.id === 'pelvis' || f.id === 'skull' ? 0.048 : 0.024;
    cradle(a, f.joint, clip, true);
    cradle(a, f.holder, clip);
  }
  for (const side of [-1, 1]) {
    a.rod([0, 2.66, -0.025], [side * 0.329, 2.663, -0.03], 0.009, steel, undefined, 7);
    a.rod([side * 0.329, 2.663, -0.03], [side * 0.393, 2.436, -0.03], 0.008, steel, undefined, 6);
    a.rod([side * 0.391, 2.436, -0.03], [side * 0.488, 1.722, -0.03], 0.006, steel, undefined, 6);
    a.rod([side * 0.485, 1.733, -0.043], [side * 0.487, 1.732, 0.153], 0.008, relief, undefined, 7);
    a.rod([side * 0.167, 0.535, -0.052], [side * 0.172, 0.538, 0.165], 0.014, relief, undefined, 7);
    a.rod([0, 1.962, -0.031], [side * 0.135, 1.27, -0.03], 0.007, steel, undefined, 7);
    a.rod([side * 0.135, 1.27, -0.03], [side * 0.166, 0.539, -0.03], 0.006, steel, undefined, 7);
    articulation(a, side * 0.328, 2.663, 0.107, 0.039, side * 0.41);
    articulation(a, side * 0.411, 2.2, 0.125, 0.023, side * 0.14);
    articulation(a, side * 0.157, 1.948, 0.128, 0.039, side * 0.52);
    for (const condyle of [-1, 1]) articulation(a, side * 0.135 + condyle * 0.027, 1.286, 0.115, 0.023);
    a.box(side * 0.18, 0.504, 0.158, 0.173, 0.025, 0.309, edge);
  }
  drawBones(a, 'fixed');
  a.rod([latchAt[0], latchAt[1], 0.209], [latchAt[0], latchAt[1], 0.263], 0.07, brass, 0.064, 18);
  a.rod([0.6, 0.408, 0.208], [0.48, 0.466, 0.208], 0.009, relief, undefined, 7);
}
function tray(a: Builder) {
  a.box(0, 0.23, 0.04, 0.936, 0.034, 0.357, wood);
  a.box(0, 0.253, 0.041, 0.894, 0.012, 0.314, drawerLining);
  a.box(0, 0.339, 0.14, 0.87, 0.184, 0.032, edge);
  a.box(0, 0.339, 0.159, 0.824, 0.155, 0.018, drawerLining);
  for (const x of [-0.45, 0.45]) a.box(x, 0.278, 0.039, 0.028, 0.095, 0.37, wood);
  for (const x of [-0.153, 0.137]) {
    a.rod([x, 0.332, 0.17], [x, 0.332, 0.189], 0.006, brass, undefined, 6);
    a.rod([x, 0.33, 0.189], [x, 0.354, 0.189], 0.006, brass, undefined, 6);
  }
}
function front(a: Builder) {
  a.box(0, 0.33, 0.246, 0.96, 0.23, 0.038, wood);
  a.box(0, 0.33, 0.268, 0.906, 0.181, 0.015, edge);
  a.box(0, 0.331, 0.278, 0.862, 0.144, 0.012, wood);
  for (const x of [-0.092, 0.092]) a.rod([x, 0.333, 0.281], [x, 0.333, 0.31], 0.01, relief, undefined, 7);
  a.rod([-0.092, 0.333, 0.311], [0.092, 0.333, 0.311], 0.011, brass, undefined, 8);
  for (const x of [-0.342, 0.342])
    a.rod([x - 0.045, lid[1], lid[2]], [x + 0.045, lid[1], lid[2]], 0.014, brass, undefined, 8);
}
function latchHandle(a: Builder) {
  const p = knobAt(0);
  a.rod(latchAt, [p[0], p[1], p[2] - 0.012], 0.017, brass, 0.013, 9);
  a.ball(p[0], p[1], p[2], 0.023, 0.023, 0.025, edge, 8);
  a.rod(
    [latchAt[0], latchAt[1], latchAt[2] - 0.013],
    [latchAt[0], latchAt[1], latchAt[2] + 0.018],
    0.031,
    relief,
    undefined,
    10
  );
}
const transform = new T.Matrix4();
type LastHold = { id: string; x: number; y: number; at: number };
const hands = new WeakMap<Pose, LastHold>();
function heldBone(p: Pose) {
  let hold = hands.get(p);
  if (p.drag) {
    if (!hold) {
      hold = { id: '', x: 0, y: 0, at: 0 };
      hands.set(p, hold);
    }
    hold.id = p.drag.id;
    hold.x = p.drag.delta[0];
    hold.y = p.drag.delta[1];
    hold.at = p.time;
  } else if (hold && (p.reset || hold.at > p.time || p.time - hold.at > 0.31)) {
    hands.delete(p);
    hold = undefined;
  }
  return hold;
}
export const skeletonMount: HouseObject = {
  id: 'skeletonmount',
  room: 'anatomy',
  revision: 'articulated-cabinet-1',
  latches: true,
  name: ['Анатомический препарат', 'The articulated skeleton'],
  goal: [
    'Переносите кости из боковых держателей на стойку. Посмотрите, как головки входят в соседние суставы. Собрав скелет, поверните рычаг ящика.',
    'Move bones from the side racks to the stand. Follow how each head fits its neighbouring joint. When the skeleton is complete, turn the drawer lever.'
  ],
  success: ['Ключ показался в выдвинувшемся ящике.', 'The key is in the open drawer.'],
  working: ['Засов освободил пружину ящика.', 'The bolt released the drawer spring.'],
  blocked: () => [
    'Посмотрите на изгиб кости и на ширину сустава.',
    'Follow the curve of the bone and the width of the joint.'
  ],
  origin: [0, -6 + plinthHeight, -4.4],
  eye: [0, 2.075, 4.66],
  look: [0, 1.81, 0.085],
  width: 4.48,
  height: 3.72,
  voice: 'wood',
  completionSeconds: 1.22,
  practical: { point: [-0.92, 3.36, 0.61], power: 0.41, color: [1, 0.79, 0.61] },
  controls,
  instrument,
  pickup: { point: drawAt, radius: 0.238 },
  isSolved: (r) => r(latch) === 1,
  validValues: (r) => controls.every((c) => r(c.id) === 0 || r(c.id) === 1) && (!r(latch) || joints(r)),
  build({ a, part }) {
    cabinetMaterials(a);
    part('frame', () => woodwork(a));
    for (const f of specimens) part(f.id, () => drawBones(a, f.id));
    part('drawer', () => tray(a));
    part('fallfront', () => front(a));
    part(latch, () => latchHandle(a));
    part('interlock', () => a.rod([0.446, 0.426, 0.22], [0.58, 0.426, 0.22], 0.012, brass, undefined, 8));
    part('reward-key', () =>
      drawWardKey(a, [drawAt[0], drawAt[1], drawAt[2] - travel], chapterKeyLength.anatomy, -0.1)
    );
  },
  pose(p) {
    const hold = heldBone(p),
      decay = hold ? Math.exp(-23 * (p.time - hold.at)) : 0;
    let seated = 0;
    for (const f of specimens) {
      const t = T.MathUtils.clamp(p.shown(f.id), 0, 1),
        out = 1 - t,
        a = out * f.incline,
        c = Math.cos(a),
        s = Math.sin(a);
      const hand = hold?.id === f.id ? hold : undefined;
      const [x, y, z] = f.joint,
        h = f.holder,
        arc = 0.15 * Math.sin(Math.PI * t),
        lift = hand?.id ? decay * 0.167 : 0;
      transform.makeRotationZ(a);
      transform.setPosition(
        x + (h[0] - x) * out - x * c + y * s + (hand?.x ?? 0) * decay,
        y + (h[1] - y) * out - x * s - y * c + (hand?.y ?? 0) * decay,
        (h[2] - z) * out + Math.max(lift, arc)
      );
      p.matrix(f.id, transform);
      seated += t;
    }
    p.shift('interlock', -0.079 * T.MathUtils.smoothstep(seated, specimens.length - 1, specimens.length), 0, 0);
    p.turn(latch, latchAt, [0, 0, 1], latchStroke * p.shown(latch));
    const t = T.MathUtils.smootherstep(p.phase, 0.16, 0.94),
      hinge = T.MathUtils.smootherstep(p.phase, 0.025, 0.65);
    p.turn('fallfront', lid, [1, 0, 0], hinge * 1.5);
    p.shift('drawer', 0, 0, t * travel);
    p.shift('reward-key', 0, 0, t * travel);
    p.visible('reward-key', !p.keyTaken && p.phase > 0.22);
  }
};
