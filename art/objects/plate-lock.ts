import { Matrix4 } from 'three';
import type { Builder } from '../../src/geometry';
import type { Control, HouseObject, InstrumentMove, XYZ } from '../../src/objects/types';
import { ellipse, finish, panel, patch, stroke, type Brush } from '../era-craft';
import { chapterKeyLength, drawWardKey } from './ward-key';

const rows = 4,
  columns = 4,
  pitch = 0.43;
const axis: XYZ = [0, 0, 1];
const startPattern = ['1011', '0100', '0101', '0100'].join('');
const faceY = 1.96,
  faceZ = 0.157;
const keyRest: XYZ = [-0.25, 0.868, 0.15],
  drawerTravel = 0.441;
const deliveredKey: XYZ = [keyRest[0], keyRest[1], keyRest[2] + drawerTravel];
const slots = Array.from({ length: rows * columns }, (_, index) => {
  const row = Math.floor(index / columns),
    col = index % columns;
  const id = 'lever' + (row + 1) + (col + 1),
    x = (col - 1.5) * pitch,
    y = faceY + (1.5 - row) * pitch;
  const maskX = 0xf << (row * columns),
    maskY = 0x1111 << col;
  return { id, index, row, col, x, y, mask: maskX | maskY, point: [x, y, faceZ + 0.107] as XYZ };
});
const byId = new Map(slots.map((slot) => [slot.id, slot]));
const controls: Control[] = slots.map((slot) => ({
  id: slot.id,
  label: [
    'Ручка · ряд ' + (slot.row + 1) + ', столбец ' + (slot.col + 1),
    'Handle · row ' + (slot.row + 1) + ', column ' + (slot.col + 1)
  ],
  point: slot.point,
  min: 0,
  max: 1,
  start: Number(startPattern[slot.index]),
  goal: 0,
  axis,
  step: 0
}));

function click(values: number[], move: InstrumentMove) {
  const cell = byId.get(move.id);
  if (!cell || move.target !== undefined || values.length !== slots.length) return null;
  return values.map((value, index) => value ^ ((cell.mask >>> index) & 1));
}

function nextPress(values: number[]): InstrumentMove | null {
  let required = 0;
  for (const cell of slots) if (values[cell.index] === 1) required ^= cell.mask;
  if (!required) return null;
  const cell = slots.find((cell) => (required & (1 << cell.index)) !== 0)!;
  return { id: cell.id };
}

