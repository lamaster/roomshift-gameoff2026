import { LatheGeometry, MathUtils, Matrix4, Vector2, Vector3 } from 'three';
import type { Builder } from '../../src/geometry';
import type { Control, HouseObject, Pose, ReadControl, XYZ } from '../../src/objects/types';
import { carriagePalette } from '../carriage-house';
import { place, ribbon, solid, tau, type Point2 } from '../era-craft';
import {
  gardenCanSet,
  gardenControls,
  gardenHint,
  gardenSolved,
  gardenValidValues,
  plantCarts,
  railSize
} from './garden-rails';
import { drawWardKey } from './ward-key';

const pitch = 1.5,
  side = railSize * pitch * 0.5,
  railTop = 0.085,
  dockOverrun = 0.67;
const iron = 'coachIron',
  timber = 'coachTimber',
  brass = 'coachBrass',
  shine = 'coachLip',
  wine = 'coachWine',
  steel = 'coachRail',
  leather = 'coachHarness',
  cushion = 'coachCushion';
const models = [
  { id: 'coupe', label: ['Бордовое купе', 'Claret brougham'], height: 1.91, paint: wine },
  { id: 'dogcart', label: ['Двуколка', 'Dogcart'], height: 1.07, paint: 'coachBuff' },
  { id: 'brake', label: ['Прогулочный брейк', 'Wagonette'], height: 1.25, paint: 'coachNavy' },
  { id: 'dray', label: ['Багажная фура', 'Luggage dray'], height: 1.2, paint: 'coachBody' },
  { id: 'gig', label: ['Кабриолет', 'Hooded gig'], height: 1.43, paint: 'coachBuff' },
  { id: 'parcelvan', label: ['Почтовая фура', 'Parcels van'], height: 1.58, paint: 'coachNavy' },
  { id: 'landau', label: ['Открытое ландо', 'Landau'], height: 1.4, paint: 'coachCushion' }
] as const;
type Car = (typeof fleet)[number];
const fleet = plantCarts.map((track, i) => ({ ...models[i], track, goal: gardenControls[i].goal }));
const byId = new Map<string, number>(fleet.map((car, i) => [car.id, i]));
const byTrack = new Map(fleet.map((car) => [car.track.id, car.id]));
const puzzleRead =
  (read: ReadControl): ReadControl =>
  (track) =>
    read(byTrack.get(track)!);
const centre = (car: Car, at = car.track.start): XYZ => {
  const across = (car.track.lane - (railSize - 1) / 2) * pitch;
  const along = (at + car.track.length * 0.5 - railSize * 0.5) * pitch;
  return car.track.axis === 'x' ? [along, 0, across] : [across, 0, along];
};
const direction = (car: Car): XYZ => (car.track.axis === 'x' ? [1, 0, 0] : [0, 0, 1]);
const controls: Control[] = fleet.map((car) => {
  const [x, , z] = centre(car);
  return {
    id: car.id,
    label: [...car.label],
    point: [x, car.height, z],
    min: 0,
    max: railSize - car.track.length,
    start: car.track.start,
    goal: car.goal,
    axis: direction(car),
    step: pitch,
    voice: 'wheel'
  };
});

