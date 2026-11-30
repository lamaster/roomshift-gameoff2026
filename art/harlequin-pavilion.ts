import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import {
  ellipse,
  finish,
  patch,
  ribbon,
  solid,
  stroke,
  tau,
  type Brush,
  type Point2,
  type Point3
} from './era-craft';
import { cloth } from './tailored-surface';

const ruby = 'pavilionOxblood',
  plum = 'pavilionMulberry',
  ink = 'pavilionBlack',
  bone = 'pavilionCream',
  gold = 'pavilionGilt',
  goldShadow = 'pavilionTarnish',
  rouge = 'pavilionRouge';
const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function pavilionSurfaces(a: Builder) {
  finish(a, ruby, '#792338', 0.04, 0.8, 0.09);
  finish(a, rouge, '#a93c43', 0.06, 0.7, 0.15);
  finish(a, plum, '#50364f', 0.07, 0.81, 0.09);
  finish(a, ink, '#332635', 0.08, 0.68, 0.07);
  finish(a, bone, '#c4a484', 0.09, 0.73, 0.12);
  finish(a, gold, '#c99d68', 0.47, 0.44, 0.21);
  finish(a, goldShadow, '#895d4e', 0.4, 0.52, 0.12);
}

export function paintedArcade(c: Brush, w: number, h: number) {
  c.save();
  c.scale(w / 360, h / 432);
  const rng = random(2819);
  const sky = c.createLinearGradient(0, 0, 0, 432);
  sky.addColorStop(0, '#3a293e');
  sky.addColorStop(0.49, '#312537');
  sky.addColorStop(0.72, '#645061');
  sky.addColorStop(1, '#362731');
  c.fillStyle = sky;
  c.fillRect(0, 0, 360, 432);
  const cx = 192,
    cy = 185;
  const field = (x: number, y: number, s: number): Point2 => [cx + (x - cx) * s, cy + (y - cy) * s];
  for (let rank = 0; rank < 12; rank++) {
    const far = 1 / (1 + (rank + 1) * 0.39),
      near = 1 / (1 + rank * 0.39);
    for (let file = -15; file < 15; file++) {
      const x = file * 61 + 11;
      patch(
        c,
        [field(x, 469, near), field(x + 61, 469, near), field(x + 61, 469, far), field(x, 469, far)],
        (file + rank) % 2 === 0 ? '#a18580' : '#513e51'
      );
    }
  }
  for (let i = 7; i >= 0; i--) {
    const s = Math.pow(0.773, i),
      skew = (1 - s) * 18 + Math.sin(i * 1.1) * 3;
    c.save();
    c.translate(cx, cy);
    c.rotate((1 - s) * 0.17);
    c.scale(s, s);
    c.translate(-cx + skew, -cy);
    const frame = (pad: number, col: string, weight: number) => {
      c.strokeStyle = col;
      c.lineWidth = weight;
      c.beginPath();
      c.moveTo(29 + pad, 357);
      c.lineTo(29 + pad, 143);
      c.bezierCurveTo(29 + pad, 83, 78 + pad, 41, 126 + pad, 30);
      c.quadraticCurveTo(166, 23, 182, 12 + pad * 0.6);
      c.bezierCurveTo(212, 40, 320 - pad, 49, 329 - pad, 142);
      c.lineTo(329 - pad, 356);
      c.stroke();
    };
    frame(0, '#271c2b', 15);
    frame(0, i % 2 ? '#8b5d66' : '#ac826c', 7);
    frame(7, i % 2 ? '#be9d77' : '#785564', 2);
    for (const x of [29, 329]) {
      stroke(
        c,
        [
          [x - 8, 151],
          [x + 8, 151],
          [x + 12, 144],
          [x - 11, 144]
        ],
        '#c4a384',
        3
      );
      stroke(
        c,
        [
          [x - 9, 350],
          [x + 9, 350]
        ],
        '#b18973',
        4
      );
    }
    c.restore();
  }
  const x = 201,
    y = 179;
  for (let i = 0; i < 24; i++) {
    const start = (i * tau) / 24,
      outer = i % 2 ? 20 : 26;
    patch(
      c,
      [
        [x + 12 * Math.cos(start - 0.07), y + 12 * Math.sin(start - 0.07)],
        [x + outer * Math.cos(start), y + outer * Math.sin(start)],
        [x + 12 * Math.cos(start + 0.07), y + 12 * Math.sin(start + 0.07)]
      ],
      i % 2 ? '#ae8069' : '#d7b78b'
    );
  }
  ellipse(c, x, y, 12, 12, '#caa078');
  ellipse(c, x + 4, y - 3, 11, 12, '#51384c');
  for (let i = 0; i < 3600; i++) {
    c.fillStyle = i % 2 ? 'rgba(232,190,146,.11)' : 'rgba(40,19,33,.17)';
    c.fillRect(rng() * 360, rng() * 432, 0.5 + rng() * 2, 0.5 + rng() * 0.8);
  }
  c.restore();
}

