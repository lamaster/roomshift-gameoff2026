import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import { ellipse, finish, patch, place, roomPaint, type Brush } from './era-craft';
import { overhead, upholsteredSeat, wallLamp, wing, wingPalette } from './wing-furnishings';
import {
  chainedFolioRow,
  chartCabinet,
  collectionMaterials,
  flatFolios,
  galleryArch,
  lectern
} from './library-collections';

const floor = -4.787;
const ladderX = 1.93;
const bindings = [
  ['#6e3339', '#9a5c4e'],
  ['#33445b', '#637086'],
  ['#805344', '#a4775d'],
  ['#58374e', '#815465'],
  ['#785c45', '#aa805d'],
  ['#3d455b', '#62637a']
];

function leather(c: Brush, shade: string, highlight: string, seed: number) {
  const r = random(seed);
  c.fillStyle = shade;
  c.fillRect(0, 0, 96, 128);
  const rounding = c.createLinearGradient(0, 0, 96, 0);
  rounding.addColorStop(0, 'rgba(25,18,26,.71)');
  rounding.addColorStop(0.12, 'rgba(33,19,21,.23)');
  rounding.addColorStop(0.41, 'rgba(245,193,149,.18)');
  rounding.addColorStop(0.78, 'rgba(55,28,38,.08)');
  rounding.addColorStop(1, 'rgba(29,20,27,.60)');
  c.fillStyle = rounding;
  c.fillRect(0, 0, 96, 128);
  for (let k = 0; k < 340; k++) {
    c.fillStyle = k % 3 ? 'rgba(15,15,20,.15)' : 'rgba(245,207,170,.24)';
    c.fillRect(r() * 96, r() * 128, r() * 1.4 + 0.5, 0.85);
  }
  for (const y of [7, 18, 48, 91, 108, 120]) {
    c.fillStyle = '#312630';
    c.fillRect(4, y, 88, 3);
    c.fillStyle = highlight;
    c.fillRect(6, y - 2, 84, 2);
    if (y !== 48) {
      c.fillStyle = '#bf9a68';
      c.fillRect(8, y + 2, 80, 0.85);
    }
  }
  c.fillStyle = '#382c35';
  c.fillRect(14, 26, 68, 14);
  c.strokeStyle = '#b58e63';
  c.lineWidth = 1.5;
  c.strokeRect(15, 27, 66, 12);
  c.fillStyle = '#b79972';
  for (const y of [30, 32.8, 35.7]) c.fillRect(32 + (y % 2) * 2, y, 30 - (y % 3) * 4, 0.8);
  c.strokeStyle = '#bf9768';
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(48, 59);
  c.quadraticCurveTo(55, 68, 64, 71);
  c.quadraticCurveTo(53, 75, 48, 82);
  c.quadraticCurveTo(43, 75, 32, 71);
  c.quadraticCurveTo(42, 69, 48, 59);
  c.closePath();
  c.stroke();
  ellipse(c, 48, 71, 2.7, 2.7, '#c8a273');
}

function runner(c: Brush, w: number, h: number) {
  const r = random(4391),
    ink = '#46455a',
    rust = '#a36f5d',
    cream = '#c5aa85',
    claret = '#754c54';
  c.fillStyle = ink;
  c.fillRect(0, 0, w, h);
  for (const [margin, width, col] of [
    [3, 6, claret],
    [9, 3, cream],
    [15, 5, '#6b6472'],
    [24, 12, claret],
    [33, 3, cream],
    [39, 4, '#63586a']
  ] as const) {
    c.strokeStyle = col;
    c.lineWidth = width;
    c.strokeRect(margin, margin, w - 2 * margin, h - 2 * margin);
  }
  const ornament = (x: number, y: number, s: number) => {
    c.save();
    c.translate(x, y);
    const shape = (v: number, col: string) =>
      patch(
        c,
        [
          [-v, 0],
          [-v * 0.48, -v * 0.34],
          [-v * 0.43, -v * 0.63],
          [-v * 0.18, -v * 0.72],
          [0, -v * 1.26],
          [v * 0.18, -v * 0.72],
          [v * 0.43, -v * 0.63],
          [v * 0.48, -v * 0.34],
          [v, 0],
          [v * 0.48, v * 0.34],
          [v * 0.43, v * 0.63],
          [v * 0.18, v * 0.72],
          [0, v * 1.26],
          [-v * 0.18, v * 0.72],
          [-v * 0.43, v * 0.63],
          [-v * 0.48, v * 0.34]
        ],
        col
      );
    shape(s, cream);
    shape(s * 0.86, claret);
    shape(s * 0.66, rust);
    shape(s * 0.48, ink);
    shape(s * 0.16, cream);
    c.restore();
  };
  for (let y = 67, row = 0; y < h - 54; y += 66, row++)
    for (let x = 58 + (row % 2) * 30; x < w - 48; x += 60) ornament(x, y, 10);
  for (let y = 104; y < h - 76; y += 132) ornament(w * 0.5, y, 32);
  for (let y = 22; y < h - 17; y += 15) {
    ornament(23, y, 4.8);
    ornament(w - 23, y, 4.8);
  }
  for (let k = 0; k < 3500; k++) {
    c.fillStyle = k % 2 ? 'rgba(231,194,143,.12)' : 'rgba(27,21,39,.17)';
    c.fillRect(r() * w, r() * h, 2 + r() * 2, 0.8);
  }
}

