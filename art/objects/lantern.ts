import type { Builder } from '../../src/geometry';
import type { Craft, HouseObject, XYZ } from '../../src/objects/types';
import { random } from '../../src/materials';
import { barrel, panelShape, pin } from './optician';

const origin: XYZ = [2.37, -2.52, 2.36];
const screen = { x: 0.055, y: 0.672, z: -0.525, w: 1.32, h: 0.755 };
const paperW = 720,
  paperH = 412;
const sx = (u: number) => screen.x + (u / paperW - 0.5) * screen.w;
const sy = (v: number) => screen.y + (0.5 - v / paperH) * screen.h;
const pictureStart = 0.306;
type P = [number, number];

function seascape(c: CanvasRenderingContext2D, w: number, h: number) {
  c.save();
  c.scale(w / paperW, h / paperH);
  const rng = random(76823);
  const horizon = 239;
  const sky = c.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#9695a5');
  sky.addColorStop(0.47, '#e8b397');
  sky.addColorStop(0.78, '#edcda3');
  sky.addColorStop(1, '#c8b69d');
  c.fillStyle = sky;
  c.fillRect(0, 0, paperW, paperH);
  function polygon(points: P[], color: string) {
    c.fillStyle = color;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fill();
  }
  function line(points: P[], color: string, width = 1) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  }
  for (let i = 0; i < 31; i++) {
    const x = rng() * 760 - 30,
      y = 17 + rng() * 146,
      width = 34 + rng() * 111;
    c.save();
    c.translate(x, y);
    c.scale(1, 0.21);
    c.fillStyle = i % 2 ? 'rgba(242,215,178,.26)' : 'rgba(107,101,125,.13)';
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(width * 0.17, -15, width * 0.31, -20, width * 0.47, -14);
    c.bezierCurveTo(width * 0.66, -48, width * 0.76, -20, width, 0);
    c.bezierCurveTo(width * 0.71, 7, width * 0.29, 4, 0, 0);
    c.fill();
    c.restore();
  }
  c.fillStyle = '#f5dbac';
  c.beginPath();
  c.arc(566, 155, 26, 0, Math.PI * 2);
  c.fill();
  polygon(
    [
      [0, 215],
      [41, 210],
      [68, 211],
      [97, 207],
      [128, 200],
      [146, 201],
      [171, 196],
      [198, 201],
      [219, 193],
      [249, 197],
      [288, 213],
      [327, 219],
      [354, 220],
      [383, 235],
      [0, 246]
    ],
    '#96909a'
  );
  polygon(
    [
      [495, 236],
      [521, 226],
      [555, 223],
      [572, 211],
      [588, 208],
      [611, 199],
      [635, 185],
      [668, 183],
      [690, 177],
      [720, 180],
      [720, 251]
    ],
    '#8f8090'
  );
  polygon(
    [
      [0, 234],
      [25, 225],
      [57, 224],
      [84, 218],
      [98, 222],
      [117, 219],
      [134, 224],
      [172, 222],
      [214, 235],
      [275, 242],
      [0, 248]
    ],
    '#796b74'
  );
  c.fillStyle = '#7a6060';
  c.fillRect(644, 162, 5, 34);
  polygon(
    [
      [638, 166],
      [646, 157],
      [653, 166]
    ],
    '#76616c'
  );
  const sea = c.createLinearGradient(0, horizon, 0, paperH);
  sea.addColorStop(0, '#95949d');
  sea.addColorStop(0.24, '#8c8691');
  sea.addColorStop(1, '#554f64');
  c.fillStyle = sea;
  c.fillRect(0, horizon, paperW, paperH - horizon);
  for (let i = 0; i < 650; i++) {
    const x = rng() * paperW,
      y = horizon + Math.pow(rng(), 1.1) * 180,
      length = 4 + rng() * 26 * (0.28 + (y - horizon) / 150);
    line(
      [
        [x, y],
        [x + length * 0.48, y - 0.45 - rng()],
        [x + length, y - 0.2]
      ],
      i % 3 ? 'rgba(233,200,165,.40)' : 'rgba(76,63,89,.40)',
      0.5 + (y - horizon) * 0.006
    );
  }
  for (let i = 0; i < 45; i++) {
    const x = 551 + (rng() - 0.5) * 93,
      y = 241 + rng() * 119;
    line(
      [
        [x, y],
        [x + 7 + rng() * 21, y]
      ],
      'rgba(246,201,144,.33)',
      1.8
    );
  }
  line(
    [
      [239, 269],
      [252, 248],
      [268, 248],
      [285, 238],
      [300, 239],
      [315, 249],
      [410, 257],
      [442, 249],
      [456, 248],
      [459, 260]
    ],
    '#332d3a',
    5.4
  );
  polygon(
    [
      [226, 263],
      [249, 266],
      [284, 278],
      [400, 278],
      [454, 255],
      [519, 232],
      [507, 249],
      [479, 273],
      [429, 294],
      [385, 304],
      [291, 304],
      [240, 287]
    ],
    '#51414b'
  );
  polygon(
    [
      [238, 273],
      [293, 289],
      [382, 292],
      [442, 281],
      [483, 261],
      [465, 279],
      [424, 297],
      [381, 309],
      [292, 305],
      [250, 292]
    ],
    '#333543'
  );
  polygon(
    [
      [229, 267],
      [278, 279],
      [382, 284],
      [434, 275],
      [488, 253],
      [479, 261],
      [435, 282],
      [385, 290],
      [281, 286],
      [236, 274]
    ],
    '#c69b67'
  );
  for (let i = 0; i < 11; i++) {
    const x = 278 + 14 * i,
      y = 286 + (i < 6 ? i * 0.4 : (12 - i) * 0.13);
    c.fillStyle = '#332f39';
    c.fillRect(x, y, 6, 3);
  }
  line(
    [
      [465, 260],
      [518, 228],
      [551, 214]
    ],
    '#514344',
    2.7
  );
  for (const [mx, top, deck, reach] of [
    [330, 77, 274, 58],
    [416, 114, 273, 48]
  ]) {
    line(
      [
        [mx, deck],
        [mx - 4, top]
      ],
      '#473b42',
      4.4
    );
    line(
      [
        [mx - 6, top + 1],
        [mx - 1, deck]
      ],
      '#bc976d',
      1.25
    );
    line(
      [
        [mx - 4, top + 7],
        [mx - reach - 11, 269]
      ],
      '#705c60',
      1.4
    );
    line(
      [
        [mx - 3, top + 8],
        [mx + reach + 9, 274]
      ],
      '#7b6867',
      1.25
    );
  }
  line(
    [
      [235, 270],
      [325, 86],
      [415, 125],
      [514, 231]
    ],
    '#6f5b5f',
    1.35
  );
  line(
    [
      [413, 124],
      [546, 217]
    ],
    '#7f6968',
    1.3
  );
  for (const [x, y, x2, y2] of [
    [284, 136, 367, 132],
    [272, 183, 382, 177],
    [274, 236, 390, 229],
    [381, 169, 442, 164],
    [373, 213, 459, 207],
    [385, 247, 461, 240]
  ])
    line(
      [
        [x, y],
        [x2, y2]
      ],
      '#705549',
      2.8
    );
  for (let i = 0; i < 20; i++) {
    const x = 257 + rng() * 172,
      y = 305 + rng() * 13;
    line(
      [
        [x, y],
        [x + 6 + rng() * 19, y - 1]
      ],
      '#dbc6a4',
      1.2
    );
  }
  for (let i = 0; i < 2600; i++) {
    const x = rng() * paperW,
      y = rng() * paperH;
    c.fillStyle = i % 2 ? 'rgba(255,229,183,.13)' : 'rgba(78,59,67,.08)';
    c.fillRect(x, y, 0.75, 1.1);
  }
  const shade = c.createRadialGradient(360, 196, 90, 360, 196, 403);
  shade.addColorStop(0, 'rgba(129,96,75,0)');
  shade.addColorStop(0.84, 'rgba(93,66,65,.08)');
  shade.addColorStop(1, 'rgba(50,40,48,.34)');
  c.fillStyle = shade;
  c.fillRect(0, 0, paperW, paperH);
  c.restore();
}

