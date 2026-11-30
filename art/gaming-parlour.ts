import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import { paintedArcade, pavilionSurfaces, roofSilk, stageDressing } from './harlequin-pavilion';
import {
  ellipse,
  finish,
  patch,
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
import { overhead, upholsteredSeat, wallLamp, wing, wingPalette } from './wing-furnishings';

const floor = -4.8;

function damask(c: Brush, w: number, h: number) {
  c.fillStyle = '#463344';
  c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 3) {
    c.fillStyle = x % 2 ? 'rgba(203,141,142,.055)' : 'rgba(26,21,35,.15)';
    c.fillRect(x, 0, 1, h);
  }
  for (let row = -1; row < 8; row++)
    for (let col = -1; col < 8; col++) {
      const x = col * 48 + (row % 2) * 24,
        y = row * 34;
      const diamond: Point2[] = [
        [x, y - 33],
        [x + 23, y],
        [x, y + 33],
        [x - 23, y]
      ];
      if (row % 2 === 0) patch(c, diamond, 'rgba(126,58,69,.35)');
      c.beginPath();
      c.moveTo(...diamond[0]);
      for (const p of diamond.slice(1)) c.lineTo(...p);
      c.closePath();
      c.strokeStyle = '#795362';
      c.lineWidth = 0.8;
      c.stroke();
      if (row % 2) continue;
      for (const sign of [-1, 1]) {
        c.save();
        c.translate(x, y + 4);
        c.scale(sign, 1);
        c.beginPath();
        c.moveTo(0, 2);
        c.bezierCurveTo(-1, -5, 3, -9, 5, -6);
        c.bezierCurveTo(6, -4, 3, -4, 3, -5);
        c.moveTo(0, 1);
        c.bezierCurveTo(0, -8, -3, -12, 0, -15);
        c.strokeStyle = '#97666b';
        c.stroke();
        c.restore();
      }
    }
}