function firstMove(read: ReadControl) {
  const move = gardenHint(puzzleRead(read));
  return move ? { id: byTrack.get(move.id)!, target: move.target } : null;
}
function railFloor(a: Builder) {
  const tracks = new Set<string>();
  for (const car of fleet) {
    const index = car.track.axis + '/' + car.track.lane;
    if (tracks.has(index)) continue;
    tracks.add(index);
    const xAxis = car.track.axis === 'x',
      keyLine = car.id === 'coupe';
    const mark = (car.track.lane - (railSize - 1) * 0.5) * pitch,
      extra = keyLine ? 1.4 : 0;
    for (const shoulder of [-1, 1]) {
      const offset = mark + 0.536 * shoulder,
        mid = extra * 0.5,
        span = side * 2 + extra,
        level = xAxis ? 0.003 : 0;
      const x = xAxis ? mid : offset,
        z = xAxis ? offset : mid;
      a.box(x, 0.02 + level, z, xAxis ? span : 0.103, 0.027, xAxis ? 0.103 : span, 'coachSlot');
      a.box(x, 0.042 + level, z, xAxis ? span : 0.052, 0.023, xAxis ? 0.052 : span, keyLine ? brass : steel);
      a.box(x, 0.062 + level, z, xAxis ? span : 0.025, 0.022, xAxis ? 0.025 : span, keyLine ? shine : steel);
      if (!keyLine || shoulder < 0) {
        const ends = keyLine ? [-1] : [-1, 1];
        for (const end of ends) {
          const along = end * (side + 0.049);
          a.box(
            xAxis ? along : offset,
            0.099,
            xAxis ? offset : along,
            xAxis ? 0.095 : 0.13,
            0.108,
            xAxis ? 0.13 : 0.095,
            iron
          );
        }
      }
    }
  }
  a.box(0.5, 0.026, 0, side * 2 + 1.0, 0.021, 0.059, iron);
  for (const u of [-1, 1]) a.box(0, 0.021, u * (side + 0.105), side * 2 + 0.22, 0.02, 0.061, timber);
  a.box(-side - 0.1, 0.021, 0, 0.061, 0.02, side * 2 + 0.25, timber);
  for (const x of [-2.82, -1.17, 0.39, 1.99, 3.26]) {
    a.box(x, 0.027, side + 0.22, 0.23, 0.032, 0.062, brass);
    for (const d of [-0.079, 0.079]) a.cyl(x + d, 0.048, side + 0.22, 0.012, 0.012, 0.009, iron, 7);
  }
}

function arch(a: Builder) {
  const x = side + 0.63,
    span = 2.1,
    capHeight = 2.2;
  place(a, [x, 0, 0], -Math.PI / 2, () => {
    for (const sign of [-1, 1]) {
      const u = (sign * span) / 2;
      a.box(u, 0.99, 0, 0.13, 1.98, 0.14, iron);
      a.box(u, 0.11, 0, 0.25, 0.22, 0.25, 'coachLimestone');
      a.box(u, 1.84, 0, 0.205, 0.08, 0.2, brass);
      a.box(u, 0.38, 0, 0.15, 0.045, 0.164, brass);
      a.box(u, 1.0, sign * 0.005, 0.042, 1.4, 0.176, timber);
    }
    const profile: Point2[] = [];
    for (let j = 0; j <= 20; j++) {
      const t = (Math.PI * j) / 20;
      profile.push([Math.cos(t) * (span * 0.5 + 0.079), 1.89 + Math.sin(t) * 0.552]);
    }
    for (let j = 20; j >= 0; j--) {
      const t = (Math.PI * j) / 20;
      profile.push([Math.cos(t) * (span * 0.5 - 0.058), 1.89 + Math.sin(t) * 0.422]);
    }
    solid(a, profile, -0.081, 0.16, iron);
    const trim: XYZ[] = Array.from({ length: 17 }, (_, i) => {
      const t = (Math.PI * i) / 16;
      return [Math.cos(t) * (span * 0.5 + 0.004), 1.89 + Math.sin(t) * 0.489, 0.089];
    });
    ribbon(a, trim, 0.017, brass, 6);
    a.torus(0, capHeight + 0.11, 0.104, 0.1, 0.032, shine, 0, 0, Math.PI * 0.92, Math.PI * 1.7);
    for (const s of [-1, 1]) {
      a.box(s * 0.78, 0.225, -0.39, 0.1, 0.45, 0.1, timber);
      a.box(s * 0.78, 0.225, -1.01, 0.1, 0.45, 0.1, timber);
      a.box(s * 0.78, 0.439, -0.7, 0.102, 0.06, 0.79, brass);
    }
    a.box(0, 0.048, -0.72, 1.53, 0.079, 1.02, 'woodgrain');
    for (const z of [-0.34, -0.57, -0.8, -1.02]) a.box(0, 0.094, z, 1.57, 0.012, 0.017, brass);
  });
}

