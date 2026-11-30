import {BufferGeometry, Float32BufferAttribute, Matrix4, PlaneGeometry} from 'three';
import type {Builder} from '../../src/geometry';
import type {Control, Craft, HouseObject, Pose, ReadControl, Words, XYZ} from '../../src/objects/types';
import {buildPortraitMoulding, paintVesperPortrait} from '../backwall';
import {chapterKeyLength, drawWardKey} from './ward-key';
import {keyContact, keyHooks} from './key-stand';
import {solid, tau, type Point2} from '../era-craft';

const portraitWidth = 1.74;
const portraitHeight = 2.22;
const tileWidth = portraitWidth / 3;
const tileHeight = portraitHeight / 3;
const canvasDepth = .018;
const hinge: XYZ = [-1.049, 0, .018];
const cradleKey: XYZ = [.136, .060, -.174];
const springStroke = .15;
const axleDepth = -.216;
const presentationAngle = -.26;
const keyLift = cradleKey[2] - axleDepth;
const keyCentre: XYZ = [cradleKey[0], cradleKey[1] - keyLift * Math.sin(presentationAngle), axleDepth + springStroke + keyLift * Math.cos(presentationAngle)];
const keyAngle = -.17;
const catchPivot: XYZ = [.674, .071, -.188];
const startingSeats = [0, 2, 3, 6, 1, 5, 7, 8];
const tileNames: Words[] = [
  ['Драпировка', 'Drapery'], ['Волосы', 'Hair'], ['Дуга астролябии', 'Astrolabe arc'],
  ['Левое плечо', 'Left shoulder'], ['Лицо', 'Face'], ['Воротник', 'Collar'],
  ['Рукав', 'Sleeve'], ['Цепочка часов', 'Watch chain']
];
const seatNames: Words[] = [
  ['Сверху слева', 'Top left'], ['Сверху', 'Top centre'], ['Сверху справа', 'Top right'],
  ['Слева', 'Middle left'], ['В центре', 'Centre'], ['Справа', 'Middle right'],
  ['Снизу слева', 'Bottom left'], ['Снизу', 'Bottom centre'], ['Снизу справа', 'Bottom right']
];
const seats = seatNames.map((label, slot) => ({
  point: [(slot % 3 - 1) * tileWidth, (1 - Math.floor(slot / 3)) * tileHeight, canvasDepth] as XYZ,
  label
}));
const tiles: Control[] = startingSeats.map((start, index) => ({
  id: 'tile' + (index + 1), label: tileNames[index], point: seats[start].point, start, goal: index,
  min: 0, max: 8, axis: [0, 0, 1], step: 0, voice: 'wood'
}));
const taxicab = (a: number, b: number) => Math.abs(a % 3 - b % 3) + Math.abs(Math.floor(a / 3) - Math.floor(b / 3));
const neighbours = seats.map((_, index) => seats.map((_, slot) => slot).filter(slot => taxicab(index, slot) === 1));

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
let lastHint: {id: string; target: number} | null = null;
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
        if (last === -1) lastHint = {id: tiles[tile].id, target: hole};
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
  const shade = ctx.createRadialGradient(width * .45, height * .40, 0, width * .48, height * .48, width * .71);
  shade.addColorStop(0, '#843e4e'); shade.addColorStop(.65, '#5e2b3c'); shade.addColorStop(1, '#351c2b');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  for (let y = 1; y < height; y += 3) {
    ctx.strokeStyle = y % 2 ? 'rgba(212,152,148,.12)' : 'rgba(42,24,38,.24)';
    ctx.lineWidth = .7;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 3) {
      const level = y + .8 * Math.sin(x * .19 + y * .08);
      if (x === 0) ctx.moveTo(x, level); else ctx.lineTo(x, level);
    }
    ctx.stroke();
  }
}

function paintedPiece(a: Builder, tile: number, at: XYZ) {
  const [x, y, z] = at;
  const w = tileWidth - .012, h = tileHeight - .012;
  a.box(x, y, z - .025, w, h, .040, 'walnut');
  ring(a, x, y, z - .0035, w - .006, h - .006, .003, .007, 'portrait-edge');
  const face = new PlaneGeometry(w - .012, h - .012);
  const uv = face.attributes.uv;
  const column = tile % 3, row = Math.floor(tile / 3);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (column + uv.getX(i)) / 3, (2 - row + uv.getY(i)) / 3);
  a.mesh(face, 'professor-in-oil', x, y, z);
}

