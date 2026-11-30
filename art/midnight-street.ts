import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import { place, solid, tau, type Point2 } from './era-craft';

const brick = 'street-brick',
  stone = 'street-dress',
  shadow = 'street-shadow',
  roof = 'street-slate',
  lead = 'street-lead';
const oak = 'street-storefront',
  glass = 'street-sash',
  lit = 'street-lamplit',
  trim = 'street-edge',
  dial = 'street-dial';

function materials(a: Builder) {
  for (const [name, color, glow] of [
    [stone, '#a6958e', 0.45],
    [trim, '#b6b1a8', 0.44],
    [shadow, '#332e3c', 0.38],
    [roof, '#454454', 0.35],
    [lead, '#686a7b', 0.4],
    [oak, '#69514b', 0.42],
    ['street-dial-ink', '#322e39', 0.4],
    ['street-arch-interior', '#5b5157', 0.36],
    ['street-dusk-masonry', '#565462', 0.49],
    ['street-dusk-roof', '#4e5162', 0.51],
    ['street-parcel-red', '#984b48', 0.42],
    ['street-apothecary', '#705661', 0.64],
    ['street-warm-bottle', '#aa7b57', 0.5]
  ] as const)
    a.material(name, { color, roughness: 0.78 }).userData.glow = glow;
  a.canvasMat(
    brick,
    192,
    160,
    (c, w, h) => {
      const next = random(4891),
        colors = ['#855d61', '#765560', '#815c60', '#845f67', '#73565f', '#916867'];
      c.fillStyle = '#534b58';
      c.fillRect(0, 0, w, h);
      for (let row = 0; row < 20; row++)
        for (let col = -1; col < 11; col++) {
          const x = col * 20 + (row % 2) * 10,
            y = row * 8;
          c.fillStyle = colors[Math.floor(next() * colors.length)];
          c.fillRect(x + 0.8, y + 1, 19, 6.9);
          c.fillStyle = 'rgba(200,176,165,.30)';
          c.fillRect(x + 1.3, y + 1.1, 17.8, 0.7);
          for (let j = 0; j < 4; j++) {
            c.fillStyle = j % 2 ? 'rgba(71,59,72,.22)' : 'rgba(189,146,141,.25)';
            c.fillRect(x + 1 + next() * 17, y + 2 + next() * 4, 2 + next() * 3, 0.7);
          }
        }
    },
    { roughness: 0.9 }
  ).userData.glow = 0.46;
  for (const [name, upper, lower, glow] of [
    [glass, '#777c90', '#353444', 0.41],
    [lit, '#e7b679', '#9d6650', 0.94]
  ] as const) {
    a.canvasMat(
      name,
      80,
      112,
      (c, w, h) => {
        const g = c.createLinearGradient(0, 0, w * 0.42, h);
        g.addColorStop(0, upper);
        g.addColorStop(1, lower);
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        const next = random(name === lit ? 791 : 724);
        for (let i = 0; i < 14; i++) {
          const x = (i * w) / 14;
          c.fillStyle = name === lit ? 'rgba(91,58,51,.15)' : 'rgba(42,45,64,.18)';
          c.fillRect(x, 0, 1 + next() * 2, h);
        }
        if (name === lit) {
          c.fillStyle = 'rgba(94,57,62,.48)';
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(w * 0.31, 0);
          c.bezierCurveTo(w * 0.29, h * 0.29, w * 0.13, h * 0.5, w * 0.1, h * 0.55);
          c.lineTo(w * 0.19, h);
          c.lineTo(0, h);
          c.fill();
        } else {
          c.fillStyle = 'rgba(171,169,184,.15)';
          c.beginPath();
          c.moveTo(w * 0.08, 0);
          c.lineTo(w * 0.49, 0);
          c.lineTo(w * 0.05, h);
          c.lineTo(0, h);
          c.fill();
        }
      },
      { roughness: 0.36 }
    ).userData.glow = glow;
  }
  a.canvasMat(
    dial,
    150,
    150,
    (c, w, h) => {
      const center = w * 0.5,
        r = w * 0.486,
        g = c.createRadialGradient(center * 0.84, center * 0.8, 3, center, center, r);
      g.addColorStop(0, '#ffe5a6');
      g.addColorStop(0.7, '#e5bb80');
      g.addColorStop(1, '#a7836d');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.translate(center, center);
      c.strokeStyle = '#715d52';
      for (const radius of [0.96, 0.76]) {
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(0, 0, r * radius, 0, tau);
        c.stroke();
      }
      for (let i = 0; i < 60; i++) {
        const angle = (i * tau) / 60;
        c.save();
        c.rotate(angle);
        const major = i % 5 === 0;
        c.fillStyle = major ? '#514550' : '#8d755d';
        c.fillRect(major ? -2.7 : -0.7, -r * 0.9, major ? 5.4 : 1.4, major ? r * 0.16 : r * 0.045);
        c.restore();
      }
    },
    { roughness: 0.68 }
  ).userData.glow = 1.15;
}

