import type { Builder } from '../../src/geometry';
import type { HouseObject, ReadControl, Words, XYZ } from '../../src/objects/types';
import { finish, solid, tau } from '../era-craft';
import { chapterKeyLength, drawWardKey } from './ward-key';

const waterline = 0.81,
  division = 0.314;
const cast = 'meterCast',
  edge = 'meterEdge',
  brass = 'meterBrass',
  ivory = 'meterPorcelain',
  dark = 'meterRecess',
  red = 'meterWheel';
const liquid = 'meterWater',
  meniscus = 'meterSurface',
  copper = 'meterCopper',
  silver = 'meterSteel';
const sizes = [
  { id: 'Small', x: -0.9, capacity: 3 },
  { id: 'Large', x: 0.6, capacity: 5 }
] as const;
type Reservoir = (typeof sizes)[number];
type Valve = 'fillSmall' | 'fillLarge' | 'toLarge' | 'toSmall' | 'drainSmall' | 'drainLarge';
type Position = [number, number];
type Move = { id: string; target?: number };
const yFull = (tank: Reservoir) => waterline + tank.capacity * division;
const fittings: { id: Valve; point: XYZ; label: Words; tone: number }[] = [
  {
    id: 'fillSmall',
    point: [-0.9, yFull(sizes[0]) + 0.292, 0.42],
    label: ['Наполнить малый бак', 'Fill the small tank'],
    tone: 329.63
  },
  {
    id: 'fillLarge',
    point: [0.6, yFull(sizes[1]) + 0.292, 0.42],
    label: ['Наполнить большой бак', 'Fill the large tank'],
    tone: 261.63
  },
  {
    id: 'toLarge',
    point: [-0.16, 1.49, 0.45],
    label: ['Перекачать из малого бака в большой', 'Pump from the small tank to the large tank'],
    tone: 293.66
  },
  {
    id: 'toSmall',
    point: [-0.16, 1.02, 0.45],
    label: ['Перекачать из большого бака в малый', 'Pump from the large tank to the small tank'],
    tone: 246.94
  },
  {
    id: 'drainSmall',
    point: [-0.9, 0.445, 0.46],
    label: ['Опорожнить малый бак', 'Drain the small tank'],
    tone: 174.61
  },
  {
    id: 'drainLarge',
    point: [0.6, 0.445, 0.46],
    label: ['Опорожнить большой бак', 'Drain the large tank'],
    tone: 146.83
  }
];
const valveIds = fittings.map((f) => f.id);
const pack = (v: number[]) => v[0] * 6 + v[1];

function pour(state: number[], valve: Valve): Position | null {
  const [s, l] = state;
  switch (valve) {
    case 'fillSmall':
      return s < 3 ? [3, l] : null;
    case 'fillLarge':
      return l < 5 ? [s, 5] : null;
    case 'drainSmall':
      return s ? [0, l] : null;
    case 'drainLarge':
      return l ? [s, 0] : null;
    case 'toSmall': {
      const amount = Math.min(3 - s, l);
      return amount ? [s + amount, l - amount] : null;
    }
    case 'toLarge': {
      const amount = Math.min(s, 5 - l);
      return amount ? [s - amount, l + amount] : null;
    }
  }
}

function measureSolutions() {
  const start: Position = [0, 0],
    queue = [start],
    incoming = new Map<number, { from: number; valve: Valve }[]>();
  incoming.set(pack(start), []);
  const winners: number[] = [];
  for (let i = 0; i < queue.length; i++) {
    const pair = queue[i],
      from = pack(pair);
    if (pair[1] === 4) {
      winners.push(from);
      continue;
    }
    for (const valve of valveIds) {
      const next = pour(pair, valve);
      if (!next) continue;
      const to = pack(next);
      if (!incoming.has(to)) {
        queue.push(next);
        incoming.set(to, []);
      }
      incoming.get(to)!.push({ from, valve });
    }
  }
  const routes = new Map<number, Valve | null>();
  for (const goal of winners) routes.set(goal, null);
  for (let i = 0; i < winners.length; i++) {
    for (const { from, valve } of incoming.get(winners[i])!) {
      if (!routes.has(from)) {
        routes.set(from, valve);
        winners.push(from);
      }
    }
  }
  return routes;
}