function supports(a: Builder) {
  const floor = -1.075;
  a.box(0, -0.055, 0.01, 1.67, 0.098, 1.24, 'woodgrain');
  a.box(0, -0.11, 0.01, 1.64, 0.026, 1.204, 'atelier-trim');
  a.box(0, -0.177, 0.43, 1.44, 0.147, 0.091, 'atelier-camera');
  for (const x of [-0.72, 0.72]) {
    a.box(x, -0.176, 0.006, 0.09, 0.154, 1.04, 'atelier-camera');
    for (const z of [-0.47, 0.47]) {
      a.lathe(
        x,
        floor,
        z,
        [
          [0.035, 0],
          [0.053, 0.019],
          [0.046, 0.061],
          [0.03, 0.108],
          [0.037, 0.182],
          [0.032, 0.254],
          [0.047, 0.405],
          [0.053, 0.592],
          [0.07, 0.64],
          [0.052, 0.69],
          [0.076, 0.73],
          [0.065, 0.81],
          [0.058, 0.832],
          [0.071, 0.87],
          [0.074, 0.934]
        ],
        'woodgrain',
        10
      );
      a.cyl(x, -0.334, z, 0.071, 0.062, 0.037, 'atelier-trim', 10);
    }
    a.rod([x, -0.785, -0.46], [x, -0.785, 0.47], 0.025, 'atelier-camera');
  }
  a.box(0, -0.802, 0, 1.46, 0.047, 0.75, 'walnut');
  for (let i = 0; i < 3; i++) {
    const x = -0.36 + i * 0.32;
    a.box(x, -0.744, -0.11, 0.274, 0.055, 0.486, i === 1 ? 'atelier-wine' : 'woodgrain', 0, (i - 1) * 0.045);
    a.box(x, -0.71, -0.103, 0.204, 0.01, 0.411, 'atelier-paper', 0, (i - 1) * 0.045);
  }
}