export function librarySurfaces(a: Builder) {
  wingPalette(a, true);
  collectionMaterials(a);
  for (let i = 0; i < bindings.length; i++)
    a.canvasMat(
      'library-calf-' + i,
      96,
      128,
      (c) => leather(c, ...(bindings[i] as [string, string]), 1837 + i * 29),
      { roughness: 0.68 }
    );
  a.canvasMat(
    'library-hessian',
    224,
    224,
    (c, w, h) => {
      c.fillStyle = '#675764';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < w; j += 3) {
        c.fillStyle = j % 2 ? 'rgba(188,154,137,.16)' : 'rgba(56,39,58,.24)';
        c.fillRect(j, 0, 1, h);
      }
      for (let j = 0; j < h; j += 4) {
        c.fillStyle = 'rgba(191,163,141,.10)';
        c.fillRect(0, j, w, 1);
      }
      for (let y = 0; y <= h; y += 28)
        for (let x = 0; x <= w; x += 28) {
          c.strokeStyle = '#8d7275';
          c.lineWidth = 0.7;
          c.beginPath();
          c.moveTo(x, y + 3);
          c.lineTo(x + 4, y + 7);
          c.lineTo(x, y + 12);
          c.lineTo(x - 4, y + 7);
          c.closePath();
          c.stroke();
        }
    },
    { roughness: 0.91 }
  );
  finish(a, 'library-ceiling', '#ac9786', 0.04, 0.83);
  finish(a, 'library-bell', '#e0b779', 0.19, 0.55, 0.18);
  a.canvasMat('library-runner', 240, 480, runner, { roughness: 0.98 });
  roomPaint(a, 'silk', 'library-hessian');
  roomPaint(a, 'plaster', 'library-ceiling');
}

type ShelfStock = 'reference' | 'oxblood' | 'indigo' | 'folios' | 'chained' | 'maps';
const bookSets = {
  reference: { bindings: [2, 4, 0, 1], thickness: 0.152, height: 0.57 },
  oxblood: { bindings: [0, 0, 2, 3], thickness: 0.153, height: 0.6 },
  indigo: { bindings: [1, 5, 1, 3], thickness: 0.124, height: 0.45 }
} as const;

function bookRow(
  a: Builder,
  width: number,
  y: number,
  seed: number,
  worldU: number,
  stock: keyof typeof bookSets
) {
  const r = random(seed),
    set = bookSets[stock],
    limit = width * 0.5 - 0.085;
  let x = -limit + r() * 0.045,
    volume = 0,
    series = Math.floor(r() * set.bindings.length),
    runHeight = 0.9 + 0.09 * r();
  while (x < limit - 0.07) {
    const w = set.thickness * (0.72 + 0.47 * r()),
      h = set.height * runHeight * (0.91 + r() * 0.087),
      z = 0.171 + r() * 0.048;
    if (x + w > limit) break;
    const midpoint = worldU + x + w * 0.5;
    if (!a.grid.onCut(midpoint, w * 0.5 + 0.019)) {
      a.box(x + w * 0.5, y + h * 0.5, z, w, h, 0.265, 'library-calf-' + set.bindings[series]);
      if (!a.grid.onCut(floor + y + h, 0.022))
        a.box(x + w * 0.5, y + h + 0.005, z - 0.003, w * 0.77, 0.009, 0.238, 'parchment');
    }
    x += w + 0.013;
    volume++;
    if (volume % 5 === 0 || r() < 0.12) {
      x += 0.024 + r() * 0.073;
      series = (series + 1) % set.bindings.length;
      runHeight = 0.78 + 0.22 * r();
    }
  }
}

