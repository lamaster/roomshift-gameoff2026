import type { Builder } from '../../src/geometry';
import { ellipse, finish, panel, patch, stroke, type Brush } from '../era-craft';

const families = [
  { field: '#722c40', shade: '#341e38', light: '#c98477', leaf: '#f3dfa0', mark: 'libraryHeron' },
  { field: '#344962', shade: '#1f263c', light: '#929fc1', leaf: '#f3d6a1', mark: 'libraryHerb' },
  { field: '#865137', shade: '#3d2a37', light: '#d39765', leaf: '#fae0a5', mark: 'libraryShip' },
  { field: '#6f4c7f', shade: '#30203e', light: '#c49aba', leaf: '#f5dfa7', mark: 'libraryMoth' }
];

function outline(c: Brush, d: string, fill: string, ink: string, width: number) {
  const shape = new Path2D(d);
  c.fillStyle = fill;
  c.fill(shape);
  if (width > 0) {
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.stroke(shape);
  }
}

function heron(c: Brush, gold: string, shadow: string) {
  outline(
    c,
    'M12 94 Q38 87 69 70 Q46 63 26 36 Q55 50 84 53 Q61 39 53 17 Q98 47 126 50 Q100 33 95 12 Q130 36 152 49 Q175 54 190 66 Q208 78 220 64 Q225 59 223 49 Q218 36 223 28 Q232 16 245 24 L256 32 L290 35 L258 40 Q247 37 245 37 Q239 37 242 48 Q250 68 239 80 Q225 98 199 94 L155 88 Q127 104 107 102 L125 88 Q97 96 73 95 L102 80 Q85 82 68 88 L29 98 Z',
    gold,
    shadow,
    2
  );
  for (const d of [
    'M47 48 Q96 69 157 74',
    'M64 30 Q107 59 158 69',
    'M105 27 Q134 51 165 62',
    'M84 83 Q124 67 162 75',
    'M209 89 Q235 88 239 70',
    'M230 28 Q236 24 244 29'
  ])
    c.stroke(new Path2D(d));
  c.strokeStyle = gold;
  c.lineWidth = 2.3;
  c.stroke(new Path2D('M186 90 L164 105 L145 109 M194 90 L178 106 L158 112'));
  ellipse(c, 244, 30, 2.2, 2.2, shadow);
  for (let i = 0; i < 3; i++)
    stroke(
      c,
      [
        [8 + i * 20, 115],
        [33 + i * 20, 112],
        [50 + i * 20, 114]
      ],
      gold,
      0.9
    );
}

