import { ExtrudeGeometry, Matrix4, Path, Shape } from 'three';
import type { Builder } from '../../src/geometry';
import type { XYZ } from '../../src/objects/types';
import { finish, tau } from '../era-craft';

const gold = 'ward-key-brass',
  polish = 'ward-key-polish',
  patina = 'ward-key-patina';
export const chapterKeyLength = {
  study: 0.71,
  nursery: 0.52,
  garden: 0.62,
  post: 0.256,
  tower: 0.55,
  salon: 0.52,
  observatory: 0.52,
  studio: 0.52,
  printshop: 0.52,
  anatomy: 0.52,
  engine: 0.52,
  theatre: 0.52,
  coachhouse: 0.55,
  joinery: 0.6,
  locksmith: 0.52,
  library: 0.56,
  gamesroom: 0.52
} as const;

function bowContour(path: Path, radiusX: number, radiusY: number, reverse = false) {
  const steps = 36;
  for (let i = 0; i < steps; i++) {
    const angle = ((reverse ? -1 : 1) * tau * i) / steps;
    const lobes = 1 + 0.105 * Math.cos(4 * angle);
    const x = -0.331 + radiusX * lobes * Math.cos(angle),
      y = radiusY * lobes * Math.sin(angle);
    if (i === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  }
  path.closePath();
}

function casting(a: Builder, outline: Shape, thickness: number, bevel: number, material: string) {
  const form = new ExtrudeGeometry(outline, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1,
    curveSegments: 3
  });
  a.add(form, material, new Matrix4().makeTranslation(0, 0, -thickness / 2));
}

export function drawWardKey(a: Builder, center: XYZ, length: number, tilt = 0) {
  finish(a, gold, '#dca64e', 0.66, 0.39, 0.145).userData.spec = 0.67;
  finish(a, polish, '#f3ce84', 0.72, 0.32, 0.18).userData.spec = 0.75;
  finish(a, patina, '#885d39', 0.48, 0.52, 0.075).userData.spec = 0.46;
  const first = a.parts.length;
  const bow = new Shape(),
    hole = new Path();
  bowContour(bow, 0.145, 0.137);
  bowContour(hole, 0.096, 0.088, true);
  bow.holes.push(hole);
  casting(a, bow, 0.031, 0.008, gold);
  a.parts[first].keyOrigin = a.parts[first].m.clone().invert();
  a.rod([-0.205, 0, 0], [-0.145, 0, 0], 0.052, gold, 0.046, 12);
  a.rod([-0.152, 0, 0], [0.477, 0, 0], 0.033, gold, 0.028, 12);
  for (const [x, r, width, metal] of [
    [-0.16, 0.06, 0.022, polish],
    [-0.124, 0.047, 0.02, patina],
    [-0.101, 0.05, 0.021, polish],
    [0.236, 0.039, 0.021, polish]
  ] as const) {
    a.rod([x - width / 2, 0, 0], [x + width / 2, 0, 0], r, metal, r, 12);
  }
  const bit = new Shape();
  bit.moveTo(0.273, -0.01);
  bit.lineTo(0.469, -0.01);
  bit.lineTo(0.469, -0.125);
  bit.lineTo(0.443, -0.125);
  bit.lineTo(0.443, -0.091);
  bit.lineTo(0.41, -0.091);
  bit.lineTo(0.41, -0.149);
  bit.lineTo(0.371, -0.149);
  bit.lineTo(0.371, -0.079);
  bit.lineTo(0.338, -0.079);
  bit.lineTo(0.338, -0.126);
  bit.lineTo(0.294, -0.126);
  bit.lineTo(0.294, -0.067);
  bit.lineTo(0.273, -0.048);
  bit.closePath();
  casting(a, bit, 0.028, 0.0045, gold);
  a.rod([0.46, 0, 0], [0.481, 0, 0], 0.034, gold, 0.032, 12);
  a.torus(0.481, 0, 0, 0.024, 0.007, polish, 0, Math.PI / 2);
  a.rod([0.4805, 0, 0], [0.482, 0, 0], 0.017, patina, 0.017, 12);
  const pose = new Matrix4()
    .makeRotationZ(tilt)
    .scale(new a.T.Vector3(length, length, length))
    .setPosition(...center);
  for (let i = first; i < a.parts.length; i++) a.parts[i].m.premultiply(pose);
}
