import * as T from 'three';
import type { Builder } from '../../src/geometry';
import { random } from '../../src/materials';
import type { Craft, HouseObject, XYZ } from '../../src/objects/types';
import { circle, ribbon, solid, type Point2 } from '../era-craft';

const brass = 'stageGold',
  bronze = 'stageBronze',
  iron = 'stagePipe',
  enamel = 'promptShade';
const shellac = 'promptBakelite',
  porcelain = 'promptPorcelain',
  paper = 'promptPaper',
  braid = 'promptBraid';
const axis: XYZ = [0.92847669, 0, -0.37139068],
  travel = 0.59,
  mouth: XYZ = [0.764, 0.235, 0.12];
const globe: XYZ = [-0.47, 0.67, 0.08];
const angle = Math.atan2(axis[0], axis[2]);
const along = (pos: XYZ, length: number): XYZ => [
  pos[0] + axis[0] * length,
  pos[1] + axis[1] * length,
  pos[2] + axis[2] * length
];
const start = along(mouth, -travel - 0.125),
  rootCord: XYZ = [-0.785, 0.183, 0.308];
const segments = 14,
  cordLength = 1.44;
const vec = (p: XYZ) => new T.Vector3(...p);
const yAxis = new T.Vector3(0, 1, 0);

function transform(a: Builder, m: T.Matrix4, draw: () => void) {
  const first = a.parts.length;
  draw();
  for (let i = first; i < a.parts.length; i++) a.parts[i].m.premultiply(m);
}
function station(a: Builder, p: XYZ, yaw: number, draw: () => void) {
  const m = new T.Matrix4().makeRotationY(yaw);
  m.setPosition(...p);
  transform(a, m, draw);
}
function scoreArt(c: CanvasRenderingContext2D, w: number, h: number) {
  const rng = random(7128),
    page = c.createLinearGradient(0, 0, w, 0);
  page.addColorStop(0, '#ddc6a0');
  page.addColorStop(0.42, '#f5e7cd');
  page.addColorStop(0.497, '#aa8e73');
  page.addColorStop(0.517, '#d8bd99');
  page.addColorStop(0.78, '#f1dfbd');
  page.addColorStop(1, '#dbbd98');
  c.fillStyle = page;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 7100; i++) {
    c.fillStyle = i % 5 ? 'rgba(86,57,48,.06)' : 'rgba(255,250,229,.21)';
    c.fillRect(rng() * w, rng() * h, rng() * 2 + 0.5, 0.8);
  }
  c.strokeStyle = '#a7805e';
  c.lineWidth = 1.65;
  for (const side of [0, 1]) {
    c.strokeRect(w * (side * 0.49 + 0.037), h * 0.063, w * 0.43, h * 0.877);
    c.strokeStyle = '#ba9b73';
  }
  c.fillStyle = '#6a4c45';
  c.textAlign = 'center';
  c.font = 'italic ' + Math.round(h * 0.082) + 'px Georgia';
  c.fillText('Ouverture', w * 0.249, h * 0.205);
  for (const [i, x, y, len] of [
    [0, 0.07, 0.3, 0.37],
    [1, 0.07, 0.53, 0.37],
    [2, 0.54, 0.21, 0.39],
    [3, 0.54, 0.46, 0.39],
    [4, 0.54, 0.72, 0.39]
  ]) {
    c.lineWidth = 0.9;
    c.strokeStyle = '#887060';
    c.fillStyle = '#554743';
    for (let j = 0; j < 5; j++) {
      const yy = (y + j * 0.026) * h;
      c.beginPath();
      c.moveTo(x * w, yy);
      c.lineTo((x + len) * w, yy);
      c.stroke();
    }
    for (let k = 0; k < 7; k++) {
      const px = (x + 0.04 + k * 0.044) * w,
        py = (y + 0.082 - 0.013 * ((k * k + 3 * k + i * 2) % 8)) * h;
      c.save();
      c.translate(px, py);
      c.rotate(-0.26);
      c.beginPath();
      c.ellipse(0, 0, h * 0.018, h * 0.011, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
      c.strokeStyle = '#604b42';
      c.lineWidth = 1.7;
      c.beginPath();
      c.moveTo(px + h * 0.014, py);
      c.lineTo(px + h * 0.014, py - h * 0.088);
      c.stroke();
      if (k === 2 || k === 5) {
        c.beginPath();
        c.moveTo(px + h * 0.014, py - h * 0.088);
        c.lineTo(px + h * 0.045, py - h * 0.065);
        c.lineTo(px + h * 0.028, py - h * 0.04);
        c.stroke();
      }
    }
  }
  c.textAlign = 'center';
  c.font = 'italic ' + Math.round(h * 0.047) + 'px Georgia';
  c.fillStyle = '#8b6b54';
  c.fillText('Andante', w * 0.23, h * 0.787);
  for (const x of [0.246, 0.746]) {
    c.fillRect(w * (x - 0.018), h * 0.88, w * 0.036, 1);
  }
}
function woven(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = '#462d31';
  c.fillRect(0, 0, w, h);
  for (let i = -13; i < 23; i++) {
    const x = (i * w) / 8;
    c.lineWidth = w * 0.044;
    c.strokeStyle = i % 3 ? '#75533e' : '#9f7750';
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + w * 0.61, h);
    c.stroke();
    c.lineWidth = w * 0.029;
    c.strokeStyle = '#4c3840';
    c.beginPath();
    c.moveTo(x - w * 0.62, h);
    c.lineTo(x, 0);
    c.stroke();
  }
}
function prep(a: Builder) {
  a.material(enamel, { color: '#3c4054', roughness: 0.32, metalness: 0.26 });
  a.material(shellac, { color: '#553134', roughness: 0.26, metalness: 0.06 });
  a.material(porcelain, { color: '#d6bf97', roughness: 0.43 });
  a.material('promptReflector', { color: '#c39a63', roughness: 0.26, metalness: 0.65 });
  a.material('promptBulbCold', { color: '#998d84', roughness: 0.38, metalness: 0.11 });
  a.material('promptBulbLit', { color: '#ffe1aa', emissive: '#ffc273', emissiveIntensity: 2.2, roughness: 0.3 });
  a.material('promptSocketWell', { color: '#251d25', roughness: 0.85 });
  a.canvasMat(paper, 448, 235, scoreArt, { roughness: 0.84 });
  a.canvasMat(braid, 64, 96, woven, { roughness: 0.88 });
}
function brackets(a: Builder) {
  a.box(0.005, 0.027, -0.003, 2.1, 0.086, 0.58, 'woodgrain');
  a.box(0.005, 0.019, 0.295, 2.125, 0.068, 0.043, bronze);
  a.box(0.005, -0.04, 0.19, 2.02, 0.065, 0.076, iron);
  for (const x of [-0.83, 0.86]) {
    a.box(x, -0.19, -0.098, 0.091, 0.4, 0.086, iron);
    a.rod([x, -0.37, -0.11], [x, -0.018, 0.275], 0.026, bronze, undefined, 7);
    a.cyl(x, -0.325, -0.037, 0.032, 0.032, 0.024, brass, 7, Math.PI / 2);
    a.cyl(x, 0.078, 0.208, 0.024, 0.024, 0.014, bronze, 6);
  }
}
function sockets(a: Builder) {
  const rear = along(mouth, 0.135);
  a.box(rear[0], 0.135, rear[2], 0.21, 0.11, 0.24, 'stagePipe', 0, angle);
  a.box(rear[0], 0.09, rear[2], 0.29, 0.053, 0.32, bronze, 0, angle);
  station(a, mouth, angle, () => {
    for (const s of [-1, 1]) a.cyl(s * 0.103, -0.142, 0.206, 0.023, 0.025, 0.019, brass, 6);
    a.cyl(0, 0, 0.212, 0.132, 0.152, 0.239, shellac, 22, Math.PI / 2);
    a.torus(0, 0, 0.266, 0.128, 0.016, bronze);
    a.torus(0, 0, 0.111, 0.143, 0.012, bronze);
    const holes = [-0.055, 0.055].map((y) => circle(0, y, 0.029, 14).reverse());
    solid(a, circle(0, 0, 0.147, 36), 0, 0.093, porcelain, holes);
    a.cyl(0, 0, 0.103, 0.145, 0.145, 0.014, 'promptSocketWell', 24, Math.PI / 2);
    for (const y of [-0.055, 0.055]) {
      a.torus(0, y, -0.002, 0.029, 0.0072, bronze);
    }
    a.torus(0, 0, 0.006, 0.144, 0.0105, brass);
    for (const x of [-0.096, 0.096]) {
      a.cyl(x, 0, -0.008, 0.01, 0.01, 0.008, bronze, 8, Math.PI / 2);
      a.box(x, 0, -0.013, 0.011, 0.002, 0.002, iron, 0, 0, 0.41);
    }
  });
  const out = along(mouth, 0.31);
  ribbon(
    a,
    [out, [out[0] + 0.02, 0.17, out[2] - 0.067], [out[0] + 0.01, 0.11, -0.27], [out[0] + 0.02, -0.32, -0.37]],
    0.031,
    iron,
    8
  );
}
function plug(a: Builder) {
  station(a, start, angle, () => {
    const line: Point2[] = [
      [-0.057, -0.108],
      [0.057, -0.108],
      [0.094, -0.084],
      [0.101, 0.082],
      [0.065, 0.109],
      [-0.064, 0.109],
      [-0.099, 0.079],
      [-0.098, -0.076]
    ];
    solid(a, line, -0.093, 0.198, shellac);
    a.cyl(0, 0, 0.115, 0.102, 0.104, 0.027, porcelain, 24, Math.PI / 2);
    a.cyl(0, 0, -0.102, 0.074, 0.086, 0.034, bronze, 16, Math.PI / 2);
    a.cyl(0, 0, -0.144, 0.057, 0.073, 0.059, iron, 12, Math.PI / 2);
    for (let i = 0; i < 4; i++) a.torus(0, 0, -0.169 - i * 0.01, 0.055 - i * 0.004, 0.0064, shellac);
    for (const y of [-0.055, 0.055]) {
      a.cyl(0, y, 0.183, 0.021, 0.021, 0.137, brass, 10, Math.PI / 2);
      a.cyl(0, y, 0.255, 0.017, 0.02, 0.016, bronze, 10, Math.PI / 2);
    }
    for (const s of [-1, 1])
      for (const z of [-0.049, -0.01, 0.028, 0.066]) a.box(s * 0.097, 0, z, 0.011, 0.104, 0.014, bronze);
    a.cyl(0, 0.109, 0.017, 0.022, 0.022, 0.013, brass, 10);
    a.box(0, 0.117, 0.017, 0.028, 0.003, 0.005, iron, 0, 0.44);
  });
}
function book(a: Builder) {
  const m = new T.Matrix4().makeRotationX(-0.93);
  m.setPosition(-0.295, 0.283, 0.036);
  transform(a, m, () => {
    const shape: Point2[] = [
      [-0.45, -0.215],
      [-0.4, -0.24],
      [0.417, -0.24],
      [0.452, -0.207],
      [0.431, 0.24],
      [0.383, 0.255],
      [-0.415, 0.25],
      [-0.457, 0.217]
    ];
    solid(a, shape, -0.034, 0.048, 'stageDark');
    for (const side of [-1, 1]) {
      a.box(side * 0.206, 0.006, 0.027, 0.406, 0.448, 0.018, 'parchment');
      a.box(side * 0.206, -0.219, 0.03, 0.402, 0.009, 0.026, bronze);
    }
    a.mesh(new a.T.PlaneGeometry(0.808, 0.438), paper, 0, 0.008, 0.042);
    for (const side of [-1, 1]) a.cyl(side * 0.37, -0.205, 0.058, 0.023, 0.018, 0.04, bronze, 10, Math.PI / 2);
    a.box(0.281, -0.244, 0.043, 0.03, 0.098, 0.006, shellac, 0, 0, -0.067);
  });
  for (const s of [-1, 1]) {
    const x = -0.295 + s * 0.324;
    ribbon(
      a,
      [
        [x, 0.079, -0.092],
        [x, 0.34, -0.165],
        [x, 0.42, -0.133]
      ],
      0.021,
      bronze,
      6
    );
  }
}
function lamp(a: Builder) {
  a.lathe(
    -0.665,
    0.071,
    -0.104,
    [
      [0.155, 0],
      [0.179, 0.018],
      [0.176, 0.043],
      [0.132, 0.073],
      [0.089, 0.087],
      [0.071, 0.119],
      [0.055, 0.125],
      [0.049, 0.148]
    ],
    bronze,
    18
  );
  a.rod([-0.665, 0.191, -0.104], [-0.665, 0.681, -0.104], 0.033, brass, undefined, 9);
  for (const y of [0.204, 0.305, 0.63]) a.cyl(-0.665, y, -0.104, 0.047, 0.047, 0.026, bronze, 10);
  const route: XYZ[] = [
    [-0.665, 0.62, -0.104],
    [-0.662, 0.76, -0.105],
    [-0.642, 0.865, -0.111],
    [-0.585, 0.937, -0.097],
    [-0.505, 0.946, -0.079],
    [-0.458, 0.922, -0.058],
    [-0.444, 0.871, -0.04]
  ];
  const curve = new T.CatmullRomCurve3(route.map(vec));
  a.mesh(new T.TubeGeometry(curve, 17, 0.03, 8, false), brass);
  a.cyl(-0.665, 0.666, -0.104, 0.064, 0.064, 0.072, enamel, 10, 0, 0, Math.PI / 2);
  const shade = new T.Matrix4().compose(
    new T.Vector3(-0.455, 0.827, -0.018),
    new T.Quaternion().setFromEuler(new T.Euler(-0.52, 0, 0.08)),
    new T.Vector3(1, 1, 1)
  );
  transform(a, shade, () => {
    a.lathe(
      0,
      0,
      0,
      [
        [0.037, 0.092],
        [0.077, 0.087],
        [0.084, 0.062],
        [0.078, 0.043],
        [0.119, 0.027],
        [0.157, -0.019],
        [0.199, -0.095],
        [0.228, -0.126],
        [0.235, -0.139]
      ],
      enamel,
      28
    );
    a.lathe(
      0,
      0,
      0,
      [
        [0.235, -0.139],
        [0.226, -0.144],
        [0.206, -0.112],
        [0.179, -0.08],
        [0.139, -0.013],
        [0.09, 0.037],
        [0.055, 0.044]
      ],
      'promptReflector',
      28
    );
    a.torus(0, -0.137, 0, 0.23, 0.012, brass, Math.PI / 2);
    a.lathe(
      0,
      0,
      0,
      [
        [0.054, 0.057],
        [0.049, 0.02],
        [0.049, 0.004],
        [0.045, -0.022],
        [0.036, -0.031]
      ],
      porcelain,
      12
    );
    for (let i = 0; i < 3; i++) a.cyl(0, -0.01 - i * 0.011, 0, 0.046, 0.046, 0.005, bronze, 12);
  });
  ribbon(a, [[-0.663, 0.169, -0.102], [-0.735, 0.146, -0.028], [-0.773, 0.144, 0.151], rootCord], 0.024, braid, 9);
  a.cyl(rootCord[0], rootCord[1] - 0.029, rootCord[2] - 0.009, 0.043, 0.055, 0.081, bronze, 10);
}
function bulb(a: Builder, material: string) {
  const m = new T.Matrix4().compose(
    new T.Vector3(...globe),
    new T.Quaternion().setFromEuler(new T.Euler(-0.52, 0, 0.08)),
    new T.Vector3(1, 1, 1)
  );
  transform(a, m, () => {
    a.lathe(
      0,
      0,
      0,
      [
        [0, -0.102],
        [0.025, -0.098],
        [0.053, -0.082],
        [0.071, -0.051],
        [0.072, -0.027],
        [0.064, 0.004],
        [0.044, 0.037],
        [0.035, 0.064],
        [0.036, 0.104],
        [0.032, 0.122],
        [0, 0.123]
      ],
      material,
      18
    );
  });
}
function curveAt(fraction: number) {
  const end = along(start, travel * fraction - 0.199);
  const startVec = vec(rootCord),
    endVec = vec(end);
  const points = Array.from({ length: segments + 1 }, () => new T.Vector3());
  function length(sag: number) {
    let sum = 0;
    for (let i = 0; i <= segments; i++) {
      const u = i / segments,
        curve = 4 * u * (1 - u);
      const p = points[i].copy(startVec).lerp(endVec, u);
      p.y -= sag * curve * 0.84;
      p.z += sag * curve * 0.59;
      p.x -= 0.11 * Math.sin(2 * Math.PI * u) * (1 - fraction * 0.68);
      if (i) sum += p.distanceTo(points[i - 1]);
    }
    return sum;
  }
  let lo = 0,
    hi = 0.94;
  for (let j = 0; j < 15; j++) {
    const mid = (lo + hi) * 0.5;
    if (length(mid) < cordLength) lo = mid;
    else hi = mid;
  }
  length((lo + hi) * 0.5);
  return points;
}
function bone(a: T.Vector3, b: T.Vector3) {
  const delta = b.clone().sub(a),
    len = delta.length();
  return new T.Matrix4().compose(
    a.clone().lerp(b, 0.5),
    new T.Quaternion().setFromUnitVectors(yAxis, delta.divideScalar(len)),
    new T.Vector3(1, len, 1)
  );
}
const rest = curveAt(0),
  bind = Array.from({ length: segments }, (_, i) => bone(rest[i], rest[i + 1]).invert());