const routes = measureSolutions();
const readBoth = (read: ReadControl): Position => [read('small'), read('large')];
function valid(state: number[]) {
  return (
    state.length === 2 &&
    Number.isInteger(state[0]) &&
    Number.isInteger(state[1]) &&
    state[0] >= 0 &&
    state[0] <= 3 &&
    state[1] >= 0 &&
    state[1] <= 5 &&
    routes.has(pack(state))
  );
}
const keyX = 1.54;
const targetY = waterline + 4 * division;
const keyRest: XYZ = [keyX, waterline, 0.185],
  keyOffer: XYZ = [keyX, targetY, 0.305];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const eased = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

function surfaces(a: Builder) {
  finish(a, cast, '#374052', 0.5, 0.52, 0.035);
  finish(a, edge, '#596077', 0.48, 0.4, 0.055);
  finish(a, brass, '#deb472', 0.66, 0.35, 0.14);
  finish(a, copper, '#ad684e', 0.53, 0.4, 0.065);
  finish(a, red, '#99384c', 0.38, 0.4, 0.08);
  finish(a, dark, '#242535', 0.28, 0.62, 0.025);
  finish(a, ivory, '#f3e4c6', 0.17, 0.47, 0.18);
  finish(a, silver, '#aeb5c1', 0.58, 0.35, 0.11);
  finish(a, liquid, '#346caa', 0.32, 0.29, 0.21);
  finish(a, meniscus, '#91cee9', 0.44, 0.23, 0.34);
  finish(a, 'meterTarget', '#f3b95e', 0.65, 0.32, 0.29);
  finish(a, 'meterStone', '#9d8a83', 0.02, 0.91, 0.025);
}

function pipe(a: Builder, points: XYZ[], r: number, material: string) {
  for (let i = 1; i < points.length; i++) {
    a.rod(points[i - 1], points[i], r, material, r, 10);
    if (i + 1 < points.length) a.ball(...points[i], r * 1.04, r * 1.04, r * 1.04, material, 7);
  }
}
function ironRing(
  a: Builder,
  x: number,
  y: number,
  z: number,
  radius: number,
  thickness: number,
  material: string,
  horizontal = false
) {
  const ring = new a.T.TorusGeometry(radius, thickness, 5, radius > 0.25 ? 24 : 20);
  a.add(ring, material, new a.T.Matrix4().makeRotationX(horizontal ? Math.PI / 2 : 0).setPosition(x, y, z));
}
function wallBadge(a: Builder, x: number, y: number, z: number, r: number, mat: string) {
  a.cyl(x, y, z, r, r, 0.032, mat, 18, Math.PI / 2);
}
function bolt(a: Builder, x: number, y: number, z: number) {
  a.cyl(x, y, z, 0.022, 0.022, 0.025, brass, 6, Math.PI / 2);
}
function arrow(a: Builder, x: number, y: number, z: number, angle: number, scale: number, material: string) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const shape: [number, number][] = (
    [
      [0.98, 0],
      [-0.04, 0.77],
      [-0.04, 0.31],
      [-0.91, 0.31],
      [-0.91, -0.31],
      [-0.04, -0.31],
      [-0.04, -0.77]
    ] as const
  ).map(([u, v]) => [x + (u * c - v * s) * scale, y + (u * s + v * c) * scale]);
  solid(a, shape, z, 0.014, material);
}
function frame(a: Builder) {
  a.box(0.23, 0.085, -0.05, 3.72, 0.17, 1.03, 'meterStone');
  a.box(0.23, 0.181, -0.05, 3.63, 0.075, 0.96, cast);
  for (const x of [-1.33, -0.5, 0.18, 0.99, 1.78]) {
    a.box(x, 0.315, -0.21, 0.079, 0.22, 0.47, cast);
    a.box(x, 0.212, -0.17, 0.18, 0.045, 0.57, edge);
  }
  for (const z of [-0.36, 0.12]) a.box(0.18, 0.413, z, 3.44, 0.077, 0.072, edge);
  for (const x of [-1.3, 0.96]) {
    a.box(x, 1.64, -0.39, 0.079, 2.46, 0.079, cast);
    a.rod([x, 0.28, -0.39], [x, 0.71, -0.15], 0.031, edge, 0.031, 7);
  }
  a.box(-0.17, 2.82, -0.39, 2.36, 0.075, 0.095, cast);
  const back: XYZ = [0.62, 2.91, -0.749];
  pipe(a, [back, [0.62, 2.91, -0.36], [-0.9, 2.91, -0.36]], 0.06, copper);
  a.cyl(0.62, 2.91, -0.748, 0.091, 0.09, 0.076, brass, 12);
  for (const x of [-0.74, -0.28, 0.29])
    a.rod([x - 0.019, 2.91, -0.36], [x + 0.019, 2.91, -0.36], 0.074, brass, 0.074, 10);
  for (const tank of sizes) {
    const x = tank.x,
      h = yFull(tank);
    pipe(
      a,
      [
        [x, 2.91, -0.36],
        [x, h + 0.292, -0.36],
        [x, h + 0.292, 0.055],
        [x, h + 0.115, 0.055]
      ],
      0.053,
      copper
    );
    a.cyl(x, h + 0.107, 0.055, 0.075, 0.078, 0.064, brass, 14);
    a.rod([x, h + 0.292, -0.025], [x, h + 0.292, 0.398], 0.05, brass, 0.05, 10);
    pipe(
      a,
      [
        [x, 0.696, 0],
        [x, 0.448, 0],
        [x, 0.448, 0.19],
        [x, 0.322, 0.19]
      ],
      0.057,
      copper
    );
    a.cyl(x, 0.327, 0.19, 0.079, 0.082, 0.057, brass, 10);
    a.rod([x, 0.445, 0.1], [x, 0.445, 0.416], 0.051, brass, 0.049, 10);
    a.box(x, 0.227, 0.225, 0.45, 0.029, 0.3, dark);
    for (let i = -2; i <= 2; i++) a.box(x + i * 0.077, 0.252, 0.225, 0.022, 0.019, 0.275, edge);
  }
  for (const y of [1.49, 1.02]) {
    pipe(
      a,
      [
        [-0.53, y, 0.04],
        [-0.33, y, 0.04],
        [-0.27, y, 0.17],
        [0.006, y, 0.17],
        [0.1, y, 0.04],
        [0.25, y, 0.04]
      ],
      0.052,
      copper
    );
    a.rod([-0.16, y, 0.14], [-0.16, y, 0.408], 0.068, edge, 0.064, 10);
  }
  a.box(-0.15, 1.26, -0.022, 0.23, 0.67, 0.27, cast);
  a.cyl(-0.15, 0.93, -0.022, 0.124, 0.107, 0.12, brass, 12);
}

