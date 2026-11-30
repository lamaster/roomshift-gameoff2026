import * as T from 'three';
import type { Builder } from '../../src/geometry';
import type { Craft, XYZ } from '../../src/objects/types';
import { random } from '../../src/materials';
import { finish, place, ribbon, tau } from '../era-craft';
import { gardenLayouts, pathMasks, pitch, rackNames, walkingDirections } from './trellis-layout';
import { chapterKeyLength, drawWardKey } from './ward-key';

const iron = 'trellisWrought',
  bronze = 'trellisCast',
  gold = 'trellisPolish',
  slate = 'trellisSlate',
  cream = 'trellisLimestone';
const gravel = 'trellisGravel',
  clay = 'trellisClay',
  soil = 'trellisSoil',
  leaves = 'trellisLeaves';
const enamel = 'trellisOxblood',
  lit = 'trellisSignal',
  glass = 'trellisGlass',
  glassDark = 'trellisGlassDark';
const yokeHeight = 0.48,
  half = pitch / 2,
  curb = 0.256;
export const archPoint: XYZ = [pitch, 0.75, 0];
export const gatePivot: XYZ = [-pitch - 0.45, 0.31, -2.24];
export const keyPoint: XYZ = [-pitch, 1.15, -2.45];
export const latchPoint: XYZ = [-pitch + 0.22, 0.93, -2.19];
export const winches: XYZ[] = [
  [-3.35, 0.74, -pitch - 0.34],
  [3.34, 0.74, pitch - 0.32],
  [0.71, 0.74, 3.15]
];
const gripHomes: XYZ[] = [
  [-2.64, yokeHeight, -pitch - 0.52],
  [1.03, yokeHeight, pitch + 0.51],
  [0.51, yokeHeight, 1.01]
];
const rackAxis = (i: number): XYZ => (i === 2 ? [0, 0, 1] : [1, 0, 0]);
export function gripPoint(i: number, offset: number): XYZ {
  const base = gripHomes[i],
    axis = rackAxis(i);
  return [base[0] + axis[0] * pitch * offset, base[1], base[2] + axis[2] * pitch * offset];
}

function finishes(a: Builder) {
  finish(a, iron, '#534a58', 0.46, 0.57, 0.025);
  finish(a, bronze, '#a47c5e', 0.48, 0.44, 0.055);
  finish(a, gold, '#e6bc76', 0.66, 0.36, 0.14);
  finish(a, slate, '#5c6076', 0.14, 0.72, 0.045);
  finish(a, cream, '#dcc6a8', 0.06, 0.78, 0.08);
  finish(a, clay, '#b77861', 0.14, 0.64, 0.045);
  finish(a, soil, '#594151', 0.02, 0.96);
  finish(a, enamel, '#a1495f', 0.18, 0.47, 0.085);
  finish(a, lit, '#ffe09c', 0.11, 0.42, 0.46);
  finish(a, glass, '#f3b36a', 0.1, 0.34, 0.31);
  finish(a, glassDark, '#73657f', 0.19, 0.36, 0.06);
  finish(a, leaves, '#ffffff', 0.02, 0.83, 0.066).side = T.DoubleSide;
  const material = a.canvasMat(
    gravel,
    112,
    112,
    (c, w, h) => {
      const rng = random(1861);
      c.fillStyle = '#ccbda7';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1250; i++) {
        const x = rng() * w,
          y = rng() * h;
        c.fillStyle = ['#aa9987', '#dfd3bb', '#c2ac99', '#e5d9bf', '#bca998'][i % 5];
        c.fillRect(x, y, 0.5 + rng() * 2, 0.6 + rng() * 1.2);
      }
    },
    { roughness: 0.89 }
  );
  material.userData.glow = 0.075;
}

