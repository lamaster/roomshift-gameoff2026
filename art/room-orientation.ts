import type { RoomKey } from '../src/campaign';
import type { Builder } from '../src/geometry';
import { finish, place, ribbon, solid, tau, type Point2, type Point3 } from './era-craft';
import { atlasPlate, postPavement, treadPlate } from './orientation-prints';
import { cloth } from './tailored-surface';
import { wing } from './wing-furnishings';

function wallAtlas(a: Builder) {
  a.canvasMat('library-world-plate', 414, 216, atlasPlate, { roughness: 0.89 });
  place(a, [-a.grid.halfExtent + 0.035, 2.27, -2.56], Math.PI / 2, () => {
    for (const x of [-1.27, 1.27]) {
      a.box(x, 0.91, 0.027, 0.11, 0.24, 0.061, wing.metal);
      a.rod([x, 0.96, 0.045], [x, 0.84, 0.166], 0.038, wing.edge, undefined, 8);
    }
    cloth(
      a,
      10,
      5,
      (u, v) => [
        (u - 0.5) * 2.98,
        (v - 0.5) * 1.7,
        0.172 + 0.042 * Math.sin(v * Math.PI) * (0.66 + 0.34 * Math.cos(u * tau))
      ],
      'library-world-plate'
    );
    for (const y of [-0.85, 0.85]) {
      a.cyl(0, y, 0.155, 0.059, 0.059, 3.14, wing.wood, 14, 0, 0, Math.PI / 2);
      for (const x of [-1.53, 1.53]) {
        a.cyl(x, y, 0.155, 0.073, 0.073, 0.074, wing.metal, 12, 0, 0, Math.PI / 2);
        a.ball(x * 1.056, y, 0.155, 0.085, 0.069, 0.069, wing.edge, 10);
      }
    }
  });
}

function libraryOak(a: Builder) {
  const start = a.parts.length;
  finish(a, 'library-ochre', '#d2ac6d', 0.18, 0.72);
  finish(a, 'library-leaf', '#e8cfa0', 0.24, 0.65);
  finish(a, 'library-vein', '#8a6550', 0.12, 0.77);
  const stem = new a.T.Shape();
  stem.moveTo(-1.65, 3.01);
  stem.bezierCurveTo(-0.59, 3.28, -0.25, 2.58, 0.56, 2.25);
  stem.bezierCurveTo(1.05, 2.03, 1.47, 1.9, 1.91, 1.87);
  stem.bezierCurveTo(1.35, 2.0, 0.94, 2.2, 0.6, 2.39);
  stem.bezierCurveTo(-0.17, 2.78, -0.65, 3.46, -1.65, 3.09);
  stem.closePath();
  const outline = (shape: InstanceType<Builder['T']['Shape']>): Point2[] =>
    shape.getPoints(6).map((p) => [p.x, p.y]);
  solid(a, outline(stem), 0, 0.031, 'library-ochre');
  const leaf = new a.T.Shape();
  leaf.moveTo(0, 0);
  leaf.quadraticCurveTo(0.12, 0.12, 0.22, 0.12);
  leaf.bezierCurveTo(0.2, 0.31, 0.28, 0.37, 0.38, 0.23);
  leaf.bezierCurveTo(0.41, 0.45, 0.54, 0.4, 0.55, 0.26);
  leaf.bezierCurveTo(0.65, 0.42, 0.78, 0.35, 0.73, 0.2);
  leaf.bezierCurveTo(0.85, 0.27, 0.96, 0.2, 0.87, 0.11);
  leaf.quadraticCurveTo(0.97, 0.09, 1.13, 0);
  leaf.quadraticCurveTo(0.99, -0.03, 0.91, -0.12);
  leaf.bezierCurveTo(0.93, -0.23, 0.79, -0.25, 0.73, -0.17);
  leaf.bezierCurveTo(0.8, -0.33, 0.63, -0.38, 0.56, -0.22);
  leaf.bezierCurveTo(0.52, -0.39, 0.38, -0.32, 0.37, -0.19);
  leaf.bezierCurveTo(0.29, -0.29, 0.2, -0.25, 0.2, -0.11);
  leaf.quadraticCurveTo(0.13, -0.1, 0, 0);
  const profile = outline(leaf);
  for (const [x, z, dx, dz] of [
    [-0.03, 2.63, 0.19, -1.59],
    [0.65, 2.29, 1.09, 1.01],
    [1.28, 2.01, 1.34, -0.59]
  ]) {
    const map = ([u, v]: Point2): Point2 => [x + u * dx - v * dz, z + u * dz + v * dx];
    solid(a, profile.map(map), 0.0004, 0.046, 'library-leaf');
    solid(
      a,
      (
        [
          [0.06, 0],
          [0.44, 0.037],
          [0.95, 0.01],
          [0.48, -0.018]
        ] as Point2[]
      ).map(map),
      0.043,
      0.013,
      'library-vein'
    );
  }
  const twig = new a.T.Shape();
  twig.moveTo(-0.91, 3.06);
  twig.bezierCurveTo(-0.87, 2.72, -1.1, 2.43, -1.21, 2.21);
  twig.lineTo(-1.15, 2.19);
  twig.bezierCurveTo(-0.97, 2.44, -0.78, 2.71, -0.8, 3.03);
  twig.closePath();
  solid(a, outline(twig), 0, 0.035, 'library-ochre');
  const nut = new a.T.Shape();
  nut.moveTo(-1.49, 2.04);
  nut.quadraticCurveTo(-1.69, 1.78, -1.59, 1.51);
  nut.quadraticCurveTo(-1.33, 1.5, -1.11, 1.85);
  nut.quadraticCurveTo(-1.25, 2.06, -1.49, 2.04);
  solid(a, outline(nut), 0.001, 0.053, 'library-leaf');
  const cup = new a.T.Shape();
  cup.moveTo(-1.55, 2.05);
  cup.quadraticCurveTo(-1.47, 2.37, -1.2, 2.25);
  cup.quadraticCurveTo(-0.97, 2.11, -1.08, 1.84);
  cup.quadraticCurveTo(-1.36, 1.9, -1.55, 2.05);
  solid(a, outline(cup), 0.001, 0.065, 'library-ochre');
  const mount = new a.T.Matrix4().makeRotationX(Math.PI / 2);
  mount.setPosition(0, a.grid.halfExtent + 0.002, 0);
  for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(mount);
}

