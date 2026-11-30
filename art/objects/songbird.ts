import { BufferGeometry, Color, Float32BufferAttribute, MathUtils, Matrix4, Vector3 } from 'three';
import type { Builder } from '../../src/geometry';
import type { HouseObject, InstrumentHandle, InstrumentMove, XYZ, Words } from '../../src/objects/types';
import { finish, ribbon, tau } from '../era-craft';
import { chapterKeyLength, drawWardKey } from './ward-key';

type PianoNote = { id: string; x: number; tone: number; name: Words; enamel: string; hue: string };
const notes: PianoNote[] = [
  {
    id: 'noteC',
    x: -0.6,
    tone: 261.63,
    name: ['До, низкая клавиша', 'C, lowest key'],
    enamel: 'birdRuby',
    hue: '#9e4755'
  },
  { id: 'noteD', x: -0.3, tone: 293.66, name: ['Ре', 'D'], enamel: 'birdAmber', hue: '#d18e54' },
  { id: 'noteE', x: 0, tone: 329.63, name: ['Ми', 'E'], enamel: 'birdCream', hue: '#e4cc8c' },
  { id: 'noteG', x: 0.3, tone: 392, name: ['Соль', 'G'], enamel: 'birdBlue', hue: '#728da6' },
  {
    id: 'noteA',
    x: 0.6,
    tone: 440,
    name: ['Ля, высокая клавиша', 'A, highest key'],
    enamel: 'birdViolet',
    hue: '#aa82ae'
  }
];
const phrase = ['noteC', 'noteE', 'noteD', 'noteG', 'noteE', 'noteA'];
const noteIds = new Set(notes.map((note) => note.id));
const cabinet = 'salonCase',
  brass = 'salonGilt',
  gold = 'salonFoil',
  ebony = 'salonNight',
  copper = 'salonCopper',
  ivory = 'salonIvory',
  plum = 'songBurgundy';
const beak = 'songBeak',
  black = 'songEye',
  blue = 'songCobalt',
  lightBlue = 'songSapphire';
const nestZ = -0.348,
  nestY = 1.716;
const takeAt: XYZ = [0, nestY + 0.018, nestZ + 0.013];
const replayPoint: XYZ = [0.898, 1.4, 0.28],
  axisX: XYZ = [1, 0, 0];
const pulseAt = (t: number) =>
  t < 0 || t >= 0.46
    ? 0
    : t < 0.075
      ? Math.sin(((t / 0.075) * Math.PI) / 2)
      : Math.pow(1 - (t - 0.075) / 0.385, 2);
const notePoint = (note: PianoNote): XYZ => [note.x, 1.34, 0.4];
const handles: InstrumentHandle[] = [
  ...notes.map((note) => ({
    id: note.id,
    label: note.name,
    kind: 'tap' as const,
    point: () => notePoint(note),
    tone: note.tone
  })),
  {
    id: 'listen',
    label: ['Завести шкатулку и послушать фразу', 'Wind the box and hear the phrase'],
    kind: 'tap',
    point: () => replayPoint
  }
];

function keyStroke(values: number[], action: InstrumentMove) {
  const played = values[0];
  if (!noteIds.has(action.id) || !Number.isInteger(played) || played < 0 || played >= phrase.length) return null;
  if (action.id === phrase[played]) return [played + 1];
  return [action.id === phrase[0] ? 1 : 0];
}