function windowBay(a: Builder, x: number, y: number, w: number, h: number, litRoom: boolean, z = 0) {
  a.box(x, y, z + 0.037, w + 0.22, h + 0.19, 0.085, shadow);
  a.box(x, y, z + 0.088, w, h, 0.033, litRoom ? lit : glass);
  a.box(x, y, z + 0.119, 0.04, h + 0.04, 0.04, lead);
  a.box(x, y + 0.075 * h, z + 0.142, w + 0.04, 0.045, 0.037, lead);
  for (const side of [-1, 1]) a.box(x + side * (w + 0.07) * 0.5, y, z + 0.105, 0.068, h + 0.16, 0.13, stone);
  a.box(x, y - h * 0.5 - 0.075, z + 0.15, w + 0.28, 0.105, 0.24, stone);
  a.box(x, y + h * 0.5 + 0.088, z + 0.105, w + 0.23, 0.12, 0.15, stone);
}

function chimney(a: Builder, x: number, h: number, z: number) {
  a.box(x, h + 0.33, z, 0.49, 0.8, 0.42, brick);
  a.box(x, h + 0.74, z, 0.59, 0.11, 0.49, stone);
  for (const side of [-1, 1])
    a.lathe(
      x + side * 0.135,
      h + 0.79,
      z,
      [
        [0.095, 0],
        [0.078, 0.07],
        [0.084, 0.35],
        [0.097, 0.38],
        [0.096, 0.42]
      ],
      'court-lampstone',
      7
    );
}

