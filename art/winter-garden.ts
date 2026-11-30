import { roofRibs } from '../src/window-design';
import * as T from 'three';
import type { Builder } from '../src/geometry';
import { random } from '../src/materials';

type Brush = CanvasRenderingContext2D;
type Pair = [number, number];
const tau = Math.PI * 2,
  floor = -3.6,
  up = new T.Vector3(0, 1, 0);
const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
const polar = (angle: number) => v(Math.cos(angle), 0, Math.sin(angle));

function botanicalLeaf(
  c: Brush,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  color: string
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(-width, -length * 0.27, -width * 0.58, -length * 0.75, 0, -length);
  c.bezierCurveTo(width * 0.62, -length * 0.69, width, -length * 0.27, 0, 0);
  c.fillStyle = color;
  c.fill();
  c.restore();
}
function disk(c: Brush, x: number, y: number, r: number, color: string) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function encaustic(c: Brush, w: number, h: number) {
  const rng = random(1864),
    size = 61,
    half = size * 0.5;
  c.fillStyle = '#6e6351';
  c.fillRect(0, 0, w, h);
  c.save();
  c.translate(w * 0.5, h * 0.5);
  c.rotate(Math.PI / 4);
  const clays = ['#b77d55', '#c09165', '#ae7751', '#be8e64', '#ae7b54'],
    cream = ['#d1bd8b', '#bda77d', '#cdb486'];
  for (let j = -12; j <= 12; j++)
    for (let i = -12; i <= 12; i++) {
      const x = i * size,
        y = j * size,
        cut = 11.5,
        alternate = (i + j) & 1;
      const corners: Pair[] = [
        [-half + cut, -half],
        [half - cut, -half],
        [half, -half + cut],
        [half, half - cut],
        [half - cut, half],
        [-half + cut, half],
        [-half, half - cut],
        [-half, -half + cut]
      ];
      c.beginPath();
      corners.forEach(([px, py], k) => (k ? c.lineTo(x + px, y + py) : c.moveTo(x + px, y + py)));
      c.closePath();
      c.fillStyle = alternate ? clays[Math.floor(rng() * clays.length)] : cream[Math.floor(rng() * cream.length)];
      c.fill();
      c.strokeStyle = '#806c54';
      c.lineWidth = 1.5;
      c.stroke();
      c.save();
      c.translate(x, y);
      for (let k = 0; k < 4; k++) {
        c.rotate(Math.PI / 2);
        botanicalLeaf(c, 0, -2, 0, alternate ? 13 : 18, alternate ? 4.3 : 5, alternate ? '#744f3c' : '#785752');
        if (!alternate) botanicalLeaf(c, 0, -10, 0, 9, 2.1, '#9d8053');
      }
      disk(c, 0, 0, alternate ? 2 : 3, alternate ? '#d2a675' : '#92583e');
      c.restore();
      c.beginPath();
      c.moveTo(x + half - cut + 1, y + half);
      c.lineTo(x + half, y + half - cut + 1);
      c.lineTo(x + half + cut - 1, y + half);
      c.lineTo(x + half, y + half + cut - 1);
      c.closePath();
      c.fillStyle = '#53475a';
      c.fill();
      disk(c, x + half, y + half, 2.4, '#c6a66f');
    }
  c.restore();
  for (const [n, b, col] of [
    [6, 12, '#836849'],
    [15, 8, '#4a3f50'],
    [21, 3, '#c1ae7f'],
    [30, 13, '#9d694b'],
    [41, 5, '#5a4c57'],
    [45, 2, '#d2bd90']
  ] as [number, number, string][]) {
    c.lineWidth = b;
    c.strokeStyle = col;
    c.strokeRect(n, n, w - n * 2, h - n * 2);
  }
  for (let k = 36; k < w - 28; k += 19) {
    for (const s of [29, w - 29]) {
      disk(c, k, s, 2.1, '#dbc28d');
      disk(c, s, k, 2.1, '#dbc28d');
    }
  }
  for (let i = 0; i < 12000; i++) {
    c.fillStyle = i % 3 ? 'rgba(67,44,35,.10)' : 'rgba(242,216,173,.17)';
    c.fillRect(rng() * w, rng() * h, 1 + rng(), 1);
  }
}
function ceramicWall(c: Brush, w: number, h: number) {
  const rng = random(1892),
    tiles = ['#9a8e9a', '#aba0a8', '#9a8d97', '#8a7e90', '#a597a0'];
  c.fillStyle = '#72677a';
  c.fillRect(0, 0, w, h);
  for (let j = 0; j < 21; j++)
    for (let i = -1; i < 11; i++) {
      const x = (i + (j % 2) * 0.5) * 76,
        y = j * 32;
      c.fillStyle = tiles[Math.floor(rng() * tiles.length)];
      c.fillRect(x + 1, y + 1, 74, 30);
      c.fillStyle = 'rgba(235,223,222,.17)';
      c.fillRect(x + 2, y + 2, 71, 1);
      c.fillStyle = 'rgba(58,47,61,.12)';
      c.fillRect(x + 2, y + 29, 71, 1);
      for (let k = 0; k < 4; k++) {
        c.strokeStyle = 'rgba(224,213,221,.085)';
        c.lineWidth = 1 + rng();
        c.beginPath();
        c.moveTo(x + 8 + rng() * 13, y + 3 + rng() * 21);
        c.bezierCurveTo(x + 32, y + rng() * 25, x + 40, y + rng() * 28, x + 65, y + 4 + rng() * 22);
        c.stroke();
      }
    }
  for (const y of [81, 476]) {
    c.fillStyle = '#685868';
    c.fillRect(0, y, w, 15);
    c.fillStyle = '#b7a981';
    c.fillRect(0, y + 1, w, 2);
    c.fillRect(0, y + 12, w, 1);
    for (let x = 0; x < w; x += 22) {
      botanicalLeaf(c, x, y + 10, 0.87, 9, 2.7, '#b4a3a5');
      botanicalLeaf(c, x + 7, y + 10, -0.7, 6, 1.8, '#ceb683');
    }
  }
}
function orangeryGlass(c: Brush, w: number, h: number) {
  const rng = random(1872),
    g = c.createLinearGradient(0, 0, w, 0);
  for (const [t, col] of [
    [0, '#929ab0'],
    [0.18, '#9da5ba'],
    [0.49, '#bac2d2'],
    [0.74, '#8c9ab4'],
    [1, '#7e8fa7']
  ] as [number, string][])
    g.addColorStop(t, col);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 430; i++) {
    const x = rng() * w,
      y = rng() * h,
      l = 8 + rng() * 64;
    c.strokeStyle = i % 3 ? 'rgba(228,229,235,.11)' : 'rgba(67,83,108,.09)';
    c.lineWidth = 0.6 + rng() * 2.5;
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + l * 0.23, y + 1.8, x + l * 0.7, y + 2.3, x + l, y + 1);
    c.stroke();
  }
  for (let i = 0; i < 550; i++) {
    const x = rng() * w,
      y = rng() * h;
    disk(c, x, y, 0.65 + rng() * 1.1, 'rgba(229,231,240,.27)');
  }
}
function botanicalMosaic(c: Brush, w: number, h: number) {
  const rng = random(1855),
    g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#444465');
  g.addColorStop(0.42, '#99898f');
  g.addColorStop(0.74, '#c9a58b');
  g.addColorStop(1, '#705866');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const cx = w * 0.49,
    cy = h * 0.38,
    r = w * 0.265;
  for (let k = 0; k < 32; k++) {
    const t = (k * tau) / 32;
    c.beginPath();
    c.moveTo(cx + Math.cos(t) * r * 0.75, cy + Math.sin(t) * r * 0.75);
    c.lineTo(cx + Math.cos(t + 0.038) * r * 1.51, cy + Math.sin(t + 0.038) * r * 1.51);
    c.lineTo(cx + Math.cos(t + 0.083) * r * 0.95, cy + Math.sin(t + 0.083) * r * 0.95);
    c.fillStyle = k % 2 ? 'rgba(205,183,119,.29)' : 'rgba(229,203,135,.31)';
    c.fill();
  }
  disk(c, cx, cy, r * 1.022, '#88736b');
  disk(c, cx, cy, r, '#b9a274');
  disk(c, cx, cy, r * 0.979, '#d8bf86');
  for (let k = 0; k < 7; k++) {
    c.save();
    c.beginPath();
    c.arc(cx, cy, r * 0.971, 0, tau);
    c.clip();
    c.fillStyle = k % 2 ? 'rgba(159,138,99,.19)' : 'rgba(255,226,165,.29)';
    const y = cy - r * 0.8 + k * r * 0.267;
    c.beginPath();
    c.moveTo(cx - r, y + 3);
    c.bezierCurveTo(cx - r * 0.26, y - 12, cx + r * 0.3, y + 3, cx + r, y - 4);
    c.lineTo(cx + r, y + 5);
    c.bezierCurveTo(cx + r * 0.2, y + 2, cx - r * 0.45, y - 3, cx - r, y + 12);
    c.fill();
    c.restore();
  }
  for (const f of [1, -1]) {
    c.save();
    if (f < 0) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    for (let i = 0; i < 14; i++) {
      const x = 18 + i * 11,
        y = h * (0.86 + rng() * 0.17),
        hei = h * (0.15 + rng() * 0.43),
        lean = (i - 5) * 0.023;
      c.save();
      c.translate(x, y);
      c.rotate(lean);
      c.strokeStyle = i % 2 ? '#705561' : '#917374';
      c.lineWidth = 2 + rng() * 1.4;
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-12, -hei * 0.51, 4, -hei * 0.68, 2, -hei);
      c.stroke();
      botanicalLeaf(c, -1, -hei * 0.12, -0.41, hei * 0.6, 7, i % 2 ? '#977774' : '#775568');
      botanicalLeaf(c, -4, -hei * 0.3, 0.39, hei * 0.4, 6, '#a4806c');
      if (i % 3 === 1) {
        for (const [a, col] of [
          [-0.89, '#866476'],
          [0.89, '#957482'],
          [0, '#bca087']
        ] as [number, string][]) {
          botanicalLeaf(c, 2, -hei, a, 18, 7, col);
        }
        disk(c, 2, -hei, 3.4, '#c4a364');
      } else if (i % 3 === 0) {
        c.strokeStyle = '#8d7252';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(2, -hei);
        c.lineTo(1, -hei + 16);
        c.stroke();
      }
      c.restore();
    }
    c.restore();
  }
  for (const [x, y, s] of [
    [0.38, 0.4, 1.2],
    [0.64, 0.27, 0.65],
    [0.56, 0.435, 0.78]
  ]) {
    c.save();
    c.translate(x * w, y * h);
    c.scale(s, s);
    c.beginPath();
    c.moveTo(-16, -4);
    c.quadraticCurveTo(-6, -5, 0, 2);
    c.quadraticCurveTo(6, -7, 15, -6);
    c.quadraticCurveTo(7, -3, 1, 6);
    c.quadraticCurveTo(-6, 0, -16, -4);
    c.fillStyle = '#655563';
    c.fill();
    c.restore();
  }
  for (let y = 0; y < h; y += 8) {
    for (let x = -(Math.floor(y / 8) % 2) * 4; x < w; x += 9) {
      const tone = rng();
      c.fillStyle = tone > 0.48 ? 'rgba(238,218,164,.06)' : 'rgba(51,39,60,.08)';
      c.fillRect(x + 0.4, y + 0.4, 8, 7);
    }
    c.fillStyle = 'rgba(72,56,68,.17)';
    c.fillRect(0, y, w, 0.8);
  }
  c.strokeStyle = 'rgba(79,63,71,.33)';
  c.lineWidth = 1.4;
  for (let x = 0; x < w; x += w / 8) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, h);
    c.stroke();
  }
  for (let y = 0; y < h; y += h / 8) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(w, y);
    c.stroke();
  }
}
function leafVeins(c: Brush, w: number, h: number) {
  c.fillStyle = '#d6ced0';
  c.fillRect(0, 0, w, h);
  const grad = c.createLinearGradient(0, 0, w, 0);
  for (const [t, col] of [
    [0, '#c2b8b6'],
    [0.4, '#e6d7cd'],
    [0.5, '#eee2d2'],
    [0.57, '#cbbfba'],
    [1, '#d2c5c4']
  ] as [number, string][])
    grad.addColorStop(t, col);
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);
  c.lineWidth = 1.12;
  for (let y = -15; y < h + 14; y += 13)
    for (const side of [-1, 1]) {
      c.strokeStyle = 'rgba(153,122,128,.52)';
      c.beginPath();
      c.moveTo(w * 0.5, y + 12);
      c.quadraticCurveTo(w * (0.5 + 0.15 * side), y + 7, w * (0.5 + 0.47 * side), y - 6);
      c.stroke();
    }
}
function lilyWater(c: Brush, w: number, h: number) {
  const rng = random(1851),
    cx = w * 0.5,
    cy = h * 0.5,
    g = c.createRadialGradient(cx * 0.77, cy * 0.68, 3, cx, cy, w * 0.57);
  g.addColorStop(0, '#78859e');
  g.addColorStop(0.45, '#647490');
  g.addColorStop(1, '#38425b');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let j = 0; j < 165; j++) {
    const x = rng() * w,
      y = rng() * h;
    c.strokeStyle = j % 3 ? 'rgba(183,189,204,.42)' : 'rgba(54,61,85,.55)';
    c.lineWidth = 0.6 + rng();
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 5 + rng() * 7, y - 1.5, x + 10 + rng() * 13, y + 0.6);
    c.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const x = w * (0.15 + i * 0.22);
    c.strokeStyle = 'rgba(63,66,88,.42)';
    c.lineWidth = 2.7;
    c.beginPath();
    c.moveTo(x, h);
    c.bezierCurveTo(x - 12, h * 0.71, x + 16, h * 0.28, x - 18, 0);
    c.stroke();
  }
}
export function gardenSurfaces(a: Builder): void {
  a.mats.set('silk', a.canvasMat('gardenGlazedWalls', 760, 640, ceramicWall, { roughness: 0.64 }));
  a.mats.set('parquet', a.canvasMat('gardenMintonPavement', 792, 792, encaustic, { roughness: 0.67 }));
  a.mats.set('panelwood', a.material('gardenDarkPanels', { color: '#5d4b56', roughness: 0.62 }));
  a.mats.set('plaster', a.material('gardenCornice', { color: '#ac9c9f' }));
  a.mats.set('plasterDark', a.material('gardenFrieze', { color: '#7b6e80' }));
  a.canvasMat('gardenRoofGlass', 512, 432, orangeryGlass, {
    emissive: '#abbad1',
    emissiveIntensity: 0.86
  }).userData.spec = 0.4;
  a.canvasMat('gardenCeramicScene', 580, 520, botanicalMosaic, { roughness: 0.57 }).userData.spec = 0.22;
  a.canvasMat('gardenLeaf', 84, 160, leafVeins, { side: T.DoubleSide, roughness: 0.68 }).userData.spec = 0.16;
  a.canvasMat('gardenWater', 236, 236, lilyWater, { roughness: 0.37 }).userData.spec = 0.7;
  a.material('gardenPetal', { color: '#fff8f1', side: T.DoubleSide, roughness: 0.69 });
  a.material('gardenGlassEdge', { color: '#b5bfd0', roughness: 0.23, metalness: 0.24 }).userData.spec = 0.58;
  for (const [key, color, spec] of [
    ['gardenIron', '#453d4e', 0.37],
    ['gardenIronLip', '#938189', 0.41],
    ['gardenBronze', '#9e7055', 0.54],
    ['gardenPatina', '#744c43', 0.44],
    ['gardenBrass', '#bc9962', 0.6],
    ['gardenStone', '#b5a584', 0.19],
    ['gardenLightStone', '#c7b695', 0.22],
    ['gardenTerra', '#ad6a4b', 0.14],
    ['gardenPotLip', '#d29768', 0.25],
    ['gardenSoil', '#4d4433', 0.03],
    ['gardenStalk', '#967951', 0.16],
    ['gardenRachis', '#8e6e50', 0.15],
    ['gardenBark', '#877455', 0.12],
    ['gardenCork', '#a18a64', 0.12],
    ['gardenWoodCut', '#bfa979', 0.1],
    ['gardenLeafCut', '#c3a78a', 0.12],
    ['gardenBird', '#957d74', 0.55],
    ['gardenWing', '#75635f', 0.43],
    ['gardenFlower', '#dfc2c4', 0.19],
    ['gardenPollen', '#d9a04b', 0.22],
    ['gardenOrange', '#e69235', 0.23]
  ] as [string, string, number][]) {
    a.material(key, { color, roughness: 1 - spec * 0.74 }).userData.spec = spec;
  }
  a.material('gardenOpal', { color: '#ffdea5', emissive: '#efbc7e', emissiveIntensity: 1.55 }).userData.spec = 0.4;
}