function dispatchHall(a: Builder) {
  const edge = a.grid.halfExtent;
  a.canvasMat('post-messenger-mosaic', 296, 384, postPavement, { roughness: 0.74 });
  a.mesh(new a.T.PlaneGeometry(3.85, 5.13), 'post-messenger-mosaic', -0.22, -edge + 0.012, -0.31, -Math.PI / 2);
  const x = 2.66,
    z = -2.06;
  a.box(3.69, edge - 0.16, z, 2.22, 0.28, 0.69, 'post-painted');
  for (const u of [3.42, 4.31]) a.box(u, edge - 0.16, z, 0.11, 0.327, 0.747, 'post-worn');
  a.cyl(x, edge - 0.245, z, 0.47, 0.64, 0.58, 'post-painted', 20);
  a.cyl(x, edge - 0.484, z, 0.68, 0.68, 0.11, 'post-worn', 20);
  a.cyl(x, edge - 0.553, z, 0.594, 0.594, 0.035, 'post-iron', 20);
  for (let i = 0; i < 7; i++) {
    const turn = ((i + 0.19) * tau) / 7;
    place(a, [x, edge - 0.585, z], turn, () => {
      a.box(0.32, 0, -0.043, 0.43, 0.055, 0.16, 'post-rail', -0.22, 0.15, 0.04);
    });
  }
  a.cyl(x, edge - 0.601, z, 0.15, 0.111, 0.102, 'post-bright', 12);
  a.torus(x, edge - 0.574, z, 0.63, 0.044, 'post-copper', Math.PI / 2);
}

function hoistBlock(a: Builder, x: number, y: number, z: number, r: number) {
  a.cyl(x, y, z, r * 0.95, r * 0.95, 0.117, 'towerWeight', 16, Math.PI / 2);
  a.torus(x, y, z, r * 0.91, 0.041, 'towerCopper');
  for (const s of [-1, 1]) {
    const face = z + s * 0.102;
    const plate: Point2[] = [
      [-0.63, 0.78],
      [-0.32, 1.14],
      [0.25, 1.15],
      [0.63, 0.76],
      [0.68, -0.38],
      [0.52, -0.87],
      [0.1, -1.19],
      [-0.38, -1.09],
      [-0.65, -0.66]
    ];
    solid(
      a,
      plate.map(([u, v]) => [x + u * r, y + v * r]),
      face - 0.031,
      0.063,
      'towerFrame'
    );
    a.cyl(x, y, face + s * 0.041, r * 0.28, r * 0.28, 0.04, 'towerGold', 8, Math.PI / 2);
  }
}

function curvedBar(a: Builder, path: Point3[], radius: number, material: string, n = 17) {
  const curve = new a.T.CatmullRomCurve3(path.map((p) => new a.T.Vector3(...p)));
  a.mesh(new a.T.TubeGeometry(curve, n, radius, 7, false), material);
}