function portrait(c: Brush, w: number, h: number, sun: boolean) {
  const rng = random(sun ? 1199 : 5191);
  c.fillStyle = '#312432';
  c.fillRect(0, 0, w, h);
  c.save();
  c.scale(w / 180, h / 224);
  c.beginPath();
  c.ellipse(90, 111, 76, 99, 0, 0, tau);
  c.clip();
  const sky = c.createLinearGradient(0, 0, 0, 224);
  sky.addColorStop(0, sun ? '#712e3d' : '#363246');
  sky.addColorStop(0.64, sun ? '#b07563' : '#726477');
  sky.addColorStop(1, sun ? '#4c3540' : '#40394d');
  c.fillStyle = sky;
  c.fillRect(0, 0, 180, 224);
  for (let i = 0; i < 55; i++) {
    const x = rng() * 180,
      y = rng() * 213,
      r = 0.6 + rng() * 1.15;
    patch(
      c,
      [
        [x - r * 1.6, y],
        [x, y - r * 2.4],
        [x + r * 1.6, y],
        [x, y + r * 2.4]
      ],
      i % 4 ? '#c49d84' : '#dfc29f'
    );
  }
  const x = 90,
    y = 105;
  c.save();
  c.translate(x, y);
  if (sun) {
    for (let n = 0; n < 26; n++) {
      const ang = (n * tau) / 26,
        rr = n % 2 ? 48 : 63;
      c.save();
      c.rotate(ang);
      c.beginPath();
      c.moveTo(-3, -29);
      c.quadraticCurveTo(-5, -41, 0, -rr);
      c.quadraticCurveTo(1, -44, 6, -30);
      c.fillStyle = n % 3 ? '#c99a72' : '#dcaf80';
      c.fill();
      c.strokeStyle = '#795646';
      c.lineWidth = 0.7;
      c.stroke();
      c.restore();
    }
    ellipse(c, 0, 0, 32, 36, '#d7ab80');
    c.save();
    c.beginPath();
    c.ellipse(0, 0, 31, 36, 0, 0, tau);
    c.clip();
    for (let i = -20; i < 30; i++) {
      c.strokeStyle = 'rgba(103,57,59,.32)';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(-38, i * 3 - 13);
      c.quadraticCurveTo(-12, i * 3 - 7, -3, i * 3 + 16);
      c.stroke();
    }
    c.restore();
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign, 1);
      c.strokeStyle = '#75434b';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(4, -8);
      c.quadraticCurveTo(9, -19, 23, -11);
      c.stroke();
      c.beginPath();
      c.moveTo(6, -4);
      c.quadraticCurveTo(13, -13, 21, -6);
      c.quadraticCurveTo(16, -1, 6, -4);
      c.fillStyle = '#62404b';
      c.fill();
      ellipse(c, 13.4, -6.3, 2.1, 2.3, '#e2bc8e');
      stroke(
        c,
        [
          [23, -2],
          [27, 1],
          [24, 7]
        ],
        '#b07963',
        0.7
      );
      c.restore();
    }
    stroke(
      c,
      [
        [1, -9],
        [-4, 7],
        [0, 9],
        [5, 7]
      ],
      '#835549',
      1.5
    );
    c.beginPath();
    c.moveTo(-16, 12);
    c.quadraticCurveTo(0, 18, 16, 10);
    c.quadraticCurveTo(7, 29, -10, 21);
    c.closePath();
    c.fillStyle = '#673948';
    c.fill();
    c.beginPath();
    c.moveTo(-11, 14);
    c.quadraticCurveTo(3, 19, 11, 13);
    c.quadraticCurveTo(3, 22, -9, 18);
    c.fillStyle = '#e9c4a3';
    c.fill();
  } else {
    c.beginPath();
    c.moveTo(15, -57);
    c.bezierCurveTo(-10, -36, -10, -19, -3, -10);
    c.quadraticCurveTo(-8, 0, 5, 4);
    c.lineTo(13, 8);
    c.quadraticCurveTo(11, 12, 5, 12);
    c.lineTo(8, 18);
    c.lineTo(5, 22);
    c.quadraticCurveTo(5, 31, 14, 33);
    c.quadraticCurveTo(31, 39, 41, 31);
    c.bezierCurveTo(14, 66, -32, 44, -41, 15);
    c.bezierCurveTo(-55, -17, -27, -52, 15, -57);
    c.closePath();
    c.fillStyle = '#d7b79a';
    c.fill();
    c.save();
    c.clip();
    for (let i = 0; i < 22; i++) {
      c.strokeStyle = 'rgba(97,67,79,.44)';
      c.lineWidth = 0.8;
      c.beginPath();
      c.arc(22, -3, 59 - i * 1.45, 1.05, 4.28);
      c.stroke();
    }
    c.restore();
    c.strokeStyle = '#5a4050';
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(-18, -12);
    c.quadraticCurveTo(-14, -17, -6, -11);
    c.stroke();
    c.beginPath();
    c.moveTo(-17, -7);
    c.quadraticCurveTo(-12, -2, -6, -8);
    c.stroke();
    patch(
      c,
      [
        [-12, -2],
        [-14, 5],
        [-11, 8],
        [-10, 6]
      ],
      '#775563'
    );
    stroke(
      c,
      [
        [4, 16],
        [7, 17],
        [10, 16]
      ],
      '#884a59',
      0.9
    );
  }
  c.restore();
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(90, 163);
    c.scale(sign, 1);
    c.strokeStyle = '#c19a76';
    c.lineWidth = 1.25;
    c.beginPath();
    c.moveTo(0, 19);
    c.bezierCurveTo(14, 16, 38, 1, 45, -19);
    c.stroke();
    for (let i = 0; i < 8; i++) {
      const t = i / 8,
        x = 7 + t * 37,
        y = 16 - t * t * 29;
      patch(
        c,
        [
          [x, y],
          [x + 1, y - 9],
          [x + 4, y - 10],
          [x + 3, y - 3]
        ],
        '#b78e72'
      );
    }
    c.restore();
  }
  for (let i = 0; i < 1250; i++) {
    c.fillStyle = i % 2 ? 'rgba(39,21,33,.12)' : 'rgba(244,210,168,.13)';
    c.fillRect(rng() * 180, rng() * 224, 0.5 + rng() * 1.2, 0.5 + rng() * 0.8);
  }
  c.restore();
}

