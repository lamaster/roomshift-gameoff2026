import * as T from 'three';
import type { Craft, HouseObject, XYZ } from '../../src/objects/types';
import { random } from '../../src/materials';

type Brush = CanvasRenderingContext2D;
const half = 0.334,
  plateDepth = 0.464,
  wingGap = 0.317,
  bedZ = 0.085;
const hinge: XYZ = [0, 0.198, -0.223];
const raised = -1.8,
  pi = Math.PI;

function wing(c: Brush) {
  c.beginPath();
  c.moveTo(6, -17);
  c.bezierCurveTo(24, -42, 64, -65, 110, -66);
  c.bezierCurveTo(116, -64, 100, -34, 92, -26);
  c.bezierCurveTo(100, -25, 65, 7, 53, 10);
  c.bezierCurveTo(81, 16, 80, 36, 66, 51);
  c.quadraticCurveTo(62, 45, 56, 51);
  c.quadraticCurveTo(48, 44, 43, 49);
  c.bezierCurveTo(21, 44, 14, 30, 5, 15);
  c.lineTo(3, 0);
  c.closePath();
}

function inkDrawing(c: Brush, plate: boolean) {
  const outline = plate ? '#25202b' : '#412b39',
    light = plate ? '#c18b59' : '#ecdabb';
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    wing(c);
    c.fillStyle = outline;
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = light;
    c.fillStyle = light;
    c.lineWidth = 2.5;
    for (const [x, y] of [
      [109, -65],
      [94, -46],
      [87, -30],
      [70, -16],
      [56, 0],
      [72, 31],
      [60, 47],
      [43, 45],
      [28, 39]
    ]) {
      c.beginPath();
      c.moveTo(6, -7);
      c.quadraticCurveTo(x * 0.52, y * 0.19, x, y);
      c.stroke();
    }
    c.lineWidth = 0.8;
    for (let j = 0; j < 28; j++) {
      const y = -65 + 4.5 * j;
      c.beginPath();
      c.moveTo(29, y + 23);
      c.bezierCurveTo(44, y + 10, 79, y - 5, 115, y - 7);
      c.stroke();
    }
    c.lineWidth = 5;
    c.strokeStyle = outline;
    c.beginPath();
    c.moveTo(38, -50);
    c.quadraticCurveTo(72, -27, 116, -54);
    c.stroke();
    c.fillStyle = outline;
    for (const [x, y, s] of [
      [68, -34, 13],
      [39, 21, 8.5]
    ]) {
      c.beginPath();
      c.ellipse(x, y, s, s * 0.85, -0.35, 0, 2 * pi);
      c.fill();
      c.fillStyle = light;
      c.beginPath();
      c.ellipse(x, y, s * 0.65, s * 0.54, -0.35, 0, 2 * pi);
      c.fill();
      c.fillStyle = outline;
      c.beginPath();
      c.ellipse(x + 1, y, s * 0.36, s * 0.32, -0.35, 0, 2 * pi);
      c.fill();
    }
    for (let j = 0; j < 7; j++) {
      const x = 55 + j * 7.3,
        y = -1 - j * 7.15;
      c.fillStyle = light;
      c.beginPath();
      c.ellipse(x, y, 2.4, 3.3, 0.75, 0, 2 * pi);
      c.fill();
    }
    c.restore();
    wing(c);
    c.strokeStyle = outline;
    c.lineWidth = 2.5;
    c.stroke();
    c.restore();
  }
  c.fillStyle = outline;
  c.beginPath();
  c.ellipse(0, 0, 5.3, 29, 0.01, 0, 2 * pi);
  c.fill();
  c.beginPath();
  c.ellipse(0, -23, 5.8, 6.4, 0.01, 0, 2 * pi);
  c.fill();
  for (const s of [-1, 1]) {
    c.strokeStyle = outline;
    c.lineWidth = 1.7;
    c.beginPath();
    c.moveTo(s * 2, -25);
    c.bezierCurveTo(s * 7, -39, s * 21, -42, s * 24, -47);
    c.stroke();
    c.fillStyle = outline;
    c.beginPath();
    c.ellipse(s * 23, -47, 4.3, 1.6, -s * 0.59, 0, pi * 2);
    c.fill();
  }
}

