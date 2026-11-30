import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import { glazing } from '../src/window-design';
import {
  ellipse,
  finish,
  patch,
  place,
  ribbon,
  roomPaint,
  solid,
  tau,
  type Brush,
  type Point2,
  type Point3
} from './era-craft';

const floor = -3.595;
const wood = 'nursery-maple',
  cream = 'nursery-cream',
  blue = 'nursery-ink',
  wine = 'nursery-claret',
  gold = 'nursery-gilt';
const halfPi = Math.PI / 2;

function swallow(c: Brush, x: number, y: number, span: number, direction: number) {
  c.save();
  c.translate(x, y);
  c.scale(span * direction, span);
  c.beginPath();
  c.moveTo(-1, 0.1);
  c.quadraticCurveTo(-0.73, -0.05, -0.51, -0.08);
  c.quadraticCurveTo(-0.28, -0.48, -0.03, -0.63);
  c.quadraticCurveTo(-0.08, -0.25, 0.05, -0.17);
  c.quadraticCurveTo(0.46, -0.43, 0.88, -0.38);
  c.quadraticCurveTo(0.48, -0.12, 0.23, 0.04);
  c.quadraticCurveTo(0.12, 0.2, -0.38, 0.12);
  c.lineTo(-0.78, 0.43);
  c.lineTo(-0.67, 0.14);
  c.closePath();
  c.fillStyle = '#b58c74';
  c.fill();
  c.strokeStyle = '#c5a483';
  c.lineWidth = 0.028;
  c.stroke();
  c.restore();
}

