import * as T from 'three';
import type { Builder } from '../../src/geometry';
import type { HouseObject, XYZ } from '../../src/objects/types';
import { finish, place, ribbon, tau } from '../era-craft';
import {
  cartCentre,
  deckY,
  gardenCanSet,
  gardenControls,
  gardenHint,
  gardenSolved,
  gardenValidValues,
  plantCarts,
  railPitch,
  railSize,
  type PlantCart
} from './garden-rails';
import { chapterKeyLength, drawWardKey } from './ward-key';

const edge = railSize * railPitch * 0.5;
const cartExit = 0.55;
const cart = plantCarts.find((c) => c.id === 'keyCart')!;
const keyHome = cartCentre(cart),
  keyHeight = deckY + 0.161;
const keySeatOffset = 0.068;
const offeredKey: XYZ = [
  cartCentre(cart, railSize - cart.length)[0] + cartExit + keySeatOffset,
  keyHeight + 0.02,
  keyHome[2]
];
const bronze = 'carriageBronze',
  brass = 'carriageBright',
  iron = 'carriageIron',
  enamel = 'carriageRacing',
  baize = 'carriageVelvet';
const deck = 'carriageSlate',
  pale = 'carriageIvory',
  slot = 'carriageGroove',
  steel = 'carriageRail';
const plants = [
  { paint: '#ab654b', trim: '#d79a75', leaves: '#815564', tips: '#b77f80', flowers: '#f1b2a4', kind: 'rose' },
  { paint: '#70526f', trim: '#b38ca6', leaves: '#695b76', tips: '#ad98a8', flowers: '#c6b1eb', kind: 'iris' },
  { paint: '#6c7891', trim: '#a8afb9', leaves: '#755d65', tips: '#bba083', flowers: '#f5e1bd', kind: 'daisy' },
  { paint: '#9f795f', trim: '#d1ac83', leaves: '#895d53', tips: '#c58b70', flowers: '#df99bc', kind: 'aster' },
  { paint: '#885360', trim: '#cf9494', leaves: '#704c66', tips: '#b98299', flowers: '#c6a0da', kind: 'violet' },
  { paint: '#807085', trim: '#beadb4', leaves: '#795f72', tips: '#b7a499', flowers: '#f3dbc8', kind: 'lily' }
] as const;

function materials(a: Builder) {
  finish(a, iron, '#413b46', 0.4, 0.61);
  finish(a, bronze, '#94715b', 0.56, 0.4, 0.025);
  finish(a, brass, '#e4bb74', 0.63, 0.33, 0.13);
  finish(a, steel, '#8990a1', 0.43, 0.45, 0.045);
  finish(a, deck, '#617085', 0.1, 0.78, 0.045);
  finish(a, slot, '#354053', 0.13, 0.72);
  finish(a, enamel, '#9a3f4f', 0.15, 0.45, 0.065);
  finish(a, baize, '#583344', 0.02, 0.93);
  finish(a, pale, '#e8d5ac', 0.15, 0.5, 0.08);
  finish(a, 'carriageEarth', '#4a393c', 0.03, 0.96);
  finish(a, 'carriagePetals', '#ffffff', 0.015, 0.77, 0.07).side = T.DoubleSide;
  plants.forEach((plant, i) => {
    finish(a, 'planterGlaze' + i, plant.paint, 0.15, 0.48, 0.055);
    finish(a, 'planterLip' + i, plant.trim, 0.23, 0.38, 0.08);
  });
}

