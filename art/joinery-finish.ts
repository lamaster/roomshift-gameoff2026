import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import { finish, place, roomPaint, type Brush, type Point2 } from './era-craft';

export const cabinetTimber = {
  dark: 'joinery-ebonised',
  burr: 'joinery-burr',
  oak: 'joinery-satin',
  walnut: 'joinery-walnut',
  rose: 'joinery-rosewood',
  bone: 'joinery-holly',
  brass: 'joinery-gilt',
  velvet: 'joinery-velour',
  iron: 'joinery-iron',
  marble: 'joinery-marble',
  bird: 'joinery-bird',
  sprig: 'joinery-sprig',
  shadow: 'joinery-groove',
  light: 'joinery-burnished',
  ember: 'joinery-embers'
} as const;
export type WallSide = 'north' | 'west';
export const corner = -4.56;
export function alongWall(a: Builder, wall: WallSide, u: number, y: number, depth: number, draw: () => void) {
  const position: [number, number, number] =
    wall === 'north' ? [corner + u, y, corner + depth] : [corner + depth, y, corner + u];
  place(a, position, wall === 'north' ? 0 : Math.PI / 2, draw);
}
function grain(
  c: Brush,
  w: number,
  h: number,
  seed: number,
  tan: string,
  shade: string,
  light: string,
  burls: boolean
) {
  const r = random(seed);
  c.fillStyle = tan;
  c.fillRect(0, 0, w, h);
  const flow = (x: number, y: number) => {
    let dy = 2.2 * Math.sin(x * 0.037 + y * 0.036) + 3.2 * Math.sin(x * 0.014 + y * 0.045);
    if (burls)
      for (const [cx, cy] of [
        [w * 0.23, h * 0.38],
        [w * 0.72, h * 0.68],
        [w * 0.09, h * 0.92]
      ]) {
        const d = (y - cy) / 24;
        dy += 17 * d * Math.exp(-d * d - Math.pow((x - cx) / 33, 2));
      }
    return y + dy;
  };
  for (let i = 0; i < 245; i++) {
    const y = r() * (h + 20) - 10;
    c.globalAlpha = 0.12 + r() * 0.35;
    c.lineWidth = 0.36 + r() * 0.76;
    c.strokeStyle = i % 4 ? shade : light;
    c.beginPath();
    for (let x = -3; x < w + 5; x += 4) {
      const py = flow(x, y);
      if (x === -3) c.moveTo(x, py);
      else c.lineTo(x, py);
    }
    c.stroke();
  }
  if (burls)
    for (const [x, y] of [
      [w * 0.23, h * 0.38],
      [w * 0.72, h * 0.68]
    ])
      for (let k = 1; k < 6; k++) {
        c.globalAlpha = 0.26;
        c.strokeStyle = k % 2 ? shade : light;
        c.lineWidth = 0.9;
        c.beginPath();
        c.ellipse(x + k * 0.35, y, k * 2.6, k * 0.75, -0.11, 0, Math.PI * 2);
        c.stroke();
      }
  c.globalAlpha = 1;
}
function petal(c: Brush, x: number, y: number, rotation: number, length: number, width: number, fill: string) {
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(length * 0.23, -width * 0.96, length * 0.67, -width, length, 0);
  c.bezierCurveTo(length * 0.65, width * 0.72, length * 0.23, width, 0, 0);
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = 0.65;
  c.strokeStyle = '#775448';
  c.beginPath();
  c.moveTo(1, 0);
  c.quadraticCurveTo(length * 0.5, -width * 0.1, length * 0.83, -0.4);
  c.stroke();
  c.restore();
}
function intarsia(c: Brush, w: number, h: number, bird: boolean) {
  grain(c, w, h, bird ? 403 : 842, '#784d41', '#362634', '#d99466', true);
  for (const [pad, color, stroke] of [
    [4, '#392d36', 7],
    [8, '#d4b386', 2],
    [12, '#48313d', 3]
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = stroke;
    c.strokeRect(pad, pad, w - 2 * pad, h - 2 * pad);
  }
  c.save();
  c.translate(w / 2, h / 2);
  const scale = Math.min((w - 34) / 160, (h - 29) / 100);
  c.scale(scale, scale);
  c.lineWidth = 1.9;
  c.strokeStyle = '#d2a76e';
  c.beginPath();
  c.moveTo(-74, 35);
  c.bezierCurveTo(-33, 34, 42, 21, 71, -26);
  c.stroke();
  for (const [x, y, angle, len] of [
    [-61, 34, -1.96, 20],
    [-44, 32, -1.25, 25],
    [-25, 28, -0.98, 23],
    [6, 18, -0.83, 16],
    [21, 13, -0.95, 18],
    [43, -2, -1.1, 13],
    [52, -11, -0.37, 19],
    [-35, 31, 0.5, 17],
    [12, 18, 0.4, 18]
  ]) {
    petal(c, x, y, angle, len, len * 0.224, (x + y) % 2 ? '#c39862' : '#d7bc8f');
  }
  if (bird) {
    const shape = (points: Point2[], col: string) => {
      c.beginPath();
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fillStyle = col;
      c.fill();
    };
    shape(
      [
        [-53, 14],
        [-22, -3],
        [-8, -19],
        [2, -22],
        [8, -18],
        [10, -11],
        [22, -9],
        [10, -6],
        [5, 1],
        [-6, 8],
        [-23, 10],
        [-42, 18]
      ],
      '#e2bf85'
    );
    petal(c, -1, -11, 2.57, 32, 6, '#8c5346');
    petal(c, -3, -8, 2.55, 24, 3, '#ce8e66');
    c.strokeStyle = '#d1a979';
    c.lineWidth = 1.7;
    c.beginPath();
    c.moveTo(-13, 9);
    c.lineTo(-12, 23);
    c.lineTo(-8, 25);
    c.moveTo(-8, 7);
    c.lineTo(-6, 22);
    c.stroke();
    c.beginPath();
    c.arc(4, -16, 1.55, 0, Math.PI * 2);
    c.fillStyle = '#3d2b36';
    c.fill();
  } else {
    for (const [x, y, r] of [
      [-36, 12, 13],
      [12, 0, 12],
      [46, -22, 8]
    ])
      for (let j = 0; j < 5; j++)
        petal(c, x, y, (j * Math.PI * 2) / 5 - 0.3, r, r * 0.28, j % 2 ? '#d6a77e' : '#b68062');
  }
  c.restore();
}
export function joineryPalette(a: Builder) {
  if (a.mats.has(cabinetTimber.walnut)) return;
  const t = cabinetTimber;
  const timber = (name: string, seed: number, tan: string, shade: string, light: string, burls = false) => {
    const m = a.canvasMat(name, 192, 112, (c, w, h) => grain(c, w, h, seed, tan, shade, light, burls), {
      roughness: 0.56
    });
    m.userData.spec = 0.31;
  };
  timber(t.walnut, 701, '#69483f', '#382834', '#ba8562');
  timber(t.burr, 1173, '#96654c', '#533847', '#d6a172', true);
  timber(t.oak, 3152, '#b28459', '#775449', '#e5c28e');
  timber(t.rose, 349, '#815152', '#49303d', '#be8c69', true);
  finish(a, t.dark, '#392e39', 0.1, 0.49, 0.025);
  finish(a, t.shadow, '#292735', 0.11, 0.75, 0.012);
  finish(a, t.iron, '#504654', 0.42, 0.53, 0.035);
  finish(a, t.bone, '#debf8f', 0.09, 0.55, 0.075);
  finish(a, t.brass, '#c29863', 0.58, 0.46, 0.065);
  finish(a, t.light, '#e7c88c', 0.56, 0.32, 0.135);
  finish(a, t.velvet, '#914253', 0.025, 0.91, 0.07);
  finish(a, t.ember, '#db7444', 0.08, 0.75, 0.45);
  const marble = a.canvasMat(
    t.marble,
    192,
    128,
    (c, w, h) => {
      const r = random(961);
      c.fillStyle = '#bfae9f';
      c.fillRect(0, 0, w, h);
      for (let k = 0; k < 65; k++) {
        const x = r() * (w + 130) - 90,
          y = r() * h;
        c.beginPath();
        c.moveTo(x, y);
        c.bezierCurveTo(x + 23, y - 14, x + 38, y + 19, x + 67, y + 2);
        c.lineTo(x + 89, y - 8);
        c.strokeStyle = k % 5 ? 'rgba(99,85,90,.21)' : 'rgba(245,226,195,.63)';
        c.lineWidth = 0.6 + r() * 2.3;
        c.stroke();
      }
    },
    { roughness: 0.45 }
  );
  marble.userData.spec = 0.31;
  for (const [name, bird] of [
    [t.bird, true],
    [t.sprig, false]
  ] as const) {
    const m = a.canvasMat(name, 240, 160, (c, w, h) => intarsia(c, w, h, bird), { roughness: 0.51 });
    m.userData.spec = 0.32;
  }
}
export function rosePaper(a: Builder) {
  joineryPalette(a);
  a.canvasMat(
    'joinery-paper',
    256,
    256,
    (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#67505c');
      grad.addColorStop(1, '#4b3a4c');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      for (let x = 0; x <= w; x += 32) {
        c.fillStyle = 'rgba(213,164,142,.12)';
        c.fillRect(x, 0, 1, h);
        c.fillRect(x + 3, 0, 1, h);
        for (let y = -24; y < h + 20; y += 48) {
          const v = y + (x % 64 ? 24 : 0);
          for (const s of [-1, 1]) {
            petal(c, x + 16, v + 0.1, s * 1.1, 7.0, 1.8, '#7b5e67');
            petal(c, x + 16, v + 0.2, Math.PI + s * 1.18, 6, 1.85, '#83666c');
          }
        }
      }
    },
    { roughness: 0.88 }
  );
  roomPaint(a, 'silk', 'joinery-paper');
}