function reservoir(a: Builder, tank: Reservoir) {
  const x = tank.x,
    h = tank.capacity * division,
    top = waterline + h,
    r = 0.389;
  a.lathe(
    x,
    0.391,
    0,
    [
      [0, 0],
      [0.22, 0],
      [0.245, 0.037],
      [0.191, 0.071],
      [0.123, 0.117],
      [0.132, 0.168],
      [0.339, 0.239],
      [0.382, 0.264],
      [0.368, 0.309],
      [0, 0.309]
    ],
    cast,
    20
  );
  a.cyl(x, waterline - 0.064, 0, r, 0.371, 0.137, copper, 22);
  const opening = 1.03;
  const shell = new a.T.CylinderGeometry(r, r, h, 24, 1, true, opening, tau - 2 * opening);
  a.add(shell, cast, new a.T.Matrix4().makeTranslation(x, waterline + h * 0.5, 0));
  const interior = new a.T.CylinderGeometry(
    r - 0.019,
    r - 0.019,
    h - 0.006,
    24,
    1,
    true,
    opening,
    tau - 2 * opening
  );
  const metal = finish(a, 'meterInner', '#626a7c', 0.42, 0.51, 0.065);
  metal.side = a.T.DoubleSide;
  a.add(interior, metal, new a.T.Matrix4().makeTranslation(x, waterline + h * 0.5, 0));
  for (const level of [waterline - 0.015, top + 0.013]) {
    ironRing(a, x, level, 0, r, 0.029, brass, true);
    ironRing(a, x, level + (level > waterline ? 0.045 : -0.041), 0, r - 0.006, 0.026, edge, true);
  }
  for (const sign of [-1, 1]) {
    const railX = x + sign * Math.sin(opening) * r,
      railZ = Math.cos(opening) * r;
    a.rod([railX, waterline - 0.008, railZ], [railX, top + 0.015, railZ], 0.023, brass, 0.023, 8);
    const glintX = x + sign * 0.287,
      glintZ = 0.254;
    a.rod([glintX, waterline + 0.025, glintZ], [glintX, top - 0.025, glintZ], 0.007, silver, 0.007, 6);
    for (let j = 1; j < tank.capacity; j++) bolt(a, railX + sign * 0.032, waterline + j * division, railZ - 0.016);
  }
  const scaleX = x - 0.205;
  a.box(scaleX, waterline + h * 0.5, 0.331, 0.073, h + 0.026, 0.023, dark);
  for (let n = 0; n <= tank.capacity; n++) {
    const y = waterline + n * division,
      marked = tank.id === 'Large' && n === 4;
    a.box(scaleX + 0.02, y, 0.354, marked ? 0.17 : 0.105, marked ? 0.034 : 0.024, 0.018, marked ? brass : ivory);
    if (n < tank.capacity) a.box(scaleX - 0.006, y + division * 0.5, 0.353, 0.05, 0.013, 0.016, silver);
  }
  if (tank.id === 'Large') {
    a.box(x + 0.075, targetY, 0.38, 0.338, 0.01, 0.012, 'meterTarget');
    arrow(a, x - 0.161, targetY, 0.372, 0, 0.078, 'meterTarget');
    arrow(a, x + 0.287, targetY, 0.256, Math.PI, 0.078, 'meterTarget');
    a.box(x + 0.517, targetY, 0.086, 0.37, 0.035, 0.04, brass);
    ironRing(a, x, top - 0.052, 0, r + 0.006, 0.01, copper, true);
  }
}
function wetBody(a: Builder, tank: Reservoir) {
  const h = tank.capacity * division;
  a.cyl(tank.x, waterline + h * 0.5, 0, 0.359, 0.359, h, liquid, 23);
}
function wetSurface(a: Builder, tank: Reservoir) {
  const x = tank.x;
  a.cyl(x, waterline + 0.005, 0, 0.36, 0.359, 0.014, meniscus, 23);
  ironRing(a, x, waterline + 0.011, 0, 0.332, 0.007, liquid, true);
}
function gate(a: Builder) {
  a.box(keyX, 1.5, -0.16, 0.69, 2.19, 0.137, cast);
  for (const sign of [-1, 1]) {
    a.box(keyX + sign * 0.338, 1.5, 0.028, 0.049, 2.19, 0.44, edge);
    a.rod([keyX + sign * 0.24, 0.478, 0.05], [keyX + sign * 0.24, 2.54, 0.05], 0.017, brass, 0.017, 8);
  }
  a.box(keyX, 0.407, 0.03, 0.73, 0.084, 0.49, edge);
  a.box(keyX, 2.6, 0.03, 0.75, 0.086, 0.49, cast);
  const portHalf = 0.142,
    bottom = targetY - portHalf,
    upper = targetY + portHalf;
  a.box(keyX, (0.449 + bottom) * 0.5, 0.267, 0.679, bottom - 0.449, 0.078, edge);
  a.box(keyX, (upper + 2.565) * 0.5, 0.267, 0.679, 2.565 - upper, 0.078, edge);
  for (const y of [bottom - 0.023, upper + 0.024]) a.box(keyX, y, 0.314, 0.707, 0.04, 0.048, brass);
  for (const sign of [-1, 1]) {
    a.box(keyX + sign * 0.341, targetY, 0.312, 0.039, 0.338, 0.051, brass);
    for (const y of [0.545, 1.38, 2.47]) bolt(a, keyX + sign * 0.28, y, 0.32);
  }
  const escutcheon = bottom - 0.2;
  wallBadge(a, keyX, escutcheon, 0.318, 0.102, brass);
  wallBadge(a, keyX, escutcheon + 0.016, 0.338, 0.029, dark);
  solid(
    a,
    [
      [keyX - 0.012, escutcheon],
      [keyX + 0.012, escutcheon],
      [keyX + 0.026, escutcheon - 0.043],
      [keyX - 0.025, escutcheon - 0.043]
    ],
    0.352,
    0.009,
    dark
  );
  const x = 0.974;
  a.rod([x, 0.49, -0.19], [x, 2.76, -0.19], 0.036, brass, 0.036, 10);
  a.rod([x - 0.076, 0.54, -0.19], [x + 0.072, 0.54, -0.19], 0.049, edge, 0.049, 9);
}
function floatAndRack(a: Builder) {
  a.ball(0.6, waterline + 0.012, 0.008, 0.123, 0.063, 0.115, copper, 12);
  a.rod([0.6, waterline + 0.032, 0.008], [0.6, waterline + 0.13, 0.008], 0.017, silver, 0.017, 8);
  pipe(
    a,
    [
      [0.6, waterline + 0.13, 0.008],
      [0.6, waterline + 0.13, -0.19],
      [1.08, waterline + 0.13, -0.19],
      [1.08, waterline + 0.13, 0.054],
      [keyX, waterline + 0.13, 0.054]
    ],
    0.018,
    brass
  );
  a.cyl(0.974, waterline + 0.13, -0.19, 0.062, 0.062, 0.09, copper, 12);
  a.box(keyX, waterline - 0.09, 0.105, 0.58, 0.038, 0.241, red);
  a.box(keyX - 0.148, waterline - 0.063, 0.165, 0.041, 0.071, 0.053, brass);
  a.box(keyX + 0.135, waterline - 0.063, 0.165, 0.041, 0.071, 0.053, brass);
}
function valveFace(a: Builder, id: Valve, point: XYZ) {
  const [x, y, z] = point,
    transfer = id.startsWith('to'),
    fill = id.startsWith('fill');
  const r = transfer ? 0.156 : 0.148;
  a.cyl(x, y, z - 0.052, r * 0.68, r * 0.76, 0.069, brass, 12, Math.PI / 2);
  ironRing(a, x, y, z, r, 0.024, transfer ? red : fill ? brass : edge);
  for (let n = 0; n < 4; n++) {
    const u = (tau * (n + 0.5)) / 4,
      dx = Math.cos(u),
      dy = Math.sin(u);
    a.rod(
      [x + 0.064 * dx, y + 0.064 * dy, z + 0.016],
      [x + (r - 0.011) * dx, y + (r - 0.011) * dy, z],
      0.013,
      silver,
      0.016,
      7
    );
  }
  wallBadge(a, x, y, z + 0.019, 0.09, transfer ? red : fill ? cast : dark);
  const front = z + 0.039;
  if (transfer) {
    arrow(a, x, y, front, id === 'toLarge' ? 0 : Math.PI, 0.066, ivory);
    return;
  }
  if (fill) {
    const pts: [number, number][] = [
      [0, 0.069],
      [0.018, 0.037],
      [0.04, 0.007],
      [0.043, -0.015],
      [0.034, -0.039],
      [0.015, -0.052],
      [-0.011, -0.054],
      [-0.033, -0.043],
      [-0.043, -0.02],
      [-0.04, -0.001],
      [-0.017, 0.036]
    ];
    solid(
      a,
      pts.map(([u, v]) => [x + u, y + v]),
      front,
      0.014,
      meniscus
    );
  } else {
    arrow(a, x, y + 0.008, front, -Math.PI / 2, 0.047, ivory);
    pipe(
      a,
      [
        [x - 0.054, y - 0.034, front + 0.008],
        [x - 0.054, y - 0.058, front + 0.008],
        [x + 0.054, y - 0.058, front + 0.008],
        [x + 0.054, y - 0.034, front + 0.008]
      ],
      0.006,
      ivory
    );
  }
}

