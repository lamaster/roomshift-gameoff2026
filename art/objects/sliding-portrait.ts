import { BufferGeometry, Float32BufferAttribute, Matrix4, PlaneGeometry } from 'three';
import type { Builder } from '../../src/geometry';
import type { Control, Craft, HouseObject, Pose, ReadControl, Words, XYZ } from '../../src/objects/types';
import { buildPortraitMoulding, paintVesperPortrait } from '../backwall';
import { chapterKeyLength, drawWardKey } from './ward-key';
import { keyContact, keyHooks } from './key-stand';
import { solid, tau, type Point2 } from '../era-craft';

const portraitWidth = 1.74;
const portraitHeight = 2.22;
const tileWidth = portraitWidth / 3;
const tileHeight = portraitHeight / 3;
const canvasDepth = 0.018;
const hinge: XYZ = [-1.049, 0, 0.018];
const cradleKey: XYZ = [0.136, 0.06, -0.174];
const springStroke = 0.15;
const axleDepth = -0.216;
const presentationAngle = -0.26;
const keyLift = cradleKey[2] - axleDepth;
const keyCentre: XYZ = [
  cradleKey[0],
  cradleKey[1] - keyLift * Math.sin(presentationAngle),
  axleDepth + springStroke + keyLift * Math.cos(presentationAngle)
];
const keyAngle = -0.17;
const catchPivot: XYZ = [0.674, 0.071, -0.188];
const startingSeats = [0, 2, 3, 6, 1, 5, 7, 8];
const tileNames: Words[] = [
  ['Драпировка', 'Drapery'],
  ['Волосы', 'Hair'],
  ['Дуга астролябии', 'Astrolabe arc'],
  ['Левое плечо', 'Left shoulder'],
  ['Лицо', 'Face'],
  ['Воротник', 'Collar'],
  ['Рукав', 'Sleeve'],
  ['Цепочка часов', 'Watch chain']
];
const seatNames: Words[] = [
  ['Сверху слева', 'Top left'],
  ['Сверху', 'Top centre'],
  ['Сверху справа', 'Top right'],
  ['Слева', 'Middle left'],
  ['В центре', 'Centre'],
  ['Справа', 'Middle right'],
  ['Снизу слева', 'Bottom left'],
  ['Снизу', 'Bottom centre'],
  ['Снизу справа', 'Bottom right']
];
const seats = seatNames.map((label, slot) => ({
  point: [((slot % 3) - 1) * tileWidth, (1 - Math.floor(slot / 3)) * tileHeight, canvasDepth] as XYZ,
  label
}));
const tiles: Control[] = startingSeats.map((start, index) => ({
  id: 'tile' + (index + 1),
  label: tileNames[index],
  point: seats[start].point,
  start,
  goal: index,
  min: 0,
  max: 8,
  axis: [0, 0, 1],
  step: 0,
  voice: 'wood'
}));
const taxicab = (a: number, b: number) =>
  Math.abs((a % 3) - (b % 3)) + Math.abs(Math.floor(a / 3) - Math.floor(b / 3));
const neighbours = seats.map((_, index) =>
  seats.map((_, slot) => slot).filter((slot) => taxicab(index, slot) === 1)
);

function validValues(read: ReadControl) {
  const order = new Int8Array(9).fill(-1);
  for (let tile = 0; tile < tiles.length; tile++) {
    const slot = read(tiles[tile].id);
    if (!Number.isInteger(slot) || slot < 0 || slot >= order.length || order[slot] !== -1) return false;
    order[slot] = tile;
  }
  let inversions = 0;
  for (let a = 0; a < order.length; a++) {
    for (let b = a + 1; b < order.length; b++) {
      if (order[b] !== -1 && order[a] > order[b]) inversions++;
    }
  }
  return inversions % 2 === 0;
}

