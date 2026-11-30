import type { Builder } from '../src/geometry';
import type { Point2, Point3 } from './era-craft';
import { place, ribbon, solid, tau } from './era-craft';

const wood = 'anWalnut',
  dark = 'anEbony',
  brass = 'anGold',
  plaster = 'anPlaster',
  wax = 'anWax',
  velvet = 'anWine',
  enamel = 'anIndigo';
const page = 'anPage',
  leaf = 'anLeaves',
  frame = 'anFrame',
  pencil = 'anInk';
const axisZ = Math.PI / 2;

function moldedFoot(a: Builder, x: number, z: number, height: number, r = 0.075) {
  const profile = [
    [0, 0],
    [r * 1.14, 0],
    [r * 1.15, 0.07],
    [r * 0.93, 0.11],
    [r * 0.75, 0.15],
    [r * 0.69, 0.34],
    [r, 0.42],
    [r * 0.84, 0.48],
    [r * 0.5, 0.53],
    [r * 0.48, 0.85],
    [r * 0.75, 0.89],
    [r * 0.9, 0.95],
    [r * 0.92, 1],
    [0, 1]
  ];
  a.lathe(
    x,
    0,
    z,
    profile.map(([radius, y]) => [radius, y * height]),
    wood,
    10
  );
}
function book(a: Builder, x: number, y: number, z: number, w: number, h: number, d: number, c: string) {
  a.box(x, y + h * 0.5, z, w, h - 0.017, d, leaf);
  a.box(x, y + h * 0.5, z + d * 0.51, w + 0.01, h, 0.019, c);
  for (const s of [-1, 1]) a.box(x + s * w * 0.5, y + h * 0.5, z, 0.011, h + 0.005, d + 0.016, c);
  for (const u of [0.15, 0.78, 0.86]) a.box(x, y + h * u, z + d * 0.51 + 0.012, w * 0.86, 0.013, 0.009, brass);
}
function stack(a: Builder, x: number, y: number, z: number, w: number, books: number) {
  for (let i = 0; i < books; i++) {
    const m = i % 3 === 1 ? enamel : i % 3 === 2 ? dark : velvet;
    const px = x + Math.sin(i * 2.5) * 0.024,
      pz = z + Math.sin(i * 0.9) * 0.037,
      sy = y + i * 0.07;
    a.box(px, sy + 0.033, pz, w - 0.018, 0.049, w * 0.71 - 0.014, leaf);
    for (const sign of [-1, 1]) a.box(px, sy + 0.032 + sign * 0.029, pz, w, 0.011, w * 0.71, m);
    a.box(px, sy + 0.033, pz + w * 0.342, w, 0.064, 0.022, m);
    for (const side of [-1, 1]) a.box(px + w * 0.28 * side, sy + 0.032, pz + w * 0.36, 0.02, 0.058, 0.007, brass);
  }
}