function illustration(c: Brush, w: number, h: number, variant: 'clean' | 'print' | 'left' | 'right') {
  const plate = variant === 'left' || variant === 'right',
    fullWidth = plate ? 2 * w : w;
  c.save();
  if (variant === 'right') c.translate(-w, 0);
  const grain = random(plate ? 381 : 279);
  const g = c.createLinearGradient(0, 0, fullWidth, h);
  if (plate) {
    g.addColorStop(0, '#d7a16b');
    g.addColorStop(0.54, '#ad7858');
    g.addColorStop(1, '#bf8a67');
  } else {
    g.addColorStop(0, '#e7d7b7');
    g.addColorStop(0.48, '#f0dfbf');
    g.addColorStop(1, '#d5be96');
  }
  c.fillStyle = g;
  c.fillRect(0, 0, fullWidth, h);
  for (let i = 0; i < 2200; i++) {
    const x = grain() * fullWidth,
      y = grain() * h;
    c.fillStyle = grain() < 0.5 ? 'rgba(63,43,38,.11)' : 'rgba(255,242,206,.21)';
    c.fillRect(x, y, 0.4 + grain() * (plate ? 5 : 2), 0.45 + grain());
  }
  if (variant !== 'clean') {
    c.save();
    c.translate(fullWidth / 2, h * (plate ? 0.52 : 0.5 - (bedZ - 0.077 + 0.02 * plateDepth) / 0.543));
    c.scale(fullWidth * 0.0042 * (plate ? 1 : (2 * half) / 0.74), h * 0.00748 * (plate ? -1 : plateDepth / 0.543));
    inkDrawing(c, plate);
    c.restore();
  }
  c.restore();
}

const openMatrix = new T.Matrix4()
  .makeTranslation(...hinge)
  .multiply(new T.Matrix4().makeRotationX(raised))
  .multiply(new T.Matrix4().makeTranslation(-hinge[0], -hinge[1], -hinge[2]));

function opened(k: Craft, name: string, assemble: () => void) {
  k.part(name, () => {
    const start = k.a.parts.length;
    assemble();
    for (let j = start; j < k.a.parts.length; j++) k.a.parts[j].m.premultiply(openMatrix);
  });
}

function castBase(k: Craft) {
  const a = k.a,
    oak = 'printBenchWood',
    iron = 'printBlack',
    edge = 'printIronEdge',
    steel = 'printSteel',
    brass = 'printBrass';
  k.part('support', () => {
    for (const x of [-0.57, 0.54]) {
      a.box(x, -0.164, 0.002, 0.091, 0.164, 0.84, 'printWalnut');
      a.rod([x, -0.595, -0.44], [x, -0.161, 0.326], 0.038, iron, 0.032, 7);
      a.box(x, -0.285, -0.46, 0.155, 0.58, 0.07, 'printIron');
      for (const y of [-0.525, -0.164]) a.cyl(x, y, -0.417, 0.028, 0.028, 0.018, brass, 7, pi / 2);
    }
    a.box(0, -0.064, -0.008, 1.7, 0.11, 0.907, oak);
    a.box(0, -0.013, -0.003, 1.702, 0.018, 0.912, 'printBeech');
  });
  k.part('base', () => {
    a.box(0.059, 0.015, -0.012, 1.431, 0.035, 0.652, 'printBlack');
    a.box(0.059, 0.047, -0.008, 1.397, 0.035, 0.615, 'printIron');
    for (const z of [-0.174, 0.343]) {
      a.box(0.071, 0.068, z, 1.326, 0.046, 0.049, edge);
      a.box(0.069, 0.094, z, 1.316, 0.01, 0.025, steel);
      for (const x of [-0.586, 0.722]) a.cyl(x, 0.094, z, 0.021, 0.022, 0.009, brass, 8);
    }
    a.box(-half * 0.5, 0.105, bedZ, half + 0.014, 0.087, plateDepth + 0.017, 'printWalnut');
    a.box(-half * 0.5, 0.154, bedZ, half, 0.017, plateDepth, 'printLead');
    k.face([-half * 0.5, 0.1633, bedZ], half, plateDepth, 'proof-left', [-pi / 2, 0, 0]);
    for (const x of [-0.526, 0.525]) {
      a.box(x, 0.091, -0.24, 0.094, 0.087, 0.127, iron);
      a.rod([x, 0.103, -0.284], [x, 0.197, -0.222], 0.043, 'printIronEdge', 0.036);
      a.cyl(x, hinge[1], hinge[2], 0.046, 0.046, 0.097, 'printIron', 14, 0, 0, pi / 2);
      a.cyl(x + Math.sign(x) * 0.053, hinge[1], hinge[2], 0.032, 0.034, 0.019, 'printGold', 12, 0, 0, pi / 2);
    }
    a.cyl(0, hinge[1], hinge[2], 0.018, 0.018, 1.154, steel, 12, 0, 0, pi / 2);
    for (let i = 0; i < 5; i++) a.torus(-0.497 + i * 0.018, hinge[1], hinge[2], 0.033, 0.0065, brass, 0, pi / 2);
    a.rod([-0.497, 0.197, -0.254], [-0.51, 0.105, -0.29], 0.007, brass, 0.007, 6);
    a.box(-0.366, 0.11, 0.346, 0.056, 0.079, 0.069, brass);
  });
}

