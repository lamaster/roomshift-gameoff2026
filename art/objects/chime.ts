import * as T from 'three';
import type { Builder } from '../../src/geometry';
import type { Craft, HouseObject, XYZ } from '../../src/objects/types';

const pi = Math.PI,
  bassX = -0.401,
  trebleX = 0.376,
  slide = 0.345;
const rimY = 0.531,
  bellZ = 0.302,
  shaftZ = 0.37,
  pivotY = 0.238;
const rightPin = trebleX - 0.171,
  leftPin = bassX - 0.175;
const rightStart = rightPin - slide;

function moulding(a: Builder) {
  const crown = new a.T.Shape();
  crown.moveTo(-0.784, 1.105);
  crown.quadraticCurveTo(-0.708, 1.135, -0.641, 1.153);
  crown.bezierCurveTo(-0.47, 1.113, -0.253, 1.183, -0.116, 1.195);
  crown.quadraticCurveTo(0, 1.237, 0.116, 1.195);
  crown.bezierCurveTo(0.253, 1.183, 0.47, 1.113, 0.641, 1.153);
  crown.lineTo(0.782, 1.105);
  crown.lineTo(0.758, 1.043);
  crown.bezierCurveTo(0.465, 1.02, 0.236, 1.098, 0, 1.107);
  crown.bezierCurveTo(-0.236, 1.098, -0.465, 1.02, -0.758, 1.043);
  crown.closePath();
  const body = new a.T.ExtrudeGeometry(crown, {
    depth: 0.185,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.01,
    bevelSegments: 1,
    curveSegments: 6
  });
  a.mesh(body, 'salonCase', 0, 0, 0.021);
  const lip: XYZ[] = [
    [-0.758, 1.064, 0.21],
    [-0.55, 1.061, 0.21],
    [-0.294, 1.086, 0.21],
    [0, 1.129, 0.21],
    [0.294, 1.086, 0.21],
    [0.55, 1.061, 0.21],
    [0.758, 1.064, 0.21]
  ];
  for (let j = 1; j < lip.length; j++) a.rod(lip[j - 1], lip[j], 0.009, 'salonFoil', 0.009, 7);
  a.ball(0, 1.166, 0.22, 0.072, 0.032, 0.017, 'salonGilt', 14);
  for (const side of [-1, 1]) {
    a.box(side * 0.714, 0.994, 0.031, 0.101, 0.286, 0.092, 'salonBole');
    a.box(side * 0.714, 1.009, 0.084, 0.113, 0.163, 0.041, 'salonCase');
    a.cyl(side * 0.714, 0.981, 0.111, 0.021, 0.02, 0.014, 'salonFoil', 11, pi / 2);
    a.rod([side * 0.713, 0.875, 0.053], [side * 0.713, 1.038, 0.252], 0.023, 'salonGilt', 0.037, 10);
    a.rod([side * 0.714, 1.06, 0.086], [side * 0.714, 1.06, 0.307], 0.034, 'salonCase', 0.042, 12);
    a.rod([side * 0.77, 0.126, 0.014], [side * 0.73, 0.156, 0.366], 0.033, 'salonGilt', 0.026, 10);
    a.rod([side * 0.75, -0.01, 0.028], [side * 0.728, 0.14, 0.34], 0.02, 'salonCopper', 0.021);
    a.box(side * 0.751, 0.066, 0.014, 0.097, 0.232, 0.069, 'salonCase');
    for (const y of [-0.028, 0.148]) a.cyl(side * 0.751, y, 0.056, 0.019, 0.019, 0.009, 'salonFoil', 8, pi / 2);
  }
  a.rod([-0.74, 1.058, 0.302], [0.74, 1.058, 0.302], 0.036, 'salonCase', 0.036, 16);
  a.rod([-0.719, 0.164, shaftZ], [0.719, 0.164, shaftZ], 0.023, 'salonBrassPipe', 0.023, 14);
  a.rod([-0.719, 0.119, 0.253], [0.719, 0.119, 0.253], 0.023, 'salonSpottedTin', 0.023, 14);
  for (const s of [-1, 1]) {
    a.ball(s * 0.761, 1.058, 0.302, 0.057, 0.058, 0.057, 'salonGilt', 14);
    a.ball(s * 0.738, 0.163, shaftZ, 0.044, 0.044, 0.044, 'salonGilt', 13);
  }
}