type Surface = { p: number[]; uv: number[]; tint: number[]; index: number[] };
const surface = (): Surface => ({ p: [], uv: [], tint: [], index: [] });
const white = new T.Color(0xffffff);
function vertex(s: Surface, p: T.Vector3, u: number, w: number, tint = white, brightness = 1) {
  const id = s.p.length / 3;
  s.p.push(p.x, p.y, p.z);
  s.uv.push(u, w);
  s.tint.push(tint.r * brightness, tint.g * brightness, tint.b * brightness);
  return id;
}
function quad(s: Surface, i: number, j: number, k: number, l: number) {
  s.index.push(i, j, k, i, k, l);
}
function submit(a: Builder, s: Surface, mat: string, closed: boolean, cut?: string) {
  if (!s.index.length) return;
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(s.p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(s.uv, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(s.tint, 3));
  g.setIndex(s.index);
  g.computeVertexNormals();
  a.add(g, mat, new T.Matrix4(), closed);
  if (cut) a.parts[a.parts.length - 1].cutMaterial = a.mats.get(cut);
}
function sectioned(s: Surface, path: T.Vector3[], section: Pair[], widths: number[], reference?: T.Vector3) {
  let across = reference?.clone();
  const n = section.length,
    b = s.p.length / 3;
  for (let j = 0; j < path.length; j++) {
    const dir = path[Math.min(path.length - 1, j + 1)]
      .clone()
      .sub(path[Math.max(0, j - 1)])
      .normalize();
    if (!across) across = Math.abs(dir.z) < 0.87 ? v(0, 0, 1) : v(1, 0, 0);
    across.addScaledVector(dir, -across.dot(dir)).normalize();
    const depth = dir.clone().cross(across);
    for (let k = 0; k < n; k++)
      vertex(
        s,
        path[j]
          .clone()
          .addScaledVector(across, section[k][0] * widths[j])
          .addScaledVector(depth, section[k][1] * widths[j]),
        k / n,
        j / (path.length - 1)
      );
    if (j) {
      const row = b + (j - 1) * n;
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        quad(s, row + i, row + k, row + n + k, row + n + i);
      }
    }
  }
  const end = b + n * (path.length - 1);
  const faces = T.ShapeUtils.triangulateShape(
    section.map(([x, y]) => new T.Vector2(x, y)),
    []
  );
  for (const [a, c, d] of faces) s.index.push(b + a, b + d, b + c, end + a, end + c, end + d);
}
const roundSections = new Map<number, Pair[]>();
function tube(s: Surface, pts: T.Vector3[], radii: number[], count = 7) {
  if (!roundSections.has(count))
    roundSections.set(
      count,
      Array.from({ length: count }, (_, i): Pair => [Math.cos((i * tau) / count), Math.sin((i * tau) / count)])
    );
  sectioned(s, pts, roundSections.get(count)!, radii);
}
function finished(a: Builder, cut: string) {
  a.parts[a.parts.length - 1].cutMaterial = a.mats.get(cut);
}
function vault(theta: number, z: number, offset = 0) {
  const dx = -Math.cos(theta),
    dy = Math.sin(theta);
  return v(3.455 * dx + dx * offset, 1.73 + 1.65 * dy + dy * offset, z);
}
function glasshouse(a: Builder) {
  const iron = surface(),
    glass = surface(),
    brass = surface(),
    columns = surface();
  const ribSection: Pair[] = [
    [-0.069, -0.078],
    [0.069, -0.078],
    [0.069, -0.047],
    [0.018, -0.047],
    [0.018, 0.041],
    [0.069, 0.041],
    [0.069, 0.074],
    [-0.069, 0.074],
    [-0.069, 0.041],
    [-0.018, 0.041],
    [-0.018, -0.047],
    [-0.069, -0.047]
  ];
  const spans = roofRibs.total,
    roofZ = [-3.54, 3.54];
  for (const skin of [0, 1])
    for (let j = 0; j <= spans; j++)
      for (let k = 0; k < 2; k++)
        vertex(glass, vault((Math.PI * j) / spans, roofZ[k], skin * 0.023), j / spans, k);
  const n = (spans + 1) * 2;
  for (let j = 0; j < spans; j++) {
    if (j >= roofRibs.first && j < roofRibs.last) continue;
    const i = j * 2;
    quad(glass, i, i + 2, i + 3, i + 1);
    quad(glass, n + i + 1, n + i + 3, n + i + 2, n + i);
    quad(glass, i + 2, i, n + i, n + i + 2);
    quad(glass, i + 1, i + 3, n + i + 3, n + i + 1);
  }
  quad(glass, 0, 1, n + 1, n);
  quad(glass, n - 1, n - 2, n * 2 - 2, n * 2 - 1);
  a.cast = 0;
  submit(a, glass, 'gardenRoofGlass', true, 'gardenIronLip');
  a.cast = 1;
  const crest = v(0, 0, 1);
  for (const z of [-3.43, -1.69, 0.08, 1.79, 3.43]) {
    const curve = Array.from({ length: 21 }, (_, i) => vault((Math.PI * i) / 20, z, -0.092));
    sectioned(
      iron,
      curve,
      ribSection,
      curve.map(() => 1),
      crest
    );
    for (const sign of [-1, 1]) {
      const pts = [
        v(sign * 3.391, 1.03, z),
        v(sign * 3.38, 1.4, z),
        v(sign * 3.27, 1.75, z),
        v(sign * 3.07, 1.95, z),
        v(sign * 2.77, 2.09, z),
        v(sign * 2.56, 2.19, z),
        v(sign * 2.43, 2.39, z),
        v(sign * 2.4, 2.838, z)
      ];
      tube(iron, pts, [0.048, 0.053, 0.05, 0.044, 0.042, 0.039, 0.034, 0.031], 7);
      const scroll = [
        v(sign * 3.3, 1.53, z),
        v(sign * 3.12, 1.74, z),
        v(sign * 2.99, 1.82, z),
        v(sign * 2.87, 1.84, z),
        v(sign * 2.82, 1.9, z),
        v(sign * 2.85, 1.966, z),
        v(sign * 2.91, 1.97, z)
      ];
      tube(
        brass,
        scroll,
        scroll.map(() => 0.022),
        6
      );
    }
  }
  for (let i = 0; i <= 14; i++) {
    const theta = (Math.PI * i) / 14,
      p = vault(theta, 0, -0.026);
    a.box(
      p.x,
      p.y,
      0,
      i === 0 || i === 14 ? 0.082 : 0.041,
      0.053,
      7.04,
      'gardenIron',
      0,
      0,
      Math.atan2(1.65 * Math.cos(theta), 3.455 * Math.sin(theta))
    );
    finished(a, 'gardenIronLip');
  }
  for (const x of [-3.44, 3.44]) {
    a.box(x, 1.712, 0, 0.16, 0.145, 7.05, 'gardenIron');
    a.box(x, 1.625, 0, 0.181, 0.038, 7.06, 'gardenIronLip');
    const posts = x > 0 ? [-3.4, -2.68, 0.01, 2.45, 3.4] : [-3.39, -1.72, 1.84, 3.39];
    for (const z of posts) {
      a.box(x, -2.88, z, 0.25, 1.42, 0.268, 'gardenIron');
      a.box(x, -2.2, z, 0.275, 0.114, 0.287, 'gardenIronLip');
      tube(
        columns,
        [
          v(x, -2.166, z),
          v(x, -2.06, z),
          v(x, -1.97, z),
          v(x, 1.32, z),
          v(x, 1.43, z),
          v(x, 1.5, z),
          v(x, 1.64, z)
        ],
        [0.133, 0.126, 0.072, 0.068, 0.119, 0.136, 0.123],
        10
      );
      a.box(x, 1.588, z, 0.262, 0.13, 0.276, 'gardenIron');
      a.box(x, 1.509, z, 0.247, 0.027, 0.24, 'gardenBrass');
    }
  }
  submit(a, iron, 'gardenIron', true, 'gardenIronLip');
  submit(a, columns, 'gardenIron', true, 'gardenIronLip');
  a.cast = 0;
  submit(a, brass, 'gardenIronLip', true, 'gardenBrass');
  a.cast = 1;
}
function lunette(a: Builder) {
  const w = 1.68,
    low = -2.12,
    spring = -0.03,
    ry = 1.77,
    path: Pair[] = [
      [-w, low],
      [w, low]
    ];
  for (let i = 0; i <= 36; i++) {
    const t = (Math.PI * i) / 36;
    path.push([w * Math.cos(t), spring + ry * Math.sin(t)]);
  }
  const outline = new T.Shape(path.map((q) => new T.Vector2(...q)));
  const geo = new T.ExtrudeGeometry(outline, { depth: 0.075, bevelEnabled: false });
  const pos = geo.getAttribute('position'),
    uv = geo.getAttribute('uv');
  for (let i = 0; i < pos.count; i++)
    uv.setXY(i, 0.5 + pos.getX(i) / (2 * w), (pos.getY(i) - low) / (spring + ry - low));
  a.cast = 0;
  a.add(geo, 'gardenCeramicScene', new T.Matrix4().makeTranslation(0, 0, -3.5), true);
  finished(a, 'gardenStone');
  a.cast = 1;
  const arc = [
    v(-w, low, -3.4),
    ...Array.from({ length: 37 }, (_, i) =>
      v(-w * Math.cos((Math.PI * i) / 36), spring + ry * Math.sin((Math.PI * i) / 36), -3.4)
    ),
    v(w, low, -3.4)
  ];
  const frame = surface();
  sectioned(
    frame,
    arc,
    [
      [-0.064, -0.086],
      [0.064, -0.086],
      [0.064, 0.086],
      [-0.064, 0.086]
    ],
    arc.map(() => 1),
    v(0, 0, 1)
  );
  for (const s of [-1, 1]) {
    const p = v(s * w, -2.11, -3.4);
    a.box(p.x, p.y, p.z, 0.278, 0.17, 0.24, 'gardenIron');
    a.box(s * w, spring, -3.39, 0.224, 0.105, 0.2, 'gardenBrass');
    const stripe = [
      v(s * (w - 0.081), low, -3.322),
      ...Array.from({ length: 19 }, (_, i) =>
        v(
          s * (w - 0.081) * Math.cos((Math.PI * i) / 36),
          spring + (ry - 0.081) * Math.sin((Math.PI * i) / 36),
          -3.322
        )
      )
    ];
    tube(
      frame,
      stripe,
      stripe.map(() => 0.014),
      6
    );
  }
  submit(a, frame, 'gardenIron', true, 'gardenIronLip');
  a.box(0, low, -3.37, 3.64, 0.126, 0.235, 'gardenStone');
  a.box(0, low + 0.059, -3.36, 3.57, 0.04, 0.252, 'gardenLightStone');
  const tracery = surface();
  for (let i = 1; i < 12; i++) {
    const ang = (Math.PI * i) / 12,
      xx = 3.42 * Math.cos(ang),
      base = 1.77 + 0.06 * Math.cos(2 * ang),
      top = 1.73 + 1.64 * Math.sin(ang);
    const anchor = v(xx * 0.18, base, -3.495),
      end = v(xx, top, -3.495);
    tube(tracery, [anchor, end], [0.019, 0.024], 6);
  }
  a.cast = 0;
  submit(a, tracery, 'gardenIronLip', true);
  a.cast = 1;
}
function gasLamp(a: Builder, x: number, y: number, z: number, hanging: boolean) {
  const size = hanging ? 1.18 : 1;
  if (hanging) {
    a.lathe(
      x,
      3.26,
      z,
      [
        [0.045, 0],
        [0.092, 0.04],
        [0.123, 0.078],
        [0.15, 0.1]
      ],
      'gardenIron',
      12
    );
    a.rod([x, y + 0.3, z], [x, 3.29, z], 0.021, 'gardenIron', 0.021, 8);
  } else {
    a.cyl(x, y - 0.22, -3.375, 0.112, 0.112, 0.073, 'gardenIron', 12, Math.PI / 2);
    const arm = surface(),
      pts = [
        v(x, y - 0.23, -3.37),
        v(x, y - 0.28, -3.25),
        v(x, y - 0.37, -3.14),
        v(x, y - 0.36, -3.05),
        v(x, y - 0.3, z),
        v(x, y - 0.19, z)
      ];
    tube(arm, pts, [0.035, 0.029, 0.026, 0.026, 0.031, 0.037]);
    submit(a, arm, 'gardenIron', true);
  }
  a.lathe(
    x,
    y,
    z,
    [
      [0.004, -0.236],
      [0.054, -0.203],
      [0.06, -0.167],
      [0.11, -0.14],
      [0.12, -0.117],
      [0.075, -0.095]
    ].map(([r, h]) => [r * size, h * size]),
    'gardenBrass',
    12
  );
  a.lathe(
    x,
    y,
    z,
    [
      [0.061, -0.122],
      [0.117, -0.075],
      [0.153, 0.041],
      [0.139, 0.104],
      [0.107, 0.141],
      [0.065, 0.188]
    ].map(([r, h]) => [r * size, h * size]),
    'gardenOpal',
    14
  );
  fluted(
    a,
    x,
    y,
    z,
    [
      [0, 0.171],
      [0.068, 0.171],
      [0.127, 0.185],
      [0.148, 0.204],
      [0.121, 0.222],
      [0.077, 0.249],
      [0.051, 0.291],
      [0, 0.35]
    ].map(([r, h]) => [r * size, h * size]),
    12,
    1,
    'gardenIron',
    'gardenIronLip'
  );
  for (let j = 0; j < 4; j++) {
    const p = polar((tau * j) / 4 + 0.28);
    a.rod(
      [x + p.x * 0.066 * size, y - 0.13 * size, z + p.z * 0.066 * size],
      [x + p.x * 0.143 * size, y + 0.077 * size, z + p.z * 0.143 * size],
      0.009,
      'gardenBrass',
      0.009,
      5
    );
    a.rod(
      [x + p.x * 0.143 * size, y + 0.077 * size, z + p.z * 0.143 * size],
      [x + p.x * 0.104 * size, y + 0.187 * size, z + p.z * 0.104 * size],
      0.009,
      'gardenBrass',
      0.009,
      5
    );
  }
}

