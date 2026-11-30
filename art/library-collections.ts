import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import { ellipse, finish, patch, panel, solid, stroke, tau, type Brush, type Point2 } from './era-craft';
import { wing } from './wing-furnishings';

const paper = 'library-folio-edge',
  chart = 'library-estuary',
  rollEnd = 'library-scroll-end',
  cloth = 'library-indigo-cloth';
const floor = -4.787;

function estuary(c: Brush, w: number, h: number) {
  const r = random(3411);
  c.fillStyle = '#9da8a7';
  c.fillRect(0, 0, w, h);
  c.save();
  c.scale(w / 288, h / 208);
  for (let i = 0; i < 9; i++)
    stroke(
      c,
      [
        [0, i * 34 - 62],
        [288, i * 34 + 29]
      ],
      '#8e9799',
      0.85
    );
  for (let i = 0; i < 15; i++)
    stroke(
      c,
      [
        [i * 30 - 90, 0],
        [i * 30 + 43, 208]
      ],
      '#87939a',
      0.65
    );
  const north = (x: number) =>
    46 + 23 * Math.sin(x * 0.019 + 0.4) + 15 * Math.sin(x * 0.041) - 0.055 * x + 6 * Math.sin(x * 0.11);
  const south = (x: number) => 152 + 23 * Math.sin(x * 0.023 - 0.38) + 9 * Math.cos(x * 0.079) - 0.09 * x;
  const coast = (edge: (x: number) => number, top: boolean) => {
    const pts: Point2[] = [];
    for (let x = -3; x < 294; x += 3) pts.push([x, edge(x)]);
    const land: Point2[] = [...pts, [293, top ? -3 : 211], [-3, top ? -3 : 211]];
    patch(c, land, '#d1b682');
    stroke(c, pts, '#665b53', 1.75);
    for (const d of [3.4, 6.9, 10.5])
      stroke(
        c,
        pts.map(([x, y]) => [x, y + (top ? d : -d)]),
        '#75878d',
        0.64
      );
    for (let j = 0; j < 145; j++) {
      const x = 11 + r() * 264,
        coastY = edge(x),
        y = top ? 7 + r() * (coastY - 15) : coastY + 8 + r() * (194 - coastY);
      if (y < 6 || y > 202) continue;
      stroke(
        c,
        [
          [x - 2.3, y + 1.8],
          [x, y - 1.6],
          [x + 1.5, y - 0.45]
        ],
        '#9d865e',
        0.8
      );
    }
  };
  coast(north, true);
  coast(south, false);
  patch(
    c,
    [
      [78, 102],
      [87, 93],
      [104, 85],
      [124, 85],
      [117, 91],
      [102, 95],
      [93, 104],
      [83, 107]
    ],
    '#c6ab7d'
  );
  for (const x of [46, 177, 205, 239]) {
    const y = north(x);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? '#8f6153' : '#82644f';
      c.fillRect(x - 6 + r() * 12, y - 7 - r() * 7, 1.7 + r() * 1.9, 2.6);
    }
    stroke(
      c,
      [
        [x - 3, y - 4],
        [x + 1, y],
        [x + 4, y + 4],
        [x + 10, y + 5]
      ],
      '#725a48',
      1.7
    );
  }
  const cx = 226,
    cy = 148;
  c.save();
  c.translate(cx, cy);
  c.strokeStyle = '#775e4c';
  c.lineWidth = 0.8;
  for (const radius of [14, 17, 22]) {
    c.beginPath();
    c.arc(0, 0, radius, 0, tau);
    c.stroke();
  }
  for (let i = 0; i < 8; i++) {
    c.save();
    c.rotate((i * Math.PI) / 4);
    const len = i % 2 ? 14 : 26;
    patch(
      c,
      [
        [0, -len],
        [-3.8, -4],
        [0, 0]
      ],
      '#756151'
    );
    patch(
      c,
      [
        [0, -len],
        [0, 0],
        [3.8, -4]
      ],
      '#e3cca0'
    );
    c.restore();
  }
  c.restore();
  for (let y = 9; y < 207; y += 17) {
    c.fillStyle = '#74624f';
    c.fillRect(5, y, 3.8, 1);
    c.fillRect(280, y, 3, 1);
  }
  const border = (n: number, col: string) => {
    c.strokeStyle = col;
    c.lineWidth = 1.0;
    c.strokeRect(n, n, 288 - 2 * n, 208 - 2 * n);
  };
  border(4, '#766554');
  border(8, '#977e61');
  for (let i = 0; i < 1800; i++) {
    c.fillStyle = i % 2 ? 'rgba(78,59,50,.082)' : 'rgba(255,234,185,.15)';
    c.fillRect(r() * 288, r() * 208, 0.55 + r() * 1.6, 0.65);
  }
  c.restore();
}

