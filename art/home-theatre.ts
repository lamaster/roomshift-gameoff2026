import { cartouche } from './insignia';
import type { Builder } from '../src/geometry';
import { buildAuditorium } from './theatre-auditorium';
import { theatreFloor as floor } from './theatre-walk';
import { random } from '../src/materials';
import {
  ellipse,
  finish,
  panel,
  patch,
  place,
  ribbon,
  roomPaint,
  solid,
  stroke,
  type Brush,
  type Point2
} from './era-craft';

const velvet = 'stageVelvet',
  gold = 'stageGold',
  bronze = 'stageBronze',
  ebon = 'stageDark',
  rail = 'stageBraid';
const deck = floor + 1.05,
  stageAxis = 0.35;

function silk(c: Brush, w: number, h: number) {
  const r = random(6041);
  c.fillStyle = '#593847';
  c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 3) {
    c.fillStyle = x % 2 ? '#704353' : '#61384a';
    c.globalAlpha = 0.5;
    c.fillRect(x, 0, 1, h);
  }
  c.globalAlpha = 1;
  for (let j = 0; j < 8; j++)
    for (let i = -1; i < 10; i++) {
      const x = (i * w) / 8 + ((j % 2) * w) / 16,
        y = ((j + 0.5) * h) / 8;
      c.save();
      c.translate(x, y);
      c.strokeStyle = '#a36d6e';
      c.lineWidth = 1.7;
      c.globalAlpha = 0.7;
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        c.beginPath();
        c.moveTo(0, 22);
        c.bezierCurveTo(2, 10, 19, 9, 13, -3);
        c.bezierCurveTo(11, -9, 4, -8, 5, -3);
        c.stroke();
        c.beginPath();
        c.moveTo(0, 13);
        c.bezierCurveTo(0, 1, 6, -11, 1, -20);
        c.bezierCurveTo(13, -13, 12, -3, 0, 7);
        c.stroke();
        c.restore();
      }
      c.fillStyle = '#b28878';
      c.fillRect(-1, -25, 2, 3);
      c.restore();
    }
  c.fillStyle = 'rgba(22,14,27,.10)';
  for (let i = 0; i < 1300; i++) c.fillRect(r() * w, r() * h, r() * 6 + 1, 1);
}
function london(c: Brush, w: number, h: number) {
  const r = random(328207);
  c.save();
  c.scale(w / 900, h / 610);
  const sky = c.createLinearGradient(0, 0, 0, 505);
  sky.addColorStop(0, '#344769');
  sky.addColorStop(0.35, '#697fa3');
  sky.addColorStop(0.66, '#aa9fa4');
  sky.addColorStop(0.84, '#e6bb98');
  sky.addColorStop(1, '#a997a0');
  c.fillStyle = sky;
  c.fillRect(0, 0, 900, 610);
  for (let band = 0; band < 12; band++) {
    const y = 17 + band * 21 + r() * 13;
    for (let i = 0; i < 8; i++) {
      const x = -120 + r() * 1050,
        len = 75 + r() * 140;
      const cloud = c.createLinearGradient(x, y, x + len, y);
      cloud.addColorStop(0, 'rgba(99,105,134,0)');
      cloud.addColorStop(0.48, band < 6 ? 'rgba(78,86,115,.38)' : 'rgba(216,190,176,.38)');
      cloud.addColorStop(1, 'rgba(119,125,149,0)');
      c.fillStyle = cloud;
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + len * 0.25, y - 8, x + len * 0.32, y + 6, x + len * 0.47, y - 2);
      c.bezierCurveTo(x + len * 0.65, y - 13, x + len * 0.85, y - 2, x + len, y + 2);
      c.bezierCurveTo(x + len * 0.77, y + 4, x + len * 0.19, y + 13, x, y);
      c.fill();
    }
  }
  for (let layer = 0; layer < 2; layer++) {
    const baseline = 346 + layer * 15;
    let x = -15;
    while (x < 915) {
      const ww = 13 + r() * 34,
        high = 18 + r() * (layer ? 62 : 33),
        y = baseline - high;
      const col = layer ? ['#787485', '#6c6e82', '#84808e'] : ['#93909b', '#9291a1', '#a49a9f'];
      patch(
        c,
        [
          [x, baseline],
          [x, y + 3],
          [x + ww * 0.24, y + 3],
          [x + ww * 0.4, y - 4],
          [x + ww * 0.83, y - 4],
          [x + ww * 0.88, y + 2],
          [x + ww, y + 2],
          [x + ww, baseline]
        ],
        col[Math.floor(r() * 3)]
      );
      for (let chimney = 0; chimney < 2; chimney++) {
        const a = x + r() * ww;
        c.fillRect(a, y - 3 - r() * 10, 3, 11);
      }
      if (layer)
        for (let wy = y + 9; wy < baseline - 2; wy += 11)
          for (let wx = x + 5; wx < x + ww - 3; wx += 8) {
            if (r() > 0.5) {
              c.fillStyle = r() > 0.6 ? '#c4a991' : '#95929b';
              c.fillRect(wx, wy, 2.5, 4);
            }
          }
      x += ww;
    }
  }
  c.fillStyle = '#64647c';
  c.fillRect(373, 254, 26, 95);
  c.fillRect(370, 251, 32, 6);
  c.fillRect(372, 239, 28, 12);
  patch(
    c,
    [
      [370, 240],
      [377, 229],
      [386, 199],
      [395, 229],
      [402, 240]
    ],
    '#5a6077'
  );
  for (const dx of [-12, -8, 8, 12]) {
    c.fillStyle = '#777385';
    c.fillRect(385 + dx, 262, 2, 76);
  }
  for (const dx of [-14, 14]) {
    patch(
      c,
      [
        [386 + dx - 2, 241],
        [386 + dx, 219],
        [386 + dx + 2, 241]
      ],
      '#6f7084'
    );
    c.fillRect(385 + dx, 220, 1.4, 28);
  }
  ellipse(c, 386, 244, 5, 5, '#c9af98');
  stroke(
    c,
    [
      [384, 245],
      [386, 244],
      [386, 240]
    ],
    '#737082',
    0.9
  );
  stroke(
    c,
    [
      [386, 202],
      [386, 187]
    ],
    '#686b80',
    2
  );
  patch(
    c,
    [
      [487, 314],
      [487, 298],
      [495, 298],
      [497, 290],
      [503, 290],
      [505, 281],
      [515, 281],
      [517, 290],
      [524, 290],
      [527, 298],
      [533, 298],
      [533, 314]
    ],
    '#727284'
  );
  ellipse(c, 510, 284, 15, 12, '#727284');
  c.fillStyle = '#727284';
  c.fillRect(507, 265, 6, 9);
  stroke(
    c,
    [
      [510, 268],
      [510, 258]
    ],
    '#707085',
    2
  );
  const ground = c.createLinearGradient(0, 355, 0, 610);
  ground.addColorStop(0, '#b7a39f');
  ground.addColorStop(0.33, '#847f90');
  ground.addColorStop(1, '#4c5068');
  c.fillStyle = ground;
  c.fillRect(0, 356, 900, 254);
  const horizon: Point2 = [446, 354];
  for (let i = 0; i < 500; i++) {
    const y = 365 + r() ** 1.3 * 250,
      dist = (y - 354) / 260,
      x = r() * 900,
      len = 2 + r() * (4 + dist * 19);
    c.fillStyle = r() < 0.48 ? 'rgba(209,188,177,.33)' : 'rgba(53,57,78,.32)';
    c.fillRect(x, y, len, 1 + r() * dist * 2);
  }
  c.fillStyle = '#777584';
  c.fillRect(150, 345, 600, 4);
  for (let i = 0; i < 17; i++) {
    const x = 143 + i * 37;
    c.beginPath();
    c.moveTo(x, 349);
    c.lineTo(x + 37, 349);
    c.lineTo(x + 37, 365);
    c.lineTo(x + 31, 364);
    c.bezierCurveTo(x + 29, 350, x + 9, 350, x + 6, 364);
    c.lineTo(x, 365);
    c.closePath();
    c.fillStyle = '#777586';
    c.fill();
    c.fillStyle = '#b0a0a0';
    c.fillRect(x + 2, 346, 1, 2);
    c.fillRect(x + 18, 345, 1, 3);
  }
  for (let j = 0; j < 13; j++) {
    const y = 363 + Math.pow(j, 1.73) * 2.65;
    stroke(
      c,
      [
        [130 - r() * 35, y],
        [404 + r() * 70, y + 0.5],
        [767 + r() * 30, y]
      ],
      'rgba(55,61,81,.22)',
      0.45 + j * 0.08
    );
  }
  for (const side of [-1, 1]) {
    for (let row = 0; row < 8; row++) {
      const x = horizon[0] + side * (65 + row * 42),
        xx = horizon[0] + side * (row * 98 + 110);
      stroke(
        c,
        [
          [x, 365],
          [xx, 610]
        ],
        'rgba(68,64,78,.32)',
        1.4
      );
    }
    for (let i = 0; i < 6; i++) {
      const x = horizon[0] + side * (22 + i * 61),
        y = 364 + i * i * 3.5,
        s = 0.12 + i * 0.15;
      c.fillStyle = '#50516a';
      c.fillRect(x - 2 * s, y - 92 * s, 4 * s, 92 * s);
      patch(
        c,
        [
          [x - 6 * s, y - 92 * s],
          [x + 6 * s, y - 92 * s],
          [x + 9 * s, y - 114 * s],
          [x - 9 * s, y - 114 * s]
        ],
        '#e6b77e'
      );
      stroke(
        c,
        [
          [x - 12 * s, y - 114 * s],
          [x, y - 123 * s],
          [x + 12 * s, y - 114 * s]
        ],
        '#4b5063',
        3 * s
      );
      const glow = c.createRadialGradient(x, y - 102 * s, 0.1, x, y - 102 * s, 17 * s);
      glow.addColorStop(0, 'rgba(250,209,149,.62)');
      glow.addColorStop(1, 'rgba(247,192,145,0)');
      c.fillStyle = glow;
      c.fillRect(x - 18 * s, y - 120 * s, 36 * s, 36 * s);
      for (let j = 0; j < 10; j++) {
        c.fillStyle = 'rgba(246,197,135,.38)';
        const py = y + 5 + j * 4 * s;
        c.fillRect(x - (5 + r() * 6) * s, py, (4 + r() * 16) * s, 1.8 * s);
      }
    }
  }
  for (let i = 0; i < 230; i++) {
    const x = r() * 900,
      y = r() * 610;
    stroke(
      c,
      [
        [x, y],
        [x - 3, y + 7 + r() * 7]
      ],
      'rgba(224,223,226,.12)',
      0.7
    );
  }
  for (let y = 0; y < 610; y += 4) {
    c.fillStyle = 'rgba(66,52,66,.04)';
    c.fillRect(0, y, 900, 1);
  }
  c.restore();
}
function stageStones(c: Brush, w: number, h: number) {
  const r = random(507);
  c.fillStyle = '#514653';
  c.fillRect(0, 0, w, h);
  for (let j = 0; j < 20; j++)
    for (let i = -1; i < 13; i++) {
      const bw = w / 12,
        bh = h / 19,
        x = (i + (j % 2) * 0.5) * bw,
        y = j * bh;
      const v = 64 + Math.floor(r() * 35);
      c.fillStyle = 'rgb(' + v + ',' + (v - 1) + ',' + (v + 11) + ')';
      c.fillRect(x + 1, y + 1, bw - 2, bh - 2);
      stroke(
        c,
        [
          [x + 3, y + bh - 2],
          [x + 2, y + 3],
          [x + bw - 4, y + 2]
        ],
        'rgba(195,187,189,.23)',
        1
      );
      if (r() > 0.73)
        stroke(
          c,
          [
            [x + 3, y + bh * 0.5],
            [x + bw * 0.7, y + bh * 0.47]
          ],
          'rgba(220,185,149,.37)',
          1.4
        );
    }
}
function streetFront(c: Brush, w: number, h: number, brick: boolean) {
  const r = random(brick ? 4991 : 9812);
  c.save();
  c.scale(w / 150, h / 245);
  c.fillStyle = brick ? '#815d58' : '#8d8290';
  c.fillRect(0, 0, 150, 245);
  for (let j = 0; j < 37; j++)
    for (let i = -1; i < 15; i++) {
      const x = i * 13 + (j % 2) * 6.5,
        y = j * 7,
        shade = r();
      c.fillStyle = shade < 0.4 ? 'rgba(213,190,170,.12)' : 'rgba(47,42,55,.11)';
      c.fillRect(x, y, 12, 5.8);
    }
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 3; col++) {
      const x = 13 + col * 46,
        y = 23 + row * 54;
      const warm = (col + row + (brick ? 1 : 0)) % 4 === 0;
      c.fillStyle = brick ? '#382f3d' : '#494553';
      c.fillRect(x - 3, y - 3, 27, 40);
      c.fillStyle = warm ? '#d9aa72' : brick ? '#655969' : '#686d83';
      c.fillRect(x, y, 20, 32);
      c.fillStyle = warm ? '#f1cb91' : '#8791a0';
      c.fillRect(x + 2, y + 2, 7, 10);
      c.fillStyle = brick ? '#4d424a' : '#5b5663';
      c.fillRect(x + 9, y, 2, 34);
      c.fillRect(x, y + 13, 20, 2);
      c.fillStyle = brick ? '#bf9585' : '#bdb0b1';
      c.fillRect(x - 5, y + 32, 32, 3);
      c.fillRect(x - 4, y - 5, 29, 3);
    }
  for (const y of [10, 15, 181, 188, 237]) {
    c.fillStyle = '#594d57';
    c.fillRect(0, y, 150, 3);
    c.fillStyle = '#b7a29b';
    c.fillRect(0, y - 1, 150, 1);
  }
  c.fillStyle = '#423d4b';
  c.fillRect(14, 197, 45, 44);
  c.fillRect(83, 198, 55, 34);
  c.fillStyle = brick ? '#a77d66' : '#a5949a';
  c.fillRect(19, 202, 34, 27);
  c.fillRect(88, 201, 44, 22);
  c.restore();
}
function seatVelvet(c: Brush, w: number, h: number) {
  c.fillStyle = '#872f49';
  c.fillRect(0, 0, w, h);
  const r = random(971);
  for (let i = 0; i < 4000; i++) {
    c.fillStyle = i % 3 ? 'rgba(253,163,134,.11)' : 'rgba(46,19,49,.24)';
    c.fillRect(r() * w, r() * h, 1.7, r() * 3 + 0.6);
  }
  for (let y = 0; y < h; y += 3) {
    c.fillStyle = 'rgba(220,156,130,.07)';
    c.fillRect(0, y, w, 1);
  }
}
function circleFrieze(c: Brush, w: number, h: number) {
  c.save();
  c.scale(w / 440, h / 76);
  c.fillStyle = '#612e41';
  c.fillRect(0, 0, 440, 76);
  for (const y of [4, 9, 66, 71]) {
    c.fillStyle = y === 9 || y === 66 ? '#97704f' : '#c2a278';
    c.fillRect(0, y, 440, 1.7);
  }
  for (let i = -1; i < 9; i++) {
    const x = i * 55 + 27.5;
    c.strokeStyle = '#bc956a';
    c.lineWidth = 1.45;
    for (const direction of [-1, 1]) {
      c.save();
      c.translate(x, 38);
      c.scale(direction, 1);
      c.beginPath();
      c.moveTo(0, -16);
      c.bezierCurveTo(8, -15, 6, -4, 15, -2);
      c.bezierCurveTo(27, 0, 27, -11, 21, -11);
      c.bezierCurveTo(17, -11, 17, -6, 20, -6);
      c.stroke();
      c.beginPath();
      c.moveTo(0, 15);
      c.bezierCurveTo(4, 10, 9, 7, 17, 7);
      c.bezierCurveTo(20, 7, 25, 13, 27, 12);
      c.stroke();
      c.restore();
    }
    patch(
      c,
      [
        [x, 22],
        [x + 6, 35],
        [x, 44],
        [x - 6, 35]
      ],
      '#9a784e'
    );
    ellipse(c, x, 35, 2, 5, '#d3ad75');
    ellipse(c, x, 52, 2.3, 2, '#c39d70');
  }
  c.restore();
}
function maskCameo(c: Brush, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const face = () => {
    c.beginPath();
    c.moveTo(-0.65, -0.55);
    c.bezierCurveTo(-0.61, -0.89, 0.39, -1.0, 0.63, -0.58);
    c.bezierCurveTo(0.74, -0.14, 0.51, 0.54, 0.17, 0.79);
    c.quadraticCurveTo(0.04, 0.92, -0.13, 0.8);
    c.bezierCurveTo(-0.49, 0.57, -0.76, -0.02, -0.65, -0.55);
    c.closePath();
  };
  face();
  c.fillStyle = '#e7cda2';
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = '#a54f54';
  c.beginPath();
  c.moveTo(-0.92, -1);
  c.lineTo(0.22, -1);
  c.quadraticCurveTo(-0.19, -0.37, 0.025, -0.02);
  c.quadraticCurveTo(0.2, 0.15, -0.07, 0.27);
  c.lineTo(0.03, 0.94);
  c.lineTo(-1, 0.94);
  c.closePath();
  c.fill();
  patch(
    c,
    [
      [-0.48, -0.26],
      [-0.34, -0.61],
      [-0.15, -0.23],
      [-0.3, 0.16]
    ],
    '#392e41'
  );
  patch(
    c,
    [
      [0.19, 0.13],
      [0.28, -0.14],
      [0.44, 0.09],
      [0.34, 0.36]
    ],
    '#5f5261'
  );
  for (const hand of [-1, 1]) {
    c.save();
    c.scale(hand, 1);
    c.fillStyle = '#2e2634';
    c.beginPath();
    c.moveTo(0.1, -0.17);
    c.quadraticCurveTo(0.28, -0.38, 0.53, -0.27);
    c.quadraticCurveTo(0.37, -0.1, 0.1, -0.17);
    c.fill();
    c.restore();
  }
  c.strokeStyle = '#452d37';
  c.lineWidth = 0.052;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-0.34, 0.33);
  c.quadraticCurveTo(-0.12, 0.58, 0.1, 0.42);
  c.quadraticCurveTo(0.21, 0.32, 0.33, 0.39);
  c.stroke();
  c.restore();
  face();
  c.strokeStyle = '#76523e';
  c.lineWidth = 0.047;
  c.stroke();
  c.restore();
}
function playbill(c: Brush, w: number, h: number) {
  c.save();
  c.scale(w / 150, h / 210);
  c.fillStyle = '#d2b58e';
  c.fillRect(0, 0, 150, 210);
  c.strokeStyle = '#57404b';
  c.lineWidth = 3;
  c.strokeRect(7, 7, 136, 196);
  c.lineWidth = 1;
  c.strokeRect(12, 12, 126, 186);
  c.fillStyle = '#673c48';
  c.font = 'bold 16px Georgia';
  cartouche(c, 'THE LYRIC', 75, 38);
  ellipse(c, 75, 106, 47, 58, '#655263');
  ellipse(c, 75, 106, 44, 55, '#393445');
  for (let i = -2; i <= 2; i++)
    patch(
      c,
      [
        [75 + i * 10, 134],
        [80 + i * 9, 142],
        [75 + i * 7, 152],
        [70 + i * 9, 142]
      ],
      i % 2 ? '#aa645f' : '#dbbd8b'
    );
  maskCameo(c, 75, 99, 42);
  c.fillStyle = '#673c48';
  c.font = '12px Georgia';
  cartouche(c, 'VESPER HOUSE', 75, 180);
  c.restore();
}
export function theatreSurfaces(a: Builder) {
  finish(a, ebon, '#413442', 0.1, 0.63);
  finish(a, bronze, '#9a684b', 0.49, 0.42);
  finish(a, gold, '#d8a967', 0.59, 0.34);
  finish(a, rail, '#dab77b', 0.28, 0.51);
  finish(a, 'stageWing', '#303044', 0.05, 0.95);
  finish(a, 'stageNight', '#4e5873', 0.1, 0.73);
  finish(a, 'stageStone', '#aaa3a7');
  finish(a, 'stageMasonry', '#8b7781');
  finish(a, 'stageLamp', '#ffe2a2', 0, 0.4, 0.94);
  finish(a, 'stagePipe', '#51434c', 0.56, 0.53);
  a.canvasMat(velvet, 220, 220, seatVelvet, { roughness: 0.99 });
  a.canvasMat('stageWall', 360, 352, silk, { roughness: 0.91 });
  a.canvasMat('stageScenery', 800, 568, london, { roughness: 0.94 }).userData.glow = 0.33;
  a.canvasMat('stageTown1', 206, 300, (c, w, h) => streetFront(c, w, h, false));
  a.canvasMat('stageTown2', 206, 300, (c, w, h) => streetFront(c, w, h, true));
  a.canvasMat('stageCobbles', 220, 240, stageStones, { roughness: 0.78 });
  a.canvasMat('circleFascia', 440, 76, circleFrieze, { roughness: 0.8 });
  a.canvasMat(
    'stageMask',
    160,
    160,
    (c, w, h) => {
      c.fillStyle = '#52323e';
      c.fillRect(0, 0, w, h);
      maskCameo(c, w / 2, h * 0.51, h * 0.51);
    },
    { roughness: 0.5, metalness: 0.11 }
  );
  a.canvasMat('stagePoster', 186, 260, playbill);
  roomPaint(a, 'silk', 'stageWall');
  roomPaint(a, 'plaster', 'stageStone');
  roomPaint(a, 'plasterDark', 'stageMasonry');
}