function musicStand(a: Builder) {
  for (const side of [-1, 1])
    for (const sideZ of [-1, 1]) {
      const x = 0.756 * side,
        z = 0.415 * sideZ;
      a.lathe(
        x,
        0,
        z,
        [
          [0, 0],
          [0.072, 0],
          [0.085, 0.028],
          [0.055, 0.074],
          [0.041, 0.177],
          [0.024, 0.259],
          [0.05, 0.43],
          [0.056, 0.57],
          [0.044, 0.655],
          [0.064, 0.731],
          [0.075, 0.754]
        ],
        cabinet,
        12
      );
      a.cyl(x, 0.069, z, 0.054, 0.065, 0.026, brass, 12);
      a.cyl(x, 0.702, z, 0.069, 0.053, 0.026, brass, 12);
    }
  a.box(0, 0.825, 0, 1.81, 0.196, 1.063, cabinet);
  a.box(0, 0.916, 0, 1.87, 0.038, 1.091, gold);
  a.box(0, 0.969, 0, 1.85, 0.08, 1.073, 'salonBole');
  a.box(0, 1.082, 0, 1.76, 0.194, 1.005, cabinet);
  a.box(0, 1.092, 0.506, 1.59, 0.133, 0.022, ebony);
  a.box(0, 1.095, 0.521, 1.48, 0.099, 0.016, plum);
  a.box(0, 1.198, 0, 1.83, 0.041, 1.05, gold);
  a.box(0, 1.222, 0, 1.79, 0.028, 1.027, ebony);
  for (const side of [-1, 1]) {
    a.box(side * 0.861, 1.089, 0, 0.047, 0.19, 1.02, 'salonBole');
    a.box(side * 0.864, 1.1, 0, 0.052, 0.116, 0.85, gold);
    a.box(side * 0.868, 1.1, 0, 0.058, 0.089, 0.78, plum);
    const x = side * 0.69;
    a.rod([x - side * 0.13, 1.092, 0.539], [x, 1.119, 0.538], 0.006, gold, 0.007, 6);
    a.rod([x, 1.119, 0.538], [x + side * 0.05, 1.085, 0.54], 0.006, gold, 0.006, 6);
    a.ball(x + side * 0.059, 1.083, 0.544, 0.013, 0.011, 0.009, gold, 8);
  }
  a.box(0, 1.253, 0.258, 1.535, 0.042, 0.471, plum);
  for (const x of [-0.793, 0.793]) {
    a.box(x, 1.297, 0.248, 0.072, 0.132, 0.535, cabinet);
    a.box(x, 1.365, 0.248, 0.071, 0.01, 0.525, gold);
  }
  a.box(0, 1.271, -0.119, 1.62, 0.096, 0.275, ebony);
  a.rod([-0.752, 1.349, 0.053], [0.752, 1.349, 0.053], 0.023, copper, 0.023, 12);
  for (const x of [-0.75, 0.75]) a.cyl(x, 1.345, 0.053, 0.043, 0.041, 0.061, gold, 12, 0, 0, Math.PI / 2);
}

