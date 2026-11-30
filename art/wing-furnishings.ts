import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import { finish, ribbon, roomPaint, tau, type Point3 } from './era-craft';

export const wing = {
  dark: 'wing-ebony',
  wood: 'wing-rootwood',
  metal: 'wing-old-brass',
  edge: 'wing-beading',
  velvet: 'wing-upholstery',
  shadow: 'wing-shadow'
} as const;

export function wingPalette(a: Builder, library: boolean) {
  const r = random(library ? 1521 : 7392);
  const timber = a.canvasMat(
    wing.wood,
    224,
    112,
    (c, w, h) => {
      c.fillStyle = library ? '#79513d' : '#61404a';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 310; i++) {
        const y = r() * (h + 16) - 8,
          amp = r() * 2.7,
          offset = r() * 3;
        c.lineWidth = 0.4 + r() * 0.9;
        c.globalAlpha = 0.22 + r() * 0.34;
        c.strokeStyle = i % 3 ? '#3c2a33' : '#d29c73';
        c.beginPath();
        for (let x = -2; x < w + 5; x += 3) {
          const t =
            y +
            amp * Math.sin(x * 0.041 + offset) +
            5.5 * Math.exp(-Math.pow((x - 69) / 26, 2)) * Math.sin(y * 0.12) +
            1.5 * Math.sin(x * 0.033 - y * 0.112);
          if (x === -2) c.moveTo(x, t);
          else c.lineTo(x, t);
        }
        c.stroke();
      }
      c.globalAlpha = 1;
    },
    { roughness: 0.59 }
  );
  timber.userData.spec = 0.31;
  finish(a, wing.dark, library ? '#443237' : '#382e3a', 0.14, 0.57, 0.025);
  finish(a, wing.metal, '#ae805b', 0.66, 0.48, 0.045);
  finish(a, wing.edge, '#c7a371', 0.49, 0.5, 0.042);
  finish(a, wing.shadow, '#302833', 0.02, 0.85, 0.022);
  const cloth = a.canvasMat(
    wing.velvet,
    144,
    144,
    (c, w, h) => {
      const base = library ? '#754640' : '#752f4b';
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1900; i++) {
        c.fillStyle = i % 3 ? 'rgba(35,20,31,.16)' : 'rgba(247,185,165,.18)';
        c.fillRect(r() * w, r() * h, 0.55 + r() * 1.8, 0.7);
      }
      c.lineWidth = 0.8;
      c.strokeStyle = 'rgba(238,175,139,.16)';
      for (let d = -h; d < w + h; d += 8) {
        c.beginPath();
        c.moveTo(d, 0);
        c.lineTo(d - h * 0.47, h);
        c.stroke();
      }
    },
    { roughness: 0.9 }
  );
  cloth.userData.spec = 0.15;
  roomPaint(a, 'panelwood', wing.wood);
}

function upholsteredPad(
  a: Builder,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  seat = false
) {
  const b = Math.min(0.105, height * 0.22),
    corner = Math.min(height * 0.29, width * 0.2),
    w = width * 0.5,
    h = height * 0.5;
  const shape = new a.T.Shape();
  shape.moveTo(-w + corner, -h);
  shape.lineTo(w - corner, -h);
  shape.quadraticCurveTo(w, -h, w, -h + corner);
  shape.lineTo(w, h - corner);
  shape.quadraticCurveTo(w, h, w - corner, h);
  shape.lineTo(-w + corner, h);
  shape.quadraticCurveTo(-w, h, -w, h - corner);
  shape.lineTo(-w, -h + corner);
  shape.quadraticCurveTo(-w, -h, -w + corner, -h);
  const g = new a.T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: b,
    bevelThickness: b * 0.61,
    bevelSegments: 2,
    curveSegments: 4
  });
  const p = g.getAttribute('position'),
    n = g.getAttribute('normal'),
    uv = g.getAttribute('uv');
  for (let i = 0; i < p.count; i++) {
    const side = Math.abs(n.getZ(i)) < 0.45;
    uv.setXY(
      i,
      side && Math.abs(n.getX(i)) > Math.abs(n.getY(i))
        ? (p.getY(i) + h + b) / (height + 2 * b)
        : (p.getX(i) + w + b) / (width + 2 * b),
      side ? (p.getZ(i) + b) / (depth + 2 * b) : (p.getY(i) + h + b) / (height + 2 * b)
    );
  }
  a.mesh(g, wing.velvet, x, y, z, seat ? -Math.PI / 2 : -0.075);
}

