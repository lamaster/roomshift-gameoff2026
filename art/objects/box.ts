import type { Builder } from '../../src/geometry';
import { random } from '../../src/materials';
import type { HouseObject, XYZ } from '../../src/objects/types';
import { casketStock, coil, eased, screw } from './cabinet-craft';
import { solid } from '../era-craft';
import { enamelIndices } from '../insignia';

const tau = Math.PI * 2;
const hinge: XYZ = [0, 0.226, -0.198];
const interior = 'keepsake-satin';
const brass = 'keepsake-polished';

function lidInlay(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const noise = random(39912);
  ctx.fillStyle = '#774436';
  ctx.fillRect(0, 0, w, h);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale((side * w) / 2, h / 2);
    for (let i = -95; i < 95; i++) {
      const z = i * 0.022;
      ctx.beginPath();
      ctx.moveTo(0, z);
      ctx.bezierCurveTo(0.24, z - 0.22 + 0.08 * Math.sin(i * 0.27), 0.62, z + 0.22, 0.98, z + 0.3);
      ctx.strokeStyle = i % 3 ? 'rgba(53,29,30,.26)' : 'rgba(222,152,90,.28)';
      ctx.lineWidth = 0.006 + noise() * 0.013;
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.strokeStyle = '#48302f';
  ctx.lineWidth = 6;
  ctx.strokeRect(11, 11, w - 22, h - 22);
  ctx.strokeStyle = '#c7a269';
  ctx.lineWidth = 1.3;
  ctx.strokeRect(11, 11, w - 22, h - 22);
  ctx.strokeStyle = '#b98d59';
  ctx.strokeRect(16, 16, w - 32, h - 32);
  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.scale(w / 256, h / 150);
  for (let n = 0; n < 8; n++) {
    ctx.save();
    ctx.rotate((n * Math.PI) / 4);
    ctx.fillStyle = n % 2 ? '#b38d63' : '#dfc69a';
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.bezierCurveTo(-5, -8, -7, -15, 0, n % 2 ? -21 : -29);
    ctx.bezierCurveTo(6, -16, 5, -8, 0, -3);
    ctx.fill();
    ctx.strokeStyle = '#6e4a3c';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, n % 2 ? -17 : -24);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#bf8c56';
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, tau);
  ctx.fill();
  ctx.restore();
}

function dial(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const x = w / 2,
    y = h / 2,
    r = Math.min(w, h) * 0.475;
  const g = ctx.createRadialGradient(x - r * 0.2, y - r * 0.25, 0.02 * r, x, y, r);
  g.addColorStop(0, '#f5ecd1');
  g.addColorStop(0.79, '#e6d5ac');
  g.addColorStop(1, '#ba9d67');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.translate(x, y);
  ctx.strokeStyle = '#5b4b3a';
  ctx.lineWidth = w * 0.007;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.945, 0, tau);
  ctx.stroke();
  for (let i = 0; i < 60; i++) {
    ctx.save();
    ctx.rotate((i * tau) / 60);
    ctx.fillStyle = '#5b4a3f';
    ctx.fillRect(-r * (i % 5 ? 0.006 : 0.012), -r * 0.9, r * (i % 5 ? 0.012 : 0.024), r * (i % 5 ? 0.035 : 0.071));
    ctx.restore();
  }
  enamelIndices(ctx, 0, 0, r * 0.72, '#41332f');
  ctx.fillStyle = '#49382d';
  for (const [angle, len] of [
    [-0.92, 0.49],
    [1.02, 0.67]
  ]) {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-r * 0.022, r * 0.12);
    ctx.lineTo(-r * 0.028, -len * r * 0.38);
    ctx.lineTo(-r * 0.047, -len * r * 0.54);
    ctx.lineTo(0, -len * r);
    ctx.lineTo(r * 0.046, -len * r * 0.54);
    ctx.lineTo(r * 0.026, -len * r * 0.38);
    ctx.lineTo(r * 0.022, r * 0.12);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#a47d40';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.047, 0, tau);
  ctx.fill();
}