function slidingDie(k: Craft) {
  const a = k.a,
    x0 = half * 0.5 + wingGap;
  k.part('wing', () => {
    a.box(x0, 0.102, bedZ, half + 0.014, 0.088, plateDepth + 0.019, 'printWalnut');
    a.box(x0, 0.154, bedZ, half, 0.017, plateDepth, 'printLead');
    k.face([x0, 0.1633, bedZ], half, plateDepth, 'proof-right', [-pi / 2, 0, 0]);
    for (const x of [x0 - 0.118, x0 + 0.118]) {
      a.box(x, 0.094, 0.342, 0.049, 0.051, 0.077, 'printBrass');
      a.rod([x, 0.1, 0.342], [x, 0.113, 0.408], 0.014, 'printGold', 0.014, 7);
    }
    a.rod([x0 - 0.118, 0.113, 0.408], [x0 + 0.118, 0.113, 0.408], 0.016, 'printSteel', 0.016, 9);
    a.rod([x0 - 0.094, 0.113, 0.408], [x0 + 0.094, 0.113, 0.408], 0.033, 'printOxblood', 0.033, 12);
    for (const x of [x0 - 0.089, x0 + 0.089])
      a.cyl(x, 0.113, 0.408, 0.034, 0.034, 0.013, 'printBrass', 10, 0, 0, pi / 2);
  });
}

function platen(k: Craft) {
  const a = k.a;
  opened(k, 'platen', () => {
    a.box(0, 0.229, 0.078, 0.868, 0.084, 0.665, 'printBeech');
    a.box(0, 0.179, 0.078, 0.822, 0.013, 0.619, 'printCalf');
    for (const x of [-0.394, 0.394]) {
      a.box(x, 0.232, -0.04, 0.055, 0.093, 0.356, 'printBlack');
      a.rod([x, 0.226, -0.194], [x, 0.198, -0.223], 0.027, 'printSteel');
      a.cyl(x, 0.198, -0.223, 0.032, 0.032, 0.082, 'printBrass', 12, 0, 0, pi / 2);
      a.box(x, 0.174, 0.083, 0.021, 0.014, 0.585, 'printBrass');
    }
    a.box(0, 0.174, -0.207, 0.808, 0.015, 0.018, 'printGold');
    for (const x of [-0.331, 0.331]) a.box(x, 0.171, -0.174, 0.066, 0.012, 0.044, 'printBlack');
    a.box(0, 0.168, 0.077, 0.74, 0.009, 0.543, 'printPaper');
    k.face([0, 0.1628, 0.077], 0.74, 0.543, 'proof-blank', [pi / 2, 0, 0]);
    a.rod([0.449, 0.224, -0.187], [0.473, 0.241, 0.32], 0.024, 'printIronEdge', 0.022, 9);
    a.rod([0.473, 0.241, 0.318], [0.484, 0.25, 0.466], 0.028, 'printWalnut', 0.041, 12);
    a.ball(0.484, 0.25, 0.472, 0.042, 0.042, 0.042, 'printOxblood', 12);
  });
  opened(k, 'impression', () => k.face([0, 0.1625, 0.077], 0.74, 0.543, 'proof-stamped', [pi / 2, 0, 0]));
}

function ease(x: number) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

export const writer: HouseObject = {
  id: 'writer',
  room: 'printshop',
  name: ['Печатная открытка', 'Butterfly Postcard'],
  goal: [
    'Сдвиньте правое крыло к левому, чтобы напечатать бабочку.',
    'Slide the right wing against the left to print the butterfly.'
  ],
  success: ['На открытке отпечаталась бабочка.', 'The butterfly is printed on the postcard.'],
  origin: [1.17, -3.442, -1.46],
  yaw: -Math.PI / 2 - 0.17,
  eye: [-0.23, 1.48, 1.22],
  look: [0.06, 0.34, 0.014],
  width: 1.72,
  height: 1.37,
  controls: [
    {
      id: 'wing',
      label: ['Правое крыло', 'Right wing'],
      point: [half * 0.5 + wingGap, 0.14, 0.363],
      axis: [1, 0, 0],
      step: wingGap / 2,
      min: 0,
      max: 2,
      start: 2,
      goal: 0,
      voice: 'metal'
    }
  ],
  voice: 'paper',
  latches: true,
  build(k) {
    for (const [suffix, variant] of [
      ['left', 'left'],
      ['right', 'right'],
      ['blank', 'clean'],
      ['stamped', 'print']
    ] as const) {
      const block = variant === 'left' || variant === 'right';
      k.a.canvasMat('proof-' + suffix, block ? 176 : 352, 246, (c, w, h) => illustration(c, w, h, variant), {
        roughness: block ? 0.46 : 0.92
      }).userData.spec = block ? 0.34 : 0.11;
    }
    castBase(k);
    slidingDie(k);
    platen(k);
  },
  pose(p) {
    const travel = ease(p.done / 0.43) * (1 - ease((p.done - 0.55) / 0.45));
    const angle = -raised * travel;
    p.turn('platen', hinge, [1, 0, 0], angle);
    p.turn('impression', hinge, [1, 0, 0], angle);
    p.visible('impression', p.done > 0.45);
  }
};