const felloe = new LatheGeometry(
  [
    [0.84, -0.51],
    [0.91, -0.65],
    [0.983, -0.48],
    [0.983, 0.48],
    [0.91, 0.65],
    [0.84, 0.51],
    [0.84, -0.51]
  ].map((p) => new Vector2(p[0], p[1])),
  22
);
const tyre = new LatheGeometry(
  [
    [0.977, -0.51],
    [0.998, -0.49],
    [1.01, -0.24],
    [1.01, 0.26],
    [0.998, 0.49],
    [0.977, 0.51],
    [0.977, -0.51]
  ].map((p) => new Vector2(p[0], p[1])),
  22
);
const dual = (car: Car) => car.id === 'dogcart' || car.id === 'gig';
const axles = (car: Car) =>
  dual(car)
    ? [{ offset: -0.018, radius: 0.49 }]
    : [
        { offset: -0.783, radius: 0.425 },
        { offset: 0.832, radius: 0.368 }
      ];
function wheelPair(a: Builder, offset: number, r: number, paint: string) {
  const y = railTop + r;
  a.rod([offset, y, -0.584], [offset, y, 0.584], 0.043, iron, 0.043, 8);
  for (const s of [-1, 1]) {
    const z = s * 0.537;
    a.mesh(felloe, paint, offset, y, z, Math.PI / 2, 0, 0, r, 0.12, r);
    a.mesh(tyre, 'coachWheel', offset, y, z, Math.PI / 2, 0, 0, r, 0.12, r);
    for (let i = 0; i < 6; i++) {
      const t = (Math.PI * (i + 0.18)) / 6,
        dx = Math.cos(t) * r * 0.86,
        dy = Math.sin(t) * r * 0.86;
      a.rod([offset - dx, y - dy, z], [offset + dx, y + dy, z], 0.018, timber, 0.018, 6);
    }
    a.cyl(offset, y, z, 0.085, 0.085, 0.164, brass, 10, Math.PI / 2);
    a.ball(offset, y, z + s * 0.087, 0.059, 0.059, 0.028, shine, 8);
  }
}

function underframe(a: Builder, car: Car) {
  const small = dual(car),
    front = small ? 0.4 : 1.03;
  for (const side of [-1, 1]) {
    const z = side * 0.362;
    a.box((front - 0.99) / 2, 0.51, z, front + 0.99, 0.096, 0.084, timber);
    for (const axle of axles(car)) {
      const springY = railTop + axle.radius + 0.086;
      for (const layer of [0, 0.026]) {
        const x = axle.offset;
        ribbon(
          a,
          [
            [x - 0.306, springY + 0.072, z],
            [x - 0.18, springY + 0.024, z],
            [x, springY + layer, z],
            [x + 0.18, springY + 0.024, z],
            [x + 0.306, springY + 0.072, z]
          ],
          0.018,
          iron,
          6
        );
      }
      a.box(axle.offset, springY - 0.023, z, 0.09, 0.147, 0.084, brass);
    }
  }
  for (const x of [-0.78, 0.39]) a.box(x, 0.53, 0, 0.094, 0.072, 0.791, iron);
}