function pocketWatch(a: Builder) {
  const x = 0.038,
    z = -0.014,
    y = 0.132,
    r = 0.126;
  a.ball(x, y - 0.014, z, r * 0.99, 0.021, r * 1.04, brass, 22);
  a.cyl(x, y + 0.006, z, r, r * 0.99, 0.023, brass, 30);
  const face = new a.T.CircleGeometry(r * 0.9, 40);
  a.mesh(face, 'keepsake-watch', x, y + 0.02, z, -Math.PI / 2);
  a.torus(x, y + 0.02, z, r * 0.927, 0.0055, 'gild', -Math.PI / 2);
  a.rod([x, y, z - r * 0.91], [x, y, z - r - 0.028], 0.012, brass, 0.012, 12);
  a.rod([x, y, z - r - 0.013], [x, y, z - r - 0.035], 0.024, 'gild', 0.022, 14);
  for (let i = -1; i <= 1; i++)
    a.rod([x, y, z - r - 0.022 + i * 0.005], [x, y, z - r - 0.02 + i * 0.005], 0.025, brass, 0.025, 14);
  a.torus(x, y + 0.003, z - r - 0.04, 0.03, 0.0044, brass, -Math.PI / 2);
  const link = new a.T.TorusGeometry(0.011, 0.0024, 4, 14);
  for (let i = 0; i < 12; i++) {
    const t = i / 11,
      px = x - 0.027 - 0.18 * t,
      pz = z - r - 0.036 + 0.058 * Math.sin(t * Math.PI * 0.96);
    a.mesh(link, 'gild', px, y - 0.004 - 0.022 * t, pz, -Math.PI / 2 + (i % 2) * 0.85, 0, -0.15);
  }
}
function quilt(c: CanvasRenderingContext2D, w: number, h: number) {
  const dye = c.createLinearGradient(0, 0, w, h);
  dye.addColorStop(0, '#713849');
  dye.addColorStop(0.46, '#753346');
  dye.addColorStop(1, '#492536');
  c.fillStyle = dye;
  c.fillRect(0, 0, w, h);
  const dx = w / 4,
    dy = h / 3;
  c.lineJoin = 'round';
  for (let j = -1; j <= 4; j++)
    for (let i = -1; i <= 4; i++) {
      const x = (i + (j % 2) * 0.5) * dx,
        y = dy * j;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(x, y);
        c.bezierCurveTo(
          x + side * dx * 0.22,
          y + dy * 0.24,
          x + side * dx * 0.36,
          y + dy * 0.71,
          x + side * dx * 0.5,
          y + dy
        );
        c.strokeStyle = 'rgba(31,14,27,.62)';
        c.lineWidth = 2.5;
        c.stroke();
        c.save();
        c.translate(side * 2.1, -1.6);
        c.beginPath();
        c.moveTo(x, y + 2);
        c.quadraticCurveTo(x + side * dx * 0.24, y + dy * 0.4, x + side * dx * 0.47, y + dy * 0.91);
        c.strokeStyle = 'rgba(208,130,133,.38)';
        c.lineWidth = 1.5;
        c.stroke();
        c.restore();
      }
      c.fillStyle = '#421d30';
      c.beginPath();
      c.ellipse(x, y, 3.3, 2.5, 0.2, 0, tau);
      c.fill();
      c.fillStyle = '#ad6973';
      c.fillRect(x - 0.9, y - 1.2, 1.5, 0.9);
    }
  c.strokeStyle = '#b07876';
  c.lineWidth = 2;
  c.strokeRect(3, 3, w - 6, h - 6);
}
export const box: HouseObject = {
  id: 'box',
  room: 'study',
  name: ['Шкатулка Веспера', 'Vesper’s Keepsake Box'],
  goal: [
    'Сдвиньте латунную защёлку вправо, чтобы открыть шкатулку.',
    'Slide the brass catch to the right to open the box.'
  ],
  success: ['На бархате лежат карманные часы.', 'A pocket watch rests on the velvet.'],
  origin: [-1.65, -2.314, -0.865],
  yaw: 0.025,
  eye: [0.185, 1.01, 1.0],
  look: [0, 0.255, -0.024],
  width: 1.17,
  height: 0.85,
  voice: 'wood',
  latches: true,
  controls: [
    {
      id: 'catch',
      label: ['Латунная защёлка', 'Brass catch'],
      point: [-0.027, 0.17, 0.252],
      axis: [1, 0, 0],
      step: 0.158,
      min: 0,
      max: 1,
      start: 0,
      goal: 1,
      voice: 'metal'
    }
  ],
  build({ a, part, face }) {
    a.material(brass, { color: 0xd0a45d, metalness: 0.73, roughness: 0.29 }).userData.spec = 0.85;
    a.canvasMat('keepsake-lid', 384, 224, lidInlay, { roughness: 0.44 });
    a.canvasMat('keepsake-watch', 192, 192, dial, { roughness: 0.28 });
    a.canvasMat('keepsake-quilt', 256, 144, quilt, { roughness: 0.94 });
    a.canvasMat(
      interior,
      160,
      128,
      (c, w, h) => {
        const rand = random(3742);
        const g = c.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#452939');
        g.addColorStop(0.28, '#783849');
        g.addColorStop(0.58, '#633146');
        g.addColorStop(1, '#492534');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 540; i++) {
          c.fillStyle = i % 2 ? 'rgba(218,158,143,.14)' : 'rgba(40,19,36,.20)';
          c.fillRect(rand() * w, rand() * h, 0.6 + rand() * 2.5, 0.65);
        }
      },
      { roughness: 0.93 }
    );
    part('base', () => {
      for (const x of [-0.259, 0.259])
        for (const z of [-0.128, 0.128]) {
          a.lathe(
            x,
            0.001,
            z,
            [
              [0, 0],
              [0.035, 0],
              [0.039, 0.007],
              [0.033, 0.02],
              [0.021, 0.029],
              [0.036, 0.037],
              [0.039, 0.047],
              [0, 0.047]
            ],
            'ebony',
            12
          );
        }
      casketStock(
        a,
        [
          [0.038, 0.644, 0.36, 0.038],
          [0.046, 0.689, 0.404, 0.043],
          [0.062, 0.695, 0.409, 0.046],
          [0.075, 0.654, 0.38, 0.038]
        ],
        'walnut',
        true,
        false
      );
      casketStock(
        a,
        [
          [0.062, 0.694, 0.407, 0.045],
          [0.065, 0.694, 0.407, 0.045],
          [0.069, 0.681, 0.396, 0.043]
        ],
        'gild'
      );
      casketStock(
        a,
        [
          [0.074, 0.655, 0.381, 0.039],
          [0.1, 0.644, 0.366, 0.043],
          [0.175, 0.665, 0.393, 0.05],
          [0.206, 0.691, 0.407, 0.047],
          [0.219, 0.687, 0.404, 0.041],
          [0.221, 0.639, 0.356, 0.032],
          [0.113, 0.612, 0.333, 0.037],
          [0.088, 0.58, 0.31, 0.036]
        ],
        'woodgrain',
        false,
        true
      );
      casketStock(
        a,
        [
          [0.112, 0.611, 0.331, 0.039],
          [0.217, 0.639, 0.355, 0.031]
        ],
        interior
      );
      a.mesh(new a.T.SphereGeometry(1, 28, 13), interior, 0, 0.08, 0, 0, 0, 0, 0.314, 0.037, 0.165);
      pocketWatch(a);
      for (const x of [-0.252, 0.252]) {
        a.rod([x - 0.045, 0.226, -0.202], [x + 0.045, 0.226, -0.202], 0.013, brass, 0.013, 12);
        a.box(x, 0.204, -0.201, 0.061, 0.037, 0.008, 'brass');
        const side = Math.sign(x),
          start = x - side * 0.071,
          links: XYZ[] = [];
        for (let i = 0; i <= 30; i++) {
          const t = i / 30,
            angle = t * 4 * tau;
          links.push([
            start + side * 0.042 * t,
            0.226 + Math.cos(angle) * 0.014,
            -0.202 + Math.sin(angle) * 0.014
          ]);
        }
        coil(a, links, 0.0031, 'brass');
        a.rod([start, 0.24, -0.202], [start, 0.213, -0.184], 0.0028, 'brass');
      }
      const escut: [number, number][] = [
        [-0.212, 0.163],
        [-0.185, 0.133],
        [-0.113, 0.121],
        [0.009, 0.133],
        [0.177, 0.125],
        [0.247, 0.143],
        [0.267, 0.169],
        [0.242, 0.193],
        [0.173, 0.203],
        [0.041, 0.191],
        [-0.118, 0.202],
        [-0.186, 0.196]
      ];
      solid(a, escut, 0.195, 0.01, 'brass');
      for (const [x, y] of [
        [-0.18, 0.166],
        [0.231, 0.164]
      ])
        screw(a, [x, y, 0.21], 0.009, 'gild', x);
      a.box(0.083, 0.162, 0.21, 0.26, 0.038, 0.011, 'ebony');
      for (const x of [0.047, 0.197]) {
        a.box(x, 0.158, 0.22, 0.032, 0.058, 0.028, 'gild');
        a.torus(x, 0.168, 0.229, 0.017, 0.0047, brass, 0, Math.PI / 2);
      }
    });
    part('lid', () => {
      casketStock(
        a,
        [
          [0.221, 0.693, 0.407, 0.045],
          [0.226, 0.7, 0.41, 0.045],
          [0.242, 0.686, 0.397, 0.041],
          [0.26, 0.658, 0.376, 0.037],
          [0.281, 0.59, 0.313, 0.033],
          [0.287, 0.568, 0.287, 0.03]
        ],
        'panelwood',
        true,
        true
      );
      casketStock(
        a,
        [
          [0.226, 0.701, 0.411, 0.045],
          [0.231, 0.7, 0.41, 0.045]
        ],
        'gild'
      );
      face([0, 0.2877, 0], 0.53, 0.257, 'keepsake-lid', [-Math.PI / 2, 0, 0]);
      a.box(0, 0.218, 0, 0.59, 0.005, 0.32, interior);
      face([0, 0.214, 0], 0.573, 0.298, 'keepsake-quilt', [Math.PI / 2, 0, 0]);
      for (const x of [-0.252, 0.252]) {
        a.rod([x - 0.019, 0.226, -0.2], [x + 0.019, 0.226, -0.2], 0.015, 'gild', 0.015, 12);
        const pin = x - Math.sign(x) * 0.029;
        a.rod([pin, 0.24, -0.202], [pin, 0.219, -0.172], 0.0028, 'brass');
      }
      solid(
        a,
        [
          [-0.159, 0.249],
          [-0.072, 0.249],
          [-0.088, 0.225],
          [-0.091, 0.181],
          [-0.102, 0.154],
          [-0.133, 0.154],
          [-0.143, 0.181],
          [-0.145, 0.223]
        ],
        0.206,
        0.02,
        brass
      );
      a.torus(-0.117, 0.168, 0.232, 0.018, 0.005, brass, 0, Math.PI / 2);
      screw(a, [-0.115, 0.235, 0.23], 0.007, 'gild', 0.8);
    });
    part('catch', () => {
      a.rod([-0.198, 0.168, 0.232], [0.18, 0.168, 0.232], 0.0115, brass, 0.0115, 14);
      a.rod([-0.212, 0.168, 0.232], [-0.198, 0.168, 0.232], 0.007, brass, 0.012, 12);
      a.rod([-0.027, 0.171, 0.232], [-0.027, 0.175, 0.264], 0.021, brass, 0.023, 12);
      a.ball(-0.027, 0.175, 0.273, 0.055, 0.045, 0.021, 'gild', 18);
      a.ball(-0.027, 0.175, 0.286, 0.04, 0.031, 0.013, brass, 18);
      for (let i = -2; i <= 2; i++)
        a.box(-0.027 + i * 0.01, 0.175, 0.297, 0.0023, 0.035 - 0.002 * Math.abs(i), 0.002, 'brass');
    });
  },
  pose(p) {
    p.turn('lid', hinge, [1, 0, 0], -1.63 * eased(p.done));
  }
};