function tassel(a: Builder, p: Point3, size: number) {
  const [x, y, z] = p;
  a.ball(x, y, z, size * 0.31, size * 0.43, size * 0.31, gold, 8);
  a.lathe(
    x,
    y - size * 1.1,
    z,
    [
      [0.51 * size, 0],
      [0.44 * size, 0.24 * size],
      [0.26 * size, 0.63 * size],
      [0.19 * size, 0.74 * size]
    ],
    goldShadow,
    9
  );
  a.cyl(x, y - 0.32 * size, z, 0.29 * size, 0.25 * size, size * 0.13, gold, 9);
}

function scroll(a: Builder, x: number, y: number, z: number, sx: number, sy: number) {
  const curve = new a.T.CatmullRomCurve3(
    [
      [0, 0],
      [0.18, 0.12],
      [0.37, 0.14],
      [0.52, 0.09],
      [0.58, -0.02],
      [0.55, -0.14],
      [0.46, -0.175],
      [0.393, -0.121],
      [0.404, -0.055],
      [0.46, -0.057]
    ].map(([u, v]) => new a.T.Vector3(x + sx * u, y + sy * v, z))
  );
  const path = curve.getPoints(22);
  for (let i = 1; i < path.length; i++) {
    const before = 1 - (i - 1) / 22,
      after = 1 - i / 22;
    a.rod(
      path[i - 1].toArray() as Point3,
      path[i].toArray() as Point3,
      (0.008 + 0.024 * before) * Math.abs(sx),
      gold,
      (0.008 + 0.024 * after) * Math.abs(sx),
      7
    );
  }
}

export function stageDressing(a: Builder) {
  const roof = (x: number) => 4.5 + 1.26 * Math.sqrt(Math.max(0, 1 - (x / 1.99) ** 2));
  for (const sign of [-1, 1]) {
    const drape = (u: number, v: number): Point3 => {
      const inward = Math.sin(Math.PI * clamp((v - 0.31) / 0.69) * 0.5),
        bottom = Math.max(0, (0.31 - v) / 0.31);
      const inner = 1.7 - 1.23 * inward - 0.32 * bottom,
        outer = 1.93 + 0.025 * Math.sin(v * Math.PI);
      const x = sign * (inner + (outer - inner) * u);
      const fold = Math.sin(u * tau * 5.25 + v * 0.49),
        base = 0.72 + u * 0.2;
      const y = base * (1 - v) + (roof(x) - 0.02) * v + 0.062 * Math.cos(u * tau * 5) * (1 - v);
      return [
        x,
        y,
        0.188 + 0.125 * (0.5 + 0.5 * fold) * (0.56 + inward) + 0.057 * (1 - u) * Math.sin(v * Math.PI)
      ];
    };
    cloth(a, 52, 20, drape, ruby);
    for (const edge of [0, 1])
      ribbon(
        a,
        Array.from({ length: 22 }, (_, i) => drape(edge, i / 21)),
        edge ? 0.01 : 0.016,
        gold,
        6
      );
    const band = Array.from({ length: 18 }, (_, i) => {
      const [x, y, z] = drape(i / 17, 0.316);
      return [x, y - 0.076 * Math.sin((i * Math.PI) / 17), z + 0.037] as Point3;
    });
    ribbon(a, band, 0.024, gold, 8);
    const [x, y, z] = band[6];
    ribbon(
      a,
      [
        [x, y, z],
        [x - sign * 0.103, y - 0.132, z + 0.078],
        [x - sign * 0.078, y - 0.251, z + 0.071]
      ],
      0.015,
      gold,
      7
    );
    tassel(a, [x - sign * 0.078, y - 0.265, z + 0.071], 0.13);
    for (const u of [0.21, 0.62])
      ribbon(
        a,
        Array.from({ length: 18 }, (_, i) => {
          const p = drape(u, i / 17);
          p[2] += 0.009;
          return p;
        }),
        0.01,
        rouge,
        6
      );
    const swag = (u: number, v: number): Point3 => {
      const x = sign * (0.035 + u * 1.87),
        s = Math.sin(Math.PI * u),
        top = roof(x) + 0.013;
      const bottom = top - 0.145 - 0.64 * s - 0.071 * s * Math.cos(u * tau * 3.1);
      return [x, bottom * (1 - v) + top * v, 0.359 + 0.06 * s - 0.053 * Math.cos(v * 7.5 + u * 3.1) * s];
    };
    cloth(a, 33, 9, swag, plum);
    ribbon(
      a,
      Array.from({ length: 34 }, (_, i) => swag(i / 33, 0)),
      0.025,
      gold,
      7
    );
    for (let j = 0; j < 9; j++) {
      const p = swag((j + 0.55) / 9, 0);
      tassel(a, [p[0], p[1] - 0.019, p[2]], 0.077);
    }
    const xCol = sign * 1.975;
    for (let j = 0; j < 3; j++) {
      const curve: Point3[] = [];
      for (let i = 0; i <= 25; i++) {
        const t = i / 25;
        const angle = t * tau * 1.8 + (j * tau) / 3;
        curve.push([xCol + 0.102 * Math.sin(angle), 0.84 + t * 3.31, 0.202 + 0.085 * Math.cos(angle)]);
      }
      ribbon(a, curve, 0.018, j % 2 ? gold : goldShadow, 6);
    }
    for (const h of [4.52, 4.44]) scroll(a, xCol - sign * 0.02, h, 0.335, sign * (h === 4.52 ? 0.53 : 0.38), 0.66);
    scroll(a, sign * 0.1, 5.861, 0.215, sign * 0.86, 0.9);
    const crest: Point2[] = [
      [sign * 0.06, 5.825],
      [sign * 0.17, 6.026],
      [sign * 0.33, 6.118],
      [sign * 0.25, 6.016],
      [sign * 0.39, 6.039],
      [sign * 0.251, 5.901]
    ];
    solid(a, crest, 0.19, 0.095, goldShadow);
  }
  const centre: Point2[] = [
    [0, 5.725],
    [-0.124, 5.88],
    [-0.087, 6.044],
    [0, 6.184],
    [0.087, 6.044],
    [0.124, 5.88]
  ];
  solid(a, centre, 0.195, 0.093, gold);
  solid(
    a,
    [
      [0, 5.772],
      [-0.073, 5.889],
      [0, 6.084],
      [0.073, 5.889]
    ],
    0.298,
    0.029,
    ruby
  );
}