function bellHoist(a: Builder) {
  const beam = 3.27,
    z = 3.96;
  const ux = -2.46,
    uy = 3.37,
    ur = 0.395,
    lx = -3.13,
    ly = -3.35,
    lr = 0.285;
  finish(a, 'tower-hemp', '#d1ae7c', 0.02, 0.93);
  a.box((ux + lx - lr) * 0.5, 4.105, z, ux - lx + lr + 0.35, 0.16, 0.225, 'towerFrame');
  for (const x of [ux, lx - lr]) {
    a.box(x, 4.115, (beam + z) * 0.5, 0.145, 0.166, z - beam + 0.21, 'towerFrame');
    a.box(x, 4.211, beam, 0.19, 0.3, 0.34, 'towerWeight');
  }
  a.box(ux, 4.058, z, 0.55, 0.31, 0.355, 'towerFrame');
  for (const u of [ux - 0.19, ux + 0.19])
    a.cyl(u, 4.054, z + 0.189, 0.052, 0.052, 0.049, 'towerGold', 7, Math.PI / 2);
  a.torus(ux, 3.858, z, 0.153, 0.059, 'towerSteel');
  hoistBlock(a, ux, uy, z, ur);
  hoistBlock(a, lx, ly, z, lr);
  const fall: Point3[] = [
    [lx - lr, 3.985, z],
    [lx - lr, ly, z]
  ];
  for (let i = 1; i <= 12; i++) {
    const t = Math.PI + (i * Math.PI) / 12;
    fall.push([lx + lr * Math.cos(t), ly + lr * Math.sin(t), z]);
  }
  fall.push([ux - ur, uy, z]);
  for (let i = 1; i <= 12; i++) {
    const t = Math.PI - (i * Math.PI) / 12;
    fall.push([ux + ur * Math.cos(t), uy + ur * Math.sin(t), z]);
  }
  fall.push([ux + ur, -4.73, z], [ux + ur - 0.1, -5.5, z + 0.14], [ux + ur + 0.02, -5.87, z + 0.38]);
  ribbon(a, fall, 0.042, 'tower-hemp', 7);
  a.box(lx - lr, 4.03, z, 0.149, 0.115, 0.36, 'towerCopper');
  const floor = -a.grid.halfExtent;
  const coil: Point3[] = [[ux + ur + 0.02, -5.87, z + 0.38]];
  for (let i = 0; i <= 46; i++) {
    const t = (i * tau) / 15,
      r = 0.44 + (0.029 * t) / tau;
    coil.push([-2.5 + r * Math.cos(t), floor + 0.049 + (0.021 * t) / tau, z + 0.43 + r * 0.78 * Math.sin(t)]);
  }
  ribbon(a, coil, 0.037, 'tower-hemp', 6);
  a.torus(lx, ly - 0.43, z, 0.114, 0.051, 'towerSteel');
  curvedBar(
    a,
    [
      [lx, ly - 0.54, z],
      [lx + 0.04, ly - 0.73, z],
      [lx - 0.13, ly - 0.91, z],
      [lx - 0.19, ly - 1.04, z],
      [lx - 0.13, ly - 1.18, z],
      [lx + 0.055, ly - 1.2, z],
      [lx + 0.19, ly - 1.08, z],
      [lx + 0.19, ly - 0.96, z]
    ],
    0.072,
    'towerSteel',
    14
  );
  a.rod([lx + 0.19, ly - 0.98, z], [lx + 0.14, ly - 0.88, z], 0.071, 'towerSteel', 0.015, 8);
}