let lastLayout = -1;
let lastHint: { id: string; target: number } | null = null;
function nextSlide(read: ReadControl) {
  let layout = 0;
  for (const tile of tiles) layout = layout * 9 + read(tile.id);
  if (layout === lastLayout) return lastHint;
  lastLayout = layout;
  lastHint = null;
  const board = new Int8Array(9).fill(-1);
  let distance = 0;
  for (let tile = 0; tile < tiles.length; tile++) {
    const slot = read(tiles[tile].id);
    board[slot] = tile;
    distance += taxicab(slot, tile);
  }
  if (distance === 0) return null;
  const opening = board.indexOf(-1);
  function canFinish(hole: number, last: number, estimate: number, left: number): boolean {
    if (estimate > left) return false;
    if (estimate === 0) return true;
    for (const neighbour of neighbours[hole]) {
      if (neighbour === last) continue;
      const tile = board[neighbour];
      board[hole] = tile;
      board[neighbour] = -1;
      const remaining = estimate + taxicab(tile, hole) - taxicab(tile, neighbour);
      const found = canFinish(neighbour, hole, remaining, left - 1);
      board[hole] = -1;
      board[neighbour] = tile;
      if (found) {
        if (last === -1) lastHint = { id: tiles[tile].id, target: hole };
        return true;
      }
    }
    return false;
  }
  for (let limit = distance; limit <= 31; limit += 2) {
    if (canFinish(opening, -1, distance, limit)) break;
  }
  return lastHint;
}

function paintVelvet(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const shade = ctx.createRadialGradient(width * 0.45, height * 0.4, 0, width * 0.48, height * 0.48, width * 0.71);
  shade.addColorStop(0, '#843e4e');
  shade.addColorStop(0.65, '#5e2b3c');
  shade.addColorStop(1, '#351c2b');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  for (let y = 1; y < height; y += 3) {
    ctx.strokeStyle = y % 2 ? 'rgba(212,152,148,.12)' : 'rgba(42,24,38,.24)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 3) {
      const level = y + 0.8 * Math.sin(x * 0.19 + y * 0.08);
      if (x === 0) ctx.moveTo(x, level);
      else ctx.lineTo(x, level);
    }
    ctx.stroke();
  }
}

function paintedPiece(a: Builder, tile: number, at: XYZ) {
  const [x, y, z] = at;
  const w = tileWidth - 0.012,
    h = tileHeight - 0.012;
  a.box(x, y, z - 0.025, w, h, 0.04, 'walnut');
  ring(a, x, y, z - 0.0035, w - 0.006, h - 0.006, 0.003, 0.007, 'portrait-edge');
  const face = new PlaneGeometry(w - 0.012, h - 0.012);
  const uv = face.attributes.uv;
  const column = tile % 3,
    row = Math.floor(tile / 3);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (column + uv.getX(i)) / 3, (2 - row + uv.getY(i)) / 3);
  a.mesh(face, 'professor-in-oil', x, y, z);
}

function ring(
  a: Builder,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  band: number,
  d: number,
  material: string
) {
  for (const side of [-1, 1]) {
    a.box(x + (side * (w - band)) / 2, y, z, band, h, d, material);
    a.box(x, y + (side * (h - band)) / 2, z, w - 2 * band, band, d, material);
  }
}

function drawerLining(a: Builder) {
  const cx = 0.11,
    cy = 0.056;
  const halfWidth = 0.924,
    halfHeight = 1.143;
  const revealWidth = 0.689,
    revealHeight = 0.537;
  for (const side of [-1, 1]) {
    const h = halfHeight - side * cy - revealHeight;
    const y = side * (halfHeight - h * 0.5);
    a.box(0, y, -0.209, 2 * halfWidth, h, 0.051, 'panelwood');
    ring(a, 0, y, -0.18, 1.74, h - 0.115, 0.022, 0.017, 'walnut');
    ring(a, 0, y, -0.176, 1.688, h - 0.166, 0.006, 0.014, 'brass');
    const w = halfWidth - side * cx - revealWidth;
    a.box(side * (halfWidth - w * 0.5), cy, -0.209, w, revealHeight * 2, 0.051, 'panelwood');
  }
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1]
  ];
  const vertices: number[] = [];
  for (let i = 0; i < corners.length; i++) {
    const a0 = corners[i],
      a1 = corners[(i + 1) % corners.length];
    const outer = (s: number[]) => [cx + s[0] * revealWidth, cy + s[1] * revealHeight, -0.18];
    const inner = (s: number[]) => [cx + s[0] * 0.584, cy + s[1] * 0.441, -0.234];
    vertices.push(...outer(a0), ...outer(a1), ...inner(a1), ...outer(a0), ...inner(a1), ...inner(a0));
  }
  const trim = new BufferGeometry();
  trim.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  trim.computeVertexNormals();
  a.mesh(trim, 'walnut');
  ring(a, cx, cy, -0.18, 1.398, 1.092, 0.017, 0.02, 'brass');
  ring(a, cx, cy, -0.229, 1.174, 0.892, 0.015, 0.012, 'brass');
}