const tub: Point2[] = [
  [-1.12, 0.72],
  [-1.02, 0.59],
  [-0.72, 0.547],
  [0.08, 0.547],
  [0.54, 0.642],
  [0.86, 0.815],
  [0.99, 0.98],
  [0.92, 1.036],
  [0.49, 0.886],
  [0.13, 0.762],
  [-0.74, 0.776],
  [-1.077, 0.875]
];
function drivingSeat(a: Builder, x: number, y: number, paint: string) {
  a.box(x, y - 0.061, 0, 0.38, 0.072, 0.77, paint);
  a.box(x, y, 0, 0.357, 0.065, 0.746, cushion);
  a.box(x - 0.17, y + 0.11, 0, 0.066, 0.161, 0.729, cushion, 0, 0, 0.14);
  for (const s of [-1, 1]) {
    a.rod([x - 0.1, y + 0.02, s * 0.383], [x - 0.095, y + 0.139, s * 0.383], 0.019, brass, 0.019, 6);
    a.rod([x - 0.106, y + 0.137, s * 0.383], [x + 0.108, y + 0.119, s * 0.383], 0.019, brass, 0.019, 6);
  }
}
function sideStep(a: Builder) {
  for (const x of [-0.5, 0.1]) a.rod([x, 0.606, 0.34], [x - 0.034, 0.378, 0.57], 0.025, iron, 0.025, 6);
  a.box(-0.22, 0.365, 0.583, 0.83, 0.058, 0.19, iron);
  for (const x of [-0.48, -0.3, -0.12, 0.06]) a.box(x, 0.399, 0.584, 0.026, 0.009, 0.154, brass);
}
function coachLamp(a: Builder, x: number, y: number, z: number) {
  a.rod([x, y - 0.16, z * 0.82], [x, y - 0.11, z], 0.022, brass, 0.022, 7);
  a.cyl(x, y - 0.087, z, 0.094, 0.05, 0.084, iron, 6);
  a.cyl(x, y + 0.012, z, 0.094, 0.068, 0.141, 'coachLamp', 6);
  a.cyl(x, y + 0.107, z, 0.031, 0.111, 0.06, iron, 6);
}
function coupe(a: Builder) {
  solid(a, tub, -0.415, 0.83, wine);
  const waist: Point2[] = [
    [-1.1, 1.1],
    [-1.12, 0.8],
    [-0.986, 0.664],
    [-0.666, 0.623],
    [0.158, 0.628],
    [0.367, 0.777],
    [0.429, 1.095]
  ];
  solid(a, waist, -0.445, 0.89, wine);
  a.box(-0.345, 1.05, 0, 1.513, 0.065, 0.907, brass);
  for (const z of [-0.449, 0.449]) {
    for (const [x, y, angle, length] of [
      [-1.047, 1.364, -0.14, 0.636],
      [0.348, 1.366, 0.119, 0.648]
    ]) {
      a.box(x, y, z, 0.074, length, 0.071, wine, 0, 0, angle);
    }
    a.box(-0.3, 1.625, z, 1.38, 0.061, 0.071, wine);
    ribbon(
      a,
      [
        [-1.08, 0.85, z],
        [-0.935, 0.725, z],
        [-0.62, 0.689, z],
        [0.075, 0.698, z],
        [0.208, 0.752, z]
      ],
      0.012,
      shine,
      6
    );
  }
  a.box(-0.328, 1.056, -0.452, 0.058, 0.98, 0.042, wine);
  a.box(-0.822, 1.078, 0, 0.297, 0.11, 0.771, cushion);
  a.box(-0.949, 1.243, 0, 0.085, 0.239, 0.78, cushion, 0, 0, 0.2);
  a.box(0.18, 1.003, -0.396, 0.11, 0.194, 0.062, 'coachPaper');
  const cap: Point2[] = [
    [-1.18, 1.594],
    [-1.174, 1.697],
    [-1.043, 1.765],
    [-0.722, 1.817],
    [-0.27, 1.838],
    [0.088, 1.815],
    [0.321, 1.762],
    [0.485, 1.666],
    [0.467, 1.609],
    [-0.19, 1.659],
    [-0.72, 1.655]
  ];
  solid(a, cap, -0.497, 0.994, 'coachWheel');
  for (const z of [-0.504, 0.504])
    ribbon(
      a,
      [
        [-1.173, 1.614, z],
        [-0.72, 1.664, z],
        [-0.26, 1.672, z],
        [0.459, 1.622, z]
      ],
      0.015,
      brass,
      7
    );
  a.box(0.848, 0.826, 0, 0.48, 0.094, 0.79, wine);
  drivingSeat(a, 0.701, 0.993, wine);
  for (const z of [-0.4, 0.4]) {
    a.rod([0.921, 0.85, z], [1.208, 0.658, z], 0.032, iron, 0.033, 7);
    coachLamp(a, 0.362, 1.367, z * 1.28);
  }
  a.box(1.14, 0.668, 0, 0.234, 0.062, 0.828, timber);
  sideStep(a);
}

