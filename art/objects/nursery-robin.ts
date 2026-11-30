import { MathUtils, Matrix4 } from 'three';
import type { Builder } from '../../src/geometry';
import type { Craft, Pose, XYZ } from '../../src/objects/types';
import { finish, ribbon, solid, type Point2 } from '../era-craft';
import { chapterKeyLength, drawWardKey } from './ward-key';

const perch: XYZ = [-0.21, 2.11, -0.267];
const travel = 0.354,
  back = -0.407,
  keyAngle = -1.49;
const brass = 'dolls-house-brass',
  gold = 'dolls-house-polish',
  walnut = 'dolls-house-walnut';
const feathers = 'nursery-feather',
  midnight = 'nursery-wing',
  rust = 'nursery-breast';
const hook: XYZ = [perch[0] + 0.176, perch[1] + 0.158, perch[2] + 0.057];
const bowOffset = -0.422 * chapterKeyLength.nursery;
const hangingKey: XYZ = [
  hook[0] - bowOffset * Math.cos(keyAngle),
  hook[1] - bowOffset * Math.sin(keyAngle),
  hook[2]
];
export const robinKey: XYZ = [hangingKey[0], hangingKey[1], hangingKey[2] + travel];
const motionPreference = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

function birdBody(a: Builder) {
  const [x, y, z] = perch;
  solid(
    a,
    [
      [x - 0.069, y + 0.122],
      [x - 0.246, y + 0.214],
      [x - 0.174, y + 0.116],
      [x - 0.115, y + 0.076]
    ],
    z - 0.018,
    0.035,
    midnight
  );
  solid(
    a,
    [
      [x - 0.082, y + 0.129],
      [x - 0.222, y + 0.175],
      [x - 0.159, y + 0.107]
    ],
    z + 0.017,
    0.011,
    feathers
  );
  a.ball(x - 0.021, y + 0.104, z, 0.128, 0.081, 0.078, feathers, 18);
  a.ball(x + 0.037, y + 0.11, z + 0.015, 0.082, 0.079, 0.069, rust, 16);
  a.ball(x + 0.072, y + 0.174, z, 0.071, 0.075, 0.061, feathers, 16);
  for (const side of [-1, 1]) {
    const near = z + side * 0.048;
    a.ball(x + 0.095, y + 0.187, near, 0.015, 0.014, 0.009, 'dolls-house-soot', 11);
    a.ball(x + 0.098, y + 0.191, near + side * 0.007, 0.005, 0.005, 0.003, 'nursery-eye', 8);
    const foot = x + side * 0.029;
    a.rod(
      [foot, y + 0.061, z + side * 0.019],
      [foot - 0.004, y + 0.021, z + side * 0.046],
      0.008,
      brass,
      0.006,
      8
    );
    a.rod(
      [foot - 0.004, y + 0.021, z + side * 0.046],
      [foot + 0.027, y + 0.013, z + side * 0.051],
      0.006,
      gold,
      0.004,
      7
    );
    a.rod(
      [foot - 0.004, y + 0.021, z + side * 0.046],
      [foot - 0.016, y + 0.013, z + side * 0.065],
      0.006,
      brass,
      0.004,
      7
    );
  }
  a.rod([x + 0.121, y + 0.17, z + 0.015], [hook[0] + 0.005, y + 0.158, hook[2]], 0.023, 'nursery-beak', 0.003, 10);
  ribbon(
    a,
    [
      [hook[0] - 0.014, hook[1] + 0.004, hook[2] - 0.009],
      [hook[0] - 0.002, hook[1] - 0.009, hook[2] - 0.023],
      [hook[0] + 0.003, hook[1] - 0.026, hook[2] - 0.009],
      [hook[0] + 0.002, hook[1] - 0.018, hook[2] + 0.011],
      [hook[0] - 0.004, hook[1] + 0.004, hook[2] + 0.013]
    ],
    0.006,
    brass,
    8
  );
}

function wing(a: Builder, side: number) {
  const [x, y, z] = perch,
    face = z + side * 0.066;
  const outline: Point2[] = [
    [0.025, 0.143],
    [-0.011, 0.157],
    [-0.077, 0.145],
    [-0.165, 0.102],
    [-0.119, 0.093],
    [-0.146, 0.08],
    [-0.073, 0.071],
    [-0.036, 0.079],
    [0.009, 0.105]
  ];
  solid(
    a,
    outline.map(([ix, iy]) => [x + ix, y + iy]),
    face - 0.007,
    0.014,
    midnight
  );
  for (const offset of [0, 0.017]) {
    ribbon(
      a,
      [
        [x + 0.004, y + 0.132 - offset, face + side * 0.008],
        [x - 0.03, y + 0.129 - offset, face + side * 0.009],
        [x - 0.073, y + 0.116 - offset, face + side * 0.01],
        [x - 0.106, y + 0.104 - offset, face + side * 0.008]
      ],
      0.003,
      'nursery-quill',
      6
    );
  }
  const axle = face + side * 0.012;
  a.cyl(x + 0.012, y + 0.127, axle, 0.016, 0.016, 0.009, brass, 12, Math.PI / 2);
  a.cyl(x + 0.012, y + 0.127, axle + side * 0.006, 0.009, 0.01, 0.006, gold, 10, Math.PI / 2);
  a.box(x + 0.012, y + 0.127, axle + side * 0.01, 0.012, 0.0025, 0.002, 'dolls-house-soot', 0, 0, 0.42);
}