function projectionScreen(k: Craft) {
  const a = k.a,
    z = screen.z;
  a.canvasMat('glass-seascape', 512, 293, seascape).userData.glow = 0.58;
  k.face([screen.x, screen.y, z], screen.w, screen.h, 'glass-seascape');
  const outerW = screen.w + 0.075,
    outerH = screen.h + 0.078;
  for (const sign of [-1, 1]) {
    const x = screen.x + sign * outerW * 0.5;
    a.box(x, screen.y, z - 0.019, 0.042, outerH, 0.058, 'atelier-camera');
    a.rod(
      [x, 0.025, z - 0.01],
      [x, screen.y + outerH * 0.5 + 0.006, z - 0.01],
      0.0255,
      'atelier-camera',
      0.027,
      10
    );
    a.box(screen.x, screen.y + sign * outerH * 0.5, z - 0.015, outerW + 0.048, 0.048, 0.06, 'woodgrain');
    a.box(
      screen.x,
      screen.y + sign * (screen.h * 0.5 + 0.008),
      z + 0.01,
      screen.w + 0.025,
      0.011,
      0.014,
      'atelier-trim'
    );
    a.box(x, 0.02, z + 0.03, 0.125, 0.04, 0.186, 'brass');
    a.rod([x, 0.03, z + 0.095], [x, screen.y - 0.2, z - 0.025], 0.012, 'brass', 0.011, 8);
    pin(a, x, screen.y + outerH * 0.5, z + 0.024, 0.013, 'atelier-nickel');
  }
  a.box(screen.x, screen.y, z - 0.036, screen.w + 0.019, screen.h + 0.025, 0.031, 'parchment');
}