const hinge = [-0.71, 0, 0.468] as XYZ;
function coupeDoor(a: Builder) {
  const lower: Point2[] = [
    [-0.71, 0.962],
    [-0.65, 0.762],
    [-0.09, 0.755],
    [0.004, 0.851],
    [0.016, 1.18],
    [-0.704, 1.18]
  ];
  solid(a, lower, 0.453, 0.042, wine);
  a.box(-0.354, 1.171, 0.481, 0.768, 0.047, 0.049, brass);
  for (const x of [-0.692, -0.004]) a.box(x, 1.392, 0.472, 0.038, 0.436, 0.048, wine);
  a.box(-0.349, 1.591, 0.474, 0.718, 0.044, 0.046, wine);
  a.box(-0.345, 0.949, 0.504, 0.575, 0.183, 0.016, 'coachCushion');
  a.rod([-0.14, 1.11, 0.519], [-0.04, 1.11, 0.519], 0.019, shine, 0.019, 8);
  for (const y of [0.835, 1.095]) a.cyl(hinge[0], y, 0.481, 0.034, 0.034, 0.082, brass, 8);
}
function baggage(a: Builder, x: number, y: number, z: number, w: number, h: number, d: number, material: string) {
  a.box(x, y + h * 0.47, z, w, h * 0.89, d, material);
  const cap: Point2[] = [
    [x - w * 0.51, y + h * 0.869],
    [x - w * 0.51, y + h * 0.942],
    [x - w * 0.4, y + h * 1.014],
    [x + w * 0.4, y + h * 1.014],
    [x + w * 0.51, y + h * 0.942],
    [x + w * 0.51, y + h * 0.869]
  ];
  solid(a, cap, z - d * 0.51, d * 1.02, material);
  for (const s of [-1, 1]) {
    const strap = x + s * w * 0.321;
    a.box(strap, y + h * 0.505, z, 0.034, h * 1.013, d * 1.021, leather);
    a.box(strap, y + h * 0.55, z + d * 0.526, 0.065, 0.067, 0.016, brass);
  }
  a.box(x, y + h * 0.542, z + d * 0.512, w * 0.22, 0.027, 0.034, iron);
}
function parcelVan(a: Builder) {
  a.box(-0.25, 0.671, 0, 1.9, 0.135, 0.91, 'coachBody');
  for (const z of [-0.433, 0.433]) {
    a.box(-0.295, 1.081, z, 1.6, 0.777, 0.05, 'coachNavy');
    for (const x of [-1.04, -0.55, 0.0, 0.46]) a.box(x, 1.072, z * 1.073, 0.044, 0.732, 0.029, brass);
    a.box(-0.29, 1.392, z * 1.071, 1.49, 0.042, 0.025, 'coachPaper');
  }
  for (const x of [-1.064, 0.47]) a.box(x, 1.062, 0, 0.065, 0.747, 0.874, 'coachBody');
  const roof: Point2[] = [
    [-1.16, 1.451],
    [-1.145, 1.525],
    [-0.911, 1.592],
    [0.324, 1.599],
    [0.563, 1.525],
    [0.571, 1.456]
  ];
  solid(a, roof, -0.48, 0.96, 'coachWheel');
  drivingSeat(a, 0.835, 0.97, 'coachBuff');
}
function openCart(a: Builder, car: Car) {
  const style = car.id,
    body = car.paint,
    small = dual(car);
  if (style === 'parcelvan') {
    parcelVan(a);
    return;
  }
  if (small) {
    const profile: Point2[] = [
      [-0.79, 0.636],
      [-0.665, 0.552],
      [0.307, 0.539],
      [0.65, 0.714],
      [0.595, 0.901],
      [-0.681, 0.971],
      [-0.781, 0.853]
    ];
    solid(a, profile, -0.402, 0.804, body);
    for (const s of [-1, 1]) {
      const z = s * 0.421;
      ribbon(
        a,
        [
          [-0.75, 0.876, z],
          [-0.658, 0.924, z],
          [0.559, 0.86, z]
        ],
        0.02,
        brass,
        6
      );
      ribbon(
        a,
        [
          [0.36, 0.605, s * 0.35],
          [0.72, 0.508, s * 0.33],
          [1.17, 0.426, s * 0.3],
          [1.374, 0.471, s * 0.293]
        ],
        0.03,
        timber,
        7
      );
      a.rod([1.18, 0.431, s * 0.3], [1.377, 0.472, s * 0.293], 0.034, leather, 0.029, 7);
      a.rod([0.69, 0.51, s * 0.29], [0.93, 0.26, s * 0.29], 0.019, iron, 0.021, 6);
    }
    a.rod([0.922, 0.256, -0.31], [0.922, 0.256, 0.31], 0.029, iron, 0.029, 8);
    drivingSeat(a, -0.014, 0.987, body);
    if (style === 'gig') {
      const cover: Point2[] = [
        [-0.672, 0.94],
        [-0.726, 1.14],
        [-0.695, 1.306],
        [-0.614, 1.415],
        [-0.467, 1.483],
        [-0.258, 1.5],
        [-0.132, 1.461],
        [-0.163, 1.404],
        [-0.399, 1.409],
        [-0.52, 1.279],
        [-0.527, 1.042]
      ];
      solid(a, cover, -0.425, 0.85, 'coachWheel');
      for (const z of [-0.432, 0.432])
        for (const x of [-0.628, -0.46, -0.294]) a.rod([-0.427, 1.015, z], [x, 1.403, z], 0.015, brass, 0.016, 6);
    } else baggage(a, -0.511, 0.87, 0, 0.444, 0.302, 0.683, 'coachBody');
    return;
  }
  a.box(-0.016, 0.639, 0, 2.32, 0.109, 0.883, 'woodgrain');
  for (const z of [-0.46, 0.46]) {
    const sill: Point2[] = [
      [-1.18, 0.608],
      [-0.918, 0.552],
      [0.811, 0.55],
      [1.143, 0.663],
      [1.159, 0.773],
      [0.91, 0.738],
      [-1.15, 0.745]
    ];
    solid(a, sill, z - 0.024, 0.048, body);
    a.box(0.01, 0.735, z, 2.29, 0.025, 0.065, brass);
  }
  if (style === 'dray') {
    baggage(a, -0.74, 0.704, -0.003, 0.697, 0.508, 0.733, 'coachBuff');
    baggage(a, 0.021, 0.704, 0.001, 0.705, 0.362, 0.735, 'coachBody');
    baggage(a, 0.037, 1.072, -0.084, 0.535, 0.216, 0.488, 'coachPaper');
    drivingSeat(a, 0.856, 0.85, body);
    for (const x of [-1.09, -0.39, 0.49])
      for (const z of [-0.447, 0.447]) a.box(x, 0.895, z, 0.047, 0.428, 0.046, iron);
  } else if (style === 'brake') {
    for (const z of [-0.323, 0.323]) {
      a.box(-0.264, 0.941, z, 1.5, 0.088, 0.245, 'coachCushion');
      a.box(-0.264, 1.081, z * 1.33, 1.5, 0.213, 0.058, body, Math.sign(z) * 0.11);
      for (const x of [-0.875, 0.344]) a.box(x, 0.818, z, 0.068, 0.183, 0.122, timber);
      a.rod([-0.991, 1.231, z * 1.34], [0.435, 1.231, z * 1.34], 0.021, brass, 0.021, 7);
    }
    drivingSeat(a, 0.836, 1.028, body);
  } else {
    const silhouette: Point2[] = [
      [-1.19, 0.762],
      [-1.012, 0.619],
      [-0.787, 0.598],
      [-0.38, 0.642],
      [0.22, 0.681],
      [0.73, 0.642],
      [1.124, 0.795],
      [1.143, 1.029],
      [0.844, 1.079],
      [0.524, 0.912],
      [0.213, 0.832],
      [-0.287, 0.831],
      [-0.637, 0.927],
      [-0.919, 1.115],
      [-1.139, 1.04]
    ];
    solid(a, silhouette, -0.44, 0.88, body);
    for (const x of [-0.692, 0.631]) drivingSeat(a, x, 0.997, body);
    for (const s of [-1, 1]) {
      const z = s * 0.446;
      for (let j = 0; j < 3; j++)
        a.rod([-0.74, 1.113, z], [-1.0 + j * 0.105, 1.317 - j * 0.049, z], 0.016, brass, 0.016, 6);
    }
    baggage(a, -0.995, 1.063, 0, 0.374, 0.217, 0.834, 'coachWheel');
  }
}