function portraitCradle({ a, part }: Craft) {
  const [x, y] = cradleKey;
  const oval = (width: number, height: number): Point2[] =>
    Array.from({ length: 48 }, (_, i) => {
      const angle = (i * tau) / 48;
      return [x + width * Math.cos(angle), y + height * Math.sin(angle)];
    });
  for (const side of [-1, 1]) {
    a.cyl(x + side * 0.334, y, -0.224, 0.051, 0.054, 0.02, 'iron', 16, Math.PI / 2);
    a.cyl(x + side * 0.334, y, -0.212, 0.035, 0.039, 0.012, 'brass', 14, Math.PI / 2);
  }
  part('portrait-plungers', () => {
    for (const side of [-1, 1]) {
      const sx = x + side * 0.334;
      a.rod([sx, y, -0.235], [sx, y, axleDepth], 0.019, 'gild', 0.019, 14);
    }
  });
  part('portrait-cradle', () => {
    for (const side of [-1, 1]) {
      const sx = x + side * 0.334;
      a.rod([sx - 0.028, y, axleDepth], [sx + 0.028, y, axleDepth], 0.011, 'brass', 0.011, 12);
    }
    solid(a, oval(0.516, 0.232), -0.218, 0.01, 'walnut');
    solid(a, oval(0.511, 0.226), -0.21, 0.009, 'gild');
    solid(a, oval(0.5, 0.213), -0.203, 0.006, 'portrait-leather');
    const welt = new a.T.TorusGeometry(1, 0.008, 6, 56);
    welt.scale(0.471, 0.186, 0.26);
    a.mesh(welt, 'portrait-welt', x, y, -0.194);
    keyHooks(a, cradleKey, chapterKeyLength.study, keyAngle, 'gild');
  });
  const [cx, cy, cz] = catchPivot;
  a.cyl(cx, cy, -0.214, 0.035, 0.042, 0.04, 'brass', 12, Math.PI / 2);
  part('portrait-catch', () => {
    solid(
      a,
      [
        [cx - 0.068, cy - 0.016],
        [cx - 0.026, cy - 0.021],
        [cx + 0.013, cy - 0.015],
        [cx + 0.019, cy],
        [cx + 0.012, cy + 0.018],
        [cx - 0.034, cy + 0.018],
        [cx - 0.068, cy + 0.012]
      ],
      cz - 0.01,
      0.014,
      'gild'
    );
  });
  a.cyl(cx, cy, cz + 0.007, 0.017, 0.017, 0.012, 'brass', 12, Math.PI / 2);
  a.box(cx, cy, cz + 0.014, 0.018, 0.003, 0.002, 'iron', 0, 0, 0.34);
  part('keyImpression', () => keyContact(a, cradleKey, chapterKeyLength.study, keyAngle, -0.195, '#371a27'));
  part('reward-key', () => drawWardKey(a, cradleKey, chapterKeyLength.study, keyAngle));
}

function runners(a: Builder, point: XYZ) {
  for (const side of [-1, 1]) {
    const y = point[1] + side * tileHeight * 0.365;
    a.box(point[0], y, -0.05, tileWidth - 0.058, 0.013, 0.009, 'ebony');
    a.box(point[0], y + 0.009, -0.045, tileWidth - 0.065, 0.006, 0.006, 'brass');
    for (const end of [-1, 1]) {
      a.cyl(point[0] + end * tileWidth * 0.423, y, -0.042, 0.013, 0.013, 0.007, 'brass', 8, Math.PI / 2);
    }
  }
}