function lanternBody(a: Builder) {
  const x = -0.285,
    z = 0.334,
    cy = 0.307;
  const corners = [
    [-0.169, -0.134],
    [-0.12, -0.185],
    [0.12, -0.185],
    [0.17, -0.135],
    [0.17, 0.132],
    [0.117, 0.185],
    [-0.117, 0.185],
    [-0.169, 0.133]
  ];
  const shape = new a.T.Shape(corners.map(([xx, zz]) => new a.T.Vector2(xx, zz)));
  const geometry = new a.T.ExtrudeGeometry(shape, {
    depth: 0.275,
    bevelEnabled: true,
    bevelSize: 0.013,
    bevelThickness: 0.014,
    bevelSegments: 1
  });
  const frame = new a.T.Matrix4().makeRotationX(-Math.PI / 2);
  frame.setPosition(x, 0.066, z);
  a.add(geometry, 'atelier-pleat', frame, true);
  for (const px of [-0.137, 0.137])
    for (const pz of [-0.142, 0.142]) {
      a.lathe(
        x + px,
        0,
        z + pz,
        [
          [0.022, 0],
          [0.025, 0.011],
          [0.017, 0.05],
          [0.032, 0.064]
        ],
        'atelier-trim',
        9
      );
      a.rod([x + px, 0.077, z + pz], [x + px, 0.343, z + pz], 0.007, 'atelier-copper', 0.007, 7);
    }
  a.box(x, 0.076, z, 0.363, 0.027, 0.405, 'atelier-camera');
  a.box(x, 0.35, z, 0.358, 0.035, 0.405, 'atelier-copper');
  a.box(x, 0.372, z, 0.313, 0.02, 0.368, 'atelier-pleat');
  a.lathe(
    x,
    0.379,
    z + 0.044,
    [
      [0.13, 0],
      [0.127, 0.015],
      [0.083, 0.056],
      [0.071, 0.061],
      [0.064, 0.072],
      [0.063, 0.126],
      [0.083, 0.138],
      [0.08, 0.15],
      [0.05, 0.159],
      [0.026, 0.17],
      [0.008, 0.172]
    ],
    'atelier-camera',
    20
  );
  for (let i = 0; i < 10; i++) {
    const ang = (i * Math.PI) / 5;
    a.rod(
      [x + 0.07 * Math.cos(ang), 0.447, z + 0.044 + 0.07 * Math.sin(ang)],
      [x + 0.066 * Math.cos(ang), 0.5, z + 0.044 + 0.066 * Math.sin(ang)],
      0.006,
      'brass',
      0.007,
      7
    );
  }
  a.box(x, 0.205, z + 0.199, 0.256, 0.212, 0.023, 'atelier-copper');
  a.box(x, 0.205, z + 0.213, 0.22, 0.176, 0.012, 'ebony');
  a.cyl(x, 0.206, z + 0.224, 0.066, 0.076, 0.018, 'brass', 20, Math.PI / 2);
  a.cyl(x, 0.206, z + 0.238, 0.056, 0.058, 0.012, 'lampglass', 18, Math.PI / 2);
  for (const s of [-1, 1])
    a.rod([x + s * 0.029, 0.162, z + 0.248], [x + s * 0.029, 0.249, z + 0.248], 0.004, 'atelier-copper', 0.004, 6);
  for (let i = 0; i < 4; i++) a.box(x + 0.178, 0.137 + i * 0.041, z, 0.012, 0.013, 0.138, 'brass');
  const axis: XYZ = [0.283, 0.33, -0.9],
    p: XYZ = [x + 0.008, cy, z - 0.176];
  barrel(
    a,
    p,
    axis,
    [
      [0, 0.119],
      [0.031, 0.127],
      [0.046, 0.128],
      [0.055, 0.095],
      [0.179, 0.086],
      [0.185, 0.097],
      [0.206, 0.097]
    ],
    'atelier-trim',
    26
  );
  barrel(
    a,
    p,
    axis,
    [
      [0.211, 0.087],
      [0.242, 0.091],
      [0.278, 0.089],
      [0.292, 0.116],
      [0.327, 0.123],
      [0.34, 0.107],
      [0.343, 0.083]
    ],
    'brass',
    26
  );
  a.rod(
    [p[0] + 0.061, p[1] + 0.114, p[2] - 0.175],
    [p[0] + 0.1, p[1] + 0.114, p[2] - 0.175],
    0.015,
    'atelier-camera',
    0.017,
    9
  );
  a.rod(
    [p[0] + 0.1, p[1] + 0.114, p[2] - 0.175],
    [p[0] + 0.108, p[1] + 0.114, p[2] - 0.175],
    0.031,
    'atelier-copper',
    0.029,
    12
  );
  for (const side of [-1, 1]) {
    a.box(-0.147, 0.334 + side * 0.084, 0.065, 0.551, 0.021, 0.043, 'atelier-copper');
    a.box(0.137, 0.333 + side * 0.083, 0.065, 0.022, 0.024, 0.043, 'atelier-camera');
  }
  a.rod([0.119, 0.247, 0.07], [0.119, 0.091, 0.076], 0.021, 'atelier-camera');
  a.box(0.119, 0.075, 0.072, 0.11, 0.138, 0.106, 'woodgrain');
  a.box(0.318, 0.231, 0.059, 0.644, 0.026, 0.054, 'atelier-trim');
  a.rod([0.026, 0.242, 0.084], [0.627, 0.242, 0.084], 0.009, 'brass', 0.009, 8);
  for (let i = 0; i < 4; i++) a.box(0.322 + i * 0.101, 0.241, 0.092, 0.012, 0.017, 0.005, 'atelier-nickel');
  a.rod([0.581, 0.209, 0.065], [0.581, 0.043, 0.079], 0.017, 'atelier-copper', 0.023, 10);
  a.box(0.581, 0.022, 0.08, 0.08, 0.036, 0.09, 'woodgrain');
}

