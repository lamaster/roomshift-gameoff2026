import { Matrix4, MathUtils } from 'three';
import type { Builder } from '../../src/geometry';
import type { DiagnosticRun, HouseObject, Pose, ReadControl, XYZ } from '../../src/objects/types';
import { finish, ribbon, solid, type Point2 } from '../era-craft';
import { random } from '../../src/materials';
import { drawWardKey } from './ward-key';
import {
  boltAt,
  boltStroke,
  controls,
  coverage,
  instrument,
  position,
  profiles,
  rowHeight,
  slotMasks,
  snapshot,
  toothX,
  valid
} from './exhibition-layout';

const enamel = 'vault-midnight',
  iron = 'vault-gunmetal',
  inset = 'vault-recess',
  brass = 'vault-cast-brass';
const edge = 'vault-burnished',
  steel = 'vault-nickel',
  velvet = 'vault-velvet',
  ceramic = 'vault-ivory';
const lamp = 'vault-champagne',
  gleam = 'vault-glass-edge',
  black = 'vault-handle';
const key: XYZ = [-0.04, 2.695, -0.24],
  hinge: XYZ = [1.108, 0, 0.238];
const lever = 'vaultBolt';
const smooth = (value: number, min: number, max: number) => MathUtils.smoothstep(value, min, max);