function fluted(
  a: Builder,
  x: number,
  y: number,
  z: number,
  profile: number[][],
  segments: number,
  lobes: number,
  mat: string,
  cut: string
) {
  const s = surface(),
    rings: number[][] = [],
    height = Math.max(...profile.map((p) => p[1])) - profile[0][1];
  for (const [r, h, flute = 0] of profile) {
    if (!r) {
      rings.push([vertex(s, v(x, y + h, z), 0.5, h / height)]);
      continue;
    }
    const row: number[] = [];
    for (let i = 0; i < segments; i++) {
      const t = (tau * i) / segments,
        rad = r * (1 + flute * Math.cos(t * lobes));
      row.push(vertex(s, v(x + Math.sin(t) * rad, y + h, z + Math.cos(t) * rad), i / segments, h / height));
    }
    rings.push(row);
  }
  for (let k = 1; k < rings.length; k++)
    for (let i = 0; i < segments; i++) {
      const lo = rings[k - 1],
        hi = rings[k],
        j = (i + 1) % segments;
      if (lo.length === 1) s.index.push(lo[0], hi[j], hi[i]);
      else if (hi.length === 1) s.index.push(lo[i], lo[j], hi[0]);
      else quad(s, lo[i], lo[j], hi[j], hi[i]);
    }
  submit(a, s, mat, true, cut);
}
function planter(a: Builder, x: number, z: number, r: number, h: number, metal = false) {
  const profile = [
    [0, 0],
    [0.58, 0],
    [0.66, 0.072],
    [0.57, 0.13],
    [0.57, 0.21],
    [0.84, 0.45, 0.045],
    [0.96, 0.73, 0.038],
    [0.91, 0.81],
    [1, 0.881],
    [0.975, 0.951],
    [0.865, 1],
    [0.823, 0.981],
    [0.845, 0.91],
    [0.54, 0.25],
    [0, 0.23]
  ].map(([radius, y, f]) => [radius * r, y * h, f || 0]);
  const finish = metal ? 'gardenPatina' : 'gardenTerra',
    edge = metal ? 'gardenIronLip' : 'gardenPotLip';
  fluted(a, x, floor - 0.004, z, profile, 24, 8, finish, edge);
  a.cast = 0;
  fluted(
    a,
    x,
    floor,
    z,
    [
      [r * 0.96, h * 0.845],
      [r * 0.977, h * 0.845],
      [r * 0.987, h * 0.861],
      [r * 0.971, h * 0.873],
      [r * 0.96, h * 0.845]
    ],
    24,
    1,
    edge,
    edge
  );
  a.cast = 1;
  a.cyl(x, floor + h * 0.907, z, r * 0.826, r * 0.805, 0.046, 'gardenSoil', 24);
  return v(x, floor + h * 0.925, z);
}
function paintedBark(c: Brush, w: number, h: number) {
  const rng = random(1821);
  c.fillStyle = '#917c59';
  c.fillRect(0, 0, w, h);
  c.save();
  c.scale(0.72, 0.4);
  for (let j = -1; j < 33; j++)
    for (let i = -1; i < 11; i++) {
      const x = (i + (j & 1) * 0.5) * 29,
        y = j * 23,
        s = 2 + rng() * 3;
      c.fillStyle = j % 3 ? '#7b6c51' : '#867350';
      c.beginPath();
      c.moveTo(x - 14, y);
      c.quadraticCurveTo(x - 6, y + 4, x, y + 10 + s);
      c.quadraticCurveTo(x + 8, y + 4, x + 15, y - 1);
      c.quadraticCurveTo(x + 4, y - 8, x, y - 15);
      c.quadraticCurveTo(x - 6, y - 4, x - 14, y);
      c.fill();
      c.strokeStyle = '#b09a70';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(x - 13, y + 1);
      c.quadraticCurveTo(x - 5, y + 4, x, y + 11 + s);
      c.quadraticCurveTo(x + 6, y + 7, x + 11, y + 3);
      c.stroke();
    }
  c.restore();
}
function leaf(
  s: Surface,
  base: T.Vector3,
  end: T.Vector3,
  width: number,
  curve: number,
  color: T.Color,
  thickness = 0,
  cordate = false
) {
  const dir = end.clone().sub(base),
    len = dir.length();
  if (len < 0.0001) return;
  const side = dir.clone().cross(up);
  if (side.lengthSq() < 0.00001) side.set(0, 0, 1);
  side.normalize();
  const normal = side.clone().cross(dir).normalize();
  const keys = cordate ? [0.13, 0.28, 0.48, 0.7, 0.86] : [0.31, 0.67],
    rows: number[][] = [];
  for (let skin = 0; skin < (thickness ? 2 : 1); skin++) {
    const bottom = !!skin,
      shade = bottom ? 0.7 : 1,
      bias = bottom ? -thickness : 0;
    const row = [vertex(s, base.clone().addScaledVector(normal, bias), 0.5, 0, color, shade * 0.77)];
    for (const t of keys) {
      const pulse = Math.sin(Math.PI * t),
        ctr = base
          .clone()
          .addScaledVector(dir, t)
          .addScaledVector(up, curve * pulse)
          .addScaledVector(normal, bias);
      const span =
        width * (cordate ? Math.pow(pulse, 0.53) * (1.23 - 0.65 * t) : Math.pow(pulse, 0.77) * (1.12 - 0.36 * t));
      for (const j of [-1, 0, 1]) {
        const p = ctr.clone().addScaledVector(side, j * span);
        p.addScaledVector(normal, j === 0 ? span * 0.125 : -span * (0.18 + 0.08 * Math.sin(t * 6 + j * 0.5)));
        if (cordate && t < 0.15) p.addScaledVector(dir, j === 0 ? 0 : -0.16);
        row.push(vertex(s, p, (j + 1) * 0.5, t, color, shade * (j === 0 ? 1.16 : j < 0 ? 0.89 : 0.98)));
      }
    }
    row.push(vertex(s, end.clone().addScaledVector(normal, bias), 0.5, 1, color, shade * 0.84));
    rows.push(row);
    const tri = (a: number, b: number, c: number) =>
      bottom ? s.index.push(row[c], row[b], row[a]) : s.index.push(row[a], row[b], row[c]);
    tri(0, 2, 1);
    tri(0, 3, 2);
    for (let k = 1; k < row.length - 5; k += 3)
      for (let j = 0; j < 2; j++) {
        tri(k + j, k + j + 1, k + j + 4);
        tri(k + j, k + j + 4, k + j + 3);
      }
    const last = row.length - 1;
    tri(last - 3, last - 2, last);
    tri(last - 2, last - 1, last);
  }
  if (thickness) {
    const n = rows[0].length - 1,
      loop = [0, ...keys.map((_, i) => 3 + i * 3), n, ...keys.map((_, i) => 1 + i * 3).reverse()];
    const edgeCopy = (i: number) =>
      vertex(s, v(s.p[i * 3], s.p[i * 3 + 1], s.p[i * 3 + 2]), s.uv[i * 2], s.uv[i * 2 + 1], color, 0.77);
    for (let j = 0; j < loop.length; j++) {
      const a = loop[j],
        b = loop[(j + 1) % loop.length];
      quad(s, edgeCopy(rows[0][b]), edgeCopy(rows[0][a]), edgeCopy(rows[1][a]), edgeCopy(rows[1][b]));
    }
  }
}
const bronzeFronds = ['#a07451', '#b58965', '#ba916b', '#93704f', '#c49e7e', '#a17d5c'];
function pinnate(a: Builder, x: number, z: number, tall: boolean) {
  const scale = tall ? 1 : 0.69,
    h = tall ? 0.86 : 0.64,
    r = tall ? 0.52 : 0.395,
    root = planter(a, x, z, r, h, !tall),
    rng = random(tall ? 1882 : 1897);
  const bark = surface(),
    stems = surface(),
    casting = surface(),
    fill = surface(),
    boots = surface();
  const crown = root.clone().add(v(tall ? 0.18 : 0.055, tall ? 3.23 : 0.76, tall ? 0.14 : -0.04));
  const trunk = [
    root.clone().addScaledVector(up, -0.13),
    root.clone().addScaledVector(up, 0.1),
    root.clone().lerp(crown, 0.2),
    root
      .clone()
      .lerp(crown, 0.48)
      .add(v(-0.05, 0.02, 0.016)),
    root.clone().lerp(crown, 0.78),
    root.clone().lerp(crown, 0.91),
    crown.clone()
  ];
  tube(
    bark,
    trunk,
    tall ? [0.19, 0.194, 0.147, 0.125, 0.109, 0.136, 0.103] : [0.126, 0.14, 0.181, 0.183, 0.144, 0.105, 0.091],
    12
  );
  a.canvasMat('gardenPalmBark', 174, 281, paintedBark, { roughness: 0.91 });
  submit(a, bark, 'gardenPalmBark', true, 'gardenWoodCut');
  const collars = tall ? 4 : 3;
  for (let row = 0; row < collars; row++)
    for (let k = 0; k < 9; k++) {
      const t = (k * tau) / 9 + row * 0.32,
        rad = polar(t),
        height = crown.y - (row + 1) * 0.066 * scale,
        base = v(crown.x, height, crown.z).addScaledVector(rad, 0.115 * scale);
      const lateral = polar(t + Math.PI / 2),
        lo = base.clone().addScaledVector(up, -0.01 * scale),
        tip = base
          .clone()
          .addScaledVector(rad, 0.062 * scale)
          .addScaledVector(up, 0.101 * scale),
        ridge = base
          .clone()
          .addScaledVector(rad, 0.066 * scale)
          .addScaledVector(up, 0.043 * scale),
        sides = [
          base.clone().addScaledVector(lateral, -0.038 * scale),
          ridge,
          base.clone().addScaledVector(lateral, 0.038 * scale)
        ];
      const b = vertex(boots, lo, 0.5, 0),
        u = vertex(boots, tip, 0.5, 1),
        r = sides.map((p, i) => vertex(boots, p, i * 0.5, 0.39));
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3;
        boots.index.push(b, r[i], r[j], u, r[j], r[i]);
      }
    }
  a.cast = 0;
  submit(a, boots, 'gardenCork', true, 'gardenWoodCut');
  a.cast = 1;
  const fronds = tall ? 18 : 15;
  for (let j = 0; j < fronds; j++) {
    const angle = j * 2.39996 + 0.13 + rng() * 0.09,
      rad = polar(angle),
      side = polar(angle + Math.PI / 2),
      upright = j / (fronds - 1),
      span = scale * (1.47 - 0.62 * upright + rng() * 0.16),
      lift = scale * (-0.6 + 1.56 * upright + rng() * 0.18),
      sweep = scale * (rng() - 0.5) * 0.32;
    const path = (t: number) =>
      crown
        .clone()
        .addScaledVector(rad, span * t)
        .addScaledVector(side, sweep * t * t)
        .addScaledVector(up, lift * t + (0.39 + 0.12 * upright) * scale * Math.sin(Math.PI * t));
    const pts = Array.from({ length: 6 }, (_, k) => path(k / 5));
    tube(
      stems,
      pts,
      pts.map((_, k) => (0.028 - (0.024 * k) / 5) * scale),
      5
    );
    const pairs = tall ? 13 : 11;
    for (let i = 0; i < pairs; i++)
      for (const sign of [-1, 1]) {
        const t = 0.13 + (i * 0.835) / pairs + (sign > 0 ? 0.011 : 0),
          len =
            (0.17 + 0.46 * Math.sin(Math.PI * (0.08 + t * 0.88))) * (1 - 0.31 * t) * scale * (0.9 + rng() * 0.16);
        const base = path(t),
          tip = base
            .clone()
            .addScaledVector(side, sign * len * 0.87)
            .addScaledVector(rad, len * (0.49 + 0.36 * t))
            .addScaledVector(up, len * (0.1 - 0.43 * t) - 0.03 * scale);
        const color = new T.Color(bronzeFronds[(j + (i % 3)) % bronzeFronds.length]);
        if (!tall) color.offsetHSL(-0.012, 0.012, -0.015);
        leaf(
          j % 3 === 0 ? casting : fill,
          base,
          tip,
          scale * (tall ? 0.039 : 0.051) * (0.56 + 0.65 * Math.sin(Math.PI * t)),
          len * 0.14,
          color
        );
      }
    const t = 0.89;
    leaf(
      j % 3 === 0 ? casting : fill,
      path(t),
      path(1.055),
      scale * 0.03,
      0.014,
      new T.Color(bronzeFronds[j % bronzeFronds.length])
    );
  }
  a.cast = 0;
  submit(a, stems, 'gardenRachis', true, 'gardenLeafCut');
  a.cast = 1;
  submit(a, casting, 'gardenLeaf', false);
  a.cast = 0;
  submit(a, fill, 'gardenLeaf', false);
  a.cast = 1;
}
function fanPalm(a: Builder, x: number, z: number) {
  const root = planter(a, x, z, 0.435, 0.76),
    crown = root.clone().add(v(-0.095, 1.02, 0.065)),
    wood = surface(),
    petioles = surface(),
    fans = surface(),
    rng = random(1877);
  tube(
    wood,
    [
      root.clone().addScaledVector(up, -0.075),
      root,
      root.clone().lerp(crown, 0.47),
      crown.clone().addScaledVector(up, -0.14),
      crown
    ],
    [0.136, 0.147, 0.116, 0.159, 0.105],
    11
  );
  submit(a, wood, 'gardenPalmBark', true, 'gardenWoodCut');
  for (let k = 0; k < 11; k++) {
    const angle = k * 2.39996 + 0.4,
      rad = polar(angle),
      side = polar(angle + Math.PI / 2),
      level = k / 10;
    const length = 0.61 + 0.25 * rng(),
      dir = rad
        .clone()
        .multiplyScalar(0.78 - 0.31 * level)
        .addScaledVector(up, 0.28 + 0.75 * level)
        .normalize();
    const edge = crown
        .clone()
        .addScaledVector(rad, 0.48 - 0.18 * level)
        .addScaledVector(up, 0.24 + 0.4 * level),
      mid = crown.clone().lerp(edge, 0.52).addScaledVector(up, 0.058);
    tube(petioles, [crown, mid, edge], [0.023, 0.021, 0.013], 6);
    const centerNormal = side.clone().cross(dir).normalize().negate();
    if (centerNormal.y < 0) centerNormal.negate();
    const color = new T.Color(['#b8b0b2', '#9d9099', '#c1b5ad', '#a19dab'][k % 4]);
    const count = 16,
      spread = 1.16 + 0.12 * rng();
    for (let l = 0; l < count; l++) {
      const a0 = -spread + (2 * spread * l) / count,
        a1 = -spread + (2 * spread * (l + 1)) / count,
        ac = (a0 + a1) * 0.5;
      const at = (angle: number, t: number, fold: number) => {
        const scale = length * (0.74 + 0.26 * Math.cos(angle));
        return edge
          .clone()
          .addScaledVector(dir, scale * t * Math.cos(angle))
          .addScaledVector(side, scale * t * Math.sin(angle))
          .addScaledVector(centerNormal, fold * 0.045 * Math.sin(Math.PI * t))
          .addScaledVector(up, -0.11 * t * t);
      };
      const p = [
        edge,
        at(a0, 0.65, -1),
        at(ac, 0.7, 1),
        at(a1, 0.65, -1),
        at(ac, 0.982 + 0.043 * Math.sin(l * 3.77), 0)
      ];
      const ix = p.map((q, i) =>
        vertex(
          fans,
          q,
          i === 1 ? 0 : i === 3 ? 1 : 0.5,
          i === 0 ? 0 : i === 4 ? 1 : 0.67,
          color,
          i === 1 ? 0.81 : i === 2 ? 1.17 : i === 4 ? 0.9 : 1
        )
      );
      for (const [u, w, y] of [
        [0, 1, 2],
        [0, 2, 3],
        [1, 4, 2],
        [2, 4, 3]
      ]) {
        const n = p[w].clone().sub(p[u]).cross(p[y].clone().sub(p[u]));
        if (n.dot(centerNormal) > 0) fans.index.push(ix[u], ix[w], ix[y]);
        else fans.index.push(ix[y], ix[w], ix[u]);
      }
    }
  }
  submit(a, petioles, 'gardenStalk', true, 'gardenLeafCut');
  submit(a, fans, 'gardenLeaf', false);
}
function espalier(a: Builder, x: number, z: number) {
  const base = planter(a, x, z, 0.47, 0.76, true),
    wood = surface(),
    twigs = surface(),
    leaves = surface(),
    rng = random(1858);
  const tree = (u: number, y: number, w: number) => base.clone().add(v(u, y, w));
  const trunk = [
    tree(-0.08, -0.1, 0.03),
    tree(-0.065, 0.25, -0.02),
    tree(0.014, 0.65, 0),
    tree(-0.047, 1.05, -0.07),
    tree(0.012, 1.49, 0),
    tree(0.02, 1.93, -0.04),
    tree(0.05, 2.27, 0.02),
    tree(-0.02, 2.64, 0)
  ];
  tube(wood, trunk, [0.098, 0.089, 0.067, 0.061, 0.047, 0.045, 0.035, 0.018], 9);
  const trellis = surface();
  for (const u of [-0.87, 0.89]) tube(trellis, [tree(u, -0.48, -0.425), tree(u, 2.62, -0.425)], [0.023, 0.023], 6);
  for (let j = 0; j < 4; j++)
    tube(trellis, [tree(-0.92, 0.49 + 0.62 * j, -0.425), tree(0.94, 0.49 + 0.62 * j, -0.425)], [0.016, 0.016], 6);
  a.cast = 0;
  submit(a, trellis, 'gardenIron', true);
  a.cast = 1;
  const fruit: T.Vector3[] = [];
  for (let row = 0; row < 4; row++)
    for (const side of [-1, 1]) {
      const h = 0.44 + row * 0.57,
        span = 1.03 - 0.11 * row + 0.08 * rng(),
        pts = [
          tree(0, h, 0),
          tree(side * span * 0.27, h + 0.22, -0.04),
          tree(side * span * 0.6, h + 0.26, 0.015),
          tree(side * span * 0.89, h + 0.24, -0.04),
          tree(side * span, h + 0.37, 0.02)
        ];
      tube(
        wood,
        pts,
        [0.049, 0.041, 0.031, 0.023, 0.012].map((r) => r * (1 - 0.13 * row)),
        8
      );
      for (let j = 0; j < 5; j++) {
        const knot = pts[Math.min(3, Math.max(1, Math.round(j * 0.7)))].clone();
        knot.x += side * (rng() - 0.5) * 0.125;
        const rr = polar((side < 0 ? Math.PI : 0) + (rng() - 0.5) * 2.38),
          mid = knot
            .clone()
            .addScaledVector(rr, 0.13 + rng() * 0.16)
            .addScaledVector(up, 0.15 + rng() * 0.13),
          tip = mid
            .clone()
            .addScaledVector(rr, 0.09 + rng() * 0.13)
            .addScaledVector(up, 0.11 + rng() * 0.14);
        tube(twigs, [knot, mid, tip], [0.016, 0.011, 0.0045], 5);
        for (let i = 0; i < 8; i++) {
          const t = 0.065 + i * 0.124,
            p = knot.clone().lerp(tip, t);
          p.lerp(mid, Math.sin(t * Math.PI) * 0.24);
          const az = Math.atan2(rr.z, rr.x) + (i % 2 ? 1 : -1) * (0.52 + rng() * 0.81),
            dir = polar(az),
            end = p
              .clone()
              .addScaledVector(dir, 0.2 + rng() * 0.14)
              .addScaledVector(up, (rng() - 0.42) * 0.3);
          const color = new T.Color(
            ['#a77962', '#af886b', '#896777', '#bc8966', '#936a70'][Math.floor(rng() * 5)]
          );
          leaf(leaves, p, end, 0.072 + rng() * 0.029, 0.065, color);
        }
        if ((j + row + (side < 0 ? 1 : 0)) % 3 === 0 || (j === 3 && row === 1)) {
          const hang = mid.clone().addScaledVector(up, -0.105);
          tube(twigs, [mid, hang], [0.008, 0.008], 5);
          fruit.push(hang);
        }
      }
    }
  submit(a, wood, 'gardenBark', true, 'gardenWoodCut');
  a.cast = 0;
  submit(a, twigs, 'gardenCork', true, 'gardenWoodCut');
  a.cast = 1;
  submit(a, leaves, 'gardenLeaf', false);
  a.cast = 0;
  const sepals = surface();
  for (const p of fruit) {
    const r = 0.082 + rng() * 0.018;
    a.ball(p.x, p.y - r * 0.88, p.z, r, r * 0.97, r, 'gardenOrange', 9);
    const ctr = vertex(sepals, p.clone().addScaledVector(up, r * 0.101), 0.5, 0.5);
    const rim = Array.from({ length: 10 }, (_, i) =>
      vertex(
        sepals,
        p
          .clone()
          .addScaledVector(up, r * (i % 2 ? 0.018 : 0.053))
          .addScaledVector(polar((i * tau) / 10), r * (i % 2 ? 0.31 : 0.12)),
        0.5,
        0.5
      )
    );
    for (let k = 0; k < 10; k++) sepals.index.push(ctr, rim[(k + 1) % 10], rim[k]);
  }
  submit(a, sepals, 'gardenRachis', false);
  a.cast = 1;
}
function alocasia(a: Builder, x: number, z: number, scale: number) {
  const root = planter(a, x, z, 0.33 * scale, 0.53 * scale),
    rng = random(1910),
    stems = surface();
  for (let j = 0; j < 9; j++) {
    const az = j * 2.39996 + 0.14,
      rad = polar(az),
      height = (0.54 + 0.45 * rng()) * scale;
    const base = root
        .clone()
        .addScaledVector(rad, 0.22 * scale)
        .addScaledVector(up, height),
      start = root.clone().addScaledVector(rad, 0.07 * scale),
      mid = start
        .clone()
        .lerp(base, 0.42)
        .addScaledVector(rad, -0.046 * scale);
    tube(stems, [start, mid, base], [0.023 * scale, 0.024 * scale, 0.015 * scale], 6);
    const end = base
        .clone()
        .addScaledVector(rad, (0.4 + 0.15 * rng()) * scale)
        .addScaledVector(up, (0.12 + rng() * 0.34) * scale),
      blade = surface();
    leaf(
      blade,
      base,
      end,
      (0.16 + 0.045 * rng()) * scale,
      0.13 * scale,
      new T.Color(['#a66871', '#be9b99', '#b68684', '#8a626d'][j % 4]),
      0.009 * scale,
      true
    );
    submit(a, blade, 'gardenLeaf', true, 'gardenLeafCut');
  }
  submit(a, stems, 'gardenStalk', true, 'gardenLeafCut');
}