const smooth = (v: number, from: number, to: number) => {
  const t = Math.max(0, Math.min(1, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const evenEase = (t: number) => Math.sin(Math.PI * Math.max(0, Math.min(1, t)));
const plunge = new Matrix4(),
  rotation = new Matrix4(),
  backToSpindle = new Matrix4();
const iron = 'plateOxide',
  nickel = 'plateNickel',
  brass = 'plateMount',
  highlight = 'plateAmber',
  dark = 'plateMortise',
  ivory = 'plateTick',
  slate = 'plateSlate',
  panelMat = 'platePanel',
  felt = 'plateVelvet';

function palette(a: Builder) {
  finish(a, iron, '#454250', 0.44, 0.55, 0.04);
  finish(a, nickel, '#9da6b1', 0.53, 0.41, 0.11);
  finish(a, brass, '#b69161', 0.54, 0.42, 0.12);
  finish(a, highlight, '#f2cf8f', 0.36, 0.38, 0.38);
  finish(a, dark, '#302636', 0.24, 0.63, 0.047);
  finish(a, ivory, '#f3dfba', 0.18, 0.58, 0.3);
  finish(a, slate, '#414859', 0.2, 0.63, 0.1);
  finish(a, panelMat, '#334452', 0.23, 0.62, 0.095);
  finish(a, felt, '#782f4a', 0.04, 0.89, 0.09);
  finish(a, 'plateCeramic', '#c2afac', 0.1, 0.42, 0.13);
  finish(a, 'plateGlass', '#564c66', 0.24, 0.31, 0.14);
  const picture = a.canvasMat('plateContactImage', 208, 148, (c, w, h) => exposedPlate(c, w, h), {
    roughness: 0.45
  });
  picture.userData.glow = 0.21;
  picture.userData.spec = 0.17;
}

function exposedPlate(c: Brush, w: number, h: number) {
  c.save();
  c.scale(w / 208, h / 148);
  c.fillStyle = '#d0b9a1';
  c.fillRect(0, 0, 208, 148);
  const sky = c.createLinearGradient(0, 6, 0, 135);
  sky.addColorStop(0, '#534b56');
  sky.addColorStop(0.57, '#a3a1a4');
  sky.addColorStop(1, '#5e5b68');
  c.fillStyle = sky;
  c.fillRect(6, 6, 196, 136);
  ellipse(c, 63, 46, 14, 14, '#d5c9b6');
  patch(
    c,
    [
      [6, 95],
      [27, 72],
      [41, 79],
      [66, 52],
      [83, 73],
      [96, 74],
      [113, 58],
      [135, 83],
      [158, 67],
      [177, 79],
      [202, 61],
      [202, 119],
      [6, 124]
    ],
    '#686a77'
  );
  patch(
    c,
    [
      [6, 108],
      [31, 98],
      [57, 100],
      [78, 91],
      [103, 94],
      [124, 83],
      [157, 90],
      [180, 82],
      [202, 84],
      [202, 113],
      [6, 123]
    ],
    '#454956'
  );
  c.fillStyle = '#a09da2';
  c.fillRect(6, 111, 196, 31);
  for (let i = 0; i < 21; i++) {
    const y = 114 + ((i * 13) % 25),
      x = 6 + ((i * 37) % 175);
    stroke(
      c,
      [
        [x, y],
        [x + 5 + (i % 7), y - 0.7]
      ],
      i % 2 ? '#777985' : '#c1bab4',
      1
    );
  }
  patch(
    c,
    [
      [81, 123],
      [119, 122],
      [115, 126],
      [89, 126]
    ],
    '#424653'
  );
  patch(
    c,
    [
      [104, 90],
      [104, 119],
      [84, 120]
    ],
    '#e4d5bb'
  );
  patch(
    c,
    [
      [106, 98],
      [117, 118],
      [107, 118]
    ],
    '#beb5b7'
  );
  stroke(
    c,
    [
      [104, 89],
      [104, 124]
    ],
    '#5d5a61',
    1.6
  );
  c.restore();
}

function shell(a: Builder) {
  for (const x of [-0.865, 0.865])
    for (const z of [-0.35, 0.134]) {
      a.lathe(
        x,
        0.012,
        z,
        [
          [0.08, 0],
          [0.09, 0.025],
          [0.094, 0.062],
          [0.064, 0.115],
          [0.079, 0.152],
          [0.081, 0.206]
        ],
        'woodgrain',
        10
      );
      a.cyl(x, 0.065, z, 0.089, 0.09, 0.02, brass, 12);
    }
  a.box(0, 0.253, -0.078, 2.025, 0.142, 0.675, 'oak');
  a.box(0, 0.316, -0.085, 1.99, 0.045, 0.665, brass);
  a.box(0, 0.514, -0.093, 1.946, 0.37, 0.63, 'woodgrain');
  for (const x of [-0.45, 0.45]) {
    a.box(x, 0.52, 0.232, 0.838, 0.246, 0.041, 'ebony');
    a.box(x, 0.52, 0.26, 0.779, 0.195, 0.015, 'woodgrain');
    a.box(x, 0.542, 0.273, 0.23, 0.049, 0.016, brass);
    a.rod([x - 0.07, 0.491, 0.28], [x + 0.07, 0.491, 0.28], 0.013, iron, 0.013, 8);
  }
  a.box(0, 0.699, -0.088, 1.99, 0.048, 0.663, 'oak');
  for (const x of [-0.855, 0.855]) a.box(x, 0.851, -0.067, 0.232, 0.286, 0.633, 'woodgrain');
  a.box(0, 0.824, -0.257, 1.716, 0.225, 0.177, dark);
  a.box(0, 0.998, -0.086, 1.965, 0.072, 0.667, 'oak');
  a.box(0, 1.031, -0.078, 2.0, 0.037, 0.667, brass);
  a.box(0, 1.973, -0.176, 1.964, 1.847, 0.418, 'woodgrain');
  a.box(0, 1.964, 0.041, 1.84, 1.788, 0.048, dark);
  a.box(0, 1.964, 0.068, 1.798, 1.744, 0.028, panelMat);
  for (const x of [-0.966, 0.966]) {
    a.box(x, 1.967, -0.015, 0.097, 1.821, 0.302, 'oak');
    a.box(x, 1.967, 0.141, 0.026, 1.675, 0.015, brass);
  }
  a.box(0, 2.92, -0.096, 2.07, 0.08, 0.692, 'oak');
  a.box(0, 2.883, -0.057, 2.038, 0.022, 0.614, brass);
  a.box(0, 2.965, -0.112, 1.985, 0.03, 0.627, 'woodgrain');
  for (const x of [-0.918, 0.918])
    for (const y of [1.123, 2.805]) {
      a.cyl(x, y, 0.161, 0.035, 0.036, 0.016, brass, 10, Math.PI / 2);
      a.box(x, y, 0.171, 0.033, 0.004, 0.005, dark, 0, 0, x > 0.0 ? 0.43 : -0.46);
    }
  for (let line = 0; line < 4; line++) {
    const x = (line - 1.5) * pitch,
      y = faceY + (1.5 - line) * pitch;
    a.box(0, y, 0.091, 1.708, 0.043, 0.013, dark);
    a.box(x, faceY, 0.089, 0.043, 1.701, 0.013, dark);
    for (const s of [-1, 1]) {
      a.box(s * 0.871, y, 0.125, 0.053, 0.092, 0.037, brass);
      a.box(x, faceY + s * 0.85, 0.12, 0.073, 0.035, 0.039, brass);
    }
    a.box(x, faceY + 0.854, 0.146, 0.011, 0.025, 0.009, ivory);
  }
  for (let i = 0; i < 4; i++) {
    const y = 0.77 + i * 0.042;
    a.box(0.866, y, 0.259, 0.145, 0.021, 0.014, i % 2 ? slate : 'plateGlass');
    a.box(-0.866, y, 0.259, 0.144, 0.021, 0.014, i % 2 ? 'plateGlass' : iron);
  }
  for (const x of [-0.612, 0.612]) {
    a.box(x, 0.721, 0.17, 0.05, 0.025, 0.278, nickel);
    a.box(x, 0.735, 0.254, 0.073, 0.022, 0.066, brass);
  }
}

function drawLinks(a: Builder, axisName: 'row' | 'col', line: number) {
  const horizontal = axisName === 'row',
    across = horizontal ? faceY + (1.5 - line) * pitch : (line - 1.5) * pitch;
  if (horizontal) a.rod([-0.869, across, 0.109], [0.869, across, 0.109], 0.012, brass, 0.012, 7);
  else a.rod([across, faceY - 0.869, 0.099], [across, faceY + 0.869, 0.099], 0.01, nickel, 0.01, 7);
  if (horizontal) a.box(-0.817, across, 0.131, 0.068, 0.044, 0.023, highlight);
  else a.box(across, faceY - 0.8, 0.127, 0.036, 0.063, 0.022, nickel);
}

function bed(a: Builder, x: number, y: number) {
  a.cyl(x, y, faceZ - 0.035, 0.151, 0.156, 0.041, iron, 20, Math.PI / 2);
  a.cyl(x, y, faceZ - 0.009, 0.143, 0.143, 0.016, brass, 24, Math.PI / 2);
  a.cyl(x, y, faceZ + 0.005, 0.129, 0.129, 0.015, slate, 24, Math.PI / 2);
  for (const sign of [-1, 1]) {
    const at = y + sign * 0.167;
    a.box(x, at, faceZ + 0.008, 0.035, 0.059, 0.018, dark);
    a.box(x, at, faceZ + 0.022, 0.018, 0.056, 0.007, ivory);
  }
}

function grip(a: Builder, x: number, y: number) {
  a.cyl(x, y, faceZ + 0.024, 0.102, 0.107, 0.035, iron, 20, Math.PI / 2);
  a.cyl(x, y, faceZ + 0.046, 0.087, 0.09, 0.016, brass, 16, Math.PI / 2);
  a.box(x, y, faceZ + 0.062, 0.084, 0.19, 0.035, dark);
  a.box(x, y, faceZ + 0.083, 0.082, 0.172, 0.033, brass);
  a.box(x, y, faceZ + 0.101, 0.031, 0.186, 0.009, highlight);
  for (const s of [-1, 1]) {
    a.cyl(x, y + s * 0.092, faceZ + 0.084, 0.04, 0.042, 0.028, brass, 12, Math.PI / 2);
    a.box(x, y + s * 0.093, faceZ + 0.104, 0.031, 0.032, 0.011, highlight);
  }
}

function safelight(a: Builder) {
  const x = 0.963,
    y = 2.528,
    z = 0.095;
  a.box(x + 0.06, y, z - 0.05, 0.159, 0.587, 0.141, iron);
  a.box(x + 0.082, y, z + 0.01, 0.149, 0.548, 0.09, brass);
  a.box(x + 0.082, y, z + 0.063, 0.103, 0.422, 0.038, felt);
  for (const sign of [-1, 1]) a.box(x + 0.082, y + sign * 0.225, z + 0.077, 0.152, 0.034, 0.064, iron);
  a.rod([x + 0.028, y + 0.17, z + 0.11], [x + 0.028, y - 0.17, z + 0.11], 0.007, brass, 0.007, 7);
  a.rod([x + 0.135, y + 0.17, z + 0.11], [x + 0.135, y - 0.17, z + 0.11], 0.007, brass, 0.007, 7);
}

function drawer(a: Builder) {
  a.box(0, 0.776, 0.004, 1.455, 0.047, 0.492, 'woodgrain');
  a.box(0, 0.795, -0.103, 1.37, 0.012, 0.254, felt);
  a.box(0, 0.868, 0.04, 1.357, 0.16, 0.027, felt);
  for (const x of [-0.713, 0.713]) a.box(x, 0.828, -0.003, 0.033, 0.115, 0.495, 'oak');
  a.box(0, 0.837, -0.212, 1.426, 0.124, 0.036, 'woodgrain');
  for (let card = 0; card < 3; card++) {
    const x = 0.286 + card * 0.045,
      y = 0.848 + card * 0.009,
      z = 0.114 - card * 0.032;
    a.box(x, y, z, 0.378, 0.171, 0.016, 'plateCeramic', -0.08, 0, -0.026 + card * 0.04);
    if (card === 0) panel(a, x, y + 0.002, z + 0.014, 0.347, 0.148, 'plateContactImage');
  }
  const printsX = [-0.383, -0.125];
  for (const x of printsX) a.rod([x, 0.85, 0.048], [x, 0.845, 0.152], 0.011, brass, 0.01, 7);
}

function frontLip(a: Builder) {
  a.box(0, 0.855, 0.282, 1.492, 0.26, 0.066, 'woodgrain');
  a.box(0, 0.856, 0.318, 1.409, 0.196, 0.021, brass);
  a.box(0, 0.856, 0.335, 1.357, 0.149, 0.017, slate);
  for (const x of [-0.618, 0.618]) a.cyl(x, 0.857, 0.353, 0.023, 0.023, 0.009, 'plateCeramic', 10, Math.PI / 2);
  for (const x of [-0.181, 0.181]) a.rod([x, 0.861, 0.342], [x, 0.848, 0.39], 0.024, brass, 0.023, 8);
  a.rod([-0.184, 0.846, 0.391], [0.184, 0.846, 0.391], 0.023, 'ebony', 0.023, 10);
}

export const plateLock: HouseObject = {
  id: 'platelock',
  room: 'studio',
  revision: 'linked-levers-1',
  latches: true,
  name: ['Ящик фотопластин', 'Plate drawer'],
  goal: [
    'Поставьте все ручки вертикально по белым рискам. Одна ручка поворачивает весь свой ряд и столбец.',
    'Set all the handles upright between the ivory marks. Each handle turns its whole row and column.'
  ],
  success: [
    'Тяги отпустили ящик. Ключ лежит рядом с фотопластинами.',
    'The linkages released the drawer. The key is tucked beside the glass plates.'
  ],
  working: ['Отходят запорные полосы.', 'The retaining bars slide clear.'],
  origin: [2.4, -3.593, 3.15],
  yaw: Math.PI,
  eye: [-0.08, 1.9, 2.12],
  look: [0.012, 1.674, 0.15],
  width: 2.29,
  height: 3.1,
  voice: 'wheel',
  controls,
  completionSeconds: 1.55,
  pickup: { point: deliveredKey, radius: 0.21 },
  practical: { point: [0.99, 2.5, 0.305], power: 0.24, color: [1, 0.57, 0.46] },
  instrument: {
    handles: controls.map((control, i) => ({
      id: control.id,
      label: control.label,
      kind: 'tap',
      point: () => slots[i].point
    })),
    apply: click,
    next: nextPress
  },
  validValues: (read) => slots.every((slot) => read(slot.id) === 0 || read(slot.id) === 1),
  isSolved: (read) => slots.every((slot) => read(slot.id) === 0),
  build(k) {
    const a = k.a;
    palette(a);
    k.part('support', () => {
      shell(a);
      safelight(a);
      for (const { x, y } of slots) bed(a, x, y);
    });
    for (let n = 0; n < 4; n++) {
      k.part('rackH' + n, () => drawLinks(a, 'row', n));
      k.part('rackV' + n, () => drawLinks(a, 'col', n));
    }
    for (const s of [-1, 1])
      k.part('keeper' + (s + 1), () => {
        a.box(s * 0.74, 0.961, 0.294, 0.181, 0.055, 0.053, iron);
        a.box(s * 0.717, 0.967, 0.326, 0.091, 0.026, 0.02, nickel);
      });
    for (const { id, x, y } of slots) k.part(id, () => grip(a, x, y));
    k.part('plateTray', () => drawer(a));
    k.part('trayFront', () => frontLip(a));
    k.part('reward-key', () => drawWardKey(a, keyRest, chapterKeyLength.studio, -0.065));
  },
  pose(p) {
    const pressed = p.act && byId.get(p.act.id),
      tap = p.act ? evenEase(p.act.t / 0.265) : 0;
    for (const cell of slots) {
      const angle = p.shown(cell.id) * Math.PI * 0.5;
      if (cell === pressed && tap > 0.001) {
        plunge
          .makeTranslation(cell.x, cell.y, -0.025 * tap)
          .multiply(rotation.makeRotationZ(angle))
          .multiply(backToSpindle.makeTranslation(-cell.x, -cell.y, 0));
        p.matrix(cell.id, plunge);
      } else p.turn(cell.id, cell.point, axis, angle);
    }
    for (let n = 0; n < 4; n++) {
      p.shift('rackH' + n, pressed?.row === n ? 0.034 * tap : 0, 0, 0);
      p.shift('rackV' + n, 0, pressed?.col === n ? 0.031 * tap : 0, 0);
    }
    const free = smooth(p.phase, 0.02, 0.26),
      travel = smooth(p.phase, 0.2, 0.92) * drawerTravel;
    for (const s of [-1, 1]) p.shift('keeper' + (s + 1), s * free * 0.1, 0, 0);
    p.shift('plateTray', 0, 0, travel);
    p.shift('reward-key', 0, 0, travel);
    p.shift('trayFront', 0, -smooth(p.phase, 0.39, 0.91) * 0.219, travel);
    p.visible('reward-key', !p.keyTaken && p.phase > 0.27);
  }
};
