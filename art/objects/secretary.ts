import type { Builder } from '../../src/geometry';
import { random } from '../../src/materials';
import type { Control, HouseObject, XYZ } from '../../src/objects/types';
import { solid, type Point2 } from '../era-craft';
import { screw } from './cabinet-craft';
import {
  lockColumns,
  lockRails,
  lockRows,
  secretaryCanSlide,
  secretaryHint,
  secretaryValid,
  type LockRail
} from './secretary-lock';

const pitch = 0.2;
const bedX = 0.07,
  bedY = 1.346,
  bedZ = 0.135;
const slope = -0.63,
  cosine = Math.cos(slope),
  sine = Math.sin(slope);
const halfW = (pitch * lockColumns) / 2,
  halfH = (pitch * lockRows) / 2;
const xAt = (n: number) => -halfW + (n + 0.5) * pitch;
const yAt = (n: number) => -halfH + (n + 0.5) * pitch;
const deckFront = 0.027;
const keeperX = -halfW - 0.084;
const bodyFace = 0.08;
const handleZ = 0.115;
const keeperRow = yAt(lockRails[0].track);
const front = 0.504;
const drawerTravel = 0.42;

function bedPoint(x: number, y: number, z: number): XYZ {
  return [bedX + x, bedY + cosine * y - sine * z, bedZ + sine * y + cosine * z];
}
function onBed(a: Builder, draw: () => void) {
  const from = a.parts.length;
  draw();
  const frame = new a.T.Matrix4().makeRotationX(slope).setPosition(bedX, bedY, bedZ);
  for (let i = from; i < a.parts.length; i++) a.parts[i].m.premultiply(frame);
}
function center(rail: LockRail, position: number): Point2 {
  const along = position + (rail.length - 1) / 2;
  return rail.horizontal ? [xAt(along), yAt(rail.track)] : [xAt(rail.track), yAt(along)];
}
function wood(a: Builder, name: string, palette: string[], seed: number) {
  const sample = random(seed);
  a.canvasMat(
    name,
    192,
    80,
    (c, w, h) => {
      c.fillStyle = palette[0];
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 125; i++) {
        const y = sample() * h,
          arch = (sample() - 0.5) * 12,
          turn = (sample() - 0.5) * 7;
        c.beginPath();
        c.moveTo(-2, y);
        c.bezierCurveTo(w * 0.26, y + arch, w * 0.57, y + turn, w * 0.72, y + arch * 0.38);
        c.quadraticCurveTo(w * 0.92, y, w + 2, y - 0.25 * turn);
        c.lineWidth = 0.35 + sample() * 0.9;
        c.strokeStyle = palette[1 + (i % 2)];
        c.globalAlpha = 0.12 + sample() * 0.46;
        c.stroke();
      }
      c.globalAlpha = 1;
    },
    { roughness: 0.52 }
  );
}
function preparations(a: Builder) {
  wood(a, 'secretary-cherry', ['#aa6843', '#653f36', '#e1a774'], 661);
  wood(a, 'secretary-maple', ['#bd8e61', '#906b4e', '#efd0a1'], 3307);
  a.material('secretary-bed', { color: 0x4a4050, roughness: 0.72 });
  a.material('secretary-channel', { color: 0x282935, roughness: 0.66 });
  a.material('secretary-bronze', { color: 0xb68752, metalness: 0.5, roughness: 0.39 }).userData.spec = 0.68;
  a.material('secretary-bright', { color: 0xe7c680, metalness: 0.63, roughness: 0.31 }).userData.spec = 0.75;
  a.material('secretary-letter', { color: 0xe6d3a4, roughness: 0.93 });
  a.material('secretary-fold', { color: 0xcab78f, roughness: 0.93 });
  a.material('secretary-seal', { color: 0x973a39, roughness: 0.38 });
}

