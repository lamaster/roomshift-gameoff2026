import { TorusGeometry } from 'three';
import type { Builder } from '../../src/geometry';
import type { HouseObject, InstrumentMove, ReadControl, Words, XYZ } from '../../src/objects/types';
import { finish, ribbon, solid, tau, type Point2 } from '../era-craft';
import { screw } from './cabinet-craft';
import { makeChainRig } from './chain-rig';
import { chapterKeyLength, drawWardKey } from './ward-key';

const columns = 6,
  rows = 5;
const cell = (x: number, y: number) => columns * y + x;
const start = cell(0, 1),
  outlet = cell(5, 1);
const branches: Point2[][] = [
  [
    [0, 1],
    [1, 1],
    [1, 2],
    [2, 2],
    [2, 3],
    [3, 3],
    [3, 2],
    [4, 2],
    [4, 1],
    [5, 1]
  ],
  [
    [1, 1],
    [1, 0],
    [2, 0],
    [2, 1]
  ],
  [
    [1, 2],
    [0, 2],
    [0, 3],
    [1, 3]
  ],
  [
    [2, 3],
    [2, 4],
    [3, 4],
    [4, 4],
    [4, 3]
  ],
  [
    [3, 2],
    [3, 1],
    [3, 0],
    [4, 0],
    [5, 0]
  ],
  [
    [4, 2],
    [5, 2],
    [5, 3],
    [5, 4]
  ]
];
const neighbors = Array.from({ length: columns * rows }, () => [] as number[]);
for (const branch of branches) {
  for (let i = 1; i < branch.length; i++) {
    const from = cell(...branch[i - 1]),
      to = cell(...branch[i]);
    neighbors[from].push(to);
    neighbors[to].push(from);
  }
}
const grooveRoutes = neighbors.map((_, destination) => {
  const directions = new Map<number, number>([[destination, destination]]),
    frontier = [destination];
  for (let i = 0; i < frontier.length; i++) {
    const node = frontier[i];
    for (const previous of neighbors[node]) {
      if (directions.has(previous)) continue;
      directions.set(previous, node);
      frontier.push(previous);
    }
  }
  return directions;
});
const homeward = grooveRoutes[outlet];

const spacingX = 0.251,
  spacingY = 0.218,
  centerY = 1.51,
  plateZ = 0.168,
  handleZ = 0.291;
const point = (x: number, y: number, z = handleZ): XYZ => [(x - 2.5) * spacingX, centerY + (y - 2) * spacingY, z];
const nodePoint = (node: number, z = handleZ) => point(node % columns, Math.floor(node / columns), z);
const readNode = (r: ReadControl) => cell(r('column'), r('row'));
const pull: XYZ = [-0.475, 0.705, 0.257];
const pivot: XYZ = [0.854, 0, 0.044];
const keyAt: XYZ = [-0.11, 1.47, -0.264];
const anchor: XYZ = [-0.953, 1.994, 0.306];
const restingStud: XYZ = [-0.881, 0.157, 0.36];
const releaseRadius = 0.096,
  channelRadius = 0.036;
const linkCount = 22,
  chainLength = 1.955;
const body = 'propCabinetLacquer',
  mahogany = 'propCabinetCherry',
  shadow = 'propCabinetShade',
  brass = 'propCabinetBrass',
  burnish = 'propCabinetBevel';
const blued = 'propCabinetSteel',
  silver = 'propCabinetSilver',
  garnet = 'propCabinetGarnet',
  ivory = 'propCabinetIvory';
const stateNames = ['column', 'row', 'released', 'opened'] as const;

function valid(read: ReadControl) {
  const x = read('column'),
    y = read('row'),
    released = read('released'),
    opened = read('opened');
  const node = cell(x, y);
  return (
    Number.isInteger(x) &&
    x >= 0 &&
    x < columns &&
    Number.isInteger(y) &&
    y >= 0 &&
    y < rows &&
    homeward.has(node) &&
    released === Number(node === outlet) &&
    (opened === 0 || (opened === 1 && released === 1))
  );
}
function next(values: number[]): InstrumentMove | null {
  const [x, y, released, opened] = values;
  if (opened) return null;
  if (released) return { id: 'grip', target: 1 };
  const target = homeward.get(cell(x, y));
  return target === undefined ? null : { id: 'stud', target };
}
function operate(values: number[], move: InstrumentMove) {
  const [x, y, released, opened] = values;
  if (opened) return null;
  if (move.id === 'grip')
    return released && (move.target === undefined || move.target === 1) ? [x, y, 1, 1] : null;
  if (move.id !== 'stud' || released || !neighbors[cell(x, y)]?.includes(move.target)) return null;
  return [move.target % columns, Math.floor(move.target / columns), Number(move.target === outlet), 0];
}

