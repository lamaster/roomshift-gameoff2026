import type { Builder } from '../src/geometry';
import { panel, place, ribbon, solid, type Point2, type Point3 } from './era-craft';
import { alongWall, cabinetTimber as t, rosePaper } from './joinery-finish';

export const cabinetmakerSurfaces = rosePaper;
const floor = -4.796;

function moulding(a: Builder, x: number, y: number, z: number, w: number, h: number, d: number, wood: string) {
  a.box(x, y, z, w, h, d, wood);
  a.box(x, y + h * 0.35, z + 0.011, w + 0.026, h * 0.24, d + 0.035, t.oak);
}
function fireplace(a: Builder) {
  a.box(0, 0.052, 0.057, 3.79, 0.105, 1.17, t.iron);
  a.box(0, 0.129, 0.053, 3.73, 0.066, 1.115, t.marble);
  a.box(0, 0.156, -0.004, 3.56, 0.034, 0.978, t.dark);
  a.box(0, 1.11, -0.307, 3.38, 1.99, 0.48, t.walnut);
  a.box(0, 0.86, -0.012, 1.91, 1.36, 0.11, t.shadow);
  const inner: Point2[] = [
    [-0.94, 0.16],
    [-0.94, 0.82]
  ];
  for (let i = 0; i <= 16; i++) {
    const angle = Math.PI - (i * Math.PI) / 16;
    inner.push([0.94 * Math.cos(angle), 0.87 + 0.67 * Math.sin(angle)]);
  }
  inner.push([0.94, 0.16]);
  solid(
    a,
    [[-1.58, 0.16], [-1.58, 1.8], [1.58, 1.8], [1.58, 0.16], ...inner.slice().reverse()],
    0.032,
    0.116,
    t.marble
  );
  for (const [r, yr, depth, radius, mat] of [
    [0.97, 0.7, 0.164, 0.029, t.dark],
    [0.929, 0.665, 0.156, 0.026, t.brass],
    [1.053, 0.775, 0.147, 0.021, t.oak]
  ] as const) {
    const ring: Point3[] = [
      [-r, 0.2, depth],
      [-r, 0.87, depth]
    ];
    for (let i = 1; i <= 20; i++) {
      const angle = Math.PI - (i * Math.PI) / 20;
      ring.push([r * Math.cos(angle), 0.87 + yr * Math.sin(angle), depth]);
    }
    ring.push([r, 0.2, depth]);
    ribbon(a, ring, radius, mat, 8);
  }
  for (const sign of [-1, 1]) {
    const x = sign * 1.3;
    a.box(x, 0.98, 0.143, 0.33, 1.53, 0.12, t.marble);
    a.box(x, 0.271, 0.171, 0.48, 0.2, 0.21, t.dark);
    a.box(x, 0.389, 0.196, 0.43, 0.071, 0.24, t.marble);
    a.lathe(
      x,
      0.417,
      0.224,
      [
        [0.133, 0],
        [0.154, 0.045],
        [0.133, 0.118],
        [0.104, 0.16],
        [0.106, 1.0],
        [0.146, 1.085],
        [0.132, 1.16],
        [0.163, 1.21]
      ],
      t.walnut,
      12
    );
    for (const h of [0.508, 1.439, 1.55]) a.cyl(x, h, 0.224, 0.143, 0.143, 0.027, t.brass, 14);
    a.box(x, 1.7, 0.189, 0.49, 0.157, 0.25, t.marble);
    solid(
      a,
      [
        [x - 0.17, 1.7],
        [x + 0.17, 1.7],
        [x + 0.23, 1.86],
        [x + 0.17, 1.92],
        [x - 0.17, 1.92],
        [x - 0.23, 1.86]
      ],
      0.121,
      0.162,
      t.rose
    );
    for (const dx of [-0.11, 0, 0.11]) a.ball(x + dx, 1.823, 0.288, 0.022, 0.055, 0.014, t.oak, 7);
  }
  for (const [y, w, h, z, d, m] of [
    [1.915, 3.62, 0.141, 0.059, 0.64, t.walnut],
    [2.006, 3.7, 0.05, 0.069, 0.69, t.oak],
    [2.088, 3.86, 0.113, 0.084, 0.77, t.marble],
    [2.162, 3.77, 0.035, 0.08, 0.716, t.bone]
  ] as const)
    a.box(0, y, z, w, h, d, m);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.235;
    a.rod([x, 0.189, 0.023], [x, 0.603, 0.215], 0.024, t.iron, 0.021, 8);
  }
  for (const h of [0.257, 0.48]) a.rod([-0.738, h, 0.196], [0.738, h, 0.196], 0.028, t.iron, 0.028, 8);
  for (const sign of [-1, 1]) {
    const x = 0.781 * sign;
    a.lathe(
      x,
      0.171,
      0.244,
      [
        [0.068, 0],
        [0.078, 0.052],
        [0.044, 0.115],
        [0.032, 0.374],
        [0.062, 0.401]
      ],
      t.iron,
      10
    );
    a.ball(x, 0.606, 0.244, 0.066, 0.069, 0.066, t.brass, 10);
  }
  for (const [x, y] of [
    [-0.54, 0.279],
    [-0.225, 0.336],
    [0.229, 0.279],
    [0.535, 0.336]
  ]) {
    a.rod([x - 0.168, y + 0.017, 0.018], [x + 0.151, y, 0.119], 0.093, t.dark, 0.063, 7);
    a.ball(x + 0.036, y + 0.064, 0.108, 0.091, 0.032, 0.059, t.ember, 7);
  }
  for (const [x, h] of [
    [-0.475, 0.36],
    [-0.174, 0.46],
    [0.335, 0.31]
  ]) {
    a.mesh(new a.T.ConeGeometry(0.092, h, 6), t.ember, x, 0.39 + h * 0.3, 0.072, 0.1, 0, x * 0.46);
    a.mesh(
      new a.T.ConeGeometry(0.059, h * 0.8, 6),
      'candle',
      x + 0.036,
      0.385 + h * 0.25,
      0.092,
      0.08,
      0,
      x * 0.4
    );
  }
}
function sconces(a: Builder) {
  for (const [x, y, z, angle] of [
    [-0.13, -1.43, -4.52, 0],
    [-4.5, -1.49, -1.58, Math.PI / 2]
  ] as const) {
    place(a, [x, y, z], angle, () => {
      a.ball(0, 0, 0.009, 0.17, 0.258, 0.046, t.brass, 12);
      a.ball(0, 0, 0.047, 0.126, 0.202, 0.04, t.rose, 10);
      ribbon(
        a,
        [
          [0, -0.115, 0.089],
          [0, -0.117, 0.21],
          [0, -0.045, 0.346],
          [0, 0.09, 0.385]
        ],
        0.03,
        t.brass,
        9
      );
      a.lathe(
        0,
        0.07,
        0.385,
        [
          [0.053, 0],
          [0.156, 0.032],
          [0.158, 0.071],
          [0.09, 0.113],
          [0.075, 0.164]
        ],
        t.brass,
        13
      );
      a.lathe(
        0,
        0.206,
        0.385,
        [
          [0.056, 0],
          [0.153, 0.06],
          [0.165, 0.146],
          [0.135, 0.226],
          [0.087, 0.286],
          [0.092, 0.322]
        ],
        'lampglass',
        12
      );
      a.torus(0, 0.528, 0.385, 0.085, 0.01, t.brass, Math.PI / 2);
    });
  }
}
function workbench(a: Builder) {
  const height = 1.14;
  for (const x of [-1.15, 1.15])
    for (const z of [-0.42, 0.42]) {
      a.lathe(
        x,
        0.035,
        z,
        [
          [0.1, 0],
          [0.117, 0.044],
          [0.101, 0.103],
          [0.068, 0.213],
          [0.079, 0.683],
          [0.122, 0.787],
          [0.125, 0.877],
          [0.103, 0.988]
        ],
        t.walnut,
        10
      );
      a.box(x, 0.845, z, 0.217, 0.336, 0.217, t.walnut);
    }
  for (const z of [-0.42, 0.42]) {
    a.box(0, 0.39, z, 2.24, 0.105, 0.086, t.walnut);
    a.box(0, 0.95, z, 2.42, 0.253, 0.096, t.rose);
  }
  a.box(0, height, 0, 2.68, 0.16, 1.19, t.oak);
  a.box(0, height - 0.055, 0, 2.7, 0.064, 1.21, t.walnut);
  for (let i = 0; i < 7; i++) {
    const x = -1.07 + i * 0.265;
    a.box(x, height + 0.081, 0.403, 0.069, 0.004, 0.062, t.shadow);
  }
  a.box(-0.725, 1.005, 0.669, 0.62, 0.233, 0.18, t.burr);
  for (const x of [-0.895, -0.57]) a.rod([x, 1.012, 0.648], [x, 1.012, 0.843], 0.043, t.iron, 0.041, 9);
  a.rod([-0.731, 0.791, 0.844], [-0.731, 1.204, 0.844], 0.022, t.oak, 0.022, 9);
  for (const y of [0.784, 1.213]) a.ball(-0.731, y, 0.844, 0.038, 0.041, 0.038, t.brass, 8);
  place(a, [-0.58, 1.225, -0.055], -0.34, () => {
    solid(
      a,
      [
        [-0.3, 0],
        [0.24, 0],
        [0.31, 0.028],
        [0.28, 0.087],
        [-0.21, 0.118],
        [-0.31, 0.061]
      ],
      -0.102,
      0.204,
      t.rose
    );
    a.box(0.06, 0.146, 0, 0.156, 0.199, 0.101, t.iron, 0, 0, -0.37);
    a.ball(-0.18, 0.186, 0, 0.055, 0.084, 0.051, t.walnut, 9);
    a.rod([-0.18, 0.068, 0], [-0.18, 0.157, 0], 0.026, t.brass, 0.022, 8);
  });
  for (let i = 0; i < 5; i++) {
    place(a, [0.142, 0.0165 * i + 1.226, 0.11], i * 0.16 - 0.36, () =>
      a.box(0.12, 0, 0, 0.59, 0.016, 0.145, [t.walnut, t.oak, t.rose, t.burr, t.bone][i])
    );
  }
  a.lathe(
    0.88,
    1.226,
    -0.318,
    [
      [0.1, 0],
      [0.143, 0.031],
      [0.141, 0.192],
      [0.113, 0.215],
      [0.15, 0.24],
      [0.153, 0.26]
    ],
    t.iron,
    12
  );
  a.rod([0.879, 1.449, -0.316], [0.985, 1.76, -0.36], 0.018, t.oak, 0.022, 7);
  for (const [x, angle] of [
    [-0.18, 0.3],
    [0.05, -0.08]
  ]) {
    place(a, [x, 1.252, -0.24], angle, () => {
      a.box(0, 0, 0, 0.3, 0.019, 0.057, t.iron);
      a.rod([-0.16, 0.0, 0], [-0.32, 0.0, 0], 0.029, t.walnut, 0.04, 9);
    });
  }
}
function firesideChair(a: Builder) {
  for (const x of [-0.342, 0.342])
    for (const z of [-0.314, 0.314]) {
      a.rod([x * 1.16, 0.015, z * 1.17], [x, 0.78, z], 0.045, t.walnut, 0.066, 9);
      a.cyl(x * 1.16, 0.044, z * 1.17, 0.051, 0.053, 0.069, t.brass, 9);
    }
  a.box(0, 0.766, 0, 0.919, 0.127, 0.872, t.walnut);
  a.ball(0, 0.834, 0, 0.467, 0.096, 0.444, t.velvet, 14);
  for (const x of [-0.408, 0.408]) {
    a.rod([x, 0.79, -0.334], [x * 0.91, 1.494, -0.433], 0.046, t.walnut, 0.046, 9);
    a.rod([x, 0.83, 0.25], [x, 1.08, 0.25], 0.035, t.walnut, 0.04, 9);
    a.rod([x, 1.08, 0.32], [x, 1.15, -0.37], 0.048, t.oak, 0.048, 9);
    a.ball(x, 1.08, 0.31, 0.071, 0.056, 0.088, t.burr, 8);
  }
  solid(
    a,
    [
      [-0.425, 0.983],
      [-0.411, 1.395],
      [-0.346, 1.551],
      [-0.118, 1.605],
      [0, 1.68],
      [0.118, 1.605],
      [0.346, 1.551],
      [0.411, 1.395],
      [0.425, 0.983]
    ],
    -0.472,
    0.077,
    t.burr
  );
  a.ball(0, 1.31, -0.367, 0.363, 0.263, 0.079, t.velvet, 14);
  for (const x of [-0.174, 0, 0.174]) a.ball(x, 1.327, -0.295, 0.016, 0.016, 0.011, t.brass, 8);
}
export function buildCabinetmaker(a: Builder) {
  place(a, [-2.4, floor, -4.34], 0, () => fireplace(a));
  for (const side of ['north', 'west'] as const) {
    const end = side === 'north' ? 4.09 : 3.17,
      mid = end / 2;
    alongWall(a, side, mid, 0, -0.045, () => {
      a.box(0, -1.24, 0, end, 3.53, 0.174, t.walnut);
      for (const y of [-2.92, 0.448, 0.522]) moulding(a, 0, y, 0.103, end + 0.055, 0.073, 0.109, t.dark);
      const sign = side === 'north' ? 1 : -1;
      for (const u of [0.105, end - 0.116]) {
        const x = (u - mid) * sign;
        a.box(x, -1.24, 0.106, 0.186, 3.37, 0.105, t.rose);
        a.box(x, -1.24, 0.172, 0.087, 3.18, 0.032, t.oak);
      }
      for (let i = 0; i < Math.floor(end / 0.23); i++) {
        const x = -end / 2 + 0.136 + i * 0.23;
        const global = cornerCoordinate(a, side, mid, x);
        if (!a.grid.onCut(global, 0.063)) a.box(x, 0.391, 0.12, 0.097, 0.074, 0.094, t.oak);
      }
    });
  }
  alongWall(a, 'north', 2.22, -0.656, 0.119, () => {
    a.box(0, 0, 0, 2.43, 1.835, 0.104, t.dark);
    a.box(0, 0, 0.056, 2.348, 1.756, 0.024, t.oak);
    a.box(0, 0, 0.078, 2.286, 1.698, 0.039, t.burr);
    panel(a, 0, 0, 0.099, 2.256, 1.664, t.bird);
  });
  sconces(a);
  place(a, [3.06, floor, 3.63], Math.PI, () => workbench(a));
  place(a, [1.46, floor, -3.42], 0.44, () => firesideChair(a));
  place(a, [3.37, floor, -1.77], 2.04, () => firesideChair(a));
  a.mesh(new a.T.PlaneGeometry(2.91, 3.25), 'rug', 0.13, floor + 0.014, -1.48, -Math.PI / 2);
  place(a, [1.85, floor, -1.84], 0, () => {
    a.lathe(
      0,
      0,
      0,
      [
        [0.255, 0.035],
        [0.278, 0.058],
        [0.156, 0.116],
        [0.074, 0.165],
        [0.073, 0.689],
        [0.127, 0.758],
        [0.314, 0.798],
        [0.341, 0.86]
      ],
      t.burr,
      16
    );
    a.cyl(0, 0.864, 0, 0.473, 0.453, 0.084, t.walnut, 20);
    a.box(-0.079, 0.94, 0.071, 0.319, 0.049, 0.226, t.rose, 0, -0.28);
    a.lathe(
      0.175,
      0.907,
      -0.116,
      [
        [0.059, 0.0],
        [0.068, 0.015],
        [0.044, 0.064],
        [0.05, 0.101]
      ],
      t.brass,
      12
    );
  });
  const top = a.grid.halfExtent - 0.38;
  for (const edge of [-3.5, -1.17, 1.17, 3.5]) a.box(edge, top, 0, 0.16, 0.156, 9.04, t.walnut);
  for (const edge of [-3.47, -1.13, 1.14, 3.48]) a.box(0, top - 0.051, edge, 9.04, 0.091, 0.128, t.burr);
  a.lathe(
    0.82,
    1.52,
    0.76,
    [
      [0.09, 0],
      [0.19, 0.07],
      [0.177, 0.119],
      [0.072, 0.175],
      [0.077, 0.373],
      [0.122, 0.48],
      [0.069, 0.544]
    ],
    t.brass,
    16
  );
  a.rod([0.82, 2.055, 0.76], [0.82, 4.632, 0.76], 0.027, t.dark, 0.035, 9);
  for (let i = 0; i < 4; i++) {
    const angle = 0.37 + (i * Math.PI) / 2,
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      x = 0.82 + 0.46 * dx,
      z = 0.76 + 0.46 * dz;
    ribbon(
      a,
      [
        [0.82, 1.68, 0.76],
        [0.82 + dx * 0.27, 1.58, 0.76 + dz * 0.27],
        [x, 1.62, z],
        [x, 1.77, z]
      ],
      0.025,
      t.brass,
      8
    );
    a.lathe(
      x,
      1.73,
      z,
      [
        [0.042, 0],
        [0.096, 0.021],
        [0.105, 0.041],
        [0.056, 0.073]
      ],
      t.brass,
      11
    );
    a.ball(x, 1.884, z, 0.084, 0.111, 0.084, 'lampglass', 10);
  }
}
function cornerCoordinate(a: Builder, side: 'north' | 'west', mid: number, x: number) {
  return -a.grid.halfExtent + 0.24 + mid + (side === 'north' ? x : -x);
}