function rug(c: Brush, w: number, h: number) {
  const shade = '#374664',
    wine = '#783f4b',
    sand = '#c5a57b',
    honey = '#b38966',
    bluegrey = '#758398';
  const noise = random(9067);
  c.fillStyle = wine;
  c.fillRect(0, 0, w, h);
  for (const [pad, width, color] of [
    [4, 7, shade],
    [10, 3, sand],
    [16, 6, honey],
    [26, 14, shade],
    [34, 3, sand],
    [41, 4, honey]
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
  }
  const diamond = (x: number, y: number, rx: number, ry: number, color: string) =>
    patch(
      c,
      [
        [x, y - ry],
        [x + rx, y],
        [x, y + ry],
        [x - rx, y]
      ],
      color
    );
  for (let x = 29; x <= w - 22; x += 16) for (const y of [25, h - 25]) diamond(x, y, 5, 4, sand);
  for (let y = 46; y <= h - 33; y += 16) for (const x of [25, w - 25]) diamond(x, y, 4, 5, sand);
  for (let row = 0; row < 14; row++)
    for (let col = 0; col < 9; col++) {
      const x = 55 + col * 32 + (row % 2) * 12,
        y = 52 + row * 25;
      if (x < w - 45 && y < h - 44) {
        diamond(x, y, 4, 6, honey);
        diamond(x, y, 1.6, 2.8, bluegrey);
      }
    }
  const x = w * 0.5,
    y = h * 0.5;
  ellipse(c, x, y, w * 0.318, h * 0.329, sand);
  ellipse(c, x, y, w * 0.307, h * 0.32, shade);
  ellipse(c, x, y, w * 0.285, h * 0.301, bluegrey);
  ellipse(c, x, y, w * 0.274, h * 0.292, shade);
  c.save();
  c.translate(x, y);
  for (let k = 0; k < 14; k++) {
    const angle = (k * tau) / 14,
      px = Math.sin(angle) * w * 0.25,
      py = Math.cos(angle) * h * 0.268;
    diamond(px, py, 3.2, 5.2, sand);
  }
  c.strokeStyle = honey;
  c.lineWidth = 2.2;
  for (const n of [-1, 1]) {
    c.beginPath();
    c.moveTo(-55, n * 39);
    c.bezierCurveTo(-28, n * 45, 32, n * 35, 57, n * 42);
    c.stroke();
  }
  patch(
    c,
    [
      [-57, 22],
      [46, 20],
      [59, 12],
      [45, 30],
      [-41, 33]
    ],
    honey
  );
  patch(
    c,
    [
      [-40, 16],
      [-5, -40],
      [-7, 15]
    ],
    sand
  );
  patch(
    c,
    [
      [1, -41],
      [34, 13],
      [1, 15]
    ],
    '#cb9d81'
  );
  c.strokeStyle = sand;
  c.lineWidth = 2.8;
  c.beginPath();
  c.moveTo(-4, 20);
  c.lineTo(-4, -57);
  c.stroke();
  patch(
    c,
    [
      [-3, -56],
      [19, -51],
      [-3, -47]
    ],
    honey
  );
  c.restore();
  for (let i = 0; i < 7500; i++) {
    c.fillStyle = i % 3 ? 'rgba(231,201,149,.11)' : 'rgba(20,23,39,.27)';
    c.fillRect(noise() * w, noise() * h, 1.3, 1);
  }
}

export function nurserySurfaces(a: Builder) {
  for (const [key, color, metal] of [
    [wood, '#af7958', 0.15],
    [cream, '#d9bea0', 0.12],
    [blue, '#394c71', 0.27],
    [wine, '#883e4b', 0.18],
    [gold, '#bc9163', 0.56],
    ['nursery-mane', '#50384a', 0.18],
    ['nursery-canvas', '#d0ae91', 0.09]
  ] as const)
    finish(a, key, color, metal, 0.62);
  a.canvasMat(
    'nursery-paper',
    512,
    448,
    (c, w, h) => {
      const r = random(807);
      c.fillStyle = '#59617e';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 3) {
        c.fillStyle = i % 2 ? 'rgba(207,172,151,.075)' : 'rgba(31,33,56,.15)';
        c.fillRect(i, 0, 1, h);
      }
      for (let row = 0; row < 12; row++)
        for (let column = -1; column <= 8; column++) {
          const x = column * 64 + (row % 2) * 32,
            y = row * 40 - 15;
          c.strokeStyle = 'rgba(197,173,154,.31)';
          c.lineWidth = 0.9;
          c.beginPath();
          c.moveTo(x - 14, y + 8);
          c.bezierCurveTo(x - 1, y + 5, x + 7, y - 5, x + 15, y - 8);
          c.stroke();
          c.fillStyle = '#8d8190';
          for (const [dx, dy] of [
            [-7, 4],
            [-2, 1],
            [3, -2],
            [8, -5]
          ]) {
            c.beginPath();
            c.ellipse(x + dx, y + dy - 2, 3, 0.9, -0.8, 0, tau);
            c.fill();
          }
          if ((column + row) % 3 === 0) swallow(c, x - 0.6, y - 4.5, 6.7, row % 2 ? 1 : -1);
        }
      for (let i = 0; i < 4100; i++) {
        c.fillStyle = i % 2 ? 'rgba(246,204,155,.08)' : 'rgba(24,22,45,.15)';
        c.fillRect(r() * w, r() * h, 0.8 + r() * 1.4, 1);
      }
    },
    { roughness: 0.94 }
  );
  a.canvasMat(
    'nursery-quilt',
    176,
    144,
    (c, w, h) => {
      const r = random(321);
      const patches = ['#814854', '#c09a7f', '#6e7891', '#9d725e'];
      const size = 22;
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 7; j++) {
          const x = i * size,
            y = j * size;
          c.fillStyle = patches[(i + 2 * j) % 4];
          c.fillRect(x, y, size, size);
          patch(
            c,
            [
              [x, y + size],
              [x + size, y],
              [x + size, y + size]
            ],
            patches[(2 * i + j + 1) % 4]
          );
          c.strokeStyle = '#d3b697';
          c.lineWidth = 0.73;
          c.setLineDash([2.3, 2.7]);
          c.strokeRect(x + 1.8, y + 1.8, size - 3.6, size - 3.6);
        }
      c.setLineDash([]);
      for (let i = 0; i < 1300; i++) {
        c.fillStyle = i % 2 ? 'rgba(226,211,178,.12)' : 'rgba(62,33,45,.18)';
        c.fillRect(r() * w, r() * h, 0.9, 1.1);
      }
    },
    { roughness: 0.97 }
  );
  a.canvasMat(
    'nursery-dapple',
    192,
    144,
    (c, w, h) => {
      const r = random(743);
      c.fillStyle = '#c09980';
      c.fillRect(0, 0, w, h);
      for (let k = 0; k < 470; k++) {
        const px = r() * w,
          py = r() * h,
          rad = 1 + r() * 4.6;
        const f = c.createRadialGradient(px, py, 0, px, py, rad);
        f.addColorStop(0, k % 3 ? 'rgba(239,215,182,.70)' : 'rgba(106,74,70,.31)');
        f.addColorStop(1, 'rgba(182,146,122,0)');
        c.fillStyle = f;
        c.fillRect(px - rad, py - rad, rad * 2, rad * 2);
      }
    },
    { roughness: 0.71 }
  );
  a.canvasMat('nursery-rug', 336, 432, rug, { roughness: 1 });
  roomPaint(a, 'silk', 'nursery-paper');
}

