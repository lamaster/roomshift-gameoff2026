import { Matrix4, Vector3 } from 'three';
import type { Builder } from '../../src/geometry';
import type { Control, HouseObject, InstrumentMove, Words, XYZ } from '../../src/objects/types';
import { finish, place, ribbon, solid, type Point2 } from '../era-craft';
import { promptOrigin, theatreWalk } from '../theatre-walk';
import { pin } from './optician';
import { dressFly, dressHem, hangDrop, rigFly, sewTier } from './theatre-drapes';
import { chapterKeyLength, drawWardKey } from './ward-key';
import { keyContact, keyHooks } from './key-stand';

const bronze = 'lanternGunmetal',
  brass = 'lanternBrass',
  copper = 'lanternCopper',
  gold = 'lanternEdge';
const iron = 'lanternIron',
  black = 'lanternVitreous',
  ivory = 'lanternIvory';
const trayFelt = 'lanternVelvet',
  hemp = 'theatreLiftRope';
const pitch = 0.295,
  tilt = 0.48,
  co = Math.cos(tilt),
  si = Math.sin(tilt);
const deskX = -0.19,
  deskY = 1.62,
  deskZ = 0.24;
const origin = promptOrigin;
const normal: XYZ = [0, si, co];
const faceFrame = new Matrix4().makeRotationX(-tilt).setPosition(deskX, deskY, deskZ);
const facePoint = (x: number, y: number, depth: number): XYZ => [
  deskX + x,
  deskY + y * co + depth * si,
  deskZ - y * si + depth * co
];
const flyFoot: XYZ = [0.554, 2.66, -1.52],
  roll = -1.46;
const keyPin: XYZ = [0, 0.004, 0.069];
const prizeAt: XYZ = [flyFoot[0] + keyPin[0], flyFoot[1] + keyPin[1], flyFoot[2] + keyPin[2]];
const flyHead = 8.008,
  bridle = 0.603,
  flyTravel = 4.48;
