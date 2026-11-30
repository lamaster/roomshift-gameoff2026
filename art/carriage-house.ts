import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import { finish, place, ribbon, roomPaint, solid, tau, type Point2 } from './era-craft';

const timber = 'coachTimber',
  stone = 'coachLimestone',
  iron = 'coachIron',
  brass = 'coachBrass',
  leather = 'coachHarness',
  wax = 'coachLamp';
const floor = -6;

export function carriagePalette(a: Builder) {
  finish(a, timber, '#71503e', 0.05, 0.7);
  finish(a, stone, '#b2a08c', 0.06, 0.82);
  finish(a, iron, '#3c424b', 0.42, 0.56);
  finish(a, brass, '#cea667', 0.54, 0.43, 0.055);
  finish(a, leather, '#6e4538', 0.09, 0.66);
  finish(a, wax, '#f3cf8c', 0.11, 0.42, 0.82);
  finish(a, 'coachLip', '#e8c988', 0.64, 0.34, 0.095);
  finish(a, 'coachWheel', '#474452', 0.24, 0.62);
  finish(a, 'coachWine', '#a72e43', 0.19, 0.4, 0.085);
  finish(a, 'coachCushion', '#75414b', 0.1, 0.65);
  finish(a, 'coachNavy', '#52667f', 0.19, 0.48, 0.038);
  finish(a, 'coachBuff', '#ac7c50', 0.14, 0.57, 0.031);
  finish(a, 'coachBody', '#80604e', 0.08, 0.6);
  finish(a, 'coachPaper', '#d3c6ad', 0.07, 0.78);
  finish(a, 'coachRail', '#9295a3', 0.53, 0.45, 0.034);
  finish(a, 'coachSlot', '#393c4b', 0.08, 0.9);
}

export function carriageSurfaces(a: Builder) {
  carriagePalette(a);
  const brick = random(187011),
    stones = random(28190);
  a.canvasMat(
    'coachBrick',
    384,
    384,
    (ctx, w, h) => {
      ctx.fillStyle = '#8e8073';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < 18; y++)
        for (let col = -1; col < 6; col++) {
          const x = ((col + 0.5 * (y % 2)) * w) / 5,
            py = (y * h) / 18;
          const k = brick();
          ctx.fillStyle = k < 0.2 ? '#84594c' : k < 0.48 ? '#966d5b' : k < 0.78 ? '#ac7c65' : '#9b725e';
          ctx.fillRect(x + 1.3, py + 1.1, w / 5 - 2.6, h / 18 - 2.2);
          ctx.fillStyle = 'rgba(231,194,153,.32)';
          ctx.fillRect(x + 2, py + 1.2, w / 5 - 4, 1.25);
          ctx.fillStyle = 'rgba(62,49,51,.22)';
          ctx.fillRect(x + 1.4, py + h / 18 - 2.7, w / 5 - 2.6, 1.3);
          for (let m = 0; m < 29; m++) {
            ctx.fillStyle = m % 3 ? 'rgba(69,49,47,.11)' : 'rgba(226,187,145,.16)';
            ctx.fillRect(
              x + 2 + brick() * (w / 5 - 5),
              py + 3 + brick() * (h / 18 - 6),
              1 + brick() * 3.8,
              1 + brick() * 1.8
            );
          }
        }
    },
    { roughness: 0.94 }
  );
  a.canvasMat(
    'coachSetts',
    384,
    384,
    (ctx, w, h) => {
      ctx.fillStyle = '#53505a';
      ctx.fillRect(0, 0, w, h);
      for (let row = 0; row < 12; row++)
        for (let col = -1; col < 7; col++) {
          const x = ((col + (row % 2) * 0.5) * w) / 6,
            y = (row * h) / 12;
          const val = stones();
          ctx.fillStyle = val < 0.22 ? '#9b918b' : val < 0.49 ? '#89808a' : val < 0.76 ? '#8e8280' : '#a49688';
          ctx.beginPath();
          ctx.roundRect(x + 1.5, y + 1.5, w / 6 - 3, h / 12 - 3, 4);
          ctx.fill();
          ctx.strokeStyle = 'rgba(225,206,182,.24)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(x + 6, y + 3);
          ctx.lineTo(x + w / 6 - 7, y + 3);
          ctx.stroke();
          for (let n = 0; n < 35; n++) {
            ctx.fillStyle = n % 2 ? 'rgba(41,45,58,.13)' : 'rgba(240,220,192,.15)';
            ctx.fillRect(
              x + 4 + stones() * (w / 6 - 8),
              y + 4 + stones() * (h / 12 - 8),
              1 + 3 * stones(),
              1 + stones()
            );
          }
        }
    },
    { roughness: 0.86 }
  );
  roomPaint(a, 'silk', 'coachBrick');
  roomPaint(a, 'parquet', 'coachSetts');
}