function plate(c: Brush, w: number, h: number, right: boolean) {
  c.fillStyle = '#cfbc99';
  c.fillRect(0, 0, w, h);
  c.save();
  c.scale(w / 128, h / 144);
  c.strokeStyle = '#9a8566';
  c.lineWidth = 1.1;
  c.strokeRect(6, 6, 116, 132);
  c.strokeStyle = '#ada183';
  c.lineWidth = 0.6;
  c.strokeRect(9, 9, 110, 126);
  if (right) {
    const stem: Point2[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      stem.push([47 + 17 * t + 17 * t * t, 123 - 101 * t]);
    }
    stroke(c, stem, '#74614c', 1.7);
    for (let i = 1; i < 18; i++) {
      const t = i / 18,
        x = 47 + 17 * t + 17 * t * t,
        y = 123 - 101 * t,
        length = Math.sin(t * Math.PI) * 22 + 1.5;
      for (const s of [-1, 1]) {
        const tip: Point2 = [x + s * length, y - length * 0.76];
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + s * length * 0.74, y - length * 0.12, ...tip);
        c.quadraticCurveTo(x + s * length * 0.29, y - length * 0.73, x, y);
        c.fillStyle = i % 2 ? '#787860' : '#7c7058';
        c.fill();
        stroke(c, [[x, y], tip], '#b29c72', 0.7);
      }
    }
  } else {
    for (const s of [-1, 1]) {
      c.save();
      c.translate(64, 70);
      c.scale(s, 1);
      c.fillStyle = '#987460';
      c.strokeStyle = '#645a50';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(0, -2);
      c.bezierCurveTo(11, -13, 27, -29, 40, -28);
      c.quadraticCurveTo(45, -5, 14, 4);
      c.bezierCurveTo(42, 3, 30, 26, 16, 25);
      c.quadraticCurveTo(6, 20, 0, 4);
      c.closePath();
      c.fill();
      c.stroke();
      ellipse(c, 23, -13, 6, 4.5, '#625851');
      ellipse(c, 23, -13, 2.9, 2.1, '#c4ac82');
      for (let k = 0; k < 4; k++)
        stroke(
          c,
          [
            [2, 2],
            [14 + 3 * k, -7 - 4 * k],
            [26 + 3 * k, -17 - 2 * k]
          ],
          '#6e6255',
          0.8
        );
      c.restore();
    }
    stroke(
      c,
      [
        [61, 57],
        [64, 65],
        [64, 86]
      ],
      '#645548',
      2.7
    );
    for (const s of [-1, 1])
      stroke(
        c,
        [
          [64, 64],
          [64 + 4 * s, 53],
          [64 + 9 * s, 49]
        ],
        '#62564b',
        0.8
      );
  }
  c.restore();
}

