import type { Builder } from '../src/geometry';
import { glazing } from '../src/window-design';
import { finish, panel, place, ribbon, roomPaint, solid, tau, type Point2, type Point3 } from './era-craft';
import { studioPrints } from './photographic-prints';

export function studioSurfaces(a: Builder) {
  studioPrints(a);
  for (const [name, col, spec] of [
    ['atelier-bellow', '#5d3139', 0.26],
    ['atelier-pleat', '#35283a', 0.21],
    ['atelier-curtain', '#452c49', 0.19],
    ['atelier-velvet', '#884253', 0.25],
    ['atelier-wine', '#552e43', 0.19],
    ['atelier-trim', '#bd8556', 0.55],
    ['atelier-camera', '#693c2e', 0.29],
    ['atelier-copper', '#ac744d', 0.61],
    ['atelier-nickel', '#b7a994', 0.65],
    ['atelier-lens', '#2c3345', 0.74],
    ['atelier-halo', '#6f7994', 0.72],
    ['atelier-paper', '#d5bda2', 0.16],
    ['atelier-plaster', '#937f7c', 0.14],
    ['atelier-hem', '#a7856e', 0.32],
    ['atelier-cliff', '#555466', 0.15],
    ['atelier-shale', '#78717b', 0.15],
    ['atelier-foam', '#aa9e99', 0.14],
    ['atelier-ochre', '#c4ab94', 0.13],
    ['atelier-sail', '#c49b94', 0.12]
  ] as const)
    finish(a, name, col, spec, 0.52).userData.spec = spec;
  a.canvasMat(
    'atelier-blind-linen',
    96,
    96,
    (c, w, h) => {
      c.fillStyle = '#b5a38c';
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(248,230,198,.24)';
      for (let y = 1; y < h; y += 3) c.fillRect(0, y, w, 1);
      c.fillStyle = 'rgba(91,72,61,.19)';
      for (let x = 2; x < w; x += 4) c.fillRect(x, 0, 1, h);
      c.fillStyle = 'rgba(119,89,73,.24)';
      for (const x of [3, w - 5]) c.fillRect(x, 0, 2, h);
    },
    { roughness: 0.94 }
  );
  roomPaint(a, 'silk', 'atelier-blue-paper');
  roomPaint(a, 'plaster', 'atelier-plaster');
}
function bellows(a: Builder) {
  const stations = 17,
    outline = (w: number, h: number): Point2[] => [
      [-w + 0.055, -h],
      [w - 0.055, -h],
      [w, -h + 0.055],
      [w, h - 0.055],
      [w - 0.055, h],
      [-w + 0.055, h],
      [-w, h - 0.055],
      [-w, -h + 0.055]
    ];
  for (let row = 0; row < stations - 1; row++) {
    const a0 = row / (stations - 1),
      a1 = (row + 1) / (stations - 1);
    const frame = (u: number, i: number) => {
      const crease = i % 2 === 0 ? 0.042 : -0.015;
      return outline(0.267 + 0.154 * u + crease, 0.259 + 0.133 * u + crease);
    };
    const front = frame(a0, row),
      rear = frame(a1, row + 1),
      g = new a.T.BufferGeometry(),
      points: number[] = [];
    for (let i = 0; i < front.length; i++) {
      const j = (i + 1) % front.length;
      const p = [...front[i], -0.445 + a0 * 0.8],
        q = [...front[j], -0.445 + a0 * 0.8],
        s = [...rear[j], -0.445 + a1 * 0.8],
        t = [...rear[i], -0.445 + a1 * 0.8];
      points.push(...p, ...q, ...s, ...p, ...s, ...t);
    }
    g.setAttribute('position', new a.T.Float32BufferAttribute(points, 3));
    g.setAttribute('uv', new a.T.Float32BufferAttribute(new Float32Array((points.length / 3) * 2), 2));
    g.computeVertexNormals();
    a.add(g, row % 2 ? 'atelier-bellow' : 'atelier-pleat', new a.T.Matrix4());
  }
}
function plateCamera(a: Builder) {
  const floor = -1.83;
  const legs: Point3[] = [
    [-0.83, floor, 0.63],
    [0.81, floor, 0.57],
    [0.08, floor, -0.83]
  ];
  for (const [x, y, z] of legs) {
    const sx = x * 0.15,
      sz = z * 0.17,
      split = 0.56,
      mx = x * split,
      mz = z * split;
    a.rod([mx, -1.2, mz], [x, y + 0.055, z], 0.065, 'oak', 0.041);
    for (const s of [-1, 1])
      a.rod([sx + s * 0.055, -0.56, sz], [mx + s * 0.045, -1.27, mz], 0.039, 'woodgrain', 0.043);
    a.rod([x * 0.52, -1.21, z * 0.52], [x * 0.59, -1.3, z * 0.59], 0.088, 'atelier-copper', 0.079, 10);
    a.rod([x * 0.97, y + 0.11, z * 0.97], [x, y + 0.018, z], 0.06, 'brass', 0.042, 9);
    a.rod([x * 0.5, -1.23, z * 0.5], [0, -1.12, 0.02], 0.023, 'atelier-copper');
  }
  a.lathe(
    0,
    -0.65,
    0.015,
    [
      [0.09, 0],
      [0.147, 0.035],
      [0.113, 0.08],
      [0.15, 0.118],
      [0.19, 0.15],
      [0.15, 0.202]
    ],
    'brass',
    14
  );
  a.box(0, -0.455, -0.005, 0.87, 0.095, 1.43, 'atelier-camera');
  a.box(0, -0.403, -0.005, 0.83, 0.038, 1.41, 'atelier-trim');
  for (const x of [-0.31, 0.31]) a.box(x, -0.36, -0.075, 0.064, 0.074, 1.27, 'ebony');
  for (const z of [-0.457, 0.41]) {
    for (const x of [-0.4, 0.4]) {
      a.box(x, -0.184, z, 0.055, 0.337, 0.072, 'atelier-copper');
      a.cyl(x * 0.99, -0.19, z + 0.057, 0.058, 0.058, 0.033, 'brass', 12, Math.PI / 2);
    }
  }
  bellows(a);
  for (const [z, w, h] of [
    [-0.5, 0.72, 0.7],
    [0.407, 1.01, 0.9]
  ]) {
    a.box(0, 0, z, w, h, 0.091, 'woodgrain');
    a.box(0, 0, z - 0.056, w - 0.047, h - 0.045, 0.036, 'atelier-trim');
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        a.box(sx * (w * 0.5 - 0.076), sy * (h * 0.5 - 0.049), z + 0.052, 0.131, 0.077, 0.016, 'brass');
        a.cyl(
          sx * (w * 0.5 - 0.078),
          sy * (h * 0.5 - 0.046),
          z + 0.066,
          0.014,
          0.014,
          0.012,
          'ebony',
          8,
          Math.PI / 2
        );
      }
  }
  for (const [z, r, d, m] of [
    [-0.585, 0.255, 0.096, 'ebony'],
    [-0.656, 0.2, 0.12, 'atelier-copper'],
    [-0.737, 0.18, 0.07, 'brass'],
    [-0.794, 0.164, 0.08, 'ebony'],
    [-0.852, 0.192, 0.055, 'atelier-copper'],
    [-0.885, 0.167, 0.02, 'atelier-lens']
  ] as const)
    a.cyl(0, 0, z, r, r, d, m, 20, Math.PI / 2);
  for (const [rad, front, mat] of [
    [0.137, -0.898, 'atelier-halo'],
    [0.125, -0.904, 'atelier-lens']
  ] as const)
    a.cyl(0, 0, front, rad, rad, 0.008, mat, 16, Math.PI / 2);
  a.box(0, 0, 0.469, 0.882, 0.801, 0.06, 'ebony');
  a.box(0, 0, 0.511, 0.824, 0.743, 0.042, 'atelier-copper');
  a.box(0, 0, 0.539, 0.761, 0.682, 0.03, 'atelier-pleat');
  panel(a, 0, 0.003, 0.556, 0.705, 0.626, 'atelier-screen');
  for (const s of [-1, 1]) {
    a.box(s * 0.425, 0, 0.528, 0.06, 0.812, 0.053, 'woodgrain');
    a.cyl(s * 0.534, -0.185, 0.4, 0.072, 0.072, 0.085, 'brass', 15, 0, 0, Math.PI / 2);
    a.box(s * 0.485, 0.228, 0.455, 0.026, 0.153, 0.2, 'atelier-nickel');
  }
  a.box(0.255, 0.46, 0.407, 0.19, 0.031, 0.066, 'atelier-copper');
  ribbon(
    a,
    [
      [0.35, 0.28, -0.51],
      [0.49, 0.19, -0.49],
      [0.56, -0.1, -0.34],
      [0.58, -0.39, -0.07],
      [0.55, -0.55, 0.11],
      [0.46, -0.64, 0.17]
    ],
    0.017,
    'atelier-pleat',
    7
  );
  a.ball(0.46, -0.649, 0.17, 0.061, 0.081, 0.058, 'atelier-bellow', 10);
}
function curtain(a: Builder, x: number, width: number, height: number, z: number, side: number) {
  const columns = 22,
    rows = 9,
    points: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  for (let j = 0; j <= rows; j++) {
    const t = j / rows,
      gather = Math.pow(Math.sin(t * Math.PI), 2) * 0.72;
    for (let i = 0; i <= columns; i++) {
      const u = i / columns,
        wave = Math.sin(u * 7 * Math.PI + 0.5 * t);
      const edge = (u - 0.5) * width * (1 - gather * 0.55);
      const px = x + edge + side * gather * width * 0.34;
      const y = 0.97 - height * t - 0.052 * Math.sin(u * 6 * Math.PI) * Math.pow(t, 6);
      const pz =
        z +
        0.096 * wave * (1 - gather * 0.3) +
        0.13 * Math.sin(Math.PI * t) +
        0.12 * Math.sin(t * Math.PI * 1.7) * u;
      points.push(px, y, pz);
      uv.push(u, 1 - t);
      if (i < columns && j < rows) {
        const a0 = j * (columns + 1) + i,
          b = a0 + 1,
          c = b + columns + 1,
          d = c - 1;
        idx.push(a0, d, b, b, d, c);
      }
    }
  }
  const g = new a.T.BufferGeometry();
  g.setAttribute('position', new a.T.Float32BufferAttribute(points, 3));
  g.setAttribute('uv', new a.T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  a.mesh(g, 'atelier-curtain', 0, 0, 0);
  const tx = x + side * 0.22 * width,
    ty = 0.97 - height * 0.54;
  ribbon(
    a,
    [
      [tx - width * 0.23, ty + 0.03, z + 0.12],
      [tx, ty - 0.077, z + 0.32],
      [tx + width * 0.22, ty + 0.02, z + 0.12]
    ],
    0.027,
    'atelier-hem'
  );
  ribbon(
    a,
    [
      [tx + side * width * 0.22, ty, z + 0.12],
      [tx + side * width * 0.15, ty - 0.27, z + 0.3],
      [tx + side * 0.18, ty - 0.59, z + 0.26]
    ],
    0.022,
    'brass'
  );
  a.lathe(
    tx + side * 0.18,
    ty - 0.73,
    z + 0.26,
    [
      [0.047, 0],
      [0.038, 0.068],
      [0.02, 0.105],
      [0.031, 0.125],
      [0.01, 0.145]
    ],
    'atelier-hem',
    8
  );
}
function scenicStage(a: Builder) {
  a.box(0.07, -1.02, -3.407, 5.62, 3.72, 0.065, 'walnut');
  panel(a, 0.07, -1.01, -3.363, 5.52, 3.58, 'atelier-coast');
  for (const side of [-1, 1]) {
    const x = 0.07 + side * 2.86;
    a.box(x, -1.72, -3.37, 0.11, 3.67, 0.15, 'woodgrain');
    a.box(x, -3.5, -3.27, 0.46, 0.15, 0.37, 'ebony');
    a.ball(x, 0.99, -3.19, 0.097, 0.102, 0.1, 'atelier-trim', 12);
  }
  a.rod([-2.95, 0.97, -3.16], [3.1, 0.97, -3.16], 0.055, 'atelier-copper', 0.055, 12);
  a.rod([-2.72, 0.823, -3.3], [2.88, 0.823, -3.3], 0.096, 'atelier-paper', 0.096, 12);
  for (let i = 0; i < 11; i++) {
    const x = -2.78 + i * 0.575;
    a.torus(x, 0.941, -3.16, 0.079, 0.013, 'brass', 0, Math.PI / 2);
  }
  curtain(a, -2.64, 0.91, 4.26, -3.04, -1);
  curtain(a, 2.75, 0.82, 4.26, -3.04, 1);
  a.rod([-2.72, -2.84, -3.33], [2.89, -2.84, -3.33], 0.054, 'woodgrain', 0.054, 12);
  solid(
    a,
    [
      [0.46, -2.83],
      [0.57, -2.76],
      [0.8, -2.76],
      [1.06, -2.63],
      [1.22, -2.65],
      [1.44, -2.52],
      [1.64, -2.5],
      [1.79, -2.42],
      [1.94, -2.43],
      [2.03, -2.32],
      [2.18, -2.31],
      [2.31, -2.22],
      [2.56, -2.18],
      [2.77, -2.12],
      [2.77, -2.84]
    ],
    -3.185,
    0.039,
    'atelier-cliff'
  );
  solid(
    a,
    [
      [1.37, -2.66],
      [1.62, -2.61],
      [1.78, -2.51],
      [1.95, -2.51],
      [2.03, -2.4],
      [2.17, -2.4],
      [2.32, -2.29],
      [2.62, -2.24],
      [2.33, -2.33],
      [2.2, -2.44],
      [2.08, -2.44],
      [1.99, -2.54],
      [1.82, -2.56],
      [1.66, -2.65]
    ],
    -3.145,
    0.01,
    'atelier-shale'
  );
  solid(
    a,
    [
      [-2.66, -2.58],
      [-2.54, -2.48],
      [-2.49, -2.36],
      [-2.35, -2.34],
      [-2.28, -2.2],
      [-2.09, -2.13],
      [-2.0, -2.2],
      [-1.87, -2.18],
      [-1.7, -2.3],
      [-1.6, -2.34],
      [-1.53, -2.52],
      [-1.26, -2.62],
      [-1.06, -2.69],
      [-0.96, -2.75],
      [-2.66, -2.78]
    ],
    -3.04,
    0.045,
    'atelier-cliff'
  );
  solid(
    a,
    [
      [-2.38, -2.36],
      [-2.24, -2.21],
      [-2.09, -2.14],
      [-2.2, -2.24],
      [-2.26, -2.35]
    ],
    -2.991,
    0.009,
    'atelier-shale'
  );
  solid(
    a,
    [
      [-2.09, -2.14],
      [-2, -2.21],
      [-1.87, -2.19],
      [-1.78, -2.27],
      [-1.92, -2.24],
      [-2.02, -2.26]
    ],
    -2.991,
    0.009,
    'atelier-foam'
  );
  place(a, [0.9, -1.66, -3.12], 0, () => {
    solid(
      a,
      [
        [-0.19, 0],
        [0.2, 0.012],
        [0.13, -0.042],
        [-0.13, -0.048]
      ],
      -0.012,
      0.026,
      'atelier-cliff'
    );
    a.box(-0.022, 0.148, 0, 0.014, 0.34, 0.019, 'atelier-trim');
    solid(
      a,
      [
        [-0.034, 0.304],
        [-0.14, 0.029],
        [-0.034, 0.035]
      ],
      -0.005,
      0.01,
      'atelier-ochre'
    );
    solid(
      a,
      [
        [-0.01, 0.27],
        [0.13, 0.036],
        [-0.007, 0.033]
      ],
      0.001,
      0.011,
      'atelier-sail'
    );
    a.rod([-0.018, 0.3, 0.024], [0.17, 0.006, 0.024], 0.004, 'atelier-cliff', 0.004, 5);
    a.rod([-0.18, 0.005, 0.016], [-0.018, 0.31, 0.016], 0.004, 'atelier-cliff', 0.004, 5);
  });
}
function posingChair(a: Builder) {
  const profile = [
    [0.035, 0],
    [0.05, 0.025],
    [0.045, 0.065],
    [0.042, 0.09],
    [0.053, 0.15],
    [0.043, 0.2],
    [0.054, 0.23],
    [0.092, 0.32],
    [0.071, 0.39],
    [0.061, 0.47],
    [0.09, 0.5],
    [0.084, 0.56],
    [0.067, 0.59],
    [0.087, 0.63]
  ];
  for (const x of [-0.4, 0.4])
    for (const z of [-0.31, 0.33]) {
      a.lathe(x, 0, z, profile, 'woodgrain', 10);
      a.box(x, 0.69, z, 0.15, 0.16, 0.14, 'atelier-camera');
      a.rod([x, 0.24, z], [x, 0.29, -z + 0.02], 0.027, 'atelier-camera');
    }
  a.box(0, 0.687, 0.011, 0.98, 0.16, 0.825, 'woodgrain');
  a.ball(0, 0.804, 0.012, 0.515, 0.146, 0.438, 'atelier-velvet', 18);
  for (const side of [-1, 1]) {
    const x = side * 0.412;
    ribbon(
      a,
      [
        [x, 0.71, -0.27],
        [x * 1.06, 1.17, -0.35],
        [x * 1.1, 1.52, -0.4],
        [x * 0.98, 1.88, -0.39],
        [x * 0.7, 2.024, -0.415],
        [0, 2.079, -0.414]
      ],
      0.051,
      'woodgrain',
      9
    );
    a.lathe(
      x,
      0.815,
      0.23,
      [
        [0.043, 0],
        [0.056, 0.051],
        [0.033, 0.086],
        [0.032, 0.21],
        [0.058, 0.25],
        [0.045, 0.31],
        [0.06, 0.35]
      ],
      'atelier-trim',
      9
    );
    ribbon(
      a,
      [
        [x, 1.15, 0.314],
        [x, 1.205, 0.245],
        [x * 1.07, 1.24, -0.16],
        [x * 1.04, 1.21, -0.31]
      ],
      0.076,
      'woodgrain',
      10
    );
    a.ball(x, 1.19, 0.28, 0.082, 0.072, 0.115, 'atelier-velvet', 12);
    for (let j = 0; j < 8; j++) {
      const angle = (j * tau) / 8;
      a.ball(Math.cos(angle) * 0.46, 0.759, Math.sin(angle) * 0.39, 0.016, 0.019, 0.016, 'brass', 6);
    }
  }
  a.ball(0, 1.542, -0.416, 0.445, 0.51, 0.075, 'atelier-camera', 20);
  a.ball(0, 1.551, -0.355, 0.4, 0.449, 0.073, 'atelier-velvet', 18);
  for (const [x, y] of [
    [-0.16, 1.62],
    [0.16, 1.62],
    [0, 1.44],
    [0, 1.77]
  ])
    a.ball(x, y, -0.285, 0.015, 0.017, 0.01, 'atelier-hem', 8);
  a.ball(0, 2.048, -0.405, 0.085, 0.066, 0.065, 'atelier-trim', 9);
}
function coatRail(a: Builder) {
  place(a, [-3.03, -3.58, -1.82], 0.22, () => {
    a.lathe(
      0,
      0,
      0,
      [
        [0.26, 0],
        [0.27, 0.04],
        [0.19, 0.08],
        [0.12, 0.12],
        [0.13, 0.17],
        [0.07, 0.21],
        [0.045, 0.38],
        [0.046, 2.16],
        [0.09, 2.21],
        [0.055, 2.31],
        [0.018, 2.36]
      ],
      'atelier-camera',
      12
    );
    for (const s of [-1, 1])
      ribbon(
        a,
        [
          [0, 1.62, 0],
          [s * 0.17, 1.81, 0],
          [s * 0.32, 1.88, 0],
          [s * 0.34, 2.04, 0]
        ],
        0.031,
        'atelier-copper'
      );
    a.ball(0.34, 2.04, 0, 0.055, 0.05, 0.053, 'woodgrain', 10);
    a.ball(-0.34, 2.04, 0, 0.055, 0.05, 0.053, 'woodgrain', 10);
    a.ball(-0.32, 1.99, 0.01, 0.267, 0.05, 0.21, 'ebony', 14);
    a.ball(-0.33, 2.08, 0, 0.171, 0.14, 0.159, 'atelier-pleat', 12);
  });
}
function proofCabinet(a: Builder) {
  a.box(0, 0.61, 0, 1.48, 1.08, 0.76, 'woodgrain');
  a.box(0, 0.1, 0.004, 1.59, 0.15, 0.83, 'ebony');
  a.box(0, 1.19, -0.008, 1.62, 0.12, 0.84, 'oak');
  for (const x of [-0.35, 0.35])
    for (let i = 0; i < 3; i++) {
      const y = 0.34 + 0.272 * i;
      a.box(x, y, 0.393, 0.616, 0.229, 0.048, 'atelier-camera');
      a.box(x, y + 0.005, 0.421, 0.54, 0.174, 0.027, 'woodgrain');
      a.box(x, y + 0.052, 0.445, 0.145, 0.049, 0.018, 'atelier-trim');
      a.ball(x, y - 0.025, 0.454, 0.036, 0.03, 0.026, 'brass', 8);
    }
  const print = (x: number, y: number, z: number, rx: number) => {
    const start = a.parts.length;
    a.box(0, 0, 0, 0.44, 0.51, 0.028, 'woodgrain');
    a.box(0, 0, 0.017, 0.388, 0.456, 0.013, 'atelier-paper');
    panel(a, 0, 0.013, 0.026, 0.296, 0.353, 'atelier-print');
    const m = new a.T.Matrix4().makeRotationX(rx);
    m.setPosition(x, y, z);
    for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(m);
  };
  print(-0.42, 1.508, -0.124, -0.13);
  print(0.37, 1.486, -0.218, -0.24);
  a.box(-0.06, 1.28, 0.2, 0.29, 0.042, 0.3, 'atelier-pleat', 0, 0.17);
  for (const x of [-0.21, -0.09, 0.04]) a.box(x, 1.31, 0.19, 0.118, 0.014, 0.17, 'atelier-paper', 0, x * 0.5);
}
function studioSconce(a: Builder, x: number, y: number, z: number) {
  a.lathe(
    x,
    y - 0.17,
    z,
    [
      [0.145, 0],
      [0.112, 0.03],
      [0.071, 0.1],
      [0.083, 0.16],
      [0.124, 0.185],
      [0.11, 0.211]
    ],
    'atelier-copper',
    12
  );
  a.ball(x, y + 0.108, z, 0.126, 0.16, 0.126, 'lampglass', 12);
  a.lathe(
    x,
    y + 0.235,
    z,
    [
      [0.124, 0],
      [0.106, 0.024],
      [0.043, 0.055],
      [0.035, 0.08]
    ],
    'brass',
    12
  );
}
function daylightBlinds(a: Builder) {
  const { center, halfW, halfH, columns } = glazing('studio')[0].opening;
  const bay = (2 * halfW) / columns,
    first = center.z - halfW,
    x = center.x - 0.183,
    y = center.y + halfH + 0.055;
  const linen = 'atelier-blind-linen',
    drops = [0.46, 0.205, 0.15, 0.26, 0.64];
  for (let i = 0; i < columns; i++) {
    const z = first + bay * (i + 0.5),
      width = bay - 0.12,
      drop = drops[i];
    a.cyl(x, y, z, 0.084, 0.084, width, linen, 16, Math.PI / 2);
    a.box(x - 0.076, y - drop * 0.5, z, 0.018, drop, width - 0.012, linen);
    a.cyl(x - 0.076, y - drop, z, 0.025, 0.025, width + 0.008, 'oak', 9, Math.PI / 2);
    for (const side of [-1, 1]) {
      const end = z + side * (width * 0.5 + 0.014);
      a.cyl(x, y, end, 0.062, 0.062, 0.04, 'atelier-copper', 12, Math.PI / 2);
      a.box(x + 0.061, y + 0.008, end + side * 0.014, 0.178, 0.08, 0.036, 'iron');
    }
  }
  const pulley = first + 0.052,
    returnY = y - 1.09;
  a.cyl(x, y, pulley, 0.1, 0.1, 0.037, 'brass', 12, Math.PI / 2);
  const cord: Point3[] = [
    [x - 0.087, y, pulley],
    [x - 0.086, y - 0.55, pulley],
    [x - 0.075, returnY + 0.025, pulley],
    [x - 0.043, returnY, pulley],
    [x - 0.014, returnY + 0.034, pulley],
    [x + 0.087, y, pulley]
  ];
  ribbon(a, cord, 0.011, 'atelier-hem', 5);
  const lampStile = first + bay;
  a.box(center.x - 0.08, -0.515, lampStile, 0.09, 0.326, 0.245, 'iron');
  for (const edge of [-0.148, 0.148])
    a.box(center.x - 0.106, -0.515 + edge, lampStile, 0.077, 0.026, 0.244, 'atelier-copper');
}
export function buildStudio(a: Builder) {
  scenicStage(a);
  daylightBlinds(a);
  place(a, [-1.04, -1.745, -0.45], -0.73, () => plateCamera(a));
  place(a, [0.657, -3.59, -2.19], -0.18, () => posingChair(a));
  coatRail(a);
  place(a, [2.35, -3.59, -2.43], -0.58, () => proofCabinet(a));
  studioSconce(a, -2.55, -1.04, -2.7);
  studioSconce(a, 2.59, -0.53, -1.84);
  for (const [x, y, z] of [
    [-2.55, -1.04, -2.7],
    [2.59, -0.53, -1.84]
  ]) {
    const side = x < 0 ? -1 : 1;
    a.rod([x, y - 0.14, z], [side * 3.37, y + 0.015, z], 0.039, 'atelier-copper');
    a.cyl(side * 3.42, y + 0.015, z, 0.128, 0.128, 0.065, 'brass', 12, 0, 0, Math.PI / 2);
  }
  for (const s of [-1, 1]) {
    a.box(s * 1.25, 3.44, 0, 0.105, 0.09, 4.36, 'woodgrain');
    a.box(0, 3.44, s * 2.14, 2.59, 0.09, 0.085, 'woodgrain');
  }
  for (const x of [-1.23, 1.23]) a.rod([x, 3.44, 0.28], [0, 3.25, 0.28], 0.016, 'atelier-copper');
  a.rod([0, 3.25, 0.28], [0, 2.96, 0.28], 0.016, 'atelier-copper');
  a.lathe(
    0,
    2.83,
    0.28,
    [
      [0.178, 0],
      [0.161, 0.026],
      [0.093, 0.059],
      [0.065, 0.1],
      [0.033, 0.14]
    ],
    'brass',
    14
  );
  a.ball(0, 2.775, 0.28, 0.112, 0.122, 0.112, 'lampglass', 12);
  a.rod([1.34, 3.41, 0.16], [1.34, 2.64, 0.16], 0.013, 'atelier-copper');
  a.torus(1.34, 2.6, 0.16, 0.062, 0.016, 'brass');
}