function roofTruss(a: Builder, z: number) {
  a.box(0, 3.48, z, 11.75, 0.23, 0.22, timber);
  for (const side of [-1, 1]) {
    a.rod([side * 5.67, 3.54, z], [0, 5.59, z], 0.124, timber, 0.135, 4);
    a.rod([side * 2.79, 3.55, z], [side * 2.79, 4.52, z], 0.064, iron, 0.066, 7);
    a.rod([side * 3.95, 3.58, z], [side * 2.8, 4.54, z], 0.075, timber, 0.075, 4);
    a.box(side * 5.65, 3.31, z, 0.35, 0.32, 0.33, iron);
    a.cyl(side * 2.79, 3.56, z, 0.12, 0.12, 0.064, brass, 8);
    for (const y of [3.58, 4.2]) a.box(side * 5.77, y, z, 0.23, 0.38, 0.32, timber);
  }
  a.rod([0, 3.58, z], [0, 5.55, z], 0.076, iron, 0.076, 8);
  a.cyl(0, 3.44, z, 0.12, 0.12, 0.052, brass, 8);
}

function rim(a: Builder, x: number, y: number, z: number, r: number) {
  const g = new a.T.RingGeometry(r - 0.041, r + 0.033, 24);
  a.mesh(g, iron, x, y, z);
  a.torus(x, y, z + 0.01, r - 0.056, 0.025, timber);
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI) / 5,
      dx = r * 0.9 * Math.cos(angle),
      dy = r * 0.9 * Math.sin(angle);
    a.rod([x - dx, y - dy, z], [x + dx, y + dy, z], 0.02, timber, 0.019, 6);
  }
  a.cyl(x, y, z + 0.01, 0.084, 0.086, 0.13, brass, 10, Math.PI / 2);
}

function leatherLoop(a: Builder, x: number, y: number, z: number, r: number) {
  const path = Array.from({ length: 17 }, (_, i) => {
    const angle = (i * tau) / 16;
    return [
      x + Math.sin(angle) * r * (0.89 - 0.19 * Math.cos(angle)),
      y + Math.cos(angle) * r * 1.53,
      z + 0.028 * Math.cos(angle)
    ] as [number, number, number];
  });
  ribbon(a, path, 0.032, leather, 6);
  a.box(x, y - r * 1.49, z + 0.01, 0.11, 0.065, 0.057, brass);
  a.rod([x, y + r * 1.4, z - 0.14], [x, y + r * 1.42, z + 0.042], 0.033, iron, 0.028, 8);
}

function stall(a: Builder, x: number) {
  const z = -5.77,
    low = floor + 0.07;
  for (const side of [-1, 1]) {
    a.box(x + side * 1.34, low + 1.28, z, 0.15, 2.55, 0.23, timber);
    a.box(x + side * 1.34, low + 1.62, z + 0.004, 0.19, 0.075, 0.27, iron);
    a.cyl(x + side * 1.34, low + 2.65, z, 0.117, 0.085, 0.17, timber, 10);
    a.ball(x + side * 1.34, low + 2.79, z, 0.08, 0.092, 0.08, brass, 9);
  }
  for (let i = 0; i < 8; i++) a.box(x + (i - 3.5) * 0.306, low + 0.7, z, 0.304, 1.34, 0.115, 'woodgrain');
  for (const h of [0.14, 1.29]) a.box(x, low + h, z + 0.07, 2.57, 0.125, 0.081, timber);
  a.rod([x - 1.16, low + 0.22, z + 0.116], [x + 1.16, low + 1.23, z + 0.116], 0.068, timber, 0.068, 4);
  for (let j = 0; j < 8; j++)
    a.rod([x + (j - 3.5) * 0.293, low + 1.38, z], [x + (j - 3.5) * 0.293, low + 1.97, z], 0.019, iron, 0.019, 6);
  a.box(x, low + 1.98, z, 2.52, 0.07, 0.105, iron);
  a.box(x + 0.86, low + 1.17, z + 0.123, 0.46, 0.055, 0.064, iron);
}

function stableLamp(a: Builder, x: number, y: number, z: number) {
  a.rod([x, y + 0.32, z - 0.16], [x, y + 0.44, z], 0.035, iron, 0.032, 7);
  a.rod([x, y + 0.43, z], [x, y + 0.3, z + 0.1], 0.035, iron, 0.03, 7);
  a.lathe(
    x,
    y - 0.22,
    z + 0.11,
    [
      [0.028, 0],
      [0.062, 0.04],
      [0.138, 0.09],
      [0.142, 0.122],
      [0.117, 0.14]
    ],
    iron,
    10
  );
  a.lathe(
    x,
    y - 0.12,
    z + 0.11,
    [
      [0.101, 0],
      [0.137, 0.24],
      [0.123, 0.292]
    ],
    wax,
    8
  );
  a.lathe(
    x,
    y + 0.16,
    z + 0.11,
    [
      [0.145, 0],
      [0.159, 0.018],
      [0.143, 0.041],
      [0.062, 0.11],
      [0.038, 0.13]
    ],
    iron,
    10
  );
  for (let j = 0; j < 4; j++) {
    const angle = (tau * (j + 0.5)) / 4,
      dx = Math.cos(angle),
      dz = Math.sin(angle);
    a.rod(
      [x + 0.103 * dx, y - 0.098, z + 0.11 + 0.103 * dz],
      [x + 0.138 * dx, y + 0.155, z + 0.11 + 0.138 * dz],
      0.011,
      brass,
      0.011,
      6
    );
  }
}