function shelves(
  a: Builder,
  width: number,
  rows: number[],
  bottom: number,
  top: number,
  seed: number,
  worldU: number,
  stock: ShelfStock = 'reference'
) {
  a.box(0, (bottom + top) * 0.5, -0.07, width, top - bottom, 0.126, wing.shadow);
  for (const s of [-1, 1]) {
    const x = s * (width * 0.5 - 0.046);
    a.box(x, (bottom + top) * 0.5, 0.12, 0.089, top - bottom, 0.42, wing.wood);
    a.box(x, (bottom + top) * 0.5, 0.339, 0.123, top - bottom, 0.066, wing.wood);
    a.box(x - 0.027, (bottom + top) * 0.5, 0.38, 0.016, top - bottom - 0.081, 0.017, wing.edge);
    a.box(x, bottom + 0.103, 0.325, 0.12, 0.196, 0.134, wing.dark);
    if (!a.grid.onCut(worldU + x, 0.084)) a.box(x, top - 0.103, 0.336, 0.124, 0.084, 0.123, wing.wood);
  }
  for (const [i, base] of rows.entries()) {
    a.box(0, base - 0.046, 0.125, width - 0.134, 0.089, 0.414, wing.wood);
    a.box(0, base - 0.078, 0.338, width - 0.101, 0.052, 0.045, wing.dark);
    if (stock === 'folios') flatFolios(a, width - 0.09, base + 0.001, worldU, seed + i * 43);
    else if (stock === 'chained') chainedFolioRow(a, width - 0.09, base + 0.001, worldU, i);
    else if (stock !== 'maps') bookRow(a, width - 0.09, base + 0.001, seed + i * 79, worldU, stock);
  }
  for (const [y, w, h, d, mat] of [
    [top - 0.07, width - 0.028, 0.11, 0.51, wing.wood],
    [top + 0.008, width + 0.002, 0.064, 0.553, wing.dark],
    [top + 0.052, width + 0.018, 0.03, 0.568, wing.edge],
    [bottom + 0.081, width + 0.005, 0.152, 0.47, wing.wood]
  ] as const)
    a.box(0, y, 0.14, w, h, d, mat);
  if (stock === 'maps') chartCabinet(a, width, worldU);
}

function mezzanine(a: Builder) {
  const y = -0.74,
    ends = [-4.47, 4.48],
    z = -3.62;
  a.box(0.005, y, -4.102, 8.95, 0.18, 1.12, wing.wood);
  a.box(0.005, y - 0.103, z + 0.046, 8.98, 0.094, 0.154, wing.dark);
  a.box(0.005, y - 0.137, z + 0.055, 8.98, 0.036, 0.172, wing.edge);
  for (const [left, right] of [
    [ends[0], ladderX - 0.425],
    [ladderX + 0.425, ends[1]]
  ]) {
    const length = right - left,
      count = Math.ceil(length / 0.263),
      spacing = length / count;
    a.box((left + right) * 0.5, y + 0.84, z + 0.064, length, 0.103, 0.127, wing.wood);
    a.box((left + right) * 0.5, y + 0.768, z + 0.064, length, 0.035, 0.069, wing.edge);
    for (let i = 0; i <= count; i++) {
      const x = left + i * spacing;
      if (a.grid.onCut(x, 0.056)) continue;
      const larger = i === 0 || i === count || i % 7 === 0;
      if (larger) a.box(x, y + 0.435, z + 0.064, 0.087, 0.748, 0.09, wing.wood);
      else
        a.lathe(
          x,
          y + 0.088,
          z + 0.064,
          [
            [0.039, 0],
            [0.041, 0.046],
            [0.021, 0.103],
            [0.023, 0.29],
            [0.042, 0.376],
            [0.032, 0.421],
            [0.017, 0.48],
            [0.02, 0.61],
            [0.035, 0.66],
            [0.034, 0.68]
          ],
          wing.metal,
          7
        );
    }
  }
  for (const x of [-4.23, -2.88, 1.1, 3.91]) {
    const outline: [number, number, number][] = [
      [x, y - 0.64, -4.59],
      [x, y - 0.53, -4.5],
      [x, y - 0.45, -4.26],
      [x, y - 0.29, -4.04],
      [x, y - 0.115, -3.61]
    ];
    for (let i = 1; i < outline.length; i++) a.rod(outline[i - 1], outline[i], 0.067, wing.wood, 0.082, 8);
  }
  a.rod([-4.38, y - 0.27, -3.47], [4.43, y - 0.27, -3.47], 0.035, wing.metal, 0.035, 10);
}

