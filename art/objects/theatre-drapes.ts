import { Matrix4 } from 'three';
import type { Builder } from '../../src/geometry';
import type { Pose, XYZ } from '../../src/objects/types';
import { finish } from '../era-craft';

const head = 6.42,
  tier = 1.25,
  pitch = 1.51,
  clothWidth = 1.545,
  flyCentre = 0.45;
const velvet = 'theatreFestoonVelvet',
  braid = 'theatreFestoonBraid',
  darkBraid = 'theatreFestoonCord',
  rope = 'theatreLiftRope';
const gunmetal = 'lanternGunmetal',
  gold = 'lanternEdge',
  iron = 'lanternIron';
const colors = ['#853046', '#963649', '#873147', '#9a394b'];
const matrix = new Matrix4();
const back = (column: number) => (column % 2 === 0 ? -1.26 : -1.4);
const centre = (column: number) => flyCentre + (column - 1.5) * pitch;

export function dressFly(a: Builder) {
  for (let i = 0; i < colors.length; i++) {
    const dye = a.canvasMat(
      velvet + i,
      128,
      160,
      (c, w, h) => {
        c.fillStyle = colors[i];
        c.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 2) {
          c.fillStyle = y % 6 ? 'rgba(54,10,26,.09)' : 'rgba(255,180,140,.04)';
          c.fillRect(0, y, w, 1);
        }
        for (let y = -20; y < h + 32; y += 40)
          for (let x = -16 + (y % 80 === 20 ? 0 : 16); x < w + 16; x += 32) {
            c.save();
            c.translate(x, y);
            c.strokeStyle = 'rgba(246,161,136,.13)';
            c.lineWidth = 1.3;
            c.beginPath();
            c.moveTo(0, -10);
            c.bezierCurveTo(-8, -2, -7, 0, 0, 5);
            c.bezierCurveTo(7, 0, 8, -2, 0, -10);
            c.moveTo(0, 10);
            c.bezierCurveTo(-13, 2, -10, -5, -6, -4);
            c.moveTo(0, 10);
            c.bezierCurveTo(13, 2, 10, -5, 6, -4);
            c.stroke();
            c.restore();
          }
      },
      { roughness: 0.94, side: a.T.DoubleSide }
    );
    dye.userData.glow = 0.17;
  }
  finish(a, braid, '#dfaa68', 0.34, 0.56, 0.33);
  finish(a, darkBraid, '#934658', 0.08, 0.85, 0.15);
  finish(a, rope, '#b9966e', 0.03, 0.9, 0.18);
}

function pleat(u: number, v: number) {
  return Math.sin(2 * Math.PI * (u * 6 + 0.25 * Math.sin(Math.PI * v) * Math.sin(Math.PI * u)));
}
function clothPoint(column: number, row: number, u: number, v: number): XYZ {
  const arch = Math.sin(Math.PI * u);
  const fullness = pleat(u, v);
  const loop = Math.sin(Math.PI * v),
    drape = Math.sin(Math.PI * (v + 0.13 * loop)) * arch;
  const hemSag = (0.095 + 0.028 * (column % 2)) * arch + 0.025 * Math.cos(4 * Math.PI * u);
  return [
    centre(column) + (u - 0.5) * clothWidth,
    head - (row + v) * tier - (row === 3 ? v : loop) * hemSag,
    back(column) +
      0.123 * fullness +
      0.126 * drape +
      0.065 * Math.sin(2 * Math.PI * v) * arch +
      0.018 * Math.cos(Math.PI * u)
  ];
}

function ribbon(
  a: Builder,
  columns: number,
  rings: number,
  sample: (u: number, v: number) => XYZ,
  material: string,
  pile = false
) {
  const vertices: number[] = [],
    uvs: number[] = [],
    tints: number[] = [],
    triangles: number[] = [];
  for (let y = 0; y <= rings; y++)
    for (let x = 0; x <= columns; x++) {
      const u = x / columns,
        v = y / rings;
      vertices.push(...sample(u, v));
      uvs.push(u, 1 - v);
      if (pile) {
        const crest = 0.5 + 0.5 * pleat(u, v),
          light = 0.46 + 0.72 * crest;
        tints.push(light, light * (0.91 + 0.09 * crest), light * (1.07 - 0.08 * crest));
      }
      if (x < columns && y < rings) {
        const k = y * (columns + 1) + x;
        triangles.push(k, k + columns + 1, k + 1, k + 1, k + columns + 1, k + columns + 2);
      }
    }
  const g = new a.T.BufferGeometry();
  g.setAttribute('position', new a.T.Float32BufferAttribute(vertices, 3));
  if (pile) g.setAttribute('color', new a.T.Float32BufferAttribute(tints, 3));
  g.setAttribute('uv', new a.T.Float32BufferAttribute(uvs, 2));
  g.setIndex(triangles);
  g.computeVertexNormals();
  a.mesh(g, material);
}