function ring(a: Builder, x: number, y: number, z: number, w: number, h: number, band: number, d: number, material: string) {
  for (const side of [-1, 1]) {
    a.box(x + side * (w - band) / 2, y, z, band, h, d, material);
    a.box(x, y + side * (h - band) / 2, z, w - 2 * band, band, d, material);
  }
}

function drawerLining(a: Builder) {
  const cx = .11, cy = .056;
  const halfWidth = .924, halfHeight = 1.143;
  const revealWidth = .689, revealHeight = .537;
  for (const side of [-1, 1]) {
    const h = halfHeight - side * cy - revealHeight;
    const y = side * (halfHeight - h * .5);
    a.box(0, y, -.209, 2 * halfWidth, h, .051, 'panelwood');
    ring(a, 0, y, -.180, 1.74, h - .115, .022, .017, 'walnut');
    ring(a, 0, y, -.176, 1.688, h - .166, .006, .014, 'brass');
    const w = halfWidth - side * cx - revealWidth;
    a.box(side * (halfWidth - w * .5), cy, -.209, w, revealHeight * 2, .051, 'panelwood');
  }
  const corners = [[-1,-1],[1,-1],[1,1],[-1,1]];
  const vertices: number[] = [];
  for (let i = 0; i < corners.length; i++) {
    const a0 = corners[i], a1 = corners[(i + 1) % corners.length];
    const outer = (s: number[]) => [cx + s[0] * revealWidth, cy + s[1] * revealHeight, -.180];
    const inner = (s: number[]) => [cx + s[0] * .584, cy + s[1] * .441, -.234];
    vertices.push(...outer(a0), ...outer(a1), ...inner(a1), ...outer(a0), ...inner(a1), ...inner(a0));
  }
  const trim = new BufferGeometry();
  trim.setAttribute('position', new Float32BufferAttribute(vertices, 3)); trim.computeVertexNormals();
  a.mesh(trim, 'walnut');
  ring(a, cx, cy, -.180, 1.398, 1.092, .017, .020, 'brass');
  ring(a, cx, cy, -.229, 1.174, .892, .015, .012, 'brass');
}

function portraitCradle({a, part}: Craft) {
  const [x, y] = cradleKey;
  const oval = (width: number, height: number): Point2[] => Array.from({length: 48}, (_, i) => {
    const angle = i * tau / 48;
    return [x + width * Math.cos(angle), y + height * Math.sin(angle)];
  });
  for (const side of [-1, 1]) {
    a.cyl(x + side * .334, y, -.224, .051, .054, .020, 'iron', 16, Math.PI / 2);
    a.cyl(x + side * .334, y, -.212, .035, .039, .012, 'brass', 14, Math.PI / 2);
  }
  part('portrait-plungers', () => {
    for (const side of [-1, 1]) {
      const sx = x + side * .334;
      a.rod([sx, y, -.235], [sx, y, axleDepth], .019, 'gild', .019, 14);
    }
  });
  part('portrait-cradle', () => {
    for (const side of [-1, 1]) {
      const sx = x + side * .334;
      a.rod([sx - .028, y, axleDepth], [sx + .028, y, axleDepth], .011, 'brass', .011, 12);
    }
    solid(a, oval(.516, .232), -.218, .010, 'walnut');
    solid(a, oval(.511, .226), -.210, .009, 'gild');
    solid(a, oval(.500, .213), -.203, .006, 'portrait-leather');
    const welt = new a.T.TorusGeometry(1, .008, 6, 56);
    welt.scale(.471, .186, .26);
    a.mesh(welt, 'portrait-welt', x, y, -.194);
    keyHooks(a, cradleKey, chapterKeyLength.study, keyAngle, 'gild');
  });
  const [cx, cy, cz] = catchPivot;
  a.cyl(cx, cy, -.214, .035, .042, .040, 'brass', 12, Math.PI / 2);
  part('portrait-catch', () => {
    solid(a, [[cx-.068,cy-.016],[cx-.026,cy-.021],[cx+.013,cy-.015],[cx+.019,cy],[cx+.012,cy+.018],[cx-.034,cy+.018],[cx-.068,cy+.012]], cz-.010, .014, 'gild');
  });
  a.cyl(cx, cy, cz+.007, .017, .017, .012, 'brass', 12, Math.PI / 2);
  a.box(cx, cy, cz+.014, .018, .003, .002, 'iron', 0, 0, .34);
  part('keyImpression', () => keyContact(a, cradleKey, chapterKeyLength.study, keyAngle, -.195, '#371a27'));
  part('reward-key', () => drawWardKey(a, cradleKey, chapterKeyLength.study, keyAngle));
}