function planterFoliage(a: Builder, tile: number) {
  const rng = random(1883 + tile * 17),
    verts: number[] = [],
    cols: number[] = [],
    indices: number[] = [];
  const palette = [
    ['#64465d', '#aa6875', '#ecb3a8'],
    ['#61546f', '#ad899d', '#dbafdb'],
    ['#76564d', '#b67e69', '#efd0a1'],
    ['#695468', '#a97785', '#e6b6c5']
  ];
  const [base, tip, flower] = palette[tile % 4].map((c) => new T.Color(c));
  const high = tip.clone().lerp(new T.Color('#e9cbac'), 0.35),
    flame = new T.Color('#edbc75');
  const vertex = (x: number, y: number, z: number, color: T.Color) => {
    verts.push(x, y, z);
    cols.push(color.r, color.g, color.b);
    return verts.length / 3 - 1;
  };
  function blade(
    x: number,
    y: number,
    z: number,
    angle: number,
    span: number,
    rise: number,
    width: number,
    stem: T.Color,
    light: T.Color
  ) {
    const dx = Math.cos(angle),
      dz = Math.sin(angle),
      mx = x + dx * span * 0.51,
      mz = z + dz * span * 0.51,
      my = y + 0.64 * rise;
    const index = vertex(x, y, z, stem);
    vertex(mx - dz * width, my, mz + dx * width, stem);
    vertex(mx, my + width * 0.38, mz, light);
    vertex(mx + dz * width, my, mz - dx * width, stem);
    vertex(x + dx * span, y + rise, z + dz * span, light);
    indices.push(
      index,
      index + 1,
      index + 2,
      index,
      index + 2,
      index + 3,
      index + 1,
      index + 4,
      index + 2,
      index + 2,
      index + 4,
      index + 3
    );
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const cx = sx * 0.463,
        cz = sz * 0.463,
        seed = tile + Number(sx > 0) * 2 + Number(sz > 0);
      a.box(cx, 0.202, cz, 0.342, 0.129, 0.342, clay);
      a.box(cx, 0.268, cz, 0.369, 0.036, 0.369, bronze);
      a.box(cx, 0.287, cz, 0.334, 0.009, 0.334, soil);
      for (let stem = 0; stem < 5; stem++) {
        const t = stem * 2.4 + seed * 0.29,
          rad = stem === 0 ? 0 : 0.09;
        const x = cx + Math.cos(t) * rad,
          z = cz + Math.sin(t) * rad,
          h = 0.37 + 0.072 * rng();
        for (let k = 0; k < 6; k++) {
          const angle = t + (k * tau) / 6;
          blade(x, 0.285, z, angle, 0.08 + 0.072 * rng(), h - 0.283 + rng() * 0.05, 0.04, base, tip);
          blade(x, h - 0.07, z, angle + 0.4, 0.044 + 0.038 * rng(), 0.075, 0.027, tip, high);
        }
        if ((stem + seed) % 3 !== 1) continue;
        const y = h + 0.037 + 0.027 * rng();
        for (let petal = 0; petal < 5; petal++)
          blade(x, y - 0.014, z, (petal * tau) / 5 + seed, 0.037, 0.023, 0.02, tip, flower);
        const i = vertex(x - 0.01, y + 0.006, z - 0.01, flame);
        vertex(x + 0.014, y + 0.013, z - 0.003, flame);
        vertex(x - 0.002, y + 0.012, z + 0.014, flame);
        indices.push(i, i + 2, i + 1);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  a.add(g, leaves, new T.Matrix4());
}

function tileBed(a: Builder, id: number) {
  const mask = pathMasks[id];
  a.box(0, 0.078, 0, pitch - 0.03, 0.094, pitch - 0.03, iron);
  a.box(0, 0.122, 0, pitch - 0.043, 0.041, pitch - 0.043, slate);
  a.box(0, 0.147, 0, curb * 2, 0.034, curb * 2, gravel);
  for (const [i, dir] of walkingDirections.entries()) {
    const open = (dir.out & mask) !== 0;
    place(a, [0, 0, 0], (-i * Math.PI) / 2, () => {
      if (open) {
        const span = half - curb - 0.012;
        a.box(0, 0.147, -curb - span / 2, curb * 2, 0.034, span, gravel);
        for (const side of [-1, 1])
          a.box(side * (curb + 0.02), 0.162, -curb - span / 2, 0.036, 0.058, span, cream);
      } else {
        a.box(0, 0.188, -0.49, 0.612, 0.12, 0.238, clay);
        a.box(0, 0.25, -0.49, 0.628, 0.037, 0.257, bronze);
        a.box(0, 0.267, -0.49, 0.529, 0.015, 0.166, soil);
        for (const side of [-1, 1]) {
          a.rod([side * 0.292, 0.22, -0.51], [side * 0.292, 0.552, -0.51], 0.02, iron, undefined, 7);
          a.ball(side * 0.292, 0.573, -0.51, 0.037, 0.05, 0.037, gold, 7);
        }
        for (const h of [0.344, 0.509]) a.rod([-0.292, h, -0.51], [0.292, h, -0.51], 0.014, iron, undefined, 6);
        for (let k = 0; k < 3; k++) {
          const end = -0.292 + (k + 1) * 0.195,
            start = end - 0.195;
          a.rod([start, 0.339, -0.51], [end, 0.508, -0.51], 0.01, bronze, undefined, 5);
          a.rod([start, 0.508, -0.51], [end, 0.339, -0.51], 0.01, bronze, undefined, 5);
        }
      }
    });
  }
  planterFoliage(a, id);
}

function wheel(a: Builder, x: number, y: number, z: number, r: number, mat: string) {
  a.torus(x, y, z, r, r * 0.095, mat, -Math.PI / 2);
  for (let k = 0; k < 5; k++) {
    const t = (k * tau) / 5;
    a.rod([x, y, z], [x + r * Math.sin(t), y, z + r * Math.cos(t)], r * 0.055, mat, r * 0.069, 7);
  }
  a.cyl(x, y, z, r * 0.19, r * 0.21, r * 0.25, bronze, 9);
}
function rails(a: Builder) {
  for (let rack = 0; rack < 3; rack++) {
    const offset = rack === 2 ? 0 : rack === 0 ? -pitch : pitch;
    const origin: XYZ = rack === 2 ? [0, 0, 0] : [0, 0, offset];
    place(a, origin, rack === 2 ? -Math.PI / 2 : 0, () => {
      for (let i = -7; i <= 7; i++) a.box(i * 0.43, 0.021, 0, 0.115, 0.04, 0.99, slate);
      for (const side of [-1, 1]) {
        a.box(0, 0.045, side * 0.366, 6.68, 0.044, 0.068, iron);
        a.box(0, 0.069, side * 0.366, 6.7, 0.014, 0.047, bronze);
      }
      for (const side of [-1, 1]) a.box(side * 3.3, 0.114, 0, 0.104, 0.139, 0.91, bronze);
    });
  }
}
function latchWheel(a: Builder, rack: number) {
  const [x, y, z] = winches[rack],
    orientation = rack === 2 ? Math.PI / 2 : 0;
  place(a, [x, 0, z], orientation, () => {
    a.lathe(
      0,
      0.008,
      0,
      [
        [0, 0],
        [0.16, 0],
        [0.17, 0.032],
        [0.143, 0.055],
        [0.09, 0.074],
        [0.067, 0.15],
        [0.065, 0.45],
        [0.095, 0.5],
        [0.09, 0.54]
      ],
      iron,
      12
    );
    a.cyl(0, 0.506, 0, 0.093, 0.079, 0.045, bronze, 12);
    a.rod([0, 0.504, 0], [0, y - 0.026, 0], 0.046, gold, 0.043, 8);
    wheel(a, 0, y, 0, 0.184, gold);
    a.ball(0.135, y + 0.035, 0.1, 0.049, 0.057, 0.049, enamel, 8);
    for (const sign of [-1, 1]) {
      a.rod([sign * 0.134, 0.057, 0], [sign * 0.067, 0.314, 0], 0.019, bronze, undefined, 7);
      a.ball(sign * 0.107, 0.082, 0, 0.023, 0.025, 0.023, gold, 6);
    }
  });
}
function grip(a: Builder, rack: number) {
  const p = gripPoint(rack, 0);
  place(a, [p[0], 0, p[2]], rack === 2 ? -Math.PI / 2 : 0, () => {
    for (const s of [-1, 1]) {
      a.box(s * 0.169, 0.17, 0, 0.082, 0.058, 0.108, bronze);
      ribbon(
        a,
        [
          [s * 0.169, 0.162, 0],
          [s * 0.184, 0.255, 0],
          [s * 0.158, 0.407, 0],
          [s * 0.12, yokeHeight, 0]
        ],
        0.025,
        gold
      );
    }
    a.rod([-0.117, yokeHeight, 0], [0.117, yokeHeight, 0], 0.044, enamel, undefined, 9);
    a.rod([-0.143, yokeHeight, 0], [-0.105, yokeHeight, 0], 0.046, gold, undefined, 9);
    a.rod([0.105, yokeHeight, 0], [0.143, yokeHeight, 0], 0.046, gold, undefined, 9);
  });
}

function lampCart(a: Builder) {
  place(a, [-pitch, 0, 0], 0, () => {
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        a.cyl(sx * 0.152, 0.231, sz * 0.12, 0.071, 0.071, 0.048, iron, 10, 0, 0, Math.PI / 2);
        a.cyl(sx * 0.178, 0.231, sz * 0.12, 0.025, 0.025, 0.012, gold, 8, 0, 0, Math.PI / 2);
      }
    a.box(0, 0.281, 0, 0.284, 0.072, 0.369, enamel);
    a.box(0, 0.317, 0, 0.302, 0.026, 0.377, bronze);
    a.lathe(
      0,
      0.325,
      0,
      [
        [0, 0],
        [0.107, 0],
        [0.116, 0.03],
        [0.091, 0.054],
        [0.061, 0.064],
        [0.053, 0.111],
        [0.115, 0.125],
        [0.113, 0.152],
        [0.082, 0.16]
      ],
      gold,
      10
    );
    a.lathe(
      0,
      0.478,
      0,
      [
        [0.069, 0],
        [0.095, 0.063],
        [0.1, 0.153],
        [0.076, 0.202]
      ],
      glass,
      8
    );
    for (let k = 0; k < 4; k++) {
      const t = ((k + 0.5) * tau) / 4;
      a.rod(
        [0.073 * Math.cos(t), 0.466, 0.073 * Math.sin(t)],
        [0.093 * Math.cos(t), 0.689, 0.093 * Math.sin(t)],
        0.012,
        bronze,
        undefined,
        6
      );
    }
    a.lathe(
      0,
      0.673,
      0,
      [
        [0.081, 0],
        [0.113, 0.012],
        [0.11, 0.034],
        [0.078, 0.053],
        [0.039, 0.086],
        [0.028, 0.124],
        [0.041, 0.13]
      ],
      bronze,
      10
    );
    a.torus(0, 0.827, 0, 0.061, 0.011, gold);
    for (const side of [-1, 1])
      ribbon(
        a,
        [
          [side * 0.106, 0.309, 0.153],
          [side * 0.124, 0.363, 0.217],
          [side * 0.09, 0.443, 0.224]
        ],
        0.012,
        bronze,
        6
      );
    a.rod([-0.09, 0.443, 0.224], [0.09, 0.443, 0.224], 0.019, 'gardenWoodCut', undefined, 7);
  });
}

function milestoneArch(a: Builder) {
  const x = pitch + 0.03;
  for (const sign of [-1, 1]) {
    const z = sign * 0.37;
    a.lathe(
      x,
      0,
      z,
      [
        [0, 0],
        [0.1, 0],
        [0.1, 0.04],
        [0.069, 0.081],
        [0.047, 0.13],
        [0.043, 0.75],
        [0.062, 0.8]
      ],
      iron,
      8
    );
    a.cyl(x, 0.733, z, 0.062, 0.056, 0.075, gold, 9);
  }
  const curve: XYZ[] = Array.from({ length: 13 }, (_, i) => {
    const t = (i * Math.PI) / 12;
    return [x, 0.806 + 0.365 * Math.sin(t), 0.371 * Math.cos(t)];
  });
  ribbon(a, curve, 0.037, bronze, 8);
  a.rod([x, 1.034, 0], [x, 1.182, 0], 0.02, gold, undefined, 7);
  for (const z of [-0.322, 0.322]) a.ball(x, 0.948, z, 0.049, 0.061, 0.05, enamel, 7);
  a.box(x, 0.173, 0, 0.311, 0.018, 0.362, bronze);
  a.box(x, 0.186, 0, 0.26, 0.009, 0.311, clay);
}
function handBell(a: Builder) {
  a.lathe(
    pitch + 0.03,
    0.814,
    0.002,
    [
      [0.135, 0],
      [0.134, 0.019],
      [0.106, 0.037],
      [0.075, 0.086],
      [0.058, 0.145],
      [0.033, 0.167],
      [0.022, 0.175]
    ],
    gold,
    14
  );
  a.ball(pitch + 0.03, 0.809, 0.002, 0.027, 0.034, 0.027, bronze, 7);
}
function gate(a: Builder) {
  const [x, , z] = gatePivot,
    middle = x + 0.45;
  a.box(middle, 0.073, z - 0.064, 1.13, 0.11, 0.59, slate);
  a.box(middle, 0.143, z - 0.084, 1.07, 0.046, 0.5, cream);
  a.box(middle, 0.76, z - 0.331, 0.85, 1.07, 0.074, enamel);
  a.box(middle, 0.79, z - 0.285, 0.69, 0.84, 0.022, iron);
  for (const side of [-1, 1]) {
    const px = middle + side * 0.463;
    a.lathe(
      px,
      0.132,
      z,
      [
        [0.111, 0],
        [0.116, 0.038],
        [0.085, 0.082],
        [0.053, 0.121],
        [0.046, 0.935],
        [0.072, 0.975],
        [0.067, 1.027],
        [0.044, 1.063]
      ],
      iron,
      10
    );
    a.cyl(px, 0.987, z, 0.064, 0.06, 0.045, gold, 10);
    a.ball(px, 1.25, z, 0.059, 0.096, 0.059, gold, 8);
    a.rod([px, 0.24, z - 0.025], [px, 1.04, z - 0.284], 0.029, bronze, undefined, 7);
  }
  const crown: XYZ[] = Array.from({ length: 15 }, (_, i) => {
    const t = (i * Math.PI) / 14;
    return [middle + 0.46 * Math.cos(t), 1.157 + 0.447 * Math.sin(t), z - 0.068];
  });
  ribbon(a, crown, 0.043, bronze, 8);
  a.rod([middle, 1.365, z - 0.296], [middle, 1.388, z - 0.165], 0.022, gold, undefined, 8);
  a.rod([middle, 1.388, z - 0.165], [middle, 1.426, z - 0.165], 0.014, gold, undefined, 7);
  for (const y of [0.38, 0.97]) a.cyl(x, y, z, 0.07, 0.07, 0.077, bronze, 9);
}
function gateLeaf(a: Builder) {
  const [x, , z] = gatePivot,
    w = 0.86;
  for (const y of [0.293, 1.075]) a.rod([x, y, z], [x + w, y, z], 0.028, bronze, undefined, 8);
  for (const offset of [0.026, 0.216, 0.43, 0.644, 0.834]) {
    const cap = 1.14 + 0.104 * Math.sin((Math.PI * offset) / w);
    a.rod([x + offset, 0.281, z], [x + offset, cap, z], 0.019, iron, undefined, 7);
    a.ball(x + offset, cap + 0.025, z, 0.034, 0.049, 0.034, gold, 7);
  }
  for (const offset of [0.11, 0.32, 0.53, 0.74]) {
    ribbon(
      a,
      [
        [x + offset - 0.088, 0.616, z],
        [x + offset, 0.818, z],
        [x + offset + 0.088, 0.616, z],
        [x + offset, 0.415, z],
        [x + offset - 0.088, 0.616, z]
      ],
      0.01,
      bronze,
      6
    );
  }
}
function thumbLatch(a: Builder) {
  const [x, y, z] = latchPoint;
  a.box(x, y, z - 0.029, 0.225, 0.097, 0.059, iron);
  a.rod([x - 0.13, y, z + 0.013], [x + 0.146, y, z + 0.013], 0.024, bronze, undefined, 8);
  a.rod([x, y, z + 0.011], [x, y + 0.074, z + 0.057], 0.022, gold, undefined, 8);
  a.ball(x, y + 0.096, z + 0.06, 0.037, 0.042, 0.038, gold, 8);
}

export function buildTrellis({ a, part }: Craft) {
  finishes(a);
  part('support', () => {
    rails(a);
    milestoneArch(a);
    gate(a);
  });
  for (const [tile, [x, z]] of gardenLayouts[0].places.entries()) {
    part('bed' + tile, () => place(a, [x * pitch, 0, z * pitch], 0, () => tileBed(a, tile)));
  }
  rackNames.forEach((id, i) => {
    part(id, () => latchWheel(a, i));
    part(id + 'Grip', () => grip(a, i));
  });
  part('lampCart', () => lampCart(a));
  part('garden-bell', () => handBell(a));
  part('arch-light', () => a.ball(pitch + 0.03, 1.24, 0, 0.087, 0.112, 0.079, lit, 9));
  part('arch-shade', () => a.ball(pitch + 0.03, 1.24, 0, 0.087, 0.112, 0.079, glassDark, 9));
  part('gate-light', () => a.ball(-pitch, 1.664, gatePivot[2] - 0.074, 0.076, 0.092, 0.067, lit, 9));
  part('gate-shade', () => a.ball(-pitch, 1.664, gatePivot[2] - 0.074, 0.076, 0.092, 0.067, glassDark, 9));
  part('gateLeaf', () => gateLeaf(a));
  part('gateLatch', () => thumbLatch(a));
  for (const [i, d] of walkingDirections.entries()) {
    part(d.id, () =>
      place(a, [0, 0.169, 0], (-Math.PI / 2) * i, () => {
        a.cyl(0, 0.012, 0, 0.113, 0.112, 0.019, bronze, 8);
        for (const side of [-1, 1])
          a.rod([side * 0.059, 0.031, 0.031], [0, 0.031, -0.049], 0.012, lit, undefined, 6);
      })
    );
  }
  part('reward-key', () => drawWardKey(a, keyPoint, chapterKeyLength.garden, -Math.PI / 2));
}