function bench(a: Builder) {
  const end = edge + 0.035;
  for (const px of [-1.02, 1.02])
    for (const pz of [-0.94, 0.94]) {
      const footX = px * 1.065,
        footZ = pz * 1.09;
      a.lathe(
        footX,
        0,
        footZ,
        [
          [0, 0],
          [0.089, 0],
          [0.1, 0.025],
          [0.091, 0.053],
          [0.062, 0.068],
          [0.047, 0.109]
        ],
        iron,
        12
      );
      a.rod([footX, 0.084, footZ], [px, 1.15, pz], 0.039, iron, 0.058, 10);
      a.cyl(px, 1.12, pz, 0.071, 0.07, 0.08, bronze, 10);
      a.cyl(footX, 0.09, footZ, 0.053, 0.054, 0.019, bronze, 10);
      for (const along of [true, false]) {
        const dx = along ? -Math.sign(px) : 0,
          dz = along ? 0 : -Math.sign(pz);
        const curve: XYZ[] = [
          [px, 0.84, pz],
          [px + dx * 0.045, 1.01, pz + dz * 0.045],
          [px + dx * 0.19, 1.155, pz + dz * 0.19],
          [px + dx * 0.37, 1.19, pz + dz * 0.37]
        ];
        ribbon(a, curve, 0.025, iron, 7);
      }
    }
  for (const pz of [-0.94, 0.94]) a.box(0, 0.38, pz, 2.13, 0.061, 0.051, iron);
  for (const px of [-1.02, 1.02]) a.box(px, 0.38, 0, 0.05, 0.061, 1.92, iron);
  a.box(0, 1.187, 0, edge * 2 + 0.13, 0.157, edge * 2 + 0.12, 'oak');
  a.box(0, 1.254, 0, edge * 2 + 0.17, 0.045, edge * 2 + 0.165, bronze);
  a.box(0, 1.297, 0, edge * 2 + 0.146, 0.07, edge * 2 + 0.14, 'woodgrain');
  a.box(0, deckY - 0.051, 0, edge * 2 + 0.04, 0.056, edge * 2 + 0.04, deck);
  const top = deckY - 0.023;
  for (let notch = 1; notch < railSize; notch++) {
    const u = -edge + notch * railPitch;
    a.box(u, top + 0.0005, 0, 0.011, 0.004, edge * 2, slot);
    a.box(0, top + 0.0005, u, edge * 2, 0.004, 0.011, slot);
  }
  for (const axis of ['x', 'z'] as const) {
    const lanes = new Set(plantCarts.filter((c) => c.axis === axis).map((c) => c.lane));
    for (const lane of lanes) {
      const centre = -edge + (lane + 0.5) * railPitch;
      const isExit = axis === 'x' && lane === cart.lane;
      for (const side of [-1, 1]) {
        const coord = centre + side * 0.131;
        const [w, d] = axis === 'x' ? [edge * 2, 0.024] : [0.024, edge * 2];
        const x = axis === 'z' ? coord : 0,
          z = axis === 'x' ? coord : 0;
        a.box(x, top + 0.002, z, w, 0.007, d, slot);
        a.box(
          x,
          top + 0.005 + (axis === 'x' ? 0.002 : 0),
          z,
          axis === 'x' ? w : 0.011,
          0.005,
          axis === 'x' ? 0.011 : d,
          isExit ? brass : steel
        );
      }
    }
  }
  for (const side of [-1, 1]) {
    a.box(0, deckY + 0.005, side * end, edge * 2 + 0.135, 0.066, 0.065, iron);
    a.box(0, deckY + 0.04, side * end, edge * 2 + 0.13, 0.013, 0.04, bronze);
    a.box(end, deckY + 0.009, side * (end + 0.26) * 0.5, 0.073, 0.073, end - 0.26, iron);
    a.box(end, deckY + 0.05, side * (end + 0.26) * 0.5, 0.04, 0.01, end - 0.26, bronze);
    a.box(side * end, deckY + 0.022, -end, 0.09, 0.103, 0.09, bronze);
    a.box(side * end, deckY + 0.022, end, 0.09, 0.103, 0.09, bronze);
  }
  a.box(-end, deckY + 0.005, 0, 0.071, 0.066, edge * 2 + 0.075, iron);
  a.box(-end, deckY + 0.04, 0, 0.039, 0.013, edge * 2 + 0.075, bronze);
}