function gallery(a: Builder) {
  const z = 4.98,
    deck = -0.18;
  a.box(0, deck - 0.105, z, 11.55, 0.21, 1.69, 'woodgrain');
  a.box(0, deck - 0.23, z - 0.806, 11.59, 0.22, 0.17, timber);
  a.box(0, deck - 0.089, z - 0.87, 11.54, 0.048, 0.035, brass);
  for (const x of [-5.45, -3.02, 3.02, 5.45]) {
    a.box(x, (floor + deck) / 2, z - 0.55, 0.17, deck - floor, 0.2, timber);
    a.rod([x, floor + 3.99, z - 0.55], [x + Math.sign(-x) * 0.9, deck - 0.31, z - 0.55], 0.085, timber, 0.085, 4);
    a.box(x, deck + 0.44, z - 0.742, 0.095, 0.88, 0.095, iron);
    a.ball(x, deck + 0.93, z - 0.742, 0.08, 0.076, 0.08, brass, 9);
  }
  for (const side of [-1, 1])
    for (const h of [0.4, 0.84])
      a.box(side * 4.27, deck + h, z - 0.741, 2.5, 0.049, 0.054, h > 0.8 ? brass : iron);
  for (const x of [-5.03, -4.55, -4.05, -3.55, 3.55, 4.05, 4.55, 5.03])
    a.box(x, deck + 0.43, z - 0.744, 0.035, 0.83, 0.035, iron);
  for (const x of [4.69, 5.14]) a.rod([x, floor + 0.1, 3.63], [x, deck + 0.87, 4.52], 0.042, iron, 0.042, 8);
  for (let j = 1; j < 17; j++) {
    const f = j / 17;
    a.rod(
      [4.67, floor + 0.11 + f * (deck - floor + 0.67), 3.63 + f * 0.89],
      [5.16, floor + 0.11 + f * (deck - floor + 0.67), 3.63 + f * 0.89],
      0.028,
      brass,
      0.028,
      6
    );
  }
}

function horseCrest(a: Builder, x: number, y: number, z: number) {
  const outline: Point2[] = [
    [-0.52, -0.49],
    [0.12, -0.5],
    [0.41, -0.4],
    [0.26, -0.25],
    [0.13, -0.16],
    [0.18, 0.05],
    [0.4, -0.015],
    [0.52, 0.06],
    [0.54, 0.16],
    [0.39, 0.26],
    [0.23, 0.41],
    [0.23, 0.55],
    [0.12, 0.48],
    [0.02, 0.59],
    [-0.01, 0.43],
    [-0.2, 0.4],
    [-0.32, 0.3],
    [-0.44, 0.12],
    [-0.49, -0.13],
    [-0.45, -0.32]
  ];
  solid(
    a,
    outline.map(([u, v]) => [x + u, y + v]),
    z,
    0.044,
    brass
  );
}

export function buildCarriageHouse(a: Builder) {
  for (const z of [-4.8, -0.76, 3.29]) roofTruss(a, z);
  for (const x of [-4.62, -1.55, 1.55, 4.62]) a.box(x, 5.45 - 0.36 * Math.abs(x), 0, 0.12, 0.17, 11.64, timber);
  for (const x of [-3.72, -0.48, 2.76]) stall(a, x);
  const rackY = -2.18;
  a.box(-2.05, rackY + 0.42, -5.75, 3.4, 0.22, 0.16, timber);
  for (const x of [-3.27, -2.69, -2.08, -1.48, -0.92]) leatherLoop(a, x, rackY - 0.03, -5.58, 0.22);
  rim(a, 3.25, -1.92, -5.79, 0.7);
  rim(a, 4.38, -2.34, -5.74, 0.46);
  place(a, [0.35, 0.24, -5.83], 0, () => {
    a.box(0, 0, 0, 1.89, 1.57, 0.081, timber);
    a.box(0, 0, 0.052, 1.75, 1.43, 0.035, iron);
    horseCrest(a, 0, 0, 0.084);
  });
  for (const x of [-4.7, 4.65]) {
    a.box(x, -2.17, -5.79, 0.17, 0.72, 0.095, timber);
    stableLamp(a, x, -2.23, -5.54);
  }
  gallery(a);
}