function deckPlate(a: Builder) {
  const start = a.parts.length;
  a.canvasMat('tower-service-tread', 320, 232, treadPlate, { metalness: 0.27, roughness: 0.72 });
  const plate: Point2[] = [
    [-1.19, -0.73],
    [-1.05, -0.87],
    [0.98, -0.87],
    [1.19, -0.65],
    [1.19, 0.72],
    [1.04, 0.87],
    [-1.04, 0.87],
    [-1.19, 0.72]
  ];
  solid(a, plate, 0, 0.02, 'tower-service-tread');
  for (const v of [-0.48, 0.47]) {
    solid(
      a,
      [
        [0.84, v - 0.069],
        [1.22, v - 0.069],
        [1.26, v - 0.042],
        [1.26, v + 0.042],
        [1.22, v + 0.069],
        [0.84, v + 0.069],
        [0.8, v]
      ],
      0.014,
      0.018,
      'towerSteel'
    );
    for (const u of [0.89, 1.19]) a.cyl(u, v, 0.033, 0.026, 0.026, 0.008, 'towerWeight', 8, Math.PI / 2);
    a.rod([1.11, v - 0.091, 0.045], [1.11, v + 0.091, 0.045], 0.028, 'towerCopper', undefined, 8);
  }
  for (const u of [-1.04, 0.97])
    for (const v of [-0.7, 0.71]) a.cyl(u, v, 0.022, 0.037, 0.037, 0.012, 'towerSteel', 6, Math.PI / 2);
  const ringX = -0.88,
    ringV = -0.046;
  a.cyl(ringX, ringV, 0.022, 0.176, 0.177, 0.012, 'towerWeight', 18, Math.PI / 2);
  a.torus(ringX, ringV, 0.036, 0.117, 0.019, 'towerSteel');
  a.rod(
    [ringX - 0.057, ringV + 0.112, 0.039],
    [ringX + 0.057, ringV + 0.112, 0.039],
    0.026,
    'towerCopper',
    undefined,
    8
  );
  const mount = new a.T.Matrix4().makeRotationX(-Math.PI / 2);
  mount.setPosition(0.68, -3.824, 0.58);
  for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(mount);
}

function galleryCartouche(a: Builder) {
  const start = a.parts.length;
  const plaque: Point2[] = [
    [-1.53, -0.3],
    [-1.28, -0.43],
    [-1.13, -0.64],
    [-0.71, -0.64],
    [-0.43, -0.83],
    [-0.08, -0.65],
    [0.41, -0.64],
    [0.65, -0.48],
    [1.05, -0.42],
    [1.48, -0.09],
    [1.56, 0.09],
    [1.18, 0.25],
    [0.9, 0.43],
    [0.47, 0.43],
    [0.22, 0.56],
    [-0.12, 0.58],
    [-0.41, 0.81],
    [-0.72, 0.65],
    [-1.16, 0.62],
    [-1.33, 0.4],
    [-1.53, 0.26]
  ];
  solid(a, plaque, 0, 0.045, 'stageBronze');
  solid(
    a,
    plaque.map(([x, y]) => [x * 0.972, y * 0.95]),
    0.043,
    0.031,
    'stageDark'
  );
  const bridge = -0.48;
  const lyre: Point2[] = [
    [-0.46, -0.13],
    [-0.36, -0.37],
    [-0.2, -0.57],
    [0.01, -0.65],
    [0.22, -0.57],
    [0.38, -0.37],
    [0.46, -0.13],
    [0.28, -0.24],
    [0.1, -0.33],
    [-0.1, -0.33],
    [-0.29, -0.24]
  ];
  solid(
    a,
    lyre.map(([x, y]) => [x + bridge, y]),
    0.073,
    0.082,
    'stageGold'
  );
  for (const s of [-1, 1]) {
    curvedBar(
      a,
      [
        [bridge + s * 0.17, -0.43, 0.12],
        [bridge + s * 0.37, -0.23, 0.132],
        [bridge + s * 0.35, 0.05, 0.13],
        [bridge + s * 0.29, 0.31, 0.141],
        [bridge + s * 0.33, 0.46, 0.141],
        [bridge + s * 0.46, 0.53, 0.145],
        [bridge + s * 0.48, 0.46, 0.139]
      ],
      0.065,
      'stageGold',
      13
    );
  }
  a.rod([bridge - 0.35, 0.37, 0.148], [bridge + 0.35, 0.37, 0.148], 0.044, 'stageBraid', undefined, 9);
  for (const x of [-0.2, -0.1, 0, 0.1, 0.2])
    a.rod([bridge + x * 0.74, -0.35, 0.136], [bridge + x, 0.37, 0.149], 0.017, 'stageBraid', undefined, 6);
  curvedBar(
    a,
    [
      [0.05, -0.37, 0.131],
      [0.38, -0.24, 0.131],
      [0.73, -0.07, 0.127],
      [1.05, 0.11, 0.126],
      [1.34, 0.15, 0.13]
    ],
    0.032,
    'stageGold',
    12
  );
  for (const [x, y, w, h] of [
    [0.28, -0.27, 0.22, 0.43],
    [0.47, -0.19, 0.31, -0.21],
    [0.58, -0.14, 0.23, 0.44],
    [0.78, -0.04, 0.34, -0.18],
    [0.88, 0.01, 0.24, 0.34],
    [1.08, 0.1, 0.32, 0.09]
  ]) {
    solid(
      a,
      [
        [x, y],
        [x + w * 0.2, y + h * 0.63],
        [x + w, y + h],
        [x + w * 0.87, y + h * 0.4]
      ],
      0.118,
      0.035,
      'stageGold'
    );
  }
  const mount = new a.T.Matrix4().makeRotationX(Math.PI / 2);
  mount.setPosition(-2.41, a.grid.halfExtent - 0.039, 2.72);
  for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(mount);
}