function sailShapes(a: Builder) {
  for (const [name, color, glow] of [
    ['sail-silk', '#f6d298', 0.56],
    ['sail-shade', '#d99c72', 0.44],
    ['sail-seam', '#b07a62', 0.37],
    ['sail-pennant', '#963f48', 0.44]
  ] as const) {
    a.material(name, { color, roughness: 0.95 }).userData.glow = glow;
  }
  const patch = (coords: P[], material: string, depth = 0) =>
    panelShape(
      a,
      coords.map(([x, y]) => [sx(x) + pictureStart, sy(y)]),
      screen.z + 0.002 + depth,
      material
    );
  const patchSail = (x: number, y: number, w: number, h: number) => {
    patch(
      [
        [x, y],
        [x + w, y - 3],
        [x + w + 1, y + 3],
        [x + w + 3, y + h * 0.44],
        [x + w + 11, y + h * 0.79],
        [x + w * 0.67, y + h * 0.75],
        [x + w * 0.38, y + h * 0.82],
        [x - 5, y + h]
      ],
      'sail-seam'
    );
    patch(
      [
        [x + 2, y + 2],
        [x + w - 2, y - 1],
        [x + w - 1, y + h * 0.32],
        [x + w + 6, y + h * 0.73],
        [x + w * 0.62, y + h * 0.68],
        [x + w * 0.37, y + h * 0.76],
        [x - 1, y + h * 0.91]
      ],
      'sail-silk',
      0.0007
    );
    patch(
      [
        [x + 2, y + 2],
        [x + 9, y + 5],
        [x + 8, y + h * 0.3],
        [x + 2, y + h * 0.67],
        [x + w * 0.36, y + h * 0.59],
        [x + w * 0.65, y + h * 0.57],
        [x + w + 5, y + h * 0.69],
        [x + w * 0.64, y + h * 0.69],
        [x + w * 0.36, y + h * 0.78],
        [x - 1, y + h * 0.9]
      ],
      'sail-shade',
      0.0014
    );
    for (let i = 1; i <= 3; i++) {
      const xx = x + (w * i) / 4;
      patch(
        [
          [xx, y + 2],
          [xx + 1.4, y + 1],
          [xx + 3, y + h * 0.31],
          [xx + 1.1, y + h * 0.61],
          [xx + 0.3, y + h * 0.63],
          [xx + 1.5, y + h * 0.31]
        ],
        'sail-shade',
        0.0021
      );
    }
  };
  patchSail(294, 93, 57, 38);
  patchSail(285, 136, 76, 43);
  patchSail(275, 183, 98, 48);
  patchSail(390, 133, 43, 30);
  patchSail(379, 168, 63, 40);
  patchSail(374, 213, 78, 31);
  patch(
    [
      [327, 78],
      [327, 65],
      [351, 64],
      [344, 69],
      [353, 72],
      [338, 72]
    ],
    'sail-pennant',
    0.0015
  );
  patch(
    [
      [419, 130],
      [513, 222],
      [442, 210],
      [429, 179]
    ],
    'sail-shade',
    0.0008
  );
  patch(
    [
      [422, 136],
      [503, 216],
      [445, 207],
      [431, 178]
    ],
    'sail-silk',
    0.0016
  );
}

