import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import { circle, finish, place, ribbon, roomPaint, solid, tau, type Brush, type Point2 } from './era-craft';

const iron = 'shop-indigo-iron',
  gold = 'shop-bronze',
  bright = 'shop-rolled-brass',
  timber = 'shop-burred-mahogany',
  dark = 'shop-ebonised',
  cloth = 'shop-oxblood',
  nickel = 'shop-pewter',
  porcelain = 'shop-opal';
const floor = -3.59;

function silk(c: Brush, w: number, h: number) {
  const rng = random(38349);
  c.fillStyle = '#866367';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 10; i++) {
    const x = (w * (i + 0.5)) / 10;
    c.fillStyle = 'rgba(214,165,132,.18)';
    c.fillRect(x - 5, 0, 1.8, h);
    c.fillRect(x + 4, 0, 1.8, h);
    c.fillStyle = 'rgba(65,49,63,.16)';
    c.fillRect(x - 3.4, 0, 6, h);
    for (let j = -1; j < 10; j++) {
      const y = (h * (j + 0.5 * (i % 2))) / 8;
      c.strokeStyle = '#aa807a';
      c.beginPath();
      c.moveTo(x, y - 9);
      c.quadraticCurveTo(x + 1, y - 3, x + 5, y);
      c.quadraticCurveTo(x + 1, y + 3, x, y + 9);
      c.quadraticCurveTo(x - 1, y + 3, x - 5, y);
      c.quadraticCurveTo(x - 1, y - 3, x, y - 9);
      c.stroke();
      c.fillStyle = '#715867';
      c.fillRect(x - 0.9, y - 1, 1.8, 2);
    }
  }
  for (let i = 0; i < 1450; i++) {
    c.fillStyle = i % 4 ? 'rgba(42,34,50,.10)' : 'rgba(223,191,157,.16)';
    c.fillRect(rng() * w, rng() * h, 1 + rng() * 3, 1);
  }
}
function walnut(c: Brush, w: number, h: number) {
  const rng = random(88313),
    gradient = c.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, '#784c3c');
  gradient.addColorStop(0.42, '#86513f');
  gradient.addColorStop(1, '#51373d');
  c.fillStyle = gradient;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 170; i++) {
    const y = rng() * h,
      k = rng() * 12 + 1;
    c.beginPath();
    c.moveTo(-2, y);
    c.bezierCurveTo(w * 0.28, y - k * 0.3, w * 0.36, y + k, w * 0.6, y - 0.5 * k);
    c.bezierCurveTo(w * 0.74, y - 0.8 * k, w * 0.91, y + k * 0.2, w + 2, y + 0.2 * k);
    c.strokeStyle = i % 4 === 0 ? 'rgba(44,31,37,.30)' : 'rgba(200,132,87,.19)';
    c.lineWidth = 0.4 + rng() * 0.7;
    c.stroke();
  }
}
function clayTiles(c: Brush, w: number, h: number) {
  const rng = random(83115),
    size = w / 12,
    tones = ['#94827a', '#ac9482', '#a38a79', '#998076'];
  c.fillStyle = '#64545b';
  c.fillRect(0, 0, w, h);
  for (let row = 0; row < 12; row++)
    for (let col = 0; col < 12; col++) {
      const x = col * size + 1,
        y = (row * h) / 12 + 1,
        s = size - 2,
        b = s * 0.156;
      c.beginPath();
      c.moveTo(x + b, y);
      c.lineTo(x + s - b, y);
      c.lineTo(x + s, y + b);
      c.lineTo(x + s, y + s - b);
      c.lineTo(x + s - b, y + s);
      c.lineTo(x + b, y + s);
      c.lineTo(x, y + s - b);
      c.lineTo(x, y + b);
      c.closePath();
      c.fillStyle = tones[Math.floor(rng() * tones.length)];
      c.fill();
      c.lineWidth = 0.7;
      c.strokeStyle = '#c2a68b';
      c.stroke();
      c.save();
      c.translate(x - 1, y - 1);
      c.rotate(Math.PI / 4);
      c.fillStyle = '#5a4d59';
      c.fillRect(-b * 0.65, -b * 0.65, b * 1.3, b * 1.3);
      c.restore();
      for (let k = 0; k < 25; k++) {
        c.fillStyle = k % 4 ? 'rgba(57,42,48,.14)' : 'rgba(232,204,170,.28)';
        c.fillRect(x + 3 + rng() * (s - 6), y + 3 + rng() * (s - 6), 1 + rng() * 1.5, 0.8);
      }
    }
}
export function locksmithSurfaces(a: Builder) {
  finish(a, iron, '#555a6c', 0.42, 0.54, 0.045);
  finish(a, gold, '#ae804c', 0.54, 0.44, 0.075);
  finish(a, bright, '#dcab70', 0.58, 0.37, 0.09);
  finish(a, dark, '#49343d', 0.12, 0.59, 0.025);
  finish(a, cloth, '#783d50', 0.045, 0.9, 0.055);
  finish(a, nickel, '#b1adac', 0.54, 0.43, 0.08);
  finish(a, porcelain, '#ffdaab', 0.13, 0.39, 0.62);
  a.canvasMat('shop-striped-damask', 384, 384, silk, { roughness: 0.88 });
  a.canvasMat(timber, 256, 128, walnut, { roughness: 0.53 });
  a.canvasMat('shop-quarry-tiles', 384, 384, clayTiles, { roughness: 0.78 });
  roomPaint(a, 'silk', 'shop-striped-damask');
  roomPaint(a, 'panelwood', timber);
  roomPaint(a, 'parquet', 'shop-quarry-tiles');
}

