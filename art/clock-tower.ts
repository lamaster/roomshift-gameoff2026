import { clockHands } from './chapter-clock';
import { emboss } from './insignia';
import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import { fixedPoints } from './objects/turret-gearing';
import {
  circle,
  ellipse,
  finish,
  panel,
  place,
  ribbon,
  roomPaint,
  solid,
  stroke,
  tau,
  type Brush,
  type Point2,
  type Point3
} from './era-craft';

const iron = 'towerFrame',
  steel = 'towerSteel',
  copper = 'towerCopper',
  gold = 'towerGold',
  dark = 'towerHand',
  stone = 'towerStone';
const floor = -6;
const galleryDeckY = -3.82;
export const towerStandingY = galleryDeckY + 1.81;
function moving(a: Builder, name: string, build: () => void) {
  const previous = a.kind;
  a.kind = 'item/geartrain/' + name;
  build();
  a.kind = previous;
}
export const clockParts = {
  pendulum: [-0.17, -1.71, -2.7] as Point3,
  north: [-0.18, 0.5, -5.73] as Point3,
  east: [5.75, 0.79, 0.1] as Point3,
  hammer: [2.23, 0.1, -3.95] as Point3,
  hammerContact: 0.12076
};

function brickwork(c: Brush, w: number, h: number) {
  const r = random(9971);
  c.fillStyle = '#827373';
  c.fillRect(0, 0, w, h);
  const rh = 22,
    rw = 47;
  const tints = ['#947f79', '#8b7571', '#9a8581', '#897c80', '#aca097', '#807276'];
  for (let j = -1; j < h / rh + 1; j++)
    for (let i = -1; i < w / rw + 1; i++) {
      const x = i * rw + ((j % 2) * rw) / 2,
        y = j * rh,
        dx = 2 + r() * 1.3,
        dy = 1 + r() * 1.6;
      c.fillStyle = tints[Math.floor(r() * tints.length)];
      c.fillRect(x + dx, y + dy, rw - dx - 1.8, rh - dy - 1.7);
      stroke(
        c,
        [
          [x + 3, y + rh - 3],
          [x + 3, y + 3],
          [x + rw - 3, y + 3]
        ],
        'rgba(226,202,175,.23)',
        1.4
      );
      for (let k = 0; k < 24; k++) {
        c.fillStyle = k % 3 ? 'rgba(64,51,60,.14)' : 'rgba(244,224,190,.22)';
        c.fillRect(x + 4 + r() * (rw - 8), y + 4 + r() * (rh - 7), 0.7 + r() * 4, 0.5 + r() * 0.94);
      }
      if (r() < 0.21) {
        const cx = x + 4 + r() * (rw - 15);
        stroke(
          c,
          [
            [cx, y + 2],
            [cx + 0.7, y + 5],
            [cx - 2.6, y + 7],
            [cx + 0.3, y + 11]
          ],
          'rgba(61,54,61,.37)',
          0.7
        );
      }
    }
}
function opaline(c: Brush, w: number, h: number) {
  const r = random(31591);
  c.save();
  c.scale(w / 464, h / 464);
  const g = c.createRadialGradient(173, 151, 5, 241, 240, 260);
  g.addColorStop(0, '#fbefd9');
  g.addColorStop(0.45, '#efd6b2');
  g.addColorStop(0.77, '#d6b590');
  g.addColorStop(1, '#a58a83');
  c.fillStyle = g;
  c.fillRect(0, 0, 464, 464);
  const cx = 232,
    cy = 232,
    edge = 224;
  for (let i = 0; i < 12; i++) {
    const q = (i * tau) / 12 - Math.PI / 2,
      t = ((i + 1) * tau) / 12 - Math.PI / 2;
    c.beginPath();
    c.arc(cx, cy, edge, q, t);
    c.lineTo(cx, cy);
    c.closePath();
    c.fillStyle =
      i % 3 === 1 ? 'rgba(135,133,157,.14)' : i % 3 === 0 ? 'rgba(255,241,212,.14)' : 'rgba(183,127,100,.07)';
    c.fill();
    stroke(
      c,
      [
        [cx + Math.cos(q) * 58, cy + Math.sin(q) * 58],
        [cx + Math.cos(q) * 211, cy + Math.sin(q) * 211]
      ],
      'rgba(101,83,84,.34)',
      1.7
    );
  }
  for (const [radius, line, ink] of [
    [38, 3, '#a28577'],
    [52, 2, '#a28577'],
    [75, 1, '#b2957e'],
    [144, 2, '#b59b87'],
    [151, 1, '#9b8174'],
    [208, 2, '#725f5b'],
    [217, 3, '#896a60']
  ] as [number, number, string][]) {
    c.beginPath();
    c.arc(cx, cy, radius, 0, tau);
    c.lineWidth = line;
    c.strokeStyle = ink;
    c.stroke();
  }
  for (let i = 0; i < 10000; i++) {
    c.fillStyle = i % 2 ? 'rgba(110,88,90,.065)' : 'rgba(255,253,219,.17)';
    c.fillRect(r() * 464, r() * 464, 0.7 + r() * 2.6, 0.8 + r() * 2.1);
  }
  c.restore();
}
function mechanismPlate(c: Brush, w: number, h: number) {
  c.fillStyle = '#533c36';
  c.fillRect(0, 0, w, h);
  const grad = c.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#dfb272');
  grad.addColorStop(0.55, '#a77d58');
  grad.addColorStop(1, '#c49a63');
  c.fillStyle = grad;
  c.fillRect(4, 4, w - 8, h - 8);
  c.strokeStyle = '#684b42';
  c.lineWidth = 2;
  c.strokeRect(10, 10, w - 20, h - 20);
  for (const side of [-1, 1]) {
    const x = w * 0.5,
      y = h * 0.52;
    stroke(
      c,
      [
        [x + side * 36, y],
        [x + side * 56, y],
        [x + side * 63, y - 3],
        [x + side * 95, y - 3]
      ],
      '#72513f',
      1.8
    );
    stroke(
      c,
      [
        [x + side * 59, y + 4],
        [x + side * 85, y + 4]
      ],
      '#72513f',
      1
    );
  }
  emboss(c, 'pendulum', w * 0.5, h * 0.52, h * 0.31, '#62473c', 1.65);
  for (const x of [8, w - 8]) for (const y of [8, h - 8]) ellipse(c, x, y, 2.5, 2.5, '#55464d');
}
export function towerSurfaces(a: Builder) {
  finish(a, 'trainBrass', '#dfa653', 0.65, 0.39);
  finish(a, 'trainEdge', '#edc490', 0.62, 0.34);
  finish(a, 'trainRed', '#c6433d', 0.32, 0.36, 0.07);
  finish(a, 'trainSilver', '#a1a7bc', 0.6, 0.44);
  finish(a, 'trainIvory', '#efe1b9', 0.16, 0.49, 0.18);
  finish(a, iron, '#485164', 0.47, 0.54);
  finish(a, steel, '#9da3ab', 0.67, 0.35);
  finish(a, copper, '#a96947', 0.54, 0.47);
  finish(a, gold, '#deb473', 0.62, 0.36);
  finish(a, dark, '#393442', 0.28, 0.52);
  finish(a, stone, '#a39488', 0.04, 0.87);
  finish(a, 'towerCasing', '#554347', 0.26, 0.73);
  finish(a, 'towerLamp', '#ffe0a4', 0.08, 0.45, 1);
  finish(a, 'towerWeight', '#675d66', 0.52, 0.62);
  finish(a, 'towerCardinal', '#cebca5', 0.18, 0.58);
  a.canvasMat('towerMasonry', 384, 336, brickwork, { roughness: 0.91 });
  a.canvasMat('towerGlass', 464, 464, opaline, { roughness: 0.55 }).userData.glow = 0.66;
  a.canvasMat('towerMaker', 256, 105, mechanismPlate);
  roomPaint(a, 'silk', 'towerMasonry');
  roomPaint(a, 'plaster', stone);
  roomPaint(a, 'plasterDark', 'towerCasing');
}
function circularBand(
  a: Builder,
  x: number,
  y: number,
  z: number,
  r: number,
  thickness: number,
  depth: number,
  material: string,
  sides = 48
) {
  solid(a, circle(x, y, r, sides), z, depth, material, [circle(x, y, r - thickness, sides).reverse()]);
}
function appliedHour(a: Builder, r: number, theta: number, cardinal: boolean) {
  const s = Math.sin(theta),
    c = Math.cos(theta),
    halfWidth = cardinal ? 0.046 : 0.029;
  const point = (u: number, v: number): Point2 => [r * (s * v + c * u), r * (c * v - s * u)];
  const lo = cardinal ? 0.7 : 0.733,
    hi = cardinal ? 0.864 : 0.842;
  solid(a, [point(0, lo), point(halfWidth, 0.786), point(0, hi), point(-halfWidth, 0.786)], 0.09, 0.033, dark);
  if (cardinal)
    solid(
      a,
      [point(0, lo + 0.027), point(halfWidth * 0.4, 0.785), point(0, hi - 0.028), point(-halfWidth * 0.4, 0.785)],
      0.123,
      0.012,
      gold
    );
}
function hand(a: Builder, x: number, y: number, z: number, l: number, angle: number, mat: string, wide: boolean) {
  const w = l * (wide ? 0.079 : 0.044),
    body: Point2[] = [
      [0, l],
      [w * 0.65, l * 0.79],
      [w * 0.69, l * 0.62],
      [w * 0.97, l * 0.55],
      [w * 0.34, l * 0.37],
      [w * 0.33, l * 0.2],
      [w * 0.48, l * 0.06],
      [w * 0.46, -l * 0.15],
      [0, -l * 0.19],
      [-w * 0.46, -l * 0.15],
      [-w * 0.48, l * 0.06],
      [-w * 0.33, l * 0.2],
      [-w * 0.34, l * 0.37],
      [-w * 0.97, l * 0.55],
      [-w * 0.69, l * 0.62],
      [-w * 0.65, l * 0.79]
    ];
  const points = body.map(
    ([u, v]) =>
      [x + u * Math.cos(angle) - v * Math.sin(angle), y + u * Math.sin(angle) + v * Math.cos(angle)] as Point2
  );
  solid(a, points, z, 0.055, mat);
  const h = wide ? 0.48 : 0.71,
    cy = y + l * h * Math.cos(angle),
    cx = x - l * h * Math.sin(angle);
  a.cyl(cx, cy, z + 0.06, w * 0.26, w * 0.26, 0.012, gold, 8, Math.PI / 2);
}
function dial(a: Builder, r: number, closed: boolean, side: 'north' | 'east') {
  const z = 0;
  if (closed) a.mesh(new a.T.CircleGeometry(r * 0.971, 72), 'towerGlass', 0, 0, z);
  circularBand(a, 0, 0, -0.1, r + 0.19, 0.2, 0.25, 'towerCasing', 64);
  circularBand(a, 0, 0, 0.14, r + 0.14, 0.057, 0.067, copper, 64);
  circularBand(a, 0, 0, 0.12, r - 0.025, 0.048, 0.075, gold, 64);
  circularBand(a, 0, 0, 0.055, r * 0.67, 0.032, 0.045, iron, 48);
  if (closed) circularBand(a, 0, 0, 0.055, r * 0.35, 0.027, 0.04, copper, 36);
  const minuteOuter = closed ? 0.961 : 0.969;
  for (let i = 0; i < 60; i++) {
    const theta = (i * tau) / 60,
      s = Math.sin(theta),
      c = Math.cos(theta),
      major = i % 5 === 0;
    const inner = major ? 0.895 : minuteOuter - 0.023,
      outer = major ? 0.961 : minuteOuter;
    a.rod(
      [r * inner * s, r * inner * c, 0.11],
      [r * outer * s, r * outer * c, 0.11],
      major ? 0.027 : 0.012,
      dark,
      undefined,
      5
    );
    if (!major) continue;
    a.rod(
      [r * 0.06 * s, r * 0.06 * c, 0.02],
      [r * 0.659 * s, r * 0.659 * c, 0.02],
      closed ? 0.014 : 0.029,
      closed ? copper : iron,
      undefined,
      5
    );
    appliedHour(a, r, theta, i % 15 === 0);
    a.cyl((r + 0.117) * s, (r + 0.117) * c, 0.219, 0.035, 0.035, 0.032, steel, 6, Math.PI / 2);
  }
  const hands = clockHands('tower');
  moving(a, side + 'Hour', () => hand(a, 0, 0, 0.18, r * 0.53, -hands.short, dark, true));
  moving(a, side + 'Minute', () => hand(a, 0, 0, 0.253, r * 0.85, -hands.long, dark, false));
  moving(a, side + 'Seconds', () => {
    const z = 0.355;
    solid(
      a,
      [
        [0, r * 0.951],
        [0.023, r * 0.88],
        [0.024, -r * 0.22],
        [0.036, -r * 0.25],
        [0.026, -r * 0.3],
        [0, -r * 0.32],
        [-0.026, -r * 0.3],
        [-0.036, -r * 0.25],
        [-0.024, -r * 0.22],
        [-0.023, r * 0.88]
      ],
      z,
      0.025,
      'trainRed'
    );
    solid(
      a,
      [
        [0, r * 0.953],
        [0.035, r * 0.878],
        [0.01, r * 0.889],
        [-0.01, r * 0.889],
        [-0.035, r * 0.878]
      ],
      z + 0.028,
      0.007,
      'trainIvory'
    );
    a.cyl(0, 0, z + 0.012, 0.085, 0.085, 0.073, gold, 16, Math.PI / 2);
  });
  if (closed) {
    const by = r * 0.906;
    for (const angle of [0.023, 0.042, 0.061, 0.08])
      a.rod(
        [Math.sin(angle) * by, Math.cos(angle) * by, 0.13],
        [Math.sin(angle + 0.02) * by, Math.cos(angle + 0.02) * by, 0.13],
        0.021,
        'trainRed',
        undefined,
        6
      );
    solid(
      a,
      [
        [r * 0.114, r * 0.9],
        [r * 0.082, r * 0.913],
        [r * 0.084, r * 0.888]
      ],
      0.137,
      0.012,
      'trainRed'
    );
  }
  a.cyl(0, 0, 0.299, r * 0.091, r * 0.091, 0.15, copper, 16, Math.PI / 2);
  a.cyl(0, 0, 0.4, r * 0.041, r * 0.053, 0.077, gold, 12, Math.PI / 2);
}
function clockFaces(a: Builder) {
  const north = clockParts.north;
  place(a, north, 0, () => dial(a, 2.56, true, 'north'));
  place(a, clockParts.east, -Math.PI / 2, () => dial(a, 2.23, false, 'east'));
  for (const s of [-1, 1]) {
    a.box(north[0] + s * 2.83, 0.14, -5.66, 0.23, 6.66, 0.21, 'woodgrain');
    a.box(north[0] + s * 2.91, 0.12, -5.54, 0.052, 6.68, 0.053, copper);
  }
  for (const s of [-1, 1])
    a.rod(
      [north[0] + s * 0.36, 3.47, -5.54],
      [north[0] + s * 2.82, 2.22, -5.54],
      0.108,
      'woodgrain',
      undefined,
      8
    );
}