function finishes(a: Builder) {
  finish(a, iron, '#434657', 0.5, 0.52, 0.085);
  finish(a, inset, '#242535', 0.2, 0.68, 0.045);
  finish(a, brass, '#ae7d41', 0.61, 0.43, 0.13);
  finish(a, edge, '#edc485', 0.69, 0.3, 0.19);
  finish(a, steel, '#b3bdcb', 0.66, 0.32, 0.16);
  finish(a, velvet, '#78364c', 0.035, 0.92, 0.12);
  finish(a, ceramic, '#eddbc1', 0.11, 0.5, 0.21);
  finish(a, lamp, '#f8d092', 0.24, 0.44, 0.82);
  finish(a, gleam, '#b3bdcb', 0.4, 0.4, 0.15);
  finish(a, black, '#3a2b30', 0.12, 0.38, 0.075);
  if (!a.mats.has(enamel)) {
    const rng = random(78518);
    const m = a.canvasMat(
      enamel,
      240,
      128,
      (ctx, w, h) => {
        const gradient = ctx.createLinearGradient(0, 0, w * 0.72, h);
        gradient.addColorStop(0, '#586177');
        gradient.addColorStop(0.37, '#41485b');
        gradient.addColorStop(0.68, '#343a4d');
        gradient.addColorStop(1, '#555367');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 620; i++) {
          ctx.fillStyle = i % 2 ? 'rgba(212,201,182,.07)' : 'rgba(33,26,34,.12)';
          ctx.fillRect(rng() * w, rng() * h, rng() * 3 + 0.18, 0.7);
        }
      },
      { roughness: 0.45, metalness: 0.38 }
    );
    m.userData.spec = 0.46;
    m.userData.glow = 0.098;
  }
}
function chamfer(
  a: Builder,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  depth: number,
  bevel: number,
  mat: string
) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2,
    v = Math.min(w * 0.45, h * 0.45, bevel);
  solid(
    a,
    [
      [l + v, b],
      [r - v, b],
      [r, b + v],
      [r, t - v],
      [r - v, t],
      [l + v, t],
      [l, t - v],
      [l, b + v]
    ],
    z,
    depth,
    mat
  );
}
function stud(a: Builder, x: number, y: number, z: number, size = 0.018) {
  a.cyl(x, y, z, size, size * 0.94, 0.014, edge, 8, Math.PI / 2);
  a.box(x, y, z + 0.009, size * 1.13, size * 0.19, 0.005, iron, 0, 0, 0.56);
}
function archStrip(
  a: Builder,
  centerY: number,
  width: number,
  lift: number,
  z: number,
  thickness: number,
  depth: number,
  mat: string
) {
  const outer: Point2[] = [],
    inner: Point2[] = [];
  for (let i = 0; i <= 20; i++) {
    const angle = (Math.PI * i) / 20,
      s = Math.sin(angle),
      c = Math.cos(angle);
    outer.push([c * width, centerY + s * lift]);
    inner.push([c * (width - thickness), centerY + s * (lift - thickness)]);
  }
  solid(a, [...outer, ...inner.reverse()], z, depth, mat);
}
function housing(a: Builder) {
  const half = 1.22;
  for (const x of [-0.94, 0.94])
    for (const z of [-0.36, 0.13]) {
      a.lathe(
        x,
        0.008,
        z,
        [
          [0.129, 0],
          [0.133, 0.04],
          [0.103, 0.055],
          [0.09, 0.11],
          [0.117, 0.167]
        ],
        iron,
        12
      );
      a.cyl(x, 0.053, z, 0.127, 0.122, 0.021, brass, 12);
    }
  chamfer(a, 0, 0.232, -0.545, 2.54, 0.171, 0.83, 0.052, iron);
  a.box(0, 0.326, -0.147, 2.49, 0.043, 0.8, brass);
  a.box(0, 1.675, -0.484, 2.356, 2.69, 0.135, iron);
  a.box(0, 1.72, -0.409, 2.209, 2.55, 0.052, velvet);
  for (const x of [-half, half]) {
    a.box(x, 1.63, -0.112, 0.153, 2.6, 0.761, enamel);
    a.box(x, 1.69, 0.253, 0.172, 2.49, 0.05, brass);
    a.box(x, 1.69, 0.286, 0.105, 2.4, 0.023, enamel);
    for (const y of [0.5, 1.31, 2.83]) stud(a, x + Math.sign(x) * 0.028, y, 0.309, 0.022);
  }
  a.box(0, 0.408, -0.026, 2.284, 0.114, 0.551, iron);
  a.box(0, 2.332, -0.135, 2.216, 0.062, 0.496, brass);
  a.box(0, 2.37, -0.14, 2.174, 0.025, 0.484, velvet);
  const crown: Point2[] = [
    [-1.297, 2.924],
    [-1.297, 3.02],
    [-0.998, 3.025],
    [-0.892, 3.083],
    [-0.555, 3.202],
    [-0.236, 3.256],
    [0.236, 3.256],
    [0.555, 3.202],
    [0.892, 3.083],
    [0.998, 3.025],
    [1.297, 3.02],
    [1.297, 2.924]
  ];
  solid(a, crown, -0.507, 0.76, iron);
  a.box(0, 2.954, -0.106, 2.59, 0.046, 0.819, brass);
  archStrip(a, 2.965, 1.03, 0.237, 0.265, 0.035, 0.023, brass);
  for (const s of [-1, 1]) {
    ribbon(
      a,
      [
        [s * 0.038, 3.08, 0.262],
        [s * 0.19, 3.156, 0.262],
        [s * 0.276, 3.143, 0.262],
        [s * 0.32, 3.102, 0.262],
        [s * 0.473, 3.125, 0.262],
        [s * 0.646, 3.088, 0.262]
      ],
      0.012,
      edge,
      6
    );
    a.ball(s * 0.218, 3.153, 0.262, 0.032, 0.014, 0.013, edge, 7);
  }
  a.box(0, 3.105, 0.266, 0.098, 0.098, 0.026, edge, 0, 0, Math.PI / 4);
  a.box(0, 3.105, 0.286, 0.057, 0.057, 0.015, enamel, 0, 0, Math.PI / 4);
  for (const y of [0.68, 1.43, 2.6]) {
    a.cyl(hinge[0], y, hinge[2], 0.074, 0.074, 0.247, brass, 12);
    a.cyl(hinge[0], y - 0.132, hinge[2], 0.05, 0.048, 0.026, steel, 12);
    a.cyl(hinge[0], y + 0.137, hinge[2], 0.051, 0.05, 0.037, edge, 12);
  }
  a.box(-1.09, 0.666, 0.238, 0.136, 0.201, 0.165, iron);
  a.box(-1.082, 0.666, 0.34, 0.126, 0.177, 0.041, brass);
  const hook: XYZ = [key[0] - 0.014, key[1] + 0.171, -0.322];
  a.cyl(hook[0], hook[1], -0.367, 0.044, 0.048, 0.036, brass, 12, Math.PI / 2);
  ribbon(
    a,
    [
      [hook[0], hook[1], -0.355],
      [hook[0], hook[1] - 0.028, -0.274],
      [hook[0], hook[1] - 0.013, -0.223],
      [hook[0], hook[1] + 0.018, -0.217]
    ],
    0.013,
    edge,
    8
  );
  for (const x of [-0.72, 0.72]) a.box(x, 2.647, -0.361, 0.02, 0.486, 0.018, brass);
  a.box(0, 2.88, -0.357, 1.391, 0.019, 0.022, brass);
}
function doorLeaf(a: Builder) {
  chamfer(a, 0, 1.361, 0.096, 2.181, 1.852, 0.138, 0.064, iron);
  chamfer(a, 0, 1.363, 0.239, 2.124, 1.79, 0.034, 0.045, brass);
  chamfer(a, 0, 1.36, 0.277, 2.058, 1.728, 0.031, 0.034, enamel);
  for (const x of [-1.042, 1.042]) {
    a.box(x, 2.577, 0.16, 0.117, 0.697, 0.164, iron);
    a.box(x, 2.568, 0.248, 0.047, 0.677, 0.024, edge);
  }
  for (const sign of [-1, 1]) {
    const side = sign * 0.908;
    const wing: Point2[] = [
      [sign * 1.04, 2.23],
      [sign * 0.578, 2.23],
      [sign * 0.715, 2.36],
      [sign * 0.776, 2.64],
      [sign * 1.04, 2.82]
    ];
    solid(a, wing, 0.118, 0.136, enamel);
    ribbon(
      a,
      [
        [sign * 0.592, 2.25, 0.264],
        [sign * 0.737, 2.378, 0.264],
        [sign * 0.797, 2.657, 0.264],
        [sign * 0.998, 2.808, 0.264]
      ],
      0.013,
      edge,
      7
    );
    a.box(side, 2.475, 0.268, 0.054, 0.054, 0.019, brass, 0, 0, Math.PI / 4);
    a.rod([sign * 0.996, 2.573, 0.27], [sign * 0.841, 2.692, 0.27], 0.01, gleam, undefined, 5);
  }
  archStrip(a, 2.694, 1.096, 0.241, 0.12, 0.113, 0.141, iron);
  archStrip(a, 2.687, 0.991, 0.209, 0.266, 0.027, 0.018, brass);
  for (const x of [-0.648, -0.386, -0.138, 0.138, 0.386, 0.648]) {
    const upper = 2.691 + 0.199 * Math.sqrt(1 - (x / 0.981) ** 2),
      lower = Math.abs(x) > 0.6 ? 2.31 : 2.256;
    a.rod([x, lower, 0.194], [x, upper, 0.194], 0.012, steel, 0.012, 8);
    a.cyl(x, upper - 0.015, 0.194, 0.024, 0.018, 0.042, brass, 8);
    a.cyl(x, lower + 0.019, 0.194, 0.018, 0.025, 0.041, brass, 8);
  }
  for (const xx of [-0.93, 0.93]) for (const yy of [0.513, 2.19]) stud(a, xx, yy, 0.322, 0.022);
  for (const yy of [2.274, 0.926, 0.478]) {
    a.box(0, yy, 0.314, 1.922, 0.024, 0.013, brass);
    for (const x of [-0.91, 0.91]) a.box(x, yy, 0.327, 0.05, 0.05, 0.02, edge, 0, 0, Math.PI / 4);
  }
}
function track(a: Builder, row: number) {
  const y = rowHeight[row],
    mask = slotMasks[row];
  chamfer(a, 0, y, 0.311, 1.817, 0.24, 0.025, 0.052, iron);
  chamfer(a, 0, y, 0.34, 1.758, 0.209, 0.014, 0.045, brass);
  chamfer(a, 0, y, 0.357, 1.694, 0.158, 0.009, 0.034, inset);
  for (const sign of [-1, 1]) {
    a.rod(
      [-0.8, y + sign * 0.065, 0.369],
      [0.8, y + sign * 0.065, 0.369],
      0.009,
      sign > 0 ? steel : brass,
      undefined,
      7
    );
    stud(a, sign * 0.852, y, 0.365, 0.021);
  }
  for (let col = 0; col < 5; col++) {
    const x = toothX(col);
    if (mask & (1 << col)) {
      chamfer(a, x, y, 0.372, 0.118, 0.116, 0.014, 0.019, edge);
      chamfer(a, x, y, 0.391, 0.088, 0.091, 0.01, 0.013, inset);
      a.box(x, y + 0.077, 0.368, 0.066, 0.02, 0.011, ceramic);
    } else {
      a.cyl(x, y, 0.373, 0.033, 0.034, 0.012, iron, 10, Math.PI / 2);
      a.box(x, y, 0.386, 0.034, 0.006, 0.008, brass, 0, 0, -0.7);
    }
  }
}
function returnRack(a: Builder) {
  chamfer(a, 0, 1.112, 0.311, 2.173, 0.399, 0.028, 0.041, black);
  profiles.forEach((profile, index) => {
    const span = profile.interval * 0.28,
      yTop = profile.rack[1] + 0.027;
    a.box(profile.rack[0], yTop, 0.346, span + 0.066, 0.064, 0.025, inset);
    for (const side of [-1, 1]) {
      const x = profile.rack[0] + side * profile.interval * 0.14,
        y = profile.rack[1] - 0.152 - 0.026 * index;
      a.box(x, y, 0.379, 0.075, 0.072, 0.034, iron);
      a.box(x, y, 0.399, 0.054, 0.043, 0.011, inset);
      a.box(x, y - 0.026, 0.404, 0.074, 0.01, 0.013, edge);
    }
  });
}
function comb(a: Builder, index: number) {
  const length = profiles[index].interval * 0.28,
    half = length / 2,
    reach = 0.152 + 0.026 * index;
  const metal = [edge, brass, steel][index],
    detail = [brass, edge, brass][index];
  const contour: Point2[] = [
    [-half - 0.035, 0.018],
    [-half - 0.022, 0.04],
    [-0.069, 0.026],
    [-0.042, 0.061],
    [0.043, 0.061],
    [0.071, 0.023],
    [half + 0.023, 0.039],
    [half + 0.035, 0.018],
    [half + 0.028, -0.006],
    [-half - 0.027, -0.006]
  ];
  solid(a, contour, -0.023, 0.044, metal);
  for (const s of [-1, 1]) {
    const x = s * half;
    const tipDepth = 0.402 - profiles[index].rack[2];
    a.rod([x, -0.004, 0.002], [x, -reach + 0.026, 0.002], 0.022, metal, 0.02, 8);
    a.rod([x, -reach + 0.026, 0.002], [x, -reach, tipDepth], 0.019, metal, 0.017, 8);
    a.box(x, -reach, tipDepth + 0.005, 0.051, 0.032, 0.031, detail);
    a.cyl(x, 0.011, 0.017, 0.035, 0.034, 0.014, detail, 12, Math.PI / 2);
  }
  a.cyl(0, 0.041, 0.033, 0.055, 0.061, 0.032, detail, 12, Math.PI / 2);
  a.cyl(0, 0.041, 0.058, 0.041, 0.046, 0.025, black, 12, Math.PI / 2);
  a.cyl(0, 0.041, 0.074, 0.026, 0.03, 0.012, metal, 10, Math.PI / 2);
  for (let i = 0; i <= index; i++) a.box((i - index * 0.5) * 0.018, 0.041, 0.083, 0.007, 0.022, 0.005, ceramic);
}
function bolt(a: Builder) {
  chamfer(a, -0.295, 0.665, 0.324, 1.4, 0.139, 0.042, 0.045, inset);
  for (const x of [-0.78, -0.09, 0.51]) {
    a.box(x, 0.665, 0.357, 0.075, 0.19, 0.052, iron);
    a.box(x, 0.665, 0.411, 0.087, 0.165, 0.05, brass);
    a.box(x, 0.73, 0.431, 0.087, 0.022, 0.047, edge);
  }
  a.box(0.235, 0.665, 0.439, 0.22, 0.018, 0.016, steel);
  a.rod([0.117, 0.665, 0.442], [0.344, 0.665, 0.442], 0.01, edge, undefined, 6);
  a.rod([0.344, 0.665, 0.442], [0.29, 0.705, 0.442], 0.01, edge, undefined, 6);
  a.rod([0.344, 0.665, 0.442], [0.29, 0.625, 0.442], 0.01, edge, undefined, 6);
}
function drawSlide(a: Builder) {
  const x = boltAt[0],
    y = boltAt[1];
  a.rod([-1.121, y, 0.378], [-0.114, y, 0.378], 0.048, steel, 0.052, 12);
  a.cyl(x, y, 0.425, 0.077, 0.091, 0.076, brass, 12, Math.PI / 2);
  a.cyl(x, y, 0.487, 0.055, 0.06, 0.055, edge, 12, Math.PI / 2);
  a.rod([x, y - 0.085, 0.523], [x, y + 0.085, 0.523], 0.047, black, 0.048, 12);
  for (const s of [-1, 1]) a.ball(x, y + s * 0.089, 0.523, 0.047, 0.025, 0.047, edge, 10);
}
type Motion = { seat: number; time: number; held: boolean; from: XYZ; now: XYZ };
const movement = new WeakMap<Pose, Motion[]>();
function combTravel(p: Pose, i: number): XYZ {
  let pieces = movement.get(p);
  if (!pieces || p.reset) {
    pieces = profiles.map((item, j) => {
      const seat = p.value(item.id),
        point = position(j, seat);
      return { seat, time: p.time - 0.3, held: false, from: [...point], now: [...point] };
    });
    movement.set(p, pieces);
  }
  const state = pieces[i],
    id = profiles[i].id,
    seat = p.value(id),
    dest = position(i, seat);
  if (p.drag?.id === id) {
    state.held = true;
    state.now = [
      dest[0] + MathUtils.clamp(p.drag.delta[0], -2.5, 2.5),
      dest[1] + MathUtils.clamp(p.drag.delta[1], -1.7, 1.7),
      dest[2] + 0.103
    ];
  } else {
    if (state.seat !== seat || state.held) {
      state.from = [...state.now];
      state.seat = seat;
      state.held = false;
      state.time = p.time;
    }
    const t = smooth(p.time - state.time, 0, 0.184);
    for (let axis = 0; axis < 3; axis++) state.now[axis] = state.from[axis] + (dest[axis] - state.from[axis]) * t;
    state.now[2] += 0.091 * Math.sin(t * Math.PI);
  }
  return state.now;
}
const doorTransform = new Matrix4(),
  childTransform = new Matrix4();