export const lantern: HouseObject = {
  id: 'lantern',
  room: 'studio',
  name: ['Волшебный фонарь', 'Magic lantern'],
  goal: ['Сдвиньте стекло, чтобы паруса легли на мачты.', 'Slide the glass until the sails meet the masts.'],
  success: ['Паруса на месте.', 'The sails are on the masts.'],
  origin,
  yaw: -2.49,
  look: [-0.015, 0.485, -0.14],
  eye: [0.6, 1.04, 1.75],
  width: 1.85,
  height: 1.34,
  controls: [
    {
      id: 'slide',
      label: ['Расписное стекло', 'Painted glass slide'],
      point: [0.279, 0.336, 0.094],
      min: 0,
      max: 3,
      start: 0,
      goal: 2,
      axis: [1, 0, 0],
      step: 0.101,
      voice: 'glass'
    }
  ],
  voice: 'glass',
  build(k) {
    const a = k.a;
    k.part('support', () => supports(a));
    k.part('base', () => {
      projectionScreen(k);
      lanternBody(a);
    });
    k.part('slide', () => {
      a.box(0.018, 0.333, 0.066, 0.501, 0.154, 0.017, 'atelier-wine');
      a.box(0.033, 0.332, 0.078, 0.45, 0.117, 0.007, 'atelier-halo');
      a.box(0.033, 0.332, 0.083, 0.437, 0.103, 0.005, 'atelier-lens');
      for (const side of [-1, 1]) a.box(0.025, 0.332 + side * 0.069, 0.08, 0.51, 0.014, 0.016, 'brass');
      a.box(0.264, 0.332, 0.071, 0.047, 0.162, 0.035, 'atelier-trim');
      a.rod([0.268, 0.335, 0.07], [0.318, 0.335, 0.07], 0.035, 'atelier-copper', 0.031, 12);
      a.ball(0.324, 0.335, 0.07, 0.047, 0.062, 0.042, 'atelier-wine', 14);
      a.rod([0.311, 0.335, 0.07], [0.323, 0.335, 0.07], 0.048, 'brass', 0.049, 12);
      a.rod([0.318, 0.289, 0.072], [0.322, 0.253, 0.084], 0.01, 'atelier-copper', 0.004, 7);
      const mini = (coords: P[]) => panelShape(a, coords, 0.0885, 'atelier-paper');
      mini([
        [0.024, 0.369],
        [-0.016, 0.32],
        [0.026, 0.321]
      ]);
      mini([
        [0.031, 0.365],
        [0.068, 0.319],
        [0.031, 0.322]
      ]);
      a.box(0.028, 0.335, 0.09, 0.003, 0.078, 0.002, 'atelier-copper');
    });
    k.part('sails', () => sailShapes(a));
  },
  pose(p) {
    p.shift('sails', (-p.shown('slide') * pictureStart) / 2, 0, 0);
  }
};