export function upholsteredSeat(a: Builder, width: number) {
  const left = -width * 0.5,
    right = width * 0.5;
  for (const x of [left + 0.095, right - 0.095])
    for (const z of [-0.34, 0.36]) {
      const s = Math.sign(x),
        front = z > 0;
      a.rod([x, 0.445, z], [x + s * 0.049, 0.194, z + (front ? 0.055 : -0.068)], 0.067, wing.wood, 0.045, 9);
      a.rod(
        [x + s * 0.049, 0.195, z + (front ? 0.055 : -0.068)],
        [x + s * 0.029, 0.082, z + (front ? 0.109 : -0.104)],
        0.047,
        wing.dark,
        0.071,
        9
      );
      a.ball(x + s * 0.028, 0.074, z + (front ? 0.105 : -0.1), 0.078, 0.056, 0.075, wing.wood, 8);
      a.box(x, 0.483, z, 0.1, 0.123, 0.105, wing.wood);
    }
  a.box(0, 0.502, 0.01, width + 0.03, 0.137, 0.755, wing.wood);
  a.box(0, 0.548, 0.399, width - 0.047, 0.047, 0.036, wing.edge);
  upholsteredPad(a, 0, 0.593, 0.019, width - 0.17, 0.696, 0.091, true);
  upholsteredPad(a, 0, 1.03, -0.384, width - 0.16, 0.8, 0.081);
  const columns = Math.max(3, Math.round((width - 0.24) / 0.29)),
    spacing = (width - 0.29) / columns;
  for (let row = 0; row < 3; row++)
    for (let j = 0; j < columns - (row % 2); j++) {
      const x = -width * 0.5 + 0.15 + spacing * (j + 0.5 + (row % 2) * 0.5);
      a.ball(x, 0.837 + row * 0.191, -0.236 - row * 0.014, 0.021, 0.021, 0.012, wing.dark, 6);
    }
  for (const edge of [left, right]) {
    a.rod([edge, 0.62, 0.314], [edge, 0.91, 0.218], 0.074, wing.wood, 0.051, 9);
    a.rod([edge, 0.862, 0.257], [edge, 1.006, -0.319], 0.097, wing.velvet, 0.1, 11);
    a.ball(edge, 0.861, 0.264, 0.102, 0.099, 0.092, wing.velvet, 10);
  }
}

function milkShade(a: Builder, x: number, y: number, z: number, radius: number) {
  a.lathe(
    x,
    y - radius * 0.74,
    z,
    [
      [0.023, 0],
      [radius * 0.44, 0.014],
      [radius * 0.46, radius * 0.23],
      [radius * 0.78, radius * 0.39],
      [radius, radius * 0.8],
      [radius * 0.92, radius * 1.11],
      [radius * 0.65, radius * 1.35],
      [radius * 0.28, radius * 1.45],
      [0.009, radius * 1.46]
    ],
    'lampglass',
    14
  );
  a.cyl(x, y - radius * 0.62, z, radius * 0.49, radius * 0.47, 0.037, wing.metal, 14);
}

export function wallLamp(a: Builder, bulb: Point3) {
  const [x, y, z] = bulb,
    back = -4.12,
    bracketY = y - 0.36;
  a.ball(x, bracketY, back, 0.172, 0.25, 0.087, wing.dark, 12);
  a.ball(x, bracketY, back + 0.059, 0.124, 0.191, 0.052, wing.metal, 10);
  const bracket = new a.T.CatmullRomCurve3([
    new a.T.Vector3(x, bracketY + 0.003, back + 0.08),
    new a.T.Vector3(x, bracketY - 0.067, z - 0.19),
    new a.T.Vector3(x, bracketY - 0.022, z - 0.048),
    new a.T.Vector3(x, y - 0.137, z)
  ]);
  a.add(new a.T.TubeGeometry(bracket, 9, 0.037, 10, false), wing.metal, new a.T.Matrix4(), true);
  a.lathe(
    x,
    y - 0.2,
    z,
    [
      [0.041, 0],
      [0.071, 0.044],
      [0.102, 0.061],
      [0.109, 0.083],
      [0.072, 0.104]
    ],
    wing.edge,
    12
  );
  milkShade(a, x, y, z, 0.147);
}

export function overhead(a: Builder, centre: Point3, arms: number) {
  const [x, y, z] = centre;
  a.lathe(
    x,
    4.51,
    z,
    [
      [0.064, 0],
      [0.082, 0.088],
      [0.13, 0.133],
      [0.24, 0.167],
      [0.26, 0.193],
      [0.096, 0.216]
    ],
    wing.metal,
    14
  );
  a.rod([x, y + 0.17, z], [x, 4.54, z], 0.027, wing.metal, 0.034, 9);
  a.lathe(
    x,
    y - 0.18,
    z,
    [
      [0.044, 0],
      [0.104, 0.043],
      [0.133, 0.083],
      [0.085, 0.162],
      [0.11, 0.204],
      [0.119, 0.257],
      [0.049, 0.319],
      [0.048, 0.43]
    ],
    wing.metal,
    14
  );
  const shadeSize = arms === 3 ? 0.2 : 0.149,
    arm = arms === 3 ? 0.44 : 0.52;
  for (let i = 0; i < arms; i++) {
    const angle = 0.27 + (i * tau) / arms,
      dx = Math.cos(angle),
      dz = Math.sin(angle);
    const point = (r: number, h: number): Point3 => [x + dx * r, y + h, z + dz * r];
    ribbon(
      a,
      [
        point(0.06, -0.06),
        point(arm * 0.48, -0.19),
        point(arm * 0.83, -0.24),
        point(arm, -0.13),
        point(arm, -0.055)
      ],
      0.026,
      wing.metal,
      8
    );
    milkShade(a, x + dx * arm, y + 0.024, z + dz * arm, shadeSize);
  }
}
