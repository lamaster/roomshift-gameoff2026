import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import { midnightStreet, streetLighting } from './midnight-street';

const near = -3.73,
  width = 6.68,
  level = -3.605,
  gateX = -7.96;
const stone = 'court-portland',
  ledge = 'court-coping',
  iron = 'court-iron',
  bronze = 'court-bronze',
  leaves = 'court-yew';

function pavements(a: Builder, axis: number) {
  const pavement = a.canvasMat(
    'court-flagstones',
    510,
    366,
    (c, w, h) => {
      const next = random(697);
      c.fillStyle = '#272a36';
      c.fillRect(0, 0, w, h);
      const stoneTones = ['#686b78', '#71717d', '#7b777e', '#616674', '#646675', '#74707a'];
      const rows = 12,
        unit = h / rows;
      for (let j = 0; j < rows; j++) {
        let x = j % 2 ? -24 - next() * 13 : -5;
        while (x < w) {
          const sw = 74 + next() * 42,
            y = unit * j,
            sh = unit - 1.65;
          c.fillStyle = stoneTones[Math.floor(next() * stoneTones.length)];
          c.fillRect(x + 0.9, y + 0.9, sw - 1.6, sh);
          c.strokeStyle = 'rgba(195,189,183,.28)';
          c.lineWidth = 0.8;
          c.beginPath();
          c.moveTo(x + 1.5, y + sh);
          c.lineTo(x + 1.5, y + 1.5);
          c.lineTo(x + sw - 1.5, y + 1.5);
          c.stroke();
          for (let k = 0; k < 47; k++) {
            c.fillStyle = k % 3 ? 'rgba(34,34,47,.18)' : 'rgba(189,186,181,.23)';
            c.fillRect(x + 2 + next() * (sw - 5), y + 2 + next() * (sh - 3), next() * 2.3 + 0.4, 0.7);
          }
          x += sw;
        }
      }
      for (const sign of [-1, 1]) {
        const x = 0,
          y = (0.5 + (sign * 1.61) / width) * h;
        const pool = c.createRadialGradient(x, y, 2, x, y, w * 0.29);
        pool.addColorStop(0, 'rgba(246,170,94,.53)');
        pool.addColorStop(0.46, 'rgba(232,154,84,.24)');
        pool.addColorStop(1, 'rgba(219,150,86,0)');
        c.fillStyle = pool;
        c.fillRect(0, 0, w, h);
      }
    },
    { roughness: 0.7 }
  );
  pavement.userData.glow = 0.37;
  a.box((near + gateX) / 2, level - 0.083, axis, near - gateX, 0.14, width, stone);
  a.mesh(new a.T.PlaneGeometry(near - gateX, width), pavement, (near + gateX) / 2, level, axis, -Math.PI / 2);
  for (const side of [-1, 1]) {
    const edge = axis + side * 2.13;
    for (let p = 0; p < 10; p++) {
      const run = (near - gateX) / 10;
      a.box(near - (p + 0.5) * run, level + 0.052, edge, run - 0.011, 0.109, 0.21, p % 3 ? stone : ledge);
    }
    a.box((near + gateX) * 0.5, level + 0.019, axis + side * 2.79, near - gateX, 0.048, 1.11, 'court-earth');
  }
}

function lantern(a: Builder, x: number, z: number) {
  a.box(x, level + 0.11, z, 0.58, 0.22, 0.58, stone);
  a.box(x, level + 0.27, z, 0.515, 0.13, 0.515, ledge);
  for (let j = 0; j < 5; j++) {
    const y = level + 0.507 + j * 0.33;
    a.box(x, y, z, 0.441, 0.325, 0.441, j === 4 ? 'court-lampstone' : 'court-ashlar');
    if (j === 0 || j === 4) a.box(x, y - 0.139, z, 0.462, 0.034, 0.462, ledge);
  }
  a.box(x, level + 2.036, z, 0.49, 0.1, 0.49, ledge);
  a.box(x, level + 2.136, z, 0.585, 0.125, 0.585, 'court-lampstone');
  a.lathe(
    x,
    level + 2.185,
    z,
    [
      [0.223, 0],
      [0.227, 0.045],
      [0.156, 0.104],
      [0.112, 0.119],
      [0.072, 0.177]
    ],
    bronze,
    8
  );
  const bottom = level + 2.362,
    top = level + 2.727;
  a.cyl(x, bottom - 0.005, z, 0.145, 0.115, 0.057, iron, 4, 0, Math.PI / 4);
  a.cyl(x, (top + bottom) / 2, z, 0.196, 0.119, top - bottom, 'court-gaslight', 4, 0, Math.PI / 4);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      a.rod(
        [x + sx * 0.091, bottom, z + sz * 0.091],
        [x + sx * 0.148, top, z + sz * 0.148],
        0.015,
        iron,
        0.016,
        6
      );
  a.lathe(
    x,
    top - 0.01,
    z,
    [
      [0.219, 0],
      [0.22, 0.033],
      [0.169, 0.058],
      [0.123, 0.093],
      [0.06, 0.158],
      [0.037, 0.164]
    ],
    iron,
    4
  );
  a.ball(x, top + 0.2, z, 0.036, 0.065, 0.036, bronze, 8);
}