function runners(a: Builder, point: XYZ) {
  for (const side of [-1, 1]) {
    const y = point[1] + side * tileHeight * .365;
    a.box(point[0], y, -.050, tileWidth - .058, .013, .009, 'ebony');
    a.box(point[0], y + .009, -.045, tileWidth - .065, .006, .006, 'brass');
    for (const end of [-1, 1]) {
      a.cyl(point[0] + end * tileWidth * .423, y, -.042, .013, .013, .007, 'brass', 8, Math.PI / 2);
    }
  }
}

function build(kit: Craft) {
  const {a, part} = kit;
  a.canvasMat('professor-in-oil', 400, 520, paintVesperPortrait, {roughness: .96});
  a.canvasMat('reliquary-velvet', 240, 160, paintVelvet, {roughness: .97});
  a.material('portrait-edge', {color: '#977657', roughness: .84});
  a.material('portrait-leather', {color: '#752f41', roughness: .88}).userData.glow = .085;
  a.material('portrait-welt', {color: '#ac7160', roughness: .64, metalness: .12});
  a.box(0, 0, -.286, 2.03, 2.49, .055, 'woodgrain');
  ring(a, 0, 0, -.176, 2.03, 2.49, .076, .182, 'walnut');
  ring(a, 0, 0, -.086, 2.03, 2.49, .044, .014, 'oak');
  ring(a, 0, 0, -.246, 1.90, 2.36, .018, .015, 'brass');
  a.box(0, 0, -.2485, 1.83, 2.27, .026, 'panelwood');
  drawerLining(a);
  kit.face([.11, .056, -.233], 1.174, .894, 'reliquary-velvet');
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const x = .11 + sx * .671, y = .056 + sy * .518;
    a.cyl(x, y, -.179, .022, .020, .012, 'gild', 11, Math.PI / 2);
    a.box(x, y, -.172, .021, .003, .002, 'iron', 0, 0, sx * sy * .49);
  }
  portraitCradle(kit);
  for (const y of [-.77, .77]) {
    a.box(hinge[0] + .052, y, -.098, .111, .22, .018, 'iron');
    a.rod([hinge[0], y - .117, hinge[2]], [hinge[0], y + .117, hinge[2]], .019, 'brass', .019, 10);
    for (const end of [-1, 1]) {
      a.cyl(hinge[0], y + end * .083, hinge[2], .033, .033, .078, 'brass', 12);
      a.ball(hinge[0], y + end * .132, hinge[2], .028, .027, .028, 'gild', 9);
    }
  }
  part('strike-bolt', () => {
    a.rod([.944, .04, -.115], [1.032, .04, -.115], .025, 'gild', .025, 10);
    a.box(.977, .04, -.130, .061, .087, .049, 'brass');
  });
  part('picture-leaf', () => {
    a.box(0, 0, -.124, 2.005, 2.484, .054, 'woodgrain');
    for (const side of [-1, 1]) {
      a.box(side * .871, 0, -.144, .125, 2.36, .024, 'walnut');
      a.box(0, side * .942, -.149, 1.65, .089, .021, 'oak');
      a.box(side * .964, 0, -.034, .078, 2.45, .132, 'walnut');
      a.box(0, side * 1.196, -.033, 1.87, .090, .132, 'walnut');
    }
    buildPortraitMoulding(a, 0, 0, portraitWidth, portraitHeight, 0);
    for (let slot = 0; slot < 8; slot++) {
      const point = seats[slot].point;
      a.box(point[0], point[1], -.077, tileWidth - .009, tileHeight - .009, .037, 'panelwood');
      runners(a, point);
    }
    for (const y of [-.77, .77]) {
      a.box(-.656, y, -.151, .529, .052, .019, 'iron');
      for (const x of [-.87, -.62, -.42]) {
        a.cyl(x, y, -.164, .019, .014, .008, 'brass', 10, Math.PI / 2);
      }
      a.cyl(hinge[0], y, hinge[2], .033, .033, .079, 'gild', 12);
      a.box(hinge[0] + .061, y, -.001, .135, .071, .026, 'brass');
    }
  });
  const last = seats[8].point;
  part('last-shutter', () => {
    a.box(last[0], last[1], -.055, tileWidth - .009, tileHeight - .009, .015, 'panelwood');
    runners(a, last);
  });
  part('last-canvas', () => paintedPiece(a, 8, last));
  for (const tile of tiles) part(tile.id, () => paintedPiece(a, tile.goal, tile.point));

  const referenceX = 1.235, referenceY = .12;
  a.torus(referenceX, referenceY + .253, -.129, .023, .006, 'brass');
  a.rod([referenceX, referenceY + .259, -.190], [referenceX, referenceY + .259, -.123], .010, 'brass');
  for (const side of [-1, 1]) a.rod([referenceX, referenceY + .243, -.133], [referenceX + side * .079, referenceY + .176, -.128], .006, 'brass');
  a.box(referenceX, referenceY, -.144, .286, .363, .041, 'walnut');
  ring(a, referenceX, referenceY, -.117, .286, .363, .013, .020, 'gild');
  a.box(referenceX, referenceY, -.120, .259, .336, .015, 'parchment');
  kit.face([referenceX, referenceY, -.111], .229, .298, 'professor-in-oil');
}

