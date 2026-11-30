import type { Builder } from '../../src/geometry';
import { cloth } from '../tailored-surface';
import { ellipse, patch, ribbon, solid, stroke, tau, type Brush, type Point2, type Point3 } from '../era-craft';

const plum = 'salonGameLapels',
  red = 'salonGameSuit',
  gold = 'salonGameEdge',
  brass = 'salonGameBrass';
const bone = 'salonGameEnamel',
  linen = 'salonGameShirt',
  black = 'salonGameInk',
  ink = 'harlequinPaint',
  garnet = 'salonGameClaret';
const x0 = 0.071,
  z0 = -1.018;

function paintMask(c: Brush, w: number, h: number) {
  const patina = c.createLinearGradient(0, 0, w * 0.23, h);
  patina.addColorStop(0, '#d4c4af');
  patina.addColorStop(0.43, '#f1e0c6');
  patina.addColorStop(0.74, '#e4c4a9');
  patina.addColorStop(1, '#b98275');
  c.fillStyle = patina;
  c.fillRect(0, 0, w, h);
  c.save();
  c.scale(w / 256, h / 224);
  const wash = (x: number, y: number, r: number, colour: string) => {
    const haze = c.createRadialGradient(x, y, 1, x, y, r);
    haze.addColorStop(0, colour);
    haze.addColorStop(1, 'rgba(120,38,55,0)');
    c.fillStyle = haze;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  wash(100, 131, 19, 'rgba(154,52,63,.68)');
  wash(154, 130, 20, 'rgba(151,51,66,.55)');
  patch(
    c,
    [
      [101, 46],
      [122, 101],
      [111, 147],
      [98, 102]
    ],
    '#342638'
  );
  patch(
    c,
    [
      [101, 46],
      [122, 101],
      [111, 147],
      [113, 99]
    ],
    '#654553'
  );
  patch(
    c,
    [
      [139, 90],
      [152, 78],
      [162, 92],
      [150, 117]
    ],
    '#672b38'
  );
  stroke(
    c,
    [
      [140, 88],
      [151, 78],
      [161, 90]
    ],
    '#411d2d',
    3
  );
  patch(
    c,
    [
      [106, 161],
      [118, 167],
      [128, 165],
      [135, 167],
      [151, 158],
      [142, 175],
      [130, 181],
      [119, 177]
    ],
    '#782b37'
  );
  patch(
    c,
    [
      [111, 163],
      [123, 169],
      [136, 169],
      [148, 160],
      [137, 174],
      [126, 175]
    ],
    '#362535'
  );
  stroke(
    c,
    [
      [109, 43],
      [115, 53],
      [111, 60],
      [117, 66]
    ],
    'rgba(108,74,71,.58)',
    0.8
  );
  stroke(
    c,
    [
      [151, 139],
      [143, 149],
      [147, 155],
      [139, 163]
    ],
    'rgba(104,65,65,.65)',
    0.85
  );
  stroke(
    c,
    [
      [146, 151],
      [152, 153],
      [153, 157]
    ],
    'rgba(100,67,67,.52)',
    0.65
  );
  for (let i = 0; i < 15; i++)
    ellipse(c, 92 + Math.sin(i * 2.42) * 5, 136 + Math.cos(i * 1.64) * 4, 0.5, 0.42, '#a86864');
  c.restore();
}

export function jesterSurfaces(a: Builder) {
  const painted = a.canvasMat(ink, 384, 336, paintMask, { roughness: 0.36 });
  painted.userData.glow = 0.3;
  painted.userData.spec = 0.39;
  const brocade = a.canvasMat(
    'harlequinBrocade',
    160,
    192,
    (c, w, h) => {
      c.fillStyle = '#752f42';
      c.fillRect(0, 0, w, h);
      for (let j = -2; j < 13; j++)
        for (let i = -2; i < 10; i++) {
          const x = i * 24 + (j % 2) * 12,
            y = j * 15;
          if ((j & 1) === 0)
            patch(
              c,
              [
                [x, y - 15],
                [x + 12, y],
                [x, y + 15],
                [x - 12, y]
              ],
              '#372b4b'
            );
          stroke(
            c,
            [
              [x - 12, y],
              [x, y - 15],
              [x + 12, y]
            ],
            '#a17a5b',
            0.9
          );
          ellipse(c, x, y, 1.1, 1.6, '#c28b68');
        }
    },
    { roughness: 0.82 }
  );
  brocade.userData.glow = 0.18;
  const embroidery = a.canvasMat(
    'harlequinLace',
    192,
    96,
    (c, w, h) => {
      c.fillStyle = '#dfc2a3';
      c.fillRect(0, 0, w, h);
      for (let k = -1; k <= 21; k++) {
        const x = (k * w) / 21;
        stroke(
          c,
          [
            [x + 3, 94],
            [x + 2, 66],
            [x, 13]
          ],
          '#c8a58a',
          1.3
        );
        for (let j = 0; j < 3; j++) {
          const y = 7 + j * 5;
          stroke(
            c,
            [
              [x - 4, y + 1],
              [x, y - 3],
              [x + 4, y + 1]
            ],
            j % 2 ? '#bd9d85' : '#eee1c7',
            0.9
          );
        }
      }
    },
    { roughness: 0.91 }
  );
  embroidery.userData.glow = 0.24;
  const damson = a.canvasMat(
    'harlequinCap',
    192,
    160,
    (c, w, h) => {
      c.fillStyle = '#763543';
      c.fillRect(0, 0, w, h);
      for (let row = -1; row < 7; row++)
        for (let col = -1; col < 11; col++) {
          const x = col * 24 + (row & 1) * 12,
            y = row * 40;
          patch(
            c,
            [
              [x, y - 20],
              [x + 12, y],
              [x, y + 20],
              [x - 12, y]
            ],
            row % 2 ? '#673541' : '#95424b'
          );
          stroke(
            c,
            [
              [x - 12, y],
              [x, y - 20],
              [x + 12, y]
            ],
            '#b67e66',
            1.1
          );
        }
    },
    { roughness: 0.79 }
  );
  damson.userData.glow = 0.17;
}

function ruff(a: Builder, y: number, rx: number, rz: number) {
  const pleat = (u: number, v: number): Point3 => {
    const t = u * tau,
      fold = Math.cos(t * 21),
      length = 0.94 + 0.06 * fold;
    return [
      x0 + Math.sin(t) * ((0.116 * (1 - v) + rx * v) * length),
      y + v * (0.054 + fold * 0.05) - v * v * 0.038 + Math.cos(t) * 0.015,
      z0 + Math.cos(t) * ((0.113 * (1 - v) + rz * v) * length)
    ];
  };
  cloth(
    a,
    84,
    2,
    (u, v) => {
      const point = pleat((u + 0.008) % 1, v);
      return [x0 + (point[0] - x0) * 0.91, point[1] - 0.024, z0 + (point[2] - z0) * 0.91];
    },
    linen
  );
  cloth(a, 84, 3, pleat, 'harlequinLace');
  const edgePath = Array.from({ length: 85 }, (_, i) => pleat(i / 84, 1));
  ribbon(a, edgePath, 0.006, gold, 5);
}

export function buildJesterPlinth(a: Builder) {
  a.box(x0, 1.58, z0, 0.88, 0.135, 0.57, 'salonGameEbony');
  a.box(x0, 1.656, z0, 0.805, 0.035, 0.531, brass);
  a.cyl(x0, 1.749, z0, 0.256, 0.308, 0.18, plum, 20);
  a.lathe(
    x0,
    1.658,
    z0,
    [
      [0.314, 0],
      [0.314, 0.012],
      [0.298, 0.024],
      [0.294, 0.03]
    ],
    brass,
    20
  );
  a.lathe(
    x0,
    1.784,
    z0,
    [
      [0.28, 0],
      [0.28, 0.009],
      [0.271, 0.02]
    ],
    gold,
    20
  );
  a.cyl(x0, 1.755, z0 + 0.286, 0.055, 0.055, 0.013, brass, 16, Math.PI / 2);
  a.cyl(x0, 1.755, z0 + 0.296, 0.038, 0.038, 0.01, plum, 14, Math.PI / 2);
  for (const s of [-1, 1])
    a.rod([x0 + s * 0.009, 1.755, z0 + 0.302], [x0 + s * 0.026, 1.765, z0 + 0.302], 0.003, gold, 0.003, 5);
}
export function buildJesterTorso(a: Builder) {
  a.cyl(x0, 1.799, z0, 0.224, 0.232, 0.047, brass, 20);
  const rings = [
    [1.766, 0.258, 0.172],
    [1.873, 0.233, 0.17],
    [2.027, 0.248, 0.195],
    [2.204, 0.332, 0.224],
    [2.303, 0.364, 0.203],
    [2.39, 0.143, 0.118]
  ];
  for (const [sector, material] of [
    [0, red],
    [1, 'harlequinBrocade'],
    [2, plum],
    [3, 'harlequinBrocade']
  ] as const) {
    cloth(
      a,
      10,
      5,
      (u, v) => {
        const t = ((sector + u) * 0.25 - 0.125) * tau;
        const [y, rx, rz] = rings[Math.round(v * 5)];
        return [x0 + Math.sin(t) * rx, y, z0 + Math.cos(t) * rz];
      },
      material
    );
  }
  for (const s of [-1, 1]) {
    const point = (w: number, y: number): Point2 => [x0 + s * w, y];
    solid(
      a,
      [point(0.035, 2.35), point(0.185, 2.36), point(0.125, 2.23), point(0.14, 2.19), point(0.02, 2.09)],
      -0.845,
      0.037,
      s < 0 ? plum : garnet
    );
    ribbon(
      a,
      [
        [x0 + s * 0.17, 2.354, -0.814],
        [x0 + s * 0.122, 2.225, -0.799],
        [x0 + s * 0.138, 2.191, -0.79],
        [x0 + s * 0.024, 2.098, -0.796]
      ],
      0.008,
      gold,
      6
    );
    a.ball(x0 + s * 0.294, 2.288, z0, 0.13, 0.128, 0.173, s < 0 ? plum : red, 14);
    for (let n = 0; n < 3; n++) {
      const x = x0 + s * (0.298 + n * 0.027);
      a.rod(
        [x, 2.346 - 0.015 * n, z0 + 0.128],
        [x + s * 0.033, 2.272 - 0.017 * n, z0 + 0.141],
        0.012,
        brass,
        0.008,
        7
      );
    }
  }
  for (let i = 0; i < 3; i++) {
    const y = 2.055 - i * 0.08;
    a.box(x0, y, z0 + 0.198 - i * 0.015, 0.048, 0.048, 0.017, brass, 0, 0, Math.PI / 4);
    a.ball(x0, y, z0 + 0.212 - i * 0.015, 0.011, 0.014, 0.01, gold, 7);
  }
  a.cyl(x0, 2.42, z0, 0.097, 0.122, 0.149, brass, 16);
  ruff(a, 2.407, 0.352, 0.293);
}

const maskRings = [
  [2.445, 0.018, 0.071],
  [2.481, 0.084, 0.151],
  [2.526, 0.124, 0.174],
  [2.552, 0.14, 0.18],
  [2.581, 0.156, 0.183],
  [2.645, 0.187, 0.193],
  [2.704, 0.196, 0.191],
  [2.766, 0.201, 0.183],
  [2.832, 0.181, 0.169],
  [2.878, 0.122, 0.121],
  [2.91, 0.021, 0.05]
];
function sculptMask(a: Builder, jaw = false) {
  const positions: number[] = [],
    uvs: number[] = [],
    indices: number[] = [],
    sides = 48;
  const seam = 3,
    first = jaw ? 0 : seam,
    last = jaw ? seam : maskRings.length - 1;
  for (let j = first; j <= last; j++)
    for (let i = 0; i <= sides; i++) {
      const [height, rx, rz] = maskRings[j],
        u = i / sides,
        theta = (u - 0.5) * tau,
        front = Math.max(0, Math.cos(theta)),
        angle = Math.abs(theta);
      const y = height + (j === seam ? 0.02 * Math.sin(Math.min(1, angle / 0.9) * Math.PI * 0.5) * front : 0);
      const ridge =
        0.027 * Math.exp(-Math.pow((angle - 0.57) / 0.32, 2) - Math.pow((y - 2.63) / 0.043, 2)) +
        0.018 * Math.exp(-Math.pow((angle - 0.43) / 0.26, 2) - Math.pow((y - 2.738) / 0.025, 2)) -
        0.017 * Math.exp(-Math.pow((angle - 0.43) / 0.3, 2) - Math.pow((y - 2.705) / 0.023, 2));
      positions.push(x0 + Math.sin(theta) * rx, y, z0 + Math.cos(theta) * rz + front * ridge);
      uvs.push(u, (y - 2.445) / 0.465);
      if (j < last && i < sides) {
        const n = (j - first) * (sides + 1) + i;
        indices.push(n, n + 1, n + sides + 1, n + 1, n + sides + 2, n + sides + 1);
      }
    }
  const mesh = new a.T.BufferGeometry();
  mesh.setAttribute('position', new a.T.Float32BufferAttribute(positions, 3));
  mesh.setAttribute('uv', new a.T.Float32BufferAttribute(uvs, 2));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  a.mesh(mesh, ink);
  if (jaw) return;
  for (const s of [-1, 1]) {
    const at = x0 + s * 0.079,
      eyeY = s < 0 ? 2.698 : 2.708;
    const socket = (side: number): Point3[] => {
      const path: Point3[] = [];
      for (let j = 0; j <= 12; j++) {
        const t = j / 12,
          dx = (t - 0.5) * 0.118;
        path.push([
          at + dx,
          eyeY + dx * s * 0.16 + Math.sin(t * Math.PI) * (side > 0 ? 0.018 : -0.014),
          z0 + 0.191 - s * dx * 0.4 + 0.004 * Math.sin(t * Math.PI)
        ]);
      }
      return path;
    };
    const upper = socket(1),
      lower = socket(-1);
    cloth(
      a,
      12,
      3,
      (u, v) => {
        const j = Math.round(u * 12);
        return [upper[j][0], lower[j][1] * (1 - v) + upper[j][1] * v, lower[j][2] + 0.001 * Math.sin(v * Math.PI)];
      },
      black
    );
    a.ball(at, eyeY, z0 + 0.193, 0.032, 0.01, 0.008, 'salonGameIvory', 14);
    ribbon(a, upper, 0.0055, black, 6);
    ribbon(
      a,
      [
        [at - s * 0.053, eyeY + 0.011, z0 + 0.202],
        [at - s * 0.017, eyeY + 0.029, z0 + 0.193],
        [at + s * 0.019, eyeY + 0.043, z0 + 0.174],
        [at + s * 0.066, eyeY + 0.048, z0 + 0.13]
      ],
      0.008,
      black,
      8
    );
    a.cyl(x0 + s * 0.197, 2.675, z0, 0.064, 0.056, 0.043, brass, 12, 0, 0, Math.PI / 2);
    a.ball(x0 + s * 0.211, 2.669, z0 + 0.016, 0.025, 0.047, 0.031, gold, 9);
  }
  a.torus(x0 - 0.204, 2.617, z0 + 0.026, 0.018, 0.004, brass);
  a.ball(x0 - 0.204, 2.584, z0 + 0.026, 0.012, 0.024, 0.012, garnet, 8);
  const nose = [
    [2.604, 0.011, 0.19],
    [2.616, 0.035, 0.224],
    [2.632, 0.041, 0.252],
    [2.647, 0.03, 0.246],
    [2.676, 0.023, 0.223],
    [2.708, 0.019, 0.203],
    [2.74, 0.016, 0.183]
  ];
  cloth(
    a,
    12,
    nose.length - 1,
    (u, v) => {
      const [y, w, tip] = nose[Math.round(v * (nose.length - 1))],
        t = u * 2 - 1,
        base = 0.179;
      return [
        x0 + t * w,
        y - 0.002 * Math.abs(t),
        z0 + base + (tip - base) * Math.pow(Math.max(0, 1 - t * t), 0.67)
      ];
    },
    bone
  );
  for (const s of [-1, 1]) a.ball(x0 + s * 0.021, 2.619, z0 + 0.222, 0.008, 0.0038, 0.004, garnet, 7);
  a.ball(x0, 2.549, z0 + 0.071, 0.094, 0.05, 0.061, black, 14);
  for (let i = -3; i <= 3; i++) {
    const offset = i * 0.023;
    a.box(
      x0 + offset,
      2.551 + Math.abs(i) * 0.003,
      z0 + 0.154 - i * i * 0.0021,
      0.018,
      0.037,
      0.014,
      i % 2 ? brass : linen,
      0,
      offset * 2.4
    );
  }
}
export const jawHinge: Point3 = [x0, 2.604, z0 - 0.026];
export function buildJesterJaw(a: Builder) {
  sculptMask(a, true);
  ribbon(
    a,
    [
      [x0 - 0.082, 2.567, z0 + 0.154],
      [x0 - 0.046, 2.55, z0 + 0.173],
      [x0, 2.544, z0 + 0.183],
      [x0 + 0.046, 2.552, z0 + 0.174],
      [x0 + 0.082, 2.568, z0 + 0.155]
    ],
    0.006,
    garnet,
    7
  );
}
export function buildJesterIrises(a: Builder) {
  for (const s of [-1, 1]) {
    const at = x0 + s * 0.079,
      eyeY = s < 0 ? 2.698 : 2.708;
    a.ball(at - 0.004, eyeY, z0 + 0.198, 0.013, 0.012, 0.008, brass, 10);
    a.ball(at - 0.004, eyeY, z0 + 0.204, 0.008, 0.009, 0.005, black, 9);
    a.ball(at - 0.007, eyeY + 0.003, z0 + 0.209, 0.003, 0.003, 0.002, 'salonGameSignal', 7);
  }
}

function jingle(a: Builder, p: Point3, size: number) {
  const [x, y, z] = p;
  a.torus(x, y - 0.014, z, 0.013, 0.004, gold);
  a.ball(x, y - 0.041, z, size, size * 0.9, size, brass, 10);
  a.torus(x, y - 0.049, z, size * 0.94, 0.004, gold, Math.PI * 0.5);
  a.rod(
    [x - size * 0.52, y - 0.054, z + size * 0.67],
    [x + size * 0.5, y - 0.062, z + size * 0.66],
    0.003,
    black,
    0.003,
    6
  );
  a.ball(x, y - 0.074, z, 0.01, 0.011, 0.01, black, 7);
}

export const jesterBellAnchors: Point3[] = [
  [x0 - 0.48, 2.834, z0 + 0.065],
  [x0 + 0.45, 2.906, z0 + 0.096],
  [x0 - 0.294, 3.151, z0 - 0.133]
];
export function buildJesterBell(a: Builder, index: number) {
  jingle(a, jesterBellAnchors[index], 0.037);
}

function capTail(a: Builder, points: Point3[], size: number, material: string) {
  const curve = new a.T.CubicBezierCurve3(
    ...(points.map((p) => new a.T.Vector3(...p)) as [
      import('three').Vector3,
      import('three').Vector3,
      import('three').Vector3,
      import('three').Vector3
    ])
  );
  const surface = (u: number, v: number): Point3 => {
    const at = curve.getPoint(v),
      tangent = curve.getTangent(v).normalize(),
      side = tangent
        .clone()
        .cross(new a.T.Vector3(0, 0, 1))
        .normalize(),
      front = tangent.clone().cross(side).normalize();
    const t = u * tau,
      rad = 0.009 + size * Math.pow(1 - v, 0.82);
    at.addScaledVector(side, Math.cos(t) * rad).addScaledVector(front, Math.sin(t) * rad * 0.81);
    return at.toArray() as Point3;
  };
  cloth(a, 12, 12, surface, material);
  const seam = Array.from({ length: 13 }, (_, i) => surface(0.77, i / 12));
  ribbon(a, seam, 0.005, gold, 5);
}

export function buildJesterHead(a: Builder) {
  sculptMask(a);
  a.ball(x0, 2.847, z0 - 0.026, 0.208, 0.135, 0.194, plum, 18);
  capTail(
    a,
    [[x0 - 0.09, 2.854, z0], [x0 - 0.29, 3.1, z0 + 0.004], [x0 - 0.455, 3.079, z0 + 0.036], jesterBellAnchors[0]],
    0.133,
    'harlequinCap'
  );
  capTail(
    a,
    [
      [x0 + 0.09, 2.86, z0 - 0.013],
      [x0 + 0.21, 3.147, z0 + 0.004],
      [x0 + 0.43, 3.036, z0 + 0.05],
      jesterBellAnchors[1]
    ],
    0.132,
    plum
  );
  capTail(
    a,
    [
      [x0, 2.908, z0 - 0.063],
      [x0 - 0.03, 3.168, z0 - 0.163],
      [x0 - 0.224, 3.28, z0 - 0.125],
      jesterBellAnchors[2]
    ],
    0.12,
    garnet
  );
  const rim: Point3[] = [];
  for (let i = 0; i <= 32; i++) {
    const t = (i * tau) / 32;
    rim.push([x0 + 0.198 * Math.sin(t), 2.826 + 0.013 * Math.cos(t * 3), z0 - 0.015 + 0.183 * Math.cos(t)]);
  }
  ribbon(a, rim, 0.014, brass, 7);
  solid(
    a,
    [
      [x0 - 0.032, 2.851],
      [x0, 2.888],
      [x0 + 0.032, 2.851],
      [x0, 2.812]
    ],
    z0 + 0.173,
    0.015,
    gold
  );
}