function ellipsoid(a: Builder, center: T.Vector3, dir: T.Vector3, radii: T.Vector3, mat: string, n = 14) {
  const g = new T.SphereGeometry(1, n, n <= 7 ? 3 : Math.max(6, Math.floor(n * 0.58))),
    q = new T.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
  a.add(g, mat, new T.Matrix4().compose(center, q, radii), true);
}
function heron(a: Builder, center: T.Vector3) {
  const local = (x: number, y: number, z: number) => center.clone().add(v(x, y, z)),
    legs = surface(),
    neck = surface(),
    feathers = surface();
  for (const side of [-1, 1]) {
    const k = side < 0 ? -0.054 : 0.086,
      foot = local(k - 0.037, 0, side * 0.055),
      bend = local(k - 0.085, 0.21, side * 0.054),
      hip = local(k, 0.444, side * 0.066);
    tube(legs, [foot, bend, hip], [0.017, 0.02, 0.023], 7);
    for (let j = -1; j < 2; j++)
      tube(
        legs,
        [foot, foot.clone().add(v(0.084, -0.015, j * 0.039)), foot.clone().add(v(0.13, -0.019, j * 0.074))],
        [0.016, 0.012, 0.004],
        6
      );
  }
  submit(a, legs, 'gardenBrass', true, 'gardenBronze');
  ellipsoid(a, local(-0.032, 0.508, 0), v(1, 0.3, 0), v(0.155, 0.295, 0.141), 'gardenBird', 18);
  for (const side of [-1, 1]) {
    ellipsoid(a, local(-0.108, 0.502, side * 0.101), v(1, 0.29, 0), v(0.094, 0.267, 0.065), 'gardenWing', 14);
    for (let i = 0; i < 5; i++) {
      const base = local(0.058 - i * 0.006, 0.562 - i * 0.019, side * (0.139 + i * 0.002)),
        mid = local(-0.144, 0.593 - i * 0.027, side * (0.161 + i * 0.002)),
        tip = local(-0.344 - i * 0.012, 0.486 - i * 0.015, side * (0.107 - i * 0.008));
      tube(feathers, [base, mid, tip], [0.008, 0.012, 0.003], 5);
    }
  }
  const curve = [
    [0.075, 0.5],
    [0.154, 0.579],
    [0.19, 0.68],
    [0.168, 0.773],
    [0.102, 0.838],
    [0.065, 0.913],
    [0.083, 0.987],
    [0.141, 1.052],
    [0.229, 1.072]
  ].map(([x, y]) => local(x, y, 0.014));
  tube(neck, curve, [0.119, 0.107, 0.087, 0.068, 0.054, 0.046, 0.048, 0.049, 0.052], 12);
  submit(a, neck, 'gardenBird', true, 'gardenBronze');
  ellipsoid(a, local(0.234, 1.076, 0.014), v(1, 0.05, 0), v(0.066, 0.103, 0.068), 'gardenBird');
  a.rod(
    local(0.289, 1.076, 0.014).toArray(),
    local(0.565, 1.052, 0.016).toArray(),
    0.041,
    'gardenBrass',
    0.003,
    7
  );
  for (const s of [-1, 1]) {
    a.ball(
      center.x + 0.258,
      center.y + 1.095,
      center.z + 0.014 + s * 0.061,
      0.014,
      0.014,
      0.008,
      'gardenBrass',
      8
    );
    a.ball(center.x + 0.26, center.y + 1.096, center.z + 0.014 + s * 0.067, 0.006, 0.007, 0.004, 'gardenIron', 7);
    tube(
      feathers,
      [
        local(0.192, 1.124, s * 0.035),
        local(0.071, 1.141, s * 0.036),
        local(-0.067, 1.08, s * 0.051),
        local(-0.121, 1.031, s * 0.062)
      ],
      [0.01, 0.011, 0.006, 0.0024],
      6
    );
  }
  a.cast = 0;
  submit(a, feathers, 'gardenIronLip', true);
  a.cast = 1;
}
function fountain(a: Builder, x: number, z: number) {
  const stone = a.canvasMat('gardenTravertine', 224, 166, (c, w, h) => {
    const rng = random(1898);
    c.fillStyle = '#bcae8e';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 100; i++) {
      const y = rng() * h;
      c.strokeStyle = i % 3 ? 'rgba(120,109,84,.17)' : 'rgba(225,211,173,.30)';
      c.lineWidth = 0.4 + rng() * 1.5;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(w * 0.23, y - 1, w * 0.56, y + 3, w, y + 1);
      c.stroke();
    }
    for (let i = 0; i < 740; i++) {
      const x = rng() * w,
        y = rng() * h;
      c.fillStyle = 'rgba(100,96,76,.19)';
      c.fillRect(x, y, 0.5 + rng() * 2, 1);
      c.fillStyle = 'rgba(242,222,181,.18)';
      c.fillRect(x, y + 1, 0.9, 1);
    }
  });
  stone.userData.spec = 0.19;
  a.cyl(x, floor + 0.066, z, 0.735, 0.782, 0.147, 'gardenStone', 12);
  finished(a, 'gardenLightStone');
  a.cyl(x, floor + 0.175, z, 0.678, 0.729, 0.084, 'gardenIronLip', 12);
  finished(a, 'gardenStone');
  const base = [
    [0, 0.206],
    [0.616, 0.206],
    [0.67, 0.239],
    [0.689, 0.295],
    [0.668, 0.34],
    [0.745, 0.368],
    [0.94, 0.44, 0.031],
    [1.067, 0.54, 0.022],
    [1.106, 0.628],
    [1.128, 0.665],
    [1.154, 0.7],
    [1.15, 0.746],
    [1.132, 0.775],
    [1.075, 0.788],
    [1.032, 0.755],
    [1.002, 0.691],
    [0.971, 0.617],
    [0.802, 0.512],
    [0.579, 0.467],
    [0, 0.463]
  ];
  fluted(a, x, floor, z, base, 48, 12, 'gardenTravertine', 'gardenStone');
  a.torus(x, floor + 0.657, z, 1.111, 0.017, 'gardenPatina', Math.PI / 2);
  a.torus(x, floor + 0.766, z, 1.123, 0.014, 'gardenLightStone', Math.PI / 2);
  a.cast = 0;
  a.mesh(new T.CircleGeometry(1.018, 48), 'gardenWater', x, floor + 0.707, z, -Math.PI / 2);
  a.cast = 1;
  fluted(
    a,
    x,
    floor,
    z,
    [
      [0, 0.468],
      [0.308, 0.468],
      [0.309, 0.546],
      [0.267, 0.618],
      [0.203, 0.719],
      [0.195, 0.779],
      [0.245, 0.818],
      [0.234, 0.889],
      [0.167, 0.932],
      [0.124, 1.08, 0.073],
      [0.126, 1.26, 0.081],
      [0.161, 1.36],
      [0.228, 1.403],
      [0.239, 1.466],
      [0.211, 1.511],
      [0, 1.51]
    ],
    40,
    8,
    'gardenPatina',
    'gardenBronze'
  );
  fluted(
    a,
    x,
    floor,
    z,
    [
      [0, 1.499],
      [0.196, 1.5],
      [0.261, 1.535, 0.035],
      [0.403, 1.611, 0.044],
      [0.503, 1.71, 0.045],
      [0.548, 1.796, 0.036],
      [0.547, 1.84, 0.032],
      [0.531, 1.859, 0.031],
      [0.492, 1.856, 0.037],
      [0.461, 1.804, 0.044],
      [0.333, 1.701, 0.046],
      [0.195, 1.665],
      [0, 1.665]
    ],
    48,
    12,
    'gardenBronze',
    'gardenBrass'
  );
  fluted(
    a,
    x,
    floor,
    z,
    [
      [0, 1.66],
      [0.175, 1.66],
      [0.176, 1.739],
      [0.147, 1.79],
      [0.107, 1.817],
      [0.11, 1.87],
      [0, 1.88]
    ],
    18,
    6,
    'gardenStone',
    'gardenLightStone'
  );
  heron(a, v(x, floor + 1.876, z));
  const pads = surface(),
    rng = random(1868);
  for (let j = 0; j < 8; j++) {
    const t = 0.51 + j * 0.72,
      dist = 0.71 + 0.12 * Math.sin(j * 2.48),
      rad = 0.115 + rng() * 0.067,
      ox = x + Math.cos(t) * dist,
      oz = z + Math.sin(t) * dist,
      h = floor + 0.713 + 0.003 * ((j + 1) % 3),
      n = 20;
    const c = new T.Color(j % 2 ? '#9a6c73' : '#b7948f'),
      mid = vertex(pads, v(ox, h + 0.005, oz), 0.5, 0.5, c, 0.9),
      rim: number[] = [];
    for (let i = 0; i <= n; i++) {
      const ang = t + 0.13 + (i * (tau - 0.48)) / n,
        r = rad * (1 + 0.046 * Math.sin(ang * 5));
      rim.push(
        vertex(
          pads,
          v(ox + Math.sin(ang) * r, h + 0.01 + 0.005 * Math.cos(ang * 3), oz + Math.cos(ang) * r * 0.88),
          0.5 + 0.5 * Math.sin(ang),
          0.5 + 0.5 * Math.cos(ang),
          c,
          1.05
        )
      );
    }
    for (let i = 0; i < n; i++) pads.index.push(mid, rim[i], rim[i + 1]);
    if (j === 1 || j === 6) {
      for (let k = 0; k < 8; k++) {
        const a0 = (tau * k) / 8,
          axis = v(Math.sin(a0) * 0.79, 0.64, Math.cos(a0) * 0.79);
        ellipsoid(
          a,
          v(ox, h + 0.054, oz).addScaledVector(axis, 0.038),
          axis,
          v(0.025, 0.048, 0.024),
          'gardenFlower',
          6
        );
      }
      a.ball(ox, h + 0.071, oz, 0.028, 0.025, 0.028, 'gardenPollen', 8);
    }
  }
  a.cast = 0;
  submit(a, pads, 'gardenLeaf', false);
  a.cast = 1;
}
function gardenBench(a: Builder) {
  const x = -2.09,
    z = 2.96,
    legs = surface();
  for (const side of [-1, 1]) {
    const xx = x + side * 0.72;
    tube(
      legs,
      [
        v(xx, floor - 0.006, z + 0.31),
        v(xx, floor + 0.12, z + 0.24),
        v(xx, floor + 0.35, z + 0.165),
        v(xx, floor + 0.481, z + 0.165),
        v(xx, floor + 0.681, z + 0.228),
        v(xx, floor + 0.971, z + 0.335),
        v(xx, floor + 1.022, z + 0.34)
      ],
      [0.051, 0.04, 0.031, 0.041, 0.034, 0.031, 0.028],
      8
    );
    tube(
      legs,
      [
        v(xx, floor - 0.006, z - 0.3),
        v(xx, floor + 0.14, z - 0.24),
        v(xx, floor + 0.353, z - 0.163),
        v(xx, floor + 0.449, z - 0.19),
        v(xx, floor + 0.514, z - 0.246),
        v(xx, floor + 0.65, z - 0.265),
        v(xx, floor + 0.735, z - 0.202),
        v(xx, floor + 0.748, z + 0.093),
        v(xx, floor + 0.736, z + 0.233)
      ],
      [0.053, 0.043, 0.034, 0.039, 0.033, 0.03, 0.033, 0.033, 0.029],
      8
    );
    tube(
      legs,
      [
        v(xx, floor + 0.366, z - 0.17),
        v(xx, floor + 0.288, z - 0.06),
        v(xx, floor + 0.257, z + 0.064),
        v(xx, floor + 0.298, z + 0.163),
        v(xx, floor + 0.365, z + 0.148)
      ],
      [0.025, 0.024, 0.024, 0.024, 0.021],
      7
    );
    a.box(xx, floor + 0.487, z, 0.07, 0.07, 0.57, 'gardenIron');
  }
  submit(a, legs, 'gardenIron', true, 'gardenIronLip');
  for (let j = 0; j < 5; j++) a.box(x, floor + 0.546, z + (j - 2) * 0.092, 1.91, 0.068, 0.081, 'woodgrain');
  for (let j = 0; j < 3; j++)
    a.box(x, floor + 0.691 + j * 0.126, z + 0.227 + j * 0.04, 1.9, 0.103, 0.055, 'woodgrain', 0.29);
}

