import { clockHands } from '../art/chapter-clock';
import { enamelIndices } from '../art/insignia';
import type { Builder } from './geometry';
export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function materials(a: Builder) {
  const r = random(1889);
  for (const [name, color, spec] of [
    ['wood', '#875234', 0.24],
    ['walnut', '#6c402e', 0.3],
    ['oak', '#a47a50', 0.22],
    ['ebony', '#322828', 0.29],
    ['brass', '#ab8047', 0.7],
    ['gild', '#c29b5e', 0.79],
    ['iron', '#423b3b', 0.28],
    ['parchment', '#d2bc86', 0.09],
    ['burgundy', '#833643', 0.22],
    ['cordovan', '#6f3844', 0.25],
    ['plaster', '#a89476', 0.12],
    ['plasterDark', '#6b5b50', 0.17],
    ['void', '#181b24', 0.08],
    ['wax', '#e4bc86', 0.12],
    ['mahogany', '#7d4234', 0.31]
  ] as [string, string, number][]) {
    const m = a.material(name, { color, roughness: 1 - spec * 0.66, metalness: spec > 0.6 ? 0.42 : 0 });
    m.userData.spec = spec;
  }
  a.material('lampglass', { color: '#ffdda1', emissive: '#ffc284', emissiveIntensity: 1.45 });
  a.material('candle', { color: '#ffbc67', emissive: '#ffb66f', emissiveIntensity: 2.6 }).userData.fire = true;
  a.material('coldglass', { color: '#b5c3d8', emissive: '#879bb9', emissiveIntensity: 0.72 });
  const wood = (name: string, colors: string[]) =>
    a.canvasMat(
      name,
      256,
      128,
      (c, w, h) => {
        c.fillStyle = colors[0];
        c.fillRect(0, 0, w, h);
        for (let j = 0; j < 310; j++) {
          const y = r() * h,
            x = r() * w,
            amp = 1 + r() * 2;
          c.beginPath();
          c.moveTo(-4, y);
          c.bezierCurveTo(x - 32, y - amp, x - 6, y + amp * 3, x + 28, y + amp);
          c.bezierCurveTo(x + 53, y - amp, x + 80, y, w + 4, y + amp * r());
          c.strokeStyle = colors[1 + Math.floor(r() * (colors.length - 1))];
          c.globalAlpha = 0.16 + r() * 0.52;
          c.lineWidth = 0.35 + r() * 0.95;
          c.stroke();
        }
        c.globalAlpha = 1;
      },
      { roughness: 0.63 }
    );
  wood('woodgrain', ['#815237', '#4d2f24', '#a26d45', '#744329', '#b48457']);
  wood('panelwood', ['#795039', '#51382c', '#9b6a48', '#845537']);
  a.canvasMat('silk', 768, 640, (c, w, h) => {
    c.fillStyle = '#64383f';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 3) {
      c.fillStyle = i % 2 ? 'rgba(229,168,131,.054)' : 'rgba(29,13,26,.13)';
      c.fillRect(i, 0, 1, h);
    }
    function motif(x: number, y: number, s: number) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        c.fillStyle = '#805052';
        c.strokeStyle = '#9b7160';
        c.lineWidth = 0.7;
        const leaf = (x: number, y: number, ang: number, z: number) => {
          c.save();
          c.translate(x, y);
          c.rotate(ang);
          c.scale(z, z);
          c.beginPath();
          c.moveTo(0, 0);
          c.bezierCurveTo(-8, -3, -6, -12, -3, -14);
          c.bezierCurveTo(-2, -9, 4, -8, 0, 0);
          c.fill();
          c.stroke();
          c.restore();
        };
        c.beginPath();
        c.moveTo(0, 17);
        c.bezierCurveTo(19, 7, 9, -3, 7, -9);
        c.bezierCurveTo(3, -19, 16, -18, 15, -10);
        c.bezierCurveTo(13, -7, 10, -10, 12, -13);
        c.stroke();
        leaf(2, 10, 0.59, 1);
        leaf(8, 4, 0.95, 0.78);
        leaf(8, -2, 0.23, 0.72);
        leaf(1, -10, 0.27, 0.89);
        leaf(4, 13, 1.25, 0.61);
        c.beginPath();
        c.moveTo(0, -18);
        c.quadraticCurveTo(8, -22, 2, -27);
        c.quadraticCurveTo(5, -23, 0, -21);
        c.fill();
        c.restore();
      }
      c.fillStyle = '#a47b61';
      c.fillRect(-0.6, -14, 1.2, 35);
      c.beginPath();
      c.arc(0, 20, 1.5, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    for (let y = -30, row = 0; y < h + 30; y += 42, row++) {
      for (let x = -44 + (row % 2) * 27; x < w + 40; x += 54) motif(x, y, 0.97);
    }
  });
  a.canvasMat('parquet', 768, 768, (c, w, h) => {
    c.fillStyle = '#3d2d28';
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(w / 2, h / 2);
    c.rotate(Math.PI / 4);
    const col = ['#78553e', '#896047', '#76604a', '#946a4a', '#765039', '#997558', '#825d40', '#6c4f3d'];
    const unit = 28,
      count = 4;
    function plank(x: number, y: number, horizontal: boolean) {
      c.save();
      c.translate(x * unit, y * unit);
      if (!horizontal) {
        c.translate(unit, 0);
        c.rotate(Math.PI / 2);
      }
      c.fillStyle = col[Math.floor(r() * col.length)];
      c.fillRect(0.6, 0.6, unit * count - 1.2, unit - 1.2);
      const a = r() * 3;
      for (let i = 0; i < 14; i++) {
        const py = r() * unit;
        c.strokeStyle = i % 3 ? 'rgba(56,36,27,.28)' : 'rgba(196,151,110,.34)';
        c.lineWidth = 0.65;
        c.beginPath();
        c.moveTo(1, py);
        c.bezierCurveTo(36, py + a, 72, py - a, unit * count - 1, py + 0.6);
        c.stroke();
      }
      c.fillStyle = 'rgba(220,171,121,.28)';
      c.fillRect(1, 1, unit * count - 2, 1);
      c.restore();
    }
    for (let j = -14; j < 15; j++)
      for (let k = -40; k < 40; k++) {
        const x = j * count * 2 + k,
          y = -k;
        plank(x, y, true);
        plank(x + count, y, false);
      }
    c.restore();
  });
  a.canvasMat(
    'rug',
    640,
    840,
    (c, w, h) => {
      const dark = '#392c38',
        ox = '#873f3e',
        red = '#a04e42',
        navy = '#394458',
        cream = '#c2a171',
        gold = '#b3865d',
        blueThread = '#657393';
      c.fillStyle = ox;
      c.fillRect(0, 0, w, h);
      const rect = (i: number, t: number, color: string) => {
        c.strokeStyle = color;
        c.lineWidth = t;
        c.strokeRect(i, i, w - 2 * i, h - 2 * i);
      };
      rect(4, 8, dark);
      rect(12, 5, cream);
      rect(19, 8, navy);
      rect(34, 22, red);
      rect(50, 7, cream);
      rect(60, 10, navy);
      rect(68, 3, gold);
      function poly(p: number[][], fill: string, stroke?: string) {
        c.beginPath();
        p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.closePath();
        c.fillStyle = fill;
        c.fill();
        if (stroke) {
          c.strokeStyle = stroke;
          c.lineWidth = 2;
          c.stroke();
        }
      }
      const diamond = (x: number, y: number, s: number, col: string, long = 1) =>
        poly(
          [
            [x, y - s * long],
            [x + s, y],
            [x, y + s * long],
            [x - s, y]
          ],
          col
        );
      function bloom(x: number, y: number, s: number) {
        c.save();
        c.translate(x, y);
        for (let k = 0; k < 8; k++) {
          c.rotate(Math.PI / 4);
          poly(
            [
              [0, -s * 1.16],
              [-s * 0.27, -s * 0.66],
              [-s * 0.18, -s * 0.4],
              [0, -s * 0.23],
              [s * 0.18, -s * 0.4],
              [s * 0.27, -s * 0.66]
            ],
            k % 2 ? gold : cream
          );
        }
        diamond(0, 0, s * 0.26, ox);
        c.restore();
      }
      function med(x: number, y: number, rad: number, col: string) {
        const arr = [];
        for (let i = 0; i < 64; i++) {
          const t = (i * Math.PI) / 32,
            rr = rad * (1 + 0.12 * Math.cos(t * 8) + 0.065 * Math.cos(t * 16));
          arr.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr * 1.28]);
        }
        poly(arr, col, gold);
      }
      for (let y = 34; y < h - 17; y += 32) {
        bloom(34, y, 9);
        bloom(w - 34, y, 9);
      }
      for (let x = 65; x < w - 45; x += 32) {
        bloom(x, 34, 9);
        bloom(x, h - 34, 9);
      }
      for (let y = 93, row = 0; y < h - 75; y += 35, row++)
        for (let x = 88 + (row % 2) * 18; x < w - 76; x += 38) {
          diamond(x, y, 3.5, gold, 1.5);
          if ((row + Math.floor(x / 38)) % 3 === 0) bloom(x, y, 6);
        }
      const cx = w / 2,
        cy = h / 2;
      med(cx, cy, 175, navy);
      med(cx, cy, 143, red);
      med(cx, cy, 110, ox);
      med(cx, cy, 75, navy);
      bloom(cx, cy, 59);
      for (let i = 0; i < 12; i++) {
        const t = (i * Math.PI) / 6;
        bloom(cx + Math.cos(t) * 113, cy + Math.sin(t) * 145, 14);
      }
      for (const sx of [-1, 1])
        for (const sy of [-1, 1]) {
          c.save();
          c.translate(sx < 0 ? 74 : w - 74, sy < 0 ? 74 : h - 74);
          c.scale(-sx, -sy);
          poly(
            [
              [0, 0],
              [160, 0],
              [113, 26],
              [108, 43],
              [65, 48],
              [49, 72],
              [31, 81],
              [0, 161]
            ],
            navy,
            gold
          );
          bloom(32, 32, 17);
          bloom(78, 16, 8);
          c.restore();
        }
      bloom(cx, 113, 19);
      bloom(cx, h - 113, 19);
      diamond(cx, 170, 15, blueThread, 1.5);
      diamond(cx, h - 170, 15, blueThread, 1.5);
      for (let y = 1; y < h; y += 3) {
        c.fillStyle = y % 2 ? 'rgba(225,184,132,.13)' : 'rgba(19,21,29,.15)';
        c.fillRect(0, y, w, 1);
      }
    },
    { roughness: 1 }
  );
  a.canvasMat('clockface', 256, 256, (c, w, h) => {
    const cx = w / 2,
      cy = h / 2;
    const g = c.createRadialGradient(cx - 30, cy - 32, 0, cx, cy, 128);
    g.addColorStop(0, '#e6d5ac');
    g.addColorStop(0.78, '#c5af84');
    g.addColorStop(1, '#7e6247');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#67513b';
    for (const radius of [114, 109, 79, 75]) {
      c.lineWidth = radius === 109 ? 1 : 2;
      c.beginPath();
      c.arc(cx, cy, radius, 0, 2 * Math.PI);
      c.stroke();
    }
    c.fillStyle = '#3a3432';
    for (let i = 0; i < 60; i++) {
      c.save();
      c.translate(cx, cy);
      c.rotate((i * Math.PI) / 30);
      c.fillRect(-1, -105, 2, i % 5 ? 4 : 8);
      c.restore();
    }
    enamelIndices(c, cx, cy, 89, '#403332');
    const hands = clockHands('study');
    for (const [t, len, width] of [
      [hands.short, 54, 6],
      [hands.long, 77, 3.8]
    ]) {
      c.save();
      c.translate(cx, cy);
      c.rotate(t);
      c.fillStyle = '#302c28';
      c.beginPath();
      c.moveTo(-width, 11);
      c.lineTo(-width * 1.7, -len * 0.62);
      c.lineTo(0, -len);
      c.lineTo(width * 1.7, -len * 0.62);
      c.lineTo(width, 11);
      c.closePath();
      c.fill();
      c.restore();
    }
  });
}