function keyAndTongue(a: Builder, note: PianoNote, index: number) {
  const x = note.x;
  a.box(x, 1.283, 0.276, 0.258, 0.072, 0.404, 'salonBole');
  a.box(x, 1.32, 0.271, 0.251, 0.028, 0.415, ivory);
  a.box(x, 1.309, 0.478, 0.249, 0.05, 0.018, ivory);
  a.box(x, 1.337, 0.149, 0.219, 0.007, 0.025, gold);
  a.cyl(x, 1.338, 0.387, 0.083, 0.086, 0.008, brass, 20);
  a.cyl(x, 1.346, 0.387, 0.07, 0.074, 0.01, note.enamel, 20);
  const dots = [
    [0, 0],
    [-0.025, 0],
    [0.025, 0],
    [0, -0.026],
    [0, 0.026]
  ];
  const positions =
    index === 0
      ? [0]
      : index === 1
        ? [1, 2]
        : index === 2
          ? [0, 1, 2]
          : index === 3
            ? [1, 2, 3, 4]
            : [0, 1, 2, 3, 4];
  for (const i of positions) a.cyl(x + dots[i][0], 1.353, 0.387 + dots[i][1], 0.008, 0.009, 0.005, ebony, 7);
}
function chimeBars(a: Builder) {
  for (const [i, note] of notes.entries()) {
    const x = note.x,
      length = 0.218 + (4 - i) * 0.022;
    for (const sign of [-1, 1]) a.box(x, 1.335, -0.08 + sign * length * 0.33, 0.152, 0.039, 0.035, plum);
    a.box(x, 1.368, -0.08, 0.162, 0.035, length, 'songSilver');
    for (const sign of [-1, 1]) a.ball(x, 1.386, -0.08 + sign * length * 0.34, 0.012, 0.012, 0.012, brass, 7);
  }
}
function hammer(a: Builder, note: PianoNote) {
  const x = note.x;
  a.cyl(x, 1.35, 0.054, 0.036, 0.034, 0.118, brass, 12, 0, 0, Math.PI / 2);
  a.rod([x, 1.354, 0.055], [x, 1.436, -0.109], 0.013, copper, 0.012, 8);
  a.rod([x - 0.052, 1.446, -0.134], [x + 0.052, 1.446, -0.134], 0.034, note.enamel, 0.034, 10);
  for (const sign of [-1, 1]) a.ball(x + sign * 0.051, 1.446, -0.134, 0.012, 0.034, 0.034, gold, 10);
  a.box(x, 1.409, -0.057, 0.09, 0.016, 0.045, gold, -0.42);
}
function windingCrank(a: Builder) {
  a.cyl(0.846, 1.292, 0.191, 0.061, 0.06, 0.092, brass, 16, 0, 0, Math.PI / 2);
  a.rod([0.873, 1.292, 0.191], [0.94, 1.292, 0.191], 0.024, copper, 0.024, 9);
  a.rod([0.94, 1.292, 0.191], [0.939, 1.4, 0.281], 0.017, gold, 0.024, 9);
  a.rod([0.869, 1.403, 0.282], [0.985, 1.403, 0.282], 0.044, plum, 0.039, 13);
  a.ball(0.986, 1.403, 0.282, 0.016, 0.031, 0.033, beak, 9);
}
function crankSign(a: Builder) {
  const x = 0.835,
    z = 0.186;
  const pts: XYZ[] = [];
  for (let j = 0; j <= 14; j++) {
    const angle = -0.65 + (Math.PI * 1.6 * j) / 14;
    pts.push([x + 0.068 * Math.cos(angle), 1.374, z + 0.067 * Math.sin(angle)]);
  }
  ribbon(a, pts, 0.0055, gold, 6);
  const end = pts.at(-1)!;
  a.rod(end, [end[0] + 0.023, end[1], end[2] - 0.01], 0.006, gold, 0.003, 6);
  a.rod(end, [end[0] + 0.005, end[1], end[2] + 0.025], 0.006, gold, 0.003, 6);
}
function nest(a: Builder) {
  a.box(0, 1.367, nestZ, 1.56, 0.21, 0.354, cabinet);
  a.box(0, 1.483, nestZ, 1.51, 0.038, 0.335, gold);
  a.box(0, 1.521, nestZ, 1.43, 0.054, 0.314, ebony);
  for (const x of [-0.608, 0.608]) {
    a.lathe(
      x,
      1.551,
      nestZ,
      [
        [0, 0],
        [0.075, 0],
        [0.073, 0.017],
        [0.041, 0.031],
        [0.037, 0.096],
        [0.062, 0.114],
        [0.067, 0.143],
        [0.039, 0.154]
      ],
      brass,
      13
    );
    a.ball(x, 1.716, nestZ, 0.068, 0.065, 0.057, plum, 14);
    a.ball(x, 1.794, nestZ, 0.019, 0.032, 0.016, gold, 9);
  }
  const first = a.parts.length;
  a.lathe(
    0,
    1.541,
    nestZ,
    [
      [0.201, 0],
      [0.21, 0.028],
      [0.183, 0.049],
      [0.214, 0.066],
      [0.254, 0.082],
      [0.282, 0.116],
      [0.304, 0.142],
      [0.314, 0.168],
      [0.307, 0.18],
      [0.267, 0.181],
      [0.249, 0.171],
      [0.218, 0.155],
      [0, 0.155]
    ],
    brass,
    36
  );
  a.cyl(0, nestY - 0.004, nestZ, 0.278, 0.257, 0.031, plum, 40);
  a.torus(0, 1.715, nestZ, 0.304, 0.01, beak, Math.PI / 2);
  const stretch = new Matrix4().makeScale(1.21, 1, 0.75);
  stretch.elements[14] = nestZ * (1 - 0.75);
  for (let i = first; i < a.parts.length; i++) a.parts[i].m.premultiply(stretch);
}
function perchTubes(a: Builder, section: number) {
  const radius = [0.038, 0.03, 0.023, 0.015][section],
    z = nestZ - 0.112;
  for (const x of [-0.199, 0.199]) {
    const y = 1.713 + 0.009 * section;
    const foot: XYZ = [x, y - 0.162, z + 0.058],
      head: XYZ = [x, y, z];
    a.rod(foot, head, radius, section % 2 ? copper : brass, radius, 12);
    a.rod([x, y - 0.019, z + 0.007], head, radius + 0.005, gold, radius + 0.005, 12);
  }
}
function wardKey(a: Builder) {
  const first = a.parts.length;
  drawWardKey(a, [0, 0, 0], chapterKeyLength.salon, 0.057);
  const transform = new Matrix4().makeRotationX(-Math.PI / 2).setPosition(...takeAt);
  for (let i = first; i < a.parts.length; i++) a.parts[i].m.premultiply(transform);
}