function gate(a: Builder, axis: number, side: number) {
  const z = axis + side * 1.56;
  const point = (t: number, y: number): [number, number, number] => [
    gateX - 0.25 - t * 0.951,
    y,
    z - side * t * 0.309
  ];
  for (const y of [level + 0.29, level + 1.02, level + 1.54])
    a.rod(point(0, y), point(1.38, y), 0.035, iron, 0.035, 6);
  for (let j = 0; j < 8; j++) {
    const t = 0.035 + j * 0.188,
      top = level + 1.69 + 0.3 * Math.cos((t / 1.39) * Math.PI * 0.5);
    a.rod(point(t, level + 0.12), point(t, top), j % 7 ? 0.018 : 0.029, iron, undefined, 6);
    const [x, y, z] = point(t, top);
    a.mesh(new a.T.OctahedronGeometry(1), bronze, x, y + 0.055, z, 0, 0, 0, 0.04, 0.1, 0.04);
  }
  for (const y of [level + 0.41, level + 1.44]) a.rod([gateX, y, z], point(0, y), 0.05, bronze, 0.045, 8);
  for (const y of [level + 0.42, level + 1.12])
    a.rod([gateX, y, axis + side * 1.84], [gateX, y, axis + side * 3.23], 0.035, iron, undefined, 7);
  for (let j = 0; j < 7; j++) {
    const zz = axis + side * (1.86 + j * 0.219);
    a.rod([gateX, level + 0.04, zz], [gateX, level + 1.36, zz], 0.022, iron, undefined, 6);
    a.cyl(gateX, level + 1.408, zz, 0, 0.049, 0.108, bronze, 4);
  }
}

function topiary(a: Builder, x: number, z: number, s: number) {
  a.box(x, level + 0.075, z, 0.62 * s, 0.14, 0.62 * s, stone);
  a.lathe(
    x,
    level + 0.12,
    z,
    [
      [0.26, 0],
      [0.32, 0.08],
      [0.22, 0.15],
      [0.15, 0.28],
      [0.2, 0.34],
      [0.34, 0.47],
      [0.38, 0.62],
      [0.4, 0.66],
      [0.4, 0.71],
      [0.335, 0.73]
    ].map(([r, y]) => [r * s, y * s]),
    ledge,
    10
  );
  a.rod([x, level + 0.76 * s, z], [x, level + 1.28 * s, z], 0.051 * s, iron, 0.035 * s, 7);
  const foliage = a.lathe(
    x,
    level + 1.06 * s,
    z,
    [
      [0.1, 0],
      [0.31, 0.08],
      [0.41, 0.28],
      [0.38, 0.46],
      [0.3, 0.67],
      [0.23, 0.96],
      [0.13, 1.28],
      [0.045, 1.48],
      [0.012, 1.575]
    ].map(([r, y]) => [r * s, y * s]),
    leaves,
    11
  );
  const pos = foliage.getAttribute('position'),
    tints: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i),
      py = pos.getY(i),
      pz = pos.getZ(i);
    const n = Math.sin(px * 19 + py * 9.2 + pz * 8) * 0.5 + 0.5;
    const offset = 0.045 * s * n;
    pos.setXYZ(i, px * (1 + offset), py + offset * 0.65, pz * (1 + offset));
    tints.push(0.65 + 0.32 * n, 0.66 + 0.29 * n, 0.74 + 0.25 * n);
  }
  foliage.setAttribute('color', new a.T.Float32BufferAttribute(tints, 3));
  foliage.computeVertexNormals();
}

const back = -27.83,
  nearCurb = -13.64,
  farCurb = -19.27;
const streetSpan = (x: number) => (x >= -8.85 ? 3.34 : 3.34 + (-8.85 - x) * 0.364);