function archedMoulding(a: Builder) {
  const left = -1.517,
    right = 1.517,
    wall = -3.489,
    spring = -0.46;
  for (const [outerX, outerY, thick, depth, material] of [
    [1.582, 1.44, 0.141, 0.068, timber],
    [1.558, 1.414, 0.031, 0.079, dark],
    [1.489, 1.348, 0.022, 0.083, gold]
  ] as const) {
    const outer: Point2[] = [],
      inner: Point2[] = [];
    for (let i = 0; i <= 30; i++) {
      const t = Math.PI - (i * Math.PI) / 30,
        cs = Math.cos(t),
        sn = Math.sin(t);
      outer.push([outerX * cs, spring + outerY * sn]);
      inner.push([(outerX - thick) * cs, spring + (outerY - thick) * sn]);
    }
    solid(a, [...outer, ...inner.reverse()], wall - 0.033, depth, material);
    for (const side of [-1, 1])
      a.box(side * (outerX - thick * 0.5), -1.96, wall - 0.033 + depth * 0.5, thick, 3.0, depth, material);
  }
  const plaque: Point2[] = [
    [-0.254, 0.202],
    [-0.14, 0.3],
    [-0.096, 0.43],
    [0, 0.485],
    [0.096, 0.43],
    [0.14, 0.3],
    [0.254, 0.202],
    [0.17, 0.102],
    [-0.17, 0.102]
  ];
  solid(a, plaque, -3.494, 0.053, dark);
  a.torus(0, 0.271, -3.423, 0.09, 0.014, bright);
  a.box(0, 0.271, -3.405, 0.056, 0.056, 0.017, nickel, 0, 0, 0.785);
  for (const x of [left, right]) {
    a.box(x, -1.542, wall, 0.166, 1.92, 0.105, timber);
    a.box(x, -1.494, wall + 0.061, 0.034, 1.787, 0.032, gold);
    for (const y of [-2.536, -0.55]) a.box(x, y, wall + 0.015, 0.215, 0.097, 0.152, timber);
  }
}
function lamp(a: Builder, x: number) {
  place(a, [x, -0.3, -3.0], 0, () => {
    a.ball(0, -0.3, -0.404, 0.142, 0.202, 0.037, gold, 11);
    a.ball(0, -0.3, -0.367, 0.094, 0.139, 0.024, dark, 10);
    ribbon(
      a,
      [
        [0, -0.322, -0.366],
        [0, -0.378, -0.228],
        [0, -0.366, -0.127],
        [0, -0.249, 0],
        [0, -0.161, 0]
      ],
      0.025,
      bright,
      8
    );
    a.lathe(
      0,
      -0.234,
      0,
      [
        [0.043, 0],
        [0.059, 0.026],
        [0.061, 0.06],
        [0.119, 0.084],
        [0.116, 0.113],
        [0.072, 0.14]
      ],
      gold,
      12
    );
    a.lathe(
      0,
      -0.103,
      0,
      [
        [0.052, 0],
        [0.102, 0.031],
        [0.133, 0.109],
        [0.138, 0.164],
        [0.093, 0.243],
        [0.071, 0.262]
      ],
      porcelain,
      12
    );
    a.torus(0, 0.162, 0, 0.072, 0.01, gold, Math.PI / 2);
  });
}
function pendant(a: Builder) {
  const x = 0.26,
    z = 0.38;
  a.lathe(
    x,
    3.38,
    z,
    [
      [0.058, 0],
      [0.064, 0.076],
      [0.141, 0.12],
      [0.172, 0.151],
      [0.173, 0.181]
    ],
    gold,
    14
  );
  a.rod([x, 3.392, z], [x, 2.931, z], 0.018, iron, 0.018, 8);
  a.lathe(
    x,
    2.859,
    z,
    [
      [0.109, 0],
      [0.111, 0.029],
      [0.08, 0.055],
      [0.061, 0.086]
    ],
    gold,
    14
  );
  a.lathe(
    x,
    2.495,
    z,
    [
      [0.037, 0],
      [0.075, 0.008],
      [0.19, 0.062],
      [0.242, 0.153],
      [0.243, 0.221],
      [0.198, 0.281],
      [0.117, 0.347],
      [0.09, 0.365]
    ],
    porcelain,
    16
  );
  a.lathe(
    x,
    2.475,
    z,
    [
      [0.019, 0],
      [0.075, 0.013],
      [0.079, 0.035],
      [0.047, 0.057]
    ],
    gold,
    12
  );
  a.torus(x, 2.651, z, 0.244, 0.012, bright, Math.PI / 2);
}
function bench(a: Builder) {
  for (const x of [-0.672, 0.672])
    for (const z of [-0.276, 0.276]) {
      a.lathe(
        x,
        0.016,
        z,
        [
          [0.087, 0],
          [0.088, 0.034],
          [0.066, 0.092],
          [0.053, 0.147],
          [0.068, 0.359],
          [0.079, 0.408],
          [0.078, 0.722],
          [0.094, 0.754],
          [0.098, 0.942]
        ],
        timber,
        9
      );
      a.cyl(x, 0.054, z, 0.09, 0.09, 0.034, gold, 9);
    }
  for (const z of [-0.271, 0.271]) a.box(0, 0.358, z, 1.386, 0.094, 0.086, timber);
  for (const x of [-0.672, 0.672]) a.box(x, 0.392, 0, 0.091, 0.101, 0.599, timber);
  a.box(0, 0.859, 0, 1.552, 0.303, 0.676, dark);
  a.box(0, 1.032, 0, 1.731, 0.104, 0.846, timber);
  a.box(0, 1.086, 0, 1.748, 0.025, 0.857, 'oak');
  for (const x of [-0.376, 0.376]) {
    a.box(x, 0.858, 0.346, 0.714, 0.227, 0.045, timber);
    a.box(x, 0.859, 0.371, 0.599, 0.153, 0.025, timber);
    a.cyl(x, 0.852, 0.395, 0.035, 0.038, 0.037, gold, 10, Math.PI / 2);
    a.rod([x - 0.077, 0.838, 0.416], [x + 0.077, 0.838, 0.416], 0.019, bright, 0.019, 8);
  }
}
function flyPress(a: Builder) {
  a.box(0, 0.035, 0, 0.668, 0.067, 0.428, iron);
  solid(
    a,
    [
      [-0.232, 0.056],
      [-0.204, 0.478],
      [-0.103, 0.665],
      [0.086, 0.708],
      [0.222, 0.607],
      [0.189, 0.524],
      [0.057, 0.575],
      [-0.043, 0.541],
      [-0.094, 0.424],
      [-0.106, 0.057]
    ],
    -0.088,
    0.173,
    iron
  );
  a.box(0.062, 0.11, 0, 0.273, 0.065, 0.205, gold);
  a.rod([0.114, 0.257, 0], [0.114, 0.712, 0], 0.034, nickel, 0.034, 10);
  a.box(0.114, 0.226, 0, 0.148, 0.091, 0.152, iron);
  a.lathe(
    0.114,
    0.633,
    0,
    [
      [0.053, 0],
      [0.076, 0.026],
      [0.074, 0.053],
      [0.049, 0.075]
    ],
    gold,
    12
  );
  a.torus(0.114, 0.746, 0, 0.208, 0.023, iron, Math.PI / 2);
  for (let i = 0; i < 3; i++) {
    const t = (i * tau) / 3 + 0.23;
    a.rod([0.114, 0.746, 0], [0.114 + Math.cos(t) * 0.207, 0.746, Math.sin(t) * 0.207], 0.016, gold, 0.02, 7);
  }
  a.ball(0.277, 0.802, 0.12, 0.037, 0.06, 0.037, dark, 9);
}
function cartouche(a: Builder, x: number, y: number, z: number, size: number, form: number) {
  const contour: Point2[] = [];
  for (let k = 0; k < 40; k++) {
    const angle = (k * tau) / 40,
      flower = 1 + 0.13 * Math.cos((4 + form * 2) * angle) + 0.044 * Math.cos(2 * angle);
    contour.push([
      x + Math.cos(angle) * size * 0.76 * flower,
      y + Math.sin(angle) * size * (1.13 + 0.07 * form) * flower
    ]);
  }
  const hole = circle(x, y, size * 0.3, 12);
  solid(a, contour, z, 0.038, form === 1 ? nickel : gold, [hole]);
  for (const side of [-1, 1]) {
    a.box(x, y + side * size * 0.71, z + 0.044, size * 0.128, size * 0.128, 0.016, bright, 0, 0, Math.PI / 4);
  }
}
function displayStand(a: Builder) {
  a.box(0, 0.101, -0.039, 1.472, 0.108, 0.581, dark);
  a.box(0, 0.661, -0.073, 1.371, 1.023, 0.467, timber);
  a.box(0, 1.206, -0.056, 1.5, 0.088, 0.568, dark);
  a.box(0, 1.26, -0.058, 1.445, 0.031, 0.537, gold);
  for (const x of [-0.347, 0.347]) {
    a.box(x, 0.668, 0.166, 0.602, 0.773, 0.028, dark);
    a.box(x, 0.668, 0.187, 0.541, 0.714, 0.02, timber);
    a.ball(x + (x < 0 ? 0.188 : -0.188), 0.833, 0.224, 0.033, 0.033, 0.022, gold, 8);
  }
  const z = -0.244;
  a.box(0, 1.984, z, 1.339, 1.475, 0.077, timber);
  a.box(0, 1.987, z + 0.048, 1.231, 1.358, 0.035, gold);
  a.box(0, 1.983, z + 0.069, 1.174, 1.319, 0.025, cloth);
  for (const x of [-0.638, 0.638]) a.box(x, 2.003, z + 0.059, 0.082, 1.47, 0.086, dark);
  for (const y of [1.334, 2.651]) a.box(0, y, z + 0.059, 1.389, 0.074, 0.102, dark);
  for (const [x, y, size, f] of [
    [-0.282, 2.315, 0.203, 0],
    [0.285, 2.296, 0.207, 1],
    [0, 1.729, 0.245, 2]
  ] as const) {
    cartouche(a, x, y, z + 0.1, size, f);
  }
  a.box(0, 2.726, z + 0.021, 1.461, 0.089, 0.171, timber);
}
function counter(a: Builder) {
  for (const x of [-0.727, 0.727])
    for (const z of [-0.261, 0.261]) {
      a.lathe(
        x,
        0.015,
        z,
        [
          [0.086, 0],
          [0.099, 0.041],
          [0.083, 0.098],
          [0.06, 0.136],
          [0.056, 0.526],
          [0.08, 0.569],
          [0.088, 0.71]
        ],
        timber,
        9
      );
      a.cyl(x, 0.048, z, 0.095, 0.095, 0.034, gold, 10);
    }
  a.box(0, 0.725, 0, 1.615, 0.252, 0.667, timber);
  a.box(0, 0.876, 0, 1.716, 0.075, 0.758, dark);
  a.box(0, 0.927, 0, 1.666, 0.034, 0.719, gold);
  a.box(0, 0.953, 0, 1.641, 0.031, 0.699, cloth);
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.44;
    a.cyl(x, 0.999, 0, 0.142, 0.159, 0.044, timber, 12);
    a.rod([x, 0.998, 0], [x, 1.171, -0.01], 0.021, gold, 0.021, 8);
    cartouche(a, x, 1.281, -0.025, 0.136, i);
  }
  a.box(0, 0.694, 0.344, 1.4, 0.125, 0.024, dark);
  a.box(0, 0.694, 0.36, 1.342, 0.069, 0.012, timber);
}
export function buildLocksmith(a: Builder) {
  archedMoulding(a);
  for (const x of [-2.36, 2.35]) lamp(a, x);
  pendant(a);
  place(a, [-2.451, floor, -2.977], 0.115, () => {
    bench(a);
    place(a, [-0.123, 1.1, -0.047], -0.18, () => flyPress(a));
    for (const [x, z, angle] of [
      [0.533, 0.127, 0.16],
      [0.536, -0.005, -0.28]
    ]) {
      place(a, [x, 1.113, z], angle, () => {
        a.rod([-0.1, 0, 0], [0.151, 0, 0], 0.015, nickel, 0.02, 6);
        a.rod([-0.147, 0, 0], [-0.079, 0, 0], 0.033, timber, 0.03, 8);
      });
    }
  });
  place(a, [2.376, floor, -3.042], -0.133, () => displayStand(a));
  place(a, [2.586, floor, 2.515], -Math.PI * 0.8, () => counter(a));
  a.mesh(new a.T.PlaneGeometry(2.06, 2.74), 'rug', 0.042, floor + 0.012, -0.479, -Math.PI / 2);
}