function travellingLadder(a: Builder) {
  const c = ladderX,
    bottomZ = -2.08,
    topZ = -3.47,
    h = 4.0;
  for (const s of [-1, 1]) {
    const x = c + s * 0.263;
    a.rod([x, floor + 0.13, bottomZ], [x, floor + h + 0.26, topZ - 0.082], 0.06, wing.wood, 0.052, 9);
    a.cyl(x, floor + 0.139, bottomZ, 0.104, 0.104, 0.076, wing.dark, 14, 0, 0, Math.PI / 2);
    a.cyl(x + s * 0.045, floor + 0.139, bottomZ, 0.041, 0.041, 0.015, wing.metal, 12, 0, 0, Math.PI / 2);
    a.cyl(x, floor + h - 0.125, topZ, 0.074, 0.074, 0.063, wing.metal, 12, 0, 0, Math.PI / 2);
  }
  for (let i = 0; i < 11; i++) {
    const y = 0.38 + i * 0.325,
      t = (y - 0.13) / (h + 0.13),
      z = bottomZ + (topZ - 0.082 - bottomZ) * t;
    a.box(c, floor + y, z, 0.55, 0.049, 0.159, wing.wood, 0.03);
    if (i < 4) a.box(c, floor + y + 0.029, z + 0.057, 0.489, 0.009, 0.019, wing.metal);
  }
}

function readingTable(a: Builder) {
  a.lathe(
    0,
    0.014,
    0,
    [
      [0.3, 0],
      [0.31, 0.034],
      [0.22, 0.087],
      [0.105, 0.122],
      [0.081, 0.221],
      [0.097, 0.281],
      [0.067, 0.342],
      [0.065, 0.61],
      [0.119, 0.683],
      [0.171, 0.719],
      [0.21, 0.75]
    ],
    wing.wood,
    14
  );
  a.cyl(0, 0.79, 0, 0.479, 0.454, 0.081, wing.wood, 22);
  a.cyl(0, 0.837, 0, 0.464, 0.464, 0.017, wing.metal, 22);
  a.cyl(0, 0.852, 0, 0.45, 0.45, 0.02, wing.wood, 22);
}

function openVolume(a: Builder, x: number, y: number, z: number) {
  a.box(x, y, z, 0.64, 0.029, 0.436, wing.dark);
  for (const sign of [-1, 1]) {
    const angle = sign * 0.095,
      px = x + sign * 0.145;
    a.box(px, y + 0.052, z, 0.282, 0.069, 0.393, 'parchment', 0, 0, angle);
    for (let column = 0; column < 2; column++)
      for (let line = 0; line < 7; line++) {
        const offset = sign * (0.068 - column * 0.102);
        a.box(
          px + offset,
          y + 0.091 + offset * Math.sin(angle),
          z - 0.137 + line * 0.041,
          column === 1 && line % 3 === 1 ? 0.051 : 0.076,
          0.004,
          0.006,
          wing.wood,
          0,
          0,
          angle
        );
      }
  }
  a.box(x + 0.133, y + 0.026, z + 0.216, 0.021, 0.009, 0.119, 'cordovan');
}