function cabinet(a: Builder) {
  for (const x of [-0.79, 0.79])
    for (const z of [-0.196, 0.408]) {
      a.lathe(
        x,
        0,
        z,
        [
          [0.048, 0],
          [0.063, 0.011],
          [0.067, 0.038],
          [0.051, 0.059],
          [0.043, 0.09],
          [0.061, 0.109],
          [0.087, 0.115],
          [0.09, 0.154],
          [0.065, 0.171],
          [0.05, 0.25],
          [0.05, 0.385],
          [0.076, 0.409],
          [0.085, 0.442],
          [0.079, 0.465],
          [0.067, 0.478],
          [0.087, 0.493],
          [0.087, 0.562],
          [0, 0.562]
        ],
        'walnut',
        12
      );
      a.cyl(x, 0.109, z, 0.064, 0.065, 0.013, 'brass', 12);
    }
  a.box(0, 0.549, 0.111, 1.77, 0.094, 0.761, 'walnut');
  a.box(0, 0.51, 0.107, 1.805, 0.048, 0.772, 'ebony');
  a.box(0, 0.573, 0.106, 1.813, 0.028, 0.782, 'oak');
  a.box(0, 0.598, 0.111, 1.755, 0.044, 0.748, 'panelwood');
  a.box(0, 1.068, -0.238, 1.79, 1.017, 0.088, 'woodgrain');
  for (const side of [-1, 1]) {
    const x = 0.867 * side;
    a.box(x, 0.719, 0.091, 0.078, 0.267, 0.753, 'woodgrain');
    const points: Point2[] = [
      [-0.282, 0.756],
      [0.498, 0.756],
      [0.498, 0.909],
      [-0.126, 1.814],
      [-0.282, 1.814]
    ];
    const first = a.parts.length;
    solid(a, points, -0.036, 0.072, 'panelwood');
    const cheek = new a.T.Matrix4().makeRotationY(-Math.PI / 2).setPosition(x, 0, 0);
    for (let i = first; i < a.parts.length; i++) a.parts[i].m.premultiply(cheek);
    a.box(x, 0.808, 0.525, 0.104, 0.305, 0.079, 'walnut');
    a.box(x, 0.873, 0.551, 0.109, 0.039, 0.043, 'oak');
    a.rod([x, 0.914, 0.487], [x, 1.805, -0.132], 0.023, 'oak', 0.023, 9);
    a.rod([x, 0.906, 0.487], [x, 1.796, -0.132], 0.009, 'brass', 0.009, 7);
    a.box(0.84 * side, 0.615, 0.086, 0.07, 0.037, 0.69, 'oak');
  }
  a.box(0, 0.871, 0.102, 1.714, 0.049, 0.751, 'panelwood');
  const spindleX = bedX + keeperX;
  for (const [left, right] of [
    [-0.895, spindleX - 0.043],
    [spindleX + 0.043, 0.895]
  ]) {
    const x = (left + right) / 2,
      width = right - left;
    a.box(x, 0.885, 0.489, width, 0.032, 0.081, 'walnut');
    a.box(x, 0.894, 0.526, width - 0.006, 0.01, 0.013, 'brass');
  }
  a.box(0, 1.792, -0.21, 1.815, 0.077, 0.151, 'walnut');
  a.box(0, 1.816, -0.205, 1.804, 0.023, 0.146, 'oak');

  const hinge: XYZ = [0, 1.813, -0.163];
  const angle = 0.232,
    length = 1.132;
  const start = a.parts.length;
  a.box(0, length * 0.5, 0, 1.755, length, 0.056, 'woodgrain');
  a.box(0, length * 0.5, 0.031, 1.678, length - 0.08, 0.015, 'walnut');
  a.box(0, length * 0.5, 0.042, 1.607, length - 0.153, 0.012, 'cordovan');
  for (const side of [-1, 1]) {
    a.box(0.805 * side, length * 0.5, 0.052, 0.008, length - 0.137, 0.006, 'brass');
    a.box(0, length * 0.5 + side * (length - 0.141) * 0.5, 0.052, 1.615, 0.009, 0.006, 'brass');
    for (const top of [false, true]) {
      const x = side * 0.747,
        y = top ? length - 0.108 : 0.108,
        d = top ? -1 : 1;
      a.rod([x, y, 0.053], [x - side * 0.114, y, 0.053], 0.0036, 'gild', 0.0036, 7);
      a.rod([x, y, 0.053], [x, y + d * 0.128, 0.053], 0.0036, 'gild', 0.0036, 7);
      a.rod([x - side * 0.052, y, 0.053], [x, y + d * 0.052, 0.053], 0.0033, 'gild', 0.0033, 7);
    }
  }
  const upright = new a.T.Matrix4().makeRotationX(angle).setPosition(...hinge);
  for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(upright);
  for (const x of [-0.649, 0, 0.649]) {
    a.rod(
      [x - 0.083, hinge[1], hinge[2] + 0.016],
      [x + 0.083, hinge[1], hinge[2] + 0.016],
      0.022,
      'brass',
      0.022,
      12
    );
    for (const s of [-1, 1])
      a.rod(
        [x + s * 0.032, hinge[1], hinge[2] + 0.016],
        [x + s * 0.039, hinge[1], hinge[2] + 0.016],
        0.0227,
        'ebony',
        0.0227,
        12
      );
    a.box(x, 1.858, -0.124, 0.092, 0.06, 0.011, 'brass', angle);
  }
  for (const x of [-0.811, 0.811]) {
    const a1: XYZ = [x, 1.513, -0.006],
      elbow: XYZ = [x, 1.74, 0.126],
      a2: XYZ = [x, 2.083, -0.065];
    a.rod(a1, elbow, 0.011, 'brass', 0.011, 8);
    a.rod(elbow, a2, 0.012, 'brass', 0.012, 8);
    for (const p of [a1, elbow, a2]) a.ball(...p, 0.019, 0.019, 0.017, 'gild', 9);
  }
}