function arch(
  a: Builder,
  radius: number,
  rise: number,
  base: number,
  band: number,
  z: number,
  depth: number,
  mat: string
) {
  const outer: Point2[] = [],
    inner: Point2[] = [];
  for (let i = 0; i <= 36; i++) {
    const angle = (i * Math.PI) / 36;
    outer.push([(radius + band) * Math.cos(angle), base + (rise + band) * Math.sin(angle)]);
    inner.unshift([radius * Math.cos(angle), base + rise * Math.sin(angle)]);
  }
  solid(a, [...outer, ...inner], z, depth, mat);
}
function proscenium(a: Builder) {
  place(a, [stageAxis, 0, 0], 0, () => {
    for (const side of [-1, 1]) {
      const x = side * 3.11,
        outer = side * (4.66 - side * stageAxis),
        wingWidth = Math.abs(outer - x);
      a.box((outer + x) / 2, -0.94, -2.16, wingWidth, 5.58, 0.27, 'stageWall');
      a.box(x, -0.95, -1.99, 0.53, 5.7, 0.28, ebon);
      a.box(x, -1.02, -1.84, 0.39, 5.63, 0.16, 'woodgrain');
      for (const dx of [-0.112, 0, 0.112]) a.cyl(x + dx, -1.11, -1.737, 0.033, 0.044, 4.63, gold, 8);
      for (const [y, w, h, depth, m] of [
        [deck + 0.12, 0.72, 0.24, 0.38, bronze],
        [deck + 0.31, 0.58, 0.13, 0.32, gold],
        [deck + 0.56, 0.55, 0.36, 0.29, 'panelwood'],
        [deck + 0.77, 0.57, 0.075, 0.35, gold],
        [1.31, 0.6, 0.1, 0.31, gold],
        [1.51, 0.73, 0.2, 0.37, bronze],
        [1.67, 0.84, 0.12, 0.41, gold]
      ] as [number, number, number, number, string][])
        a.box(x, y, -1.97, w, h, depth, m);
      for (const dx of [-0.17, 0.17]) a.torus(x + dx, 1.51, -1.733, 0.087, 0.022, gold);
      const wingX = (x + outer) / 2;
      for (const y of [-2.86, -1.52, -0.33]) {
        const width = Math.max(0.31, wingWidth - 0.43);
        a.box(wingX, y, -2.0, width, 1.02, 0.055, bronze);
        a.box(wingX, y, -1.959, width - 0.075, 0.925, 0.039, 'stageWall');
      }
    }
    arch(a, 2.92, 1.12, 0.81, 0.31, -2.15, 0.29, ebon);
    arch(a, 2.88, 1.07, 0.81, 0.083, -1.86, 0.11, gold);
    arch(a, 3.025, 1.19, 0.83, 0.091, -1.872, 0.1, bronze);
    for (let i = 0; i < 17; i++) {
      const t = 0.08 + ((Math.PI - 0.16) * i) / 16,
        x = 3.055 * Math.cos(t),
        y = 0.84 + 1.32 * Math.sin(t);
      if (!a.grid.onCut(stageAxis + x, 0.064) && !a.grid.onCut(y, 0.064))
        a.ball(x, y, -1.749, 0.048, 0.041, 0.032, gold, 7);
    }
    for (let i = -2; i <= 2; i++) {
      const x = i * 1.1,
        r = 0.629,
        pts: Point2[] = [];
      for (let j = 0; j <= 16; j++) {
        const u = j / 16,
          xx = x + (u - 0.5) * r * 2;
        pts.push([xx, 1.32 + 0.47 * (1 - (xx / 3.1) ** 2) - 0.32 * Math.sin(Math.PI * u)]);
      }
      const top = 1.85 + 0.19 * (1 - (x / 3.1) ** 2),
        foldDepth = (Math.abs(i) % 2) * -0.026;
      solid(a, [[x - r, top], [x + r, top], ...pts.slice().reverse()], -2.09 + foldDepth, 0.083, velvet);
      const hem = new a.T.CatmullRomCurve3(pts.map(([xx, y]) => new a.T.Vector3(xx, y, -1.996 + foldDepth)));
      a.add(new a.T.TubeGeometry(hem, 16, 0.027, 6, false), rail, new a.T.Matrix4(), true);
      for (const j of [4, 8, 12]) {
        const [px, py] = pts[j];
        if (!a.grid.onCut(stageAxis + px, 0.037) && !a.grid.onCut(py - 0.06, 0.065))
          a.lathe(
            px,
            py - 0.099,
            -1.99 + foldDepth,
            [
              [0.021, 0],
              [0.029, 0.012],
              [0.013, 0.061],
              [0.012, 0.092]
            ],
            bronze,
            6
          );
      }
    }
    place(a, [0, 0.33, 0], 0, () => {
      const crest: Point2[] = [
        [-0.5, 2.21],
        [-0.62, 2.39],
        [-0.37, 2.35],
        [-0.43, 2.66],
        [-0.17, 2.52],
        [0, 2.8],
        [0.17, 2.52],
        [0.43, 2.66],
        [0.37, 2.35],
        [0.62, 2.39],
        [0.5, 2.21],
        [0, 2.07]
      ];
      solid(a, crest, -1.92, 0.14, gold);
      a.ball(0, 2.42, -1.727, 0.229, 0.266, 0.083, bronze, 14);
      const cameo = new a.T.CircleGeometry(1, 32);
      cameo.scale(0.208, 0.244, 1);
      a.mesh(cameo, 'stageMask', 0, 2.42, -1.64);
      for (const side of [-1, 1])
        ribbon(
          a,
          [
            [side * 0.24, 2.24, -1.78],
            [side * 0.6, 2.15, -1.77],
            [side * 0.91, 2.21, -1.78],
            [side * 1.22, 2.13, -1.8]
          ],
          0.029,
          gold
        );
    });
  });
}
function scenicHouse(a: Builder, x: number, y: number, z: number, w: number, h: number, kind: string) {
  a.box(x, y + h / 2, z, w, h, 0.18, 'stageNight');
  panel(a, x, y + h / 2, z + 0.096, w, h, kind);
  solid(
    a,
    [
      [x - w * 0.55, y + h],
      [x - w * 0.45, y + h + 0.07],
      [x - w * 0.21, y + h + 0.57],
      [x + w * 0.35, y + h + 0.42],
      [x + w * 0.53, y + h]
    ],
    z - 0.12,
    0.24,
    'stageNight'
  );
  for (const d of [-0.24, 0.25]) {
    a.box(x + w * d, y + h + 0.49, z, 0.16, 0.51, 0.21, 'stageMasonry');
    a.box(x + w * d, y + h + 0.75, z, 0.21, 0.064, 0.24, 'stageStone');
  }
  a.box(x, y + h + 0.014, z + 0.101, w * 1.048, 0.065, 0.092, 'stageStone');
}
function streetLamp(a: Builder, x: number, y: number, z: number, h: number) {
  a.lathe(
    x,
    y,
    z,
    [
      [0.23, 0],
      [0.24, 0.075],
      [0.17, 0.12],
      [0.15, 0.25],
      [0.09, 0.36],
      [0.071, 0.41],
      [0.059, h * 0.76],
      [0.1, h * 0.79],
      [0.09, h * 0.81],
      [0.14, h * 0.82]
    ],
    'stagePipe',
    10
  );
  const head = y + h * 0.82,
    top = y + h;
  const g = a.cyl(x, (head + top) / 2, z, 0.173, 0.11, top - head, 'stageLamp', 4);
  g.rotateY(Math.PI / 4);
  for (const dx of [-1, 1])
    for (const dz of [-1, 1])
      a.rod(
        [x + dx * 0.081, head, z + dz * 0.081],
        [x + dx * 0.129, top, z + dz * 0.129],
        0.019,
        'stagePipe',
        0.016,
        5
      );
  a.cyl(x, top + 0.031, z, 0.161, 0.19, 0.063, 'stagePipe', 4, 0, Math.PI / 4);
  a.cyl(x, top + 0.105, z, 0.045, 0.19, 0.126, 'stagePipe', 4, 0, Math.PI / 4);
  a.ball(x, top + 0.19, z, 0.029, 0.073, 0.029, gold, 8);
}
function hansom(a: Builder) {
  place(a, [-0.29, deck + 0.021, -3.65], -0.17, () => {
    const body: Point2[] = [
      [-0.83, 0.43],
      [-0.86, 0.65],
      [-0.76, 0.68],
      [-0.8, 1.01],
      [-0.85, 1.06],
      [-0.83, 1.13],
      [-0.28, 1.13],
      [-0.23, 1.0],
      [-0.3, 0.97],
      [-0.26, 0.65],
      [-0.05, 0.62],
      [-0.02, 0.71],
      [0.12, 0.71],
      [0.19, 0.64],
      [0.11, 0.44],
      [-0.18, 0.39],
      [-0.65, 0.39]
    ];
    solid(a, body, -0.11, 0.22, 'stagePipe');
    solid(
      a,
      [
        [-0.72, 0.72],
        [-0.74, 1.0],
        [-0.54, 1.0],
        [-0.52, 0.74]
      ],
      0.113,
      0.012,
      'stageStone'
    );
    solid(
      a,
      [
        [-0.48, 0.74],
        [-0.5, 1.0],
        [-0.33, 0.99],
        [-0.32, 0.75]
      ],
      0.113,
      0.012,
      'stageNight'
    );
    a.rod([-0.85, 1.1, 0.13], [-0.27, 1.1, 0.13], 0.021, bronze);
    a.rod([-0.79, 0.61, 0.138], [-0.24, 0.61, 0.138], 0.014, bronze);
    for (const x of [-0.64, 0.02])
      for (const z of [-0.14, 0.14]) {
        const r = x < 0 ? 0.25 : 0.194;
        a.torus(x, r, z, r, 0.025, 'stagePipe');
        a.cyl(x, r, z, 0.045, 0.045, 0.05, bronze, 8, Math.PI / 2);
        for (let i = 0; i < 5; i++) {
          const t = (i * Math.PI) / 5;
          a.rod(
            [x + r * Math.cos(t), r + r * Math.sin(t), z],
            [x - r * Math.cos(t), r - r * Math.sin(t), z],
            0.011,
            bronze,
            undefined,
            5
          );
        }
      }
    const horse: Point2[] = [
      [0.48, 0.55],
      [0.42, 0.65],
      [0.37, 0.69],
      [0.34, 0.48],
      [0.27, 0.42],
      [0.26, 0.58],
      [0.3, 0.79],
      [0.45, 0.88],
      [0.72, 0.86],
      [0.84, 0.9],
      [0.98, 1.03],
      [1.04, 1.16],
      [1.06, 1.25],
      [1.1, 1.13],
      [1.2, 1.16],
      [1.23, 1.21],
      [1.24, 1.12],
      [1.33, 1.05],
      [1.36, 0.99],
      [1.32, 0.96],
      [1.19, 1.0],
      [1.12, 1.02],
      [1.05, 0.86],
      [1.02, 0.7],
      [0.94, 0.63],
      [0.92, 0.47],
      [1.03, 0.18],
      [1.11, 0.08],
      [1.1, 0.04],
      [1.0, 0.05],
      [0.91, 0.17],
      [0.84, 0.43],
      [0.83, 0.6],
      [0.76, 0.58],
      [0.72, 0.45],
      [0.76, 0.29],
      [0.72, 0.09],
      [0.65, 0.04],
      [0.63, 0.08],
      [0.68, 0.29],
      [0.63, 0.43],
      [0.61, 0.59],
      [0.51, 0.6],
      [0.43, 0.43],
      [0.35, 0.36],
      [0.3, 0.13],
      [0.28, 0.06],
      [0.2, 0.05],
      [0.2, 0.1],
      [0.27, 0.37],
      [0.33, 0.48]
    ];
    solid(a, horse, -0.046, 0.09, 'stageNight');
    ribbon(
      a,
      [
        [1.32, 1.0, 0.054],
        [1.15, 1.1, 0.054],
        [1.06, 0.99, 0.054],
        [0.85, 0.81, 0.055],
        [0.28, 0.8, 0.11],
        [0.1, 0.75, 0.14]
      ],
      0.012,
      bronze,
      5
    );
    a.rod([0.03, 0.44, 0.12], [0.81, 0.68, 0.12], 0.022, 'stagePipe', undefined, 6);
    a.ball(0.04, 0.93, 0.02, 0.066, 0.081, 0.06, 'stagePipe', 8);
    a.cyl(0.04, 1.009, 0.02, 0.073, 0.066, 0.051, ebon, 8);
    a.cyl(0.04, 0.987, 0.02, 0.088, 0.088, 0.02, ebon, 8);
    solid(
      a,
      [
        [-0.066, 0.71],
        [-0.045, 0.87],
        [0.052, 0.88],
        [0.105, 0.83],
        [0.17, 0.81],
        [0.185, 0.83],
        [0.19, 0.78],
        [0.1, 0.76],
        [0.08, 0.67]
      ],
      -0.035,
      0.086,
      'stagePipe'
    );
  });
}
function londonSet(a: Builder) {
  a.box(0.12, -0.39, -4.605, 7.56, 6.69, 0.12, 'stageWing');
  panel(a, 0.12, -0.39, -4.536, 7.5, 6.6, 'stageScenery');
  a.box(0.12, 3.58, -4.62, 7.6, 1.3, 0.1, 'stageWing');
  a.mesh(new a.T.PlaneGeometry(5.55, 2.3), 'stageCobbles', 0.21, deck + 0.028, -3.35, -Math.PI / 2);
  for (const x of [-3.7, 3.91]) a.box(x, -0.79, -3.45, 0.11, 5.88, 2.45, 'stageWing');
  scenicHouse(a, -1.71, deck, -3.98, 1.09, 2.63, 'stageTown1');
  scenicHouse(a, 2.12, deck, -4.09, 1.14, 3.04, 'stageTown1');
  scenicHouse(a, -2.81, deck, -3.18, 1.24, 3.26, 'stageTown2');
  scenicHouse(a, 3.08, deck, -3.24, 1.17, 3.48, 'stageTown2');
  streetLamp(a, -1.15, deck, -2.77, 2.06);
  streetLamp(a, 1.72, deck, -3.31, 1.55);
  hansom(a);
  for (const x of [-2.07, 2.8]) {
    for (const off of [-0.39, -0.13, 0.13, 0.39])
      a.lathe(
        x + off,
        deck,
        -2.73,
        [
          [0.044, 0],
          [0.039, 0.06],
          [0.026, 0.11],
          [0.024, 0.41],
          [0.04, 0.46],
          [0.02, 0.51]
        ],
        'stagePipe',
        7
      );
    a.rod([x - 0.43, deck + 0.39, -2.73], [x + 0.43, deck + 0.39, -2.73], 0.024, 'stagePipe');
  }
}
function stageFloor(a: Builder) {
  const front = -1.57,
    back = -4.7,
    width = 9.23;
  a.box(0, (floor + deck) / 2, (front + back) / 2, width, deck - floor, front - back, 'panelwood');
  a.box(0, deck - 0.042, (front + back) / 2, width + 0.035, 0.12, front - back + 0.035, 'woodgrain');
  for (let i = -8; i <= 8; i++) {
    const x = i * 0.514;
    a.box(x, deck - 0.54, front + 0.075, 0.46, 0.65, 0.08, 'walnut');
    a.box(x, deck - 0.54, front + 0.124, 0.37, 0.52, 0.038, 'stageWall');
  }
  a.box(0, deck - 0.13, front + 0.14, width + 0.026, 0.1, 0.16, bronze);
  a.box(0, deck - 0.035, front + 0.145, width + 0.04, 0.045, 0.19, gold);
  for (const x of [-3.83, 4.0])
    for (let j = 0; j < 5; j++) {
      const top = floor + 0.175 * (j + 1),
        z = front + 0.14 + (4 - j) * 0.265;
      a.box(x, (floor + top) / 2, z, 1.1, top - floor, 0.265, 'woodgrain');
      a.box(x, top + 0.005, z + 0.122, 1.12, 0.022, 0.049, bronze);
    }
  for (const x of [-2.89, -2.07, -1.29, -0.5, 0.35, 1.14, 1.96, 2.8, 3.55]) {
    a.cyl(x, deck + 0.067, -1.64, 0.11, 0.136, 0.13, 'stagePipe', 10);
    a.cyl(x, deck + 0.21, -1.64, 0.139, 0.083, 0.23, bronze, 10, -0.25);
    a.ball(x, deck + 0.325, -1.674, 0.104, 0.056, 0.1, 'stageLamp', 9);
    a.box(x, deck + 0.15, -1.515, 0.278, 0.209, 0.061, 'stagePipe', -0.17);
  }
}
function flyGallery(a: Builder) {
  const high = 3.22;
  for (const z of [-4.23, -3.03, -2.07]) {
    a.box(0, high + 0.24, z, 8.91, 0.14, 0.14, 'stagePipe');
    for (const s of [-1, 1]) {
      a.box(s * 4.22, high - 0.29, z, 0.14, 1.02, 0.14, 'woodgrain');
      a.rod([s * 4.22, high - 0.56, z], [s * 3.6, high + 0.13, z], 0.057, bronze, undefined, 7);
    }
  }
  for (const x of [-2.79, 0.35, 3.51, 3.9, 4.22]) {
    a.torus(x, high, -2.3, 0.115, 0.028, bronze);
    a.cyl(x, high, -2.3, 0.091, 0.091, 0.072, 'stagePipe', 10, Math.PI / 2);
  }
  for (const y of [high + 0.059, high + 0.104]) a.rod([-2.8, y, -2.3], [4.0, y, -2.3], 0.014, rail, undefined, 6);
  for (const x of [-2.79, 3.51]) a.rod([x, high, -2.3], [x, 1.8, -2.3], 0.017, rail, undefined, 6);
  for (const x of [3.9, 4.22]) a.rod([x, deck + 0.19, -2.73], [x, high, -2.73], 0.027, 'stagePipe', undefined, 6);
  a.rod([4.05, deck + 0.36, -2.72], [4.05, high + 0.04, -2.72], 0.025, rail, undefined, 7);
  for (let i = 0; i < 6; i++) {
    a.box(4.05, -2.12 + i * 0.096, -2.72, 0.42, 0.079, 0.3, ebon);
    a.box(4.05, -2.12 + i * 0.096, -2.56, 0.3, 0.015, 0.023, bronze);
  }
  for (const x of [3.93, 4.17]) a.rod([x, -2.25, -2.68], [x, -1.47, -2.68], 0.021, gold);
  for (const x of [3.78, 4.39]) a.box(x, 0.12, -2.96, 0.071, 7.5, 0.083, 'woodgrain');
  for (let i = 0; i < 18; i++)
    a.rod([3.78, deck + 0.1 + i * 0.41, -2.93], [4.39, deck + 0.1 + i * 0.41, -2.93], 0.027, bronze, undefined, 7);
  a.box(0, 3.84, -3.07, 8.97, 0.12, 0.39, 'woodgrain');
}
export function buildTheatre(a: Builder) {
  stageFloor(a);
  londonSet(a);
  proscenium(a);
  flyGallery(a);
  buildAuditorium(a);
}