function gardenStation(a: Builder, x: number, z: number, yaw: number, build: () => void) {
  const start = a.parts.length;
  build();
  const placement = new T.Matrix4().makeRotationY(yaw).setPosition(x, floor, z);
  for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(placement);
}

function foxgloves(a: Builder) {
  const width = 1.58,
    depth = 0.61,
    bed = 0.55;
  for (const x of [-0.62, 0.62])
    for (const z of [-0.205, 0.205]) {
      a.box(x, 0.079, z, 0.174, 0.158, 0.156, 'gardenStone');
    }
  a.box(0, 0.22, 0, width - 0.12, 0.16, depth - 0.11, 'gardenPatina');
  a.box(0, 0.376, 0, width, 0.263, depth, 'gardenBronze');
  for (const sign of [-1, 1]) {
    a.box(0, 0.531, sign * 0.287, width + 0.04, 0.072, 0.063, 'gardenPotLip');
    a.box(sign * 0.77, 0.531, 0, 0.06, 0.072, depth, 'gardenPotLip');
    a.box(0, 0.279, sign * 0.303, width, 0.039, 0.035, 'gardenPatina');
    for (const x of [-0.69, -0.35, 0, 0.35, 0.69])
      a.box(x, 0.398, sign * 0.302, 0.025, 0.2, 0.035, 'gardenPatina');
  }
  a.box(0, 0.507, 0, 1.47, 0.031, 0.51, 'gardenSoil');
  const rand = random(1848),
    stems = surface(),
    leaves = surface(),
    flowers = surface();
  const colors = ['#c26086', '#d88b94', '#9b4f76', '#eacbc0', '#c9758e'];
  for (let i = 0; i < 11; i++) {
    const x = ((i % 6) - 2.5) * 0.229 + (rand() - 0.5) * 0.08;
    const z = (i < 6 ? 0.125 : -0.131) + (rand() - 0.5) * 0.065;
    const height = (i < 6 ? 0.67 : 0.91) + 0.61 * rand();
    const root = v(x, bed, z),
      lean = v((rand() - 0.5) * 0.32, 0, (rand() - 0.45) * 0.22);
    const stalk = (t: number) =>
      root
        .clone()
        .addScaledVector(up, height * t)
        .addScaledVector(lean, t * t);
    tube(stems, [stalk(0), stalk(0.38), stalk(0.7), stalk(1)], [0.018, 0.014, 0.01, 0.004], 6);
    for (let j = 0; j < 7; j++) {
      const az = j * 2.399 + rand(),
        r = (0.22 + rand() * 0.18) * (1 - j * 0.086);
      const start = stalk(j * 0.071),
        end = start
          .clone()
          .addScaledVector(polar(az), r)
          .addScaledVector(up, 0.05 + rand() * 0.16);
      leaf(leaves, start, end, r * 0.25, r * 0.2, new T.Color(j % 3 ? '#906d75' : '#b58a79'));
    }
    const facing = 0.2 + rand() * tau;
    for (let ring = 0; ring < 8; ring++) {
      const t = 0.32 + ring * 0.087,
        start = stalk(t),
        direction = polar(facing + ring * 2.06),
        size = (1.12 - 0.071 * ring) * (0.91 + 0.21 * rand());
      const neck = start
        .clone()
        .addScaledVector(direction, 0.046 * size)
        .addScaledVector(up, 0.023);
      tube(stems, [start, neck], [0.009, 0.006], 5);
      const axis = direction.clone().multiplyScalar(0.66).addScaledVector(up, -0.79).normalize();
      const horizontal = direction.clone().cross(up).normalize(),
        vertical = axis.clone().cross(horizontal);
      const silk = new T.Color(colors[i % colors.length]);
      const rows: number[][] = [];
      for (const [band, rad, dist] of [
        [0, 0.009, 0],
        [1, 0.027, 0.039],
        [2, 0.042, 0.084],
        [3, 0.037, 0.125],
        [4, 0.044, 0.143],
        [5, 0.03, 0.137],
        [6, 0.023, 0.086]
      ]) {
        const row: number[] = [];
        for (let n = 0; n < 8; n++) {
          const phi = (tau * n) / 8,
            radius = rad * size;
          const scallop = band === 4 ? 0.012 * (0.5 + Math.cos(phi * 4) * 0.5) : 0;
          const point = neck
            .clone()
            .addScaledVector(axis, (dist + scallop) * size)
            .addScaledVector(horizontal, Math.cos(phi) * radius)
            .addScaledVector(vertical, Math.sin(phi) * radius);
          const shade = band > 4 ? 0.39 : band === 4 ? 1.21 : band === 0 ? 0.54 : 0.95 + 0.12 * Math.cos(phi);
          row.push(vertex(flowers, point, n / 8, dist, silk, shade));
        }
        if (rows.length) {
          const prev = rows[rows.length - 1];
          for (let n = 0; n < 8; n++) quad(flowers, prev[n], prev[(n + 1) % 8], row[(n + 1) % 8], row[n]);
        }
        rows.push(row);
      }
    }
  }
  submit(a, stems, 'gardenStalk', true, 'gardenLeafCut');
  submit(a, leaves, 'gardenLeaf', false);
  submit(a, flowers, 'gardenPetal', false);
}