function castBell(a: Builder, x: number, rad: number, height: number, warm: boolean) {
  const mat = warm ? 'salonBrassPipe' : 'salonSpottedTin',
    rim = warm ? 'salonFoil' : 'salonIvory';
  const profile = [
    [0, 0.9],
    [0.19, 0.89],
    [0.29, 0.79],
    [0.37, 0.6],
    [0.48, 0.39],
    [0.64, 0.21],
    [0.84, 0.094],
    [0.91, 0.048],
    [0.925, 0.015],
    [0.964, 0],
    [1.017, 0.008],
    [1.028, 0.028],
    [1.01, 0.052],
    [0.955, 0.072],
    [0.884, 0.095],
    [0.7, 0.2],
    [0.587, 0.32],
    [0.49, 0.45],
    [0.415, 0.62],
    [0.369, 0.76],
    [0.324, 0.85],
    [0.265, 0.903],
    [0.19, 0.94],
    [0.17, 0.982],
    [0.105, 1],
    [0, 1]
  ].map(([r, h]) => [r * rad, h * height]);
  a.lathe(x, rimY, bellZ, profile, mat, 36);
  for (const [radius, h, thick] of [
    [0.974, 0.073, 0.0062],
    [0.85, 0.117, 0.0045],
    [0.487, 0.445, 0.005],
    [0.403, 0.648, 0.005],
    [0.281, 0.882, 0.005]
  ]) {
    a.torus(x, rimY + h * height, bellZ, rad * radius, thick, rim, pi / 2);
  }
  const peak = rimY + height;
  a.cyl(x, peak + 0.011, bellZ, rad * 0.128, rad * 0.145, 0.029, 'salonCopper', 12);
  a.torus(x, peak + 0.043, bellZ, 0.03, 0.008, 'salonGilt');
  a.rod([x, peak + 0.064, bellZ], [x, 1.068, bellZ], 0.011, 'salonPeg', 0.013, 10);
  for (const side of [-1, 1]) {
    a.rod(
      [x + side * 0.051, 1.075, bellZ - 0.019],
      [x + side * 0.033, peak + 0.067, bellZ + 0.007],
      0.012,
      'salonGilt',
      0.011
    );
  }
  a.cyl(x, peak + 0.072, bellZ + 0.006, 0.014, 0.014, 0.085, 'salonFoil', 10, 0, 0, pi / 2);
  const badgeY = rimY + height * 0.53,
    badgeZ = bellZ + rad * 0.477;
  a.ball(x, badgeY, badgeZ, 0.036, 0.045, 0.01, rim, 14);
  a.ball(x, badgeY, badgeZ + 0.008, 0.028, 0.036, 0.007, warm ? 'salonCopper' : 'salonPeg', 14);
  for (const side of [-1, 1]) {
    a.rod(
      [x, badgeY - 0.021, badgeZ + 0.016],
      [x + side * 0.016, badgeY - 0.006, badgeZ + 0.016],
      0.0027,
      rim,
      0.0032,
      7
    );
    a.rod(
      [x + side * 0.016, badgeY - 0.006, badgeZ + 0.016],
      [x + side * 0.012, badgeY + 0.018, badgeZ + 0.016],
      0.0032,
      rim,
      0.0035,
      7
    );
  }
  a.rod(
    [x - 0.013, badgeY + 0.012, badgeZ + 0.017],
    [x + 0.013, badgeY + 0.012, badgeZ + 0.017],
    0.0024,
    rim,
    0.0024,
    6
  );
  for (const dx of [-0.005, 0.001, 0.007])
    a.rod(
      [x + dx, badgeY - 0.014, badgeZ + 0.016],
      [x + dx, badgeY + 0.012, badgeZ + 0.016],
      0.0014,
      rim,
      0.0014,
      6
    );
}

function carriage(a: Builder, x: number, active: boolean) {
  a.box(x, 0.151, 0.314, 0.154, 0.074, 0.154, active ? 'salonCarmine' : 'salonCase');
  for (const z of [0.262, 0.37]) a.cyl(x, 0.148, z, 0.036, 0.038, 0.173, 'salonGilt', 12, 0, 0, pi / 2);
  for (const dx of [-0.057, 0.057]) a.box(x + dx, 0.193, 0.346, 0.026, 0.098, 0.071, 'salonCopper');
  a.rod([x - 0.087, pivotY, shaftZ], [x + 0.086, pivotY, shaftZ], 0.029, 'salonFoil', 0.029, 12);
  if (active) {
    for (const xx of [x - 0.056, x + 0.056])
      a.rod([xx, 0.147, 0.361], [xx, 0.138, 0.432], 0.013, 'salonFoil', 0.014, 9);
    a.rod([x - 0.075, 0.139, 0.437], [x + 0.075, 0.139, 0.437], 0.034, 'salonCarmine', 0.034, 14);
    for (const xx of [x - 0.076, x + 0.076])
      a.cyl(xx, 0.139, 0.437, 0.031, 0.031, 0.014, 'salonGilt', 12, 0, 0, pi / 2);
  }
}

function striker(a: Builder, x: number, active: boolean) {
  const anchor: XYZ = [x, pivotY, shaftZ],
    target: XYZ = [x + 0.18, 0.463, shaftZ];
  a.cyl(x, pivotY, shaftZ, 0.034, 0.034, 0.068, 'salonCase', 16, pi / 2);
  a.rod(anchor, [x + 0.104, 0.352, shaftZ], 0.02, 'salonCase', 0.015, 12);
  a.rod([x + 0.097, 0.345, shaftZ], target, 0.014, 'salonGilt', 0.021, 11);
  a.rod([x + 0.149, 0.427, shaftZ], [x + 0.177, 0.467, shaftZ], 0.027, 'salonCopper', 0.032, 12);
  a.ball(...target, 0.055, 0.055, 0.052, active ? 'salonCarmine' : 'salonWireBlue', 16);
  a.torus(...target, 0.051, 0.0037, 'salonString', pi / 2 - 0.43);
  a.ball(x + 0.18, 0.467, shaftZ + 0.049, 0.012, 0.012, 0.005, 'salonPeg', 8);
}