const even = (value: number, from: number, to: number) => {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const label = (english: string): Words => [english, english];
const start = '1100101010111110';
const lines = Array.from({ length: 16 }, (_, index) => {
  const row = index >> 2,
    column = index & 3,
    x = (column - 1.5) * pitch,
    y = (1.5 - row) * pitch;
  const id = 'line' + (row + 1) + (column + 1);
  return {
    id,
    index,
    row,
    column,
    x,
    y,
    point: facePoint(x, y, 0.101),
    mask: (15 << (row * 4)) | (0x1111 << column)
  };
});
const address = new Map(lines.map((s) => [s.id, s]));
const controls: Control[] = lines.map((s) => ({
  id: s.id,
  label: label('Lift line ' + (s.row + 1) + ', curtain ' + (s.column + 1)),
  point: s.point,
  min: 0,
  max: 1,
  start: Number(start[s.index]),
  goal: 0,
  axis: normal,
  step: 0
}));
function operate(values: number[], move: InstrumentMove) {
  const spindle = address.get(move.id);
  if (!spindle || move.target !== undefined || values.length !== 16) return null;
  return values.map((value, index) => value ^ ((spindle.mask >> index) & 1));
}
function next(values: number[]): InstrumentMove | null {
  let presses = 0;
  for (const cell of lines) if (values[cell.index]) presses ^= cell.mask;
  const first = lines.find((s) => presses & (1 << s.index));
  return first ? { id: first.id } : null;
}
function onDesk(a: Builder, draw: () => void) {
  const from = a.parts.length;
  draw();
  for (let i = from; i < a.parts.length; i++) a.parts[i].m.premultiply(faceFrame);
}

function finishes(a: Builder) {
  finish(a, bronze, '#654f4e', 0.56, 0.42, 0.09);
  finish(a, brass, '#b78b53', 0.64, 0.38, 0.2);
  finish(a, copper, '#955a43', 0.57, 0.43, 0.14);
  finish(a, gold, '#ecc984', 0.59, 0.35, 0.26);
  finish(a, iron, '#3e3949', 0.43, 0.44, 0.1);
  finish(a, black, '#343947', 0.3, 0.43, 0.14);
  finish(a, ivory, '#f3dfaf', 0.18, 0.56, 0.4);
  finish(a, trayFelt, '#732f47', 0.025, 0.94, 0.16);
  finish(a, 'theatreRibbonShade', '#4c2538', 0.023, 0.95, 0.1);
  dressFly(a);
}
function carriage(a: Builder) {
  for (const x of [-0.858, 0.819])
    for (const z of [-0.528, 0.402]) {
      a.lathe(
        x,
        0.011,
        z,
        [
          [0.072, 0],
          [0.088, 0.022],
          [0.083, 0.049],
          [0.063, 0.061],
          [0.047, 0.093],
          [0.063, 0.127],
          [0.068, 0.151],
          [0.048, 0.165],
          [0.045, 0.25],
          [0.056, 0.31],
          [0.05, 0.375],
          [0.066, 0.468],
          [0.068, 0.531],
          [0.078, 0.558],
          [0.079, 0.615],
          [0.089, 0.648]
        ],
        'woodgrain',
        12
      );
      a.cyl(x, 0.16, z, 0.068, 0.071, 0.017, brass, 10);
    }
  a.box(-0.02, 0.67, -0.066, 1.98, 0.098, 1.154, 'oak');
  a.box(-0.02, 0.716, -0.066, 2.02, 0.043, 1.191, brass);
  a.box(-0.02, 0.758, -0.066, 1.984, 0.067, 1.155, 'woodgrain');
  a.box(-0.02, 0.915, -0.226, 1.9, 0.265, 0.647, 'woodgrain');
  for (const x of [-0.874, 0.814]) a.box(x, 0.899, 0.302, 0.224, 0.275, 0.404, 'oak');
  a.box(-0.019, 1.05, -0.054, 2.006, 0.062, 1.182, 'oak');
  a.box(-0.019, 1.088, -0.054, 2.028, 0.028, 1.199, brass);
  a.box(-0.018, 1.111, -0.052, 2.02, 0.021, 1.171, 'woodgrain');
  a.rod([-0.852, 0.27, -0.518], [-0.852, 0.27, 0.393], 0.034, 'oak', 0.034, 8);
  a.rod([0.817, 0.27, -0.518], [0.817, 0.27, 0.393], 0.034, 'oak', 0.034, 8);
  a.rod([-0.854, 0.274, -0.432], [0.82, 0.274, -0.432], 0.042, 'woodgrain', 0.042, 8);
  for (const s of [-1, 1]) {
    const x = deskX + s * 0.652;
    a.rod([x, 1.108, -0.39], facePoint(s * 0.63, 0.53, -0.082), 0.032, copper, 0.024, 8);
    a.box(x, 1.143, -0.398, 0.139, 0.05, 0.154, bronze);
  }
  onDesk(a, () => {
    a.box(0, 0, -0.048, 1.406, 1.378, 0.083, 'woodgrain');
    a.box(0, 0, 0.001, 1.352, 1.331, 0.026, bronze);
    a.box(0, 0, 0.018, 1.312, 1.294, 0.017, black);
    for (const s of [-1, 1]) {
      a.box(s * 0.665, 0, 0.032, 0.038, 1.352, 0.05, brass);
      a.box(0, s * 0.659, 0.031, 1.365, 0.034, 0.05, brass);
      for (const t of [-1, 1]) pin(a, s * 0.65, t * 0.637, 0.063, 0.02, gold, iron, s * t * 0.39);
    }
    for (const { x, y } of lines) {
      a.cyl(x, y, 0.055, 0.111, 0.111, 0.029, iron, 16, Math.PI / 2);
      a.cyl(x, y, 0.074, 0.103, 0.103, 0.021, brass, 18, Math.PI / 2);
      a.cyl(x, y, 0.09, 0.093, 0.093, 0.017, black, 18, Math.PI / 2);
      for (const side of [-1, 1])
        a.rod([x + side * 0.023, y + 0.111, 0.049], [x, y + 0.131, 0.049], 0.0065, gold, 0.0065, 6);
      a.box(x, y - 0.117, 0.048, 0.014, 0.022, 0.012, copper);
    }
  });
}
function driveRack(a: Builder, line: number, horizontal: boolean) {
  onDesk(a, () => {
    const q = (line - 1.5) * pitch;
    if (horizontal) {
      a.rod([-0.678, -q, 0.032], [0.692, -q, 0.032], 0.009, brass, 0.009, 6);
      a.box(0.665, -q, 0.052, 0.056, 0.06, 0.038, copper);
      a.box(-0.637, -q, 0.049, 0.044, 0.03, 0.022, gold);
    } else {
      a.rod([q, -0.656, 0.028], [q, 0.677, 0.028], 0.008, copper, 0.008, 6);
      a.box(q, 0.635, 0.048, 0.037, 0.05, 0.018, gold);
    }
  });
}
function promptFront(a: Builder) {
  a.box(-0.022, 0.906, 0.492, 1.456, 0.231, 0.059, 'woodgrain');
  a.box(-0.022, 0.906, 0.524, 1.349, 0.15, 0.022, bronze);
  a.box(-0.022, 0.907, 0.538, 1.289, 0.111, 0.015, black);
  for (const x of [-0.146, 0.128]) a.rod([x, 0.908, 0.539], [x, 0.903, 0.594], 0.018, brass, 0.018, 7);
  a.rod([-0.159, 0.9, 0.595], [0.141, 0.9, 0.595], 0.025, brass, 0.025, 9);
}
function prizeSilk(a: Builder) {
  const tab: Point2[] = [
    [-0.192, 0.317],
    [0.192, 0.317],
    [0.171, 0.211],
    [0.163, -0.213],
    [0.112, -0.28],
    [0, -0.359],
    [-0.112, -0.28],
    [-0.163, -0.213],
    [-0.171, 0.211]
  ];
  solid(a, tab, -0.014, 0.038, trayFelt);
  for (const side of [-1, 1]) {
    const trim: XYZ[] = [
      [side * 0.18, 0.291, 0.025],
      [side * 0.163, 0.21, 0.026],
      [side * 0.154, -0.209, 0.026],
      [side * 0.103, -0.273, 0.026],
      [0, -0.345, 0.026]
    ];
    ribbon(a, trim, 0.0065, brass, 6);
    solid(
      a,
      [
        [side * 0.174, 0.298],
        [side * 0.123, 0.29],
        [side * 0.139, 0.1],
        [side * 0.143, -0.055]
      ],
      0.025,
      0.003,
      'theatreRibbonShade'
    );
    a.rod([0, bridle, 0], [side * 0.207, 0.337, 0.001], 0.01, hemp, 0.01, 7);
    a.torus(side * 0.207, 0.335, 0, 0.023, 0.0065, brass);
  }
  a.rod([-0.22, 0.315, 0.011], [0.22, 0.315, 0.011], 0.021, brass, 0.021, 12);
  for (const side of [-1, 1]) a.ball(side * 0.233, 0.315, 0.011, 0.024, 0.028, 0.024, gold, 10);
  a.rod([0, -0.344, 0.016], [0, -0.396, 0.016], 0.008, brass, 0.008, 7);
  a.lathe(
    0,
    -0.445,
    0.016,
    [
      [0.002, 0],
      [0.024, 0.025],
      [0.02, 0.043],
      [0.008, 0.051]
    ],
    gold,
    9
  );
  a.cyl(-0.023, 0.222, 0.034, 0.03, 0.03, 0.014, bronze, 12, Math.PI / 2);
  keyHooks(a, keyPin, chapterKeyLength.theatre, roll, gold, true);
}
function crank(a: Builder, x: number, y: number) {
  onDesk(a, () => {
    a.cyl(x, y, 0.112, 0.046, 0.065, 0.036, brass, 14, Math.PI / 2);
    a.box(x, y + 0.032, 0.148, 0.033, 0.143, 0.021, gold);
    a.ball(x, y - 0.045, 0.148, 0.03, 0.028, 0.018, bronze, 9);
    a.cyl(x, y + 0.089, 0.166, 0.023, 0.023, 0.048, brass, 9, Math.PI / 2);
    a.ball(x, y + 0.089, 0.193, 0.038, 0.035, 0.035, ivory, 10);
    a.cyl(x, y, 0.16, 0.019, 0.019, 0.01, iron, 8, Math.PI / 2);
  });
}

const drumPivot: XYZ = [0.765, 1.539, 0.042];
function winchBed(a: Builder) {
  const [x, y, z] = drumPivot;
  a.box(x, 1.15, z, 0.441, 0.061, 0.574, iron);
  for (const side of [-1, 1]) {
    const bearing = z + side * 0.229;
    for (const leg of [-1, 1]) {
      a.rod([x + leg * 0.168, 1.193, bearing], [x + leg * 0.037, y, bearing], 0.032, brass, 0.039, 8);
      a.box(x + leg * 0.168, 1.2, bearing, 0.085, 0.048, 0.088, copper);
    }
    a.cyl(x, y, bearing, 0.062, 0.065, 0.048, iron, 12, Math.PI / 2);
  }
  for (const [lane, depth] of [
    [0.124, -0.071],
    [0.151, 0.029],
    [0.174, 0.126]
  ]) {
    a.rod([x + lane, y - 0.041, depth], [x + 0.171, 1.2, depth - 0.076], 0.009, hemp, 0.009, 6);
    a.torus(x + 0.171, 1.162, depth - 0.081, 0.024, 0.008, brass, Math.PI * 0.5);
  }
  a.rod([x, 1.119, -0.29], [x, 0.078, -0.303], 0.017, hemp, 0.017, 7);
  a.rod([x, 0.077, -0.303], [x, 0.06, -1.18], 0.014, hemp, 0.014, 7);
  a.rod([x, 0.06, -1.18], [3.3, 0.072, -1.18], 0.014, hemp, 0.014, 7);
  a.rod([3.3, 0.072, -1.18], [3.6, 1.35, -1.94], 0.014, hemp, 0.014, 7);
}

function windingDrum(a: Builder) {
  const [x, y, z] = drumPivot;
  a.cyl(x, y, z, 0.138, 0.139, 0.342, 'woodgrain', 20, Math.PI * 0.5);
  for (let ring = -6; ring <= 6; ring++) a.torus(x, y, z + ring * 0.022, 0.138, 0.014, hemp);
  for (const side of [-1, 1]) {
    a.torus(x, y, z + side * 0.174, 0.174, 0.018, brass);
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3 + 0.12;
      a.rod(
        [x, y, z + side * 0.174],
        [x + 0.173 * Math.cos(angle), y + 0.173 * Math.sin(angle), z + side * 0.174],
        0.013,
        copper,
        0.016,
        7
      );
    }
  }
  a.rod([x, y, z - 0.26], [x, y, z + 0.276], 0.036, bronze, 0.036, 8);
}