export function buildNurseryRobin({ a, part }: Craft) {
  finish(a, feathers, '#54627c', 0.27, 0.48, 0.13);
  finish(a, midnight, '#29374e', 0.3, 0.5, 0.115);
  finish(a, rust, '#bd5741', 0.2, 0.51, 0.15);
  finish(a, 'nursery-quill', '#ad9b87', 0.34, 0.49, 0.1);
  finish(a, 'nursery-beak', '#b18458', 0.33, 0.44, 0.13);
  finish(a, 'nursery-eye', '#ece2c7', 0.08, 0.38, 0.3);
  const [x, y, z] = perch;
  a.box(x, y - 0.03, back - 0.01, 0.304, 0.146, 0.039, walnut);
  a.box(x, y - 0.03, back + 0.011, 0.262, 0.11, 0.008, brass);
  for (const side of [-1, 1]) {
    const px = x + side * 0.079;
    a.cyl(px, y - 0.041, back + 0.023, 0.027, 0.03, 0.038, 'dolls-house-soot', 12, Math.PI / 2);
    a.cyl(px, y - 0.041, back + 0.04, 0.027, 0.031, 0.012, gold, 12, Math.PI / 2);
  }
  part('robin-runners', () => {
    for (const side of [-1, 1])
      a.rod(
        [x + side * 0.079, y - 0.041, back + 0.031],
        [x + side * 0.079, y - 0.041, z],
        0.013,
        brass,
        0.012,
        10
      );
  });
  part('robin-perch', () => {
    a.box(x, y - 0.034, z, 0.226, 0.024, 0.119, walnut);
    a.box(x, y - 0.019, z, 0.243, 0.016, 0.126, gold);
    solid(
      a,
      [
        [x - 0.103, y - 0.011],
        [x - 0.1, y + 0.006],
        [x - 0.077, y + 0.014],
        [x + 0.077, y + 0.014],
        [x + 0.1, y + 0.006],
        [x + 0.103, y - 0.011]
      ],
      z - 0.05,
      0.1,
      walnut
    );
    birdBody(a);
  });
  for (const side of [-1, 1]) part(side === 1 ? 'robin-front-wing' : 'robin-far-wing', () => wing(a, side));
  part('keyImpression', () => {
    a.ball(hook[0] - 0.003, hook[1] - 0.016, hook[2] - 0.018, 0.01, 0.006, 0.004, 'dolls-house-soot', 9);
  });
  part('reward-key', () => drawWardKey(a, hangingKey, chapterKeyLength.nursery, keyAngle));
}

const frame = new Matrix4(),
  rotation = new Matrix4(),
  origin = new Matrix4();
const ease = MathUtils.smoothstep;

export function poseNurseryRobin(p: Pose, facadeAngle: number) {
  const along = Math.min(ease(p.phase, 0.4, 0.8), ease(facadeAngle, 0.49, 1.28));
  const extension = travel * along,
    [x, y, z] = perch;
  const wave = Math.sin(along * Math.PI) * (motionPreference?.matches ? 0.18 : 1);
  p.scale('robin-runners', [x, y, back + 0.031], [1, 1, 1 + extension / (z - back - 0.031)]);
  p.shift('robin-perch', 0, 0, extension);
  for (const side of [-1, 1]) {
    const px = x + 0.012,
      py = y + 0.127,
      pz = z + side * 0.066;
    frame
      .makeTranslation(px, py, pz + extension)
      .multiply(rotation.makeRotationZ(-wave * (0.62 + side * 0.06)))
      .multiply(origin.makeTranslation(-px, -py, -pz));
    p.matrix(side === 1 ? 'robin-front-wing' : 'robin-far-wing', frame);
  }
  const settle = ease(p.phase, 0.48, 0.95);
  const swing = motionPreference?.matches ? 0 : Math.sin(settle * Math.PI * 2) * (1 - settle) * 0.26;
  frame
    .makeTranslation(hook[0], hook[1], hook[2] + extension)
    .multiply(rotation.makeRotationZ(swing))
    .multiply(origin.makeTranslation(-hook[0], -hook[1], -hook[2]));
  p.matrix('reward-key', frame);
  p.shift('keyImpression', 0, 0, extension);
  const offered = facadeAngle > 0.22 && p.phase > 0.12 && !p.keyTaken;
  p.visible('reward-key', offered);
  p.visible('keyImpression', offered);
}