function build(kit: Craft) {
  const { a, part } = kit;
  a.canvasMat('professor-in-oil', 400, 520, paintVesperPortrait, { roughness: 0.96 });
  a.canvasMat('reliquary-velvet', 240, 160, paintVelvet, { roughness: 0.97 });
  a.material('portrait-edge', { color: '#977657', roughness: 0.84 });
  a.material('portrait-leather', { color: '#752f41', roughness: 0.88 }).userData.glow = 0.085;
  a.material('portrait-welt', { color: '#ac7160', roughness: 0.64, metalness: 0.12 });
  a.box(0, 0, -0.286, 2.03, 2.49, 0.055, 'woodgrain');
  ring(a, 0, 0, -0.176, 2.03, 2.49, 0.076, 0.182, 'walnut');
  ring(a, 0, 0, -0.086, 2.03, 2.49, 0.044, 0.014, 'oak');
  ring(a, 0, 0, -0.246, 1.9, 2.36, 0.018, 0.015, 'brass');
  a.box(0, 0, -0.2485, 1.83, 2.27, 0.026, 'panelwood');
  drawerLining(a);
  kit.face([0.11, 0.056, -0.233], 1.174, 0.894, 'reliquary-velvet');
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      const x = 0.11 + sx * 0.671,
        y = 0.056 + sy * 0.518;
      a.cyl(x, y, -0.179, 0.022, 0.02, 0.012, 'gild', 11, Math.PI / 2);
      a.box(x, y, -0.172, 0.021, 0.003, 0.002, 'iron', 0, 0, sx * sy * 0.49);
    }
  portraitCradle(kit);
  for (const y of [-0.77, 0.77]) {
    a.box(hinge[0] + 0.052, y, -0.098, 0.111, 0.22, 0.018, 'iron');
    a.rod([hinge[0], y - 0.117, hinge[2]], [hinge[0], y + 0.117, hinge[2]], 0.019, 'brass', 0.019, 10);
    for (const end of [-1, 1]) {
      a.cyl(hinge[0], y + end * 0.083, hinge[2], 0.033, 0.033, 0.078, 'brass', 12);
      a.ball(hinge[0], y + end * 0.132, hinge[2], 0.028, 0.027, 0.028, 'gild', 9);
    }
  }
  part('strike-bolt', () => {
    a.rod([0.944, 0.04, -0.115], [1.032, 0.04, -0.115], 0.025, 'gild', 0.025, 10);
    a.box(0.977, 0.04, -0.13, 0.061, 0.087, 0.049, 'brass');
  });
  part('picture-leaf', () => {
    a.box(0, 0, -0.124, 2.005, 2.484, 0.054, 'woodgrain');
    for (const side of [-1, 1]) {
      a.box(side * 0.871, 0, -0.144, 0.125, 2.36, 0.024, 'walnut');
      a.box(0, side * 0.942, -0.149, 1.65, 0.089, 0.021, 'oak');
      a.box(side * 0.964, 0, -0.034, 0.078, 2.45, 0.132, 'walnut');
      a.box(0, side * 1.196, -0.033, 1.87, 0.09, 0.132, 'walnut');
    }
    buildPortraitMoulding(a, 0, 0, portraitWidth, portraitHeight, 0);
    for (let slot = 0; slot < 8; slot++) {
      const point = seats[slot].point;
      a.box(point[0], point[1], -0.077, tileWidth - 0.009, tileHeight - 0.009, 0.037, 'panelwood');
      runners(a, point);
    }
    for (const y of [-0.77, 0.77]) {
      a.box(-0.656, y, -0.151, 0.529, 0.052, 0.019, 'iron');
      for (const x of [-0.87, -0.62, -0.42]) {
        a.cyl(x, y, -0.164, 0.019, 0.014, 0.008, 'brass', 10, Math.PI / 2);
      }
      a.cyl(hinge[0], y, hinge[2], 0.033, 0.033, 0.079, 'gild', 12);
      a.box(hinge[0] + 0.061, y, -0.001, 0.135, 0.071, 0.026, 'brass');
    }
  });
  const last = seats[8].point;
  part('last-shutter', () => {
    a.box(last[0], last[1], -0.055, tileWidth - 0.009, tileHeight - 0.009, 0.015, 'panelwood');
    runners(a, last);
  });
  part('last-canvas', () => paintedPiece(a, 8, last));
  for (const tile of tiles) part(tile.id, () => paintedPiece(a, tile.goal, tile.point));

  const referenceX = 1.235,
    referenceY = 0.12;
  a.torus(referenceX, referenceY + 0.253, -0.129, 0.023, 0.006, 'brass');
  a.rod([referenceX, referenceY + 0.259, -0.19], [referenceX, referenceY + 0.259, -0.123], 0.01, 'brass');
  for (const side of [-1, 1])
    a.rod(
      [referenceX, referenceY + 0.243, -0.133],
      [referenceX + side * 0.079, referenceY + 0.176, -0.128],
      0.006,
      'brass'
    );
  a.box(referenceX, referenceY, -0.144, 0.286, 0.363, 0.041, 'walnut');
  ring(a, referenceX, referenceY, -0.117, 0.286, 0.363, 0.013, 0.02, 'gild');
  a.box(referenceX, referenceY, -0.12, 0.259, 0.336, 0.015, 'parchment');
  kit.face([referenceX, referenceY, -0.111], 0.229, 0.298, 'professor-in-oil');
}