const birdCentre: XYZ = [0, 1.973, nestZ];
function birdShell(a: Builder) {
  const curves = [
    [-0.282, 0.005, 0.014, 0.043],
    [-0.247, 0.015, 0.065, 0.094],
    [-0.177, 0.046, 0.108, 0.129],
    [-0.08, 0.045, 0.151, 0.157],
    [0.018, 0.044, 0.164, 0.155],
    [0.116, 0.071, 0.145, 0.143],
    [0.165, 0.14, 0.117, 0.131],
    [0.216, 0.185, 0.118, 0.117],
    [0.268, 0.196, 0.096, 0.097],
    [0.31, 0.189, 0.064, 0.062],
    [0.327, 0.178, 0.027, 0.031]
  ];
  const positions: number[] = [],
    colours: number[] = [],
    indices: number[] = [],
    n = 18;
  const enamel = new Color('#48678f'),
    breast = new Color('#bc6e58'),
    plumes = new Color('#7f9bb9'),
    throat = new Color('#e8bb7a');
  for (const [x, y, r, depth] of curves) {
    for (let i = 0; i < n; i++) {
      const ang = (tau * i) / n,
        up = Math.cos(ang);
      positions.push(x, y + r * up, depth * Math.sin(ang));
      const underside = MathUtils.smoothstep(-up, -0.12, 0.77);
      const color =
        x < 0.105
          ? enamel
              .clone()
              .lerp(plumes, 0.25 + 0.22 * up)
              .lerp(breast, underside)
          : enamel.clone().lerp(throat, underside * 0.93);
      colours.push(color.r, color.g, color.b);
    }
  }
  for (let j = 1; j < curves.length; j++)
    for (let s = 0; s < n; s++) {
      const next = (s + 1) % n,
        l = (j - 1) * n + s,
        r = j * n + s,
        l2 = (j - 1) * n + next,
        r2 = j * n + next;
      indices.push(l, l2, r, l2, r2, r);
    }
  for (let i = 1; i < n - 1; i++)
    indices.push(
      0,
      i + 1,
      i,
      (curves.length - 1) * n,
      (curves.length - 1) * n + i,
      (curves.length - 1) * n + i + 1
    );
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colours, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  a.add(geometry, 'songPlumage', new Matrix4().makeTranslation(...birdCentre));
}
function automaton(a: Builder) {
  const y = birdCentre[1];
  birdShell(a);
  for (const side of [-1, 1]) {
    const z = nestZ + side * 0.094;
    a.ball(0.258, y + 0.213, z, 0.037, 0.035, 0.011, gold, 13);
    a.ball(0.26, y + 0.214, z + side * 0.01, 0.023, 0.023, 0.009, black, 12);
    a.ball(0.268, y + 0.222, z + side * 0.018, 0.006, 0.006, 0.003, ivory, 8);
    const legX = side * 0.087,
      legZ = nestZ + side * 0.024;
    a.rod([legX, y - 0.071, legZ], [legX + 0.011, y - 0.155, legZ - 0.014], 0.014, brass, 0.012, 7);
    a.rod(
      [legX + 0.011, y - 0.155, legZ - 0.014],
      [legX - 0.026, y - 0.192, legZ + 0.001],
      0.012,
      copper,
      0.013,
      7
    );
    for (const toe of [-1, 1])
      a.rod(
        [legX - 0.026, y - 0.192, legZ + 0.001],
        [legX - 0.064, y - 0.193, legZ + toe * 0.024],
        0.008,
        gold,
        0.003,
        6
      );
  }
  a.rod([0.304, y + 0.182, nestZ], [0.425, y + 0.153, nestZ], 0.044, beak, 0.002, 9);
  for (const side of [-1, 0, 1]) {
    const start: XYZ = [-0.206, y + 0.052, nestZ + side * 0.029],
      end: XYZ = [-0.478 + Math.abs(side) * 0.034, y + 0.12, nestZ + side * 0.084];
    a.rod(start, end, 0.037, blue, 0.012, 8);
    a.rod([start[0], start[1] + 0.029, start[2]], [end[0], end[1] + 0.01, end[2]], 0.006, gold, 0.0025, 6);
  }
  a.rod([-0.175, 1.78, nestZ], [0.172, 1.78, nestZ], 0.024, gold, 0.025, 12);
  a.ball(0, 1.756, nestZ, 0.356, 0.03, 0.206, 'songSapphire', 20);
  for (const x of [-0.17, 0.17]) a.rod([x, 1.744, nestZ], [x * 0.84, 1.776, nestZ], 0.015, brass, 0.012, 8);
}
function wing(a: Builder, side: number) {
  const y = birdCentre[1],
    z = birdCentre[2] + 0.129 * side;
  a.ball(-0.052, y + 0.075, z, 0.168, 0.08, 0.028, lightBlue, 14);
  for (let i = 0; i < 4; i++) {
    const from: XYZ = [-0.042 + i * 0.012, y + 0.105 - i * 0.029, z + side * 0.018];
    const end: XYZ = [-0.255 + i * 0.027, y + 0.078 - i * 0.029, z + side * 0.031];
    a.rod(from, end, 0.023, i % 2 === 0 ? blue : lightBlue, 0.006, 9);
    a.rod(
      [from[0], from[1] + 0.016, from[2] + side * 0.01],
      [end[0], end[1] + 0.004, end[2] + side * 0.006],
      0.0039,
      gold,
      0.0019,
      6
    );
  }
  a.ball(0.052, y + 0.096, z + side * 0.026, 0.017, 0.019, 0.008, beak, 9);
}
function progressPins(a: Builder) {
  for (let j = 0; j < phrase.length; j++) {
    const x = (j - (phrase.length - 1) / 2) * 0.113;
    a.cyl(x, 1.112, 0.54, 0.037, 0.037, 0.015, gold, 12, Math.PI / 2);
    a.cyl(x, 1.112, 0.551, 0.028, 0.028, 0.01, ebony, 12, Math.PI / 2);
  }
}
const partPose = new Matrix4(),
  bodyRotation = new Matrix4(),
  beforePivot = new Matrix4();