function roofBlock(a: Builder, w: number, d: number, h: number) {
  const vertices = [
    -w * 0.53,
    0,
    -d / 2,
    w * 0.53,
    0,
    -d / 2,
    w * 0.53,
    0,
    d / 2,
    -w * 0.53,
    0,
    d / 2,
    -w * 0.37,
    0.87,
    -0.12 * d,
    w * 0.37,
    0.87,
    -0.12 * d
  ];
  const g = new a.T.BufferGeometry();
  g.setAttribute('position', new a.T.Float32BufferAttribute(vertices, 3));
  g.setIndex([3, 2, 5, 3, 5, 4, 2, 1, 5, 1, 0, 4, 1, 4, 5, 0, 3, 4, 0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  a.mesh(g, roof, 0, h, -d * 0.5 + 0.055);
}

function shop(a: Builder, w: number, h: number, d: number, evening: boolean) {
  a.box(0, h * 0.5, -d * 0.5, w, h, d, brick);
  a.box(0, 0.15, 0.034, w + 0.045, 0.3, 0.16, stone);
  a.box(0, h - 0.13, 0.06, w + 0.13, 0.16, 0.23, stone);
  a.box(0, h + 0.005, 0.025, w + 0.22, 0.085, 0.32, lead);
  roofBlock(a, w, d, h + 0.052);
  const upperBays = w > 4.2 ? 3 : 2;
  for (let i = 0; i < upperBays; i++)
    windowBay(a, ((i + 0.5) / upperBays - 0.5) * w, h - 1.04, 0.65, 0.91, evening && i === upperBays - 1);
  const shopWidth = w - 0.46,
    left = -shopWidth * 0.5,
    right = shopWidth * 0.5,
    entry = left + 0.5,
    showWidth = shopWidth - 1.24,
    center = right - showWidth * 0.5;
  a.box(0, 0.28, 0.1, shopWidth + 0.08, 0.4, 0.25, oak);
  a.box(0, 1.93, 0.11, shopWidth + 0.08, 0.26, 0.27, oak);
  a.box(entry, 1.08, 0.228, 0.76, 1.71, 0.085, shadow);
  a.box(entry, 1.29, 0.28, 0.54, 1.06, 0.042, glass);
  a.box(entry + 0.238, 0.68, 0.3, 0.045, 0.21, 0.048, 'court-bronze');
  a.box(center, 1.14, 0.033, showWidth, 1.3, 0.043, evening ? lit : glass);
  a.box(center, 0.51, 0.2, showWidth + 0.09, 0.105, 0.36, oak);
  a.box(center, 1.775, 0.2, showWidth + 0.07, 0.105, 0.36, shadow);
  for (const s of [-1, 1]) a.box(center + s * (showWidth - 0.05) * 0.5, 1.14, 0.19, 0.1, 1.27, 0.32, shadow);
  a.box(center, 0.81, 0.17, showWidth - 0.14, 0.055, 0.24, oak);
  if (evening) {
    for (let i = 0; i < 4; i++) {
      const cx = center + (i % 2 === 0 ? -0.16 : 0.15) * showWidth + (i < 2 ? -0.12 : 0.095),
        scale = i % 3 === 0 ? 0.75 : 1;
      const profile = [
        [0.11, 0],
        [0.13, 0.035],
        [0.16, 0.13],
        [0.13, 0.25],
        [0.062, 0.28],
        [0.052, 0.39],
        [0.064, 0.405],
        [0.063, 0.44]
      ].map(([r, y]) => [r * scale, y * scale]);
      a.lathe(cx, 0.838, 0.185, profile, i % 2 ? 'street-apothecary' : 'street-warm-bottle', 7);
    }
  } else {
    for (let i = 0; i < 4; i++) {
      const cx = center - 0.23 * showWidth + 0.045 * i;
      a.box(
        cx,
        0.868 + i * 0.076,
        0.174,
        0.45 - i * 0.047,
        0.073,
        0.248,
        i % 2 ? oak : 'street-warm-bottle',
        0,
        i % 2 ? 0.11 : -0.03
      );
    }
    const cx = center + 0.22 * showWidth;
    a.box(cx, 1.017, 0.182, 0.32, 0.35, 0.14, oak);
    a.cyl(cx, 1.2, 0.16, 0.165, 0.165, 0.16, oak, 12, Math.PI / 2);
    a.mesh(new a.T.CircleGeometry(0.098, 12), stone, cx, 1.142, 0.258);
    a.box(cx, 1.172, 0.271, 0.015, 0.069, 0.013, shadow);
  }
  a.box(center, 0.442, 0.25, showWidth + 0.1, 0.09, 0.18, oak);
  for (let i = 0; i <= 3; i++) a.box(center + (i / 3 - 0.5) * showWidth, 1.14, 0.37, 0.06, 1.28, 0.085, oak);
  a.box(center, 1.52, 0.387, showWidth, 0.052, 0.061, oak);
  a.box(center, 1.67, 0.38, showWidth, 0.021, 0.052, stone);
  for (const pos of [left, left + 1.04, right]) {
    a.box(pos, 1.12, 0.24, 0.12, 1.87, 0.23, oak);
    a.box(pos, 1.88, 0.275, 0.18, 0.13, 0.26, stone);
  }
  a.box(0, 2.05, 0.315, shopWidth + 0.32, 0.13, 0.44, stone);
  a.box(0, 2.2, 0.17, shopWidth + 0.26, 0.19, 0.29, oak);
  a.box(0, 2.318, 0.22, shopWidth + 0.38, 0.055, 0.39, lead);
  for (const side of [-1, 1]) {
    a.box(side * (w * 0.48), h * 0.52, 0.1, 0.078, h - 0.26, 0.14, 'court-iron');
    a.box(side * (w * 0.48), 2.21, 0.18, 0.132, 0.12, 0.22, 'court-bronze');
  }
  chimney(a, (evening ? -0.25 : 0.31) * w, h + 0.38, -d * 0.56);
}

function semicircle(r: number, spring: number, steps: number) {
  return Array.from({ length: steps + 1 }, (_, i): Point2 => {
    const t = (Math.PI * i) / steps;
    return [r * Math.cos(t), spring + r * Math.sin(t)];
  });
}

function arch(
  a: Builder,
  z: number,
  depth: number,
  w: number,
  h: number,
  r: number,
  spring: number,
  trimmed: boolean
) {
  const points: Point2[] = [
    [-w / 2, 0],
    [-r, 0],
    ...semicircle(r, spring, 14).reverse(),
    [r, 0],
    [w / 2, 0],
    [w / 2, h],
    [-w / 2, h]
  ];
  solid(a, points, z - depth, depth, trimmed ? brick : 'street-arch-interior');
  if (!trimmed) return;
  for (const s of [-1, 1]) {
    for (let k = 0; k < 5; k++)
      a.box(
        s * (r + 0.14),
        (spring * (k + 0.5)) / 5,
        z + 0.052,
        0.282,
        spring / 5 - 0.017,
        0.14,
        k % 2 ? stone : trim
      );
    a.box(s * (r + 0.12), spring - 0.035, z + 0.106, 0.41, 0.13, 0.23, stone);
  }
  const divisions = 11;
  for (let i = 0; i < divisions; i++) {
    const t0 = (i * Math.PI) / divisions + 0.003,
      t1 = ((i + 1) * Math.PI) / divisions - 0.003;
    const outer = r + (i === 5 ? 0.42 : 0.26);
    const p = (t: number, n: number): Point2 => [Math.cos(t) * n, spring + Math.sin(t) * n];
    solid(
      a,
      [p(t0, r), p(t1, r), p(t1, outer), p(t0, outer)],
      z + 0.012,
      i === 5 ? 0.19 : 0.145,
      i % 3 ? stone : trim
    );
  }
  a.box(0, h - 0.13, z + 0.075, w + 0.14, 0.2, 0.235, stone);
}

function clockTower(a: Builder) {
  const width = 3.96,
    archRadius = 1.04,
    spring = 1.67,
    top = 3.51;
  arch(a, 0, 0.62, width, top, archRadius, spring, true);
  arch(a, -2.02, 0.41, width, top, archRadius, spring, false);
  for (const side of [-1, 1]) {
    a.box(side * 1.63, top / 2, -1.32, 0.66, top, 1.38, 'street-arch-interior');
    a.box(side * 1.02, 0.105, -1.29, 0.17, 0.21, 2.51, stone);
  }
  a.box(0, 3.16, -1.31, 2.98, 0.69, 1.42, 'street-arch-interior');
  for (const y of [3.49, 3.72]) a.box(0, y, -0.85, 3.25, 0.145, 2.74, trim);
  const clockY = 4.88;
  a.box(0, 4.65, -0.92, 2.79, 1.98, 2.44, brick);
  for (const side of [-1, 1]) {
    a.box(side * 1.32, 4.69, 0.331, 0.18, 1.96, 0.23, stone);
    a.box(side * 1.35, 5.68, 0.3, 0.35, 0.15, 0.37, trim);
  }
  a.cyl(0, clockY, 0.368, 0.866, 0.866, 0.19, shadow, 24, Math.PI / 2);
  a.cyl(0, clockY, 0.481, 0.771, 0.771, 0.13, stone, 28, Math.PI / 2);
  a.mesh(new a.T.CircleGeometry(0.68, 40), dial, 0, clockY, 0.552);
  a.torus(0, clockY, 0.564, 0.693, 0.033, 'court-bronze');
  solid(
    a,
    [
      [-0.052, -0.12],
      [-0.053, 0.17],
      [0, 0.53],
      [0.048, 0.19],
      [0.05, -0.12]
    ].map(([u, v]): Point2 => [u, clockY + v]),
    0.576,
    0.024,
    'street-dial-ink'
  );
  solid(
    a,
    [
      [-0.045, -0.09],
      [-0.066, 0.17],
      [0, 0.351],
      [0.06, 0.13],
      [0.055, -0.09]
    ].map(([u, v]): Point2 => [u, clockY + v]),
    0.608,
    0.026,
    'street-dial-ink'
  );
  a.cyl(0, clockY, 0.65, 0.073, 0.073, 0.053, 'court-bronze', 12, Math.PI / 2);
  a.box(0, 5.77, -0.88, 3.12, 0.17, 2.79, stone);
  a.box(0, 5.9, -0.88, 3.24, 0.1, 2.94, lead);
  solid(
    a,
    [
      [-1.26, 5.93],
      [0, 6.56],
      [1.26, 5.93]
    ],
    0.2,
    0.25,
    stone
  );
  solid(
    a,
    [
      [-0.91, 5.992],
      [0, 6.4],
      [0.91, 5.992]
    ],
    0.465,
    0.045,
    roof
  );
  const profile = [
    [1.89, 0],
    [1.91, 0.083],
    [1.45, 0.35],
    [1.09, 0.77],
    [0.75, 1.32],
    [0.54, 1.54],
    [0.38, 1.66]
  ];
  place(a, [0, 5.94, -0.91], Math.PI / 4, () => {
    a.lathe(0, 0, 0, profile, roof, 4);
  });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      for (let i = 1; i < profile.length; i++) {
        const [r0, h0] = profile[i - 1],
          [r1, h1] = profile[i];
        a.rod(
          [sx * r0 * 0.708, h0 + 5.95, -0.91 + sz * r0 * 0.708],
          [sx * r1 * 0.708, h1 + 5.95, -0.91 + sz * r1 * 0.708],
          0.021,
          lead,
          undefined,
          5
        );
      }
    }
  a.lathe(
    0,
    7.59,
    -0.91,
    [
      [0.3, 0],
      [0.34, 0.05],
      [0.19, 0.1],
      [0.155, 0.23],
      [0.08, 0.32],
      [0.04, 0.55],
      [0.012, 0.81]
    ],
    'court-bronze',
    8
  );
}

function gasPost(a: Builder, x: number, z: number, level: number, s: number) {
  place(a, [x, level, z], 0, () => {
    const scaled = (p: number[][]) => p.map(([r, y]) => [r * s, y * s]);
    a.lathe(
      0,
      0,
      0,
      scaled([
        [0.23, 0],
        [0.23, 0.12],
        [0.19, 0.17],
        [0.16, 0.44],
        [0.13, 0.6],
        [0.085, 0.64],
        [0.064, 2.24],
        [0.12, 2.31],
        [0.11, 2.43],
        [0.15, 2.49]
      ]),
      'court-iron',
      8
    );
    const bottom = 2.49 * s,
      height = 0.44 * s;
    a.cyl(0, bottom + height * 0.5, 0, 0.243 * s, 0.151 * s, height, 'court-gaslight', 4, 0, Math.PI / 4);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        a.rod(
          [sx * 0.108 * s, bottom, sz * 0.108 * s],
          [sx * 0.172 * s, bottom + height, sz * 0.172 * s],
          0.013 * s,
          'court-iron',
          undefined,
          5
        );
    a.lathe(
      0,
      bottom + height,
      0,
      scaled([
        [0.27, 0],
        [0.273, 0.035],
        [0.165, 0.12],
        [0.07, 0.18],
        [0.033, 0.25],
        [0.012, 0.3]
      ]),
      'court-iron',
      4
    );
  });
}

function nearCorner(a: Builder, axis: number, side: number, level: number) {
  const near = -10.22,
    far = -14.03;
  const x = (near + far) / 2,
    z = axis + side * 3.66,
    dx = (far - near) * side,
    dz = 0.94;
  const angle = Math.atan2(-dz, dx);
  place(a, [x, level, z], angle, () =>
    shop(a, Math.hypot(dx, dz), 4.04 + (side === 1 ? 0.39 : 0), 0.57, side === 1)
  );
}

function cityWindow(a: Builder, x: number, y: number, z: number, w: number, h: number, litRoom: boolean) {
  a.box(x, y, z, w + 0.125, h + 0.13, 0.095, shadow);
  a.box(x, y, z + 0.058, w, h, 0.042, litRoom ? lit : glass);
  a.box(x, y + 0.03, z + 0.09, w, 0.045, 0.032, 'street-dusk-roof');
  a.box(x, y - h * 0.56, z + 0.094, w + 0.16, 0.087, 0.18, 'street-dusk-masonry');
}

function distantLane(a: Builder, axis: number, level: number) {
  place(a, [-26.85, level, axis - 0.16], Math.PI / 2, () => {
    a.box(0, 2.15, -0.33, 2.75, 4.3, 0.66, 'street-arch-interior');
    a.box(0, 4.33, -0.32, 2.83, 0.14, 0.81, lead);
    roofBlock(a, 2.75, 0.75, 4.4);
    windowBay(a, 0.09, 1.58, 0.52, 0.94, true);
  });
  const terraces = [
    [-8.06, -26.08, 2.85, 5.81],
    [-5.1, -26.95, 3.48, 6.42],
    [-2.15, -27.05, 2.4, 4.87],
    [2.18, -26.62, 2.6, 5.48],
    [5.06, -26.26, 3.07, 6.09],
    [8.08, -25.99, 2.86, 5.06]
  ];
  for (const [offset, x, w, h] of terraces) {
    place(a, [x, level, axis + offset], Math.PI / 2, () => {
      a.box(0, h / 2, -0.22, w, h, 0.44, 'street-dusk-masonry');
      roofBlock(a, w, 0.56, h);
      a.box(0, h - 0.105, -0.14, w + 0.11, 0.11, 0.58, 'street-dusk-roof');
      for (const side of [-1, 1]) {
        cityWindow(a, side * w * 0.25, h - 0.8, 0.005, 0.46, 0.79, false);
        if (side === -1 || w > 3.2) chimney(a, side * w * 0.31, h + 0.54, -0.22);
      }
    });
  }
}

function archwayReturn(a: Builder, w: number, h: number, side: number) {
  const radius = 1.18,
    spring = 1.7;
  arch(a, 0, 0.24, w, h, radius, spring, true);
  a.box(0, spring * 0.72, -0.57, 2.75, spring * 1.5, 0.075, 'street-arch-interior');
  a.box(0, 2.24, -0.57, 2.45, 1.46, 0.075, 'street-arch-interior');
  for (const s of [-1, 1]) a.box(s * 1.31, h * 0.5, -0.4, 0.32, h, 0.33, 'street-arch-interior');
  cityWindow(a, side * 0.46, 1.44, -0.51, 0.28, 0.56, false);
  a.box(0, 0.045, -0.42, 2.74, 0.15, 0.32, 'street-dusk-masonry');
  for (const s of [-1, 0, 1]) cityWindow(a, s * w * 0.3, h - 0.83, 0.067, 0.53, 0.9, side === 1 && s === -1);
  a.box(0, h + 0.07, -0.035, w + 0.045, 0.11, 0.42, lead);
  solid(
    a,
    [
      [-w * 0.31, h + 0.13],
      [-0.23, h + 0.97],
      [w * 0.29, h + 0.13]
    ],
    -0.17,
    0.3,
    'street-dusk-masonry'
  );
  roofBlock(a, w, 0.33, h + 0.13);
  chimney(a, w * 0.34, h + 0.42, -0.21);
}

function streetReturns(a: Builder, axis: number, level: number) {
  for (const side of [-1, 1]) {
    const outer = [
      [-7.96, 3.31],
      [-8.85, 3.34],
      [-13.58, 5.06],
      [-19.91, 7.36],
      [-27.7, 10.18]
    ];
    for (let i = 1; i < outer.length; i++) {
      const [xn, zn] = outer[i - 1],
        [xf, zf] = outer[i],
        dx = (xf - xn) * side,
        dz = zf - zn,
        h = i === 1 ? 1.21 : i === 2 ? 2.17 : 3.36;
      place(a, [(xn + xf) / 2, level - 0.15, axis + side * ((zf + zn) * 0.5 - 0.12)], Math.atan2(-dz, dx), () => {
        a.box(0, h * 0.5, 0, Math.hypot(dx, dz) + 0.025, h, 0.11, 'street-dusk-masonry');
      });
    }
    const segments = [
      [-8.74, -13.58, 3.74],
      [-13.58, -19.91, 4.7 + (side === 1 ? 0.28 : 0)],
      [-19.91, -23.78, 4.84],
      [-23.78, -27.66, 5.32]
    ];
    for (let i = 0; i < segments.length; i++) {
      const [near, far, h] = segments[i];
      const edge = (x: number) => 3.34 + Math.max(0, -8.85 - x) * 0.364;
      const depthOffset = i === 1 ? 0.73 : 0.42;
      const zn = side * (edge(near) - depthOffset),
        zf = side * (edge(far) - depthOffset);
      const dx = (far - near) * side,
        dz = (zf - zn) * side,
        w = Math.hypot(dx, dz),
        yaw = Math.atan2(-dz, dx);
      place(a, [(near + far) / 2, level - 0.09, axis + (zn + zf) / 2], yaw, () => {
        if (i === 1) {
          archwayReturn(a, w + 0.04, h, side);
          return;
        }
        a.box(0, h * 0.5, -0.11, w + 0.055, h, 0.22, 'street-dusk-masonry');
        a.box(0, h - 0.12, -0.055, w + 0.08, 0.13, 0.37, 'street-dusk-roof');
        a.box(0, 0.185, 0.018, w, 0.37, 0.18, 'street-arch-interior');
        roofBlock(a, w, 0.31, h + 0.01);
        for (let j = -1; j <= 1; j++) {
          const u = j * w * 0.31;
          cityWindow(
            a,
            u,
            h - 0.89,
            0.014,
            0.4 + 0.12 * (j % 2 === 0 ? 1 : 0),
            0.81,
            side === -1 && i === 3 && j === 0
          );
          if (i > 1) cityWindow(a, u, h - 2.41, 0.012, 0.43, 0.81, false);
        }
        chimney(a, w * (i % 2 ? 0.23 : -0.28), h + 0.44, -0.15);
      });
    }
  }
}

function pillarBox(a: Builder, x: number, z: number, level: number) {
  a.lathe(
    x,
    level,
    z,
    [
      [0.2, 0],
      [0.24, 0.03],
      [0.244, 0.13],
      [0.18, 0.18],
      [0.175, 0.3]
    ],
    'court-iron',
    12
  );
  a.lathe(
    x,
    level + 0.28,
    z,
    [
      [0.175, 0],
      [0.191, 0.065],
      [0.18, 0.11],
      [0.18, 0.76],
      [0.2, 0.8],
      [0.201, 0.83],
      [0.18, 0.87],
      [0.208, 0.91],
      [0.23, 0.93],
      [0.23, 0.97],
      [0.18, 0.996],
      [0.08, 1.05],
      [0.018, 1.075]
    ],
    'street-parcel-red',
    12
  );
  a.box(x + 0.174, level + 1.01, z, 0.026, 0.072, 0.215, shadow);
  a.box(x + 0.176, level + 1.071, z, 0.058, 0.028, 0.238, 'court-iron');
  a.box(x + 0.176, level + 0.81, z, 0.031, 0.141, 0.116, 'court-bronze');
}

export function streetLighting(a: Builder, first: number, axis: number, level: number) {
  const lights = [
    [-7.96, level + 2.55, axis - 1.61, 1.15],
    [-7.96, level + 2.55, axis + 1.61, 1.15],
    [-19.67, level + 2.94, axis + 3.42, 1.85],
    [-20.06, level + 2.72, axis - 4.42, 1.8]
  ];
  const vertex = new a.T.Vector3(),
    normal = new a.T.Vector3(),
    moon = new a.T.Vector3(0.42, 0.77, -0.47).normalize();
  const normalMatrix = new a.T.Matrix3();
  for (const p of a.parts.slice(first)) {
    if (p.mat.userData.windowGlass || (p.mat.userData.glow || 0) >= 0.85 || p.mat.name === 'court-gaslight')
      continue;
    if (p.mat.name === 'court-flagstones' || p.mat.name === 'street-wet-setts' || p.mat.name === 'street-pavement')
      continue;
    const geometry = p.g.clone(),
      positions = geometry.getAttribute('position'),
      normals = geometry.getAttribute('normal'),
      existing = geometry.getAttribute('color');
    const colors = new Float32Array(positions.count * 3);
    normalMatrix.getNormalMatrix(p.m);
    for (let i = 0; i < positions.count; i++) {
      vertex.fromBufferAttribute(positions, i).applyMatrix4(p.m);
      normal.fromBufferAttribute(normals, i).applyNormalMatrix(normalMatrix);
      const moonlight = Math.max(0, normal.dot(moon)),
        up = Math.max(0, normal.y);
      const ground = Math.max(0, Math.min(1, (vertex.y - level) / 1.6));
      const shade = 0.36 + 0.23 * moonlight + 0.09 * up + 0.065 * ground;
      let flame = 0;
      for (const [x, y, z, power] of lights) {
        const dx = x - vertex.x,
          dy = y - vertex.y,
          dz = z - vertex.z,
          d2 = dx * dx + dy * dy + dz * dz;
        const facing = Math.max(0, (normal.x * dx + normal.y * dy + normal.z * dz) / Math.sqrt(d2 + 0.02));
        flame += (power * (0.13 + 0.87 * facing)) / (0.61 + 0.42 * d2);
      }
      colors[i * 3] = (existing ? existing.getX(i) : 1) * (shade * 0.88 + flame * 0.96);
      colors[i * 3 + 1] = (existing ? existing.getY(i) : 1) * (shade * 0.95 + flame * 0.52);
      colors[i * 3 + 2] = (existing ? existing.getZ(i) : 1) * (shade * 1.25 + flame * 0.23);
    }
    geometry.setAttribute('color', new a.T.BufferAttribute(colors, 3));
    p.g = geometry;
  }
}

export function midnightStreet(a: Builder, axis: number, level: number) {
  materials(a);
  distantLane(a, axis, level);
  streetReturns(a, axis, level);
  place(a, [-22.16, level, axis - 0.55], Math.PI / 2, () => clockTower(a));
  place(a, [-22.73, level, axis + 3.47], Math.PI / 2, () => shop(a, 4.12, 4.94, 1.23, false));
  place(a, [-23.45, level, axis - 4.79], Math.PI / 2 - 0.06, () => shop(a, 4.66, 4.61, 1.51, true));
  for (const side of [-1, 1]) nearCorner(a, axis, side, level);
  pillarBox(a, -19.99, axis - 2.74, level + 0.07);
  gasPost(a, -19.67, axis + 3.42, level + 0.08, 1.03);
  gasPost(a, -20.06, axis - 4.42, level + 0.08, 0.93);
}