function parlourCarpet(c: Brush, w: number, h: number) {
  const r = random(359);
  c.fillStyle = '#653842';
  c.fillRect(0, 0, w, h);
  for (const [i, line, color] of [
    [3, 6, '#3b3144'],
    [9, 3, '#bb976f'],
    [15, 6, '#945f5d'],
    [27, 15, '#45394d'],
    [39, 3, '#b69a79'],
    [45, 4, '#754b59']
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = line;
    c.strokeRect(i, i, w - 2 * i, h - 2 * i);
  }
  const blossom = (x: number, y: number, rad: number, colour: string) => {
    c.save();
    c.translate(x, y);
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI * 0.5);
      c.fillStyle = colour;
      c.beginPath();
      c.moveTo(0, -rad * 0.82);
      c.bezierCurveTo(rad * 0.38, -rad * 0.92, rad * 0.45, -rad * 0.58, 0, -rad * 0.17);
      c.bezierCurveTo(-rad * 0.45, -rad * 0.58, -rad * 0.38, -rad * 0.92, 0, -rad * 0.82);
      c.fill();
    }
    ellipse(c, 0, 0, rad * 0.14, rad * 0.14, '#bc9875');
    c.restore();
  };
  for (let x = 27; x < w - 26; x += 21) {
    blossom(x, 27, 8, '#aa8269');
    blossom(x, h - 27, 8, '#aa8269');
  }
  for (let y = 47; y < h - 38; y += 21) {
    blossom(27, y, 8, '#aa8269');
    blossom(w - 27, y, 8, '#aa8269');
  }
  c.strokeStyle = '#795363';
  c.lineWidth = 1.4;
  c.save();
  c.beginPath();
  c.rect(49, 49, w - 98, h - 98);
  c.clip();
  for (let y = 18, row = 0; y < h + 27; y += 35, row++)
    for (let x = 18 + (row % 2) * 18; x < w + 25; x += 36) {
      c.beginPath();
      c.moveTo(x - 27, y);
      c.bezierCurveTo(x - 19, y - 13, x - 13, y - 15, x, y - 17);
      c.bezierCurveTo(x + 13, y - 15, x + 19, y - 13, x + 27, y);
      c.stroke();
      blossom(x, y + 2, 5, '#8b6570');
    }
  c.restore();
  for (const x of [60, w - 60]) for (const y of [60, h - 60]) blossom(x, y, 11, '#c0a183');
  for (let k = 0; k < 4100; k++) {
    c.fillStyle = k % 3 ? 'rgba(20,17,28,.16)' : 'rgba(232,194,158,.18)';
    c.fillRect(r() * w, r() * h, 2 + r() * 3, 0.8);
  }
}

export function parlourSurfaces(a: Builder) {
  wingPalette(a, false);
  pavilionSurfaces(a);
  a.canvasMat('salon-flocked-wall', 240, 204, damask, { roughness: 0.91 });
  a.canvasMat('salon-sleeping-moon', 220, 276, (c, w, h) => portrait(c, w, h, false), { roughness: 0.77 });
  a.canvasMat('salon-hollow-sun', 220, 276, (c, w, h) => portrait(c, w, h, true), { roughness: 0.77 });
  const painting = a.canvasMat('salon-aureole', 400, 480, paintedArcade, { roughness: 0.75 });
  painting.userData.glow = 0.18;
  a.canvasMat('salon-carpet', 320, 336, parlourCarpet, { roughness: 0.98 });
  const felt = a.canvasMat('salon-satin', 120, 122, (c, w, h) => {
    c.fillStyle = '#794158';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      c.fillStyle = 'rgba(227,163,157,.11)';
      c.fillRect(0, y, w, 1);
    }
    for (let x = 0; x < w; x += 5) {
      c.fillStyle = 'rgba(54,30,49,.19)';
      c.fillRect(x, 0, 1, h);
    }
  });
  felt.userData.spec = 0.23;
  finish(a, 'salon-ceiling', '#6d5261', 0.04, 0.79);
  finish(a, 'salon-stone', '#b6a395', 0.14, 0.58);
  finish(a, 'salon-decanter', '#ae8c83', 0.37, 0.37, 0.082);
  a.canvasMat(
    'salon-card-back',
    80,
    105,
    (c, w, h) => {
      c.fillStyle = '#c6ae88';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#894555';
      c.fillRect(4, 4, w - 8, h - 8);
      c.strokeStyle = '#ddc391';
      c.lineWidth = 1.3;
      c.strokeRect(8, 8, w - 16, h - 16);
      for (let j = 14; j < h - 11; j += 15)
        for (let i = 15; i < w - 9; i += 16) {
          const x = i + (j % 2 ? 2 : -2);
          c.beginPath();
          c.moveTo(x, j - 4);
          c.lineTo(x + 3.7, j);
          c.lineTo(x, j + 4);
          c.lineTo(x - 3.7, j);
          c.closePath();
          c.stroke();
        }
    },
    { roughness: 0.83 }
  );
  roomPaint(a, 'silk', 'salon-flocked-wall');
  roomPaint(a, 'plaster', 'salon-ceiling');
}