function drive(a: Builder) {
  a.rod([-0.689, 0.091, 0.248], [0.578, 0.091, 0.248], 0.015, 'salonGilt', 0.015, 12);
  for (const x of [leftPin, rightPin]) {
    a.cyl(x, 0.098, 0.25, 0.052, 0.052, 0.026, 'salonPeg', 12, 0, 0, pi / 2);
    a.box(x, 0.092, 0.369, 0.203, 0.018, 0.053, 'salonGilt');
    for (const s of [-1, 1]) a.box(x + s * 0.095, 0.119, 0.369, 0.015, 0.066, 0.049, 'salonFoil');
  }
  a.cyl(-0.639, 0.121, 0.253, 0.069, 0.069, 0.1, 'salonCopper', 15, 0, 0, pi / 2);
  for (let j = 0; j < 4; j++) a.torus(-0.675 + j * 0.024, 0.121, 0.253, 0.068, 0.005, 'salonFoil', 0, pi / 2);
  a.rod([-0.65, 0.109, 0.188], [-0.65, -0.038, 0.183], 0.006, 'salonString', 0.006, 6);
  a.lathe(
    -0.65,
    -0.155,
    0.183,
    [
      [0, 0],
      [0.024, 0.012],
      [0.037, 0.041],
      [0.038, 0.077],
      [0.025, 0.105],
      [0.009, 0.119],
      [0, 0.12]
    ],
    'salonGilt',
    12
  );
}

const fixedPivot: XYZ = [leftPin, pivotY, shaftZ];
const rightPivot: XYZ = [rightStart, pivotY, shaftZ];
const movingMatrix = new T.Matrix4(),
  basis = new T.Matrix4(),
  around = new T.Matrix4(),
  offset = new T.Matrix4();
const moveOrigin = new T.Vector3(...rightPivot);
function pulse(t: number, start: number, peak: number, end: number) {
  if (t <= start || t >= end) return 0;
  if (t < peak) {
    const p = (t - start) / (peak - start);
    return p * p;
  }
  const q = (t - peak) / (end - peak);
  return (1 - q) * (1 - q) * Math.cos(q * 4.6);
}

export const chime: HouseObject = {
  id: 'chime',
  room: 'salon',
  name: ['Салонные колокольчики', 'Parlour Bells'],
  goal: ['Подвиньте красный молоточек под пустой колокол.', 'Slide the red hammer underneath the empty bell.'],
  success: ['Оба колокольчика прозвенели.', 'The two bells rang together.'],
  origin: [2.17, -2.54, 3.548],
  yaw: pi,
  eye: [0.26, 0.638, 1.96],
  look: [0, 0.57, 0.22],
  width: 1.85,
  height: 1.51,
  controls: [
    {
      id: 'hammer',
      label: ['Молоточек', 'Bell hammer'],
      point: [rightStart, 0.139, 0.437],
      axis: [1, 0, 0],
      step: slide / 2,
      min: 0,
      max: 2,
      start: 0,
      goal: 2,
      voice: 'wood'
    }
  ],
  voice: 'bell',
  build(k) {
    const a = k.a;
    a.material('salonCarmine', { color: '#ac3b37' }).userData.spec = 0.21;
    k.part('support', () => moulding(a));
    k.part('base', () => {
      drive(a);
      carriage(a, leftPin, false);
    });
    k.part('leftBell', () => castBell(a, bassX, 0.246, 0.427, false));
    k.part('rightBell', () => castBell(a, trebleX, 0.207, 0.373, true));
    k.part('hammer', () => carriage(a, rightStart, true));
    k.part('leftStriker', () => striker(a, leftPin, false));
    k.part('rightStriker', () => striker(a, rightStart, true));
  },
  pose(p) {
    const left = pulse(p.done, 0, 0.2, 0.63),
      right = pulse(p.done, 0.18, 0.43, 0.96);
    p.turn('leftStriker', fixedPivot, [0, 0, 1], 0.84 * left);
    const dx = p.shown('hammer') * slide * 0.5;
    movingMatrix
      .makeTranslation(dx, 0, 0)
      .multiply(basis.makeTranslation(moveOrigin.x, moveOrigin.y, moveOrigin.z))
      .multiply(around.makeRotationZ(0.738 * right))
      .multiply(offset.makeTranslation(-moveOrigin.x, -moveOrigin.y, -moveOrigin.z));
    p.matrix('rightStriker', movingMatrix);
    const tremble = (t: number, at: number) =>
      t > at ? Math.sin((t - at) * 62) * (1 - t) * Math.exp(-(t - at) * 8) : 0;
    p.turn('leftBell', [bassX, 1.06, bellZ], [0, 0, 1], tremble(p.done, 0.2) * 0.021);
    p.turn('rightBell', [trebleX, 1.06, bellZ], [0, 0, 1], tremble(p.done, 0.43) * 0.027);
  }
};