function copperWateringCan(a: Builder, x: number, y: number, z: number) {
  const at = (u: number, h: number, d: number) => v(x + u, y + h, z + d);
  const profile = [
    [0, 0.006],
    [0.116, 0.006],
    [0.131, 0.021],
    [0.135, 0.045],
    [0.124, 0.054],
    [0.153, 0.239],
    [0.143, 0.28],
    [0.098, 0.295],
    [0.092, 0.309],
    [0.079, 0.309],
    [0.079, 0.289]
  ];
  a.lathe(x, y, z, profile, 'gardenBronze', 16);
  a.cyl(x, y + 0.277, z, 0.078, 0.078, 0.008, 'gardenPatina', 14);
  const metal = surface();
  tube(
    metal,
    [at(0, 0.12, 0), at(0.135, 0.1, 0), at(0.237, 0.19, 0), at(0.37, 0.32, 0)],
    [0.063, 0.058, 0.039, 0.022],
    9
  );
  tube(metal, [at(0.34, 0.29, 0), at(0.395, 0.342, 0), at(0.409, 0.357, 0)], [0.022, 0.069, 0.067], 10);
  tube(
    metal,
    [
      at(-0.108, 0.1, 0),
      at(-0.193, 0.135, 0),
      at(-0.23, 0.225, 0),
      at(-0.219, 0.365, 0),
      at(-0.155, 0.434, 0),
      at(-0.087, 0.418, 0),
      at(-0.03, 0.302, 0)
    ],
    [0.017, 0.019, 0.019, 0.019, 0.02, 0.018, 0.016],
    7
  );
  submit(a, metal, 'gardenBronze', true, 'gardenBrass');
  for (const h of [0.033, 0.213, 0.256])
    a.lathe(
      x,
      y + h,
      z,
      [
        [h < 0.045 ? 0.133 : 0.15, 0],
        [h < 0.045 ? 0.137 : 0.154, 0.006],
        [h < 0.045 ? 0.133 : 0.15, 0.01]
      ],
      'gardenBrass',
      16
    );
}