export const measuringTanks: HouseObject = {
  id: 'measuringtanks',
  room: 'engine',
  revision: 'feedwater-measures-1',
  latches: true,
  name: ['Мерные баки', 'Measuring tanks'],
  goal: [
    'Наберите четыре деления в большом баке. Капля наполняет бак, нижний вентиль сливает его, стрелки перекачивают воду между баками.',
    'Bring the large tank to the brass fourth mark. The upper wheels fill, the lower wheels drain and the arrows pump between tanks.'
  ],
  success: ['Ключ доступен в боковом лючке.', 'Take the key through the service hatch.'],
  working: ['Поплавок поднял ключ к защёлке.', 'The float has brought the key to the hatch.'],
  origin: [-1.72, -5.988, 4.87],
  yaw: Math.PI,
  eye: [0.14, 1.88, 4.16],
  look: [0.2, 1.51, 0.09],
  width: 3.93,
  height: 3.13,
  voice: 'water',
  completionSeconds: 1.38,
  pickup: { point: keyOffer, radius: 0.235 },
  practical: { point: [0.36, 2.84, 0.85], color: [1, 0.81, 0.61], power: 0.38 },
  controls: sizes.map((t) => ({
    id: t.id.toLowerCase(),
    label: t.id === 'Small' ? ['Малый уровень', 'Small tank level'] : ['Большой уровень', 'Large tank level'],
    point: [t.x, waterline, 0.3],
    min: 0,
    max: t.capacity,
    start: 0,
    goal: t.id === 'Small' ? 3 : 4,
    axis: [0, 1, 0],
    step: 0
  })),
  isSolved: (read) => read('large') === 4,
  validValues: (read) => valid(readBoth(read)),
  instrument: {
    handles: fittings.map((f) => ({
      id: f.id,
      kind: 'tap',
      part: f.id,
      label: f.label,
      point: () => f.point,
      tone: f.tone
    })),
    apply(values, move: Move) {
      const fitting = fittings.find((f) => f.id === move.id);
      if (!fitting || !valid(values) || values[1] === 4) return null;
      return pour(values, fitting.id);
    },
    next(values) {
      const valve = valid(values) ? routes.get(pack(values)) : null;
      return valve ? { id: valve } : null;
    }
  },
  build({ a, part }) {
    surfaces(a);
    part('support', () => {
      frame(a);
      for (const tank of sizes) reservoir(a, tank);
      gate(a);
    });
    for (const tank of sizes) {
      part('water' + tank.id, () => wetBody(a, tank));
      part('surface' + tank.id, () => wetSurface(a, tank));
      const spout = yFull(tank) + 0.09;
      part('inlet' + tank.id, () =>
        a.rod([tank.x, spout - 1, 0.055], [tank.x, spout, 0.055], 0.017, meniscus, 0.025, 8)
      );
      part('outlet' + tank.id, () =>
        a.rod([tank.x, 0.249, 0.19], [tank.x, 0.306, 0.19], 0.017, meniscus, 0.023, 8)
      );
    }
    for (const f of fittings) part(f.id, () => valveFace(a, f.id, f.point));
    for (const [id, y] of [
      ['toLarge', 1.49],
      ['toSmall', 1.02]
    ] as const) {
      part('pulse' + id, () => a.ball(-0.16, y - 0.108, 0.253, 0.024, 0.016, 0.018, meniscus, 7));
    }
    part('rack', () => floatAndRack(a));
    part('shutter', () => {
      a.box(keyX, targetY, 0.238, 0.657, 0.29, 0.041, cast);
      for (const dy of [-0.076, 0, 0.076]) a.box(keyX, targetY + dy, 0.265, 0.39, 0.016, 0.021, silver);
    });
    part('reward-key', () => drawWardKey(a, keyRest, chapterKeyLength.engine, -0.11));
  },
  pose(p) {
    const stroke = p.act,
      fall = stroke ? clamp(stroke.t / 0.55) : 1,
      active = !!stroke && fall < 1;
    for (const tank of sizes) {
      const level = p.shown(tank.id.toLowerCase()),
        fraction = clamp(level / tank.capacity),
        rise = fraction * tank.capacity * division;
      p.scale('water' + tank.id, [tank.x, waterline, 0], [1, Math.max(0.001, fraction), 1]);
      p.visible('water' + tank.id, fraction > 0.004);
      p.shift('surface' + tank.id, 0, rise, 0);
      p.visible('surface' + tank.id, fraction > 0.004);
      const spout = yFull(tank) + 0.09;
      p.scale('inlet' + tank.id, [tank.x, spout, 0.055], [1, Math.max(0.015, spout - waterline - rise), 1]);
      p.visible('inlet' + tank.id, active && stroke?.id === 'fill' + tank.id);
      p.visible('outlet' + tank.id, active && stroke?.id === 'drain' + tank.id);
    }
    for (const valve of fittings) {
      const spin = active && stroke?.id === valve.id ? Math.sin(Math.PI * fall) * 0.6 : 0;
      p.turn(valve.id, valve.point, [0, 0, 1], spin * (valve.id === 'toSmall' ? -1 : 1));
    }
    for (const id of ['toSmall', 'toLarge']) {
      const sign = id === 'toLarge' ? 1 : -1;
      p.visible('pulse' + id, active && stroke?.id === id);
      p.shift('pulse' + id, (fall - 0.5) * 0.51 * sign, 0, 0);
    }
    const height = p.shown('large') * division,
      open = eased((p.phase - 0.15) / 0.62);
    p.shift('rack', 0, height, 0);
    p.shift('shutter', 0, 0.341 * open, 0);
    p.shift('reward-key', 0, height, 0.12 * open);
    p.visible('reward-key', !p.keyTaken);
  }
};
