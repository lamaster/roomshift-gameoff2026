import type { Builder } from '../src/geometry';

export function doorEmblem(a: Builder, key: string) {
  return a.canvasMat(
    'threshold-badge-' + key,
    160,
    96,
    (c, w, h) => {
      const enamel: Record<string, string> = {
        nursery: '#682e38',
        observatory: '#26374c',
        library: '#613d31',
        gamesroom: '#572a39',
        post: '#733f32',
        theatre: '#552d47',
        tower: '#423d38',
        escape: '#282b42'
      };
      c.fillStyle = enamel[key] ?? '#493b3e';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#ddb27b';
      c.fillStyle = '#e1b982';
      c.lineWidth = 2.6;
      c.strokeRect(3, 3, w - 6, h - 6);
      c.lineWidth = 1.1;
      c.strokeRect(8, 8, w - 16, h - 16);
      const line = (points: number[][], closed = false, fill = false) => {
        c.beginPath();
        points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        if (closed) c.closePath();
        if (fill) c.fill();
        else c.stroke();
      };
      const oval = (x: number, y: number, rx: number, ry: number, solid = false) => {
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        if (solid) c.fill();
        else c.stroke();
      };
      c.translate(w / 2, h / 2);
      c.lineWidth = 2.8;
      c.lineJoin = 'round';
      c.lineCap = 'round';
      for (const s of [-1, 1]) {
        line(
          [
            [s * 39, 0],
            [s * 49, -2],
            [s * 62, 0],
            [s * 49, 2]
          ],
          true,
          true
        );
        oval(s * 68, 0, 1.4, 1.4, true);
      }
      if (key === 'nursery') {
        c.beginPath();
        c.arc(-3, 0, 22, 0.3, 5.35);
        c.arc(6, -7, 17, 4.28, 1.15, true);
        c.closePath();
        c.fill();
        for (const [x, y, r] of [
          [14, -10, 4],
          [22, 1, 2.5]
        ])
          line(
            [
              [x, y - r],
              [x + r * 0.36, y - r * 0.32],
              [x + r, y],
              [x + r * 0.36, y + r * 0.32],
              [x, y + r],
              [x - r * 0.36, y + r * 0.32],
              [x - r, y],
              [x - r * 0.36, y - r * 0.32]
            ],
            true,
            true
          );
      } else if (key === 'observatory') {
        oval(0, 0, 15, 15);
        oval(0, 0, 5, 5, true);
        for (let j = 0; j < 8; j++) {
          c.save();
          c.rotate((j * Math.PI) / 4);
          line(
            [
              [0, -25],
              [-3, -12],
              [0, -15],
              [3, -12]
            ],
            true,
            true
          );
          c.restore();
        }
      } else if (key === 'library') {
        for (const s of [-1, 1]) {
          line(
            [
              [0, 17],
              [s * 7, 13],
              [s * 24, 10],
              [s * 24, -14],
              [s * 10, -13],
              [0, -8]
            ],
            true
          );
          for (const y of [-7, -1, 5])
            line([
              [s * 5, y + 1],
              [s * 11, y - 2],
              [s * 18, y - 3]
            ]);
        }
      } else if (key === 'gamesroom') {
        oval(0, 13, 19, 6, true);
        oval(0, 8, 19, 6);
        c.beginPath();
        c.moveTo(-13, 3);
        c.quadraticCurveTo(-17, -13, -24, -13);
        c.quadraticCurveTo(-15, -23, -4, -8);
        c.quadraticCurveTo(-6, -18, 2, -25);
        c.quadraticCurveTo(13, -20, 8, -8);
        c.quadraticCurveTo(20, -21, 25, -11);
        c.quadraticCurveTo(17, -11, 14, 3);
        c.closePath();
        c.stroke();
        for (const [x, y] of [
          [-24, -13],
          [2, -25],
          [25, -11]
        ])
          oval(x, y, 2.5, 2.5, true);
        line(
          [
            [0, -7],
            [4, -2],
            [0, 3],
            [-4, -2]
          ],
          true,
          true
        );
      } else if (key === 'post') {
        line(
          [
            [-16, -8],
            [18, -8],
            [18, 12],
            [-16, 12]
          ],
          true
        );
        line([
          [-14, -6],
          [1, 4],
          [16, -6]
        ]);
        for (let i = 0; i < 3; i++)
          line([
            [-18 - i, -6 + i * 5],
            [-27 + i * 3, -12 + i * 6]
          ]);
      } else if (key === 'theatre') {
        line(
          [
            [-25, -5],
            [-19, -14],
            [-9, -19],
            [0, -21],
            [9, -19],
            [19, -14],
            [25, -5],
            [0, 18]
          ],
          true
        );
        for (const [x, y] of [
          [-18, -13],
          [-9, -18],
          [0, -19],
          [9, -18],
          [18, -13]
        ])
          line([
            [x, y],
            [0, 15]
          ]);
        oval(0, 17, 3, 3, true);
      } else if (key === 'tower') {
        const outline: number[][] = [];
        for (let i = 0; i < 10; i++)
          for (const [k, r] of [
            [0, 18],
            [0.17, 23],
            [0.48, 23],
            [0.63, 18],
            [1, 18]
          ]) {
            const t = ((i + k) * Math.PI) / 5;
            outline.push([Math.sin(t) * r, Math.cos(t) * r]);
          }
        line(outline, true);
        oval(0, 0, 11, 11);
        oval(0, 0, 4, 4, true);
      } else {
        c.beginPath();
        c.arc(1, -6, 13, 0.78, 4.53);
        c.quadraticCurveTo(-6, -4, 10, 3);
        c.closePath();
        c.fill();
        line(
          [
            [15, -18],
            [16.5, -14],
            [20, -13],
            [16.5, -12],
            [15, -8],
            [14, -12],
            [10, -13],
            [14, -14]
          ],
          true,
          true
        );
        for (const s of [-1, 1]) {
          line(
            [
              [s * 24, 19],
              [s * 24, 0],
              [s * 11, 8],
              [s * 11, 22]
            ],
            true
          );
          line([
            [s * 18, 5],
            [s * 18, 20]
          ]);
        }
        line([
          [-27, 23],
          [27, 23]
        ]);
      }
    },
    { roughness: 0.49, metalness: 0.17 }
  );
}