export function sewTier(a: Builder, row: number, column: number) {
  ribbon(a, 36, 8, (u, v) => clothPoint(column, row, u, v), velvet + column, true);
  const edge = row === 3 ? 0.014 : 0.009;
  ribbon(
    a,
    36,
    1,
    (u, v) => {
      const [x, y, z] = clothPoint(column, row, u, 0.997 - edge * (1 - v));
      return [x, y, z + 0.009];
    },
    row === 3 ? braid : darkBraid
  );
  for (const u of [0.058, 0.942]) {
    const x = centre(column) + (u - 0.5) * clothWidth,
      z = back(column) + 0.089;
    const top = head - row * tier,
      bottom = top - tier;
    a.rod([x, top, z], [x, bottom, z], 0.008, rope, 0.008, 6);
    a.torus(x, bottom + 0.055, z, 0.025, 0.006, braid);
  }
  if (row === 3) fringe(a, column);
}

function fringe(a: Builder, column: number) {
  const width = 1 / 56,
    points: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  for (let i = 0; i < 56; i++) {
    const u = (i + 0.5) * width,
      left = clothPoint(column, 3, u - width * 0.35, 1),
      right = clothPoint(column, 3, u + width * 0.35, 1);
    const [x, y, z] = clothPoint(column, 3, u, 1),
      length = 0.045 + 0.016 * (1 + Math.cos(i * 0.91)) * 0.5;
    points.push(
      left[0],
      left[1] + 0.021,
      left[2] + 0.008,
      right[0],
      right[1] + 0.021,
      right[2] + 0.008,
      x + 0.005,
      y - length,
      z + 0.014,
      x - 0.006,
      y - length * 0.98,
      z + 0.012
    );
    uv.push(0, 1, 1, 1, 1, 0, 0, 0);
    const n = i * 4;
    indices.push(n, n + 3, n + 1, n + 1, n + 3, n + 2);
  }
  const grain = new a.T.BufferGeometry();
  grain.setAttribute('position', new a.T.Float32BufferAttribute(points, 3));
  grain.setAttribute('uv', new a.T.Float32BufferAttribute(uv, 2));
  grain.setIndex(indices);
  grain.computeVertexNormals();
  a.mesh(grain, braid);
}

export function rigFly(a: Builder) {
  a.rod(
    [flyCentre - 3.12, head + 0.095, -1.32],
    [flyCentre + 3.12, head + 0.095, -1.32],
    0.054,
    gunmetal,
    0.054,
    10
  );
  for (let c = 0; c < 4; c++) {
    const z = back(c);
    for (const side of [-1, 1]) {
      const x = centre(c) + side * 0.69;
      a.rod([x, head + 0.16, z - 0.1], [x, head + 0.7, z - 0.13], 0.025, iron, 0.026, 7);
      a.rod([x, head + 0.67, z - 0.13], [x, head + 0.68, -2.94], 0.022, iron, 0.022, 7);
      a.torus(x, head + 0.08, z, 0.075, 0.019, gold, 0, Math.PI * 0.5);
    }
  }
  for (const side of [-1, 1]) {
    const x = flyCentre + side * 3.15;
    a.rod([x, head + 0.09, -1.33], [x, 1.29, -1.95], 0.012, rope, 0.012, 6);
    a.rod([x - side * 0.077, 1.32, -1.95], [x - side * 0.077, head + 0.06, -1.33], 0.012, rope, 0.012, 6);
    a.rod([x - 0.07, 1.32, -1.96], [x + 0.07, 1.32, -1.96], 0.049, iron, 0.049, 8);
  }
}

export function dressHem(a: Builder, column: number) {
  for (const u of [0.135, 0.5, 0.865]) {
    const [x, y, z] = clothPoint(column, 3, u, 1);
    a.rod([x, y + 0.031, z + 0.01], [x, y - 0.1, z + 0.022], 0.012, braid, 0.012, 6);
    a.ball(x, y - 0.104, z + 0.019, 0.03, 0.036, 0.027, gold, 7);
    a.cyl(x, y - 0.168, z + 0.02, 0.018, 0.041, 0.094, braid, 8);
  }
}

export function hangDrop(p: Pose, column: number, values: Float32Array) {
  let top = head;
  for (let row = 0; row < 4; row++) {
    const closed = values[row * 4 + column],
      open = 1 - closed;
    const ratio = 0.099 + 0.901 * closed,
      restTop = head - row * tier;
    matrix.makeScale(1, ratio, 1).setPosition(0, top - ratio * restTop, 0);
    p.matrix('festoon' + row + column, matrix);
    top -= tier * ratio;
    if (row === 3) p.shift('hem' + column, 0, top - (head - 4 * tier) + open * 0.085, 0);
  }
}