function herb(c: Brush, gold: string, shadow: string) {
  c.strokeStyle = gold;
  c.lineWidth = 4;
  c.stroke(new Path2D('M8 104 Q56 92 98 76 T180 57 Q222 52 288 22'));
  for (const [x, y, angle, len] of [
    [26, 99, -0.56, 34],
    [46, 94, -1.23, 42],
    [64, 88, 0.52, 34],
    [84, 82, -1.12, 47],
    [104, 74, 0.43, 39],
    [126, 67, -1.02, 46],
    [146, 61, 0.63, 42],
    [173, 57, -1.02, 34],
    [199, 52, 0.47, 45],
    [219, 45, -1.1, 35],
    [239, 38, 0.42, 30],
    [263, 29, -1.07, 22]
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(len / 45, 1);
    outline(c, 'M0 0 Q13 -16 31 -12 Q38 -12 45 -13 Q32 5 15 4 Z', gold, shadow, 1.1);
    stroke(
      c,
      [
        [1, 0],
        [17, -3],
        [38, -11]
      ],
      shadow,
      1.3
    );
    for (let i = 0; i < 3; i++)
      stroke(
        c,
        [
          [12 + i * 7, -2 - i],
          [17 + i * 7, -7 - i]
        ],
        shadow,
        0.9
      );
    c.restore();
  }
  for (const [x, y] of [
    [50, 76],
    [156, 84],
    [208, 44]
  ]) {
    c.strokeStyle = gold;
    c.lineWidth = 1.4;
    c.stroke(new Path2D('M' + x + ' ' + y + 'q-6 -12 -13 -14'));
    ellipse(c, x - 13, y - 14, 4.1, 4.1, gold);
    ellipse(c, x - 12, y - 15, 1.4, 1.4, shadow);
  }
}

function sailingShip(c: Brush, gold: string, shadow: string) {
  c.strokeStyle = gold;
  c.lineWidth = 2.3;
  c.stroke(
    new Path2D(
      'M32 92 L81 90 M87 87 L81 30 M146 87 L141 10 M201 84 L197 23 M210 85 L270 54 M84 30 L47 89 M142 12 L86 85 M198 24 L146 86 M198 25 L252 69'
    )
  );
  for (const d of [
    'M52 78 Q73 61 79 37 L82 77 Q67 73 52 78Z',
    'M86 38 Q102 36 126 35 Q121 48 125 58 Q106 53 88 59 Q92 48 86 38Z',
    'M90 63 Q111 56 130 60 Q126 74 133 81 Q113 76 94 81 Q98 70 90 63Z',
    'M146 21 Q168 19 184 21 Q178 32 185 42 Q170 37 148 43 Q154 32 146 21Z',
    'M149 47 Q169 40 192 45 Q184 57 193 71 Q172 62 153 71 Q156 56 149 47Z',
    'M202 36 Q215 33 225 37 Q219 50 231 61 Q216 56 204 63 Q211 48 202 36Z',
    'M216 77 L243 60 L238 74Z'
  ])
    outline(c, d, gold, shadow, 1.7);
  outline(
    c,
    'M36 86 Q97 92 146 86 L209 82 Q236 77 266 61 L242 83 Q226 90 213 101 Q157 116 70 104 Q63 94 36 86Z',
    gold,
    shadow,
    2
  );
  const flags = [
    [81, 31],
    [141, 12],
    [197, 24]
  ];
  for (const [x, y] of flags)
    patch(
      c,
      [
        [x, y],
        [x + 20, y - 4],
        [x + 14, y + 2],
        [x + 21, y + 4],
        [x, y + 6]
      ],
      gold
    );
  for (let x = 78; x < 218; x += 15) ellipse(c, x, 97 - Math.max(0, x - 142) * 0.08, 2.2, 1.9, shadow);
  for (let i = 0; i < 7; i++) {
    const x = i * 47 - 6,
      y = 111 + (i % 3) * 2;
    stroke(
      c,
      [
        [x, y],
        [x + 12, y - 2],
        [x + 23, y],
        [x + 36, y + 1],
        [x + 46, y - 1]
      ],
      gold,
      1.1
    );
  }
}

function lunaMoth(c: Brush, gold: string, shadow: string) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(150, 0);
    c.scale(side, 1);
    outline(
      c,
      'M4 55 Q30 21 92 14 Q120 10 143 4 Q130 34 105 53 Q84 70 58 73 Q79 77 84 93 Q84 103 90 116 Q57 111 55 95 Q48 84 37 89 Q21 95 6 71 Z',
      gold,
      shadow,
      2
    );
    for (const vein of [
      'M8 56 Q74 38 131 13',
      'M8 58 Q62 52 106 37',
      'M9 63 Q47 66 81 53',
      'M16 70 Q49 71 57 85',
      'M39 75 Q61 86 75 100'
    ])
      c.stroke(new Path2D(vein));
    ellipse(c, 62, 45, 10, 9, shadow);
    ellipse(c, 62, 45, 5.5, 5, gold);
    ellipse(c, 62, 45, 2.8, 2.7, shadow);
    ellipse(c, 43, 77, 5.1, 4.4, shadow);
    ellipse(c, 43, 77, 2.4, 2, gold);
    c.strokeStyle = gold;
    c.lineWidth = 2;
    c.stroke(new Path2D('M4 45 Q11 29 25 25 M11 34 L15 26 M15 30 L21 22'));
    c.restore();
  }
  ellipse(c, 150, 53, 6.5, 10.3, gold);
  ellipse(c, 150, 70, 4.2, 14, gold);
  ellipse(c, 150, 42, 4.4, 4.2, gold);
}

const engravers = [heron, herb, sailingShip, lunaMoth];