function streetSurface(
  a: Builder,
  axis: number,
  x0: number,
  x1: number,
  y: number,
  material: string,
  textureNear: number,
  textureFar: number
) {
  const g = new a.T.BufferGeometry(),
    w0 = streetSpan(x0),
    w1 = streetSpan(x1);
  const points = [
    [x0, -w0],
    [x0, w0],
    [x1, w1],
    [x1, -w1]
  ];
  g.setAttribute(
    'position',
    new a.T.Float32BufferAttribute(
      points.flatMap(([x, z]) => [x, y, axis + z]),
      3
    )
  );
  g.setAttribute(
    'uv',
    new a.T.Float32BufferAttribute(
      points.flatMap(([x, z]) => [0.5 + z / 20.52, (textureNear - x) / (textureNear - textureFar)]),
      2
    )
  );
  g.setIndex([0, 2, 1, 0, 3, 2]);
  g.computeVertexNormals();
  a.mesh(g, material);
}

function wetSetts(a: Builder) {
  const textureNear = nearCurb,
    textureFar = farCurb;
  const lamps = [
    [-19.67, 3.42, 1],
    [-20.06, -4.42, 0.85],
    [-22.16, -0.55, 0.34]
  ];
  const reflected = (x: number, z: number) => {
    let light = 0;
    for (const [lx, lz, strength] of lamps) {
      const lead = x - lx,
        spread = 0.31 + Math.max(0, lead) * 0.105;
      const reflectedZ = lz + ((0.24 - lz) * lead) / (-9.36 - lx),
        lateral = (z - reflectedZ) / spread;
      light += Math.exp(-lateral * lateral * 0.77 - Math.abs(lead) * 0.08) * strength;
    }
    return light;
  };
  const mat = a.canvasMat(
    'street-wet-setts',
    624,
    224,
    (c, w, h) => {
      const next = random(23071);
      c.fillStyle = '#2e303e';
      c.fillRect(0, 0, w, h);
      const px = (z: number) => (z / 20.52 + 0.5) * w,
        py = (x: number) => ((x - textureFar) / (textureNear - textureFar)) * h;
      const rows = 21;
      for (let j = 0; j < rows; j++) {
        const ch = h / rows,
          xx = textureFar + ((j + 0.5) * (textureNear - textureFar)) / rows;
        let u = -(j % 2) * 6.1 - next() * 2.1;
        while (u < w) {
          const sw = 8 + next() * 8,
            v = j * ch + next() * 1.1,
            sh = ch - 1.0 - next(),
            z = ((u + sw / 2) / w - 0.5) * 20.52;
          const base = 49 + next() * 27,
            gleam = reflected(xx, z) * (0.3 + next() * 0.66);
          c.fillStyle =
            'rgb(' +
            [base * 0.85 + 108 * gleam, base * 0.92 + 61 * gleam, base * 1.13 + 27 * gleam]
              .map(Math.round)
              .join(',') +
            ')';
          c.beginPath();
          c.roundRect(u + 1, v + 1, sw - 1.5, sh, 1.5);
          c.fill();
          c.strokeStyle = 'rgba(151,159,178,' + (0.13 + next() * 0.27) + ')';
          c.lineWidth = 0.63;
          c.beginPath();
          c.moveTo(u + 1.7, v + 2.9);
          c.lineTo(u + 3, v + 1.5);
          c.lineTo(u + sw - 2, v + 1.5);
          c.stroke();
          if (next() < 0.62) {
            c.fillStyle = 'rgba(224,185,140,' + Math.min(0.93, gleam * 0.94 + next() * 0.11) + ')';
            c.fillRect(u + 1.6 + next() * sw * 0.28, v + 1.15, sw * (0.31 + next() * 0.47), 0.7 + next());
          }
          u += sw;
        }
      }
      for (const x of [-17.12, -15.74]) {
        const y = py(x);
        c.strokeStyle = 'rgba(37,39,52,.23)';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(0, y - 3);
        c.bezierCurveTo(w * 0.38, y + 3, w * 0.68, y + 4, w, y - 1);
        c.stroke();
      }
      for (const [lx, lz, strength] of lamps) {
        for (let i = 0; i < 360; i++) {
          const x = textureNear - next() * (textureNear - textureFar),
            lead = x - lx;
          const offset = (next() + next() + next() - 1.5) * (0.4 + 0.093 * lead);
          const z = lz + ((0.24 - lz) * lead) / (-9.36 - lx) + offset,
            alpha = reflected(x, z) * strength * (0.32 + next() * 0.82);
          c.fillStyle = 'rgba(255,211,147,' + alpha + ')';
          c.fillRect(px(z), py(x), 0.6 + next() * 5.4, 0.65 + next() * 1.04);
        }
      }
    },
    { roughness: 0.34, metalness: 0.18 }
  );
  mat.userData.glow = 0.55;
}