function receiveDock(a: Builder) {
  const stem = edge + 0.25,
    nose = edge + 0.59;
  for (const side of [-1, 1]) {
    const z = side * 0.235;
    a.rod([edge - 0.1, 1.095, z], [nose - 0.09, 1.329, z], 0.025, iron, 0.033, 8);
    a.box(stem + 0.018, deckY - 0.049, z, 0.64, 0.115, 0.054, bronze);
    a.box(stem + 0.018, deckY + 0.005, z, 0.64, 0.019, 0.052, brass);
    a.box(edge + 0.28, deckY - 0.016, side * 0.131, 0.565, 0.024, 0.024, brass);
    a.cyl(edge + 0.012, deckY + 0.034, side * 0.277, 0.046, 0.05, 0.12, bronze, 10);
    a.ball(edge + 0.012, deckY + 0.109, side * 0.277, 0.039, 0.044, 0.039, brass, 9);
  }
  a.box(stem + 0.015, deckY - 0.064, 0, 0.65, 0.07, 0.465, enamel);
  for (const z of [-0.126, 0.126]) a.box(stem, deckY - 0.027, z, 0.52, 0.008, 0.009, brass);
  for (const u of [edge + 0.15, edge + 0.31]) {
    for (const side of [-1, 1]) {
      a.rod([u - 0.044, deckY - 0.021, side * 0.064], [u + 0.021, deckY - 0.021, 0], 0.014, pale, 0.014, 6);
    }
  }
  a.box(nose, deckY + 0.016, 0, 0.05, 0.12, 0.49, iron);
  a.box(nose, deckY + 0.081, 0, 0.065, 0.023, 0.49, brass);
  const medallionX = nose + 0.056;
  a.cyl(medallionX, deckY + 0.068, 0, 0.126, 0.114, 0.054, bronze, 16);
  a.cyl(medallionX, deckY + 0.1, 0, 0.105, 0.106, 0.019, pale, 16);
  a.cyl(medallionX, deckY + 0.114, -0.029, 0.029, 0.029, 0.011, iron, 12);
  a.box(medallionX, deckY + 0.114, 0.012, 0.026, 0.01, 0.075, iron);
  a.box(medallionX, deckY + 0.114, 0.046, 0.043, 0.01, 0.012, iron);
}

function trayFrame(a: Builder, length: number, target: boolean, index: number) {
  const span = length * railPitch - 0.06,
    half = span * 0.5;
  const body = target ? enamel : 'planterGlaze' + index,
    edgeMat = target ? brass : 'planterLip' + index;
  a.box(0, 0.041, 0, span - 0.048, 0.058, 0.345, iron);
  a.box(0, 0.08, 0, span, 0.064, 0.401, body);
  a.box(0, 0.113, 0, span - 0.015, 0.018, 0.394, edgeMat);
  for (const s of [-1, 1]) {
    a.box(0, 0.083, s * 0.203, span - 0.074, 0.024, 0.01, edgeMat);
    for (const t of [-1, 1]) {
      const x = s * (half - 0.087),
        z = t * 0.144;
      a.cyl(x, 0.021, z, 0.048, 0.048, 0.048, iron, 9, Math.PI / 2);
    }
    const x = s * (half - 0.014);
    for (const z of [-0.091, 0.091])
      a.rod([x - s * 0.014, 0.11, z], [x + s * 0.008, 0.143, z], 0.01, edgeMat, undefined, 7);
    a.rod([x + s * 0.008, 0.143, -0.092], [x + s * 0.008, 0.143, 0.092], 0.014, edgeMat, undefined, 8);
  }
  if (target) {
    a.box(0, 0.126, 0, span - 0.105, 0.018, 0.333, brass);
    a.box(0, 0.138, 0, span - 0.137, 0.014, 0.307, baize);
  } else {
    a.box(0, 0.13, 0, span - 0.149, 0.026, 0.306, 'carriageEarth');
    for (const z of [-0.161, 0.161]) a.box(0, 0.144, z, span - 0.108, 0.039, 0.026, body);
    for (const s of [-1, 1]) {
      a.box(s * (half - 0.061), 0.145, 0, 0.028, 0.039, 0.34, body);
      a.box(0, 0.165, s * 0.161, span - 0.105, 0.009, 0.018, edgeMat);
    }
  }
}