type Channel = { left: number; right: number; bottom: number; top: number };
function trackCut(rail: LockRail): Channel {
  const low = (rail.horizontal ? xAt : yAt)(rail.min) - pitch * 0.28;
  const high = (rail.horizontal ? xAt : yAt)(rail.max + rail.length - 1) + pitch * 0.28;
  const fixed = (rail.horizontal ? yAt : xAt)(rail.track),
    half = 0.024;
  return rail.horizontal
    ? { left: low, right: high, bottom: fixed - half, top: fixed + half }
    : { left: fixed - half, right: fixed + half, bottom: low, top: high };
}
function lockBed(a: Builder) {
  const width = 2 * halfW + 0.052,
    height = 2 * halfH + 0.048;
  a.box(0, 0, -0.012, width + 0.052, height + 0.048, 0.037, 'walnut');
  a.box(0, 0, 0.007, width, height, 0.012, 'secretary-channel');
  const cuts = lockRails.map(trackCut);
  const sorted = (values: number[]) => Array.from(new Set(values)).sort((left, right) => left - right);
  const xs = sorted([-width / 2, width / 2, ...cuts.flatMap((c) => [c.left, c.right])]);
  const ys = sorted([-height / 2, height / 2, ...cuts.flatMap((c) => [c.bottom, c.top])]);
  for (let yi = 1; yi < ys.length; yi++) {
    const y = (ys[yi - 1] + ys[yi]) * 0.5;
    let begin: number | null = null;
    for (let i = 1; i < xs.length; i++) {
      const x = (xs[i - 1] + xs[i]) * 0.5;
      const recessed = cuts.some((s) => x > s.left && x < s.right && y > s.bottom && y < s.top);
      if (!recessed && begin === null) begin = xs[i - 1];
      if (begin !== null && (recessed || i === xs.length - 1)) {
        const end = recessed ? xs[i - 1] : xs[i];
        a.box((begin + end) * 0.5, y, 0.02, end - begin, ys[yi] - ys[yi - 1], 0.014, 'secretary-bed');
        begin = null;
      }
    }
  }
  for (const side of [-1, 1]) {
    const x = side * (halfW + 0.049),
      y = side * (halfH + 0.044);
    a.box(0, y, 0.016, width + 0.124, 0.041, 0.043, 'walnut');
    a.box(0, side * (halfH + 0.026), 0.031, width + 0.096, 0.008, 0.012, 'secretary-bronze');
    if (side === 1) a.box(x, 0, 0.016, 0.042, height + 0.048, 0.043, 'walnut');
    else {
      const gap = 0.088;
      for (const [lo, hi] of [
        [-halfH - 0.045, keeperRow - gap],
        [keeperRow + gap, halfH + 0.045]
      ])
        a.box(x, (lo + hi) * 0.5, 0.016, 0.042, hi - lo, 0.043, 'walnut');
    }
    for (const x of [-halfW - 0.046, halfW + 0.046]) screw(a, [x, y, 0.041], 0.014, 'secretary-bronze', x * 2 - y);
  }
  for (const rail of lockRails) {
    const inset = 0.056;
    for (let n = rail.min; n <= rail.max; n++) {
      const [x, y] = center(rail, n);
      if (rail.horizontal) a.box(x, y - inset, 0.028, 0.006, 0.014, 0.002, 'secretary-bronze');
      else a.box(x + inset, y, 0.028, 0.014, 0.006, 0.002, 'secretary-bronze');
    }
  }
}
function makeSlider(a: Builder, rail: LockRail) {
  const [x, y] = center(rail, rail.start),
    along = rail.length * pitch - 0.018,
    across = pitch - 0.018;
  const start = a.parts.length,
    long = along * 0.5,
    short = across * 0.5,
    b = 0.019;
  const outline = (l: number, s: number, corner: number): Point2[] => [
    [-l + corner, -s],
    [l - corner, -s],
    [l, -s + corner],
    [l, s - corner],
    [l - corner, s],
    [-l + corner, s],
    [-l, s - corner],
    [-l, -s + corner]
  ];
  solid(
    a,
    outline(long - 0.004, short - 0.004, b),
    deckFront + 0.001,
    0.018,
    rail.id === 'bolt' ? 'secretary-bronze' : 'walnut'
  );
  solid(a, outline(long, short, b), deckFront + 0.019, 0.027, rail.wood);
  solid(
    a,
    outline(long - 0.009, short - 0.009, b),
    deckFront + 0.046,
    0.007,
    rail.id === 'bolt' ? 'secretary-bright' : rail.wood
  );
  if (rail.id === 'bolt') {
    a.box(0, 0, bodyFace + 0.004, along - 0.07, across - 0.05, 0.009, 'secretary-bronze');
    for (const side of [-1, 1]) {
      a.box(side * 0.103, 0, bodyFace + 0.017, 0.041, 0.076, 0.022, 'secretary-bright');
      a.rod([side * 0.103, 0, 0.108], [side * 0.103, 0, 0.129], 0.023, 'brass', 0.022, 12);
    }
    a.rod([-0.104, 0, 0.131], [0.104, 0, 0.131], 0.023, 'secretary-bright', 0.023, 12);
    for (let i = -2; i <= 2; i++)
      a.rod([i * 0.021 - 0.004, 0, 0.131], [i * 0.021 + 0.004, 0, 0.131], 0.0245, 'brass', 0.0245, 10);
    for (const dy of [-0.014, 0.014])
      a.rod([0.129, dy, bodyFace + 0.01], [0.148, 0, bodyFace + 0.01], 0.0038, 'ebony', 0.0038, 6);
    a.box(-long - 0.089, 0, 0.054, 0.196, 0.047, 0.026, 'secretary-bright');
  } else {
    for (const sy of [-1, 1])
      a.box(0, sy * (short - 0.025), bodyFace + 0.001, along - 0.066, 0.005, 0.003, 'walnut');
    const escutcheon: Point2[] = [
      [-0.068, -0.008],
      [-0.038, -0.027],
      [0, -0.033],
      [0.038, -0.027],
      [0.068, -0.008],
      [0.068, 0.008],
      [0.038, 0.027],
      [0, 0.033],
      [-0.038, 0.027],
      [-0.068, 0.008]
    ];
    solid(a, escutcheon, bodyFace + 0.002, 0.006, 'secretary-bronze');
    a.cyl(0, 0, 0.098, 0.02, 0.027, 0.024, 'brass', 14, Math.PI / 2);
    a.ball(0, 0, 0.115, 0.043, 0.035, 0.014, 'secretary-bright', 12);
    for (const side of [-1, 1]) screw(a, [side * 0.051, 0, 0.09], 0.005, 'secretary-bright', 0.71);
  }
  const move = new a.T.Matrix4().makeRotationZ(rail.horizontal ? 0 : Math.PI / 2).setPosition(x, y, 0);
  for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(move);
}
function drawer(a: Builder) {
  const width = 1.6;
  a.box(0, 0.669, 0.155, width, 0.029, 0.643, 'oak');
  for (const x of [-0.785, 0.785]) a.box(x, 0.717, 0.155, 0.03, 0.104, 0.638, 'panelwood');
  a.box(0, 0.717, -0.15, width, 0.104, 0.032, 'panelwood');
  a.box(0, 0.682, 0.168, width - 0.07, 0.009, 0.592, 'burgundy');
  a.box(0, 0.739, front, width + 0.073, 0.211, 0.06, 'woodgrain');
  a.box(0, 0.739, front + 0.035, width - 0.047, 0.175, 0.022, 'walnut');
  a.box(0, 0.739, front + 0.049, width - 0.111, 0.137, 0.012, 'panelwood');
  for (const x of [-0.501, 0.501]) {
    a.ball(x, 0.739, front + 0.06, 0.034, 0.035, 0.015, 'brass', 12);
    a.rod([x, 0.739, front + 0.065], [x, 0.741, front + 0.101], 0.015, 'brass', 0.013, 10);
    a.ball(x, 0.741, front + 0.108, 0.032, 0.029, 0.02, 'gild', 12);
  }

  const start = a.parts.length;
  a.box(0, 0.697, 0.27, 0.511, 0.009, 0.324, 'secretary-letter');
  const patch = new a.T.BufferGeometry();
  patch.setAttribute(
    'position',
    new a.T.Float32BufferAttribute([-0.253, 0.702, 0.111, 0, 0.704, 0.296, 0.253, 0.702, 0.111], 3)
  );
  patch.setAttribute('uv', new a.T.Float32BufferAttribute([0, 0, 0.5, 1, 1, 0], 2));
  patch.computeVertexNormals();
  a.mesh(patch, 'secretary-fold');
  for (const s of [-1, 1]) {
    a.rod([s * 0.252, 0.704, 0.111], [0, 0.706, 0.296], 0.0025, 'oak', 0.0025, 6);
    a.rod([s * 0.252, 0.703, 0.43], [s * 0.073, 0.703, 0.249], 0.0016, 'oak', 0.0016, 6);
  }
  a.cyl(0, 0.708, 0.289, 0.047, 0.049, 0.008, 'secretary-seal', 13);
  a.torus(0, 0.714, 0.289, 0.033, 0.0038, 'secretary-seal', -Math.PI / 2);
  const sealCentre = 0.289;
  for (let i = 0; i < 4; i++) {
    const t = (i * Math.PI) / 2,
      dx = Math.cos(t),
      dz = Math.sin(t);
    a.rod(
      [dx * 0.005, 0.716, sealCentre + dz * 0.005],
      [dx * 0.024, 0.716, sealCentre + dz * 0.024],
      0.0037,
      'secretary-seal',
      0.0006,
      5
    );
  }
  const mat = new a.T.Matrix4().makeRotationY(-0.09).setPosition(0.048, 0, 0);
  for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(mat);
  const ring = bedPoint(keeperX, keeperRow, 0.054);
  const hook: XYZ = [ring[0], ring[1] - 0.075, ring[2] + 0.025];
  a.rod([ring[0], 0.836, front - 0.005], [ring[0], 0.933, front - 0.003], 0.022, 'secretary-bronze', 0.021, 9);
  a.rod([ring[0], 0.931, front - 0.003], hook, 0.021, 'secretary-bronze', 0.018, 9);
  a.rod(hook, [ring[0], ring[1] - 0.045, ring[2] + 0.015], 0.018, 'secretary-bronze', 0.018, 9);
  onBed(a, () => {
    const z = 0.054,
      y = keeperRow,
      x = keeperX;
    for (const sy of [-1, 1]) a.box(x, y + sy * 0.044, z, 0.045, 0.019, 0.084, 'secretary-bronze');
    for (const sz of [-1, 1]) a.box(x, y, z + sz * 0.035, 0.045, 0.068, 0.014, 'secretary-bright');
  });
}
const controls: Control[] = lockRails.map((rail) => {
  const [x, y] = center(rail, rail.start);
  return {
    id: rail.id,
    label: rail.label,
    point: bedPoint(x, y, rail.id === 'bolt' ? 0.133 : handleZ),
    axis: rail.horizontal ? [1, 0, 0] : [0, cosine, sine],
    step: pitch,
    min: rail.min,
    max: rail.max,
    start: rail.start,
    goal: rail.id === 'bolt' ? rail.max : rail.start,
    voice: rail.id === 'bolt' ? 'metal' : 'wood'
  };
});