const frame = new Matrix4(),
  swing = new Matrix4(),
  fromPivot = new Matrix4(),
  axis = new Vector3(...normal);
const lengths = new Float32Array(16);
const eye: XYZ = [0.08, 2.49, 2.65],
  look: XYZ = [-0.065, 2.36, -0.47];
export const lanternWorkshop: HouseObject = {
  id: 'lantern',
  room: 'theatre',
  revision: 'festoon-lift-lines-1',
  latches: true,
  name: label('The Curtain Machine'),
  goal: label(
    'Raise all four curtains. Each crank reverses the lift lines in its row and column. The ivory knob points up when the line is raised.'
  ),
  success: label('The exit key descends on the centre fly line.'),
  working: label('The centre fly takes its cue.'),
  origin,
  eye,
  look,
  width: 2.52,
  height: 4.24,
  rewardView: {
    eye: [0.73, 2.73, -0.17],
    look: prizeAt,
    width: 0.74,
    height: 0.86,
    reveal: { from: 0.27, to: 0.85 }
  },
  practical: { point: [0.45, 1.364, -0.894], power: 2.05, color: [1, 0.76, 0.5] },
  pickup: { point: prizeAt, radius: 0.235 },
  controls,
  installation: theatreWalk(
    eye,
    look,
    controls.map((control) => control.id)
  ),
  voice: 'wheel',
  completionSeconds: 2.56,
  instrument: {
    handles: lines.map((line, i) => ({
      id: line.id,
      label: controls[i].label,
      kind: 'tap',
      point: () => line.point
    })),
    apply: operate,
    next,
    moveSeconds: () => 0.48
  },
  validValues: (read) => lines.every((line) => read(line.id) === 0 || read(line.id) === 1),
  isSolved: (read) => lines.every((line) => read(line.id) === 0),
  build({ a, part }) {
    finishes(a);
    part('support', () => {
      carriage(a);
      promptFront(a);
      winchBed(a);
      rigFly(a);
    });
    part('drum', () => windingDrum(a));
    for (let index = 0; index < 4; index++) {
      part('horizontal' + index, () => driveRack(a, index, true));
      part('vertical' + index, () => driveRack(a, index, false));
      part('hem' + index, () => dressHem(a, index));
    }
    for (const line of lines) {
      part(line.id, () => crank(a, line.x, line.y));
      part('festoon' + line.row + line.column, () => sewTier(a, line.row, line.column));
    }
    part('prizeLine', () =>
      a.rod([flyFoot[0], flyHead, flyFoot[2]], [flyFoot[0], flyHead - 1, flyFoot[2]], 0.011, hemp, 0.011, 7)
    );
    part('keyStand', () => place(a, flyFoot, 0, () => prizeSilk(a)));
    part('keyImpression', () =>
      place(a, flyFoot, 0, () => keyContact(a, keyPin, chapterKeyLength.theatre, roll, 0.029, '#371c2b'))
    );
    part('reward-key', () => place(a, flyFoot, 0, () => drawWardKey(a, keyPin, chapterKeyLength.theatre, roll)));
  },
  pose(p) {
    const act = p.act,
      active = act && address.get(act.id);
    const fraction = act?.duration ? Math.min(1, act.t / act.duration) : 1;
    const eased = even(fraction, 0, 1),
      kick = active ? Math.sin(Math.PI * eased) : 0;
    let drumAngle = 0;
    for (const line of lines) {
      const value = p.value(line.id),
        prior = act?.before?.[line.index];
      const closed = prior === undefined ? p.shown(line.id) : prior + (value - prior) * eased;
      lengths[line.index] = closed;
      const radians = closed * Math.PI;
      if (line === active && kick > 0.001) {
        const [x, y, z] = line.point,
          press = -0.023 * kick;
        frame
          .makeTranslation(x, y + press * si, z + press * co)
          .multiply(swing.makeRotationAxis(axis, radians))
          .multiply(fromPivot.makeTranslation(-x, -y, -z));
        p.matrix(line.id, frame);
      } else p.turn(line.id, line.point, normal, radians);
      drumAngle += closed * (0.82 + line.column * 0.31 + line.row * 0.17);
    }
    for (let i = 0; i < 4; i++) {
      hangDrop(p, i, lengths);
      const rack = active?.column === i ? 0.031 * kick : 0;
      p.shift('horizontal' + i, active?.row === i ? 0.035 * kick : 0, 0, 0);
      p.shift('vertical' + i, 0, rack * co, -rack * si);
    }
    const drop = even(p.phase, 0.13, 0.78),
      brake = even(p.phase, 0.68, 0.98);
    p.turn('drum', drumPivot, [0, 0, 1], drumAngle + kick * 0.39 + (drop * 4.48) / 0.152);
    const [x, y, z] = flyFoot,
      suspension = y + bridle,
      remaining = (1 - drop) * flyTravel;
    const sway = 0.045 * Math.sin(brake * Math.PI * 2) * (1 - brake);
    frame.makeRotationZ(sway).setPosition(x, suspension + remaining, z);
    frame.multiply(fromPivot.makeTranslation(-x, -suspension, -z));
    for (const id of ['keyStand', 'keyImpression', 'reward-key']) p.matrix(id, frame);
    p.scale('prizeLine', [x, flyHead, z], [1, flyHead - suspension - remaining, 1]);
    const issued = p.phase > 0.13;
    p.visible('prizeLine', issued);
    p.visible('keyStand', issued);
    p.visible('reward-key', issued && !p.keyTaken);
    p.visible('keyImpression', issued && !p.keyTaken);
  }
};