const gatePivot: XYZ = [side + 0.63, 0.84, -0.99];
function gateArm(a: Builder) {
  const [x, y, z] = gatePivot;
  a.box(x, y, z + 0.82, 0.087, 0.123, 2.3, wine);
  for (const band of [0.2, 0.55, 1.02, 1.43, 1.84]) a.box(x, y, z + band, 0.094, 0.131, 0.18, 'coachPaper');
  a.box(x, y - 0.014, z - 0.228, 0.14, 0.225, 0.335, iron);
  a.cyl(x, y, z, 0.102, 0.102, 0.171, brass, 10, 0, 0, Math.PI / 2);
}
function trackProbe(a: Builder) {
  a.box(0, 0.134, 0, 0.311, 0.094, 0.169, brass);
  for (const x of [-0.109, 0.109]) a.cyl(x, 0.088, 0, 0.063, 0.063, 0.183, iron, 8, Math.PI / 2);
  a.rod([-0.045, 0.154, 0], [0.075, 0.47, 0], 0.02, shine, 0.018, 6);
  solid(
    a,
    [
      [0.019, 0.394],
      [0.056, 0.492],
      [0.246, 0.45],
      [0.184, 0.41]
    ],
    -0.018,
    0.036,
    'coachWine'
  );
}
const hero = fleet[0],
  heroHome = centre(hero);