function pavilionMoon(a: Builder) {
  place(a, [-a.grid.halfExtent + 0.42, 0.74, 2.11], Math.PI / 2, () => {
    const points: Point2[] = [];
    const curve = new a.T.Shape();
    curve.moveTo(0.49, 1.02);
    curve.bezierCurveTo(-0.21, 1.2, -1.01, 0.64, -1.02, -0.04);
    curve.bezierCurveTo(-1.08, -0.87, -0.22, -1.3, 0.59, -0.95);
    curve.bezierCurveTo(0.24, -0.95, -0.05, -0.76, -0.1, -0.6);
    curve.quadraticCurveTo(0.02, -0.52, 0.05, -0.43);
    curve.lineTo(-0.035, -0.38);
    curve.lineTo(0.043, -0.33);
    curve.lineTo(-0.072, -0.24);
    curve.quadraticCurveTo(0.12, -0.205, 0.22, -0.125);
    curve.quadraticCurveTo(0.28, -0.055, 0.15, 0.025);
    curve.quadraticCurveTo(-0.17, 0.227, -0.13, 0.41);
    curve.quadraticCurveTo(-0.24, 0.76, 0.49, 1.02);
    for (const p of curve.getPoints(7)) points.push([p.x, p.y]);
    solid(a, points, 0, 0.095, 'pavilionTarnish');
    solid(
      a,
      points.map(([x, y]) => [x * 0.968 - 0.007, y * 0.969]),
      0.089,
      0.045,
      'pavilionGilt'
    );
    const eyebrow: Point2[] = [
      [-0.62, 0.3],
      [-0.49, 0.42],
      [-0.33, 0.41],
      [-0.22, 0.34],
      [-0.37, 0.35],
      [-0.48, 0.34]
    ];
    solid(a, eyebrow, 0.131, 0.039, 'pavilionTarnish');
    curvedBar(
      a,
      [
        [-0.55, 0.241, 0.152],
        [-0.45, 0.182, 0.154],
        [-0.32, 0.171, 0.154],
        [-0.22, 0.228, 0.153]
      ],
      0.024,
      'pavilionBlack',
      9
    );
    a.cyl(-0.49, -0.085, 0.143, 0.095, 0.095, 0.022, 'pavilionRouge', 15, Math.PI / 2);
    a.box(0.16, 2.13, -0.045, 2.62, 0.105, 0.35, 'pavilionTarnish');
    for (const x of [-0.94, 1.32]) {
      a.box(x, 2.03, -0.385, 0.16, 0.29, 0.069, 'pavilionTarnish');
      a.rod([x, 1.94, -0.36], [x, 2.12, 0.061], 0.043, 'pavilionTarnish', undefined, 7);
    }
    for (const x of [-0.62, 0.23, 1.15]) {
      a.torus(x, 2.064, 0.066, 0.062, 0.015, 'pavilionGilt');
      const end = x < 0 ? 0.791 : x < 0.6 ? 0.985 : 0.24;
      a.rod([x, 2.042, 0.066], [x, end, 0.069], 0.019, x < 0.6 ? 'pavilionTarnish' : 'pavilionGilt', undefined, 6);
    }
    const star = Array.from({ length: 10 }, (_, i): Point2 => {
      const q = Math.PI / 2 + (i * tau) / 10,
        r = i % 2 ? 0.164 : 0.385;
      return [1.15 + r * Math.cos(q), -0.1 + r * Math.sin(q)];
    });
    solid(a, star, 0.021, 0.082, 'pavilionTarnish');
    solid(
      a,
      star.map(([x, y]) => [1.15 + (x - 1.15) * 0.9, -0.1 + (y + 0.1) * 0.9]),
      0.1,
      0.036,
      'pavilionCream'
    );
    for (let i = 0; i < 10; i += 2)
      solid(a, [star[i], [1.15, -0.1], star[(i + 1) % 10]], 0.133, 0.01, 'pavilionGilt');
  });
}

const anchors: Partial<Record<RoomKey, (a: Builder) => void>> = {
  library: (a) => {
    wallAtlas(a);
    libraryOak(a);
  },
  post: dispatchHall,
  tower: (a) => {
    bellHoist(a);
    deckPlate(a);
  },
  theatre: galleryCartouche,
  gamesroom: pavilionMoon
};
export function furnishOrientation(a: Builder, key: RoomKey) {
  anchors[key]?.(a);
}