const leafMatrix = new Matrix4();
const tileMatrix = new Matrix4();
const cradleMatrix = new Matrix4();
const smoothstep = (t: number) => { const s = Math.min(1, Math.max(0, t)); return s * s * (3 - 2 * s); };
function animate(p: Pose) {
  const phase = p.phase;
  const cover = p.previewCover ?? 0;
  const uncover = Math.max(smoothstep(phase / .22), smoothstep(cover / .48));
  const lift = Math.max(smoothstep((phase - .22) / .16), smoothstep((cover - .48) / .52));
  const swing = smoothstep((phase - .38) / .37);
  const angle = -1.52 * swing;
  const cosine = Math.cos(angle), sine = Math.sin(angle);
  leafMatrix.makeRotationY(angle).setPosition(hinge[0] * (1 - cosine) - hinge[2] * sine, 0, hinge[2] * (1 - cosine) + hinge[0] * sine);
  p.matrix('picture-leaf', leafMatrix);
  p.matrix('last-shutter', tileMatrix.makeTranslation(-uncover * tileWidth, 0, 0).premultiply(leafMatrix));
  p.matrix('last-canvas', tileMatrix.makeTranslation(0, 0, -.101 * (1 - lift)).premultiply(leafMatrix));
  p.shift('strike-bolt', -.086 * smoothstep((phase - .30) / .083), 0, 0);
  const release = smoothstep((phase - .56) / .15);
  const extension = springStroke * smoothstep((phase - .68) / .23);
  p.turn('portrait-catch', catchPivot, [0, 0, 1], 1.42 * release);
  p.scale('portrait-plungers', [cradleKey[0], cradleKey[1], -.235], [1, 1, 1 + extension / (axleDepth + .235)]);
  const tilt = presentationAngle * smoothstep((phase - .73) / .18);
  cradleMatrix.makeTranslation(cradleKey[0], cradleKey[1], axleDepth + extension)
    .multiply(tileMatrix.makeRotationX(tilt))
    .multiply(tileMatrix.makeTranslation(-cradleKey[0], -cradleKey[1], -axleDepth));
  for (const part of ['portrait-cradle', 'keyImpression', 'reward-key']) p.matrix(part, cradleMatrix);
  const inRecess = swing > .16 && !p.keyTaken;
  p.visible('keyImpression', inRecess);
  p.visible('reward-key', inRecess);
  if (swing > 0) {
    for (const tile of tiles) {
      const from = tile.point, to = seats[tile.goal].point;
      p.matrix(tile.id, tileMatrix.makeTranslation(to[0] - from[0], to[1] - from[1], 0).premultiply(leafMatrix));
    }
  }
}

export const slidingPortrait: HouseObject = {
  id: 'portrait', room: 'study', revision: 'mantel-portrait-1',
  name: ['Портрет Веспера', 'Vesper’s portrait'],
  goal: ['Сдвигайте фрагменты в свободное место, чтобы восстановить портрет.', 'Slide the pieces into the empty space to restore the portrait.'],
  working: ['Рама открывается.', 'The frame swings open.'],
  success: ['В тайнике за картиной лежит ключ.', 'The key is in the recess behind the painting.'],
  origin: [.14, .220, -3.285], eye: [.175, .07, 3.30], look: [.09, .035, -.03], width: 2.90, height: 3.05,
  controls: tiles, placement: {slide: true, seats}, voice: 'wood', latches: true,
  rewardView: {eye: [.41, .15, 1.80], look: keyCentre, width: 1.23, height: .81, reveal: {from: .54, to: .92}},
  practical: {point: [.58, .37, .35], color: [1, .83, .66], power: .38},
  pickup: {point: keyCentre, radius: .36}, completionSeconds: 2.80,
  validValues,
  canSet: (_id, from, to, read) => neighbours[from].includes(to) && tiles.every(tile => read(tile.id) !== to),
  hint: nextSlide,
  blocked: () => ['Только соседняя плитка может занять пустое место.', 'Only a neighbouring tile can slide into the gap.'],
  build, pose: animate
};