export function prepareBindings(a: Builder) {
  families.forEach((family, index) => {
    finish(a, family.mark + 'Leather', family.field, 0.08, 0.55, 0.095);
    const material = a.canvasMat(
      family.mark,
      504,
      210,
      (c, w, h) => {
        c.scale(w / 300, h / 125);
        const bg = c.createLinearGradient(0, 0, 300, 125);
        bg.addColorStop(0, family.field);
        bg.addColorStop(0.53, family.shade);
        bg.addColorStop(1, family.field);
        c.fillStyle = bg;
        c.fillRect(0, 0, 300, 125);
        c.globalAlpha = 0.28;
        for (let j = 0; j < 980; j++) {
          const x = (j * 43.427) % 299,
            y = (j * 17.613) % 125;
          c.fillStyle = j % 5 === 0 ? family.light : family.shade;
          c.fillRect(x, y, (j % 3) + 0.5, 0.68);
        }
        c.globalAlpha = 1;
        c.lineJoin = 'round';
        c.lineCap = 'round';
        c.strokeStyle = family.light;
        c.lineWidth = 1;
        c.strokeRect(2.5, 3.5, 295, 118);
        c.strokeStyle = family.leaf;
        c.lineWidth = 1.1;
        c.stroke(new Path2D('M3 9H297 M3 117H297'));
        c.save();
        c.translate(4, 8);
        c.scale(0.975, 0.86);
        engravers[index](c, family.leaf, family.shade);
        c.restore();
        for (const [x, y, dx, dy] of [
          [6, 6, 1, 1],
          [294, 6, -1, 1],
          [6, 119, 1, -1],
          [294, 119, -1, -1]
        ]) {
          c.save();
          c.translate(x, y);
          c.scale(dx, dy);
          stroke(
            c,
            [
              [0, 0],
              [12, 0],
              [4, 4],
              [0, 11],
              [0, 0]
            ],
            family.leaf,
            1
          );
          c.restore();
        }
      },
      { roughness: 0.48, metalness: 0.21 }
    );
    material.userData.glow = 0.26;
    material.userData.spec = 0.37;
  });
}

export const bookWidth = 0.418,
  bookHeight = 0.479;
export const bookFront = 0.522;
const spineBow = (u: number) => 0.05 * Math.sin(u * Math.PI);

function tooledSpine(a: Builder, family: number, index: number, x: number, y: number) {
  const profile = new a.T.PlaneGeometry(bookWidth - 0.005, bookHeight - 0.015, 8, 1);
  const position = profile.getAttribute('position'),
    uv = profile.getAttribute('uv');
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i);
    position.setZ(i, spineBow(u));
    uv.setX(i, (index + u) / 3);
  }
  profile.computeVertexNormals();
  a.mesh(profile, families[family].mark, x, y, bookFront);
}

function raisedBand(a: Builder, x: number, y: number, leather: string) {
  const p = (u: number): [number, number, number] => [
    x + (u - 0.5) * (bookWidth - 0.008),
    y,
    bookFront + spineBow(u)
  ];
  for (let section = 0; section < 5; section++) {
    const left = p(section / 5),
      right = p((section + 1) / 5);
    a.rod(left, right, 0.012, leather, 0.012, 7);
    left[1] += 0.011;
    right[1] += 0.011;
    left[2] += 0.003;
    right[2] += 0.003;
    a.rod(left, right, 0.0038, 'libraryThread', 0.0038, 5);
  }
}

export function folio(a: Builder, book: number, x: number, y: number) {
  const family = Math.floor(book / 3),
    leather = families[family].mark + 'Leather';
  a.box(x, y, 0.255, bookWidth - 0.039, bookHeight - 0.045, 0.463, 'libraryPageEdges');
  for (const sign of [-1, 1]) {
    a.box(x + sign * (bookWidth / 2 - 0.009), y, 0.273, 0.016, bookHeight, 0.487, leather);
    a.box(x + sign * (bookWidth / 2 - 0.012), y, 0.49, 0.018, bookHeight - 0.005, 0.061, leather);
  }
  a.box(x, y, 0.497, bookWidth - 0.034, bookHeight - 0.01, 0.051, leather);
  for (const sign of [-1, 1]) {
    a.box(x, y + sign * (bookHeight / 2 - 0.009), 0.511, bookWidth - 0.02, 0.016, 0.027, 'libraryThread');
    a.box(x, y + sign * (bookHeight / 2 - 0.047), 0.497, bookWidth - 0.009, 0.022, 0.029, leather);
  }
  tooledSpine(a, family, book % 3, x, y);
  for (const side of [-1, 1]) raisedBand(a, x, y + side * (bookHeight / 2 - 0.053), leather);
  for (let i = 0; i <= book % 3; i++)
    a.box(
      x + (i - (book % 3) / 2) * 0.024,
      y - bookHeight / 2 + 0.027,
      bookFront + 0.05,
      0.012,
      0.012,
      0.007,
      'libraryThread',
      0,
      0,
      Math.PI / 4
    );
}

export function specimen(a: Builder, row: number, x: number, y: number) {
  a.box(x, y, 0.382, 0.533, 0.348, 0.045, 'libraryShadow');
  a.box(x, y, 0.414, 0.505, 0.309, 0.027, 'libraryGold');
  a.box(x, y, 0.433, 0.483, 0.284, 0.021, 'ebony');
  panel(a, x, y, 0.446, 0.455, 0.258, families[row].mark);
  for (const dx of [-0.242, 0.242]) a.cyl(x + dx, y, 0.439, 0.011, 0.011, 0.016, 'libraryGold', 6, Math.PI / 2);
}
