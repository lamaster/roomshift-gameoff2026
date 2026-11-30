import type { Builder } from '../../src/geometry';
import type { Control, HouseObject, ReadControl, Words, XYZ } from '../../src/objects/types';
import { panel, place, ribbon, solid, type Point2 } from '../era-craft';
import { alongWall, cabinetTimber as t, corner, joineryPalette, type WallSide } from '../joinery-finish';
import { drawWardKey } from './ward-key';

const keyLength = 0.6;
const names = ['mantel', 'cornerPin', 'reed', 'keeper', 'frieze'] as const;
const labels: Words[] = [
  ['Перо над камином', 'Mantel feather'],
  ['Угловой штифт', 'Corner stile'],
  ['Боковая створка', 'Side shutter'],
  ['Вставка фриза', 'Cornice keeper'],
  ['Потайной ящик', 'Frieze drawer']
];
const limits = [2, 1, 2, 1, 1];
const final = [0, 1, 1, 1, 1];
const anchors: XYZ[] = [
  [-1.81, -2.124, -4.178],
  [-3.765, -1.721, -4.232],
  [-4.213, -2.202, -3.254],
  [-4.211, -1.622, -2.645],
  [-4.12, -1.191, -3.133]
];
const axes: XYZ[] = [
  [-1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
  [0, 1, 0],
  [1, 0, 0]
];
const travel = [0.385, 0.394, 0.321, 0.292, 0.648];
const controls: Control[] = names.map((id, i) => ({
  id,
  label: labels[i],
  point: anchors[i],
  min: 0,
  max: limits[i],
  start: 0,
  goal: final[i],
  axis: axes[i],
  step: travel[i],
  voice: i === 1 ? 'metal' : 'wood'
}));
const keyCenter: XYZ = [corner + 0.18, -1.021, -3.114];
const keyOut: XYZ = [keyCenter[0] + travel[4], keyCenter[1], keyCenter[2]];
const valuesFrom = (read: ReadControl) => names.map((id) => read(id));
const code = (v: number[]) => v[0] + 3 * (v[1] + 2 * (v[2] + 3 * (v[3] + 2 * v[4])));

function fits(v: number[], index: number, to: number) {
  if (!Number.isInteger(to) || to < 0 || to > limits[index] || to === v[index]) return false;
  const [feather, pin, shutter, keeper, drawer] = v;
  switch (index) {
    case 0:
      return shutter === 0 && keeper === 0 && drawer === 0;
    case 1:
      return feather === 2 && shutter === 0 && keeper === 0 && drawer === 0;
    case 2:
      return feather === 0 && pin === 1 && drawer === 0 && (keeper === 0 || Math.min(shutter, to) >= 1);
    case 3:
      return feather === 0 && pin === 1 && shutter === 2 && drawer === 0;
    case 4:
      return feather === 0 && pin === 1 && shutter === 1 && keeper === 1;
    default:
      return false;
  }
}

type Route = { id: string; target: number };
const towardOpen = new Map<number, Route | null>([[code(final), null]]);
const pending = [final];
for (let row = 0; row < pending.length; row++) {
  const pose = pending[row];
  for (let index = 0; index < names.length; index++)
    for (const direction of [-1, 1]) {
      const to = pose[index] + direction;
      if (!fits(pose, index, to)) continue;
      const other = pose.slice();
      other[index] = to;
      if (towardOpen.has(code(other))) continue;
      towardOpen.set(code(other), { id: names[index], target: pose[index] });
      pending.push(other);
    }
}

function plaque(w: number, h: number, c: number): Point2[] {
  const x = w / 2,
    y = h / 2;
  return [
    [-x + c, -y],
    [x - c, -y],
    [x, -y + c],
    [x, y - c],
    [x - c, y],
    [-x + c, y],
    [-x, y - c],
    [-x, -y + c]
  ];
}
function inset(
  a: Builder,
  x: number,
  y: number,
  w: number,
  h: number,
  depth: number,
  material: string,
  cornerCut = 0.04
) {
  solid(
    a,
    plaque(w, h, Math.min(cornerCut, h * 0.28, w * 0.22)).map(([u, v]) => [x + u, y + v]),
    depth,
    0.018,
    material
  );
}
function scrollGrip(a: Builder, x: number, y: number, depth: number, length: number, vertical = false) {
  const from: [number, number] = [x - (vertical ? 0 : length * 0.5), y - (vertical ? length * 0.5 : 0)];
  const to: [number, number] = [x + (vertical ? 0 : length * 0.5), y + (vertical ? length * 0.5 : 0)];
  for (const [px, py] of [from, to]) {
    a.cyl(px, py, depth, 0.047, 0.053, 0.021, t.brass, 12, Math.PI / 2);
    a.rod([px, py, depth + 0.009], [px, py, depth + 0.072], 0.028, t.iron, 0.027, 9);
  }
  a.rod([from[0], from[1], depth + 0.081], [to[0], to[1], depth + 0.081], 0.04, t.oak, 0.04, 10);
  for (const [px, py] of [from, to]) a.ball(px, py, depth + 0.081, 0.047, 0.047, 0.048, t.light, 9);
}
function leafInlay(a: Builder, x: number, y: number, z: number, scale: number, reverse = false) {
  const s = reverse ? -1 : 1;
  const points: Point2[] = [
    [-0.54, -0.055],
    [-0.27, 0.1],
    [0.05, 0.129],
    [0.32, 0.075],
    [0.52, -0.091],
    [0.16, -0.104],
    [-0.16, -0.143]
  ];
  solid(
    a,
    points.map(([u, v]) => [x + s * u * scale, y + v * scale]),
    z,
    0.009,
    t.oak
  );
  ribbon(
    a,
    [
      [-0.452, 0.003],
      [-0.15, 0.01],
      [0.17, 0.007],
      [0.46, -0.073]
    ].map(([u, v]) => [x + s * u * scale, y + v * scale, z + 0.011]),
    0.009 * scale,
    t.dark,
    6
  );
  for (const j of [-0.21, 0, 0.18])
    ribbon(
      a,
      [
        [x + s * j * scale, y + 0.01 * scale, z + 0.011],
        [x + s * (j - 0.12) * scale, y + 0.073 * scale, z + 0.011]
      ],
      0.0065 * scale,
      t.rose,
      6
    );
}
function slideBed(a: Builder, side: WallSide, u: number, y: number, w: number, h: number, vertical = false) {
  alongWall(a, side, u, y, 0.153, () => {
    inset(a, 0, 0, w + 0.12, h + 0.12, -0.03, t.oak, 0.055);
    inset(a, 0, 0, w + 0.056, h + 0.056, -0.009, t.dark, 0.046);
    inset(a, 0, 0, w, h, 0.012, t.shadow, 0.028);
    for (const s of [-1, 1]) {
      if (vertical) a.box(s * (w * 0.5 - 0.014), 0, 0.029, 0.019, h - 0.09, 0.023, t.brass);
      else a.box(0, s * (h * 0.5 - 0.014), 0.029, w - 0.09, 0.02, 0.023, t.brass);
    }
  });
}
function support(a: Builder) {
  slideBed(a, 'north', 2.27, -2.124, 2.52, 0.348);
  slideBed(a, 'north', 0.795, -1.595, 0.358, 1.24, true);
  slideBed(a, 'west', 1.58, -2.202, 1.89, 0.664);
  slideBed(a, 'west', 1.917, -1.584, 0.322, 0.855, true);
  const borders: [WallSide, number, number][] = [
    ['north', 0.405, 0.8],
    ['west', 0.715, 1.41]
  ];
  for (const [side, u, w] of borders)
    alongWall(a, side, u, -2.124, 0.149, () => {
      a.box(0, 0, -0.024, w, 0.181, 0.095, t.rose);
      a.box(0, 0.068, 0.03, w, 0.021, 0.024, t.oak);
      a.box(0, -0.061, 0.03, w, 0.019, 0.024, t.brass);
    });
  alongWall(a, 'west', 1.427, -1.148, 0.155, () => {
    a.box(0, 0, -0.117, 1.79, 0.389, 0.099, t.dark);
    for (const x of [-0.863, 0.863]) {
      a.box(x, 0, 0.039, 0.105, 0.38, 0.212, t.burr);
      a.box(x, 0, 0.153, 0.069, 0.42, 0.025, t.oak);
    }
    for (const y of [-0.221, 0.215]) {
      a.box(0, y, 0.014, 1.841, 0.066, 0.265, t.walnut);
      a.box(0, y, 0.158, 1.899, 0.043, 0.032, t.oak);
    }
  });
  for (const [u, w] of [
    [0.411, 0.524],
    [2.477, 0.617]
  ])
    alongWall(a, 'west', u, -2.26, 0.115, () => {
      a.box(0, 0, 0, w, 0.993, 0.077, t.rose);
      panel(a, 0, 0, 0.044, w - 0.049, 0.935, t.sprig);
    });
  alongWall(a, 'west', 1.55, -0.385, 0.109, () => {
    a.box(0, 0, 0, 2.36, 0.712, 0.1, t.dark);
    a.box(0, 0, 0.056, 2.3, 0.655, 0.025, t.oak);
    a.box(0, 0, 0.078, 2.26, 0.616, 0.026, t.burr);
    panel(a, 0, 0, 0.094, 2.22, 0.576, t.sprig);
  });
}
function feather(a: Builder) {
  alongWall(a, 'north', 2.66, -2.124, 0.212, () => {
    inset(a, 0, 0, 1.611, 0.29, -0.024, t.walnut, 0.06);
    inset(a, 0, 0, 1.558, 0.235, 0, t.burr, 0.053);
    leafInlay(a, -0.295, 0, 0.029, 0.71, true);
    scrollGrip(a, 0.09, 0, 0.071, 0.281);
    a.box(-0.735, 0.002, 0.035, 0.044, 0.943 * 0.22, 0.036, t.light);
  });
}
function cornerPin(a: Builder) {
  alongWall(a, 'north', 0.795, -1.722, 0.219, () => {
    inset(a, 0, 0.052, 0.272, 0.733, -0.03, t.walnut, 0.06);
    inset(a, 0, 0.052, 0.206, 0.612, 0, t.rose, 0.04);
    a.box(0, -0.275, 0.01, 0.082, 0.194, 0.097, t.brass);
    for (const s of [-1, 1]) a.rod([s * 0.063, 0.05, 0.017], [0, 0.249, 0.019], 0.011, t.oak, 0.012, 6);
  });
}
function shutter(a: Builder) {
  alongWall(a, 'west', 1.306, -2.202, 0.219, () => {
    inset(a, 0, 0, 1.031, 0.586, -0.027, t.walnut, 0.059);
    inset(a, 0, 0, 0.976, 0.532, 0, t.oak, 0.046);
    inset(a, 0, 0, 0.938, 0.487, 0.023, t.burr, 0.038);
    panel(a, 0, 0, 0.044, 0.895, 0.453, t.sprig);
  });
}
function keeper(a: Builder) {
  alongWall(a, 'west', 1.915, -1.626, 0.212, () => {
    inset(a, 0, 0.037, 0.239, 0.462, -0.022, t.burr, 0.045);
    inset(a, 0, 0.037, 0.182, 0.399, 0.001, t.oak, 0.038);
    a.box(0, -0.211, 0.028, 0.077, 0.135, 0.069, t.brass);
  });
}
function drawer(a: Builder) {
  alongWall(a, 'west', 1.427, -1.199, 0.31, () => {
    const w = 1.59;
    a.box(0, -0.111, -0.285, w, 0.048, 0.64, t.walnut);
    a.box(0, -0.079, -0.277, w - 0.04, 0.018, 0.567, t.velvet);
    for (const x of [-0.772, 0.772]) a.box(x, -0.051, -0.273, 0.052, 0.184, 0.586, t.burr);
    a.box(0, -0.014, -0.568, w - 0.07, 0.259, 0.049, t.walnut);
    inset(a, 0, 0, 1.696, 0.289, -0.016, t.walnut, 0.052);
    inset(a, 0, 0, 1.648, 0.224, 0.006, t.oak, 0.045);
    inset(a, 0, 0, 1.605, 0.192, 0.027, t.burr, 0.035);
    leafInlay(a, -0.552, 0, 0.051, 0.379);
    leafInlay(a, 0.552, 0, 0.051, 0.379, true);
  });
}
function keyCradle(a: Builder) {
  alongWall(a, 'west', 1.446, -1.046, 0.092, () => {
    inset(a, 0, 0, 0.873, 0.347, 0, t.dark, 0.051);
    inset(a, 0, 0, 0.824, 0.306, 0.022, t.velvet, 0.037);
    for (const x of [-0.203, 0.19]) a.rod([x, -0.053, 0.043], [x, -0.022, 0.084], 0.013, t.brass, 0.012, 7);
  });
}

const fixed = (n: number) => Math.max(0, Math.min(1, n));
const proximal = (x: number, target: number) => Math.max(0, 1 - Math.abs(x - target));
export const marquetryWall: HouseObject = {
  id: 'marquetrywall',
  room: 'joinery',
  revision: 'interlocking-intarsia-1',
  name: ['Стены краснодеревщика', 'The cabinetmaker’s walls'],
  goal: [
    'Освободите вставки в обеих стенах и вытяните потайной ящик.',
    'Release the inlays in both walls and draw out the secret drawer.'
  ],
  success: ['Потайной ящик открыт.', 'The hidden drawer is open.'],
  working: ['Фриз освобождает бархатный футляр.', 'The frieze releases its velvet key case.'],
  blocked: () => ['Торец упёрся в поперечную вставку.', 'The end meets another piece of wood.'],
  origin: [0, 0, 0],
  eye: [-0.98, -1.32, -0.92],
  look: [-3.07, -1.83, -4.014],
  width: 4.1,
  height: 2.76,
  controls,
  latches: true,
  slidingRails: true,
  voice: 'wood',
  completionSeconds: 1.12,
  pickup: { point: keyOut, radius: 0.276, carrier: 'frieze' },
  practical: { point: [-3.14, -1.65, -3.55], color: [1, 0.74, 0.49], power: 0.3 },
  installation: {
    stations: [
      {
        id: 'chimney',
        label: ['Каминное зеркало', 'Overmantel'],
        eye: [-0.76, -1.42, -1.34],
        look: [-2.95, -1.83, -4.21],
        fov: 63,
        minHorizontalFov: 63,
        controls: ['mantel', 'cornerPin']
      },
      {
        id: 'frieze',
        label: ['Угловой фриз', 'Corner frieze'],
        eye: [-1.674, -1.174, -1.24],
        look: [-4.33, -1.692, -3.06],
        fov: 58,
        minHorizontalFov: 57,
        controls: ['reed', 'keeper', 'frieze']
      }
    ],
    arrivalView: { eye: [-2.39, -0.647, -2.11], look: keyOut, fov: 58 },
    follow: () => null
  },
  canSet: (id, _from, to, read) =>
    fits(
      valuesFrom(read),
      names.findIndex((name) => name === id),
      to
    ),
  releaseCue(id, read) {
    if (id === 'mantel') {
      if (read('mantel') === 2) return 'cornerPin';
      if (read('mantel') === 0 && read('cornerPin') === 1) return 'reed';
    }
    if (id === 'reed') {
      if (read('reed') === 2) return 'keeper';
      if (read('reed') === 1 && read('keeper') === 1) return 'frieze';
    }
    return null;
  },
  validValues: (read) => towardOpen.has(code(valuesFrom(read))),
  hint: (read) => towardOpen.get(code(valuesFrom(read))) ?? null,
  isSolved: (read) => read('frieze') === 1,
  build({ a, part }) {
    joineryPalette(a);
    part('support', () => support(a));
    part('mantel', () => feather(a));
    part('cornerPin', () => cornerPin(a));
    part('reed', () => shutter(a));
    part('keeper', () => keeper(a));
    part('frieze', () => drawer(a));
    part('cornerPin:edge', () =>
      alongWall(a, 'north', 0.795, -1.721, 0.198, () => scrollGrip(a, 0, 0, 0.001, 0.215, true))
    );
    part('reed:edge', () => alongWall(a, 'west', 1.306, -2.202, 0.231, () => scrollGrip(a, 0, 0, 0.001, 0.253)));
    part('keeper:edge', () =>
      alongWall(a, 'west', 1.915, -1.622, 0.201, () => scrollGrip(a, 0, 0, 0.001, 0.126, true))
    );
    part('frieze:edge', () => alongWall(a, 'west', 1.427, -1.191, 0.284, () => scrollGrip(a, 0, 0, 0.001, 0.224)));
    part('cradle', () => keyCradle(a));
    part('reward-key', () => place(a, keyCenter, Math.PI / 2, () => drawWardKey(a, [0, 0, 0], keyLength, -0.17)));
  },
  pose(p) {
    const feather = p.shown('mantel'),
      pin = p.shown('cornerPin'),
      shutter = p.shown('reed'),
      keeper = p.shown('keeper'),
      drawer = p.shown('frieze');
    const freePin = fixed((feather - 1.55) / 0.45);
    const freeShutter = pin * proximal(feather, 0);
    const freeKeeper = fixed((shutter - 1.55) / 0.45);
    const freeDrawer = keeper * proximal(shutter, 1);
    p.shift('cornerPin:edge', 0, pin * travel[1], -0.095 + 0.181 * freePin);
    p.shift('reed:edge', -0.098 + 0.194 * freeShutter, 0, shutter * travel[2]);
    p.shift('keeper:edge', -0.106 + 0.191 * freeKeeper, keeper * travel[3], 0);
    p.shift('frieze:edge', drawer * travel[4] - 0.091 + 0.17 * freeDrawer, 0, 0);
    const lift = 0.204 * (1 - fixed((drawer - 0.2) / 0.65));
    p.shift('cradle', drawer * travel[4], -lift, 0);
    p.shift('reward-key', drawer * travel[4], -lift, 0);
    p.visible('reward-key', p.phase > 0.13 && !p.keyTaken);
  }
};