function gear(
  a: Builder,
  center: Point3,
  r: number,
  teeth: number,
  spokes: number,
  depth: number,
  mat: string,
  ratchet = false
) {
  const [x, y, z] = center,
    outline: Point2[] = [],
    holes: Point2[][] = [];
  const polar = (t: number, q: number): Point2 => [x + Math.cos(t) * q, y + Math.sin(t) * q];
  for (let i = 0; i < teeth; i++) {
    const tooth = tau / teeth;
    for (const [t, q] of ratchet
      ? [
          [0, 0.79],
          [0.04, 0.8],
          [0.78, 1],
          [0.9, 1]
        ]
      : [
          [0.0, 0.89],
          [0.13, 0.89],
          [0.25, 1],
          [0.54, 1],
          [0.67, 0.89]
        ])
      outline.push(polar((i + t) * tooth, r * q));
  }
  for (let i = 0; i < spokes; i++) {
    const begin = (i * tau) / spokes + 0.088,
      end = ((i + 1) * tau) / spokes - 0.088,
      slot: Point2[] = [];
    for (let j = 0; j <= 6; j++) slot.push(polar(begin + ((end - begin) * j) / 6, r * 0.757));
    for (let j = 6; j >= 0; j--) slot.push(polar(begin + ((end - begin) * j) / 6, r * 0.27));
    holes.push(slot.reverse());
  }
  holes.push(circle(x, y, r * 0.09, 12).reverse());
  solid(a, outline, z - depth / 2, depth, mat, holes);
  a.cyl(x, y, z + 0.008, r * 0.195, r * 0.195, depth * 1.85, copper, 14, Math.PI / 2);
  a.cyl(x, y, z + depth * 0.97, r * 0.103, r * 0.121, 0.041, steel, 8, Math.PI / 2);
}
function carriage(a: Builder) {
  const feet = [-3.62, 0.83];
  for (const z of [-4.24, -3.66]) {
    for (const x of feet) {
      a.box(x, -5.88, z, 0.65, 0.2, 0.49, stone);
      a.box(x, -5.73, z, 0.49, 0.12, 0.37, 'towerCasing');
      a.lathe(
        x,
        -5.68,
        z,
        [
          [0.17, 0],
          [0.2, 0.072],
          [0.15, 0.16],
          [0.13, 0.29],
          [0.106, 1.06],
          [0.143, 1.18],
          [0.17, 1.24]
        ],
        iron,
        8
      );
    }
    a.box(-1.38, -4.38, z, 5.03, 0.22, 0.25, iron);
    a.box(-1.38, -4.22, z, 4.98, 0.057, 0.28, copper);
    for (const x of [-3.62, -2.38, -1.13, 0.83]) {
      a.box(x, -3.05, z, 0.14, 2.33, 0.16, iron);
      a.box(x, -2.09, z, 0.29, 0.1, 0.23, copper);
    }
    a.box(-1.39, -2.11, z, 4.92, 0.13, 0.19, iron);
    for (const x of [-3.62, -2.38, -1.13]) a.rod([x, -4.1, z], [x + 1.08, -3.17, z], 0.078, iron, undefined, 7);
  }
  for (const x of [-3.62, -2.38, -1.13, 0.83]) a.box(x, -4.39, -3.95, 0.145, 0.18, 0.91, iron);
  a.box(-2.39, -4.35, -3.468, 0.99, 0.28, 0.042, gold);
  panel(a, -2.39, -4.35, -3.441, 0.94, 0.248, 'towerMaker');
  for (const x of [-3.53, -2.98, -1.78, -1.1, 0.26, 0.77])
    a.cyl(x, -4.35, -3.497, 0.042, 0.042, 0.03, steel, 6, Math.PI / 2);
}
function pendulum(a: Builder) {
  const [x, y, z] = clockParts.pendulum;
  a.box(x, y + 0.03, z - 0.24, 0.32, 0.18, 0.34, iron);
  a.rod([x, y, z - 0.36], [x, y, z + 0.02], 0.057, copper, undefined, 10);
  a.cyl(x, y, z + 0.019, 0.099, 0.099, 0.09, gold, 12, Math.PI / 2);
  moving(a, 'pendulum', () => {
    const bob = -4.32;
    for (const s of [-1, 1])
      a.rod(
        [x + s * 0.053, y - 0.024, z],
        [x + s * 0.056, bob - 0.08, z],
        0.026,
        s < 0 ? gold : steel,
        undefined,
        7
      );
    for (const yy of [y - 0.18, -2.74, bob + 0.2]) a.box(x, yy, z, 0.175, 0.05, 0.103, copper);
    a.ball(x, bob, z, 0.427, 0.494, 0.144, gold, 20);
    a.cyl(x, bob, z + 0.103, 0.294, 0.308, 0.063, copper, 22, Math.PI / 2);
    a.cyl(x, bob, z + 0.139, 0.25, 0.274, 0.06, gold, 22, Math.PI / 2);
    a.cyl(x, bob, z + 0.176, 0.091, 0.091, 0.03, 'towerWeight', 8, Math.PI / 2);
    a.rod([x, bob - 0.45, z], [x, bob - 0.64, z], 0.034, steel, undefined, 7);
    a.cyl(x, bob - 0.59, z, 0.103, 0.085, 0.064, copper, 10);
  });
  for (const s of [-1, 1]) {
    a.rod([x + s * 0.14, y + 0.03, z - 0.24], [x + s * 0.57, -2.13, -3.68], 0.071, iron, undefined, 7);
    a.rod([x + s * 0.14, y + 0.03, z - 0.24], [x + s * 0.4, -4.21, -3.66], 0.049, iron, undefined, 7);
  }
}
function bell(a: Builder) {
  const x = 3.74,
    z = -4.14;
  for (const sx of [2.89, 4.65]) {
    for (const zz of [z - 0.89, z + 0.71]) {
      a.box(sx, -1.69, zz, 0.18, 7.62, 0.18, 'woodgrain');
      a.box(sx, 2.17, zz, 0.31, 0.15, 0.34, iron);
      if (zz < z) a.rod([sx, -0.07, zz], [sx === 2.89 ? 4.58 : 2.97, 1.66, zz], 0.088, 'woodgrain', undefined, 7);
      else a.rod([sx, 1.13, zz], [sx + (sx === 2.89 ? 0.36 : -0.36), 1.89, zz], 0.067, 'woodgrain', undefined, 7);
    }
    a.box(sx, 2.24, z - 0.09, 0.26, 0.19, 1.91, 'woodgrain');
  }
  a.box(x, 2.05, z + 0.71, 1.92, 0.19, 0.154, 'woodgrain');
  a.box(x, 1.99, z, 2.27, 0.37, 0.38, 'woodgrain');
  a.box(x, 1.76, z, 0.72, 0.18, 0.54, 'towerWeight');
  const yy = 0.18;
  a.lathe(
    x,
    yy,
    z,
    [
      [0.77, 0],
      [0.817, 0.035],
      [0.856, 0.11],
      [0.823, 0.157],
      [0.71, 0.207],
      [0.59, 0.4],
      [0.49, 0.69],
      [0.413, 1.04],
      [0.358, 1.22],
      [0.267, 1.32],
      [0.138, 1.338],
      [0.115, 1.31],
      [0.157, 1.23],
      [0.283, 1.17],
      [0.326, 1.03],
      [0.43, 0.65],
      [0.522, 0.36],
      [0.666, 0.14],
      [0.744, 0.017],
      [0.77, 0]
    ],
    copper,
    32
  );
  for (const [r, by] of [
    [0.79, 0.14],
    [0.702, 0.245],
    [0.417, 1.0],
    [0.376, 1.15]
  ])
    a.torus(x, yy + by, z, r, 0.018, gold, Math.PI / 2);
  a.rod([x, yy + 1.13, z], [x, yy - 0.03, z], 0.049, 'towerWeight', undefined, 8);
  a.ball(x, yy - 0.09, z, 0.133, 0.193, 0.122, iron, 10);
  for (const dx of [-0.2, 0, 0.2]) a.torus(x + dx, 1.65, z, 0.112, 0.039, copper, 0, Math.PI / 2);
  const [hx, hy, hz] = clockParts.hammer;
  a.box(hx, hy - 0.21, hz - 0.21, 0.4, 0.49, 0.37, iron);
  a.cyl(hx, hy, hz, 0.088, 0.088, 0.22, copper, 10, Math.PI / 2);
  moving(a, 'hammer', () => {
    a.rod([hx - 0.32, hy - 0.26, hz], [hx + 0.62, hy + 0.3, hz], 0.056, 'woodgrain', undefined, 8);
    a.rod([hx + 0.58, hy + 0.27, hz], [hx + 0.76, hy + 0.37, hz], 0.081, steel, undefined, 8);
    a.ball(hx + 0.8, hy + 0.385, hz, 0.145, 0.165, 0.14, 'towerWeight', 10);
    a.rod([hx - 0.28, hy - 0.19, hz], [hx - 0.4, hy - 0.52, hz], 0.027, copper, undefined, 7);
  });
}
function weightFall(a: Builder) {
  const weights: [string, number, number, number, number, number][] = [
    ['trainWeight', -4.7, -4.58, -5.04, 1.15, 0.26],
    ['bellWeight', -4.26, -4.17, -3.0, 0.83, 0.205]
  ];
  for (const [name, x, z, base, height, radius] of weights) {
    const px = x + 0.215,
      top = 2.76;
    a.box(px, 3.17, z, 0.68, 0.18, 0.44, 'woodgrain');
    a.rod([name === 'trainWeight' ? -4.88 : -3.82, 3.22, -4.87], [px, 3.15, z - 0.1], 0.068, iron, undefined, 8);
    for (const s of [-1, 1]) {
      a.box(px, top + 0.149, z + s * 0.102, 0.078, 0.43, 0.046, iron);
      a.cyl(px, top, z + s * 0.042, 0.238, 0.238, 0.018, copper, 20, Math.PI / 2);
    }
    a.cyl(px, top, z, 0.193, 0.193, 0.071, 'towerWeight', 20, Math.PI / 2);
    a.cyl(px, top, z, 0.043, 0.043, 0.246, steel, 10, Math.PI / 2);
    const crown: Point3[] = [];
    for (let i = 0; i <= 12; i++) {
      const angle = (Math.PI * i) / 12;
      crown.push([px + Math.cos(angle) * 0.215, top + Math.sin(angle) * 0.215, z]);
    }
    ribbon(a, crown, 0.025, steel);
    moving(a, name + 'Line', () => a.rod([x, top, z], [x, base + height + 0.047, z], 0.025, steel, undefined, 7));
    const drum = name === 'trainWeight' ? fixedPoints[0] : fixedPoints[2],
      radius = name === 'trainWeight' ? 0.29 : 0.196;
    const tangentY = drum[1] - radius,
      guideRadius = 0.086;
    const guideX = px + 0.215 + guideRadius,
      guideY = tangentY + guideRadius;
    a.rod([px + 0.215, top, z], [px + 0.215, guideY, z], 0.021, steel, undefined, 7);
    a.rod([-3.82, guideY - 0.1, -4.87], [guideX, guideY, z - 0.056], 0.041, iron, undefined, 8);
    a.cyl(guideX, guideY, z, 0.066, 0.066, 0.06, iron, 16, Math.PI / 2);
    for (const side of [-1, 1])
      a.cyl(guideX, guideY, z + side * 0.038, 0.106, 0.106, 0.014, copper, 16, Math.PI / 2);
    const path: Point3[] = [];
    for (let i = 0; i <= 5; i++) {
      const angle = Math.PI * (1 + i / 10);
      path.push([guideX + guideRadius * Math.cos(angle), guideY + guideRadius * Math.sin(angle), z]);
    }
    ribbon(a, path, 0.021, steel);
    a.rod(path[5], [drum[0], tangentY, z], 0.021, steel, undefined, 7);
    moving(a, name, () => {
      a.cyl(x, base + height + 0.018, z, radius * 0.4, radius * 0.34, 0.092, copper, 10);
      a.lathe(
        x,
        base,
        z,
        [
          [0, 0],
          [radius * 0.78, 0],
          [radius, 0.1],
          [radius, 0.18],
          [radius * 0.93, 0.21],
          [radius * 0.93, height - 0.2],
          [radius, height - 0.16],
          [radius * 0.84, height - 0.05],
          [0.06, height],
          [0, height]
        ],
        'towerWeight',
        14
      );
      for (const y of [base + 0.19, base + height - 0.18])
        a.cyl(x, y, z, radius * 1.04, radius * 1.04, 0.055, copper, 14);
    });
  }
  for (const xx of [-4.88, -3.82]) a.box(xx, -0.89, -4.87, 0.08, 8.64, 0.1, iron);
}