function corridorOutline(radius: number, socket: number) {
  const points: Point2[] = [];
  const polar = (p: XYZ, angle: number, r: number): Point2 => [
    p[0] + r * Math.cos(angle),
    p[1] + r * Math.sin(angle)
  ];
  function arc(p: XYZ, begin: number, sweep: number, r: number) {
    const steps = Math.max(3, Math.ceil(Math.abs(sweep) * 6));
    for (let j = 0; j <= steps; j++) points.push(polar(p, begin + (sweep * j) / steps, r));
  }
  const first = neighbors[start][0];
  let from = start,
    node = first;
  do {
    const p = nodePoint(node),
      previous = nodePoint(from);
    const inAngle = Math.atan2(p[1] - previous[1], p[0] - previous[0]);
    const reverse = inAngle + Math.PI;
    let next = from,
      best = Infinity;
    for (const candidate of neighbors[node]) {
      if (candidate === from) continue;
      const q = nodePoint(candidate),
        angle = Math.atan2(q[1] - p[1], q[0] - p[0]);
      const clockwise = (reverse - angle + 2 * tau) % tau;
      if (clockwise < best) {
        best = clockwise;
        next = candidate;
      }
    }
    if (next === from) {
      if (node === outlet) {
        const angle = Math.PI - Math.asin(radius / socket);
        arc(p, inAngle + angle, -2 * angle, socket);
      } else arc(p, inAngle + Math.PI / 2, -Math.PI, radius);
    } else {
      const q = nodePoint(next),
        outAngle = Math.atan2(q[1] - p[1], q[0] - p[0]);
      const turn = Math.atan2(Math.sin(outAngle - inAngle), Math.cos(outAngle - inAngle));
      if (turn < -0.1) arc(p, inAngle + Math.PI / 2, turn, radius);
      else if (turn > 0.1) {
        points.push([
          p[0] - radius * (Math.sin(inAngle) + Math.sin(outAngle)),
          p[1] + radius * (Math.cos(inAngle) + Math.cos(outAngle))
        ]);
      }
    }
    from = node;
    node = next;
  } while (from !== start || node !== first);
  return points;
}
function cartouche(x: number, y: number, w: number, h: number, r: number, n = 4): Point2[] {
  const points: Point2[] = [];
  for (let q = 0; q < 4; q++) {
    const a = (q * Math.PI) / 2;
    const cx = x + (q === 0 || q === 3 ? 1 : -1) * (w * 0.5 - r),
      cy = y + (q < 2 ? 1 : -1) * (h * 0.5 - r);
    for (let i = 0; i <= n; i++) {
      const t = a + (i * Math.PI) / (2 * n);
      points.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
  }
  return points;
}
function hardware(a: Builder) {
  finish(a, body, '#67404a', 0.08, 0.56);
  finish(a, mahogany, '#805655', 0.09, 0.53);
  finish(a, shadow, '#362b39', 0.1, 0.7);
  finish(a, brass, '#bd945e', 0.52, 0.56, 0.055);
  finish(a, burnish, '#ebc58a', 0.64, 0.35, 0.14);
  finish(a, blued, '#303648', 0.29, 0.66, 0.032);
  finish(a, silver, '#b8b1a8', 0.65, 0.42, 0.08);
  finish(a, garnet, '#9f404c', 0.29, 0.36, 0.1);
  finish(a, ivory, '#e2ccac', 0.14, 0.51, 0.13);
}
function mask(a: Builder, x: number, y: number, z: number, s: number, smile: boolean) {
  const points: Point2[] = [
    [-0.45, 0.23],
    [-0.42, 0.44],
    [-0.24, 0.48],
    [0, 0.39],
    [0.24, 0.48],
    [0.42, 0.44],
    [0.45, 0.23],
    [0.36, -0.12],
    [0.19, -0.38],
    [0, -0.47],
    [-0.19, -0.38],
    [-0.36, -0.12]
  ];
  const ring = (pts: Point2[]) => pts.map(([u, v]) => [x + u * s, y + v * s] as Point2);
  const eyes = [-0.21, 0.21].map((u) =>
    ring([
      [u - 0.11, 0.17],
      [u - 0.06, 0.24],
      [u + 0.05, 0.25],
      [u + 0.1, 0.18],
      [u + 0.03, 0.135],
      [u - 0.05, 0.134]
    ])
  );
  const mouth = smile
    ? [
        [-0.21, -0.11],
        [0, -0.17],
        [0.21, -0.11],
        [0.12, -0.245],
        [0, -0.28],
        [-0.12, -0.245]
      ]
    : [
        [-0.2, -0.22],
        [-0.08, -0.105],
        [0.06, -0.1],
        [0.2, -0.2],
        [0.06, -0.17],
        [-0.08, -0.18]
      ];
  solid(a, ring(points), z, 0.023, brass, [...eyes, ring(mouth as Point2[])]);
  a.ball(x, y + 0.044 * s, z + 0.021, 0.045 * s, 0.117 * s, 0.04 * s, burnish, 8);
}
function wardrobe(a: Builder) {
  for (const x of [-0.85, 0.85])
    for (const z of [-0.43, 0.02]) {
      a.lathe(
        x,
        0,
        z,
        [
          [0.085, 0.025],
          [0.096, 0.039],
          [0.09, 0.062],
          [0.051, 0.085],
          [0.082, 0.125],
          [0.071, 0.19]
        ],
        body,
        12
      );
    }
  for (const [y, w, h, d, mat] of [
    [0.185, 2.04, 0.12, 0.66, body],
    [0.262, 2.015, 0.047, 0.638, brass],
    [0.312, 1.944, 0.068, 0.605, mahogany],
    [2.533, 1.992, 0.099, 0.63, mahogany],
    [2.6, 2.055, 0.035, 0.668, brass],
    [2.66, 2.13, 0.091, 0.72, body]
  ] as const)
    a.box(0, y, -0.195, w, h, d, mat);
  for (const x of [-0.913, 0.913]) {
    a.box(x, 1.417, -0.201, 0.164, 2.17, 0.57, 'woodgrain');
    a.box(x, 1.415, 0.091, 0.146, 2.18, 0.058, mahogany);
    a.lathe(
      x,
      0.374,
      0.13,
      [
        [0.072, 0],
        [0.08, 0.035],
        [0.06, 0.078],
        [0.046, 0.131],
        [0.051, 0.23],
        [0.05, 1.79],
        [0.039, 1.87],
        [0.072, 1.94],
        [0.079, 2.03]
      ],
      body,
      10
    );
    for (const y of [0.452, 0.58, 2.235, 2.334]) a.cyl(x, y, 0.133, 0.063, 0.064, 0.023, brass, 12);
  }
  a.box(0, 1.417, -0.482, 1.86, 2.22, 0.093, 'woodgrain');
  a.box(0, 1.419, -0.419, 1.68, 2.04, 0.048, shadow);
  solid(a, cartouche(0, 1.47, 1.35, 1.19, 0.18), -0.387, 0.036, brass);
  solid(a, cartouche(0, 1.47, 1.3, 1.14, 0.16), -0.349, 0.016, 'stageVelvet');
  const bowX = keyAt[0] - 0.331 * chapterKeyLength.theatre * Math.cos(1.15),
    bowY = keyAt[1] + 0.331 * chapterKeyLength.theatre * Math.sin(1.15);
  a.cyl(bowX, bowY + 0.039, -0.325, 0.05, 0.045, 0.021, brass, 16, Math.PI / 2);
  ribbon(
    a,
    [
      [bowX, bowY + 0.039, -0.321],
      [bowX, bowY + 0.01, -0.273],
      [bowX, bowY + 0.021, -0.235],
      [bowX, bowY + 0.041, -0.234]
    ],
    0.0095,
    burnish,
    8
  );
  for (const y of [0.812, 2.17]) a.box(0, y, -0.198, 1.669, 0.043, 0.436, mahogany);
  for (const [x, y, z, w] of [
    [-0.45, 0.863, -0.215, 0.42],
    [-0.38, 0.922, -0.196, 0.37],
    [0.39, 2.221, -0.22, 0.37]
  ]) {
    a.cyl(x, y, z, 0.03, 0.03, w, ivory, 10, 0, 0, Math.PI / 2);
    a.cyl(x + 0.045, y, z, 0.033, 0.033, 0.032, garnet, 10, 0, 0, Math.PI / 2);
  }
  for (const y of [0.59, 2.18]) {
    for (const d of [-0.073, 0.073]) a.cyl(pivot[0], y + d, pivot[2], 0.032, 0.032, 0.078, brass, 16);
  }
  for (const y of [-0.058, 0.058]) screw(a, [anchor[0], anchor[1] + y, 0.2], 0.015, silver, 0.23);
  solid(a, cartouche(anchor[0], anchor[1], 0.15, 0.217, 0.043), 0.131, 0.043, brass);
  a.rod([anchor[0], anchor[1], 0.169], [anchor[0], anchor[1], anchor[2] - 0.026], 0.037, brass, 0.026, 12);
  a.torus(anchor[0], anchor[1], anchor[2] - 0.017, 0.04, 0.012, silver);
  for (const s of [-1, 1]) {
    ribbon(
      a,
      [
        [s * 0.19, 2.57, 0.193],
        [s * 0.27, 2.6, 0.193],
        [s * 0.38, 2.652, 0.193],
        [s * 0.65, 2.64, 0.193],
        [s * 0.76, 2.613, 0.193]
      ],
      0.013,
      brass,
      7
    );
    mask(a, s * 0.105, 2.645, 0.167, 0.245, s > 0);
  }
}
function mazeDoor(a: Builder) {
  const doorCenter = 0.002;
  a.box(doorCenter, 1.422, 0.024, 1.71, 2.122, 0.08, 'woodgrain');
  a.box(0, 1.51, 0.079, 1.68, 1.422, 0.052, shadow);
  solid(a, cartouche(0, centerY, 1.604, 1.315, 0.078), 0.108, 0.028, blued);
  solid(a, cartouche(0, centerY, 1.589, 1.302, 0.075), 0.138, 0.021, burnish, [
    corridorOutline(channelRadius, releaseRadius)
  ]);
  solid(a, cartouche(0, centerY, 1.568, 1.283, 0.07), 0.159, 0.014, brass, [
    corridorOutline(channelRadius + 0.008, releaseRadius + 0.009)
  ]);
  const goal = nodePoint(outlet),
    gap = 0.72;
  a.torus(
    goal[0],
    goal[1],
    plateZ + 0.009,
    releaseRadius + 0.01,
    0.008,
    burnish,
    0,
    0,
    Math.PI + gap / 2,
    tau - gap
  );
  for (const y of [centerY - 0.569, centerY + 0.569])
    for (const x of [-0.731, 0.731]) screw(a, [x, y, 0.182], 0.023, silver, x + y);
  for (const x of [-0.84, 0.84]) a.box(x, 1.43, 0.077, 0.021, 2.084, 0.041, brass);
  for (const y of [0.4, 0.824, 2.208, 2.439]) a.box(0, y, 0.081, 1.645, 0.029, 0.037, mahogany);
  for (const s of [-1, 1]) {
    const x = s * 0.42;
    solid(a, cartouche(x, 2.318, 0.677, 0.16, 0.042), 0.076, 0.031, mahogany);
    a.box(x, 2.32, 0.109, 0.5, 0.014, 0.013, brass);
  }
  solid(a, cartouche(0.2, 0.589, 0.826, 0.275, 0.065), 0.074, 0.032, mahogany);
  for (const s of [-1, 1])
    ribbon(
      a,
      [
        [0.2 + s * 0.13, 0.64, 0.115],
        [0.2 + s * 0.18, 0.6, 0.115],
        [0.2 + s * 0.265, 0.6, 0.115],
        [0.2 + s * 0.3, 0.627, 0.115]
      ],
      0.01,
      brass,
      7
    );
  for (const y of [0.59, 2.18]) {
    a.cyl(pivot[0], y, pivot[2], 0.034, 0.035, 0.073, burnish, 16);
    solid(
      a,
      [
        [0.84, y - 0.033],
        [0.839, y + 0.033],
        [0.75, y + 0.025],
        [0.7, y],
        [0.75, y - 0.025]
      ],
      0.075,
      0.012,
      brass
    );
    screw(a, [0.763, y, 0.091], 0.01, blued, 0.37);
  }
}
function doorGrip(a: Builder) {
  solid(a, cartouche(pull[0], pull[1] - 0.01, 0.277, 0.139, 0.055), 0.082, 0.033, brass);
  for (const s of [-1, 1]) {
    const x = pull[0] + s * 0.081;
    a.rod([x, pull[1], 0.11], [x, pull[1], 0.197], 0.023, burnish, 0.02, 12);
  }
  a.rod([pull[0] - 0.106, pull[1], 0.201], [pull[0] + 0.106, pull[1], 0.201], 0.028, brass, 0.028, 12);
  a.torus(pull[0], pull[1] - 0.026, pull[2] - 0.047, 0.062, 0.012, burnish, 0.38);
}
function button(a: Builder) {
  a.cyl(0, 0, -0.131, 0.065, 0.065, 0.042, blued, 18, Math.PI / 2);
  a.cyl(0, 0, -0.08, 0.022, 0.025, 0.095, silver, 12, Math.PI / 2);
  a.cyl(0, 0, -0.024, 0.08, 0.071, 0.024, burnish, 22, Math.PI / 2);
  a.ball(0, 0, -0.003, 0.065, 0.065, 0.036, garnet, 12);
  a.cyl(0, 0, 0.025, 0.026, 0.022, 0.012, ivory, 14, Math.PI / 2);
  a.torus(0, -0.052, 0.012, 0.024, 0.008, silver, 0, 0.16);
}

const poseChainPanel = makeChainRig({
  readNode,
  nodePoint,
  outlet,
  restingStud,
  pivot,
  anchor,
  linkCount,
  chainLength
});
const studName: Words = ['Ползунок цепочки', 'Chain stud'];
const gripName: Words = ['Ручка реквизиторского шкафа', 'Prop cupboard handle'];
const knobPoint = (read: ReadControl): XYZ => (read('released') ? restingStud : nodePoint(readNode(read)));

export const stageChain: HouseObject = {
  id: 'stagechain',
  room: 'theatre',
  revision: 'brass-chain-maze-1',
  name: ['Цепочка реквизитора', 'The property master’s chain'],
  goal: [
    'Проведите ползунок по прорези в большое круглое отверстие и потяните ручку шкафа.',
    'Guide the stud through the cut groove to the round outlet, then pull the cupboard handle.'
  ],
  success: ['Реквизиторский шкаф открыт.', 'The prop cupboard is open.'],
  working: ['Створка шкафа отходит от цепочки.', 'The cupboard door swings free of its chain.'],
  blocked: () => [
    'Только по прорези. Дверцу удерживает цепочка.',
    'Follow a cut groove. The chain holds the cupboard closed.'
  ],
  origin: [4.94, -5.992, 0.563],
  yaw: -Math.PI / 2,
  eye: [0.01, 1.74, 2.94],
  look: [-0.005, 1.48, 0.08],
  width: 2.39,
  height: 2.18,
  latches: true,
  voice: 'metal',
  completionSeconds: 1.35,
  pickup: { point: keyAt, radius: 0.245 },
  practical: { point: [-0.19, 2.19, -0.105], color: [1, 0.71, 0.49], power: 0.24 },
  controls: stateNames.map((id, i) => ({
    id,
    label: i < 2 ? studName : gripName,
    point: i < 2 ? nodePoint(start) : pull,
    min: 0,
    max: [5, 4, 1, 1][i],
    start: [0, 1, 0, 0][i],
    goal: [5, 1, 1, 1][i],
    axis: [0, 0, 0],
    step: 0
  })),
  instrument: {
    handles: [
      {
        id: 'stud',
        part: 'stud',
        kind: 'trace',
        label: studName,
        point: knobPoint,
        planeNormal: [0, 0, 1],
        targets: (read) =>
          read('released') ? [] : neighbors[readNode(read)].map((value) => ({ value, point: nodePoint(value) }))
      },
      { id: 'grip', part: 'grip', label: gripName, point: () => pull }
    ],
    next,
    apply: operate
  },
  validValues: valid,
  isSolved: (r) => r('opened') === 1,
  build({ a, part }) {
    hardware(a);
    part('support', () => wardrobe(a));
    part('grip:face', () => mazeDoor(a));
    part('grip', () => doorGrip(a));
    part('stud', () => button(a));
    const link = new TorusGeometry(1, 0.167, 5, 14);
    for (let i = 0; i < linkCount; i++)
      part('chain-' + i, () => a.mesh(link, i % 2 ? silver : brass, 0, 0, 0, 0, 0, 0, 0.032, 0.06, 0.04));
    part('reward-key', () => drawWardKey(a, keyAt, chapterKeyLength.theatre, -1.15));
  },
  pose(p) {
    poseChainPanel(p, grooveRoutes[readNode(p.value)]);
  }
};