const exitCentre = centre(hero, railSize - hero.track.length);
const trayTravel = 0.64,
  nearZ = 0.16;
const keyPoint: XYZ = [exitCentre[0] + dockOverrun - 0.23, 1.123, nearZ + trayTravel];
const hingePoint = new Vector3(heroHome[0] + hinge[0], hinge[1], heroHome[2] + hinge[2]);
const carriageWheels = fleet.flatMap((car) => {
  const home = centre(car);
  return axles(car).map(({ offset, radius }, i) => ({
    car,
    name: car.id + ':axle' + i,
    radius,
    pivot: new Vector3(
      home[0] + (car.track.axis === 'x' ? offset : 0),
      railTop + radius,
      home[2] + (car.track.axis === 'z' ? offset : 0)
    )
  }));
});
const m = new Matrix4(),
  after = new Vector3(),
  displacement = new Vector3();
function translateAround(p: Pose, part: string, pivot: Vector3, delta: Vector3) {
  after.copy(pivot).applyMatrix4(m).negate().add(pivot).add(delta);
  m.setPosition(after);
  p.matrix(part, m);
}
function animation(p: Pose) {
  const rolled = MathUtils.smootherstep(p.phase, 0.025, 0.53) * dockOverrun;
  const open = MathUtils.smootherstep(p.phase, 0.36, 0.8);
  const drawer = MathUtils.smootherstep(p.phase, 0.65, 0.98) * trayTravel;
  const heroTravel = (p.shown(hero.id) - hero.track.start) * pitch + rolled;
  p.turn('gate-arm', gatePivot, [1, 0, 0], -1.47 * MathUtils.smootherstep(p.phase, 0, 0.33));
  const probe = p.diagnostic;
  p.shift('track-probe', probe ? probe.point[0] : heroHome[0] + heroTravel + 0.82, 0, 0);
  p.shift(hero.id, heroTravel, 0, 0);
  for (const wheel of carriageWheels) {
    const car = wheel.car;
    const travel = (p.shown(car.id) - car.track.start) * pitch + (car === hero ? rolled : 0);
    if (car.track.axis === 'x') {
      m.makeRotationZ(-travel / wheel.radius);
      displacement.set(travel, 0, 0);
    } else {
      m.makeRotationX(travel / wheel.radius);
      displacement.set(0, 0, travel);
    }
    translateAround(p, wheel.name, wheel.pivot, displacement);
  }
  m.makeRotationY(-1.56 * open);
  translateAround(p, 'coupe:door', hingePoint, displacement.set(heroTravel, 0, 0));
  p.shift('coupe:tray', heroTravel, 0, drawer);
  p.shift('reward-key', heroTravel, 0, drawer);
  p.visible('reward-key', !p.keyTaken);
}

function obstructionAt(read: ReadControl, position: number) {
  for (const car of fleet.slice(1)) {
    const start = read(car.id),
      track = car.track;
    if (
      track.axis === 'z' &&
      track.lane === position &&
      start <= hero.track.lane &&
      start + track.length > hero.track.lane
    )
      return car;
    if (
      track.axis === 'x' &&
      track.lane === hero.track.lane &&
      start <= position &&
      start + track.length > position
    )
      return car;
  }
}
const cameraEye: XYZ = [0.12, 7.76, 5.17],
  cameraLook: XYZ = [0.18, 0.56, 0.25];
