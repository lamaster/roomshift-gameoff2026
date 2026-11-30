import * as T from 'three';
import type { Builder } from '../../src/geometry';
import { finish } from '../era-craft';

type Section = [number, number, number, number, number?];
type Outline = [number, number][];
const ivory = 'osteology-cortical',
  warm = 'osteology-trabecular',
  enamel = 'osteology-enamel',
  cartilage = 'osteology-cartilage',
  cavity = 'osteology-shadow';
export function boneMaterials(a: Builder) {
  finish(a, ivory, '#e9d2aa', 0.045, 0.74, 0.059);
  finish(a, warm, '#c5aa85', 0.045, 0.82, 0.04);
  finish(a, enamel, '#f4e4c5', 0.06, 0.46, 0.057);
  finish(a, cartilage, '#c2b9a7', 0.035, 0.73, 0.04);
  finish(a, cavity, '#5d514a', 0.03, 0.86);
}
function sweep(a: Builder, rings: Section[], material = ivory, sides = 8) {
  const p: number[] = [],
    colors: number[] = [],
    index: number[] = [];
  const tangent = new T.Vector3(),
    right = new T.Vector3(),
    depth = new T.Vector3(),
    pole = new T.Vector3(0, 0, 1),
    backup = new T.Vector3(0, 1, 0);
  for (let i = 0; i < rings.length; i++) {
    const [x, y, z, r, rz = r] = rings[i],
      prev = rings[Math.max(i - 1, 0)],
      next = rings[Math.min(i + 1, rings.length - 1)];
    tangent.set(next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]).normalize();
    right.crossVectors(tangent, Math.abs(tangent.z) < 0.93 ? pole : backup).normalize();
    depth.crossVectors(right, tangent).normalize();
    for (let j = 0; j < sides; j++) {
      const t = (j * Math.PI * 2) / sides,
        u = Math.cos(t) * r,
        v = Math.sin(t) * rz,
        relief = 1 + 0.035 * Math.sin(3 * t + i * 0.53);
      p.push(
        x + relief * (right.x * u + depth.x * v),
        y + relief * (right.y * u + depth.y * v),
        z + relief * (right.z * u + depth.z * v)
      );
      const fleck = 0.925 + 0.05 * Math.sin(t * 3 + i * 1.41) + 0.022 * Math.sin(i * 2.16 - j * 0.72);
      colors.push(fleck, Math.min(1, fleck + 0.006), Math.min(1, fleck + 0.013));
    }
  }
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides,
        lo = i * sides,
        hi = lo + sides;
      index.push(lo + j, hi + j, lo + k, lo + k, hi + j, hi + k);
    }
  const end = (rings.length - 1) * sides;
  for (let j = 1; j < sides - 1; j++) index.push(0, j, j + 1, end, end + j + 1, end + j);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  a.add(g, material, new T.Matrix4());
}
function plaque(
  a: Builder,
  outline: Outline,
  holes: Outline[],
  z: number,
  depth: number,
  bevel: number,
  material = ivory,
  warp?: (x: number, y: number) => number
) {
  const path = (p: T.Path, pts: Outline) => {
    p.moveTo(...pts[0]);
    for (const pt of pts.slice(1)) p.lineTo(...pt);
    p.closePath();
  };
  const shape = new T.Shape();
  path(shape, outline);
  for (const points of holes) {
    const hole = new T.Path();
    path(hole, points);
    shape.holes.push(hole);
  }
  const g = new T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1,
    curveSegments: 4
  });
  const pos = g.getAttribute('position');
  if (warp) {
    for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + warp(pos.getX(i), pos.getY(i)));
    g.computeVertexNormals();
  }
  a.add(g, material, new T.Matrix4().makeTranslation(0, 0, z));
}
function oval(x: number, y: number, rx: number, ry: number, angle = 0, n = 12): Outline {
  return Array.from({ length: n }, (_, i) => {
    const t = (i * 2 * Math.PI) / n,
      u = rx * Math.cos(t),
      v = ry * Math.sin(t);
    return [x + u * Math.cos(angle) - v * Math.sin(angle), y + u * Math.sin(angle) + v * Math.cos(angle)];
  });
}
function sideOutline(points: Outline, k: number, x: number, y: number): Outline {
  return points.map(([u, v]) => [x + k * u, y + v]);
}
function mirror(points: Section[], k: number): Section[] {
  return points.map(([x, y, z, r, rz]) => [x * k, y, z, r, rz ?? r]);
}
function skull(a: Builder) {
  a.ball(0, 3.092, 0.112, 0.136, 0.145, 0.126, ivory, 15);
  a.ball(0, 3.049, 0.092, 0.122, 0.11, 0.114, warm, 12);
  a.ball(0, 2.961, 0.107, 0.066, 0.061, 0.066, ivory, 10);
  const face = sideOutline(
    [
      [-0.108, 0.072],
      [-0.12, 0.039],
      [-0.116, -0.012],
      [-0.1, -0.041],
      [-0.08, -0.05],
      [-0.066, -0.082],
      [-0.052, -0.1],
      [-0.025, -0.104],
      [0, -0.101],
      [0.025, -0.104],
      [0.052, -0.1],
      [0.066, -0.082],
      [0.08, -0.05],
      [0.1, -0.041],
      [0.116, -0.012],
      [0.12, 0.039],
      [0.108, 0.072],
      [0.077, 0.091],
      [0.027, 0.102],
      [-0.027, 0.102],
      [-0.077, 0.091]
    ],
    1,
    0,
    3.044
  );
  const nasal: Outline = [
    [0, 3.035],
    [-0.016, 2.994],
    [-0.018, 2.982],
    [-0.008, 2.977],
    [0, 2.983],
    [0.009, 2.977],
    [0.019, 2.983],
    [0.014, 3.001]
  ];
  plaque(
    a,
    face,
    [oval(-0.057, 3.053, 0.041, 0.032, -0.19), oval(0.057, 3.053, 0.041, 0.032, 0.19), nasal],
    0.216,
    0.042,
    0.0045,
    ivory,
    (x) => -0.92 * x * x
  );
  for (const k of [-1, 1]) {
    a.ball(k * 0.024, 2.905, 0.118, 0.018, 0.014, 0.024, ivory, 8);
    a.ball(k * 0.057, 3.054, 0.217, 0.041, 0.031, 0.014, cavity, 9);
    sweep(
      a,
      mirror(
        [
          [0.03, 3.09, 0.256, 0.012],
          [0.062, 3.097, 0.254, 0.013],
          [0.094, 3.083, 0.241, 0.01],
          [0.112, 3.061, 0.224, 0.008]
        ],
        k
      ),
      ivory,
      6
    );
    sweep(
      a,
      mirror(
        [
          [0.101, 3.029, 0.218, 0.011],
          [0.125, 3.03, 0.166, 0.012],
          [0.122, 3.015, 0.124, 0.01],
          [0.107, 3.008, 0.109, 0.008]
        ],
        k
      ),
      warm,
      6
    );
    sweep(
      a,
      mirror(
        [
          [0.104, 3.016, 0.157, 0.017],
          [0.103, 2.977, 0.163, 0.014],
          [0.088, 2.924, 0.196, 0.021],
          [0.052, 2.904, 0.25, 0.018],
          [0.015, 2.905, 0.273, 0.014]
        ],
        k
      ),
      ivory,
      7
    );
  }
  sweep(
    a,
    [
      [-0.049, 2.915, 0.254, 0.015],
      [0, 2.903, 0.277, 0.016],
      [0.049, 2.915, 0.254, 0.015]
    ],
    ivory,
    7
  );
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.0113,
      bow = Math.abs(i) / 4;
    a.ball(x, 2.938 + 0.004 * bow, 0.271 - 0.023 * bow * bow, 0.0057, 0.009, 0.006, enamel, 6);
    a.ball(x * 0.965, 2.925 + 0.004 * bow, 0.268 - 0.022 * bow * bow, 0.0056, 0.006, 0.005, enamel, 6);
  }
  sweep(
    a,
    [
      [0, 3.075, 0.26, 0.008],
      [0, 3.036, 0.273, 0.008],
      [0.002, 3.009, 0.274, 0.005]
    ],
    ivory,
    6
  );
}
function spine(a: Builder) {
  sweep(
    a,
    [
      [0, 2.029, 0.123, 0.026],
      [0, 2.192, 0.107, 0.026],
      [0, 2.382, 0.078, 0.021],
      [0, 2.563, 0.09, 0.02],
      [0, 2.704, 0.118, 0.016],
      [0, 2.895, 0.116, 0.014]
    ],
    cartilage,
    8
  );
  for (let i = 0; i < 24; i++) {
    const lumbar = i < 5,
      cervical = i >= 17,
      y = lumbar ? 2.04 + i * 0.039 : cervical ? 2.679 + (i - 17) * 0.0345 : 2.231 + (i - 5) * 0.0379;
    const r = lumbar ? 0.045 - i * 0.0011 : cervical ? 0.025 - (i - 17) * 0.00085 : 0.037 - (i - 5) * 0.00068;
    const z = 0.101 + 0.023 * Math.cos((y - 2.04) * 8.2),
      h = lumbar ? 0.034 : cervical ? 0.025 : 0.03;
    a.ball(0, y, z, r * 1.12, h * 0.66, r * 0.88, ivory, 8);
    a.ball(0, y - h * 0.65, z, r * 0.91, 0.0047, r * 0.76, cartilage, 7);
    for (const k of [-1, 1])
      a.rod(
        [k * r * 0.58, y + 0.001, z - 0.01],
        [k * r * 1.59, y + 0.009, z - 0.029],
        r * 0.25,
        warm,
        r * 0.17,
        5
      );
    a.rod([0, y + 0.002, z - 0.013], [0, y - 0.012, z - 0.052], r * 0.31, warm, r * 0.1, 5);
  }
  a.torus(0, 2.897, 0.118, 0.026, 0.007, ivory, Math.PI / 2);
}
function ribcage(a: Builder) {
  for (const k of [-1, 1]) {
    const blade = sideOutline(
      [
        [0.23, 0.105],
        [0.299, 0.073],
        [0.274, 0.008],
        [0.197, -0.106],
        [0.162, -0.117],
        [0.143, -0.071],
        [0.173, 0.036]
      ],
      k,
      0,
      2.575
    );
    plaque(a, blade, [], 0.047, 0.016, 0.005, warm);
    sweep(
      a,
      mirror(
        [
          [0.023, 2.648, 0.202, 0.014],
          [0.087, 2.674, 0.195, 0.014],
          [0.156, 2.69, 0.153, 0.012],
          [0.24, 2.696, 0.127, 0.011],
          [0.291, 2.682, 0.119, 0.014],
          [0.309, 2.672, 0.122, 0.012]
        ],
        k
      ),
      ivory,
      8
    );
    for (let i = 0; i < 12; i++) {
      const t = i / 11,
        y = 2.649 - i * 0.035,
        width = 0.135 + 0.158 * Math.sin(Math.PI * (0.085 + t * 0.82)),
        r = 0.0109 - 0.0033 * t;
      const start: Section[] = [
        [0.031, y, 0.102, r * 0.75],
        [width * 0.35, y + 0.009, 0.073, r],
        [width * 0.73, y - 0.006, 0.066, r],
        [width * 0.95, y - 0.039, 0.09, r],
        [width, y - 0.074, 0.136, r],
        [width * 0.91, y - 0.101, 0.19, r],
        [width * (i > 9 ? 0.64 : 0.68), y - 0.116, 0.219, r * 0.83]
      ];
      if (i < 10) start.push([width * 0.44, y - 0.131, 0.239, r * 0.81]);
      else start.push([width * 0.53, y - 0.127, 0.219, r * 0.41]);
      sweep(a, mirror(start, k), ivory, 6);
      if (i < 10) {
        const endY = i < 7 ? 2.621 - i * 0.049 : 2.332 - (i - 7) * 0.011;
        sweep(
          a,
          mirror(
            [
              [width * 0.44, y - 0.131, 0.239, r * 0.8],
              [width * 0.3, y - 0.128, 0.25, r * 0.81],
              [0.057 + (i < 7 ? 0 : (i - 6) * 0.02), endY - 0.025, 0.263, r * 0.78],
              [0.022 + (i < 7 ? 0 : (i - 6) * 0.021), endY, 0.265, r * 0.59]
            ],
            k
          ),
          cartilage,
          6
        );
      }
    }
  }
  plaque(
    a,
    [
      [-0.037, 2.661],
      [-0.018, 2.655],
      [0, 2.645],
      [0.018, 2.655],
      [0.037, 2.661],
      [0.045, 2.625],
      [0.021, 2.594],
      [0.021, 2.437],
      [0.028, 2.392],
      [0.014, 2.337],
      [0, 2.294],
      [-0.009, 2.32],
      [-0.02, 2.385],
      [-0.017, 2.467],
      [-0.022, 2.594],
      [-0.045, 2.625]
    ],
    [],
    0.246,
    0.021,
    0.004
  );
  for (let i = 0; i < 3; i++)
    a.rod([-0.017, 2.53 - i * 0.057, 0.271], [0.017, 2.53 - i * 0.057, 0.271], 0.0021, warm, undefined, 5);
}
function pelvis(a: Builder) {
  for (const k of [-1, 1]) {
    const wing = sideOutline(
      [
        [0.013, 0.062],
        [0.055, 0.108],
        [0.124, 0.15],
        [0.181, 0.155],
        [0.22, 0.133],
        [0.235, 0.102],
        [0.221, 0.066],
        [0.199, 0.031],
        [0.192, 0.005],
        [0.174, -0.023],
        [0.158, -0.067],
        [0.138, -0.111],
        [0.095, -0.128],
        [0.049, -0.103],
        [0.01, -0.078],
        [0.007, -0.048],
        [0.042, -0.018],
        [0.061, 0.005],
        [0.039, 0.035]
      ],
      k,
      0,
      1.983
    );
    plaque(
      a,
      wing,
      [oval(k * 0.097, 1.918, 0.049, 0.028, k * 0.47)],
      0.119,
      0.056,
      0.009,
      ivory,
      (x, y) => -0.2 * Math.abs(x) + 0.16 * (2 - y)
    );
    sweep(
      a,
      mirror(
        [
          [0.062, 2.091, 0.13, 0.011],
          [0.135, 2.135, 0.125, 0.014],
          [0.181, 2.134, 0.115, 0.015],
          [0.214, 2.114, 0.112, 0.01]
        ],
        k
      ),
      ivory,
      7
    );
    a.ball(k * 0.166, 1.952, 0.162, 0.043, 0.039, 0.021, warm, 9);
  }
  plaque(
    a,
    [
      [-0.045, 2.06],
      [0.045, 2.06],
      [0.06, 2.009],
      [0.043, 1.975],
      [0.02, 1.946],
      [0.001, 1.923],
      [-0.03, 1.959],
      [-0.05, 2.005]
    ],
    [],
    0.091,
    0.051,
    0.007,
    warm
  );
  for (const k of [-1, 1])
    for (let i = 0; i < 3; i++)
      a.ball(k * (0.028 - i * 0.006), 2.027 - i * 0.03, 0.15, 0.0053, 0.0068, 0.0037, cavity, 6);
  a.rod([-0.018, 1.914, 0.197], [0.018, 1.914, 0.197], 0.0085, cartilage, undefined, 6);
}
function humerus(a: Builder, k: number) {
  sweep(
    a,
    mirror(
      [
        [0.326, 2.675, 0.137, 0.031, 0.03],
        [0.343, 2.663, 0.139, 0.053, 0.045],
        [0.359, 2.626, 0.14, 0.04],
        [0.37, 2.555, 0.146, 0.027],
        [0.387, 2.438, 0.153, 0.022, 0.021],
        [0.4, 2.35, 0.156, 0.022],
        [0.412, 2.267, 0.148, 0.027],
        [0.416, 2.224, 0.153, 0.044, 0.03],
        [0.415, 2.203, 0.157, 0.035, 0.024]
      ],
      k
    ),
    ivory,
    9
  );
  a.ball(k * 0.328, 2.662, 0.131, 0.043, 0.043, 0.041, ivory, 10);
  a.ball(k * 0.371, 2.642, 0.156, 0.022, 0.032, 0.021, warm, 8);
  a.ball(k * 0.394, 2.209, 0.156, 0.028, 0.025, 0.025, ivory, 9);
  a.ball(k * 0.435, 2.208, 0.155, 0.02, 0.023, 0.022, ivory, 8);
}
function forearm(a: Builder, k: number) {
  sweep(
    a,
    mirror(
      [
        [0.398, 2.221, 0.127, 0.019],
        [0.405, 2.198, 0.138, 0.026],
        [0.405, 2.172, 0.158, 0.024],
        [0.413, 2.126, 0.157, 0.017],
        [0.434, 2.008, 0.161, 0.011],
        [0.45, 1.897, 0.167, 0.01],
        [0.466, 1.793, 0.175, 0.015],
        [0.471, 1.776, 0.177, 0.01]
      ],
      k
    ),
    ivory,
    8
  );
  sweep(
    a,
    mirror(
      [
        [0.438, 2.194, 0.169, 0.019, 0.016],
        [0.438, 2.179, 0.17, 0.019, 0.018],
        [0.439, 2.163, 0.169, 0.011],
        [0.443, 2.133, 0.164, 0.016],
        [0.461, 2.055, 0.156, 0.014],
        [0.474, 1.977, 0.164, 0.012],
        [0.486, 1.899, 0.172, 0.014],
        [0.504, 1.797, 0.175, 0.025, 0.018],
        [0.51, 1.772, 0.173, 0.019, 0.016],
        [0.517, 1.763, 0.176, 0.008]
      ],
      k
    ),
    ivory,
    8
  );
}
function femur(a: Builder, k: number) {
  sweep(
    a,
    mirror(
      [
        [0.155, 1.951, 0.167, 0.034],
        [0.159, 1.937, 0.177, 0.044],
        [0.182, 1.913, 0.176, 0.026],
        [0.205, 1.888, 0.168, 0.034],
        [0.202, 1.84, 0.167, 0.039],
        [0.187, 1.756, 0.162, 0.031],
        [0.162, 1.605, 0.184, 0.026],
        [0.143, 1.452, 0.176, 0.028],
        [0.137, 1.359, 0.159, 0.036],
        [0.135, 1.316, 0.151, 0.055, 0.043],
        [0.135, 1.291, 0.155, 0.043, 0.038]
      ],
      k
    ),
    ivory,
    10
  );
  a.ball(k * 0.213, 1.889, 0.153, 0.035, 0.046, 0.032, warm, 9);
  for (const o of [-1, 1]) a.ball(k * 0.135 + o * 0.029, 1.301, 0.144, 0.029, 0.035, 0.038, ivory, 9);
  a.ball(k * 0.135, 1.311, 0.195, 0.028, 0.032, 0.013, enamel, 8);
}
function shin(a: Builder, k: number) {
  sweep(
    a,
    mirror(
      [
        [0.136, 1.272, 0.155, 0.048, 0.037],
        [0.139, 1.245, 0.165, 0.042],
        [0.141, 1.207, 0.173, 0.03],
        [0.146, 1.133, 0.177, 0.029, 0.024],
        [0.152, 1.03, 0.168, 0.022],
        [0.161, 0.871, 0.152, 0.018],
        [0.168, 0.725, 0.15, 0.021],
        [0.169, 0.665, 0.156, 0.03, 0.025],
        [0.153, 0.641, 0.16, 0.019],
        [0.143, 0.635, 0.164, 0.01]
      ],
      k
    ),
    ivory,
    9
  );
  sweep(
    a,
    mirror(
      [
        [0.184, 1.239, 0.132, 0.017],
        [0.185, 1.222, 0.136, 0.017],
        [0.18, 1.189, 0.141, 0.01],
        [0.181, 1.061, 0.147, 0.008],
        [0.194, 0.87, 0.144, 0.008],
        [0.203, 0.722, 0.15, 0.01],
        [0.207, 0.652, 0.152, 0.017],
        [0.202, 0.628, 0.156, 0.01]
      ],
      k
    ),
    warm,
    7
  );
  sweep(
    a,
    mirror(
      [
        [0.137, 1.232, 0.196, 0.01],
        [0.146, 1.19, 0.199, 0.012],
        [0.15, 1.079, 0.192, 0.006],
        [0.158, 0.938, 0.175, 0.003]
      ],
      k
    ),
    ivory,
    6
  );
}
function handsAndFeet(a: Builder) {
  for (const k of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const col = i % 4,
        row = Math.floor(i / 4);
      a.ball(
        k * (0.464 + col * 0.014),
        1.746 - row * 0.017,
        0.174 + (col % 2) * 0.005,
        0.012,
        0.011,
        0.01,
        ivory,
        6
      );
    }
    for (let i = 0; i < 5; i++) {
      const thumb = i === 4,
        x = 0.464 + i * 0.015,
        startY = 1.724 + (thumb ? 0.014 : 0),
        len = [0.175, 0.198, 0.21, 0.194, 0.115][i];
      const dx = [-0.019, -0.008, 0.008, 0.025, 0.07][i],
        dy = len * (thumb ? 0.66 : 1),
        f = thumb ? 0.47 : 0.39;
      sweep(
        a,
        mirror(
          [
            [x, startY, 0.182, 0.0078],
            [x + dx * 0.38, startY - dy * f * 0.48, 0.188, 0.006],
            [x + dx * 0.6, startY - dy * f, 0.194, 0.009]
          ],
          k
        ),
        ivory,
        6
      );
      for (let j = 0; j < (thumb ? 2 : 3); j++) {
        const t = j / (thumb ? 2 : 3),
          u = (j + 1) / (thumb ? 2 : 3),
          off = 0.004;
        const point = (v: number, h: number): Section => [
          x + dx * (0.6 + 0.4 * v),
          startY - dy * (f + (1 - f) * v) - h,
          0.194 + 0.017 * v,
          0.0067 - v * 0.0027
        ];
        sweep(a, mirror([point(t, off), point((t + u) / 2, 0), point(u, -0.001)], k), ivory, 5);
      }
    }
    a.ball(k * 0.173, 0.6, 0.147, 0.044, 0.047, 0.048, ivory, 8);
    a.ball(k * 0.179, 0.566, 0.115, 0.047, 0.034, 0.063, warm, 8);
    for (let t = 0; t < 5; t++) {
      const x = 0.15 + t * 0.017,
        dx = 0.025 + (t - 2) * 0.009,
        toeZ = 0.368 - t * 0.014;
      sweep(
        a,
        mirror(
          [
            [x, 0.574, 0.162, 0.015],
            [x + dx * 0.3, 0.56, 0.207, 0.013],
            [x + dx * 0.64, 0.533, 0.254, 0.009],
            [x + dx, 0.529, toeZ - 0.065, 0.014]
          ],
          k
        ),
        ivory,
        6
      );
      sweep(
        a,
        mirror(
          [
            [x + dx, 0.527, toeZ - 0.058, 0.011],
            [x + dx + 0.008, 0.522, toeZ - 0.031, 0.01],
            [x + dx + 0.013, 0.519, toeZ, 0.007]
          ],
          k
        ),
        ivory,
        6
      );
    }
  }
}
export type Bones =
  | 'spine'
  | 'pelvis'
  | 'ribcage'
  | 'skull'
  | 'rightHumerus'
  | 'leftHumerus'
  | 'rightForearm'
  | 'leftForearm'
  | 'rightFemur'
  | 'leftFemur'
  | 'rightShin'
  | 'leftShin';
const models: Record<Bones, (a: Builder) => void> = {
  spine,
  pelvis,
  ribcage,
  skull,
  rightHumerus: (a) => humerus(a, -1),
  leftHumerus: (a) => humerus(a, 1),
  rightForearm: (a) => forearm(a, -1),
  leftForearm: (a) => forearm(a, 1),
  rightFemur: (a) => femur(a, -1),
  leftFemur: (a) => femur(a, 1),
  rightShin: (a) => shin(a, -1),
  leftShin: (a) => shin(a, 1)
};
export function drawBones(a: Builder, which: Bones | 'fixed') {
  if (which === 'fixed') handsAndFeet(a);
  else models[which](a);
}