function curvedFrame(a: Builder, radius: number, height: number, z: number, material: string, width: number) {
  const points: Point3[] = [];
  for (let i = 0; i <= 26; i++) {
    const angle = Math.PI - (i * Math.PI) / 26;
    points.push([radius * Math.cos(angle), height + radius * 0.65 * Math.sin(angle), z]);
  }
  ribbon(a, points, width, material, 7);
}

function exhibitionAlcove(a: Builder) {
  const span = 1.97,
    h = 4.51,
    mat = 'salon-aureole';
  const shape: Point2[] = [
    [-span, 0.66],
    [-span, h]
  ];
  for (let i = 1; i <= 26; i++) {
    const angle = Math.PI - (i * Math.PI) / 26;
    shape.push([span * Math.cos(angle), h + span * 0.65 * Math.sin(angle)]);
  }
  shape.push([span, 0.66]);
  solid(a, shape, 0.008, 0.077, mat);
  stageDressing(a);
  a.box(0, 0.283, -0.015, 4.11, 0.566, 0.273, wing.wood);
  a.box(0, 0.053, 0.023, 4.18, 0.106, 0.327, wing.dark);
  for (const s of [-1, 1]) {
    const x = span * s;
    a.box(x, 2.27, 0.112, 0.256, 4.37, 0.19, wing.wood);
    a.box(x, 0.297, 0.158, 0.385, 0.47, 0.246, wing.dark);
    a.box(x, 0.548, 0.159, 0.401, 0.077, 0.258, wing.edge);
    a.box(x, 0.661, 0.144, 0.312, 0.134, 0.224, wing.wood);
    a.box(x + s * 0.107, 2.57, 0.216, 0.029, 3.83, 0.039, wing.metal);
    for (const dx of [-0.057, 0.053])
      a.rod([x + dx, 0.782, 0.21], [x + dx, 4.31, 0.21], 0.027, wing.dark, 0.027, 7);
    for (const [y, w, d, m] of [
      [4.303, 0.31, 0.26, wing.dark],
      [4.414, 0.38, 0.281, wing.wood],
      [4.491, 0.397, 0.291, wing.edge]
    ] as const)
      a.box(x, y, 0.145, w, 0.077, d, m);
    a.ball(x, 4.615, 0.153, 0.154, 0.134, 0.109, wing.wood, 9);
  }
  curvedFrame(a, span + 0.053, h, 0.094, wing.wood, 0.105);
  curvedFrame(a, span - 0.05, h, 0.151, wing.metal, 0.029);
  curvedFrame(a, span + 0.162, h, 0.102, wing.edge, 0.031);
  a.box(0, 0.618, 0.173, 4.25, 0.125, 0.309, wing.wood);
  a.box(0, 0.704, 0.178, 4.3, 0.04, 0.368, wing.edge);
  for (const [i, x] of [-1.45, -0.49, 0.49, 1.45].entries()) {
    a.box(x, 0.342, 0.143, 0.869, 0.437, 0.068, wing.wood);
    a.box(x, 0.346, 0.189, 0.754, 0.333, 0.031, wing.dark);
    a.box(x, 0.346, 0.21, 0.646, 0.251, 0.02, i % 2 ? 'salon-satin' : wing.wood);
  }
  const cy = h + span * 0.65 + 0.19;
  a.ball(0, cy, 0.119, 0.226, 0.143, 0.069, wing.wood, 12);
  for (const s of [-1, 1]) {
    const crown: Point2[] = [
      [s * 0.04, cy + 0.014],
      [s * 0.28, cy + 0.17],
      [s * 0.48, cy + 0.16],
      [s * 0.35, cy + 0.105],
      [s * 0.17, cy + 0.045],
      [s * 0.41, cy - 0.045],
      [s * 0.49, cy - 0.089],
      [s * 0.24, cy - 0.082]
    ];
    solid(a, crown, 0.128, 0.041, wing.metal);
  }
}