export const secretary: HouseObject = {
  id: 'secretary',
  revision: 'writing-slope-1',
  room: 'study',
  name: ['Потайной ящик секретера', 'The secret drawer'],
  goal: [
    'Освободите путь латунному засову и сдвиньте его вправо.',
    'Clear the path, then slide the brass bolt to the right.'
  ],
  working: ['Засов вышел из скобы. Ящик открывается.', 'The bolt has cleared the keeper. The drawer is opening.'],
  success: [
    'В потайном ящике — письмо с печатью Веспера.',
    'A letter bearing Vesper’s seal lies in the hidden drawer.'
  ],
  blocked: () => ['Планка упёрлась. Освободите её паз.', 'The rail is blocked. Clear its groove.'],
  origin: [2.37, -3.594, 3.15],
  yaw: Math.PI,
  eye: [0.055, 2.43, 1.9],
  look: [0.02, 1.18, 0.38],
  width: 1.64,
  height: 1.85,
  controls,
  latches: true,
  completionSeconds: 1.18,
  voice: 'wood',
  isSolved: (read) => read('bolt') === 1,
  canSet: secretaryCanSlide,
  hint: secretaryHint,
  validValues: secretaryValid,
  build({ a, part }) {
    preparations(a);
    part('base', () => {
      cabinet(a);
      onBed(a, () => lockBed(a));
    });
    for (const rail of lockRails) part(rail.id, () => onBed(a, () => makeSlider(a, rail)));
    part('letterDrawer', () => drawer(a));
  },
  pose(p) {
    const t = Math.max(0, Math.min(1, (p.phase - 0.045) / 0.88));
    const travel = t === 1 ? 1 : 1 - Math.exp(-7 * t) * (Math.cos(10 * t) + 0.7 * Math.sin(10 * t));
    p.shift('letterDrawer', 0, 0, drawerTravel * travel);
  }
};