function flagstoneApron(a: Builder, axis: number, near: number, far: number, y: number) {
  type Point = [number, number];
  const tileX = 2.3,
    tileZ = 3.36,
    positions: number[] = [],
    uv: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const lamps = [
    [-7.96, -1.61],
    [-7.96, 1.61],
    [-19.67, 3.42],
    [-20.06, -4.42]
  ];
  const clip = (input: Point[], side: number) => {
    const out: Point[] = [];
    let p = input.at(-1)!,
      d = streetSpan(p[0]) - side * p[1];
    for (const q of input) {
      const next = streetSpan(q[0]) - side * q[1];
      if (d < 0 !== next < 0) {
        const t = d / (d - next);
        out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
      if (next >= 0) out.push(q);
      p = q;
      d = next;
    }
    return out;
  };
  for (let row = Math.floor(far / tileX); row <= Math.floor(near / tileX); row++)
    for (let col = Math.floor(-streetSpan(far) / tileZ); col <= Math.floor(streetSpan(far) / tileZ); col++)
      for (let ix = 0; ix < 3; ix++)
        for (let iz = 0; iz < 3; iz++) {
          const bx = row * tileX,
            bz = col * tileZ,
            xn = Math.min(near, bx + ((ix + 1) * tileX) / 3),
            xf = Math.max(far, bx + (ix * tileX) / 3),
            zl = bz + (iz * tileZ) / 3,
            zh = bz + ((iz + 1) * tileZ) / 3;
          if (xn - xf < 0.0001) continue;
          let polygon: Point[] = [
            [xn, zl],
            [xn, zh],
            [xf, zh],
            [xf, zl]
          ];
          polygon = clip(polygon, 1);
          if (polygon.length < 3) continue;
          polygon = clip(polygon, -1);
          if (polygon.length < 3) continue;
          const start = positions.length / 3;
          for (const [x, z] of polygon) {
            positions.push(x, y, z + axis);
            uv.push((z - bz) / tileZ, (x - bx) / tileX);
            let light = 0;
            for (const [lx, lz] of lamps) {
              const d = (lx - x) ** 2 + (lz - z) ** 2;
              light += 1.1 * Math.exp(-d * 0.3);
            }
            colors.push(0.7 + 0.73 * light, 0.74 + 0.38 * light, 0.92 + 0.09 * light);
          }
          for (let i = 2; i < polygon.length; i++) indices.push(start, start + i, start + i - 1);
        }
  const g = new a.T.BufferGeometry();
  g.setAttribute('position', new a.T.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new a.T.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new a.T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  a.mesh(g, 'street-pavement');
}

function sidewalks(a: Builder, axis: number) {
  a.canvasMat(
    'street-pavement',
    256,
    184,
    (c, w, h) => {
      const next = random(982);
      c.fillStyle = '#414350';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 5; j++)
        for (let i = -1; i < 5; i++) {
          const u = w / 4,
            v = h / 5,
            x = (i + (j % 2) * 0.5) * u,
            y = j * v;
          const shade = 77 + next() * 19;
          c.fillStyle = 'rgb(' + [shade * 0.97, shade, shade * 1.14].map(Math.round).join(',') + ')';
          c.beginPath();
          c.roundRect(x + 0.55, y + 0.65, u - 1.0, v - 1.15, 2.05);
          c.fill();
          c.fillStyle = 'rgba(190,188,195,.27)';
          c.fillRect(x + 2.9, y + 1.25, u - 5.6, 0.67);
          for (let k = 0; k < 158; k++) {
            c.fillStyle = k % 3 ? 'rgba(40,44,61,.17)' : 'rgba(179,178,187,.24)';
            c.fillRect(
              x + 1 + next() * (u - 3),
              y + 1.4 + next() * (v - 3),
              0.55 + next() * 2.6,
              0.4 + next() * 0.9
            );
          }
        }
    },
    { roughness: 0.6 }
  ).userData.glow = 0.53;
  wetSetts(a);
  flagstoneApron(a, axis, gateX, -8.85, level);
  flagstoneApron(a, axis, -8.85, nearCurb, level);
  streetSurface(a, axis, nearCurb, farCurb, level - 0.125, 'street-wet-setts', nearCurb, farCurb);
  flagstoneApron(a, axis, farCurb, back, level + 0.005);
  for (const x of [nearCurb, farCurb]) {
    const span = streetSpan(x) - 0.035,
      bays = Math.ceil((span * 2) / 0.76),
      length = (span * 2) / bays,
      side = x === nearCurb ? -1 : 1;
    for (let j = 0; j < bays; j++) {
      const z = axis - span + (j + 0.5) * length;
      a.box(x - side * 0.075, level - 0.041, z, 0.15, 0.163, length - 0.01, j % 4 ? stone : ledge);
    }
    for (const z of [-2.61, 2.52]) {
      a.box(x + side * 0.17, level - 0.113, axis + z, 0.234, 0.015, 0.54, 'court-iron');
      for (let j = -2; j <= 2; j++)
        a.box(x + side * 0.17, level - 0.101, axis + z + j * 0.092, 0.174, 0.012, 0.028, 'court-coping');
    }
  }
}

export function nightCourtyard(a: Builder, axis: number) {
  const previousKind = a.kind,
    previousCast = a.cast,
    start = a.parts.length;
  a.kind = 'hall';
  a.cast = 0;
  for (const [name, color, glow] of [
    [stone, '#6e7385', 0.31],
    [ledge, '#8c8e9c', 0.36],
    [iron, '#454550', 0.3],
    [bronze, '#9e805d', 0.3],
    [leaves, '#414554', 0.24],
    ['court-earth', '#373644', 0.25]
  ] as const)
    a.material(name, { color, roughness: 0.76, metalness: name === bronze ? 0.42 : 0.06 }).userData.glow = glow;
  a.material('court-lampstone', { color: '#a0826e', roughness: 0.84 }).userData.glow = 0.37;
  a.canvasMat(
    'court-ashlar',
    128,
    128,
    (c, w, h) => {
      const next = random(6891),
        g = c.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, '#626778');
      g.addColorStop(1, '#7a7c8e');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1500; i++) {
        c.fillStyle = i % 3 ? 'rgba(43,47,59,.19)' : 'rgba(196,184,172,.32)';
        c.fillRect(next() * w, next() * h, 0.6 + next() * 2, 0.5 + next() * 1.2);
      }
      c.strokeStyle = '#878492';
      c.lineWidth = 2.1;
      c.strokeRect(1, 1, w - 2, h - 2);
    },
    { roughness: 0.86 }
  ).userData.glow = 0.34;
  a.canvasMat(
    'court-gaslight',
    128,
    64,
    (c, w, h) => {
      for (let i = 0; i < 4; i++) {
        const x = (w * (i + 0.5)) / 4,
          y = h * 0.56,
          g = c.createRadialGradient(x, y, 1, x, y, h * 0.49);
        g.addColorStop(0, '#fff1c4');
        g.addColorStop(0.29, '#ffc57e');
        g.addColorStop(0.76, '#ce8b5d');
        g.addColorStop(1, '#8e655c');
        c.fillStyle = g;
        c.fillRect((w * i) / 4, 0, w / 4, h);
      }
    },
    { emissive: '#ffdfbd', emissiveIntensity: 1.06 }
  );
  const sky = a.material('court-sky', { side: a.T.DoubleSide });
  sky.userData.windowGlass = true;
  sky.userData.roofGlazing = true;
  const high = 7.95;
  a.mesh(
    new a.T.PlaneGeometry(20.77, high - level + 0.18),
    sky,
    back - 0.06,
    (level + high) * 0.5,
    axis,
    0,
    Math.PI / 2
  );
  const sections = [
    [near + 0.015, 3.36],
    [-8.85, 3.39],
    [back, 10.34]
  ];
  for (let i = 1; i < sections.length; i++) {
    const [xn, wn] = sections[i - 1],
      [xf, wf] = sections[i],
      mid = (xn + xf) / 2;
    for (const side of [-1, 1]) {
      const tilt = Math.atan2(side * (wf - wn), xn - xf),
        run = Math.hypot(xn - xf, wf - wn);
      a.mesh(
        new a.T.PlaneGeometry(run + 0.025, high - level + 0.18),
        sky,
        mid,
        (level + high) * 0.5,
        axis + side * (wn + wf) * 0.5,
        0,
        tilt
      );
    }
    a.mesh(new a.T.PlaneGeometry(xn - xf + 0.12, 2 * wf + 0.14), sky, mid, high, axis, Math.PI / 2);
  }
  pavements(a, axis);
  sidewalks(a, axis);
  midnightStreet(a, axis, level);
  for (const side of [-1, 1]) {
    lantern(a, gateX, axis + side * 1.61);
    gate(a, axis, side);
    topiary(a, side === 1 ? -5.8 : -6.24, axis + side * 2.76, side === 1 ? 0.78 : 0.68);
  }
  streetLighting(a, start, axis, level);
  a.kind = previousKind;
  a.cast = previousCast;
}