export const carriageYard: HouseObject = {
  id: 'carriageyard',
  revision: 'carriage-yard-01',
  room: 'coachhouse',
  name: ['Каретный сарай', 'The carriage house'],
  goal: [
    'Освободите путь бордовому купе до погрузочных ворот.',
    'Clear a path for the claret carriage to reach the loading gate.'
  ],
  success: ['Дверца купе открыта.', 'The carriage door is open.'],
  origin: [0.12, -5.987, -0.902],
  eye: cameraEye,
  look: cameraLook,
  width: 8.7,
  height: 6.65,
  controls,
  slidingRails: true,
  latches: true,
  voice: 'wheel',
  completionSeconds: 1.8,
  installation: {
    stations: [
      {
        id: 'gallery',
        label: ['Смотровая галерея', 'Viewing gallery'],
        eye: cameraEye,
        look: cameraLook,
        fov: 57,
        minHorizontalFov: 64,
        controls: controls.map((c) => c.id)
      }
    ],
    arrivalView: { eye: [3.41, 3.1, 2.6], look: keyPoint, fov: 46 }
  },
  pickup: { point: keyPoint, radius: 0.44, carrier: hero.id },
  canSet(id, from, to, read) {
    const index = byId.get(id);
    return index !== undefined && gardenCanSet(fleet[index].track.id, from, to, puzzleRead(read));
  },
  validValues: (read) => gardenValidValues(puzzleRead(read)),
  isSolved: (read) => gardenSolved(puzzleRead(read)),
  hint: firstMove,
  diagnose(read) {
    const at = read(hero.id),
      start = centre(hero, at);
    const nose = Math.min(start[0] + 1.28, side);
    let stop = side + 0.37;
    for (let cell = at + hero.track.length; cell < railSize; cell++) {
      if (obstructionAt(read, cell)) {
        stop = (cell - railSize * 0.5) * pitch + 0.12;
        break;
      }
    }
    return {
      duration: 1.35,
      sample(elapsed) {
        const advance = MathUtils.smootherstep(elapsed, 0, 0.66),
          returning = MathUtils.smootherstep(elapsed, 1.02, 1.35);
        return {
          point: [MathUtils.lerp(nose - 0.46, stop, advance * (1 - returning)), 0.45, 0],
          stage: elapsed < 0.68 ? 'travel' : 'stop'
        };
      }
    };
  },
  build({ a, part }) {
    carriagePalette(a);
    part('support', () => {
      railFloor(a);
      arch(a);
    });
    part('gate-arm', () => gateArm(a));
    part('track-probe', () => trackProbe(a));
    for (const car of fleet) {
      const home = centre(car),
        yaw = car.track.axis === 'x' ? 0 : -Math.PI / 2;
      part(car.id, () =>
        place(a, home, yaw, () => {
          underframe(a, car);
          if (car === hero) coupe(a);
          else openCart(a, car);
        })
      );
      for (const [index, axle] of axles(car).entries()) {
        part(car.id + ':axle' + index, () =>
          place(a, home, yaw, () => wheelPair(a, axle.offset, axle.radius, car.paint))
        );
      }
    }
    part('coupe:door', () => place(a, heroHome, 0, () => coupeDoor(a)));
    part('coupe:tray', () =>
      place(a, heroHome, 0, () => {
        a.box(-0.23, 1.047, nearZ, 0.727, 0.051, 0.597, brass);
        a.box(-0.23, 1.079, nearZ, 0.694, 0.021, 0.564, cushion);
        for (const sign of [-1, 1]) a.box(-0.23 + sign * 0.354, 1.105, nearZ, 0.021, 0.063, 0.584, brass);
        a.box(-0.23, 1.1, nearZ + 0.284, 0.727, 0.059, 0.03, brass);
        a.box(-0.23, 1.105, nearZ + 0.304, 0.327, 0.029, 0.022, shine);
      })
    );
    part('reward-key', () => {
      const start = a.parts.length;
      drawWardKey(a, [0, 0, 0], 0.55, -0.11);
      const mount = new Matrix4()
        .makeRotationX(-Math.PI / 2 + 0.105)
        .setPosition(heroHome[0] - 0.23, 1.123, nearZ);
      for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(mount);
    });
  },
  pose: animation
};