function workLamp(a: Builder, x: number, y: number, z: number, stand: number) {
  a.rod([x, y - 0.32, z], [x, y - stand, z], 0.047, iron, undefined, 7);
  a.cyl(x, y - 0.29, z, 0.147, 0.168, 0.115, copper, 10);
  a.ball(x, y - 0.008, z, 0.128, 0.225, 0.128, 'towerLamp', 10);
  a.cyl(x, y + 0.21, z, 0.09, 0.158, 0.09, copper, 10);
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      a.rod(
        [x + s * 0.087, y - 0.23, z + t * 0.087],
        [x + s * 0.096, y + 0.2, z + t * 0.096],
        0.012,
        iron,
        undefined,
        5
      );
}
function serviceGallery(a: Builder) {
  const west = -0.84,
    east = 3.99,
    deckY = galleryDeckY;
  for (const x of [west + 0.1, 0.59, 2.31, east]) {
    a.box(x, -4.02, 0.075, 0.15, 0.17, 3.39, iron);
    for (const z of [-1.49, 1.61]) a.rod([x, -4.08, z], [x, -5.64, 0.06], 0.082, iron, undefined, 7);
    a.box(x, -4.94, 0.06, 0.16, 1.9, 0.18, 'woodgrain');
    a.box(x, -5.89, 0.06, 0.29, 0.17, 0.34, stone);
    if (x < east) {
      a.rod([x, deckY, 1.7], [x, -2.9, 1.7], 0.036, iron, undefined, 7);
      a.cyl(x, -2.9, 1.7, 0.06, 0.061, 0.055, copper, 8);
    }
  }
  for (let i = 0; i < 14; i++)
    a.box((west + east) / 2, -3.9, -1.49 + i * 0.24, east - west, 0.16, 0.226, 'woodgrain');
  for (const z of [-1.59, 1.73]) a.box((west + east) / 2, -3.88, z, east - west, 0.068, 0.052, copper);
  a.rod([west + 0.1, -2.9, 1.7], [4.06, -2.9, 1.7], 0.043, copper);
  a.rod([west + 0.1, -3.29, 1.7], [4.06, -3.29, 1.7], 0.024, iron);

  const risers = 11,
    run = 0.294,
    rise = (deckY - floor) / risers,
    centerZ = 0,
    width = 2.2;
  const nose = (i: number) => west - (risers - i) * run;
  const tread = (i: number) => floor + (i + 1) * rise;
  for (let i = 0; i < risers; i++) {
    const x = nose(i),
      y = tread(i);
    a.box(x + run / 2, y - 0.063, centerZ, run + 0.014, 0.126, width, 'woodgrain');
    a.box(x + 0.022, y + 0.007, centerZ, 0.049, 0.021, width - 0.032, copper);
  }
  for (const side of [-1, 1]) {
    const z = centerZ + side * (width / 2 - 0.065),
      lower = nose(0) + 0.04,
      upper = west + 0.08;
    a.rod([lower, floor + 0.01, z], [upper, deckY - 0.113, z], 0.1, iron, undefined, 8);
    a.box(lower, floor + 0.046, z, 0.27, 0.092, 0.24, stone);
    for (let i = 0; i < risers; i += 2) {
      const x = nose(i) + 0.065,
        y = tread(i);
      a.cyl(x, y + 0.024, z, 0.057, 0.061, 0.06, copper, 8);
      a.rod([x, y + 0.044, z], [x, y + 0.88, z], 0.03, iron, undefined, 7);
      a.cyl(x, y + 0.88, z, 0.044, 0.043, 0.062, copper, 8);
    }
    for (const [h, r, m] of [
      [0.88, 0.041, copper],
      [0.48, 0.022, iron]
    ] as const) {
      const highX = nose(risers - 1) + 0.065,
        bendX = west + 0.1;
      a.rod([nose(0) + 0.065, tread(0) + h, z], [highX, deckY + h, z], r, m, undefined, 8);
      a.rod([highX, deckY + h, z], [bendX - r * 0.6, deckY + h, z], r, m, undefined, 8);
      a.ball(bendX, deckY + h, z, r * 1.4, r * 1.4, r * 1.4, m, 10);
      a.rod(
        [bendX, deckY + h, z + side * r * 0.6],
        [bendX, deckY + h, side < 0 ? -1.53 : 1.7],
        r,
        m,
        undefined,
        8
      );
    }
  }
  a.rod([west + 0.1, deckY, -1.53], [west + 0.1, deckY + 0.88, -1.53], 0.033, iron, undefined, 7);
}
function maintenance(a: Builder) {
  for (const z of [-4.62, -0.94, 3.27]) {
    a.box(0, 4.21, z, 11.26, 0.24, 0.28, 'woodgrain');
    a.box(0, 4.05, z, 11.26, 0.048, 0.29, copper);
    for (const s of [-1, 1]) {
      a.rod([s * 5.57, 2.77, z], [s * 3.69, 4.19, z], 0.129, 'woodgrain', undefined, 8);
      a.rod([s * 4.72, 3.41, z + 0.02], [s * 4.72, 4.21, z + 0.02], 0.063, iron, undefined, 7);
    }
  }
  for (const x of [-3.91, 0.03, 3.86]) a.box(x, 4.46, -0.2, 0.17, 0.28, 10.99, 'woodgrain');
  for (const s of [-1, 1])
    for (const z of [-4.7, 4.76]) {
      a.box(s * 5.64, -1.05, z, 0.21, 9.57, 0.25, 'woodgrain');
      for (const y of [-4.64, -2.3, 0.37, 2.76]) a.box(s * 5.64, y, z, 0.267, 0.1, 0.29, iron);
    }
  a.box(4.79, -3.8, 2.05, 1.6, 0.19, 4.34, 'woodgrain');
  for (const x of [4.06, 5.49]) {
    const inner = x < 5,
      start = inner ? 1.71 : -0.09;
    for (const z of inner ? [1.71, 2.36, 3.15, 3.94] : [-0.01, 0.78, 1.57, 2.36, 3.15, 3.94]) {
      a.rod([x, -3.72, z], [x, -2.84, z], 0.034, iron, undefined, 7);
      a.cyl(x, -2.84, z, 0.062, 0.062, 0.052, copper, 7);
    }
    a.rod([x, -2.83, start], [x, -2.83, 4.05], 0.048, copper, undefined, 8);
    a.rod([x, -3.17, start], [x, -3.17, 4.05], 0.022, iron, undefined, 6);
  }
  for (let i = 0; i < 9; i++) {
    const y = floor + (i + 1) * 0.238,
      z = -3.09 + i * 0.34;
    a.box(4.79, y, z, 1.37, 0.13, 0.41, 'woodgrain');
    a.box(4.79, y + 0.055, z - 0.14, 1.39, 0.037, 0.063, copper);
    if (i % 2 === 0) a.rod([4.07, y, z], [4.07, y + 0.78, z], 0.03, iron, undefined, 6);
  }
  a.rod([4.07, -4.96, -3.1], [4.07, -2.84, -0.02], 0.047, copper);
  a.rod([4.1, -5.97, -3.12], [4.1, -3.83, -0.1], 0.092, iron, undefined, 7);
  a.rod([5.49, -5.97, -3.12], [5.49, -3.83, -0.1], 0.092, iron, undefined, 7);
  for (const [x, z] of [
    [3.98, 3.91],
    [5.57, 0.07],
    [5.57, 3.91]
  ])
    a.box(x, -4.88, z, 0.13, 2.14, 0.15, iron);
  place(a, [-2.88, -4.68, 5.48], Math.PI, () => {
    a.box(0, -0.085, 0, 3.28, 0.16, 0.79, 'woodgrain');
    for (const x of [-1.38, 1.38]) for (const z of [-0.26, 0.26]) a.box(x, -0.7, z, 0.14, 1.23, 0.14, 'woodgrain');
    a.box(0, 0.62, -0.29, 3.08, 1.14, 0.099, 'panelwood');
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.315,
        h = 0.34 + (i % 3) * 0.075;
      a.rod([x, 0.82, -0.16], [x, 0.82 - h, -0.16], 0.025, steel, undefined, 7);
      a.torus(x, 0.87, -0.16, 0.048, 0.02, copper);
      a.cyl(x, 0.79 - h, -0.16, 0.052, 0.045, 0.15, 'woodgrain', 7);
    }
    a.cyl(-0.9, 0.073, 0.04, 0.23, 0.23, 0.14, 'towerWeight', 10);
    a.cyl(0.93, 0.12, -0.04, 0.141, 0.18, 0.22, copper, 12);
  });
  gear(a, [-4.82, -5.12, 4.81], 0.59, 18, 5, 0.15, 'towerWeight');
  a.rod([-5.13, -5.88, 4.7], [-5.13, -4.25, 4.7], 0.085, 'woodgrain');
  for (const s of [-1, 1]) {
    a.box(s * 1.46, floor + 0.015, 0.21, 0.054, 0.03, 7.35, iron);
    for (let j = 0; j < 13; j++) a.cyl(s * 1.46, floor + 0.033, -3.13 + j * 0.52, 0.044, 0.044, 0.034, copper, 7);
  }
  serviceGallery(a);
  a.box(-3.75, floor + 0.072, -1.53, 0.33, 0.144, 0.35, stone);
  a.cyl(-3.75, floor + 0.175, -1.53, 0.097, 0.128, 0.067, copper, 9);
  a.rod([-3.75, floor + 0.172, -1.53], [-3.75, -0.87, -1.97], 0.073, iron, undefined, 7);
  a.rod([-3.75, -0.87, -1.97], [-3.36, -0.7, -2.36], 0.061, iron, undefined, 7);
  workLamp(a, -3.36, -0.54, -2.36, 0.25);
  a.lights[0]?.set(-3.36, -0.54, -2.36);
  workLamp(a, 3.12, -2.91, -4.15, 0.94);
  a.box(-0.18, 3.42, -5.65, 0.36, 0.45, 0.19, 'woodgrain');
  ribbon(
    a,
    [
      [-0.18, 3.43, -5.61],
      [-0.18, 3.7, -5.52],
      [-0.18, 3.78, -5.34],
      [-0.18, 3.76, -5.23],
      [-0.18, 3.66, -5.23]
    ],
    0.031,
    copper,
    7
  );
  a.cyl(-0.18, 3.65, -5.23, 0.084, 0.153, 0.08, iron, 10);
  a.ball(-0.18, 3.52, -5.23, 0.112, 0.148, 0.112, 'towerLamp', 10);
}
export function buildTower(a: Builder) {
  clockFaces(a);
  carriage(a);
  pendulum(a);
  bell(a);
  weightFall(a);
  maintenance(a);
}