type Botany = { positions: number[]; colors: number[]; indices: number[] };
const bladeProfile = [
  [0.29, 0.78],
  [0.63, 1],
  [0.83, 0.65]
];
function leaf(
  mesh: Botany,
  start: XYZ,
  angle: number,
  reach: number,
  rise: number,
  width: number,
  arch: number,
  base: T.Color,
  tip: T.Color
) {
  const dx = Math.cos(angle),
    dz = Math.sin(angle),
    first = mesh.positions.length / 3;
  const add = (u: number, side: number, w: number) => {
    const lift = Math.sin(Math.PI * u);
    mesh.positions.push(
      start[0] + dx * reach * u - dz * w * side,
      start[1] + rise * u + arch * lift + width * (1 - Math.abs(side)) * 0.31 * lift,
      start[2] + dz * reach * u + dx * w * side
    );
    const t = 0.15 + 0.7 * u + (side === 0 ? 0.12 : 0);
    mesh.colors.push(
      T.MathUtils.lerp(base.r, tip.r, t),
      T.MathUtils.lerp(base.g, tip.g, t),
      T.MathUtils.lerp(base.b, tip.b, t)
    );
  };
  add(0, 0, 0);
  for (const [u, w] of bladeProfile) for (const side of [-1, 0, 1]) add(u, side, width * w);
  add(1, 0, 0);
  const indices = mesh.indices;
  indices.push(first, first + 2, first + 1, first, first + 3, first + 2);
  for (let row = 0; row < 2; row++)
    for (let j = 0; j < 2; j++) {
      const a = first + 1 + row * 3 + j,
        b = a + 3;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  indices.push(first + 7, first + 8, first + 10, first + 8, first + 9, first + 10);
}

function plantBed(a: Builder, length: number, index: number) {
  const variety = plants[index],
    leaves = new T.Color(variety.leaves),
    tips = new T.Color(variety.tips),
    petal = new T.Color(variety.flowers);
  const inner = petal.clone().lerp(new T.Color('#8c5968'), 0.44);
  const mesh: Botany = { positions: [], colors: [], indices: [] };
  for (let seed = 0; seed < length; seed++) {
    const x = (seed - (length - 1) * 0.5) * railPitch * 0.87,
      z = Math.sin(seed * 3.53 + index) * 0.022;
    const base: XYZ = [x, 0.146, z],
      phase = seed * 2.03 + index * 0.94;
    const upright = variety.kind === 'iris' || variety.kind === 'lily';
    const count = variety.kind === 'aster' ? 8 : upright ? 5 : 6;
    for (let i = 0; i < count; i++) {
      const phi = phase + (i * tau) / count,
        span = variety.kind === 'violet' ? 0.052 : upright ? 0.023 : 0.035;
      leaf(
        mesh,
        base,
        phi,
        0.103 + 0.025 * Math.cos(i + seed),
        upright ? 0.103 : 0.026 + 0.02 * ((i + seed) % 2),
        span,
        0.037,
        leaves,
        tips
      );
    }
    const centre: XYZ = [
      x + 0.013 * Math.cos(phase),
      0.265 + 0.013 * Math.sin(phase),
      z + 0.013 * Math.sin(phase)
    ];
    a.rod(base, centre, 0.009, 'gardenRachis', 0.006, 6);
    if (variety.kind === 'iris' || variety.kind === 'lily') {
      for (let j = 0; j < 3; j++) {
        const phi = phase + (j * tau) / 3;
        leaf(mesh, centre, phi, 0.079, -0.024, 0.028, 0.042, inner, petal);
        leaf(
          mesh,
          centre,
          phi + 1.05,
          variety.kind === 'iris' ? 0.047 : 0.066,
          variety.kind === 'iris' ? 0.07 : 0.033,
          0.027,
          0.021,
          inner,
          petal
        );
      }
      a.ball(centre[0], centre[1] + 0.013, centre[2], 0.02, 0.026, 0.02, 'gardenPollen', 7);
    } else {
      const petals =
        variety.kind === 'rose' ? 7 : variety.kind === 'violet' ? 5 : variety.kind === 'aster' ? 11 : 9;
      const width = variety.kind === 'aster' ? 0.014 : variety.kind === 'daisy' ? 0.019 : 0.031;
      for (let j = 0; j < petals; j++) {
        const phi = phase + (j * tau) / petals;
        leaf(mesh, centre, phi, 0.076, 0.02, width, 0.015, inner, petal);
        if (variety.kind === 'rose' || variety.kind === 'aster')
          leaf(mesh, centre, phi + 0.39, 0.046, 0.042, width * 0.71, 0.01, inner, petal);
      }
      a.ball(centre[0], centre[1] + 0.024, centre[2], 0.022, 0.015, 0.022, 'gardenPollen', 8);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(mesh.positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(mesh.colors, 3));
  geometry.setIndex(mesh.indices);
  geometry.computeVertexNormals();
  a.add(geometry, 'carriagePetals', new T.Matrix4());
}

function carriage(a: Builder, c: PlantCart) {
  const target = c.id === cart.id,
    index = target ? 0 : (c.style - 1) % plants.length;
  place(a, cartCentre(c), c.axis === 'x' ? 0 : -Math.PI / 2, () => {
    trayFrame(a, c.length, target, index);
    if (!target) plantBed(a, c.length, index);
  });
}

const hingeY = deckY + 0.151,
  hingeZ = keyHome[2] - 0.167;
function hood(a: Builder) {
  const [cx, , cz] = keyHome,
    offset = cart.length * railPitch * 0.5 - 0.13;
  for (const s of [-1, 1]) {
    const x = cx + s * offset;
    const arch: XYZ[] = [
      [x, hingeY, hingeZ],
      [x, hingeY + 0.085, cz - 0.141],
      [x, hingeY + 0.123, cz - 0.086],
      [x, hingeY + 0.137, cz],
      [x, hingeY + 0.123, cz + 0.086],
      [x, hingeY + 0.085, cz + 0.141],
      [x, hingeY, cz + 0.165]
    ];
    ribbon(a, arch, 0.01, brass, 7);
    a.rod([x - 0.043, hingeY, hingeZ], [x + 0.043, hingeY, hingeZ], 0.019, brass, undefined, 8);
  }
  const latchX = cx + 0.105;
  const retainingBow: XYZ[] = [
    [latchX, hingeY, hingeZ],
    [latchX, hingeY + 0.092, cz - 0.133],
    [latchX, hingeY + 0.134, cz - 0.035],
    [latchX, hingeY + 0.126, cz + 0.073],
    [latchX, hingeY + 0.074, cz + 0.146],
    [latchX, hingeY, cz + 0.165]
  ];
  ribbon(a, retainingBow, 0.007, bronze, 6);
  for (const side of [-1, 1])
    a.rod(
      [cx - offset, hingeY + 0.121, cz + side * 0.089],
      [cx + offset, hingeY + 0.121, cz + side * 0.089],
      0.006,
      bronze,
      undefined,
      6
    );
  a.rod(
    [cx - offset, hingeY + 0.078, cz - 0.147],
    [cx + offset, hingeY + 0.078, cz - 0.147],
    0.009,
    bronze,
    undefined,
    7
  );
  a.rod([cx - offset, hingeY, cz + 0.164], [cx + offset, hingeY, cz + 0.164], 0.01, bronze, undefined, 7);
  a.box(cx + 0.236, hingeY - 0.004, cz + 0.171, 0.065, 0.018, 0.029, brass);
}

function cartKey(a: Builder) {
  const start = a.parts.length;
  drawWardKey(a, [0, 0, 0], chapterKeyLength.garden, -0.085);
  const mount = new T.Matrix4()
    .makeRotationX(-Math.PI / 2)
    .setPosition(keyHome[0] + keySeatOffset, keyHeight, keyHome[2]);
  for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(mount);
}

const lidPose = new T.Matrix4();

export const gardenTransfer: HouseObject = {
  id: 'plantcarts',
  room: 'garden',
  revision: 'garden-rail-carts-1',
  slidingRails: true,
  latches: true,
  name: ['Садовые тележки', 'Potting trolleys'],
  goal: [
    'Сдвигайте тележки вдоль полозьев. Освободите путь для ключа к лотку справа.',
    'Slide each trolley along its rails. Clear a path for the key to the brass dock on the right.'
  ],
  success: ['Ключ можно взять из лотка.', 'Take the key from the dock.'],
  working: [
    'Тележка заезжает в лоток, и защёлка открывается.',
    'The trolley rolls into the dock and the cover unlatches.'
  ],
  blocked: () => [
    'Тележка упёрлась. Сначала освободите соседнюю клетку.',
    'The trolley is blocked. Clear the space beside it first.'
  ],
  origin: [1.978, -4.795, 1.512],
  yaw: -Math.PI / 2,
  eye: [0.23, 5.33, 1.66],
  look: [0.23, 1.46, 0.1],
  width: 3.64,
  height: 2.91,
  voice: 'wheel',
  completionSeconds: 1.6,
  pickup: { point: offeredKey, radius: 0.27, carrier: cart.id },
  practical: {
    point: [offeredKey[0] + 0.08, offeredKey[1] + 0.33, keyHome[2] - 0.18],
    color: [1, 0.69, 0.4],
    power: 0.24
  },
  controls: gardenControls,
  isSolved: gardenSolved,
  hint: gardenHint,
  canSet: gardenCanSet,
  validValues: gardenValidValues,
  build({ a, part }) {
    materials(a);
    part('support', () => {
      bench(a);
      receiveDock(a);
    });
    for (const c of plantCarts) part(c.id, () => carriage(a, c));
    part('keyCart:lid', () => hood(a));
    part('reward-key', () => cartKey(a));
    part('dock-latch', () => {
      const x = edge + 0.41,
        z = keyHome[2] + 0.225;
      a.box(x, deckY + 0.089, z, 0.22, 0.057, 0.05, iron);
      a.box(x - 0.106, deckY + 0.112, z - 0.02, 0.046, 0.039, 0.086, brass);
    });
  },
  pose(p) {
    const dock = T.MathUtils.smootherstep(p.phase, 0.06, 0.67),
      settle = T.MathUtils.smoothstep(p.phase, 0.53, 0.7);
    const travel =
      (p.shown(cart.id) - cart.start) * railPitch + cartExit * dock + 0.015 * Math.sin(settle * Math.PI);
    const open = T.MathUtils.smootherstep(p.phase, 0.57, 0.95);
    p.shift(cart.id, travel, 0, 0);
    p.shift('reward-key', travel, 0.02 * open, 0);
    p.visible('reward-key', !p.keyTaken);
    p.shift('dock-latch', 0.06 * T.MathUtils.smoothstep(p.phase, 0.48, 0.68), 0, 0);
    const angle = -1.78 * open,
      cos = Math.cos(angle),
      sin = Math.sin(angle);
    lidPose.makeRotationX(angle);
    lidPose.setPosition(travel, hingeY * (1 - cos) + hingeZ * sin, hingeZ * (1 - cos) - hingeY * sin);
    p.matrix('keyCart:lid', lidPose);
  }
};