export function collectionMaterials(a: Builder) {
  a.canvasMat(chart, 288, 208, estuary, { roughness: 0.93 });
  a.canvasMat('library-moth-plate', 128, 144, (c, w, h) => plate(c, w, h, false), { roughness: 0.92 });
  a.canvasMat('library-fern-plate', 128, 144, (c, w, h) => plate(c, w, h, true), { roughness: 0.92 });
  a.canvasMat(
    rollEnd,
    64,
    64,
    (c, w, h) => {
      c.fillStyle = '#caaf80';
      c.fillRect(0, 0, w, h);
      c.save();
      c.translate(w / 2, h / 2);
      c.strokeStyle = '#8c7055';
      c.lineWidth = 1.4;
      c.beginPath();
      for (let i = 0; i <= 138; i++) {
        const t = i / 138,
          rad = 3 + t * 28.5,
          ang = t * 13.2;
        c.lineTo(rad * Math.cos(ang), rad * Math.sin(ang));
      }
      c.stroke();
      ellipse(c, 0, 0, 3.2, 3.4, '#6e584c');
      c.restore();
    },
    { roughness: 0.89 }
  );
  a.canvasMat(
    paper,
    120,
    88,
    (c, w, h) => {
      const rand = random(934);
      c.fillStyle = '#caad87';
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 1.5) {
        c.strokeStyle = y % 3 ? 'rgba(226,208,163,.6)' : 'rgba(109,80,69,.45)';
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(0, y);
        c.quadraticCurveTo(w * 0.55, y + rand() * 2, w, y + rand() * 1.8);
        c.stroke();
      }
    },
    { roughness: 0.94 }
  );
  const spines = [
    ['#5a4256', '#b89775'],
    ['#454d65', '#a6a5aa'],
    ['#794334', '#cba07d']
  ];
  for (const [i, [field, line]] of spines.entries())
    a.canvasMat(
      'library-atlas-spine-' + i,
      128,
      32,
      (c, w, h) => {
        c.fillStyle = field;
        c.fillRect(0, 0, w, h);
        for (const x of [5, 10, 28, 96, 118, 124]) {
          c.fillStyle = '#322b34';
          c.fillRect(x, 0, 3.4, h);
          c.fillStyle = line;
          c.fillRect(x + 0.5, 2, 1.35, h - 4);
        }
        c.strokeStyle = line;
        c.lineWidth = 1.15;
        c.strokeRect(38, 5, 51, 22);
        for (const x of [52, 64, 76]) {
          c.save();
          c.translate(x, 16);
          c.rotate(Math.PI / 4);
          c.strokeRect(-2.6, -2.6, 5.2, 5.2);
          c.restore();
        }
      },
      { roughness: 0.65 }
    );
  finish(a, cloth, '#454862', 0.06, 0.85);
}

export function flatFolios(a: Builder, width: number, y: number, worldU: number, seed: number) {
  const r = random(seed),
    stacks = width > 1.56 ? 2 : 1,
    span = (width - 0.19) / stacks;
  for (let j = 0; j < stacks; j++) {
    const cx = -width * 0.5 + 0.095 + span * (j + 0.5),
      count = 2 + ((seed + j) % 3);
    let level = y;
    for (let i = 0; i < count; i++) {
      const w = span * (0.68 + r() * 0.19),
        x = cx + (r() - 0.5) * 0.084;
      const height = 0.078 + r() * 0.034,
        depth = 0.348 + r() * 0.051,
        z = 0.195 + (r() - 0.5) * 0.025;
      const cover = [cloth, 'cordovan', 'library-calf-2'][(seed + i + j) % 3];
      a.box(x, level + height * 0.5, z, w - 0.025, height - 0.005, depth - 0.036, paper);
      a.box(x, level + 0.009, z, w, 0.018, depth, cover);
      a.box(x, level + height + 0.002, z, w, 0.018, depth, cover);
      if ((seed + i + j) % 3 !== 0) {
        a.box(
          x,
          level + height * 0.5,
          z + depth * 0.5 - 0.004,
          w - 0.01,
          height + 0.012,
          0.027,
          'library-atlas-spine-' + ((i + j + seed) % 3)
        );
      }
      const end = x - w * 0.5 + 0.018;
      if (!a.grid.onCut(worldU + end, 0.034))
        a.box(end, level + (height + 0.011) * 0.5, z, 0.037, height - 0.025, depth - 0.014, cover);
      level += height + 0.018;
    }
  }
}