type Rib = [number, number, number, number?];
function castSurface(a: Builder, rows: Rib[], colour: string, n = 18) {
  const position: number[] = [],
    indices: number[] = [];
  for (const [y, rx, rz, cz = 0] of rows) {
    for (let i = 0; i <= n; i++) {
      const angle = (i * tau) / n;
      position.push(Math.sin(angle) * rx, y, Math.cos(angle) * rz + cz);
    }
  }
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < n; i++) {
      const lo = (j - 1) * (n + 1) + i,
        hi = lo + n + 1;
      indices.push(lo, lo + 1, hi, lo + 1, hi + 1, hi);
    }
  const g = new a.T.BufferGeometry();
  g.setAttribute('position', new a.T.Float32BufferAttribute(position, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const mat = a.mats.get(colour)!;
  mat.side = a.T.DoubleSide;
  a.add(g, colour, new a.T.Matrix4());
}
function bust(a: Builder) {
  castSurface(
    a,
    [
      [0, 0.26, 0.16],
      [0.036, 0.34, 0.182],
      [0.09, 0.343, 0.18],
      [0.145, 0.33, 0.164],
      [0.19, 0.267, 0.145],
      [0.236, 0.161, 0.11],
      [0.279, 0.1, 0.087],
      [0.364, 0.1, 0.093],
      [0.38, 0.098, 0.09]
    ],
    plaster
  );
  castSurface(
    a,
    [
      [0.308, 0.043, 0.075, 0.08],
      [0.337, 0.101, 0.111, 0.043],
      [0.391, 0.132, 0.135, 0.014],
      [0.451, 0.15, 0.138],
      [0.503, 0.151, 0.151],
      [0.551, 0.152, 0.16],
      [0.6, 0.158, 0.157, -0.005],
      [0.652, 0.151, 0.149, -0.008],
      [0.704, 0.114, 0.114, -0.011],
      [0.737, 0.073, 0.078, -0.016],
      [0.75, 0.003, 0.01, -0.019]
    ],
    plaster,
    20
  );
  for (const sign of [-1, 1]) {
    a.ball(sign * 0.146, 0.485, -0.005, 0.031, 0.055, 0.032, plaster, 8);
    a.rod([sign * 0.024, 0.529, 0.141], [sign * 0.097, 0.531, 0.12], 0.011, plaster, 0.013, 7);
    a.rod([sign * 0.031, 0.51, 0.141], [sign * 0.097, 0.51, 0.124], 0.008, 'anCastShade', 0.006, 7);
    a.rod([sign * 0.027, 0.174, 0.155], [sign * 0.155, 0.174, 0.124], 0.016, plaster, 0.019, 7);
    a.rod([sign * 0.161, 0.171, 0.114], [sign * 0.23, 0.168, 0.098], 0.016, plaster, 0.012, 7);
  }
  a.rod([0, 0.528, 0.126], [0, 0.444, 0.161], 0.015, plaster, 0.026, 8);
  a.ball(0, 0.438, 0.166, 0.026, 0.016, 0.025, plaster, 9);
  a.rod([-0.044, 0.391, 0.137], [0, 0.393, 0.151], 0.005, 'anCastShade', 0.007, 6);
  a.rod([0, 0.393, 0.151], [0.045, 0.391, 0.138], 0.007, 'anCastShade', 0.005, 6);
}

function hand(a: Builder) {
  castSurface(
    a,
    [
      [0, 0.061, 0.059],
      [0.07, 0.057, 0.053],
      [0.14, 0.067, 0.036],
      [0.21, 0.088, 0.042],
      [0.27, 0.092, 0.043],
      [0.294, 0.083, 0.034]
    ],
    plaster,
    12
  );
  const fingers = [
    [0.055, 0.166, 0.03],
    [0.019, 0.196, 0.012],
    [-0.021, 0.175, -0.013],
    [-0.058, 0.135, -0.031]
  ];
  for (const [x, length, tilt] of fingers) {
    const base: Point3 = [x, 0.269, 0.006],
      knuckle: Point3 = [x + tilt * 0.5, 0.279 + length * 0.54, 0.012],
      tip: Point3 = [x + tilt, 0.279 + length, 0.027];
    a.rod(base, knuckle, 0.019, plaster, 0.016, 8);
    a.ball(...knuckle, 0.017, 0.018, 0.018, plaster, 7);
    a.rod(knuckle, tip, 0.016, plaster, 0.012, 8);
    a.ball(...tip, 0.012, 0.016, 0.012, plaster, 7);
  }
  a.rod([0.073, 0.179, 0.016], [0.118, 0.227, 0.044], 0.029, plaster, 0.019, 8);
  a.rod([0.118, 0.227, 0.044], [0.152, 0.289, 0.047], 0.019, plaster, 0.015, 8);
  a.ball(0.152, 0.288, 0.047, 0.015, 0.018, 0.014, plaster, 7);
}
function eyeModel(a: Builder) {
  a.ball(0, 0.193, 0, 0.146, 0.143, 0.146, plaster, 16);
  a.cyl(0, 0.196, 0.133, 0.077, 0.078, 0.018, enamel, 18, axisZ);
  a.cyl(0, 0.196, 0.146, 0.037, 0.038, 0.012, dark, 15, axisZ);
  a.ball(-0.02, 0.219, 0.156, 0.012, 0.012, 0.007, 'anGlassGlint', 7);
  a.rod([0, 0.11, -0.103], [-0.048, 0.059, -0.133], 0.021, wax, 0.027, 8);
  for (const s of [-1, 1]) a.rod([s * 0.089, 0.076, -0.018], [s * 0.069, 0.108, 0.066], 0.011, brass, 0.011, 7);
}
function earModel(a: Builder) {
  const contour: Point2[] = [
    [0.015, 0],
    [0.068, 0.017],
    [0.117, 0.09],
    [0.155, 0.202],
    [0.154, 0.315],
    [0.134, 0.38],
    [0.09, 0.411],
    [0.025, 0.419],
    [-0.043, 0.401],
    [-0.089, 0.361],
    [-0.109, 0.298],
    [-0.107, 0.225],
    [-0.072, 0.171],
    [-0.036, 0.152],
    [-0.047, 0.083],
    [-0.035, 0.023]
  ];
  solid(a, contour, -0.023, 0.056, plaster);
  ribbon(
    a,
    [
      [0.014, 0.036, 0.054],
      [0.061, 0.087, 0.065],
      [0.088, 0.149, 0.067],
      [0.126, 0.25, 0.073],
      [0.126, 0.315, 0.077],
      [0.107, 0.357, 0.074],
      [0.061, 0.378, 0.072],
      [0.001, 0.374, 0.065],
      [-0.05, 0.34, 0.06],
      [-0.072, 0.278, 0.056]
    ],
    0.02,
    plaster,
    8
  );
  ribbon(
    a,
    [
      [0.015, 0.095, 0.052],
      [0.067, 0.155, 0.067],
      [0.087, 0.235, 0.066],
      [0.058, 0.273, 0.061],
      [0.01, 0.268, 0.071],
      [-0.019, 0.222, 0.072]
    ],
    0.014,
    'anCastShade',
    7
  );
  a.ball(-0.029, 0.19, 0.066, 0.032, 0.036, 0.015, plaster, 8);
}
function spineStudy(a: Builder) {
  a.rod([-0.14, 0.07, 0.01], [0.13, 0.6, -0.014], 0.017, brass, 0.014, 8);
  for (let i = 0; i < 7; i++) {
    const y = 0.12 + i * 0.067,
      x = -0.095 + i * 0.028,
      z = 0.003 + 0.018 * Math.sin(i * 0.6),
      w = 0.055 + (7 - i) * 0.003;
    a.ball(x, y, z, w, 0.027, 0.047, wax, 8);
    for (const s of [-1, 1])
      a.rod([x + s * 0.016, y + 0.006, z - 0.003], [x + s * w * 1.45, y + 0.021, z - 0.033], 0.022, wax, 0.009, 6);
  }
}
type CastKind = 'bust' | 'palm' | 'ear' | 'eye' | 'spine';
function specimen(a: Builder, x: number, y: number, z: number, scale: number, kind: CastKind, angle = 0) {
  const start = a.parts.length;
  const size = kind === 'bust' ? 0.244 : 0.136;
  a.cyl(0, 0.018, 0, size * 1.12, size * 1.15, 0.036, dark, 14);
  a.cyl(0, 0.041, 0, size, size * 1.1, 0.023, brass, 14);
  a.cyl(0, 0.073, 0, 0.046, 0.067, 0.073, frame, 10);
  const initial = a.parts.length;
  switch (kind) {
    case 'bust':
      bust(a);
      break;
    case 'palm':
      hand(a);
      break;
    case 'ear':
      earModel(a);
      break;
    case 'eye':
      eyeModel(a);
      break;
    case 'spine':
      spineStudy(a);
      break;
  }
  const base = new a.T.Matrix4().makeTranslation(0, 0.103, 0);
  for (let i = initial; i < a.parts.length; i++) a.parts[i].m.premultiply(base);
  const placement = new a.T.Matrix4()
    .makeRotationY(angle)
    .scale(new a.T.Vector3(scale, scale, scale))
    .setPosition(x, y, z);
  for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(placement);
}
function drawer(a: Builder, x: number, y: number, z: number, w: number, h: number) {
  a.box(x, y, z, w, h, 0.045, dark);
  a.box(x, y + 0.004, z + 0.031, w - 0.034, h - 0.028, 0.033, wood);
  a.cyl(x, y, z + 0.063, 0.034, 0.036, 0.028, brass, 10, axisZ);
}
export function teachingCase(a: Builder, other = false) {
  const w = 1.94,
    topRise = 0.295,
    upperShelf = 2.095 + topRise;
  a.box(0, 0.074, -0.02, w + 0.16, 0.148, 0.89, dark);
  a.box(0, 0.182, -0.035, w + 0.102, 0.104, 0.84, wood);
  a.box(0, 0.606, -0.043, w, 0.785, 0.74, frame);
  for (const side of [-1, 1])
    for (let j = 0; j < 3; j++) drawer(a, side * 0.468, 0.345 + j * 0.228, 0.342, 0.862, 0.189);
  a.box(0, 1.017, -0.012, w + 0.132, 0.095, 0.87, dark);
  a.box(0, 1.083, -0.002, w + 0.092, 0.045, 0.851, brass);
  a.box(0, 2.086 + topRise / 2, -0.35, w, 1.999 + topRise, 0.051, enamel);
  for (const side of [-1, 1]) {
    a.box(side * (w / 2 - 0.046), 2.082 + topRise / 2, -0.001, 0.071, 1.99 + topRise, 0.708, wood);
    a.box(side * (w / 2 - 0.061), 2.082 + topRise / 2, 0.355, 0.074, 2.002 + topRise, 0.082, frame);
    a.box(side * (w / 2 - 0.1), 2.083 + topRise / 2, 0.399, 0.014, 1.98 + topRise, 0.014, brass);
  }
  const levels = [1.145, upperShelf];
  for (const y of levels) {
    a.box(0, y, -0.015, w - 0.1, 0.05, 0.647, wood);
    a.box(0, y - 0.011, 0.318, w - 0.109, 0.041, 0.046, brass);
  }
  a.box(0, 3.092 + topRise, -0.002, w + 0.115, 0.095, 0.82, wood);
  a.box(0, 3.166 + topRise, -0.002, w + 0.16, 0.048, 0.85, brass);
  a.box(0, 3.214 + topRise, -0.023, w + 0.224, 0.052, 0.9, dark);
  for (const s of [-1, 1]) {
    a.lathe(
      s * (w / 2 - 0.084),
      3.235 + topRise,
      -0.003,
      [
        [0, 0],
        [0.073, 0],
        [0.047, 0.025],
        [0.027, 0.052],
        [0.039, 0.099],
        [0, 0.129]
      ],
      brass,
      10
    );
  }
  if (other) {
    specimen(a, -0.55, 1.178, -0.008, 1.03, 'ear', 0.19);
    specimen(a, 0.298, 1.175, 0.004, 1.05, 'palm', -0.24);
    specimen(a, -0.55, upperShelf + 0.03, 0.006, 0.96, 'spine', 0.28);
    specimen(a, 0.351, upperShelf + 0.028, -0.015, 0.9, 'bust', -0.18);
  } else {
    for (let k = 0; k < 5; k++)
      book(
        a,
        -0.708 + k * 0.116,
        1.173,
        -0.003,
        0.097,
        0.372 + 0.09 * ((k + 1) % 3),
        0.31,
        k % 3 === 1 ? enamel : k % 3 === 2 ? velvet : frame
      );
    specimen(a, 0.566, 1.177, 0.006, 1.28, 'eye', -0.23);
    specimen(a, -0.338, upperShelf + 0.029, 0.006, 1.0, 'bust', 0.1);
    specimen(a, 0.559, upperShelf + 0.027, 0.018, 1.15, 'palm', -0.21);
  }
}
function desk(a: Builder, w: number, d: number, h: number) {
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) moldedFoot(a, sx * (w / 2 - 0.15), sz * (d / 2 - 0.15), h - 0.105, 0.084);
  a.box(0, h - 0.15, 0, w - 0.19, 0.23, d - 0.18, frame);
  a.box(0, h - 0.052, 0, w + 0.022, 0.092, d + 0.023, dark);
  a.box(0, h + 0.008, 0, w, 0.038, d, wood);
  for (const s of [-1, 1]) {
    a.box(0, 0.266, s * (d / 2 - 0.15), w - 0.31, 0.059, 0.058, wood);
    a.box(s * (w / 2 - 0.15), 0.266, 0, 0.059, 0.058, d - 0.31, wood);
  }
  for (const k of [-1, 1]) drawer(a, k * w * 0.217, h - 0.146, d / 2 - 0.073, w * 0.35, 0.137);
}
function atlas(a: Builder) {
  for (const side of [-1, 1]) {
    const rx = -0.76,
      ry = side * 0.077,
      start = a.parts.length;
    a.box(side * 0.287, 0, -0.043, 0.599, 0.787, 0.065, velvet);
    a.box(side * 0.28, 0.007, 0.001, 0.559, 0.731, 0.034, leaf);
    a.mesh(
      new a.T.PlaneGeometry(0.55, 0.716),
      'anPlate' + (side < 0 ? 'Ribs' : 'Hand'),
      side * 0.279,
      0.006,
      0.022
    );
    const at = new a.T.Matrix4().makeRotationX(rx).multiply(new a.T.Matrix4().makeRotationY(ry));
    at.setPosition(0, 1.513, 0.102);
    for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(at);
  }
  a.rod([0, 1.243, 0.374], [0, 1.769, -0.142], 0.026, velvet, 0.025, 7);
  a.box(0, 1.221, 0.377, 1.263, 0.062, 0.067, brass);
  for (const s of [-1, 1])
    ribbon(
      a,
      [
        [s * 0.36, 1.182, -0.2],
        [s * 0.36, 1.54, -0.155],
        [s * 0.36, 1.56, -0.17]
      ],
      0.023,
      wood,
      7
    );
  a.box(0, 1.204, -0.099, 1.038, 0.045, 0.65, wood);
}
export function readingTable(a: Builder) {
  desk(a, 2.42, 1.13, 1.146);
  place(a, [-0.084, 0.017, -0.04], -0.07, () => atlas(a));
  stack(a, 0.827, 1.18, -0.115, 0.396, 3);
  const x = -0.872;
  a.lathe(
    x,
    1.187,
    0.123,
    [
      [0, 0],
      [0.149, 0],
      [0.146, 0.023],
      [0.086, 0.037],
      [0.066, 0.079],
      [0.051, 0.16],
      [0.046, 0.252],
      [0.065, 0.278],
      [0, 0.28]
    ],
    brass,
    14
  );
  a.rod([x, 1.45, 0.123], [x, 1.63, 0.123], 0.026, dark, 0.019, 8);
  a.torus(x, 1.72, 0.1, 0.115, 0.016, brass, 0.27);
  a.ball(x - 0.022, 1.735, 0.097, 0.072, 0.054, 0.008, 'anLens', 8);
  a.box(0.727, 1.182, 0.34, 0.485, 0.035, 0.153, frame);
  for (let i = 0; i < 3; i++)
    a.rod(
      [0.54, 1.209, 0.292 + i * 0.04],
      [0.884 - i * 0.018, 1.21, 0.315 + i * 0.042],
      0.007,
      i === 1 ? brass : pencil,
      0.007,
      6
    );
}
export function smallStool(a: Builder) {
  for (const s of [-1, 1])
    for (const u of [-1, 1]) {
      a.rod([s * 0.212, 0.024, u * 0.176], [s * 0.154, 0.508, u * 0.13], 0.027, wood, 0.048, 8);
    }
  for (const u of [-1, 1]) a.box(0, 0.18, u * 0.168, 0.335, 0.027, 0.029, dark);
  a.box(0, 0.501, 0, 0.48, 0.077, 0.39, wood);
  a.box(0, 0.552, 0.006, 0.443, 0.043, 0.351, velvet);
}
export function benchCollection(a: Builder) {
  desk(a, 2.08, 0.995, 0.992);
  a.box(-0.117, 1.021, -0.01, 1.68, 0.03, 0.68, enamel);
  specimen(a, -0.635, 1.038, -0.009, 1.38, 'bust', 0.05);
  specimen(a, 0.413, 1.037, 0.041, 1.05, 'ear', -0.3);
  stack(a, 0.748, 1.021, -0.246, 0.34, 2);
  a.cyl(0.637, 1.051, 0.21, 0.104, 0.119, 0.027, brass, 14);
  a.cyl(0.637, 1.1, 0.21, 0.073, 0.095, 0.075, 'anMilk', 12);
  a.cyl(0.637, 1.146, 0.21, 0.083, 0.084, 0.022, dark, 12);
}
export function mapChest(a: Builder) {
  const w = 1.52;
  a.box(0, 0.103, -0.003, w + 0.096, 0.193, 0.79, dark);
  a.box(0, 0.554, 0, w, 0.732, 0.71, frame);
  for (let k = 0; k < 5; k++) {
    a.box(0, 0.241 + k * 0.134, 0.362, w - 0.087, 0.117, 0.038, wood);
    for (const s of [-1, 1]) a.ball(s * 0.4, 0.245 + k * 0.134, 0.395, 0.036, 0.023, 0.026, brass, 7);
  }
  a.box(0, 0.947, -0.014, w + 0.104, 0.112, 0.83, wood);
  stack(a, -0.37, 1.015, -0.036, 0.52, 3);
  stack(a, 0.32, 1.015, -0.098, 0.43, 2);
  a.box(0.285, 1.174, -0.082, 0.244, 0.105, 0.13, page);
}