function ovalPicture(a: Builder, x: number, y: number, mat: string) {
  const segments = 48,
    rx = 0.685,
    ry = 0.852;
  place(a, [x, y, -4.791], 0, () => {
    const profile = (points: Point2[], material: string) => {
      const rim = new a.T.LatheGeometry(
        points.map(([r, d]) => new a.T.Vector2(r, d)),
        segments
      );
      a.mesh(rim, material, 0, 0, 0, Math.PI / 2, 0, 0, rx, 1, ry);
    };
    a.box(0, 0, 0.015, 0.48, 0.54, 0.058, wing.dark);
    const backing = new a.T.CylinderGeometry(1, 0.94, 0.047, segments);
    a.mesh(backing, wing.wood, 0, 0, 0.05, Math.PI / 2, 0, 0, rx * 0.94, 1, ry * 0.94);
    profile(
      [
        [0.925, 0.03],
        [1, 0.055],
        [1, 0.092],
        [0.967, 0.121],
        [0.947, 0.123]
      ],
      wing.wood
    );
    profile(
      [
        [0.947, 0.123],
        [0.934, 0.142],
        [0.907, 0.147],
        [0.894, 0.128]
      ],
      wing.edge
    );
    profile(
      [
        [0.894, 0.128],
        [0.867, 0.111],
        [0.824, 0.103],
        [0.812, 0.116]
      ],
      wing.dark
    );
    profile(
      [
        [0.812, 0.116],
        [0.798, 0.137],
        [0.78, 0.134],
        [0.767, 0.113],
        [0.767, 0.08]
      ],
      wing.metal
    );
    const canvas = new a.T.CircleGeometry(1, segments);
    const uv = canvas.getAttribute('uv');
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, 0.5 + (uv.getX(i) - 0.5) * 0.84, 113 / 224 + (uv.getY(i) - 0.5) * 0.875);
    a.mesh(canvas, mat, 0, 0, 0.093, 0, 0, 0, rx * 0.78, ry * 0.78, 1);
  });
}

function ceilingRibs(a: Builder) {
  const band = 4.565,
    roseX = 0.68,
    roseZ = 0.76;
  for (const [radius, material] of [
    [0.77, wing.dark],
    [0.69, wing.edge],
    [0.44, wing.wood],
    [0.37, wing.edge]
  ] as const) {
    a.torus(roseX, band - 0.031, roseZ, radius, 0.032, material, Math.PI / 2);
  }
  for (let i = 0; i < 8; i++) {
    const angle = (i * tau) / 8,
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      x = roseX + dx * 0.58,
      z = roseZ + dz * 0.58;
    a.box(x, band - 0.018, z, 0.19, 0.042, 0.051, wing.wood, 0, -angle);
  }
  for (const s of [-1, 1]) {
    a.box(0, band, s * 3.68, 8.23, 0.108, 0.128, wing.wood);
    a.box(s * 4.1, band, 0, 0.126, 0.108, 7.232, wing.wood);
    a.box(0, band - 0.026, s * 3.615, 8.059, 0.03, 0.021, wing.edge);
    a.box(s * 4.04, band - 0.026, 0, 0.021, 0.03, 7.27, wing.edge);
  }
  overhead(a, [0.68, 1.08, 0.76], 4);
}