function chartMount(a: Builder, width: number, bottom: number, height: number) {
  const mapWidth = width - 0.34,
    mid = bottom + height * 0.5;
  a.box(0, mid, 0.193, mapWidth + 0.085, height + 0.063, 0.039, wing.dark);
  panel(a, 0, mid, 0.216, mapWidth, height, chart);
  for (const y of [bottom - 0.02, bottom + height + 0.013]) {
    a.rod([-mapWidth * 0.5 - 0.092, y, 0.23], [mapWidth * 0.5 + 0.092, y, 0.23], 0.049, wing.wood, 0.049, 10);
    for (const s of [-1, 1])
      a.cyl(s * (mapWidth / 2 + 0.098), y, 0.23, 0.061, 0.061, 0.036, wing.metal, 10, 0, 0, Math.PI / 2);
  }
}

function chartDrawers(a: Builder, width: number, worldU: number) {
  const inner = width - 0.225,
    half = inner * 0.5,
    faceDepth = 0.432;
  for (const [i, y] of [0.37, 0.69, 1.01, 1.33, 1.65, 1.97].entries()) {
    a.box(0, y, 0.185, inner, 0.293, 0.441, i % 2 ? wing.wood : wing.dark);
    a.box(0, y, faceDepth - 0.015, inner - 0.071, 0.236, 0.045, wing.wood);
    if (a.grid.onCut(floor + y, 0.07)) continue;
    for (const side of [-1, 1]) {
      const cx = side * half * 0.51;
      if (a.grid.onCut(worldU + cx, 0.143)) continue;
      a.box(cx, y + 0.026, faceDepth + 0.011, 0.236, 0.065, 0.03, wing.metal);
      a.rod(
        [cx - 0.074, y + 0.005, faceDepth + 0.017],
        [cx - 0.074, y - 0.018, faceDepth + 0.074],
        0.014,
        wing.edge,
        0.014,
        6
      );
      a.rod(
        [cx + 0.074, y + 0.005, faceDepth + 0.017],
        [cx + 0.074, y - 0.018, faceDepth + 0.074],
        0.014,
        wing.edge,
        0.014,
        6
      );
      a.rod(
        [cx - 0.074, y - 0.018, faceDepth + 0.074],
        [cx + 0.074, y - 0.018, faceDepth + 0.074],
        0.018,
        wing.metal,
        0.018,
        8
      );
    }
  }
}

function scrollcase(a: Builder, width: number, y: number, worldU: number, seed: number) {
  const r = random(seed),
    inner = width - 0.24,
    span = inner * 0.5;
  a.box(0, y - 0.047, 0.149, inner, 0.093, 0.449, wing.wood);
  a.box(0, y + 0.245, 0.129, 0.06, 0.49, 0.435, wing.wood);
  for (const s of [-1, 1]) {
    const center = s * span * 0.5;
    for (const [j, dy] of [
      [-1, 0.116],
      [0, 0.11],
      [1, 0.113],
      [-0.5, 0.268],
      [0.5, 0.278]
    ]) {
      const x = center + j * 0.226,
        cy = y + dy,
        rad = 0.094 + r() * 0.017,
        z = 0.167 + r() * 0.066;
      if (a.grid.onCut(worldU + x, rad + 0.015) || a.grid.onCut(floor + cy, rad + 0.015)) continue;
      a.cyl(x, cy, z, rad, rad, 0.422, 'parchment', 10, Math.PI / 2);
      a.mesh(new a.T.CircleGeometry(rad * 0.94, 12), rollEnd, x, cy, z + 0.213);
      a.cyl(x, cy, z + 0.002, rad + 0.004, rad + 0.004, 0.042, s === 1 ? cloth : 'cordovan', 10, Math.PI / 2);
    }
  }
}

export function chartCabinet(a: Builder, width: number, worldU: number) {
  chartDrawers(a, width, worldU);
  for (const [i, y] of [2.238, 2.95].entries()) scrollcase(a, width, y, worldU, 71 + i * 37);
  a.box(0, 3.56, 0.15, width - 0.16, 0.091, 0.468, wing.wood);
  chartMount(a, width, 3.82, 1.91);
  const half = width / 2 - 0.09;
  for (const s of [-1, 1])
    a.rod([s * (half - 0.091), 5.88, 0.28], [s * (half - 0.091), 5.79, 0.237], 0.022, wing.metal, 0.022, 8);
}