function readingNook(a: Builder) {
  place(a, [0.66, floor, 4.01], -2.91, () => upholsteredSeat(a, 1.06));
  const tx = 1.42,
    tz = 3.18;
  place(a, [tx, floor, tz], 0, () => {
    readingTable(a);
    a.lathe(
      0,
      0.866,
      0,
      [
        [0.212, 0],
        [0.215, 0.029],
        [0.147, 0.078],
        [0.068, 0.122],
        [0.068, 0.173],
        [0.038, 0.218],
        [0.038, 0.75],
        [0.067, 0.785],
        [0.047, 0.828]
      ],
      wing.metal,
      14
    );
    const y = -2.82 - floor;
    a.lathe(
      0,
      y - 0.05,
      0,
      [
        [0.041, 0],
        [0.124, 0.015],
        [0.262, 0.062],
        [0.286, 0.098],
        [0.253, 0.152],
        [0.173, 0.199],
        [0.081, 0.214],
        [0.038, 0.228]
      ],
      'library-bell',
      18
    );
    a.ball(0, y - 0.022, 0, 0.094, 0.103, 0.092, 'lampglass', 10);
    a.cyl(0, y + 0.041, 0, 0.283, 0.284, 0.023, wing.metal, 18);
    a.rod([0, y + 0.14, 0], [0, 1.645, 0], 0.022, wing.metal, 0.022, 8);
  });
  place(a, [-0.23, floor, 3.24], -0.23, () => {
    a.box(0, 0.764, 0, 0.79, 0.079, 0.556, wing.wood);
    for (const x of [-0.31, 0.31])
      for (const z of [-0.2, 0.2]) a.rod([x, 0.73, z], [x * 1.1, 0.036, z * 1.12], 0.043, wing.wood, 0.024);
    openVolume(a, 0, 0.828, -0.012);
  });
}

function ceiling(a: Builder) {
  for (const x of [-3.57, -1.24, 1.12, 3.48]) {
    a.box(x, 4.59, 0, 0.128, 0.177, 9.14, wing.wood);
    a.box(x, 4.493, 0, 0.077, 0.029, 9.12, wing.edge);
  }
  for (const z of [-3.47, -1.21, 1.17, 3.46]) a.box(0, 4.61, z, 9.1, 0.119, 0.093, wing.wood);
  for (const z of [-3.51, -1.18, 1.16, 3.52])
    for (const x of [-3.51, -1.18, 1.16, 3.52]) {
      if (x < 0 === z < 0) {
        a.cyl(x, 4.578, z, 0.112, 0.117, 0.041, wing.wood, 8);
        a.cyl(x, 4.544, z, 0.065, 0.065, 0.03, wing.edge, 8);
      }
    }
  overhead(a, [-0.94, 1.49, 0.87], 3);
}

export function buildLibrary(a: Builder) {
  const lower = [0.62, 1.41, 2.53, 3.23],
    upper = [4.96, 5.69, 6.47, 7.34];
  for (const [x, width, seed, collection] of [
    [-3.86, 1.23, 4, 'indigo'],
    [1.96, 1.56, 21, 'folios'],
    [3.64, 1.72, 37, 'oxblood']
  ] as const) {
    place(a, [x, floor, -4.59], 0, () => shelves(a, width, lower, 0.13, 3.89, seed, x, collection));
  }
  const gallery = [
    [-3.41, 'oxblood', 8.04, 0.72, false, 'sun'],
    [-1.15, 'folios', 8.37, 0.68, true, 'seal'],
    [1.13, 'indigo', 8.22, 0.73, false, 'fan'],
    [3.4, 'reference', 7.99, 0.47, true, undefined]
  ] as const;
  for (const [i, [x, collection, top, rise, pointed, crest]] of gallery.entries()) {
    place(a, [x, floor, -4.59], 0, () => {
      shelves(a, 2.225, upper, 4.32, top, 154 + i * 93, x, collection);
      galleryArch(a, 2.225, top + 0.075, rise, pointed, crest);
    });
  }
  place(a, [-4.59, floor, -2.69], Math.PI / 2, () => shelves(a, 2.55, [], 0.13, 5.96, 101, 2.69, 'maps'));
  place(a, [-4.59, floor, 2.84], Math.PI / 2, () => {
    shelves(a, 2.29, [0.37, 0.91, 1.51], 0.13, 2.16, 289, -2.84, 'folios');
    lectern(a, 2.29, 2.22);
  });
  place(a, [-3.27, floor, 4.58], Math.PI, () => {
    shelves(a, 1.87, [0.38, 1.3, 2.53, 3.47], 0.13, 4.37, 299, 3.27, 'chained');
    galleryArch(a, 1.87, 4.48, 0.45, false);
  });
  mezzanine(a);
  travellingLadder(a);
  readingNook(a);
  ceiling(a);
  a.mesh(new a.T.PlaneGeometry(2.59, 5.28), 'library-runner', -0.84, floor + 0.008, -0.89, -Math.PI / 2);
  wallLamp(a, [-3.3, -1.78, -3.88]);
}