function drinksStand(a: Builder, cards: boolean) {
  a.lathe(
    0,
    0,
    0,
    [
      [0.198, 0],
      [0.224, 0.017],
      [0.248, 0.062],
      [0.181, 0.124],
      [0.098, 0.197],
      [0.065, 0.248],
      [0.059, 0.666],
      [0.12, 0.751],
      [0.212, 0.8]
    ],
    wing.wood,
    14
  );
  a.cyl(0, 0.819, 0, 0.43, 0.405, 0.07, wing.wood, 20);
  a.cyl(0, 0.856, 0, 0.423, 0.421, 0.018, wing.edge, 20);
  a.cyl(0, 0.876, 0, 0.403, 0.404, 0.022, wing.dark, 20);
  if (cards) {
    a.box(0.159, 0.926, -0.075, 0.167, 0.07, 0.234, 'parchment', 0, -0.14);
    for (let i = 0; i < 4; i++)
      place(a, [-0.208 + i * 0.051, 0.893 + i * 0.004, 0.061], -0.37 + i * 0.145, () => {
        a.box(0, 0, 0, 0.143, 0.009, 0.209, 'parchment');
        a.mesh(new a.T.PlaneGeometry(0.131, 0.197), 'salon-card-back', 0, 0.006, 0, -Math.PI / 2);
      });
    return;
  }
  a.lathe(
    -0.108,
    0.89,
    -0.086,
    [
      [0.095, 0],
      [0.109, 0.028],
      [0.126, 0.074],
      [0.112, 0.2],
      [0.047, 0.248],
      [0.044, 0.293],
      [0.057, 0.313],
      [0.052, 0.335]
    ],
    'salon-decanter',
    12
  );
  a.cyl(-0.108, 1.229, -0.086, 0.037, 0.036, 0.055, wing.metal, 9);
  a.ball(-0.108, 1.277, -0.086, 0.054, 0.064, 0.054, 'salon-stone', 8);
  for (const [x, z] of [
    [0.157, -0.058],
    [0.076, 0.184]
  ]) {
    a.lathe(
      x,
      0.891,
      z,
      [
        [0.069, 0],
        [0.068, 0.014],
        [0.024, 0.031],
        [0.016, 0.094],
        [0.038, 0.117],
        [0.068, 0.142],
        [0.071, 0.175],
        [0.065, 0.203]
      ],
      'salon-decanter',
      12
    );
  }
}