const leafMatrix = new Matrix4();
const tileMatrix = new Matrix4();
const cradleMatrix = new Matrix4();
const smoothstep = (t: number) => {
  const s = Math.min(1, Math.max(0, t));
  return s * s * (3 - 2 * s);
};
function animate(p: Pose) {
  const phase = p.phase;
  const cover = p.previewCover ?? 0;
  const uncover = Math.max(smoothstep(phase / 0.22), smoothstep(cover / 0.48));
  const lift = Math.max(smoothstep((phase - 0.22) / 0.16), smoothstep((cover - 0.48) / 0.52));
  const swing = smoothstep((phase - 0.38) / 0.37);
  const angle = -1.52 * swing;
  const cosine = Math.cos(angle),
    sine = Math.sin(angle);
  leafMatrix
    .makeRotationY(angle)
    .setPosition(hinge[0] * (1 - cosine) - hinge[2] * sine, 0, hinge[2] * (1 - cosine) + hinge[0] * sine);
  p.matrix('picture-leaf', leafMatrix);
  p.matrix('last-shutter', tileMatrix.makeTranslation(-uncover * tileWidth, 0, 0).premultiply(leafMatrix));
  p.matrix('last-canvas', tileMatrix.makeTranslation(0, 0, -0.101 * (1 - lift)).premultiply(leafMatrix));
  p.shift('strike-bolt', -0.086 * smoothstep((phase - 0.3) / 0.083), 0, 0);
  const release = smoothstep((phase - 0.56) / 0.15);
  const extension = springStroke * smoothstep((phase - 0.68) / 0.23);
  p.turn('portrait-catch', catchPivot, [0, 0, 1], 1.42 * release);
  p.scale('portrait-plungers', [cradleKey[0], cradleKey[1], -0.235], [1, 1, 1 + extension / (axleDepth + 0.235)]);
  const tilt = presentationAngle * smoothstep((phase - 0.73) / 0.18);
  cradleMatrix
    .makeTranslation(cradleKey[0], cradleKey[1], axleDepth + extension)
    .multiply(tileMatrix.makeRotationX(tilt))
    .multiply(tileMatrix.makeTranslation(-cradleKey[0], -cradleKey[1], -axleDepth));
  for (const part of ['portrait-cradle', 'keyImpression', 'reward-key']) p.matrix(part, cradleMatrix);
  const inRecess = swing > 0.16 && !p.keyTaken;
  p.visible('keyImpression', inRecess);
  p.visible('reward-key', inRecess);
  if (swing > 0) {
    for (const tile of tiles) {
      const from = tile.point,
        to = seats[tile.goal].point;
      p.matrix(tile.id, tileMatrix.makeTranslation(to[0] - from[0], to[1] - from[1], 0).premultiply(leafMatrix));
    }
  }
}

export const slidingPortrait: HouseObject = {
  id: 'portrait',
  room: 'study',
  revision: 'mantel-portrait-1',
  name: ['Портрет Веспера', 'Vesper’s portrait'],
  goal: [
    'Сдвигайте фрагменты в свободное место, чтобы восстановить портрет.',
    'Slide the pieces into the empty space to restore the portrait.'
  ],
  working: ['Рама открывается.', 'The frame swings open.'],
  success: ['В тайнике за картиной лежит ключ.', 'The key is in the recess behind the painting.'],
  origin: [0.14, 0.22, -3.285],
  eye: [0.175, 0.07, 3.3],
  look: [0.09, 0.035, -0.03],
  width: 2.9,
  height: 3.05,
  controls: tiles,
  placement: { slide: true, seats },
  voice: 'wood',
  latches: true,
  rewardView: {
    eye: [0.41, 0.15, 1.8],
    look: keyCentre,
    width: 1.23,
    height: 0.81,
    reveal: { from: 0.54, to: 0.92 }
  },
  practical: { point: [0.58, 0.37, 0.35], color: [1, 0.83, 0.66], power: 0.38 },
  pickup: { point: keyCentre, radius: 0.36 },
  completionSeconds: 2.8,
  validValues,
  canSet: (_id, from, to, read) => neighbours[from].includes(to) && tiles.every((tile) => read(tile.id) !== to),
  hint: nextSlide,
  blocked: () => [
    'Только соседняя плитка может занять пустое место.',
    'Only a neighbouring tile can slide into the gap.'
  ],
  build,
  pose: animate
};
