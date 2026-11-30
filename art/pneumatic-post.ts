import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import { emboss, type Emblem } from './insignia';
import {
  ellipse,
  finish,
  panel,
  place,
  ribbon,
  roomPaint,
  stroke,
  tau,
  type Brush,
  type Point3
} from './era-craft';
import {
  mainPipes,
  postConduit,
  postDelivery,
  postGaugeOffset,
  postReceiver,
  postSender,
  type PostPoint
} from './post-route';

function porcelainDial(c: Brush, w: number, h: number) {
  const d = w / 2,
    grad = c.createRadialGradient(d * 0.81, d * 0.73, d * 0.2, d, d, d);
  grad.addColorStop(0, '#ecdbc1');
  grad.addColorStop(0.65, '#d3bd9a');
  grad.addColorStop(1, '#a28661');
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);
  for (const [rad, line, ink] of [
    [0.953, 2.7, '#6e574c'],
    [0.923, 1, '#6d594e'],
    [0.67, 0.8, '#9c846a']
  ] as const) {
    c.strokeStyle = ink;
    c.lineWidth = line;
    c.beginPath();
    c.arc(d, d, d * rad, 0, tau);
    c.stroke();
  }
  for (let i = 0; i <= 55; i++) {
    const t = -2.32 + (i / 55) * 4.64,
      s = Math.sin(t),
      co = Math.cos(t),
      r = i % 5 === 0 ? 0.73 : 0.8;
    stroke(
      c,
      [
        [d + s * d * r, d - co * d * r],
        [d + s * d * 0.875, d - co * d * 0.875]
      ],
      i > 45 ? '#8b3e38' : '#443b3c',
      i % 5 === 0 ? 2.1 : 1
    );
    if (i % 10 === 0) ellipse(c, d + s * d * 0.69, d - co * d * 0.69, 1.9, 1.9, i > 45 ? '#823f38' : '#514247');
  }
  c.beginPath();
  c.arc(d, d, d * 0.887, -2.32 + (46 / 55) * 4.64 - Math.PI / 2, 2.32 - Math.PI / 2);
  c.strokeStyle = '#a15243';
  c.lineWidth = 3.8;
  c.stroke();
  emboss(c, 'bellows', d, d * 1.44, d * 0.17, '#6e534d', 1.45);
  ellipse(c, d, d, 5, 5, '#a47a54');
  ellipse(c, d, d, 2, 2, '#554144');
}
function plate(c: Brush, w: number, h: number, mark: Emblem) {
  c.fillStyle = '#343343';
  c.fillRect(0, 0, w, h);
  c.strokeStyle = '#ba976c';
  c.lineWidth = 2;
  c.strokeRect(4, 4, w - 8, h - 8);
  c.strokeStyle = '#7d665b';
  c.lineWidth = 1;
  c.strokeRect(8, 8, w - 16, h - 16);
  const centre = w * 0.5,
    middle = h * 0.5;
  for (const side of [-1, 1]) {
    stroke(
      c,
      [
        [centre + side * h * 0.48, middle],
        [centre + side * w * 0.29, middle],
        [centre + side * w * 0.32, middle - h * 0.029],
        [centre + side * w * 0.39, middle - h * 0.029]
      ],
      '#ad8b65',
      2.5
    );
    stroke(
      c,
      [
        [centre + side * w * 0.3, middle + h * 0.058],
        [centre + side * w * 0.367, middle + h * 0.058]
      ],
      '#8c7160',
      1.3
    );
  }
  emboss(c, mark, centre, middle, h * 0.325, '#e5c18a', 1.65);
  for (const x of [12, w - 12]) for (const y of [12, h - 12]) ellipse(c, x, y, 1.7, 1.7, '#c8a87e');
}
export function postSurfaces(a: Builder) {
  for (const [name, col, spec] of [
    ['post-copper', '#ae7148', 0.72],
    ['post-bright', '#cca16b', 0.76],
    ['post-worn', '#815442', 0.52],
    ['post-drain', '#59404a', 0.46],
    ['post-sight', '#b0bfd0', 0.51],
    ['post-reflect', '#75819a', 0.53],
    ['post-rail', '#867769', 0.6],
    ['post-painted', '#393948', 0.27],
    ['post-iron', '#34333e', 0.31],
    ['post-leather', '#a65243', 0.3],
    ['post-label', '#e2ca9b', 0.14],
    ['post-porcelain', '#c6b59e', 0.26],
    ['post-plaster', '#9d8d81', 0.18],
    ['post-claret', '#71424e', 0.3],
    ['post-paper', '#d5bd94', 0.18]
  ] as const)
    finish(a, name, col, spec, 0.5).userData.spec = spec;
  a.canvasMat('post-gauge', 208, 208, porcelainDial).userData.glow = 0.2;
  const stations: [string, Emblem][] = [
    ['post-sign', 'capsule'],
    ['post-dock-send', 'sender'],
    ['post-dock-hold', 'relay'],
    ['post-dock-out', 'receiver']
  ];
  for (const [key, mark] of stations)
    a.canvasMat(key, 336, 92, (c, w, h) => plate(c, w, h, mark)).userData.glow = 0.13;
  a.canvasMat('post-tile', 512, 512, (c, w, h) => {
    const noise = random(921);
    c.fillStyle = '#81767d';
    c.fillRect(0, 0, w, h);
    for (let row = -1; row < 13; row++)
      for (let j = -1; j < 9; j++) {
        const x = j * 80 + (row % 2 ? 40 : 0),
          y = row * 42;
        const colour = ['#71666f', '#786a72', '#786d77', '#716974', '#776b71'][Math.floor(noise() * 5)];
        c.fillStyle = colour;
        c.fillRect(x + 1.4, y + 1.4, 77.4, 39.4);
        c.fillStyle = '#938389';
        c.fillRect(x + 2.6, y + 2, 75, 1.3);
        c.fillStyle = '#655e67';
        c.fillRect(x + 2.6, y + 39, 75, 1.5);
        for (let s = 0; s < 16; s++) {
          c.fillStyle = noise() > 0.5 ? 'rgba(205,176,160,.09)' : 'rgba(50,48,63,.07)';
          c.fillRect(x + noise() * 80, y + noise() * 42, 1 + noise() * 5, 0.8);
        }
      }
  });
  roomPaint(a, 'silk', 'post-tile');
  roomPaint(a, 'plaster', 'post-plaster');
}
function gauge(a: Builder, x: number, y: number, z: number, r: number) {
  a.cyl(x, y, z, r * 1.12, r * 1.12, 0.11, 'post-iron', 28, Math.PI / 2);
  a.cyl(x, y, z + 0.066, r * 1.049, r * 1.07, 0.073, 'post-copper', 28, Math.PI / 2);
  const g = new a.T.CircleGeometry(r, 40);
  a.mesh(g, 'post-gauge', x, y, z + 0.104);
  a.torus(x, y, z + 0.109, r * 1.006, r * 0.036, 'post-bright');
}
function wheel(a: Builder, x: number, y: number, z: number, r: number) {
  a.cyl(x, y, z, r * 0.28, r * 0.29, 0.18, 'post-copper', 12, Math.PI / 2);
  a.torus(x, y, z + 0.092, r, r * 0.105, 'post-drain');
  for (let j = 0; j < 5; j++) {
    const t = (j * tau) / 5,
      s = Math.sin(t),
      c = Math.cos(t);
    a.rod(
      [x + s * r * 0.14, y + c * r * 0.14, z + 0.091],
      [x + s * r * 0.94, y + c * r * 0.94, z + 0.091],
      0.027,
      'post-copper',
      0.046,
      7
    );
  }
  a.cyl(x, y, z + 0.18, r * 0.15, r * 0.16, 0.042, 'post-bright', 8, Math.PI / 2);
}
function placard(a: Builder, x: number, y: number, z: number, w: number, material: string) {
  a.box(x, y, z, w, 0.3 * w, 0.075, 'post-bright');
  panel(a, x, y, z + 0.041, w * 0.972, w * 0.271, material);
}
function airBottle(a: Builder, x: number, baseY: number, z: number, h: number, r: number) {
  a.lathe(
    x,
    baseY,
    z,
    [
      [r * 0.66, 0],
      [r * 0.85, 0.055 * h],
      [r * 0.96, 0.1 * h],
      [r, 0.15 * h],
      [r, 0.79 * h],
      [r * 0.92, 0.85 * h],
      [r * 0.69, 0.89 * h],
      [r * 0.42, 0.925 * h],
      [r * 0.24, 0.94 * h],
      [r * 0.24, 0.975 * h],
      [r * 0.28, 0.98 * h],
      [r * 0.28, h]
    ],
    'post-copper',
    16
  );
  for (const u of [0.14, 0.22, 0.73, 0.81])
    a.lathe(
      x,
      baseY + h * u,
      z,
      [
        [r, 0],
        [r * 1.045, 0.018],
        [r * 1.04, 0.057],
        [r, 0.071]
      ],
      'post-drain',
      16
    );
}
function regulator(a: Builder) {
  a.box(0, 0.19, 0, 3.75, 0.3, 0.99, 'ebony');
  a.box(0, 0.36, 0, 3.56, 0.12, 0.87, 'post-bright');
  a.box(0, 0.93, 0, 3.46, 1.11, 0.82, 'post-painted');
  a.box(0, 1.52, 0, 3.7, 0.11, 0.93, 'post-copper');
  for (const s of [-1, 1]) {
    const x = s * 1.19;
    for (let k = 0; k < 5; k++) a.box(x, 0.66 + 0.125 * k, 0.429, 0.54, 0.045, 0.035, 'post-drain');
    a.box(s * 1.65, 0.95, 0.428, 0.068, 1.02, 0.06, 'post-copper');
    airBottle(a, s * 1.29, 1.57, -0.02, 1.74, 0.27);
    const cx = s * 1.28;
    ribbon(
      a,
      [
        [cx, 3.31, -0.02],
        [cx, 3.53, -0.02],
        [s * 0.94, 3.53, -0.02],
        [s * 0.83, 3.44, -0.02],
        [s * 0.6, 3.44, -0.02]
      ],
      0.056,
      'post-worn',
      9
    );
  }
  a.box(0, 2.19, -0.175, 1.83, 1.42, 0.47, 'post-iron');
  a.box(0, 2.22, -0.02, 1.64, 1.26, 0.33, 'post-painted');
  a.cyl(postGaugeOffset, 2.96, -0.146, 0.96, 0.96, 0.44, 'post-painted', 40, Math.PI / 2);
  a.cyl(postGaugeOffset, 2.96, 0.078, 0.875, 0.88, 0.081, 'post-drain', 36, Math.PI / 2);
  gauge(a, postGaugeOffset, 2.96, 0.15, 0.698);
  for (const s of [-1, 1]) {
    const x = s * 0.72;
    for (const y of [2.48, 3.43])
      a.cyl(x + postGaugeOffset, y, 0.119, 0.043, 0.045, 0.029, 'post-bright', 8, Math.PI / 2);
    a.rod([x * 1.03, 2.07, 0.145], [x * 1.03, 1.59, 0.145], 0.085, 'post-copper', 0.085, 10);
  }
  placard(a, 0, 1.867, 0.207, 1.57, 'post-sign');
  wheel(a, postGaugeOffset, 1.012, 0.474, 0.32);
  for (const x of [-0.68, 0.68]) a.cyl(x, 0.97, 0.456, 0.066, 0.066, 0.06, 'post-bright', 9, Math.PI / 2);
}
function station(a: Builder, p: PostPoint, yaw: number, role: 'send' | 'hold' | 'out') {
  const center = p[1],
    baseY = -4.79,
    y = center - baseY;
  place(a, [p[0], baseY, p[2]], yaw, () => {
    const colour = role === 'send' ? 'post-claret' : role === 'hold' ? 'post-painted' : 'post-worn';
    const radius = role === 'out' ? 0.32 : 0.38;
    a.box(0, 0.124, 0, radius * 2.57, 0.24, radius * 2.21, 'ebony');
    const through = role !== 'out',
      top = through ? y - 1.65 : y - 0.58;
    a.lathe(
      0,
      0.23,
      0,
      [
        [radius * 0.97, 0],
        [radius * 1.1, 0.08],
        [radius * 1.02, 0.147],
        [radius * 0.76, 0.2],
        [radius * 0.66, 0.24],
        [radius * 0.65, top - 0.38],
        [radius * 0.88, top - 0.32],
        [radius * 0.87, top - 0.23]
      ],
      colour,
      12
    );
    for (const h of [0.43, top - 0.105])
      a.lathe(
        0,
        h,
        0,
        [
          [radius * 0.82, 0],
          [radius * 0.94, 0.034],
          [radius * 0.91, 0.075],
          [radius * 0.73, 0.092]
        ],
        'post-bright',
        12
      );
    a.box(0, 1.22, radius * 0.59, radius * 1.97, 0.63, 0.103, 'post-iron');
    placard(a, 0, 1.35, radius * 0.75, radius * 1.82, 'post-dock-' + role);
    if (through) wheel(a, 0, 0.95, radius * 0.8, 0.129);
    else a.box(0, 1.0, radius * 0.83, 0.3, 0.038, 0.026, 'post-bright');
    if (through) {
      const dx = role === 'send' ? -Math.sin(yaw) : Math.cos(yaw),
        dz = role === 'send' ? Math.cos(yaw) : Math.sin(yaw);
      for (const side of [-1, 1]) {
        const xx = side * dx,
          zz = side * dz;
        a.rod([xx * 0.23, top - 0.06, zz * 0.23], [xx * 0.317, top + 0.13, zz * 0.317], 0.055, colour, 0.042, 9);
        a.rod(
          [xx * 0.317, top + 0.13, zz * 0.317],
          [xx * 0.317, y - 0.42, zz * 0.317],
          0.042,
          colour,
          undefined,
          9
        );
        a.rod(
          [xx * 0.317, y - 0.42, zz * 0.317],
          [xx * 0.205, y - 0.31, zz * 0.205],
          0.044,
          'post-copper',
          undefined,
          9
        );
      }
      a.torus(0, y - 0.31, 0, 0.201, 0.027, 'post-worn', Math.PI / 2);
    } else {
      a.lathe(
        0,
        y - 0.64,
        0,
        [
          [0.17, 0],
          [0.26, 0.036],
          [0.274, 0.108],
          [0.19, 0.15],
          [0.18, 0.21],
          [0.19, 0.263],
          [0.235, 0.28],
          [0.23, 0.305],
          [0.166, 0.331]
        ],
        'post-copper',
        16
      );
      a.cyl(0, y - 0.299, 0, 0.178, 0.178, 0.039, 'post-iron', 16);
    }
    const ribs = role === 'out' ? 3 : 4;
    for (let j = 0; j < ribs; j++) {
      const t = 0.58 + (j * tau) / ribs,
        xx = Math.cos(t) * 0.208,
        zz = Math.sin(t) * 0.208;
      a.rod([xx, y - 0.28, zz], [xx, y + 0.35, zz], 0.018, 'post-rail', 0.021, 8);
    }
    for (const t of [role === 'out' ? -0.99 : -0.64, 1.89]) {
      const xx = 0.193 * Math.sin(t),
        zz = 0.193 * Math.cos(t);
      a.rod([xx, y - 0.247, zz], [xx, y + 0.278, zz], 0.006, 'post-sight', undefined, 5);
    }
    for (const h of [y - 0.269, y + 0.305, y + 0.366]) a.torus(0, h, 0, 0.195, 0.022, 'post-bright', Math.PI / 2);
    if (role === 'hold') {
      a.box(0.213, y - 0.07, 0.033, 0.073, 0.292, 0.09, 'post-drain');
      a.rod([0.249, y - 0.17, 0], [0.2, y - 0.22, 0], 0.021, 'post-bright');
      a.ball(-0.175, y + 0.31, 0, 0.044, 0.067, 0.045, 'lampglass', 8);
    }
    if (role === 'out') {
      a.box(0, y - 0.272, 0.202, 0.43, 0.076, 0.52, 'post-drain', 0.11);
      a.box(0, y - 0.238, 0.4, 0.45, 0.048, 0.16, 'post-bright');
      a.box(0, y - 0.21, 0.378, 0.36, 0.023, 0.24, 'post-claret');
    }
  });
}
function supports(a: Builder) {
  const axle = new a.T.Vector3(0, 0, 1);
  for (const pipe of mainPipes) {
    if (pipe.id === 'inlet' || pipe.id === 'delivery') continue;
    for (const segment of pipe.curve.curves) {
      if (!(segment instanceof a.T.LineCurve3) || segment.getLength() < 1.32) continue;
      const at = segment.getPoint(0.5),
        tangent = segment.getTangent(0.5);
      const side = Math.abs(at.x) > Math.abs(at.z),
        sign = Math.sign(side ? at.x : at.z);
      const normal = new a.T.Vector3(side ? sign : 0, 0, side ? 0 : sign);
      if (side && sign > 0 && at.y < 0.75 && at.y > -3.45 && [-1.62, 1.38].some((z) => Math.abs(z - at.z) < 1.02))
        continue;
      if ([postSender, postReceiver, postDelivery].some((p) => at.distanceToSquared(new a.T.Vector3(...p)) < 0.84))
        continue;
      if (Math.abs(tangent.dot(normal)) > 0.35) continue;
      const anchor = at.clone();
      if (side) anchor.x = sign * 4.68;
      else anchor.z = sign * 4.68;
      a.box(anchor.x, anchor.y, anchor.z, side ? 0.09 : 0.26, 0.32, side ? 0.26 : 0.09, 'post-painted');
      const near = at.clone().addScaledVector(normal, 0.208),
        foot = anchor.clone().addScaledVector(normal, -0.052);
      a.rod(foot.toArray(), near.toArray(), 0.034, 'post-worn', undefined, 8);
      foot.y -= 0.12;
      a.rod(foot.toArray(), near.toArray(), 0.023, 'post-rail', undefined, 7);
      a.add(
        new a.T.TorusGeometry(0.2, 0.018, 5, 18),
        'post-worn',
        new a.T.Matrix4().compose(
          at,
          new a.T.Quaternion().setFromUnitVectors(axle, tangent),
          new a.T.Vector3(1, 1, 1)
        )
      );
    }
  }
}
function sortingCabinet(a: Builder) {
  const width = 2.02;
  a.box(0, 0.131, 0, width + 0.13, 0.22, 0.75, 'ebony');
  a.box(0, 0.71, 0, width, 1.0, 0.68, 'woodgrain');
  for (let col = 0; col < 3; col++)
    for (let row = 0; row < 2; row++) {
      const x = (col - 1) * 0.645,
        y = 0.46 + row * 0.45;
      a.box(x, y, 0.356, 0.602, 0.385, 0.05, 'post-drain');
      a.box(x, y, 0.386, 0.538, 0.32, 0.032, 'woodgrain');
      a.box(x, y + 0.053, 0.411, 0.144, 0.053, 0.019, 'post-bright');
      a.ball(x, y - 0.05, 0.42, 0.036, 0.025, 0.021, 'brass', 8);
    }
  a.box(0, 1.26, 0.039, width + 0.12, 0.12, 0.84, 'oak');
  a.box(0, 1.89, -0.25, width, 1.2, 0.076, 'post-iron');
  for (let c = 0; c <= 5; c++) a.box(-width / 2 + (c * width) / 5, 1.89, -0.08, 0.042, 1.23, 0.39, 'woodgrain');
  for (let j = 0; j <= 3; j++) a.box(0, 1.298 + j * 0.395, -0.078, width + 0.046, 0.045, 0.39, 'woodgrain');
  for (let i = 0; i < 11; i++) {
    const n = (i * 7) % 15,
      x = -0.82 + (n % 5) * 0.406,
      y = 1.336 + Math.floor(n / 5) * 0.395,
      z = -0.08;
    a.box(x, y + 0.026, z, 0.286, 0.057, 0.238, 'post-paper', 0, 0.09 * Math.sin(i), 0.02);
    if (i % 3 !== 0) a.box(x + 0.012, y + 0.075, z - 0.012, 0.244, 0.038, 0.216, 'post-label', 0, -0.1);
  }
  a.box(-0.51, 1.365, 0.28, 0.41, 0.044, 0.26, 'post-paper', 0, 0.14);
}
function utilityManifold(a: Builder) {
  const paths: PostPoint[][] = [
    [
      [-0.6, -1.34, -4.14],
      [-0.6, -0.94, -4.14],
      [-0.94, -0.94, -4.31],
      [-0.94, 2.48, -4.31],
      [-3.9, 2.48, -4.31],
      [-3.9, 3.54, -4.31],
      [4.19, 3.54, -4.31],
      [4.19, 3.54, 3.95],
      [4.19, -2.18, 3.95],
      [4.19, -2.18, 3.35],
      [3.535, -2.18, 3.35]
    ],
    [
      [0.6, -1.34, -4.14],
      [0.6, -0.96, -4.14],
      [0.94, -0.96, -4.18],
      [0.94, 2.63, -4.18],
      [-3.67, 2.63, -4.18],
      [-3.67, 3.83, -4.18],
      [4.3, 3.83, -4.18],
      [4.3, 3.83, 4.14],
      [4.3, -3.58, 4.14],
      [4.3, -3.58, -3.35],
      [3.59, -3.58, -3.35]
    ]
  ];
  for (const [i, points] of paths.entries()) {
    const path = postConduit(points, 0.22),
      r = i ? 0.045 : 0.059,
      material = i ? 'post-drain' : 'post-worn';
    for (const piece of path.curves) {
      if (piece instanceof a.T.LineCurve3) {
        const p = piece.v1,
          q = piece.v2;
        a.rod(p.toArray(), q.toArray(), r, material, r, 9);
        const n = Math.floor(piece.getLength() / 1.68);
        for (let j = 1; j <= n; j++) {
          const at = piece.getPoint(j / (n + 1)),
            axis = piece.getTangent(0.5);
          const along = Math.abs(axis.x) > 0.9 ? 'x' : Math.abs(axis.y) > 0.9 ? 'y' : 'z';
          if (a.grid.onCut(at[along], r + 0.031)) {
            const shift = a.grid.onCut(at[along] + axis[along] * 0.17, r + 0.031) ? -0.17 : 0.17;
            at.addScaledVector(axis, shift);
          }
          const half = axis.multiplyScalar(0.027);
          a.rod(at.clone().sub(half).toArray(), at.add(half).toArray(), r + 0.022, 'post-bright', r + 0.022, 9);
        }
      } else a.add(new a.T.TubeGeometry(piece, 6, r, 9, false), material, new a.T.Matrix4(), true);
    }
  }
  a.rod([3.536, -2.18, 3.35], [3.62, -2.18, 3.35], 0.086, 'post-copper', 0.068, 12);
  a.rod([3.585, -3.58, -3.35], [3.66, -3.58, -3.35], 0.07, 'post-worn', 0.052, 10);
  for (const x of [-2.85, 0.73, 3.72]) {
    a.box(x, 4.62, -4.25, 0.15, 0.07, 0.3, 'post-painted');
    a.rod([x, 4.6, -4.25], [x, 3.48, -4.25], 0.028, 'post-drain');
    a.box(x, 3.48, -4.25, 0.063, 0.04, 0.3, 'post-copper');
  }
}
function lamp(a: Builder, p: Point3, from: Point3) {
  const [x, y, z] = p;
  ribbon(a, [from, [x, y + 0.3, z], [x, y + 0.12, z]], 0.04, 'post-copper');
  a.lathe(
    x,
    y + 0.07,
    z,
    [
      [0.178, 0],
      [0.17, 0.027],
      [0.097, 0.062],
      [0.076, 0.099],
      [0.054, 0.124]
    ],
    'post-painted',
    14
  );
  a.ball(x, y - 0.036, z, 0.122, 0.145, 0.122, 'lampglass', 12);
  a.torus(x, y - 0.153, z, 0.087, 0.012, 'post-bright', Math.PI / 2);
}
function counterLamp(a: Builder, p: Point3, wall: number) {
  const [x, y, z] = p;
  a.cyl(x, y + 0.19, wall, 0.13, 0.143, 0.075, 'post-painted', 16, Math.PI / 2);
  a.cyl(x, y + 0.19, wall + 0.044, 0.093, 0.112, 0.039, 'post-copper', 16, Math.PI / 2);
  ribbon(
    a,
    [
      [x, y + 0.19, wall + 0.048],
      [x, y + 0.19, z - 0.067],
      [x, y + 0.125, z],
      [x, y + 0.083, z]
    ],
    0.027,
    'post-bright',
    10
  );
  ribbon(
    a,
    [
      [x, y + 0.046, wall + 0.045],
      [x, y + 0.046, wall + 0.235],
      [x, y + 0.19, wall + 0.38]
    ],
    0.018,
    'post-worn',
    8
  );
  a.ball(x, y + 0.19, z - 0.067, 0.046, 0.044, 0.046, 'post-bright', 10);
  a.lathe(
    x,
    y + 0.013,
    z,
    [
      [0.195, 0],
      [0.2, 0.014],
      [0.19, 0.025],
      [0.153, 0.051],
      [0.09, 0.078],
      [0.063, 0.091],
      [0.05, 0.123]
    ],
    'post-painted',
    20
  );
  a.torus(x, y + 0.019, z, 0.195, 0.009, 'post-bright', Math.PI / 2);
  a.ball(x, y + 0.004, z, 0.129, 0.054, 0.129, 'lampglass', 14);
}
export function buildPost(a: Builder) {
  station(a, postSender, -Math.PI * 0.64, 'send');
  station(a, postReceiver, -0.62, 'hold');
  station(a, postDelivery, Math.PI * 0.47, 'out');
  supports(a);
  place(a, [0, -4.78, -4.12], 0, () => regulator(a));
  place(a, [-2.13, -4.78, 4.34], Math.PI, () => sortingCabinet(a));
  utilityManifold(a);
  a.lights[0].set(-3.93, -0.69, -2.23);
  place(a, [-4.6, 0, -2.23], Math.PI / 2, () => counterLamp(a, [0, -0.69, 0.67], 0));
  a.lights[1].set(3.65, 0.68, 2.46);
  lamp(a, [3.65, 0.68, 2.46], [4.54, 1.05, 2.46]);
  lamp(a, [0.05, 2.15, -1.2], [0.05, 4.65, -1.2]);
}