function horseBarrel(a: Builder) {
  const slices = [
    [-0.59, 0.83, 0.035, 0.06],
    [-0.49, 0.845, 0.173, 0.19],
    [-0.32, 0.87, 0.227, 0.258],
    [-0.05, 0.87, 0.232, 0.249],
    [0.2, 0.898, 0.209, 0.214],
    [0.36, 0.965, 0.15, 0.17],
    [0.41, 0.99, 0.051, 0.069]
  ];
  const rings = 14,
    positions: number[] = [],
    uvs: number[] = [],
    indices: number[] = [];
  for (const [i, [x, y, depth, height]] of slices.entries()) {
    for (let j = 0; j <= rings; j++) {
      const theta = (j * tau) / rings,
        point = positions.length / 3;
      positions.push(x, y + height * Math.sin(theta), depth * Math.cos(theta));
      uvs.push(i / (slices.length - 1), j / rings);
      if (i < slices.length - 1 && j < rings)
        indices.push(point, point + rings + 1, point + 1, point + rings + 1, point + rings + 2, point + 1);
    }
  }
  for (const [end, side] of [
    [0, -1],
    [slices.length - 1, 1]
  ]) {
    const base = positions.length / 3;
    positions.push(slices[end][0], slices[end][1], 0);
    uvs.push(end / (slices.length - 1), 0.5);
    for (let j = 0; j < rings; j++) {
      const a0 = end * (rings + 1) + j;
      indices.push(base, side < 0 ? a0 : a0 + 1, side < 0 ? a0 + 1 : a0);
    }
  }
  const g = new a.T.BufferGeometry();
  g.setAttribute('position', new a.T.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new a.T.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  a.add(g, 'nursery-dapple', new a.T.Matrix4(), true);
}

function rockingHorse(a: Builder) {
  const runner: Point2[] = [
    [-0.95, 0.28],
    [-0.76, 0.135],
    [-0.44, 0.069],
    [-0.12, 0.048],
    [0.23, 0.053],
    [0.57, 0.11],
    [0.83, 0.219],
    [0.94, 0.315],
    [0.89, 0.334],
    [0.76, 0.257],
    [0.57, 0.2],
    [0.33, 0.158],
    [-0.08, 0.133],
    [-0.43, 0.155],
    [-0.71, 0.21],
    [-0.9, 0.326],
    [-0.965, 0.325]
  ];
  for (const side of [-1, 1]) {
    const z = side * 0.239;
    solid(a, runner, z - 0.033, 0.066, 'woodgrain');
    const splayedLegs = [
      [
        [-0.31, 0.8],
        [-0.2, 0.72],
        [-0.31, 0.52],
        [-0.44, 0.37],
        [-0.54, 0.14],
        [-0.65, 0.15],
        [-0.56, 0.42],
        [-0.43, 0.59]
      ],
      [
        [0.19, 0.85],
        [0.33, 0.83],
        [0.34, 0.61],
        [0.42, 0.39],
        [0.49, 0.2],
        [0.6, 0.17],
        [0.59, 0.28],
        [0.51, 0.45],
        [0.5, 0.65],
        [0.41, 0.81],
        [0.35, 0.89]
      ]
    ];
    for (const leg of splayedLegs) solid(a, leg as Point2[], side * 0.142 - 0.036, 0.072, wood);
    for (const x of [-0.592, 0.547]) {
      a.box(x, 0.174, z * 0.76, 0.178, 0.082, 0.3, 'nursery-mane', 0, 0, x > 0 ? 0.15 : -0.05);
      a.ball(x, 0.156, z + side * 0.03, 0.025, 0.024, 0.009, gold, 7);
    }
  }
  for (const x of [-0.56, 0.53]) a.rod([x, 0.173, -0.242], [x, 0.173, 0.242], 0.032, 'walnut', 0.032, 9);
  horseBarrel(a);
  const neck: Point2[] = [
    [0.22, 0.8],
    [0.34, 0.87],
    [0.44, 1.1],
    [0.51, 1.23],
    [0.64, 1.22],
    [0.76, 1.18],
    [0.82, 1.21],
    [0.825, 1.3],
    [0.71, 1.39],
    [0.58, 1.47],
    [0.55, 1.52],
    [0.44, 1.52],
    [0.32, 1.42],
    [0.2, 1.22],
    [0.115, 1.02]
  ];
  solid(a, neck, -0.079, 0.158, wood);
  solid(
    a,
    [
      [0.12, 1.026],
      [0.174, 1.24],
      [0.248, 1.36],
      [0.317, 1.468],
      [0.414, 1.548],
      [0.513, 1.56],
      [0.549, 1.504],
      [0.456, 1.489],
      [0.409, 1.432],
      [0.351, 1.421],
      [0.328, 1.344],
      [0.279, 1.332],
      [0.25, 1.236],
      [0.203, 1.231],
      [0.198, 1.118]
    ],
    -0.095,
    0.19,
    'nursery-mane'
  );
  const tail: Point2[] = [
    [-0.46, 0.98],
    [-0.59, 1.015],
    [-0.7, 0.963],
    [-0.75, 0.84],
    [-0.75, 0.67],
    [-0.82, 0.49],
    [-0.945, 0.39],
    [-0.795, 0.415],
    [-0.84, 0.35],
    [-0.668, 0.426],
    [-0.627, 0.578],
    [-0.614, 0.784],
    [-0.546, 0.87]
  ];
  solid(a, tail, -0.065, 0.13, 'nursery-mane');
  for (const side of [-1, 1]) {
    const z = side * 0.085;
    solid(
      a,
      [
        [0.427, 1.496],
        [0.425, 1.631],
        [0.475, 1.601],
        [0.513, 1.5]
      ],
      z - 0.022,
      0.044,
      wood
    );
    a.ball(0.558, 1.409, z, 0.031, 0.029, 0.011, 'ebony', 9);
    a.ball(0.566, 1.416, z + side * 0.009, 0.009, 0.01, 0.006, cream, 7);
    a.ball(0.78, 1.286, z + side * 0.004, 0.024, 0.015, 0.008, 'nursery-mane', 8);
    ribbon(
      a,
      [
        [0.43, 1.49, z * 1.13],
        [0.548, 1.375, z * 1.17],
        [0.65, 1.254, z * 1.13],
        [0.746, 1.235, z]
      ],
      0.014,
      wine,
      6
    );
    ribbon(
      a,
      [
        [0.644, 1.264, z * 1.28],
        [0.495, 1.18, side * 0.164],
        [0.267, 1.105, side * 0.22],
        [0.123, 1.085, side * 0.167]
      ],
      0.011,
      'walnut',
      6
    );
    a.torus(0.647, 1.264, z * 1.25, 0.028, 0.007, gold);
    a.rod([-0.13, 1.035, side * 0.179], [-0.12, 0.84, side * 0.228], 0.014, 'walnut', 0.014, 7);
    a.torus(-0.117, 0.832, side * 0.228, 0.049, 0.009, gold);
  }
  a.rod([0.413, 1.235, -0.23], [0.413, 1.235, 0.23], 0.022, 'ebony', 0.022, 8);
  a.ball(-0.078, 1.021, 0, 0.266, 0.108, 0.234, wine, 12);
  a.ball(-0.115, 1.091, 0, 0.206, 0.087, 0.174, 'walnut', 12);
}

function windowSeat(a: Builder) {
  const z = 0.26,
    x = 3.06;
  for (const zz of [z - 2.3, z - 0.77, z + 0.75, z + 2.27])
    for (const xx of [x - 0.39, x + 0.3]) {
      a.lathe(
        xx,
        floor + 0.01,
        zz,
        [
          [0.082, 0],
          [0.089, 0.045],
          [0.062, 0.089],
          [0.045, 0.19],
          [0.074, 0.348],
          [0.072, 0.385]
        ],
        'walnut',
        9
      );
    }
  a.box(x, floor + 0.426, z, 0.82, 0.118, 4.78, 'woodgrain');
  a.box(x - 0.409, floor + 0.421, z, 0.034, 0.044, 4.76, gold);
  for (const [zz, cover] of [
    [z - 1.6, blue],
    [z, wine],
    [z + 1.6, blue]
  ] as const) {
    a.box(x, floor + 0.57, zz, 0.78, 0.18, 1.554, cover);
    a.box(x - 0.385, floor + 0.573, zz, 0.024, 0.023, 1.54, cream);
    a.box(x - 0.062, floor + 0.653, zz, 0.625, 0.028, 1.495, cover);
  }
  for (const end of [-1, 1]) {
    const zs = z + end * 2.389;
    for (const xx of [x - 0.379, x + 0.3]) {
      a.lathe(
        xx,
        floor + 0.473,
        zs,
        [
          [0.065, 0],
          [0.055, 0.056],
          [0.033, 0.111],
          [0.039, 0.292],
          [0.057, 0.318],
          [0.039, 0.362]
        ],
        wood,
        11
      );
      a.ball(xx, floor + 0.872, zs, 0.062, 0.066, 0.062, gold, 10);
    }
    a.rod([x - 0.377, floor + 0.811, zs], [x + 0.3, floor + 0.811, zs], 0.044, 'woodgrain', 0.044, 9);
  }
}

function modelBoat(a: Builder) {
  const outline: Point2[] = [
    [-0.5, 0.135],
    [-0.37, 0.095],
    [-0.24, 0.036],
    [0.29, 0.04],
    [0.416, 0.13],
    [0.53, 0.242],
    [0.22, 0.198],
    [-0.32, 0.208],
    [-0.54, 0.236]
  ];
  solid(a, outline, -0.078, 0.156, blue);
  solid(
    a,
    [
      [-0.5, 0.207],
      [-0.19, 0.177],
      [0.19, 0.176],
      [0.498, 0.217],
      [0.53, 0.24],
      [0.18, 0.197],
      [-0.32, 0.209],
      [-0.54, 0.237]
    ],
    -0.085,
    0.17,
    cream
  );
  a.box(0, 0.042, 0, 0.56, 0.058, 0.274, 'walnut');
  a.box(0, 0.073, 0, 0.26, 0.03, 0.122, wood);
  a.rod([-0.035, 0.169, 0], [-0.065, 1.012, 0], 0.016, wood, 0.01, 8);
  a.rod([-0.4, 0.29, 0], [0.396, 0.264, 0], 0.013, wood, 0.012, 8);
  solid(
    a,
    [
      [-0.079, 0.333],
      [-0.085, 0.902],
      [-0.359, 0.31]
    ],
    -0.008,
    0.016,
    'nursery-canvas'
  );
  solid(
    a,
    [
      [-0.026, 0.37],
      [-0.047, 0.875],
      [0.371, 0.291]
    ],
    -0.008,
    0.016,
    cream
  );
  solid(
    a,
    [
      [-0.063, 0.99],
      [0.12, 0.94],
      [-0.064, 0.915]
    ],
    -0.008,
    0.016,
    wine
  );
  a.rod([-0.478, 0.219, 0], [-0.063, 0.987, 0], 0.006, 'walnut', 0.006, 5);
  a.rod([0.489, 0.221, 0], [-0.063, 0.987, 0], 0.006, 'walnut', 0.006, 5);
}

function crib(a: Builder) {
  const hx = 0.43,
    hz = 0.79;
  for (const x of [-hx, hx])
    for (const z of [-hz, hz]) {
      a.lathe(
        x,
        0,
        z,
        [
          [0.058, 0],
          [0.082, 0.043],
          [0.054, 0.124],
          [0.046, 0.19],
          [0.063, 0.38],
          [0.062, 0.451],
          [0.048, 0.51],
          [0.05, 0.91],
          [0.069, 0.956],
          [0.055, 1.0]
        ],
        wood,
        10
      );
      a.ball(x, 1.051, z, 0.075, 0.074, 0.075, cream, 9);
    }
  for (const x of [-hx, hx]) {
    a.box(x, 0.936, 0, 0.067, 0.08, 1.59, wood);
    a.box(x, 0.469, 0, 0.061, 0.107, 1.59, 'woodgrain');
    for (const z of [-0.605, -0.445, -0.284, -0.115, 0.053, 0.224, 0.389, 0.55, 0.692])
      a.lathe(
        x,
        0.515,
        z,
        [
          [0.019, 0],
          [0.018, 0.067],
          [0.031, 0.111],
          [0.02, 0.17],
          [0.026, 0.241],
          [0.016, 0.302],
          [0.019, 0.399]
        ],
        cream,
        7
      );
  }
  for (const z of [-hz, hz]) {
    const shoulder: Point2[] = [
      [-0.421, 0.458],
      [0.421, 0.458],
      [0.421, 0.923],
      [0.342, 0.948],
      [0.287, 0.99],
      [0.139, 1.011],
      [0, 1.111],
      [-0.139, 1.011],
      [-0.287, 0.99],
      [-0.342, 0.95],
      [-0.421, 0.923]
    ];
    solid(a, shoulder, z - 0.029, 0.058, wood);
    a.box(0, 0.697, z + Math.sign(z) * 0.032, 0.636, 0.28, 0.017, blue);
    a.torus(0, 0.7, z + Math.sign(z) * 0.047, 0.092, 0.014, gold);
  }
  a.box(0, 0.464, 0, 0.825, 0.09, 1.531, 'walnut');
  a.box(0, 0.555, 0, 0.801, 0.128, 1.513, cream);
  a.box(0.012, 0.638, 0.142, 0.8, 0.045, 1.074, 'nursery-quilt');
  a.ball(0, 0.656, -0.525, 0.31, 0.101, 0.196, 'nursery-canvas', 12);
}

function lanternFixtures(a: Builder) {
  for (const { x, y, z } of a.lights.slice(0, 2)) {
    a.ball(x, y - 0.3, z - 0.308, 0.128, 0.19, 0.062, gold, 10);
    ribbon(
      a,
      [
        [x, y - 0.3, z - 0.295],
        [x, y - 0.354, z - 0.175],
        [x, y - 0.327, z - 0.039],
        [x, y - 0.196, z]
      ],
      0.027,
      'brass',
      8
    );
    a.lathe(
      x,
      y - 0.208,
      z,
      [
        [0.044, 0],
        [0.092, 0.018],
        [0.107, 0.043],
        [0.081, 0.077],
        [0.061, 0.104]
      ],
      gold,
      12
    );
    a.lathe(
      x,
      y - 0.107,
      z,
      [
        [0.05, 0],
        [0.106, 0.021],
        [0.147, 0.099],
        [0.133, 0.173],
        [0.088, 0.218],
        [0.043, 0.23]
      ],
      'lampglass',
      14
    );
  }
  const x = 0.49,
    y = 1.94,
    z = 0.51;
  a.lathe(
    x,
    3.474,
    z,
    [
      [0.062, 0],
      [0.078, 0.036],
      [0.156, 0.073],
      [0.189, 0.089]
    ],
    gold,
    16
  );
  a.rod([x, 3.5, z], [x, 2.38, z], 0.014, 'brass', 0.017, 8);
  a.lathe(
    x,
    y - 0.27,
    z,
    [
      [0.059, 0],
      [0.09, 0.033],
      [0.196, 0.113],
      [0.3, 0.241],
      [0.331, 0.379],
      [0.292, 0.5],
      [0.208, 0.592],
      [0.068, 0.638],
      [0.018, 0.64]
    ],
    'lampglass',
    18
  );
  for (let j = 0; j < 8; j++) {
    const co = Math.cos((j * tau) / 8),
      si = Math.sin((j * tau) / 8);
    const balloon: Point3[] = [
      [0.06, -0.269],
      [0.202, -0.155],
      [0.304, -0.024],
      [0.334, 0.108],
      [0.296, 0.229],
      [0.211, 0.323],
      [0.068, 0.37]
    ].map(([r, dy]) => [x + r * co, y + dy, z + r * si]);
    ribbon(a, balloon, 0.009, gold, 5);
    a.rod(
      [x + 0.067 * co, y - 0.263, z + 0.067 * si],
      [x + 0.066 * co, y - 0.393, z + 0.066 * si],
      0.006,
      'brass',
      0.006,
      5
    );
  }
  a.lathe(
    x,
    y - 0.485,
    z,
    [
      [0.059, 0],
      [0.068, 0.016],
      [0.078, 0.084],
      [0.083, 0.093]
    ],
    wood,
    8
  );
}

function lightsInTransom(a: Builder) {
  const { center, halfW, halfH, columns } = glazing('nursery')[0].opening;
  const bay = (halfW * 2) / columns,
    face = center.x - 0.1,
    top = center.y + halfH - 0.08;
  for (let j = 0; j < columns; j++) {
    const z = center.z - halfW + (j + 0.5) * bay;
    const left = z - bay * 0.45,
      right = z + bay * 0.45;
    const rise = 0.29;
    const arch: Point3[] = Array.from({ length: 13 }, (_, i) => {
      const angle = Math.PI * (1 - i / 12);
      return [face, top - 0.365 + Math.sin(angle) * rise, z + Math.cos(angle) * (right - left) * 0.5];
    });
    ribbon(a, arch, 0.014, gold, 7);
    for (const s of [-1, 1])
      a.rod([face, top - 0.365, z], [face, top - 0.365 + rise * 0.79, z + s * bay * 0.24], 0.008, gold, 0.008, 5);
  }
}

export function buildNursery(a: Builder) {
  place(a, [-2.17, floor, -2.1], -0.18, () => rockingHorse(a));
  place(a, [-2.55, floor, 2.63], -0.12, () => crib(a));
  windowSeat(a);
  lightsInTransom(a);
  lanternFixtures(a);
  place(a, [3.04, floor + 0.654, -1.46], -0.98, () => modelBoat(a));
  a.mesh(new a.T.PlaneGeometry(2.64, 3.64), 'nursery-rug', -0.14, floor + 0.014, -0.03, -halfPi);
}
