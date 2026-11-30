import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import { ellipse, patch, stroke, tau, type Brush, type Point2 } from './era-craft';

function sky(c: Brush, w: number, h: number) {
  const wash = c.createLinearGradient(0, 0, 0, h);
  for (const [at, colour] of [
    [0, '#415b82'],
    [0.3, '#8a91a2'],
    [0.51, '#dbb291'],
    [0.61, '#edbd88'],
    [0.63, '#a6a7a3'],
    [0.655, '#8395a2'],
    [1, '#39485d']
  ] as const)
    wash.addColorStop(at, colour);
  c.fillStyle = wash;
  c.fillRect(0, 0, w, h);
  const r = random(11832);
  ellipse(c, 347, 177, 16, 16, '#f7d4a2');
  for (let i = 0; i < 84; i++) {
    const y = r() * 165 + 12,
      x = r() * w,
      len = 8 + r() * 75;
    c.globalAlpha = 0.2 + r() * 0.29;
    c.fillStyle = y < 105 ? '#dcc8c4' : '#f5cba8';
    c.beginPath();
    c.moveTo(x - len, y + 1);
    c.bezierCurveTo(x - len * 0.4, y + 2, x - len * 0.61, y - 4, x - len * 0.32, y - 3);
    c.bezierCurveTo(x - len * 0.22, y - 9, x - len * 0.1, y - 5, x, y - 7);
    c.bezierCurveTo(x + len * 0.27, y - 8, x + len * 0.48, y - 2, x + len, y - 1);
    c.closePath();
    c.fill();
  }
  c.globalAlpha = 1;
}
function sail(c: Brush, x: number, y: number, s: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  patch(
    c,
    [
      [-29, -1],
      [-22, 5],
      [13, 6],
      [28, -1],
      [10, 1]
    ],
    '#403e4a'
  );
  stroke(
    c,
    [
      [-3, 2],
      [-2, -52]
    ],
    '#554546',
    1.6
  );
  patch(
    c,
    [
      [-4, -47],
      [-20, -5],
      [-4, -5]
    ],
    '#e5cbb0'
  );
  patch(
    c,
    [
      [0, -42],
      [19, -6],
      [1, -5]
    ],
    '#b08174'
  );
  stroke(
    c,
    [
      [-2, -49],
      [24, -3]
    ],
    '#69565a',
    1
  );
  stroke(
    c,
    [
      [-2, -49],
      [-25, -1]
    ],
    '#6d5e62',
    0.9
  );
  c.restore();
}
function rocks(c: Brush, x: number, y: number, s: number, near: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const col = near ? ['#343c50', '#565568', '#766d77', '#a49893'] : ['#686d80', '#878693', '#a89d9a', '#b9a7a0'];
  patch(
    c,
    [
      [-180, -13],
      [-132, -25],
      [-109, -48],
      [-81, -54],
      [-65, -67],
      [-48, -60],
      [-32, -64],
      [-23, -54],
      [-19, -52],
      [-4, -48],
      [4, -24],
      [17, -21],
      [23, -8],
      [56, 0],
      [41, 5],
      [-180, 6]
    ],
    col[0]
  );
  for (const [x1, y1, x2, y2] of [
    [-134, -22, -111, -47],
    [-107, -45, -83, -52],
    [-79, -50, -65, -63],
    [-62, -59, -50, -56],
    [-46, -58, -33, -61],
    [-19, -49, -4, -46]
  ]) {
    patch(
      c,
      [
        [x1, y1],
        [x2, y2],
        [x2 + 1, y2 + 8],
        [x1 + 6, y1 + 13]
      ],
      col[2]
    );
    stroke(
      c,
      [
        [x1, y1 + 3],
        [x2, y2 + 1]
      ],
      col[3],
      1.4
    );
  }
  c.restore();
}
function lighthouse(c: Brush, x: number, y: number) {
  c.save();
  c.translate(x, y);
  patch(
    c,
    [
      [-6, 0],
      [-3, -29],
      [3, -29],
      [6, 0]
    ],
    '#ddbe99'
  );
  patch(
    c,
    [
      [1, -28],
      [3, -29],
      [6, 0],
      [3, 0]
    ],
    '#806c72'
  );
  c.fillStyle = '#595461';
  c.fillRect(-4.5, -34, 9, 5);
  c.fillRect(-5, -30, 10, 1.5);
  c.fillStyle = '#ebc495';
  c.fillRect(-2.5, -33, 3, 3);
  patch(
    c,
    [
      [-5, -35],
      [0, -39],
      [5, -35]
    ],
    '#4a4859'
  );
  c.restore();
}
function seascape(c: Brush, w: number, h: number) {
  c.save();
  c.scale(w / 600, h / 340);
  sky(c, 600, 340);
  const r = random(7300);
  patch(
    c,
    [
      [0, 215],
      [83, 201],
      [121, 205],
      [166, 195],
      [213, 207],
      [249, 201],
      [293, 212],
      [330, 209],
      [383, 216],
      [421, 211],
      [474, 208],
      [540, 210],
      [600, 213],
      [600, 218],
      [0, 218]
    ],
    '#95919a'
  );
  rocks(c, 91, 229, 1.2, false);
  lighthouse(c, 12, 154);
  for (let i = 0; i < 260; i++) {
    const y = 216 + r() * 121,
      x = r() * 600,
      len = (0.9 + (y - 213) * 0.12) * (0.15 + r() * 1.9);
    c.globalAlpha = 0.2 + r() * 0.48;
    stroke(
      c,
      [
        [x - len, y],
        [x - len * 0.32, y - 0.85],
        [x + len * 0.26, y + 0.15],
        [x + len, y - 0.3]
      ],
      Math.abs(x - 347) < 20 + (y - 215) * 0.33 && r() > 0.4 ? '#f2c294' : r() > 0.5 ? '#a9b6bb' : '#596c83',
      0.8 + r() * 0.6
    );
  }
  c.globalAlpha = 1;
  sail(c, 331, 225, 0.22);
  rocks(c, 55, 303, 1.36, true);
  patch(
    c,
    [
      [600, 244],
      [569, 243],
      [555, 249],
      [537, 254],
      [504, 262],
      [506, 269],
      [477, 272],
      [471, 280],
      [438, 284],
      [412, 300],
      [379, 303],
      [352, 317],
      [319, 327],
      [306, 340],
      [600, 340]
    ],
    '#5f606f'
  );
  patch(
    c,
    [
      [600, 262],
      [548, 265],
      [533, 274],
      [494, 279],
      [480, 285],
      [460, 289],
      [452, 296],
      [425, 298],
      [411, 309],
      [380, 316],
      [365, 328],
      [329, 337],
      [600, 340]
    ],
    '#494e60'
  );
  const shingle: Point2[] = [
    [600, 240],
    [567, 245],
    [551, 251],
    [535, 253],
    [513, 260],
    [494, 260],
    [475, 268],
    [448, 275],
    [432, 276],
    [408, 284],
    [393, 282],
    [378, 289],
    [359, 294],
    [344, 295],
    [324, 305],
    [298, 310],
    [280, 326],
    [262, 329],
    [246, 340]
  ];
  for (const [dy, color, weight] of [
    [0, '#d6c8b1', 2],
    [4, '#c5bfb1', 1.1],
    [-4, '#9caab0', 1.3]
  ] as const)
    stroke(
      c,
      shingle.map(([x, y]) => [x, y + dy]),
      color,
      weight
    );
  for (let i = 0; i < 6; i++) {
    const x = 230 + i * 16 + Math.sin(i * 3) * 8,
      y = 100 + Math.cos(i * 0.9) * 12;
    stroke(
      c,
      [
        [x - 4, y - 1],
        [x - 1, y],
        [x, y + 1.4],
        [x + 2, y - 0.2],
        [x + 4, y - 0.4]
      ],
      '#69657a',
      0.8
    );
  }
  for (let j = 0; j < 950; j++) {
    const x = r() * 600,
      y = r() * 340;
    c.globalAlpha = 0.08 * r();
    c.fillStyle = r() > 0.5 ? '#f6d8ae' : '#302b44';
    c.fillRect(x, y, 1 + r() * 4, 0.75);
  }
  c.globalAlpha = 1;
  c.restore();
}
function portrait(c: Brush, w: number, h: number) {
  c.save();
  c.scale(w / 164, h / 198);
  const wash = c.createRadialGradient(73, 73, 6, 84, 93, 122);
  wash.addColorStop(0, '#c4aa8c');
  wash.addColorStop(0.72, '#8b7469');
  wash.addColorStop(1, '#4a4043');
  c.fillStyle = wash;
  c.fillRect(0, 0, 164, 198);
  const ink = '#433f43',
    shade = '#9b8074',
    lit = '#d4b89b';
  patch(
    c,
    [
      [18, 198],
      [24, 174],
      [33, 152],
      [59, 143],
      [71, 131],
      [89, 135],
      [105, 145],
      [128, 152],
      [143, 172],
      [151, 198]
    ],
    ink
  );
  patch(
    c,
    [
      [60, 145],
      [70, 126],
      [91, 120],
      [96, 141],
      [82, 155]
    ],
    shade
  );
  patch(
    c,
    [
      [56, 84],
      [62, 68],
      [79, 61],
      [92, 66],
      [100, 76],
      [103, 87],
      [110, 99],
      [105, 102],
      [104, 110],
      [101, 119],
      [94, 127],
      [85, 132],
      [72, 126],
      [65, 115],
      [59, 108]
    ],
    lit
  );
  patch(
    c,
    [
      [58, 88],
      [52, 88],
      [47, 83],
      [45, 76],
      [49, 66],
      [55, 60],
      [54, 55],
      [64, 48],
      [74, 49],
      [78, 45],
      [91, 48],
      [100, 55],
      [105, 62],
      [104, 72],
      [99, 80],
      [94, 71],
      [88, 68],
      [79, 78],
      [67, 83],
      [66, 95],
      [63, 105],
      [58, 103]
    ],
    ink
  );
  ellipse(c, 51, 86, 12, 11, ink);
  ellipse(c, 54, 98, 8, 7, ink);
  stroke(
    c,
    [
      [89, 86],
      [95, 85],
      [98, 86]
    ],
    shade,
    1.6
  );
  ellipse(c, 96, 89, 1.6, 1, ink);
  stroke(
    c,
    [
      [99, 94],
      [101, 99],
      [98, 101]
    ],
    shade,
    1
  );
  stroke(
    c,
    [
      [98, 110],
      [103, 108]
    ],
    ink,
    1
  );
  for (const s of [-1, 1]) {
    const x = s < 0 ? 58 : 107;
    stroke(
      c,
      [
        [x, 149],
        [82, 166],
        [85, 174]
      ],
      lit,
      2.8
    );
    stroke(
      c,
      [
        [x, 153],
        [82, 171]
      ],
      shade,
      1.9
    );
  }
  for (let i = 0; i < 4; i++) ellipse(c, 82 + i * 0.6, 169 + i * 6, 1.8, 1.7, lit);
  for (let y = 0; y < 198; y += 3) {
    c.fillStyle = y % 2 ? 'rgba(31,31,44,.065)' : 'rgba(241,228,210,.08)';
    c.fillRect(0, y, 164, 1);
  }
  c.restore();
}
function groundGlass(c: Brush, w: number, h: number) {
  c.save();
  c.translate(w, h);
  c.rotate(Math.PI);
  c.save();
  c.translate(-w * 0.29, -h * 0.1);
  seascape(c, w * 1.34, h * 0.97);
  c.restore();
  c.fillStyle = '#69636b';
  c.fillRect(0, h * 0.844, w, h * 0.16);
  const cx = w * 0.57,
    base = h * 0.845;
  c.save();
  c.translate(cx, base);
  c.scale(w / 174, h / 160);
  for (const x of [-18, 18])
    stroke(
      c,
      [
        [x * 0.81, -26],
        [x, -0.4]
      ],
      '#554b50',
      3.3
    );
  ellipse(c, 0, -31, 22, 8, '#716077');
  ellipse(c, 0, -53, 18, 24, '#62545b');
  ellipse(c, 0, -53, 15.6, 21, '#84717d');
  stroke(
    c,
    [
      [-17, -35],
      [-21, -15],
      [-20, -4]
    ],
    '#604e53',
    2.0
  );
  stroke(
    c,
    [
      [16, -35],
      [21, -15],
      [20, -4]
    ],
    '#604e53',
    2.0
  );
  c.restore();
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = 'rgba(108,135,151,.27)';
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
  const vignette = c.createRadialGradient(w * 0.52, h * 0.48, w * 0.19, w * 0.5, h * 0.5, w * 0.73);
  vignette.addColorStop(0, 'rgba(35,40,59,0)');
  vignette.addColorStop(0.76, 'rgba(38,44,64,.12)');
  vignette.addColorStop(1, 'rgba(31,34,50,.46)');
  c.fillStyle = vignette;
  c.fillRect(0, 0, w, h);
  const grain = random(2043);
  for (let i = 0; i < 1250; i++) {
    c.fillStyle = i % 2 ? 'rgba(225,226,211,.13)' : 'rgba(50,47,69,.10)';
    c.fillRect(grain() * w, grain() * h, 0.65, 0.85);
  }
  c.restore();
}
export function studioPrints(a: Builder) {
  a.canvasMat('atelier-coast', 768, 444, seascape).userData.glow = 0.14;
  a.canvasMat('atelier-screen', 216, 189, groundGlass).userData.glow = 0.32;
  a.canvasMat('atelier-print', 168, 198, portrait).userData.glow = 0.08;
  a.canvasMat('atelier-blue-paper', 480, 480, (c, w, h) => {
    c.fillStyle = '#4b4654';
    c.fillRect(0, 0, w, h);
    const r = random(301);
    for (let y = -8; y <= h + 24; y += 24)
      for (let x = -8; x <= w + 24; x += 24) {
        const alt = (y + 8) % 48 === 0 ? 12 : 0,
          xx = x + alt;
        stroke(
          c,
          [
            [xx - 6, y],
            [xx, y - 6],
            [xx + 6, y],
            [xx, y + 6],
            [xx - 6, y]
          ],
          '#5d5260',
          0.75
        );
        for (let k = 0; k < 4; k++) {
          const t = (k * tau) / 4;
          ellipse(c, xx + 3.5 * Math.cos(t), y + 3.5 * Math.sin(t), 0.95, 0.95, '#756267');
        }
      }
    for (let j = 0; j < 1800; j++) {
      c.fillStyle = r() > 0.6 ? 'rgba(205,170,145,.09)' : 'rgba(29,28,47,.08)';
      c.fillRect(r() * w, r() * h, 0.7, r() * 25 + 2);
    }
  });
}