export function roofSilk(a: Builder) {
  const cx = 0.68,
    cz = 0.76;
  const rim = (t: number) => {
    const dx = Math.cos(t),
      dz = Math.sin(t),
      distance = Math.min(
        Math.abs(dx) < 1e-8 ? Infinity : (dx > 0 ? 4.6 - cx : -4.6 - cx) / dx,
        Math.abs(dz) < 1e-8 ? Infinity : (dz > 0 ? 4.6 - cz : -4.6 - cz) / dz
      );
    return [cx + dx * distance, cz + dz * distance];
  };
  const clothPoint = (angle: number, v: number): Point3 => {
    const [x, z] = rim(angle),
      dx = x - cx,
      dz = z - cz,
      r = 0.049 + 0.951 * v,
      wave = Math.cos(angle * 24);
    return [
      cx + dx * r,
      4.413 - 1.45 * Math.pow(v, 0.77) - 0.3 * Math.sin(v * Math.PI) + 0.095 * wave * Math.sin(v * Math.PI * 0.91),
      cz + dz * r
    ];
  };
  const colours = [ruby, plum, rouge, ink, bone, plum];
  for (let panel = 0; panel < 24; panel++) {
    const angle = (panel * tau) / 24;
    cloth(a, 8, 9, (u, v) => clothPoint(angle + (u * tau) / 24, v), colours[panel % 6]);
    if (panel % 2 === 0)
      ribbon(
        a,
        Array.from({ length: 9 }, (_, i) => clothPoint(angle, i / 8)),
        0.019,
        goldShadow,
        6
      );
  }
  for (const orientation of [0, 1, 2, 3]) {
    const at = (u: number, v: number): Point3 => {
      const along = (u - 0.5) * 9.17,
        t = (u * 6) % 1,
        y = 2.99 - 0.1 * v - 0.48 * Math.sin(t * Math.PI) * v;
      const x = orientation % 2 === 0 ? along : orientation === 1 ? 4.57 : -4.57,
        z = orientation % 2 === 1 ? along : orientation === 0 ? -4.57 : 4.57;
      return [x, y, z];
    };
    cloth(a, 66, 1, at, plum);
    ribbon(
      a,
      Array.from({ length: 67 }, (_, i) => at(i / 66, 1)),
      0.027,
      goldShadow,
      6
    );
    for (let j = 0; j < 6; j++) {
      const p = at((j + 0.5) / 6, 1);
      tassel(a, p, 0.13);
    }
  }
  a.torus(cx, 4.366, cz, 0.31, 0.054, gold, Math.PI / 2);
}