const chainLeather = ['library-calf-0', 'library-calf-2', 'library-calf-1', 'library-calf-4'];
function keeperChain(a: Builder, x: number, y: number, height: number, j: number) {
  const count = 6,
    link = new a.T.TorusGeometry(0.025, 0.006, 4, 8);
  const root = y + height * 0.77,
    tip = y + 0.348;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1),
      cx = x + (t - 0.5) * 0.144,
      cy = root + (tip - root) * t - 0.137 * Math.sin(Math.PI * t),
      cz = 0.42 + 0.095 * t;
    a.mesh(link, wing.metal, cx, cy, cz, 0, (i + j) % 2 ? 0.28 : -0.69, 0.43 * (2 * t - 1), 1, 1.29, 1);
  }
}

export function chainedFolioRow(a: Builder, width: number, y: number, worldU: number, row: number) {
  const count = 4,
    span = (width - 0.26) / count;
  for (let i = 0; i < count; i++) {
    let x = (i - (count - 1) / 2) * span + (i % 2 ? 0.012 : -0.012);
    const bookW = 0.243 + (i % 2) * 0.024,
      h = 0.58 + ((i + row) % 3) * 0.062,
      leather = chainLeather[(i + row) % chainLeather.length];
    const margin = bookW * 0.5 + 0.034;
    for (const cut of a.grid.cuts) {
      const d = worldU + x - cut;
      if (Math.abs(d) < margin) x += d >= 0 ? margin - d : -margin - d;
    }
    a.box(x, y + h * 0.5, 0.196, bookW - 0.023, h - 0.027, 0.402, paper);
    for (const s of [-1, 1]) a.box(x + s * (bookW * 0.5 - 0.006), y + h * 0.5, 0.202, 0.026, h, 0.435, leather);
    a.box(x, y + h * 0.5, -0.001, bookW, h, 0.024, leather);
    for (const t of [0.235, 0.77]) {
      const cy = y + h * t;
      if (!a.grid.onCut(floor + cy, 0.033)) a.box(x + 0.022, cy, 0.409, 0.193, 0.035, 0.022, wing.metal);
    }
    if (!a.grid.onCut(floor + y + h * 0.56, 0.16)) keeperChain(a, x + 0.003, y, h, i);
  }
  const h = 0.348;
  for (const s of [-1, 1])
    a.rod(
      [s * (width * 0.5 - 0.12), y + h, 0.315],
      [s * (width * 0.5 - 0.12), y + h, 0.514],
      0.026,
      wing.metal,
      0.023,
      8
    );
  a.rod([-width * 0.5 + 0.105, y + h, 0.514], [width * 0.5 - 0.105, y + h, 0.514], 0.022, wing.metal, 0.022, 8);
}

function atlasLeaves(a: Builder) {
  const half = 0.352,
    h = 0.865,
    depth = 0.051;
  for (const [i, s] of [-1, 1].entries()) {
    const x = s * (half - 0.011),
      ang = s * 0.078,
      matrix = new a.T.Matrix4().makeRotationY(ang);
    matrix.setPosition(x, 0.0, 0.067);
    const start = a.parts.length;
    a.box(0, 0, 0, half * 2 + 0.022, h + 0.037, 0.035, cloth);
    a.box(0, 0, 0.031, half * 2 - 0.007, h, depth, paper);
    panel(a, 0, 0, 0.058, half * 2 - 0.014, h - 0.012, i ? 'library-fern-plate' : 'library-moth-plate');
    for (let j = start; j < a.parts.length; j++) a.parts[j].m.premultiply(matrix);
  }
  a.box(0.185, -h * 0.56, 0.08, 0.032, 0.137, 0.014, 'cordovan', 0, 0, 0.069);
}