function pitcherSpecimen(leaves: Surface, x: number, h: number, z: number, seed: number) {
  const rand = random(seed),
    tubeColor = new T.Color('#c29791'),
    rimColor = new T.Color('#e3b6aa'),
    interior = new T.Color('#824a60'),
    stemColor = new T.Color('#9e717e');
  for (let j = 0; j < 6; j++) {
    const az = (tau * j) / 6 + rand() * 0.22,
      dir = polar(az),
      height = 0.2 + 0.118 * rand(),
      lean = 0.066 + rand() * 0.046;
    const base = v(x, h, z).addScaledVector(dir, 0.017);
    const rowAt = (t: number) =>
      base
        .clone()
        .addScaledVector(up, height * t)
        .addScaledVector(dir, lean * t * t);
    let prev: number[] = [];
    for (const [t, r, inside] of [
      [0, 0.006, 0],
      [0.25, 0.024, 0],
      [0.7, 0.034, 0],
      [0.94, 0.042, 0],
      [1, 0.048, 0],
      [1.012, 0.039, 0],
      [0.95, 0.034, 1],
      [0.74, 0.022, 1]
    ]) {
      const row: number[] = [];
      const tone = inside ? interior : t >= 1 ? rimColor : t < 0.3 ? stemColor : tubeColor;
      for (let k = 0; k < 9; k++) {
        const phi = (k * tau) / 9,
          rise = t > 0.7 ? -0.3 * r * Math.cos(phi - az) : 0;
        const p = rowAt(t).addScaledVector(polar(phi), r).addScaledVector(up, rise);
        row.push(vertex(leaves, p, k / 9, t, tone, 0.9 + 0.09 * Math.cos(phi * 3)));
      }
      if (prev.length)
        for (let k = 0; k < 9; k++) quad(leaves, prev[k], row[k], row[(k + 1) % 9], prev[(k + 1) % 9]);
      prev = row;
    }
    const hood = rowAt(1).addScaledVector(dir, -0.038);
    leaf(
      leaves,
      hood,
      hood.clone().addScaledVector(dir, 0.056).addScaledVector(up, 0.043),
      0.038,
      0.028,
      rimColor
    );
  }
}

function propagationBench(a: Builder) {
  const top = 1.25;
  for (const x of [-0.96, 0.96])
    for (const z of [-0.317, 0.317]) {
      a.box(x, 0.604, z, 0.096, 1.19, 0.099, 'woodgrain');
      a.box(x, 0.078, z, 0.133, 0.145, 0.136, 'gardenIron');
    }
  for (const z of [-0.334, 0.334]) {
    a.box(0, 0.386, z, 2.0, 0.09, 0.07, 'oak');
    a.box(0, 1.105, z, 2.05, 0.16, 0.074, 'woodgrain');
  }
  for (let j = 0; j < 5; j++) a.box(0, 0.428, -0.272 + j * 0.136, 2.018, 0.054, 0.12, 'woodgrain');
  a.box(0, 1.202, 0, 2.15, 0.096, 0.845, 'oak');
  a.box(-0.29, top + 0.056, -0.018, 1.28, 0.11, 0.68, 'gardenIron');
  a.box(-0.29, top + 0.114, -0.018, 1.241, 0.018, 0.633, 'gardenSoil');
  const xmin = -0.934,
    xmax = 0.354,
    back = -0.347,
    front = 0.308,
    eave = top + 0.614,
    ridge = top + 0.884;
  const trim = surface();
  const bar = (p: T.Vector3, q: T.Vector3, rad = 0.016) => tube(trim, [p, q], [rad, rad], 6);
  for (const x of [xmin, -0.29, xmax]) {
    for (const z of [front, back]) {
      bar(v(x, top + 0.1, z), v(x, eave, z));
      bar(v(x, eave, z), v(x, ridge, -0.02), 0.019);
    }
  }
  for (const [y, z] of [
    [top + 0.124, front],
    [top + 0.124, back],
    [eave, front],
    [eave, back],
    [ridge, -0.02]
  ])
    bar(v(xmin, y, z), v(xmax, y, z), 0.017);
  for (const x of [xmin, xmax]) {
    bar(v(x, top + 0.117, back), v(x, top + 0.117, front));
    bar(v(x, eave, back), v(x, eave, front));
  }
  const lidY = eave + 0.257,
    lidZ = -0.435;
  for (const x of [xmin - 0.009, -0.305]) bar(v(x, eave, back), v(x, lidY, lidZ), 0.014);
  bar(v(xmin - 0.009, lidY, lidZ), v(-0.305, lidY, lidZ), 0.014);
  bar(v(-0.309, lidY, lidZ), v(-0.309, eave - 0.12, back), 0.007);
  submit(a, trim, 'gardenBronze', true, 'gardenBrass');
  const glass = surface();
  for (const x of [xmin, -0.29]) {
    const a0 = vertex(glass, v(x + 0.021, eave - 0.07, front), 0, 0),
      b = vertex(glass, v(x + 0.021, eave - 0.025, front), 0, 1);
    const c = vertex(glass, v(x + 0.112, eave - 0.029, front), 1, 1);
    glass.index.push(a0, b, c);
    const p = vertex(glass, v(x + 0.554, eave + 0.066, front - 0.075), 0, 0),
      q = vertex(glass, v(x + 0.596, eave + 0.104, front - 0.122), 1, 1);
    const r = vertex(glass, v(x + 0.601, eave + 0.123, front - 0.147), 1, 0);
    glass.index.push(p, q, r);
  }
  const prev = a.cast;
  a.cast = 0;
  submit(a, glass, 'gardenGlassEdge', false);
  a.cast = prev;
  const leaves = surface(),
    rng = random(1856);
  for (let i = 0; i < 9; i++) {
    const x = xmin + 0.119 + (i % 4) * 0.286 + (rng() - 0.5) * 0.059,
      z = -0.233 + Math.floor(i / 4) * 0.187;
    const h = top + 0.122 + 0.039 * rng();
    a.lathe(
      x,
      h,
      z,
      [
        [0.052, 0],
        [0.083, 0.105],
        [0.091, 0.108],
        [0.091, 0.13],
        [0.075, 0.132],
        [0.073, 0.111]
      ],
      'gardenTerra',
      10
    );
    a.cyl(x, h + 0.115, z, 0.072, 0.07, 0.01, 'gardenSoil', 10);
    if (i === 1 || i === 6) {
      pitcherSpecimen(leaves, x, h + 0.115, z, 1830 + i);
      continue;
    }
    for (let j = 0; j < 8; j++) {
      const root = v(x, h + 0.117, z),
        az = j * 2.399 + rng(),
        rad = 0.063 + rng() * 0.058;
      const tip = root
        .clone()
        .addScaledVector(polar(az), rad)
        .addScaledVector(up, 0.034 + 0.11 * rng());
      leaf(leaves, root, tip, 0.032 + 0.013 * rng(), 0.034, new T.Color(['#9b6d84', '#b39191', '#ac805e'][i % 3]));
    }
  }
  submit(a, leaves, 'gardenLeaf', false);
  copperWateringCan(a, 0.659, top, 0.11);
  for (let i = 0; i < 3; i++) {
    const x = 0.557 + i * 0.143;
    a.box(x, top + 0.055, -0.242, 0.106, 0.105, 0.121, 'gardenTerra');
    a.box(x, top + 0.111, -0.242, 0.082, 0.008, 0.094, 'gardenSoil');
    a.box(x, top + 0.149, -0.281, 0.058, 0.071, 0.014, 'gardenWoodCut', -0.12);
  }
  for (const [x, z, count] of [
    [-0.72, -0.09, 4],
    [-0.39, 0.09, 3],
    [0.31, -0.02, 5]
  ]) {
    for (let i = 0; i < count; i++)
      a.lathe(
        x,
        0.458 + 0.079 * i,
        z,
        [
          [0.073, 0],
          [0.129, 0.182],
          [0.14, 0.184],
          [0.14, 0.211],
          [0.123, 0.215],
          [0.116, 0.182],
          [0.071, 0.035]
        ],
        'gardenTerra',
        12
      );
  }
}