function barrelOrgan(a: Builder) {
  a.box(0, 0.805, 0, 1.7, 1.125, 0.57, wing.wood);
  a.box(0, 0.26, 0, 1.82, 0.141, 0.659, wing.dark);
  a.box(0, 1.385, 0.012, 1.85, 0.102, 0.69, wing.wood);
  a.box(0, 1.449, 0.022, 1.79, 0.03, 0.636, wing.edge);
  for (const s of [-1, 1]) {
    const x = s * 0.402;
    a.box(x, 0.8, 0.308, 0.733, 0.845, 0.065, wing.dark);
    a.box(x, 0.8, 0.349, 0.64, 0.728, 0.027, wing.metal);
    a.box(x, 0.8, 0.374, 0.584, 0.677, 0.027, wing.shadow);
    for (let i = 0; i < 6; i++)
      for (const slope of [-1, 1]) {
        const cx = x + (i - 2.5) * 0.089;
        a.rod(
          [cx - slope * 0.023, 0.493, 0.392],
          [cx + slope * 0.023, 1.108, 0.392],
          0.008,
          slope < 0 ? wing.wood : wing.metal,
          0.008,
          6
        );
      }
    for (const z of [-0.18, 0.19])
      a.lathe(
        s * 0.694,
        0.012,
        z,
        [
          [0.075, 0],
          [0.088, 0.064],
          [0.054, 0.11],
          [0.068, 0.149],
          [0.087, 0.203]
        ],
        wing.wood,
        9
      );
  }
  a.box(0, 1.6, -0.113, 1.61, 0.369, 0.286, wing.wood);
  a.box(0, 1.765, 0.043, 1.67, 0.087, 0.072, wing.edge);
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.136,
      height = 1.24 - 0.056 * Math.abs(i - 5) ** 1.37;
    a.cyl(x, 1.79, 0.094, 0.043, 0.021, 0.32, wing.metal, 10);
    a.cyl(x, 1.82 + height * 0.5, 0.085, 0.06, 0.057, height, 'salon-decanter', 12);
    a.box(x, 1.982, 0.141, 0.065, 0.101, 0.012, wing.shadow);
    a.box(x, 2.029, 0.153, 0.073, 0.018, 0.018, wing.edge, -0.18);
    a.cyl(x, 1.843 + height, 0.085, 0.062, 0.063, 0.028, wing.metal, 12);
    a.mesh(new a.T.CircleGeometry(0.049, 12), wing.shadow, x, 1.858 + height, 0.085, -Math.PI / 2);
  }
  for (const s of [-1, 1]) {
    const x = s * 0.811;
    a.box(x, 2.055, -0.064, 0.118, 1.42, 0.176, wing.wood);
    a.ball(x, 2.809, -0.055, 0.082, 0.153, 0.081, wing.edge, 10);
    ribbon(
      a,
      [
        [x, 2.71, -0.06],
        [s * 0.61, 2.82, -0.06],
        [s * 0.37, 3.0, -0.06],
        [0, 3.12, -0.06]
      ],
      0.046,
      wing.wood,
      8
    );
  }
  a.ball(0, 3.155, -0.058, 0.101, 0.119, 0.055, wing.metal, 10);
  a.rod([0.825, 1.18, 0.044], [0.976, 1.18, 0.044], 0.037, wing.metal, 0.038, 10);
  a.rod([0.978, 1.18, 0.044], [0.977, 1.033, 0.13], 0.027, wing.edge, 0.032, 8);
  a.rod([0.977, 1.033, 0.13], [1.129, 1.033, 0.13], 0.037, wing.dark, 0.042, 9);
}

export function buildParlour(a: Builder) {
  place(a, [-0.43, floor, -4.67], 0, () => exhibitionAlcove(a));
  ovalPicture(a, -3.56, -0.273, 'salon-sleeping-moon');
  ovalPicture(a, 3.15, -0.273, 'salon-hollow-sun');
  const sconce = (x: number) => {
    a.box(x, -2.04, -4.708, 0.223, 0.322, 0.183, wing.wood);
    wallLamp(a, [x, -1.68, -4.2]);
  };
  place(a, [0, 0, 0], Math.PI * 0.5, () => sconce(2.75));
  sconce(2.94);
  const seatFloor = floor - 0.018;
  place(a, [-4.12, seatFloor, -1.76], Math.PI * 0.5, () => upholsteredSeat(a, 1.91));
  place(a, [3.72, floor - 0.012, -3.11], -Math.PI * 0.31, () => barrelOrgan(a));
  place(a, [4.1, seatFloor, 0.67], -Math.PI * 0.53, () => upholsteredSeat(a, 1.32));
  place(a, [-4.07, seatFloor, 1.33], Math.PI * 0.48, () => upholsteredSeat(a, 1.02));
  place(a, [3.9, floor, -0.95], -0.12, () => drinksStand(a, true));
  place(a, [-3.76, floor, 2.78], 0.32, () => drinksStand(a, false));
  place(a, [-2.98, seatFloor, 4.13], Math.PI * 0.96, () => upholsteredSeat(a, 1.69));
  const carpet = new a.T.BoxGeometry(4.54, 0.034, 4.59);
  const normals = carpet.getAttribute('normal'),
    uv = carpet.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) if (normals.getY(i) < 0.5) uv.setXY(i, 0.018, 0.024);
  a.add(carpet, 'salon-carpet', new a.T.Matrix4().makeTranslation(-0.52, floor + 0.013, -1.27), true);
  roofSilk(a);
  ceilingRibs(a);
}