function pose(p: Pose) {
  const swing = smooth(p.phase, 0.075, 0.94) * 1.43,
    c = Math.cos(swing),
    s = Math.sin(swing);
  doorTransform
    .makeRotationY(swing)
    .setPosition(hinge[0] * (1 - c) - hinge[2] * s, 0, hinge[2] * (1 - c) + hinge[0] * s);
  p.matrix('door', doorTransform);
  for (let i = 0; i < profiles.length; i++) {
    const v = combTravel(p, i),
      home = profiles[i].rack;
    p.matrix(
      profiles[i].id,
      childTransform.makeTranslation(v[0] - home[0], v[1] - home[1], v[2] - home[2]).premultiply(doorTransform)
    );
  }
  const values = snapshot(p.value),
    complete = coverage(values) === (slotMasks[0] | (slotMasks[1] << 5));
  let stroke = boltStroke * p.shown(lever);
  if (p.drag?.id === lever) stroke = MathUtils.clamp(p.drag.delta[0], 0, complete ? boltStroke : 0.043);
  if (p.diagnostic) stroke += 0.056 * Math.sin(Math.PI * smooth(p.diagnostic.elapsed, 0, 0.78));
  p.matrix(lever, childTransform.makeTranslation(stroke, 0, 0).premultiply(doorTransform));
  const occupied = coverage(values);
  for (let row = 0; row < 2; row++)
    for (let column = 0; column < 5; column++) {
      if (!(slotMasks[row] & (1 << column))) continue;
      const entered = !!(occupied & (1 << (row * 5 + column)));
      const knocking = p.diagnostic?.stage === 'stop' && p.diagnostic.detail === row * 5 + column;
      const lift = knocking ? 0.026 * Math.sin((p.diagnostic.elapsed - 0.68) * 24) : 0;
      p.matrix(
        'witness' + row + column,
        childTransform.makeTranslation(0, (entered ? 0.053 : 0) + lift, 0).premultiply(doorTransform)
      );
    }
  p.visible('reward-key', !p.keyTaken);
}
function probe(read: ReadControl): DiagnosticRun {
  const mask = coverage(snapshot(read));
  let first = -1;
  for (let i = 0; i < 10; i++)
    if (slotMasks[Math.floor(i / 5)] & (1 << (i % 5)) && !(mask & (1 << i))) {
      first = i;
      break;
    }
  const destination: XYZ =
    first < 0 ? [0.336, boltAt[1], 0.475] : [toothX(first % 5), rowHeight[Math.floor(first / 5)], 0.409];
  return {
    duration: 1.42,
    sample(elapsed) {
      const t = smooth(elapsed, 0, 0.68);
      const point: XYZ = [
        boltAt[0] + (destination[0] - boltAt[0]) * t,
        boltAt[1] + (destination[1] - boltAt[1]) * t,
        boltAt[2] + (destination[2] - boltAt[2]) * t
      ];
      return { point, stage: t >= 1 ? 'stop' : 'travel', detail: first };
    }
  };
}
export const exhibitionSafe: HouseObject = {
  id: 'exhibitionsafe',
  room: 'locksmith',
  revision: 'exhibition-combs-1',
  latches: true,
  origin: [0, -3.59, -2.92],
  eye: [-0.17, 1.92, 3.23],
  look: [0, 1.74, 0.14],
  width: 2.8,
  height: 3.42,
  name: ['Выставочный сейф', 'The exhibition safe'],
  goal: [
    'Совместите зубцы трёх гребёнок с гнёздами двух планок и отведите засов по стрелке.',
    'Fit the three combs across both rows of sockets, then slide the bolt along its arrow.'
  ],
  working: ['Засов вышел из скобы.', 'The bolt slides free.'],
  success: ['Дверца открылась. Снимите ключ с крючка.', 'The door is open. Lift the key from its hook.'],
  voice: 'metal',
  controls,
  instrument,
  diagnose: probe,
  completionSeconds: 1.4,
  practical: { point: [-0.49, 2.86, 0.36], power: 0.33, color: [1, 0.75, 0.51] },
  pickup: { point: key, radius: 0.25 },
  isSolved: (read) => read(lever) === 1,
  validValues: (read) => valid(snapshot(read)),
  build({ a, part }) {
    finishes(a);
    part('vaultCase', () => housing(a));
    part('door', () => {
      doorLeaf(a);
      track(a, 0);
      track(a, 1);
      returnRack(a);
      bolt(a);
    });
    part(lever, () => drawSlide(a));
    profiles.forEach((p, i) =>
      part(p.id, () => {
        const first = a.parts.length;
        comb(a, i);
        const m = new Matrix4().makeTranslation(...p.rack);
        for (let k = first; k < a.parts.length; k++) a.parts[k].m.premultiply(m);
      })
    );
    for (let row = 0; row < 2; row++)
      for (let col = 0; col < 5; col++)
        if (slotMasks[row] & (1 << col)) {
          part('witness' + row + col, () => {
            const x = toothX(col),
              y = rowHeight[row] - 0.088;
            a.box(x, y, 0.379, 0.06, 0.058, 0.019, iron);
            a.box(x, y - 0.006, 0.392, 0.037, 0.015, 0.011, ceramic);
          });
        }
    part('reward-key', () => drawWardKey(a, key, 0.52, -Math.PI * 0.47));
  },
  pose
};