let cablePosition = -1;
const deformed = Array.from({ length: segments }, () => new T.Matrix4());
function build(kit: Craft) {
  const a = kit.a;
  prep(a);
  kit.part('support', () => brackets(a));
  kit.part('base', () => {
    book(a);
    sockets(a);
    lamp(a);
  });
  kit.part('plug', () => plug(a));
  kit.part('bulb-cold', () => bulb(a, 'promptBulbCold'));
  kit.part('bulb-hot', () => bulb(a, 'promptBulbLit'));
  for (let i = 0; i < segments; i++)
    kit.part('cord' + i, () => {
      a.rod(rest[i].toArray() as XYZ, rest[i + 1].toArray() as XYZ, 0.023, braid, undefined, 9);
      if (i) a.ball(rest[i].x, rest[i].y, rest[i].z, 0.0234, 0.0234, 0.0234, braid, 7);
    });
}
export const circuit: HouseObject = {
  id: 'circuit',
  room: 'theatre',
  name: ['Лампа суфлёра', 'The prompter’s lamp'],
  goal: ['Вставьте вилку в розетку, чтобы осветить ноты.', 'Slide the plug into the socket to light the score.'],
  success: ['Лампа зажглась. Суфлёр снова видит ноты.', 'The lamp is on. The prompter can read the score.'],
  origin: [-4.77, -4.77, -2.13],
  yaw: 0.1,
  eye: [-0.32, 0.86, 2.18],
  look: [0.0, 0.2, 0.08],
  width: 2.34,
  height: 1.78,
  practical: { point: globe, power: 1.55, color: [1, 0.59, 0.26] },
  controls: [
    {
      id: 'plug',
      label: ['Вилка', 'Plug'],
      point: start,
      axis,
      step: travel,
      min: 0,
      max: 1,
      start: 0,
      goal: 1,
      radius: 0.16,
      voice: 'metal'
    }
  ],
  build,
  pose(p) {
    const f = Math.max(0, Math.min(1, p.shown('plug')));
    if (Math.abs(f - cablePosition) > 1e-6) {
      const path = curveAt(f);
      for (let i = 0; i < segments; i++) deformed[i].multiplyMatrices(bone(path[i], path[i + 1]), bind[i]);
      cablePosition = f;
    }
    for (let i = 0; i < segments; i++) p.matrix('cord' + i, deformed[i]);
    p.visible('bulb-cold', p.done < 0.25);
    p.visible('bulb-hot', p.done >= 0.25);
  },
  voice: 'spark'
};