const birdPivot = new Vector3(...birdCentre);
function carried(pivot: XYZ, angle: number, side: number, lift: number, retreat: number) {
  partPose.makeTranslation(pivot[0], pivot[1] + lift, pivot[2] + retreat);
  const hinge = bodyRotation.makeRotationX(angle * side);
  return partPose.multiply(hinge).multiply(beforePivot.makeTranslation(-pivot[0], -pivot[1], -pivot[2]));
}

export const songbird: HouseObject = {
  id: 'songbird',
  room: 'salon',
  revision: 'salon-nightingale-1',
  latches: true,
  name: ['Шкатулка соловья', 'The singing nightingale'],
  goal: [
    'Послушайте шкатулку и повторите фразу на клавишах. Заводной рычаг справа повторяет мелодию.',
    'Listen to the music box and echo its phrase on the keys. The winding crank plays it again.'
  ],
  working: ['Соловей отвечает и поднимается с гнезда.', 'The nightingale answers and rises from its nest.'],
  success: ['В гнезде лежит ключ.', 'The nest holds the key.'],
  blocked: () => [
    'Рычаг справа снова сыграет фразу.',
    'Use the winding crank on the right to hear the phrase again.'
  ],
  origin: [2.21, -3.59, 2.83],
  yaw: Math.PI,
  eye: [0.04, 3.04, 2.47],
  look: [0.04, 1.8, -0.02],
  width: 2.37,
  height: 2.24,
  controls: [
    {
      id: 'phrase',
      label: ['Повторённые ноты', 'Notes echoed'],
      point: [0, 1.326, 0.38],
      min: 0,
      max: phrase.length,
      start: 0,
      goal: phrase.length,
      axis: [0, 0, 0],
      step: 0
    }
  ],
  instrument: {
    handles,
    apply: keyStroke,
    next: (values) => (values[0] >= 0 && values[0] < phrase.length ? { id: phrase[values[0]] } : null),
    cue: { id: 'listen', pattern: phrase, gap: 0.51 }
  },
  isSolved: (read) => read('phrase') === phrase.length,
  validValues: (read) =>
    Number.isInteger(read('phrase')) && read('phrase') >= 0 && read('phrase') <= phrase.length,
  pickup: { point: takeAt, radius: 0.2 },
  voice: 'bell',
  completionSeconds: 1.7,
  practical: { point: [-0.39, 2.54, 0.53], power: 0.26, color: [1, 0.73, 0.48] },
  build({ a, part }) {
    finish(a, plum, '#733a4c', 0.15, 0.55, 0.055);
    finish(a, black, '#242835', 0.26, 0.21, 0.01);
    finish(a, blue, '#39516f', 0.31, 0.39, 0.085);
    finish(a, lightBlue, '#7492b1', 0.32, 0.39, 0.075);
    finish(a, beak, '#edbe75', 0.65, 0.32, 0.13);
    finish(a, 'songSilver', '#a8a7b3', 0.62, 0.38, 0.08);
    finish(a, 'songPlumage', '#ffffff', 0.27, 0.43, 0.06).side = a.T.DoubleSide;
    for (const note of notes) finish(a, note.enamel, note.hue, 0.22, 0.38, 0.105);
    part('support', () => {
      musicStand(a);
      chimeBars(a);
      nest(a);
      crankSign(a);
      progressPins(a);
      perchTubes(a, 0);
    });
    notes.forEach((note, index) => {
      part(note.id, () => keyAndTongue(a, note, index));
      part(note.id + ':hammer', () => hammer(a, note));
    });
    for (let j = 0; j < phrase.length; j++)
      part('pip' + j, () => {
        const x = (j - (phrase.length - 1) / 2) * 0.113;
        a.ball(x, 1.112, 0.557, 0.024, 0.024, 0.008, beak, 12);
      });
    part('listen', () => windingCrank(a));
    for (let section = 1; section <= 3; section++) part('perchTube' + section, () => perchTubes(a, section));
    part('bird', () => automaton(a));
    part('leftWing', () => wing(a, 1));
    part('rightWing', () => wing(a, -1));
    part('lowerBeak', () => {
      a.rod([0.31, birdCentre[1] + 0.163, nestZ], [0.414, birdCentre[1] + 0.149, nestZ], 0.031, copper, 0.0015, 8);
    });
    part('reward-key', () => wardKey(a));
  },
  pose(p) {
    const lift = 0.375 * MathUtils.smootherstep(p.phase, 0.17, 0.86),
      back = -0.36 * lift;
    const sing =
      p.phase > 0 && p.phase < 0.87 ? Math.sin(Math.PI * MathUtils.smoothstep(p.phase, 0.08, 0.87)) ** 2 : 0;
    const flutter = sing * (0.24 + 0.45 * Math.sin(p.phase * Math.PI * 12));
    const breathe = 0.007 * Math.sin(p.time * 2.2) * sing;
    for (let section = 1; section <= 3; section++)
      p.shift('perchTube' + section, 0, ((lift + breathe) * section) / 3, (back * section) / 3);
    p.shift('bird', 0, lift + breathe, back);
    p.matrix('leftWing', carried([0.052, birdPivot.y + 0.096, nestZ + 0.112], flutter, 1, lift + breathe, back));
    p.matrix('rightWing', carried([0.052, birdPivot.y + 0.096, nestZ - 0.112], flutter, -1, lift + breathe, back));
    const gape = sing * (0.5 + 0.5 * Math.cos(p.phase * 46));
    p.shift('lowerBeak', -0.006 * gape, lift + breathe - 0.025 * gape, back);
    const elapsed = p.act?.t ?? 1;
    for (const note of notes) {
      const impulse = p.act?.id === note.id ? pulseAt(elapsed) : 0;
      p.turn(note.id, [note.x, 1.3, 0.065], axisX, 0.191 * impulse);
      p.turn(note.id + ':hammer', [note.x, 1.35, 0.054], axisX, 1.09 * impulse);
    }
    p.turn('listen', [0.846, 1.292, 0.191], axisX, p.act?.id === 'listen' ? -0.48 * pulseAt(elapsed) : 0);
    const played = p.shown('phrase');
    for (let j = 0; j < phrase.length; j++) p.visible('pip' + j, played >= j + 0.55);
    p.visible('reward-key', !p.keyTaken && p.phase > 0.18);
  }
};