export function lectern(a: Builder, width: number, height: number) {
  const start = a.parts.length,
    leafAngle = -0.48,
    depth = 0.31;
  a.box(0, 0, 0, width - 0.18, 0.99, 0.063, wing.wood);
  a.box(0, -0.517, 0.048, width - 0.1, 0.091, 0.162, wing.wood);
  a.box(0, -0.489, 0.128, width - 0.23, 0.031, 0.022, wing.metal);
  atlasLeaves(a);
  const mount = new a.T.Matrix4().makeRotationX(leafAngle);
  mount.setPosition(0, height + 0.485, depth);
  for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(mount);
  for (const s of [-1, 1]) {
    const x = s * (width * 0.5 - 0.22);
    a.rod([x, height - 0.028, 0.088], [x, height + 0.775, 0.152], 0.055, wing.wood, 0.043, 8);
    a.rod([x, height - 0.013, 0.421], [x, height + 0.43, 0.288], 0.038, wing.metal, 0.033, 8);
  }
}

export function galleryArch(
  a: Builder,
  width: number,
  base: number,
  rise: number,
  pointed: boolean,
  crest?: 'sun' | 'seal' | 'fan'
) {
  const radius = width * 0.5 - 0.065,
    inner = radius - 0.12;
  const curve = (u: number) => (pointed ? 1 - Math.pow(Math.abs(u), 1.16) : Math.sqrt(Math.max(0, 1 - u * u)));
  const outer: Point2[] = [],
    inside: Point2[] = [];
  for (let k = 0; k <= 16; k++) {
    const s = k / 8 - 1;
    outer.push([s * radius, base + rise * curve(s)]);
    inside.push([s * inner, base - 0.005 + (rise - 0.12) * curve(s)]);
  }
  if (crest) {
    const back = inside.map(([x, y]) => [x, base + (y - base) * 0.94] as Point2);
    solid(a, back, 0.092, 0.063, crest === 'sun' ? 'cordovan' : crest === 'fan' ? cloth : wing.shadow);
    if (crest === 'seal') {
      const cy = base + 0.214;
      a.cyl(0, cy, 0.171, 0.131, 0.131, 0.026, wing.metal, 12, Math.PI / 2);
      a.cyl(0, cy, 0.19, 0.104, 0.104, 0.018, wing.dark, 12, Math.PI / 2);
      solid(
        a,
        [
          [-0.068, cy],
          [0, cy + 0.084],
          [0.068, cy],
          [0, cy - 0.084]
        ],
        0.203,
        0.009,
        wing.edge
      );
    } else {
      const n = crest === 'sun' ? 7 : 5;
      for (let i = 0; i < n; i++) {
        const ang = 0.31 + ((Math.PI - 0.62) * i) / (n - 1),
          rx = crest === 'sun' ? 0.37 : 0.54;
        a.rod(
          [Math.cos(ang) * 0.071, base + 0.046 + Math.sin(ang) * 0.058, 0.185],
          [Math.cos(ang) * rx, base + 0.046 + Math.sin(ang) * rise * 0.56, 0.182],
          0.018,
          wing.metal,
          0.011,
          7
        );
      }
      a.cyl(0, base + 0.053, 0.183, 0.083, 0.083, 0.035, wing.edge, 12, Math.PI / 2);
    }
  }
  for (let i = 1; i < outer.length; i++) {
    const band = [outer[i - 1], outer[i], inside[i], inside[i - 1]];
    solid(a, band, 0.208, 0.212, wing.wood);
    a.rod(
      [outer[i - 1][0], outer[i - 1][1], 0.426],
      [outer[i][0], outer[i][1], 0.426],
      0.023,
      wing.edge,
      0.023,
      6
    );
  }
  for (const s of [-1, 1]) {
    a.box(s * (radius - 0.056), base - 0.091, 0.31, 0.151, 0.205, 0.238, wing.wood);
    a.box(s * (radius - 0.056), base - 0.014, 0.318, 0.19, 0.049, 0.26, wing.edge);
  }
}