function mountedHerbarium(a: Builder, x: number, fern: boolean) {
  const mat = fern ? 'gardenFernSheet' : 'gardenDigitalisSheet',
    h = 2.87,
    width = 0.586,
    height = 0.86;
  a.canvasMat(mat, 164, 232, (c, w, hh) => {
    const rand = random(fern ? 1864 : 1870);
    c.fillStyle = '#d7c6ac';
    c.fillRect(0, 0, w, hh);
    for (let i = 0; i < 1550; i++) {
      c.fillStyle = rand() < 0.5 ? 'rgba(113,81,70,.14)' : 'rgba(255,244,218,.29)';
      c.fillRect(rand() * w, rand() * hh, 0.45 + rand(), 0.6 + rand());
    }
    c.strokeStyle = '#a58d79';
    c.lineWidth = 0.7;
    c.strokeRect(6, 6, w - 12, hh - 12);
    const stem = (t: number): Pair => [w * (0.4 + 0.17 * t) + 6 * Math.sin(4.3 * t), hh * 0.78 - t * hh * 0.65];
    c.beginPath();
    for (let i = 0; i <= 12; i++) {
      const [u, v] = stem(i / 12);
      if (i) c.lineTo(u, v);
      else c.moveTo(u, v);
    }
    c.strokeStyle = '#665258';
    c.lineWidth = 1.9;
    c.stroke();
    for (let i = 0; i < (fern ? 13 : 12); i++) {
      const t = 0.13 + i * 0.066,
        [sx, sy] = stem(t);
      if (fern) {
        for (const side of [-1, 1]) {
          const span = (37 * Math.sin(Math.PI * t) + 8) * (1.05 - 0.45 * t),
            dy = 14 + 6 * t;
          c.strokeStyle = '#79635d';
          c.lineWidth = 0.95;
          c.beginPath();
          c.moveTo(sx, sy);
          c.quadraticCurveTo(sx + side * span * 0.56, sy - 4, sx + side * span, sy - dy);
          c.stroke();
          for (let l = 0; l < 6; l++) {
            const f = (l + 1) / 7,
              px = sx + side * span * f,
              py = sy - dy * f * f,
              size = (7.4 - l * 0.75) * (1.02 - 0.29 * t);
            for (const s of [-1, 1])
              botanicalLeaf(c, px, py, side * (1.28 + s * 0.7), size, 1.8, l % 2 ? '#896e64' : '#6b595b');
          }
        }
      } else {
        const side = i % 2 ? 1 : -1;
        if (t < 0.52) {
          botanicalLeaf(c, sx, sy, side * 1.14, 27 * (1 - t) + 5, 7, '#81675f');
          continue;
        }
        const len = 21 * (1 - t) + 7,
          dx = side * (14 - 5 * t);
        c.strokeStyle = '#78615a';
        c.beginPath();
        c.moveTo(sx, sy);
        c.quadraticCurveTo(sx + dx, sy - 7, sx + dx, sy + 2);
        c.stroke();
        c.save();
        c.translate(sx + dx, sy + 1);
        c.rotate(-side * 0.3);
        c.beginPath();
        c.moveTo(-1, 0);
        c.quadraticCurveTo(-4, 1, -3, len * 0.6);
        c.lineTo(-4.4, len);
        c.lineTo(0, len - 1.8);
        c.lineTo(4.3, len + 0.5);
        c.quadraticCurveTo(5, len * 0.63, 1, 0);
        c.fillStyle = i % 3 ? '#8b606b' : '#a77c78';
        c.fill();
        c.restore();
      }
    }
    for (const t of [0.13, 0.41, 0.73]) {
      const [u, v] = stem(t);
      c.save();
      c.translate(u, v);
      c.rotate(-0.25 + t * 0.3);
      c.fillStyle = '#bda58e';
      c.fillRect(-6, -1.1, 12, 2.5);
      c.restore();
    }
    c.save();
    c.translate(w * 0.5, hh - 25);
    c.strokeStyle = '#80665f';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(0, 0, 13, 0, tau);
    c.stroke();
    if (fern) {
      for (const offset of [-4, 0, 4]) {
        c.beginPath();
        c.arc(offset, 1.6 * offset, 2.7, 0, tau);
        c.stroke();
      }
    } else {
      for (let i = 0; i < 5; i++) {
        c.rotate(tau / 5);
        botanicalLeaf(c, 0, -2, Math.PI, 8, 2.8, '#926c70');
      }
    }
    c.restore();
  });
  a.box(x, h, 0, width + 0.125, height + 0.12, 0.069, 'woodgrain');
  a.box(x, h, 0.039, width + 0.046, height + 0.044, 0.018, 'gardenBrass');
  a.mesh(new T.PlaneGeometry(width, height), mat, x, h, 0.055);
  for (const s of [-1, 1]) {
    a.box(x + s * (width * 0.5 + 0.042), h, 0.046, 0.038, height + 0.119, 0.044, 'gardenPatina');
    a.box(x, h + s * (height * 0.5 + 0.041), 0.046, width + 0.119, 0.038, 0.045, 'gardenPatina');
  }
}

function galleryBalconies(a: Builder) {
  const y = floor + 3.66,
    back = 3.55,
    front = 2.91,
    landingFront = 2.59;
  a.box(0, y - 0.081, (landingFront + back) / 2, 1.56, 0.12, back - landingFront, 'gardenIron');
  for (let j = 0; j < 9; j++)
    a.box(
      (j - 4) * 0.17333,
      y - 0.009,
      (landingFront + back) / 2,
      0.165,
      0.05,
      back - landingFront - 0.037,
      'woodgrain'
    );
  for (const s of [-1, 1]) {
    a.rod(
      [s * 0.68, y - 0.11, landingFront + 0.02],
      [s * 0.68, y - 0.8, back - 0.025],
      0.043,
      'gardenIron',
      undefined,
      8
    );
    a.box(s * 0.68, y - 0.75, back - 0.029, 0.144, 0.23, 0.072, 'gardenPatina');
  }
  for (const sign of [-1, 1]) {
    const outer = sign * 2.3,
      inner = sign * 0.78,
      middle = (outer + inner) / 2,
      width = Math.abs(outer - inner);
    a.box(middle, y - 0.079, (front + back) / 2, width, 0.126, back - front, 'gardenIron');
    for (let j = 0; j < 9; j++) {
      const x = inner + ((outer - inner) * (j + 0.5)) / 9;
      a.box(x, y - 0.011, (front + back) / 2, width / 9 - 0.009, 0.05, back - front - 0.038, 'woodgrain');
    }
    for (const x of [inner, middle, outer]) {
      const z = front + 0.035;
      a.lathe(
        x,
        y + 0.005,
        z,
        [
          [0.055, 0],
          [0.061, 0.024],
          [0.038, 0.075],
          [0.024, 0.111],
          [0.02, 0.527],
          [0.039, 0.559],
          [0.041, 0.593]
        ],
        'gardenIron',
        9
      );
      a.ball(x, y + 0.625, z, 0.051, 0.067, 0.051, 'gardenBrass', 8);
      a.rod([x, y - 0.075, z], [x, y - 0.63, back - 0.02], 0.035, 'gardenIron', undefined, 8);
      a.rod([x, y - 0.47, back - 0.02], [x, y - 0.07, back - 0.02], 0.031, 'gardenPatina', undefined, 7);
    }
    for (const h of [0.189, 0.555]) {
      a.rod(
        [inner, y + h, front + 0.035],
        [outer, y + h, front + 0.035],
        h > 0.3 ? 0.029 : 0.014,
        'gardenBronze',
        undefined,
        8
      );
    }
    for (let k = 0; k < 4; k++) {
      const x = inner + ((outer - inner) * (k + 0.5)) / 4;
      for (const s of [-1, 1]) {
        a.rod(
          [x, y + 0.49, front + 0.035],
          [x + s * 0.115, y + 0.359, front + 0.035],
          0.012,
          'gardenPatina',
          undefined,
          7
        );
        a.rod(
          [x + s * 0.115, y + 0.359, front + 0.035],
          [x, y + 0.225, front + 0.035],
          0.012,
          'gardenPatina',
          undefined,
          7
        );
      }
    }
  }
}

export function buildGarden(a: Builder): void {
  a.fitStructure(() => {
    glasshouse(a);
    lunette(a);
  });
  a.anchored(0, -1, 0, () => fountain(a, 3.39, -3.44));
  a.anchored(-1, -1, -1, () => pinnate(a, -2.32, -2.21, true));
  a.anchored(1, -1, 1, () => pinnate(a, 2.48, 2.48, false));
  a.anchored(1, -1, 0, () => espalier(a, 2.63, -0.09));
  a.anchored(-1, -1, 0, () => fanPalm(a, -2.79, -0.01));
  a.anchored(0, -1, -1, () => {
    alocasia(a, -1.78, -2.74, 0.85);
    alocasia(a, 0.62, -2.86, 0.65);
  });
  a.anchored(-1, -1, 1, () => gardenBench(a));
  a.anchored(-1, -1, 1, () => gardenStation(a, -2.59, 1.46, Math.PI * 0.52, () => propagationBench(a)));
  a.anchored(-1, -1, 1, () =>
    gardenStation(a, -3.564, 1.37, Math.PI * 0.5, () => {
      mountedHerbarium(a, -0.61, true);
      mountedHerbarium(a, 0.63, false);
    })
  );
  a.anchored(1, -1, 1, () => gardenStation(a, 1.4, 2.82, 0.17, () => foxgloves(a)));
  a.anchored(0, -1, 1, () => galleryBalconies(a));
  a.anchored(
    0,
    -1,
    -1,
    () => {
      gasLamp(a, -1.61, -0.4, -3.0, false);
      gasLamp(a, 1.61, -0.4, -3.0, false);
    },
    [0, 1]
  );
  a.anchored(0, 1, 0, () => gasLamp(a, 0.2, 1.83, 0.56, true), [2]);
}
