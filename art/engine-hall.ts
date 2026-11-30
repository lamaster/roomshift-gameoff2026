import { cartouche } from './insignia';
import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import type { Path, Shape } from 'three';

type Point = [number, number, number];
type XY = [number, number];
type Brush = CanvasRenderingContext2D;
const tau = Math.PI * 2;
const up: Point = [0, 1, 0],
  front: Point = [0, 0, 1],
  east: Point = [1, 0, 0];
const wood = 'engineMahogany',
  iron = 'engineIron',
  casting = 'engineEnamel',
  polished = 'engineSteel',
  red = 'engineClaret',
  brass = 'engineBrass',
  copper = 'engineCopper',
  dark = 'engineBlack',
  stone = 'engineStone';

function brickWall(c: Brush, w: number, h: number) {
  const r = random(47163),
    cols = 20,
    rows = 37,
    bw = w / cols,
    bh = h / rows;
  const hues = ['#bc9478', '#cbab87', '#af8d78', '#c4a080', '#b99677', '#ccab8e', '#b89883'];
  c.fillStyle = '#8d8071';
  c.fillRect(0, 0, w, h);
  for (let iy = 0; iy < rows; iy++)
    for (let ix = -1; ix < cols; ix++) {
      const x = (ix + (iy % 2) * 0.5) * bw + 0.8,
        y = iy * bh + 0.7;
      const band = iy === 10 || iy === 29,
        edge = iy < 2 || iy > 33;
      c.fillStyle = band
        ? ix % 2
          ? '#97584a'
          : '#804f45'
        : edge
          ? r() < 0.4
            ? '#947766'
            : '#a1846e'
          : hues[Math.floor(r() * hues.length)];
      c.fillRect(x, y, bw - 1.35, bh - 1.1);
      c.fillStyle = 'rgba(251,225,180,.19)';
      c.fillRect(x, y, bw - 2, 0.8);
      for (let i = 0; i < 4; i++) {
        const px = x + r() * (bw - 2),
          py = y + 1 + r() * (bh - 3);
        c.fillStyle = r() < 0.55 ? 'rgba(42,37,37,.11)' : 'rgba(248,224,189,.16)';
        c.fillRect(px, py, 1 + r() * 3, 0.6 + r() * 0.7);
      }
      if (r() < 0.06) {
        c.strokeStyle = 'rgba(69,53,49,.30)';
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(x + 5, y);
        c.lineTo(x + 8, y + bh * 0.41);
        c.lineTo(x + 7, y + bh * 0.7);
        c.stroke();
      }
    }
}
function glazedRecess(c: Brush, w: number, h: number) {
  const r = random(509188),
    cols = 8,
    rows = 19,
    tw = w / cols,
    th = h / rows;
  c.fillStyle = '#857d79';
  c.fillRect(0, 0, w, h);
  const tones = ['#b1a59a', '#aca097', '#b9aa9a', '#b4a69d', '#bdaf9e'];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = i * tw,
        y = j * th;
      c.fillStyle = tones[Math.floor(r() * tones.length)];
      c.fillRect(x + 1, y + 1, tw - 1.6, th - 1.7);
      c.fillStyle = 'rgba(245,226,203,.30)';
      c.fillRect(x + 1, y + 1, tw - 2, 1.1);
      c.fillStyle = 'rgba(91,83,89,.15)';
      c.fillRect(x + tw - 2.2, y + 2, 1.4, th - 3);
      if (j === 6 || j === 16) {
        c.fillStyle = '#7b7582';
        c.fillRect(x + 1, y + th * 0.3, tw - 2, 2.3);
        c.fillStyle = '#c3b18b';
        c.fillRect(x + 1, y + th * 0.3 + 3.5, tw - 2, 2);
        c.beginPath();
        c.moveTo(x + tw * 0.25, y + th * 0.67);
        c.lineTo(x + tw * 0.5, y + th * 0.51);
        c.lineTo(x + tw * 0.75, y + th * 0.67);
        c.lineTo(x + tw * 0.5, y + th * 0.82);
        c.closePath();
        c.strokeStyle = '#90828c';
        c.lineWidth = 1.65;
        c.stroke();
      }
      if (r() < 0.27) {
        c.strokeStyle = 'rgba(83,76,88,.18)';
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(x + 2, y + 3);
        c.lineTo(x + tw * 0.22, y + th * 0.35);
        c.lineTo(x + tw * 0.3, y + th * 0.68);
        c.stroke();
      }
    }
}
function firebed(c: Brush, w: number, h: number) {
  const r = random(401160),
    glow = c.createLinearGradient(0, 0, 0, h);
  glow.addColorStop(0, '#591e21');
  glow.addColorStop(0.33, '#d25425');
  glow.addColorStop(0.69, '#ffa942');
  glow.addColorStop(1, '#7c2822');
  c.fillStyle = glow;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) {
    const x = r() * w,
      reach = h * (0.18 + r() * 0.48),
      bend = (r() - 0.5) * w * 0.12;
    c.fillStyle = ['#f19835', '#ffcb65', '#e86b25', '#ffd982'][i % 4];
    c.beginPath();
    c.moveTo(x - 5, h * 0.75);
    c.bezierCurveTo(x - 8, h * 0.6, x + bend + 7, reach + h * 0.15, x + bend, reach);
    c.bezierCurveTo(x + bend + 12, reach + h * 0.21, x + 10, h * 0.58, x + 7, h * 0.76);
    c.closePath();
    c.fill();
  }
  for (let j = 0; j < 4; j++)
    for (let i = -1; i < 14; i++) {
      const x = ((i + 0.4 * (j % 2) + r() * 0.3) * w) / 13,
        y = h * 0.68 + j * h * 0.086,
        rr = 6 + r() * 5;
      c.fillStyle = ['#7e2822', '#a13a26', '#6d2827', '#a7502e'][Math.floor(r() * 4)];
      c.beginPath();
      c.moveTo(x - rr, y);
      c.lineTo(x - rr * 0.61, y - rr * 0.47);
      c.lineTo(x + rr * 0.21, y - rr * 0.52);
      c.lineTo(x + rr, y - rr * 0.17);
      c.lineTo(x + rr * 0.66, y + rr * 0.57);
      c.lineTo(x - rr * 0.54, y + rr * 0.52);
      c.closePath();
      c.fill();
      c.strokeStyle = '#ffb144';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(x - rr * 0.61, y - rr * 0.47);
      c.lineTo(x + rr * 0.21, y - rr * 0.52);
      c.lineTo(x + rr * 0.71, y - rr * 0.2);
      c.stroke();
    }
}
function floorTiles(c: Brush, w: number, h: number) {
  const r = random(78121),
    n = 16,
    size = w / n;
  c.fillStyle = '#45413d';
  c.fillRect(0, 0, w, h);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const edge = Math.min(x, y, n - 1 - x, n - 1 - y),
        v = r();
      const base =
        edge === 1
          ? v > 0.5
            ? '#41465b'
            : '#4a4b62'
          : edge === 2
            ? v > 0.5
              ? '#bd9b72'
              : '#b79873'
            : (x + y) % 2 === 0
              ? v > 0.43
                ? '#9b624e'
                : '#9f6a53'
              : v > 0.52
                ? '#786051'
                : '#806252';
      const l = x * size + 1,
        t = y * size + 1;
      c.fillStyle = base;
      c.fillRect(l, t, size - 1.7, size - 1.7);
      c.fillStyle = 'rgba(241,208,153,.19)';
      c.fillRect(l, t, size - 2, 1);
      const accent = edge === 1 ? '#bf9e71' : edge === 2 ? '#71695a' : '#b18564';
      if (edge === 1 || (edge > 2 && (x + y) % 4 === 0)) {
        c.save();
        c.translate(l + size / 2, t + size / 2);
        c.rotate(Math.PI / 4);
        c.strokeStyle = accent;
        c.lineWidth = 1.65;
        c.strokeRect(-size * 0.18, -size * 0.18, size * 0.36, size * 0.36);
        c.restore();
      }
      for (let i = 0; i < 15; i++) {
        c.fillStyle = i % 3 ? 'rgba(27,23,25,.1)' : 'rgba(251,223,181,.17)';
        c.fillRect(l + 1 + r() * (size - 4), t + 1 + r() * (size - 4), 0.8 + r() * 2.2, 0.7);
      }
    }
}
function plateSkin(c: Brush, w: number, h: number) {
  const r = random(1918);
  c.fillStyle = '#424861';
  c.fillRect(0, 0, w, h);
  c.strokeStyle = '#343443';
  c.lineWidth = 3;
  c.strokeRect(4, 4, w - 8, h - 8);
  c.strokeStyle = '#838394';
  c.lineWidth = 1;
  c.strokeRect(6, 6, w - 12, h - 12);
  for (const x of [10, w - 10])
    for (const y of [11, h - 11]) {
      c.fillStyle = '#322f40';
      c.fillRect(x - 2, y - 1, 5, 4);
      c.fillStyle = '#9a98a4';
      c.fillRect(x - 1, y - 1, 3, 1);
    }
  for (let i = 0; i < 21; i++) {
    const x = r() * w,
      y = i % 3 === 0 ? 7 + r() * 8 : h - 20 + r() * 12;
    c.fillStyle = 'rgba(131,112,86,.4)';
    c.fillRect(x, y, 1 + r() * 7, 1);
  }
}
function lagging(c: Brush, w: number, h: number) {
  const r = random(21204);
  for (let i = 0; i < 20; i++) {
    const x = (i * w) / 20,
      ww = w / 20,
      tones = ['#754831', '#814c2e', '#91593b', '#9b6242', '#764329'];
    c.fillStyle = tones[Math.floor(r() * tones.length)];
    c.fillRect(x, 0, ww + 0.1, h);
    c.fillStyle = '#442f29';
    c.fillRect(x, 0, 1.3, h);
    c.fillStyle = '#b78254';
    c.fillRect(x + 2, 0, 0.8, h);
    for (let k = 0; k < 5; k++) {
      const u = x + 3 + r() * (ww - 5);
      c.strokeStyle = k % 2 ? 'rgba(218,157,96,.22)' : 'rgba(49,33,31,.33)';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(u, 0);
      c.bezierCurveTo(u + 3, h * 0.28, u - 2, h * 0.7, u + 0.5, h);
      c.stroke();
    }
  }
}
function pressureFace(c: Brush, w: number, h: number) {
  const x = w * 0.5,
    y = h * 0.5,
    R = w * 0.465;
  c.fillStyle = '#ccbd95';
  c.fillRect(0, 0, w, h);
  c.save();
  c.translate(x, y);
  for (const r of [0.96, 0.91, 0.66]) {
    c.strokeStyle = r === 0.66 ? '#99835e' : '#655949';
    c.lineWidth = r === 0.91 ? 2 : 1.1;
    c.beginPath();
    c.arc(0, 0, R * r, 0, tau);
    c.stroke();
  }
  const start = Math.PI * 0.72,
    range = Math.PI * 1.58;
  c.lineWidth = 4;
  c.strokeStyle = '#923e31';
  c.beginPath();
  c.arc(0, 0, R * 0.88, start + range * 0.8, start + range);
  c.stroke();
  for (let i = 0; i <= 40; i++) {
    const t = start + (range * i) / 40,
      heavy = i % 5 === 0,
      co = Math.cos(t),
      si = Math.sin(t);
    c.strokeStyle = '#443831';
    c.lineWidth = heavy ? 2.5 : 1.1;
    c.beginPath();
    c.moveTo(R * 0.88 * co, R * 0.88 * si);
    c.lineTo(R * (heavy ? 0.74 : 0.81) * co, R * (heavy ? 0.74 : 0.81) * si);
    c.stroke();
    if (heavy) {
      c.font = 'bold 15px Georgia,serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#43392f';
      cartouche(c, String(i * 5), R * 0.61 * co, R * 0.61 * si);
    }
  }
  c.fillStyle = '#554735';
  c.textAlign = 'center';
  c.font = 'bold 11px Georgia,serif';
  cartouche(c, 'VESPER', 0, R * 0.27);
  c.font = '8px Georgia,serif';
  cartouche(c, 'LBS  PER  SQ.  IN.', 0, R * 0.42);
  c.restore();
}
function makersPlate(c: Brush, w: number, h: number) {
  c.fillStyle = '#7b5b34';
  c.fillRect(0, 0, w, h);
  for (const [i, color] of [
    [4, '#d8b97b'],
    [7, '#523e2b'],
    [13, '#bc995e']
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.strokeRect(i, i, w - 2 * i, h - 2 * i);
  }
  c.fillStyle = '#e9d3a5';
  c.textAlign = 'center';
  c.font = 'bold 26px Georgia,serif';
  cartouche(c, 'VESPER IRON WORKS', w / 2, h * 0.44);
  c.font = '15px Georgia,serif';
  cartouche(c, 'BEAM ENGINE   ·   No. VII', w / 2, h * 0.68);
  c.font = 'italic 12px Georgia,serif';
  cartouche(c, '1886', w / 2, h * 0.84);
}
export function engineSurfaces(a: Builder): void {
  const paint = (name: string, colour: string, spec: number) => {
    const m = a.material(name, {
      color: colour,
      roughness: 0.96 - spec * 0.54,
      metalness: spec > 0.47 ? 0.51 : 0.08
    });
    m.userData.spec = spec;
    return m;
  };
  paint(iron, '#535664', 0.45);
  paint(casting, '#414e75', 0.5);
  paint(polished, '#a7a9b3', 0.72);
  paint(dark, '#32373a', 0.28);
  paint(red, '#913e39', 0.47);
  paint(brass, '#c4a064', 0.78);
  paint(copper, '#ad7051', 0.63);
  paint(stone, '#928777', 0.12);
  paint('engineIvory', '#d1bea0', 0.16);
  paint('engineSoot', '#4f4544', 0.13);
  paint('engineLeather', '#55463b', 0.2);
  paint('enginePorcelain', '#e2d3af', 0.49);
  paint('engineCut', '#7b7e8c', 0.25);
  const skin = a.canvasMat('enginePlate', 144, 192, plateSkin, { roughness: 0.53 });
  skin.userData.spec = 0.36;
  const bricks = a.canvasMat('engineBond', 768, 640, brickWall, { roughness: 0.92 });
  const floor = a.canvasMat('enginePaving', 640, 640, floorTiles, { roughness: 0.85 });
  floor.userData.spec = 0.19;
  a.canvasMat(wood, 432, 144, lagging, { roughness: 0.63 }).userData.spec = 0.31;
  a.canvasMat('engineGauge', 224, 224, pressureFace, { roughness: 0.64 });
  a.canvasMat('engineBuilder', 384, 120, makersPlate, { roughness: 0.6 }).userData.spec = 0.4;
  a.canvasMat('engineRecess', 256, 512, glazedRecess, { roughness: 0.7 }).userData.spec = 0.25;
  const fire = a.canvasMat('engineFire', 256, 176, firebed, { emissive: '#ff9765', emissiveIntensity: 1.5 });
  fire.userData.fire = true;
  paint('engineWater', '#7d8ba9', 0.62);
  const opal = a.material('engineOpal', { color: '#ffdfa7', emissive: '#ffcf8e', emissiveIntensity: 1.38 });
  opal.userData.glow = 0.14;
  a.mats.set('silk', bricks);
  a.mats.set('parquet', floor);
  a.mats.set('panelwood', skin);
  for (const [old, key] of [
    ['plaster', 'engineIvory'],
    ['plasterDark', iron],
    ['woodgrain', casting],
    ['walnut', dark],
    ['oak', iron],
    ['ebony', 'engineSoot']
  ])
    a.mats.set(old, a.mats.get(key)!);
}

function vector(a: Builder, p: Point) {
  return new a.T.Vector3(...p);
}
function shape(a: Builder, outline: XY[], holes: XY[][] = []) {
  const path = (target: Shape | Path, points: XY[]) => {
    target.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) target.lineTo(...points[i]);
    target.closePath();
  };
  const s = new a.T.Shape();
  path(s, outline);
  for (const h of holes) {
    const hole = new a.T.Path();
    path(hole, h);
    s.holes.push(hole);
  }
  return s;
}
function plate(
  a: Builder,
  s: Shape,
  p: Point,
  depth: number,
  mat: string,
  rz = 0,
  ry = 0,
  bevel = 0.008,
  faceUV?: [number, number, number, number]
) {
  const g = new a.T.ExtrudeGeometry(s, {
    depth: Math.max(0.001, depth - 2 * bevel),
    steps: 1,
    curveSegments: 7,
    bevelEnabled: bevel > 0,
    bevelSegments: 1,
    bevelOffset: 0,
    bevelThickness: bevel,
    bevelSize: bevel
  });
  if (faceUV) {
    const pos = g.getAttribute('position'),
      uv = g.getAttribute('uv'),
      [x0, y0, width, height] = faceUV;
    for (let i = 0; i < pos.count; i++)
      uv.setXY(
        i,
        Math.min(1, Math.max(0, (pos.getX(i) - x0) / width)),
        Math.min(1, Math.max(0, (pos.getY(i) - y0) / height))
      );
  }
  g.translate(0, 0, -Math.max(0.001, depth - 2 * bevel) / 2);
  const m = new a.T.Matrix4().makeRotationFromEuler(new a.T.Euler(0, ry, rz, 'YXZ'));
  m.setPosition(...p);
  a.add(g, mat, m, true);
}
function ring(
  a: Builder,
  p: Point,
  axis: Point,
  inner: number,
  outer: number,
  depth: number,
  material: string,
  n = 28,
  lip = 0.007
) {
  const b = Math.min(lip, depth * 0.26, (outer - inner) * 0.28);
  if (depth < 0.055) {
    turned(
      a,
      p,
      axis,
      [
        [inner, -depth * 0.5],
        [outer, -depth * 0.5],
        [outer, depth * 0.5],
        [inner, depth * 0.5],
        [inner, -depth * 0.5]
      ],
      material,
      n
    );
    return;
  }
  turned(
    a,
    p,
    axis,
    [
      [inner, -depth * 0.5],
      [outer - b, -depth * 0.5],
      [outer, -depth * 0.5 + b],
      [outer, depth * 0.5 - b],
      [outer - b, depth * 0.5],
      [inner, depth * 0.5],
      [inner, -depth * 0.5]
    ],
    material,
    n
  );
}
function turned(a: Builder, p: Point, axis: Point, rim: XY[], material: string, n = 24) {
  const geo = new a.T.LatheGeometry(
    rim.map((v) => new a.T.Vector2(...v)),
    n
  );
  const m = new a.T.Matrix4().makeRotationFromQuaternion(
    new a.T.Quaternion().setFromUnitVectors(vector(a, up), vector(a, axis).normalize())
  );
  m.setPosition(...p);
  a.add(geo, material, m, true);
}
function boltCircle(
  a: Builder,
  p: Point,
  axis: Point,
  ringRadius: number,
  boltRadius: number,
  length: number,
  count: number,
  mat = polished
) {
  const d = vector(a, axis).normalize(),
    u = Math.abs(d.y) > 0.9 ? vector(a, east) : vector(a, up).cross(d).normalize(),
    v = d.clone().cross(u);
  for (let i = 0; i < count; i++) {
    const angle = ((i + 0.5) * tau) / count,
      start = vector(a, p)
        .addScaledVector(u, Math.cos(angle) * ringRadius)
        .addScaledVector(v, Math.sin(angle) * ringRadius);
    a.rod(
      start.toArray() as Point,
      start.clone().addScaledVector(d, length).toArray() as Point,
      boltRadius,
      mat,
      boltRadius,
      6
    );
  }
}
function pipe(a: Builder, corners: Point[], radius: number, mat: string, round = 0.17, sides = 12) {
  const knots = corners.map((p) => vector(a, p)),
    path = [knots[0]];
  for (let i = 1; i < knots.length - 1; i++) {
    const prev = knots[i - 1],
      current = knots[i],
      next = knots[i + 1];
    const reach = Math.min(round, prev.distanceTo(current) * 0.4, current.distanceTo(next) * 0.4);
    const a0 = current.clone().addScaledVector(prev.clone().sub(current).normalize(), reach);
    const b = current.clone().addScaledVector(next.clone().sub(current).normalize(), reach);
    for (let j = 0; j <= 5; j++) {
      const t = j / 5;
      path.push(
        a0
          .clone()
          .multiplyScalar((1 - t) * (1 - t))
          .addScaledVector(current, 2 * t * (1 - t))
          .addScaledVector(b, t * t)
      );
    }
  }
  path.push(knots[knots.length - 1]);
  const vertices: number[] = [],
    normals: number[] = [],
    indices: number[] = [],
    uv: number[] = [];
  const axis = path[1].clone().sub(path[0]).normalize();
  let ref = Math.abs(axis.y) < 0.85 ? vector(a, up) : vector(a, east);
  const cap = (j: number, sign: number, normal: ReturnType<typeof vector>) => {
    const base = vertices.length / 3;
    vertices.push(...path[j].toArray());
    normals.push(...normal.toArray());
    uv.push(0.5, 0.5);
    for (let k = 0; k < sides; k++) {
      const from = (j * sides + k) * 3;
      vertices.push(vertices[from], vertices[from + 1], vertices[from + 2]);
      normals.push(...normal.toArray());
      uv.push(0.5 + 0.5 * Math.cos((k * tau) / sides), 0.5 + 0.5 * Math.sin((k * tau) / sides));
    }
    for (let k = 0; k < sides; k++) {
      const l = (k + 1) % sides;
      indices.push(base, base + 1 + (sign > 0 ? k : l), base + 1 + (sign > 0 ? l : k));
    }
  };
  for (let j = 0; j < path.length; j++) {
    const tangent = path[Math.min(j + 1, path.length - 1)]
      .clone()
      .sub(path[Math.max(j - 1, 0)])
      .normalize();
    ref = ref.clone().addScaledVector(tangent, -ref.dot(tangent)).normalize();
    const across = tangent.clone().cross(ref);
    for (let k = 0; k < sides; k++) {
      const angle = (k * tau) / sides,
        n = ref.clone().multiplyScalar(Math.cos(angle)).addScaledVector(across, Math.sin(angle));
      vertices.push(...path[j].clone().addScaledVector(n, radius).toArray());
      normals.push(...n.toArray());
      uv.push(k / sides, j / (path.length - 1));
      if (j + 1 < path.length) {
        const k1 = (k + 1) % sides,
          i = j * sides + k,
          i1 = j * sides + k1;
        indices.push(i, i1, i + sides, i1, i1 + sides, i + sides);
      }
    }
  }
  cap(0, -1, axis.multiplyScalar(-1));
  cap(
    path.length - 1,
    1,
    path[path.length - 1]
      .clone()
      .sub(path[path.length - 2])
      .normalize()
  );
  const g = new a.T.BufferGeometry();
  g.setAttribute('position', new a.T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('normal', new a.T.Float32BufferAttribute(normals, 3));
  g.setAttribute('uv', new a.T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  a.add(g, mat, new a.T.Matrix4(), true);
}

function architecture(a: Builder) {
  const pi = Math.PI;
  a.cast = 0;
  a.fitStructure(() => {
    for (const x of [-2.39, 0, 2.39]) {
      const radius = 1.08,
        spring = 1.3,
        base = -2.19;
      const reveal = new a.T.Shape();
      reveal.moveTo(-radius, base);
      reveal.lineTo(radius, base);
      reveal.lineTo(radius, spring);
      reveal.absarc(0, spring, radius, 0, pi, false);
      reveal.closePath();
      plate(a, reveal, [x, 0, -3.551], 0.05, 'engineRecess', 0, 0, 0, [
        -radius,
        base,
        2 * radius,
        spring + radius - base
      ]);
      for (let i = 0; i < 17; i++) {
        const t0 = (i * pi) / 17 + 0.004,
          t1 = ((i + 1) * pi) / 17 - 0.004,
          keystone = i === 8,
          outer = radius + (keystone ? 0.212 : 0.144);
        const arc = (r: number, t: number): XY => [r * Math.cos(t), spring + r * Math.sin(t)];
        plate(
          a,
          shape(a, [arc(radius, t0), arc(outer, t0), arc(outer, t1), arc(radius, t1)]),
          [x, 0, -3.485],
          keystone ? 0.168 : 0.115,
          i % 5 === 1 ? 'engineStone' : 'engineIvory',
          0,
          0,
          0.004
        );
      }
      for (const side of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          const h = (spring - base) / 7;
          a.box(
            x + side * (radius + 0.067),
            base + h * (i + 0.5),
            -3.483,
            0.134,
            h - 0.009,
            0.13,
            i === 2 || i === 5 ? 'engineStone' : 'engineIvory'
          );
        }
        a.box(x + side * (radius + 0.067), spring - 0.045, -3.453, 0.243, 0.08, 0.17, 'engineIvory');
      }
      for (let k = 0; k < 3; k++) {
        const radius2 = 0.18 + 0.11 * k;
        a.torus(x, 1.81, -3.498, radius2, 0.01, k === 1 ? 'engineIvory' : iron);
      }
      for (let i = 0; i < 8; i++) {
        const angle = (tau * i) / 8;
        a.rod(
          [x + 0.16 * Math.cos(angle), 1.81 + 0.16 * Math.sin(angle), -3.497],
          [x + 0.39 * Math.cos(angle), 1.81 + 0.39 * Math.sin(angle), -3.497],
          0.013,
          iron,
          0.012,
          5
        );
      }
      a.cyl(x, 1.81, -3.487, 0.097, 0.097, 0.034, iron, 12, pi / 2);
    }
    for (const z of [-2.55, 0.12, 2.63]) {
      a.cast = 1;
      a.box(0, 2.81, z, 6.96, 0.12, 0.12, iron);
      for (const side of [-1, 1]) {
        a.box(side * 3.4, 2.56, z, 0.18, 0.83, 0.27, casting);
        a.box(side * 3.38, 2.88, z, 0.31, 0.13, 0.32, iron);
        a.rod([side * 3.38, 2.83, z], [0, 3.42, z], 0.067, iron, 0.068, 8);
        a.rod([side * 3.35, 2.41, z], [side * 2.74, 2.81, z], 0.042, casting, 0.041, 8);
        for (let k = 0; k < 4; k++) {
          const x0 = 3.35 - 0.835 * k,
            x1 = x0 - 0.835;
          a.rod([side * x0, 2.85 + (3.35 - x0) * 0.17, z], [side * x1, 2.82, z], 0.026, casting, 0.026, 7);
          a.rod([side * x1, 2.82, z], [side * x1, 2.85 + (3.35 - x1) * 0.17, z], 0.025, casting, 0.024, 7);
        }
      }
      a.cast = 0;
      for (const x of [-3.3, -1.66, 0, 1.66, 3.3]) {
        a.box(x, 2.81, z + 0.064, 0.117, 0.156, 0.023, iron);
        for (const dx of [-0.032, 0.032])
          a.rod([x + dx, 2.81, z + 0.072], [x + dx, 2.81, z + 0.085], 0.018, polished, 0.018, 6);
      }
    }
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.97,
        y = 3.4 - Math.abs(x) * 0.17;
      a.box(x, y + 0.067, 0, 0.07, 0.105, 6.99, iron);
    }
  });
  a.cast = 0;
  a.anchored(0, -1, 0, () => {
    a.box(0.02, -3.58, 0.34, 3.05, 0.032, 0.49, dark);
    for (let k = 0; k < 35; k++) a.box(-1.43 + k * 0.085, -3.557, 0.34, 0.041, 0.026, 0.442, iron);
    for (const side of [-1, 1]) a.box(0.02, -3.552, 0.34 + side * 0.225, 3.04, 0.025, 0.024, polished);
  });
}
function pendant(a: Builder, x: number, y: number, z: number, ceiling: number) {
  a.rod([x, ceiling, z], [x, y + 0.34, z], 0.021, iron, 0.021, 8);
  a.cyl(x, ceiling - 0.045, z, 0.111, 0.109, 0.088, iron, 12);
  turned(
    a,
    [x, y, z],
    up,
    [
      [0.305, 0.017],
      [0.309, 0.043],
      [0.238, 0.103],
      [0.14, 0.19],
      [0.095, 0.25],
      [0.089, 0.31],
      [0.052, 0.31],
      [0.052, 0.25],
      [0.103, 0.195],
      [0.2, 0.104],
      [0.305, 0.017]
    ],
    casting,
    24
  );
  ring(a, [x, y + 0.018, z], up, 0.291, 0.315, 0.026, brass);
  a.ball(x, y + 0.012, z, 0.124, 0.14, 0.124, 'engineOpal', 14);
  a.cyl(x, y + 0.36, z, 0.059, 0.071, 0.115, brass, 12);
}
function sconce(a: Builder, x: number, y: number, z: number) {
  a.cyl(x, y + 0.19, -3.477, 0.102, 0.112, 0.058, iron, 12, Math.PI / 2);
  pipe(
    a,
    [
      [x, y + 0.19, -3.49],
      [x, y + 0.19, z],
      [x, y + 0.076, z]
    ],
    0.033,
    brass,
    0.065,
    8
  );
  a.cyl(x, y + 0.096, z, 0.12, 0.17, 0.057, casting, 16);
  a.ball(x, y, z, 0.097, 0.149, 0.097, 'engineOpal', 12);
  ring(a, [x, y - 0.13, z], up, 0.057, 0.081, 0.025, brass, 16);
  for (let k = 0; k < 4; k++) {
    const t = (k * tau) / 4;
    a.rod(
      [x + Math.cos(t) * 0.115, y + 0.077, z + Math.sin(t) * 0.115],
      [x + Math.cos(t) * 0.067, y - 0.134, z + Math.sin(t) * 0.067],
      0.009,
      iron,
      0.009,
      5
    );
  }
}
function pedestals(a: Builder) {
  a.cast = 1;
  a.box(-0.12, -3.493, -2.36, 4.88, 0.207, 1.87, stone);
  a.box(-0.12, -3.353, -2.36, 4.98, 0.078, 1.9, 'engineIvory');
  a.box(-0.12, -3.267, -2.36, 4.82, 0.108, 1.76, stone);
  for (const z of [-1.91, -2.58]) {
    const x = -0.2,
      y = -3.2;
    a.box(x, y + 0.09, z, 0.762, 0.18, 0.64, iron);
    turned(
      a,
      [x, y, z],
      up,
      [
        [0, 0.17],
        [0.35, 0.17],
        [0.35, 0.235],
        [0.315, 0.256],
        [0.3, 0.335],
        [0.275, 0.355],
        [0.257, 0.405],
        [0.228, 0.431],
        [0.177, 3.7],
        [0.217, 3.722],
        [0.233, 3.8],
        [0.271, 3.83],
        [0.279, 3.917],
        [0, 3.917]
      ],
      casting,
      24
    );
    for (const [dy, rr] of [
      [0.267, 0.315],
      [0.396, 0.273],
      [3.69, 0.195],
      [3.824, 0.269]
    ])
      ring(a, [x, y + dy, z], up, rr - 0.017, rr + 0.013, 0.027, brass, 24);
    a.box(x, y + 3.97, z, 0.641, 0.116, 0.6, iron);
    a.cast = 0;
    for (let k = 0; k < 10; k++) {
      const t = (tau * k) / 10;
      a.rod(
        [x + 0.224 * Math.cos(t), y + 0.51, z + 0.224 * Math.sin(t)],
        [x + 0.174 * Math.cos(t), y + 3.62, z + 0.174 * Math.sin(t)],
        0.014,
        'engineIron',
        0.01,
        6
      );
    }
    for (const dx of [-0.29, 0.29])
      for (const dz of [-0.23, 0.23]) a.cyl(x + dx, y + 0.193, z + dz, 0.042, 0.042, 0.041, polished, 6);
    a.cast = 1;
  }
  a.box(-0.2, 0.827, -2.245, 0.74, 0.164, 1.4, casting);
}
function beam(a: Builder) {
  const pivotX = -0.2,
    pivotY = 1.055,
    theta = 0.226,
    left = 1.59,
    right = 1.72,
    z = -2.245;
  const body = new a.T.Shape();
  body.moveTo(-left, 0.108);
  body.bezierCurveTo(-1.18, 0.104, -0.59, 0.375, -0.06, 0.387);
  body.quadraticCurveTo(0.17, 0.396, 0.47, 0.315);
  body.bezierCurveTo(0.87, 0.216, 1.31, 0.121, right, 0.1);
  body.quadraticCurveTo(right + 0.09, 0, right, -0.1);
  body.bezierCurveTo(1.17, -0.13, 0.42, -0.39, -0.01, -0.36);
  body.bezierCurveTo(-0.61, -0.354, -1.2, -0.131, -left, -0.104);
  body.quadraticCurveTo(-left - 0.08, 0.002, -left, 0.108);
  body.closePath();
  const windows: XY[][] = [
    [
      [-1.28, -0.024],
      [-1.25, 0.045],
      [-0.76, 0.181],
      [-0.71, 0.143],
      [-0.66, -0.138],
      [-0.77, -0.125]
    ],
    [
      [-0.62, 0.176],
      [-0.52, 0.223],
      [-0.256, 0.272],
      [-0.209, 0.21],
      [-0.22, -0.211],
      [-0.3, -0.222],
      [-0.567, -0.157]
    ],
    [
      [0.236, -0.19],
      [0.211, 0.16],
      [0.277, 0.251],
      [0.63, 0.181],
      [0.59, -0.146],
      [0.49, -0.177]
    ],
    [
      [0.717, -0.137],
      [0.77, 0.144],
      [0.88, 0.132],
      [1.38, 0.026],
      [1.38, -0.029],
      [0.814, -0.111]
    ]
  ];
  for (const contour of windows) {
    const hole = new a.T.Path();
    hole.moveTo(...contour[0]);
    for (const p of contour.slice(1)) hole.lineTo(...p);
    hole.closePath();
    body.holes.push(hole);
  }
  plate(a, body, [pivotX, pivotY, z], 0.257, casting, theta, 0, 0.012);
  const point = (along: number): Point => [pivotX + Math.cos(theta) * along, pivotY + Math.sin(theta) * along, z];
  for (const along of [-left, 0, right]) {
    const [x, y] = point(along),
      radius = along === 0 ? 0.2 : 0.135;
    a.cyl(x, y, z, radius, radius, 0.327, iron, 22, Math.PI / 2);
    a.cyl(x, y, z + 0.155, radius * 0.77, radius * 0.77, 0.105, brass, 22, Math.PI / 2);
    a.cyl(x, y, z + 0.223, radius * 0.48, radius * 0.48, 0.055, polished, 12, Math.PI / 2);
  }
  a.cyl(pivotX, pivotY, z, 0.123, 0.123, 1.24, polished, 24, Math.PI / 2);
  for (const pz of [-2.68, -1.82]) {
    const s = new a.T.Shape();
    s.moveTo(-0.2, 0.89);
    s.lineTo(0.2, 0.89);
    s.lineTo(0.17, 1.11);
    s.quadraticCurveTo(0, 1.276, -0.17, 1.11);
    s.closePath();
    plate(a, s, [pivotX, 0, pz], 0.165, iron);
    a.cyl(pivotX, pivotY, pz + 0.096, 0.118, 0.118, 0.041, brass, 18, Math.PI / 2);
  }
  a.cyl(pivotX, pivotY, -1.609, 0.09, 0.101, 0.076, polished, 14, Math.PI / 2);
  return { left: point(-left), right: point(right) };
}
function dial(a: Builder, x: number, y: number, z: number, r: number, angle: number) {
  const pi = Math.PI;
  a.cyl(x, y, z, r * 1.05, r * 1.04, r * 0.32, iron, 24, pi / 2);
  a.mesh(new a.T.CircleGeometry(r * 0.937, 36), 'engineGauge', x, y, z + r * 0.168);
  ring(a, [x, y, z + r * 0.167], front, r * 0.918, r * 1.031, r * 0.12, brass, 36);
  const needle = shape(a, [
    [0, -0.69 * r],
    [0.024 * r, 0.12 * r],
    [0.046 * r, 0.23 * r],
    [0, 0.27 * r],
    [-0.047 * r, 0.23 * r],
    [-0.024 * r, 0.12 * r]
  ]);
  plate(a, needle, [x, y, z + 0.177 * r], 0.014, dark, angle, 0, 0);
  a.cyl(x, y, z + r * 0.195, 0.067 * r, 0.067 * r, 0.016, brass, 12, pi / 2);
}
function gaugeWheel(a: Builder, p: Point, r: number, material = red) {
  const [x, y, z] = p;
  ring(a, p, front, r * 0.859, r, r * 0.155, material, 24);
  a.cyl(x, y, z, r * 0.208, r * 0.208, r * 0.195, brass, 12, Math.PI / 2);
  for (let k = 0; k < 5; k++) {
    const t = (tau * (k + 0.5)) / 5;
    a.rod(
      [x + r * 0.14 * Math.cos(t), y + r * 0.14 * Math.sin(t), z],
      [x + r * 0.88 * Math.cos(t + 0.16), y + r * 0.88 * Math.sin(t + 0.16), z],
      r * 0.061,
      material,
      r * 0.053,
      7
    );
  }
}
function cylinder(a: Builder, pivot: Point) {
  const x = pivot[0],
    z = pivot[2],
    bodyY = -3.2;
  turned(
    a,
    [x, bodyY, z],
    up,
    [
      [0, 0],
      [0.513, 0],
      [0.533, 0.075],
      [0.533, 0.151],
      [0.463, 0.237],
      [0.406, 0.31],
      [0.406, 0.43],
      [0, 0.43]
    ],
    casting,
    28
  );
  a.cyl(x, -2.167, z, 0.42, 0.453, 1.39, wood, 32);
  for (const [y, rr, h] of [
    [-2.82, 0.471, 0.14],
    [-2.48, 0.456, 0.045],
    [-1.9, 0.444, 0.047],
    [-1.46, 0.46, 0.155]
  ])
    ring(a, [x, y, z], up, rr - 0.043, rr, h, y === -2.82 || y === -1.46 ? iron : brass, 32);
  turned(
    a,
    [x, -1.47, z],
    up,
    [
      [0, 0],
      [0.466, 0],
      [0.467, 0.071],
      [0.431, 0.102],
      [0.392, 0.107],
      [0.293, 0.178],
      [0.158, 0.209],
      [0.144, 0.248],
      [0.152, 0.252],
      [0.149, 0.299],
      [0, 0.299]
    ],
    casting,
    30
  );
  boltCircle(a, [x, -1.383, z], up, 0.418, 0.026, 0.035, 12, polished);
  a.cyl(x, -1.135, z, 0.115, 0.141, 0.105, brass, 18);
  a.rod([x, -1.15, z], [x, 0.15, z], 0.065, polished, 0.059, 16);
  a.box(x, 0.057, z, 0.387, 0.166, 0.239, casting);
  for (const sx of [-1, 1]) {
    const rx = x + sx * 0.227;
    a.rod([rx, -1.337, z], [rx, 0.167, z], 0.033, polished, 0.033, 10);
    a.box(rx, 0.064, z, 0.088, 0.18, 0.162, brass);
    a.rod([x, 0.072, z + sx * 0.1], [pivot[0], pivot[1], pivot[2] + sx * 0.11], 0.042, iron, 0.049, 10);
  }
  const cx = x + 0.4,
    cz = z + 0.217;
  a.box(cx, -2.02, cz, 0.31, 0.94, 0.4, casting);
  a.box(cx, -1.995, cz + 0.21, 0.342, 0.84, 0.066, iron);
  for (const sx of [-1, 1])
    for (const sy of [-1, 0, 1])
      a.cyl(cx + sx * 0.134, -2 + sy * 0.34, cz + 0.25, 0.024, 0.024, 0.023, polished, 6, Math.PI / 2);
  const trapX = cx + 0.45;
  pipe(
    a,
    [
      [cx, -1.57, cz],
      [cx, -1.25, cz],
      [trapX, -1.25, cz],
      [trapX, -2.57, cz]
    ],
    0.07,
    copper,
    0.131,
    12
  );
  turned(
    a,
    [trapX, -2.84, cz],
    up,
    [
      [0, 0],
      [0.102, 0],
      [0.138, 0.057],
      [0.147, 0.141],
      [0.134, 0.195],
      [0.153, 0.215],
      [0.153, 0.245],
      [0.126, 0.26],
      [0.082, 0.289],
      [0, 0.289]
    ],
    iron,
    16
  );
  ring(a, [trapX, -2.604, cz], up, 0.119, 0.157, 0.027, brass, 16);
  a.rod([trapX, -2.84, cz], [trapX, -3.227, cz], 0.05, copper, 0.05, 12);
  ring(a, [trapX, -3.195, cz], up, 0.037, 0.084, 0.038, iron, 12);
  const gx = cx + 0.25,
    gz = cz + 0.34;
  a.rod([cx, -1.72, cz + 0.11], [gx, -1.56, gz], 0.064, brass, 0.058, 9);
  turned(
    a,
    [gx, -1.6, gz],
    up,
    [
      [0, 0],
      [0.106, 0],
      [0.108, 0.07],
      [0.056, 0.119],
      [0.05, 0.16],
      [0.066, 0.176],
      [0.059, 0.211],
      [0, 0.211]
    ],
    brass,
    12
  );
  a.rod([gx, -1.45, gz], [gx, -0.77, gz], 0.024, polished, 0.022, 9);
  a.cyl(gx, -1.278, gz, 0.056, 0.06, 0.116, brass, 12);
  for (const [dx, dz] of [
    [-0.137, -0.042],
    [0.137, 0.042]
  ]) {
    a.rod([gx, -0.8, gz], [gx + dx, -1.151, gz + dz], 0.014, brass, 0.015, 7);
    a.rod([gx + dx, -1.151, gz + dz], [gx, -1.29, gz], 0.014, brass, 0.013, 7);
    a.ball(gx + dx, -1.151, gz + dz, 0.062, 0.067, 0.062, brass, 10);
  }
  a.ball(gx, -0.79, gz, 0.046, 0.042, 0.046, brass, 9);
}

function curvedSpoke(a: Builder, radius: number) {
  const s = new a.T.Shape();
  s.moveTo(0.14, -0.084);
  s.bezierCurveTo(0.46, -0.244, 0.61, -0.228, 0.84, -0.079);
  s.bezierCurveTo(0.97, -0.004, 1.029, 0.038, radius, -0.011);
  s.lineTo(radius, 0.086);
  s.bezierCurveTo(1.04, 0.174, 0.939, 0.142, 0.766, 0.036);
  s.bezierCurveTo(0.518, -0.111, 0.367, -0.065, 0.184, 0.118);
  s.closePath();
  return s;
}
function belt(a: Builder, large: XY, small: XY, r: number, q: number, z: number) {
  const dx = small[0] - large[0],
    dy = small[1] - large[1],
    phi = Math.atan2(dy, dx),
    spread = Math.acos((r - q) / Math.hypot(dx, dy));
  const top = phi + spread,
    bottom = phi - spread;
  function outline(target: Shape | Path, r1: number, r2: number) {
    target.moveTo(large[0] + r1 * Math.cos(top), large[1] + r1 * Math.sin(top));
    target.absarc(large[0], large[1], r1, top, bottom + tau, false);
    target.lineTo(small[0] + r2 * Math.cos(bottom), small[1] + r2 * Math.sin(bottom));
    target.absarc(small[0], small[1], r2, bottom, top, false);
    target.closePath();
  }
  const s = new a.T.Shape(),
    inner = new a.T.Path();
  outline(s, r + 0.024, q + 0.024);
  outline(inner, r, q);
  s.holes.push(inner);
  plate(a, s, [0, 0, z], 0.111, 'engineLeather', 0, 0, 0);
}
function flywheel(a: Builder, end: Point) {
  const x = 1.4,
    y = -1.87,
    z = -1.47,
    r = 1.282;
  const pin: Point = [x + 0.388, y + 0.305, -2.28];
  for (const pz of [-2.08, -2.8]) {
    const px = x,
      h = -3.212;
    a.box(px, h + 0.087, pz, 0.82, 0.175, 0.4, iron);
    const standard = new a.T.Shape();
    standard.moveTo(-0.358, h + 0.12);
    standard.lineTo(0.358, h + 0.12);
    standard.quadraticCurveTo(0.29, h + 0.53, 0.18, y + 0.016);
    standard.quadraticCurveTo(0, y + 0.23, -0.18, y + 0.016);
    standard.quadraticCurveTo(-0.25, h + 0.68, -0.358, h + 0.12);
    standard.closePath();
    plate(a, standard, [px, 0, pz], 0.246, casting, 0, 0, 0.022);
    a.cyl(px, y, pz, 0.192, 0.192, 0.325, iron, 20, Math.PI / 2);
    ring(a, [px, y, pz + 0.164], front, 0.094, 0.157, 0.037, brass, 20);
    a.box(px, y + 0.097, pz, 0.44, 0.067, 0.32, iron);
    for (const sx of [-1, 1]) a.cyl(px + sx * 0.169, y + 0.149, pz, 0.031, 0.031, 0.075, polished, 6);
  }
  a.cyl(x, y, -2.1, 0.092, 0.092, 1.74, polished, 22, Math.PI / 2);
  const angle = Math.atan2(pin[1] - y, pin[0] - x);
  const crank = new a.T.Shape();
  crank.moveTo(-0.19, -0.094);
  crank.quadraticCurveTo(-0.276, 0, -0.19, 0.115);
  crank.quadraticCurveTo(-0.064, 0.2, 0.09, 0.136);
  crank.lineTo(0.516, 0.104);
  crank.quadraticCurveTo(0.626, 0, 0.516, -0.104);
  crank.lineTo(0.08, -0.14);
  crank.quadraticCurveTo(-0.055, -0.213, -0.19, -0.094);
  crank.closePath();
  plate(a, crank, [x, y, pin[2]], 0.158, red, angle, 0, 0.008);
  for (const [px, py] of [
    [x, y],
    [pin[0], pin[1]]
  ])
    a.cyl(px, py, pin[2] + 0.05, 0.091, 0.091, 0.216, polished, 16, Math.PI / 2);
  const dx = end[0] - pin[0],
    dy = end[1] - pin[1],
    length = Math.hypot(dx, dy);
  const rod = shape(a, [
    [0, -0.077],
    [0.14, -0.103],
    [0.28, -0.069],
    [length - 0.21, -0.052],
    [length - 0.09, -0.077],
    [length, -0.072],
    [length, 0.072],
    [length - 0.09, 0.077],
    [length - 0.21, 0.052],
    [0.28, 0.069],
    [0.14, 0.103],
    [0, 0.077]
  ]);
  plate(a, rod, [pin[0], pin[1], pin[2] + 0.105], 0.093, polished, Math.atan2(dy, dx), 0, 0.008);
  for (const [px, py, rr] of [
    [pin[0], pin[1], 0.133],
    [end[0], end[1], 0.101]
  ]) {
    ring(a, [px, py, pin[2] + 0.102], front, rr * 0.48, rr, 0.116, iron, 18);
    a.cyl(px, py, pin[2] + 0.172, rr * 0.49, rr * 0.49, 0.033, brass, 12, Math.PI / 2);
  }
  ring(a, [x, y, z], front, r - 0.161, r - 0.022, 0.194, red, 56, 0.018);
  ring(a, [x, y, z], front, r - 0.026, r + 0.018, 0.214, polished, 56, 0.009);
  for (const dz of [-0.099, 0.099]) ring(a, [x, y, z + dz], front, r - 0.104, r - 0.086, 0.008, brass, 56, 0.001);
  const sp = curvedSpoke(a, r - 0.133);
  for (let i = 0; i < 8; i++) plate(a, sp, [x, y, z], 0.125, red, 0.116 + (i * tau) / 8, 0, 0.014);
  turned(
    a,
    [x, y, z],
    front,
    [
      [0, -0.176],
      [0.165, -0.176],
      [0.197, -0.132],
      [0.224, -0.12],
      [0.229, 0.09],
      [0.206, 0.121],
      [0.165, 0.147],
      [0.157, 0.173],
      [0.096, 0.173],
      [0, 0.173]
    ],
    red,
    28
  );
  ring(a, [x, y, z + 0.169], front, 0.085, 0.156, 0.036, brass, 28);
  a.cyl(x, y, z + 0.203, 0.086, 0.09, 0.072, polished, 16, Math.PI / 2);
  boltCircle(a, [x, y, z + 0.115], front, 0.187, 0.025, 0.026, 6, 'engineSteel');
  const pulleyZ = -2.99,
    lo: XY = [x, y],
    hi: XY = [2.63, 0.88];
  for (const [cx, cy, rr] of [
    [x, y, 0.42],
    [hi[0], hi[1], 0.26]
  ]) {
    turned(
      a,
      [cx, cy, pulleyZ],
      front,
      [
        [0, -0.087],
        [rr - 0.018, -0.087],
        [rr, -0.078],
        [rr, 0.078],
        [rr - 0.018, 0.087],
        [0, 0.087]
      ],
      iron,
      28
    );
    a.cyl(cx, cy, pulleyZ + 0.069, rr * 0.4, rr * 0.43, 0.08, brass, 15, Math.PI / 2);
    for (let i = 0; i < 5; i++) {
      const t = (tau * i) / 5;
      a.cyl(
        cx + Math.cos(t) * rr * 0.72,
        cy + Math.sin(t) * rr * 0.72,
        pulleyZ + 0.087,
        rr * 0.075,
        rr * 0.075,
        0.02,
        dark,
        10,
        Math.PI / 2
      );
    }
  }
  a.box(2.63, 0.87, -3.32, 0.39, 0.43, 0.18, iron);
  a.rod([2.63, 0.88, -3.42], [2.63, 0.88, pulleyZ + 0.14], 0.077, polished, 0.077, 15);
  belt(a, lo, hi, 0.422, 0.262, pulleyZ);
}
function boiler(a: Builder, cylinderPin: Point) {
  const x = -2.76,
    y = -1.91,
    z = -2.17;
  a.cast = 1;
  a.box(x, -3.318, z, 1.38, 0.55, 2.11, stone);
  a.box(x, -2.799, z, 1.34, 0.49, 2.055, 'engineSoot');
  a.box(x, -2.54, z, 1.38, 0.092, 2.11, stone);
  a.cyl(x, y, z, 0.587, 0.587, 2.14, iron, 32, Math.PI / 2);
  for (const pz of [-3.17, -2.66, -2.18, -1.61, -1.129]) {
    ring(a, [x, y, pz], front, 0.567, 0.609, 0.067, pz === -1.129 ? brass : dark, 32);
  }
  turned(
    a,
    [x, y, -1.106],
    front,
    [
      [0, -0.047],
      [0.57, -0.047],
      [0.588, -0.035],
      [0.582, 0.021],
      [0.51, 0.05],
      [0.41, 0.109],
      [0.23, 0.157],
      [0, 0.171]
    ],
    iron,
    32
  );
  boltCircle(a, [x, y, -1.082], front, 0.53, 0.033, 0.042, 14, polished);
  turned(
    a,
    [x, y, -0.932],
    front,
    [
      [0, -0.055],
      [0.137, -0.055],
      [0.147, -0.022],
      [0.139, 0.023],
      [0.102, 0.029],
      [0.089, 0.081],
      [0, 0.081]
    ],
    brass,
    18
  );
  gaugeWheel(a, [x, y, -0.831], 0.181, red);
  pipe(
    a,
    [
      [x - 0.217, -1.4, -1.39],
      [x - 0.217, -1.045, -1.39],
      [x - 0.217, -1.045, -1.119]
    ],
    0.039,
    brass,
    0.091,
    10
  );
  dial(a, x - 0.217, -0.934, -1.117, 0.178, 0.75);
  a.rod([x + 0.346, -2.23, -0.924], [x + 0.346, -1.63, -0.924], 0.034, 'enginePorcelain', 0.034, 12);
  a.rod([x + 0.346, -2.23, -0.924], [x + 0.346, -1.94, -0.924], 0.035, 'engineWater', 0.035, 12);
  for (const yy of [-2.251, -1.618]) {
    a.rod([x + 0.347, yy, -1.154], [x + 0.347, yy, -0.92], 0.052, brass, 0.045, 10);
    a.cyl(x + 0.347, yy, -0.924, 0.05, 0.051, 0.07, brass, 10);
  }
  const apron = new a.T.Shape(),
    archRadius = 0.332,
    top = -2.958,
    bottom = -3.265;
  apron.moveTo(-0.466, bottom - 0.035);
  apron.lineTo(0.466, bottom - 0.035);
  apron.lineTo(0.466, top);
  apron.quadraticCurveTo(0.431, -2.573, 0, -2.565);
  apron.quadraticCurveTo(-0.431, -2.573, -0.466, top);
  apron.closePath();
  const hole = new a.T.Path();
  hole.moveTo(-archRadius, bottom + 0.056);
  hole.lineTo(archRadius, bottom + 0.056);
  hole.lineTo(archRadius, top);
  hole.absarc(0, top, archRadius, 0, Math.PI, false);
  hole.closePath();
  apron.holes.push(hole);
  const fire = new a.T.Shape();
  fire.moveTo(-0.361, bottom + 0.029);
  fire.lineTo(0.361, bottom + 0.029);
  fire.lineTo(0.361, top);
  fire.absarc(0, top, 0.361, 0, Math.PI, false);
  fire.closePath();
  plate(a, fire, [x, 0, -1.104], 0.021, 'engineFire', 0, 0, 0, [
    -0.361,
    bottom + 0.029,
    0.722,
    top + 0.361 - bottom - 0.029
  ]);
  plate(a, apron, [x, 0, -1.051], 0.119, iron, 0, 0, 0.009);
  for (let i = -3; i <= 3; i++) {
    const xx = i * 0.091,
      max = top + Math.sqrt(archRadius * archRadius - xx * xx);
    a.rod([x + xx, bottom + 0.035, -1.034], [x + xx, max + 0.032, -1.034], 0.022, dark, 0.02, 7);
  }
  a.box(x, -3.287, -1.026, 0.927, 0.072, 0.18, iron);
  for (const xx of [-0.42, 0.42])
    for (const yy of [-3.2, -2.9]) a.cyl(x + xx, yy, -0.987, 0.026, 0.026, 0.036, polished, 6, Math.PI / 2);
  a.cyl(x, -1.237, -2.55, 0.204, 0.253, 0.19, copper, 24);
  turned(
    a,
    [x, -1.16, -2.55],
    up,
    [
      [0, 0],
      [0.192, 0],
      [0.196, 0.055],
      [0.147, 0.117],
      [0.126, 0.229],
      [0.089, 0.255],
      [0, 0.255]
    ],
    brass,
    20
  );
  pipe(
    a,
    [
      [x, -1.0, -2.55],
      [x, -0.44, -2.55],
      [cylinderPin[0] + 0.47, -0.44, -2.55],
      [cylinderPin[0] + 0.47, -0.44, cylinderPin[2] + 0.2],
      [cylinderPin[0] + 0.47, -1.61, cylinderPin[2] + 0.2]
    ],
    0.083,
    copper,
    0.16,
    12
  );
  for (const px of [-2.55, -2.14, -1.53]) {
    ring(a, [px, -0.44, -2.55], east, 0.055, 0.119, 0.048, brass, 14);
  }
  a.cyl(x, -0.41, -2.55, 0.106, 0.118, 0.118, brass, 14);
  a.rod([x, -0.408, -2.55], [x, -0.408, -2.348], 0.04, brass, 0.044, 10);
  gaugeWheel(a, [x, -0.408, -2.336], 0.141, red);
  a.cyl(-2.97, 0.96, -3.045, 0.233, 0.253, 4.52, 'engineSoot', 22);
  for (const yy of [-1.21, -0.42, 0.83, 2.26, 3.08])
    ring(a, [-2.97, yy, -3.045], up, 0.233, 0.271, 0.058, iron, 22);
  for (const yy of [0.25, 2.72]) {
    a.rod([-2.97, yy, -3.25], [-2.97, yy, -3.52], 0.05, iron, 0.05, 8);
    ring(a, [-2.97, yy, -3.045], up, 0.237, 0.264, 0.057, iron, 20);
  }
}
function serviceManifold(a: Builder) {
  const z = 3.219;
  for (const x of [-2.77, -2.34, -1.89]) {
    pipe(
      a,
      [
        [x, -3.51, z - 0.26],
        [x, -2.85, z - 0.26],
        [x, -2.85, z],
        [x, 0.61, z],
        [x, 0.61, 3.51]
      ],
      0.052,
      copper,
      0.102,
      10
    );
    for (const yy of [-2.43, -0.55, 0.39]) ring(a, [x, yy, z], up, 0.041, 0.065, 0.047, brass, 12);
    a.rod([x, -1.93, z + 0.08], [x, -1.93, z - 0.13], 0.078, brass, 0.067, 10);
    gaugeWheel(a, [x, -1.93, z - 0.14], 0.139);
    const r = x === -2.34 ? 0.16 : 0.126;
    a.rod([x, -0.98, z], [x, -0.98, z - 0.12], 0.046, brass, 0.044, 10);
    const dialStart = a.parts.length;
    dial(a, 0, 0, 0, r, x + 3.28);
    const frame = new a.T.Matrix4().makeRotationY(Math.PI);
    frame.setPosition(x, -0.97, z - 0.128);
    for (let i = dialStart; i < a.parts.length; i++) a.parts[i].m.premultiply(frame);
  }
  a.cast = 0;
  a.box(2.18, -2.84, 3.28, 1.54, 0.105, 0.44, wood);
  for (const x of [1.57, 2.78]) {
    a.rod([x, -2.86, 3.18], [x, -3.15, 3.43], 0.043, iron, 0.039, 7);
    a.box(x, -3.11, 3.46, 0.104, 0.26, 0.061, iron);
  }
  for (const [x, size] of [
    [1.72, 0.68],
    [1.96, 0.52],
    [2.19, 0.62],
    [2.42, 0.44]
  ]) {
    const y = -1.4;
    const open = new a.T.Shape();
    open.moveTo(-0.038, 0.064);
    open.lineTo(-0.046, -size * 0.43);
    open.lineTo(-0.024, -size * 0.59);
    open.lineTo(0.028, -size * 0.59);
    open.lineTo(0.045, -size * 0.43);
    open.lineTo(0.032, 0.06);
    open.bezierCurveTo(0.12, 0.072, 0.135, 0.162, 0.12, 0.216);
    open.lineTo(0.046, 0.142);
    open.lineTo(-0.02, 0.15);
    open.lineTo(-0.081, 0.213);
    open.lineTo(-0.068, 0.262);
    open.bezierCurveTo(-0.188, 0.216, -0.145, 0.101, -0.038, 0.064);
    open.closePath();
    plate(a, open, [x, y, 3.488], 0.029, polished, (x % 1) * 0.4, Math.PI, 0.004);
    a.rod([x, y + 0.17, 3.54], [x, y + 0.17, 3.44], 0.02, brass, 0.022, 6);
  }
}
function machineStation(a: Builder, x: number, z: number, facing: number, build: () => void) {
  const begin = a.parts.length;
  build();
  const placement = new a.T.Matrix4().makeRotationY(facing);
  placement.setPosition(x, -a.grid.halfExtent + 0.013, z);
  for (const part of a.parts.slice(begin)) part.m.premultiply(placement);
}

function accumulator(a: Builder) {
  a.cast = 1;
  a.cyl(0, 0.095, 0, 0.77, 0.81, 0.19, stone, 12);
  turned(
    a,
    [0, 0.19, 0],
    up,
    [
      [0, 0],
      [0.67, 0],
      [0.67, 0.068],
      [0.55, 0.12],
      [0.46, 0.21],
      [0.45, 0.29],
      [0, 0.29]
    ],
    iron,
    20
  );
  const body: XY[] = [
    [0, 0],
    [0.38, 0],
    [0.49, 0.07],
    [0.54, 0.22],
    [0.545, 0.31],
    [0.545, 2.06],
    [0.53, 2.22],
    [0.47, 2.34],
    [0.35, 2.44],
    [0.15, 2.52],
    [0, 2.53]
  ];
  turned(a, [0, 0.45, 0], up, body, 'engineClaret', 26);
  for (const y of [0.76, 1.25, 1.87, 2.48]) {
    ring(a, [0, y, 0], up, 0.526, 0.567, 0.058, iron, 22);
    for (const sign of [-1, 1]) a.cyl(0.21 * sign, y, 0.523, 0.032, 0.032, 0.055, polished, 6, Math.PI / 2);
  }
  ring(a, [0, 2.91, 0], up, 0.16, 0.219, 0.092, brass, 16);
  a.cyl(0, 3.02, 0, 0.085, 0.12, 0.18, copper, 14);
  turned(
    a,
    [0, 3.09, 0],
    up,
    [
      [0, 0],
      [0.13, 0],
      [0.127, 0.039],
      [0.079, 0.065],
      [0.068, 0.145],
      [0.042, 0.169],
      [0, 0.169]
    ],
    brass,
    14
  );
  pipe(
    a,
    [
      [0.245, 2.61, 0.42],
      [0.245, 2.61, 0.645],
      [0.245, 2.33, 0.645]
    ],
    0.034,
    brass,
    0.053,
    8
  );
  pipe(
    a,
    [
      [0.245, 1.18, 0.46],
      [0.245, 1.18, 0.645],
      [0.245, 1.43, 0.645]
    ],
    0.034,
    brass,
    0.053,
    8
  );
  a.cyl(0.245, 1.88, 0.645, 0.022, 0.022, 0.98, 'enginePorcelain', 9);
  a.cyl(0.245, 1.64, 0.645, 0.025, 0.025, 0.47, 'engineWater', 9);
  for (const y of [1.41, 2.34]) ring(a, [0.245, y, 0.645], up, 0.022, 0.058, 0.092, brass, 10);
  pipe(
    a,
    [
      [-0.169, 2.71, 0.24],
      [-0.169, 2.94, 0.24],
      [-0.169, 2.94, 0.497]
    ],
    0.04,
    copper,
    0.075,
    8
  );
  dial(a, -0.169, 3.08, 0.5, 0.203, 0.86);
  pipe(
    a,
    [
      [-0.38, 0.57, 0.19],
      [-0.72, 0.57, 0.19],
      [-0.72, 0.57, -0.72],
      [-0.72, 0.019, -0.72]
    ],
    0.078,
    copper,
    0.11,
    10
  );
  ring(a, [-0.72, 0.043, -0.72], up, 0.072, 0.142, 0.076, iron, 12);
  ring(a, [-0.7, 0.57, -0.1], front, 0.066, 0.104, 0.041, brass, 12);
  a.rod([-0.72, 0.57, -0.23], [-0.72, 0.823, -0.23], 0.04, brass, 0.037, 9);
  const start = a.parts.length;
  gaugeWheel(a, [0, 0, 0], 0.182);
  const swivel = new a.T.Matrix4().makeRotationX(-Math.PI / 2);
  swivel.setPosition(-0.72, 0.85, -0.23);
  for (const part of a.parts.slice(start)) part.m.premultiply(swivel);
}

function duplexFeedPump(a: Builder) {
  a.cast = 1;
  const outline: XY[] = [
    [-0.65, 0.08],
    [0.65, 0.08],
    [0.76, 0.18],
    [0.76, 0.26],
    [0.57, 0.32],
    [0.48, 0.48],
    [-0.48, 0.48],
    [-0.57, 0.32],
    [-0.76, 0.26],
    [-0.76, 0.18]
  ];
  a.box(0, 0.087, 0, 1.79, 0.174, 2.37, stone);
  for (const z of [-0.67, 0.59]) plate(a, shape(a, outline), [0, 0, z], 0.36, casting, 0, 0, 0.012);
  for (const sign of [-1, 1]) {
    const x = sign * 0.338;
    turned(
      a,
      [x, 0.726, -0.62],
      front,
      [
        [0, -0.51],
        [0.211, -0.51],
        [0.276, -0.451],
        [0.279, -0.402],
        [0.245, -0.36],
        [0.245, 0.34],
        [0.287, 0.36],
        [0.287, 0.443],
        [0.221, 0.473],
        [0, 0.473]
      ],
      wood,
      18
    );
    for (const z of [-1.06, -0.76, -0.41, -0.195]) ring(a, [x, 0.726, z], front, 0.23, 0.267, 0.059, iron, 16);
    a.cyl(x, 0.726, -0.115, 0.147, 0.169, 0.198, casting, 14, Math.PI / 2);
    a.cyl(x, 0.726, 0.108, 0.049, 0.049, 0.437, polished, 10, Math.PI / 2);
    for (const direction of [-1, 1])
      a.rod(
        [x + direction * 0.158, 0.83, -0.192],
        [x + direction * 0.158, 0.83, 0.377],
        0.026,
        polished,
        0.026,
        8
      );
    a.box(x, 0.733, 0.193, 0.297, 0.149, 0.138, brass);
    turned(
      a,
      [x, 0.726, 0.633],
      front,
      [
        [0, -0.313],
        [0.155, -0.313],
        [0.205, -0.252],
        [0.219, -0.19],
        [0.204, 0.206],
        [0.242, 0.237],
        [0.24, 0.294],
        [0.18, 0.323],
        [0, 0.323]
      ],
      casting,
      16
    );
    boltCircle(a, [x, 0.726, 0.944], front, 0.189, 0.026, 0.043, 6, brass);
    a.cyl(x, 1.026, 0.65, 0.111, 0.143, 0.37, iron, 12);
    ring(a, [x, 1.137, 0.65], up, 0.098, 0.153, 0.042, brass, 12);
    a.cyl(x, 1.21, 0.65, 0.076, 0.093, 0.1, polished, 6);
  }
  pipe(
    a,
    [
      [-0.34, 1.005, 0.39],
      [-0.34, 1.34, 0.39],
      [0.34, 1.34, 0.39],
      [0.34, 1.005, 0.39]
    ],
    0.059,
    copper,
    0.13,
    10
  );
  turned(
    a,
    [0, 1.34, 0.39],
    up,
    [
      [0, 0],
      [0.114, 0],
      [0.116, 0.078],
      [0.09, 0.145],
      [0.155, 0.217],
      [0.194, 0.31],
      [0.204, 0.455],
      [0.174, 0.575],
      [0.111, 0.652],
      [0.037, 0.693],
      [0, 0.694]
    ],
    brass,
    18
  );
  a.cyl(0, 2.057, 0.39, 0.038, 0.039, 0.062, polished, 8);
  pipe(
    a,
    [
      [-0.34, 0.635, 0.61],
      [-0.64, 0.635, 0.61],
      [-0.64, 0.328, 0.61],
      [-0.64, 0.328, 1.1]
    ],
    0.075,
    iron,
    0.112,
    10
  );
  ring(a, [-0.64, 0.328, 1.04], front, 0.064, 0.114, 0.051, brass, 12);
  pipe(
    a,
    [
      [0.34, 0.726, -0.89],
      [0.66, 0.726, -0.89],
      [0.66, 1.358, -0.89],
      [0.43, 1.358, -0.89]
    ],
    0.043,
    copper,
    0.091,
    10
  );
  dial(a, 0.434, 1.481, -0.9, 0.147, 0.46);
}

function fitterBench(a: Builder) {
  a.cast = 1;
  const w = 2.48,
    d = 1.05,
    h = 1.27;
  for (const sign of [-1, 1])
    for (const end of [-1, 1]) {
      const x = sign * (w / 2 - 0.15),
        z = end * (d / 2 - 0.13);
      a.rod([x + sign * 0.046, 0.085, z + end * 0.045], [x, 1.2, z], 0.075, iron, 0.06, 7);
      a.box(x + sign * 0.046, 0.049, z + end * 0.045, 0.213, 0.098, 0.212, casting);
      a.rod([x, 0.87, z], [x - sign * 0.34, 1.2, z], 0.036, casting, 0.036, 6);
    }
  a.box(0, 0.343, 0, w - 0.18, 0.081, d - 0.12, wood);
  a.box(0, h - 0.088, 0, w - 0.048, 0.145, d - 0.014, iron);
  for (const z of [-0.35, 0, 0.35]) a.box(0, h, z, w, 0.116, 0.344, wood);
  const x = 0.6;
  turned(
    a,
    [x, h + 0.064, 0.29],
    up,
    [
      [0, 0],
      [0.171, 0],
      [0.197, 0.034],
      [0.193, 0.074],
      [0.148, 0.1],
      [0.137, 0.141],
      [0, 0.141]
    ],
    casting,
    14
  );
  const jaw: XY[] = [
    [-0.105, 0.08],
    [0.105, 0.08],
    [0.108, 0.173],
    [0.077, 0.275],
    [0.074, 0.338],
    [-0.082, 0.338],
    [-0.102, 0.208]
  ];
  plate(a, shape(a, jaw), [x, h + 0.107, 0.449], 0.137, iron, 0, Math.PI / 2, 0.008);
  plate(a, shape(a, jaw), [x, h + 0.107, 0.163], 0.14, casting, 0, Math.PI / 2, 0.008);
  for (const z of [0.163, 0.449]) a.box(x, h + 0.447, z, 0.242, 0.048, 0.084, polished);
  a.rod([x, h + 0.287, 0.175], [x, h + 0.287, 0.61], 0.035, polished, 0.034, 9);
  a.cyl(x, h + 0.287, 0.602, 0.066, 0.06, 0.068, brass, 10, Math.PI / 2);
  const handleA: Point = [x - 0.131, h + 0.134, 0.642],
    handleB: Point = [x + 0.102, h + 0.398, 0.642];
  a.rod(handleA, handleB, 0.013, polished, 0.013, 7);
  a.ball(...handleA, 0.03, 0.031, 0.03, brass, 6);
  a.ball(...handleB, 0.03, 0.031, 0.03, brass, 6);
  const cx = -0.68,
    cz = 0.086;
  turned(
    a,
    [cx, h + 0.06, cz],
    up,
    [
      [0, 0],
      [0.119, 0],
      [0.163, 0.029],
      [0.174, 0.157],
      [0.158, 0.24],
      [0.091, 0.316],
      [0.045, 0.342],
      [0, 0.342]
    ],
    copper,
    16
  );
  pipe(
    a,
    [
      [cx - 0.137, h + 0.267, cz],
      [cx - 0.224, h + 0.306, cz],
      [cx - 0.269, h + 0.216, cz],
      [cx - 0.181, h + 0.162, cz]
    ],
    0.02,
    brass,
    0.039,
    7
  );
  a.rod([cx + 0.129, h + 0.212, cz], [cx + 0.323, h + 0.448, cz], 0.052, brass, 0.015, 9);
  a.cyl(cx, h + 0.403, cz, 0.045, 0.046, 0.035, brass, 9);
  for (const xx of [-0.69, -0.2, 0.33]) {
    const rad = xx < -0.5 ? 0.2 : 0.153;
    ring(a, [xx, 0.3921, 0], up, rad * 0.62, rad, 0.07, polished, 14);
    if (xx < -0.5) ring(a, [xx + 0.028, 0.4575, 0.003], up, rad * 0.62, rad, 0.06, brass, 14);
  }
}

function coalBunker(a: Builder) {
  a.cast = 1;
  const width = 1.28,
    depth = 1.04,
    h = 0.89;
  a.box(0, 0.122, 0, width + 0.04, 0.191, depth + 0.07, iron);
  a.box(0, 0.48, -depth * 0.46, width, h - 0.1, 0.093, wood);
  a.box(0, 0.29, depth * 0.47, width, 0.28, 0.085, wood);
  const wall = shape(a, [
    [-depth * 0.5, 0.105],
    [depth * 0.5, 0.105],
    [depth * 0.5, 0.43],
    [depth * 0.32, 0.47],
    [-depth * 0.32, 0.89],
    [-depth * 0.5, 0.94]
  ]);
  for (const sign of [-1, 1]) {
    plate(a, wall, [sign * (width * 0.5 - 0.026), 0, 0], 0.1, wood, 0, -Math.PI / 2, 0.008);
    a.rod(
      [sign * width * 0.5, 0.43, depth * 0.45],
      [sign * width * 0.5, 0.89, -depth * 0.33],
      0.025,
      iron,
      0.025,
      6
    );
  }
  const rand = random(52890);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4; i++) {
      const z = (j - 1) * 0.29,
        x = (i - 1.5) * 0.27;
      a.mesh(
        new a.T.DodecahedronGeometry(1, 0),
        'engineSoot',
        x + rand() * 0.06,
        0.5 - z * 0.48 + rand() * 0.08,
        z,
        rand() * 2,
        rand() * 2,
        rand() * 2,
        0.18 + rand() * 0.07,
        0.129 + rand() * 0.066,
        0.18 + rand() * 0.05
      );
      a.parts[a.parts.length - 1].convex = true;
    }
  const start: Point = [-0.34, 0.598, 0.066],
    end: Point = [-0.59, 1.51, -0.259];
  a.rod(start, end, 0.027, wood, 0.026, 8);
  const spade = shape(a, [
    [-0.112, -0.045],
    [-0.082, -0.133],
    [0.003, -0.18],
    [0.112, -0.12],
    [0.13, 0.073],
    [0.075, 0.132],
    [-0.09, 0.13]
  ]);
  plate(a, spade, [-0.319, 0.616, 0.086], 0.027, iron, -0.26, 0.14, 0.003);
  const grip = shape(
    a,
    [
      [-0.05, -0.03],
      [-0.133, 0.076],
      [-0.121, 0.18],
      [0.113, 0.18],
      [0.129, 0.093],
      [0.048, -0.025]
    ],
    [
      [
        [-0.082, 0.1],
        [-0.074, 0.142],
        [0.072, 0.142],
        [0.079, 0.103],
        [0.029, 0.036],
        [-0.031, 0.036]
      ]
    ]
  );
  plate(a, grip, end, 0.036, iron, 0.26, 0, 0.004);
}

export function buildEngineHall(a: Builder): void {
  const first = a.parts.length;
  architecture(a);
  a.anchored(
    0,
    -1,
    -1,
    () => {
      pedestals(a);
      const ends = beam(a);
      cylinder(a, ends.left);
      flywheel(a, ends.right);
      boiler(a, ends.left);
      a.cast = 0;
      const x = -0.22,
        z = -1.407;
      a.box(x, -3.257, z, 0.309, 0.072, 0.033, brass);
      a.box(-0.22, -2.894, -1.6, 0.78, 0.267, 0.064, iron);
      a.rod([-0.53, -3.23, -1.71], [-0.53, -2.89, -1.62], 0.026, iron, 0.023, 7);
      a.rod([0.09, -3.23, -1.71], [0.09, -2.89, -1.62], 0.026, iron, 0.023, 7);
      a.mesh(new a.T.PlaneGeometry(0.732, 0.225), 'engineBuilder', -0.22, -2.894, -1.565);
      for (const px of [-0.557, 0.117])
        for (const yy of [-2.973, -2.817]) a.rod([px, yy, -1.57], [px, yy, -1.552], 0.013, brass, 0.013, 7);
    },
    [0]
  );
  a.anchored(0, 1, 0, () => pendant(a, -0.42, 2.18, 0.12, (2.81 * a.grid.size) / 3 - a.grid.wallOffset), [2]);
  a.anchored(0, -1, -1, () => sconce(a, 2.82, 0.43, -3.18), [1]);
  a.anchored(0, -1, 1, () => serviceManifold(a));
  const edge = a.grid.halfExtent;
  machineStation(a, -edge + 2.06, -1.6, 0.46, () => accumulator(a));
  machineStation(a, edge - 2.31, -1.65, -0.48, () => duplexFeedPump(a));
  machineStation(a, edge - 3.4, edge - 1.28, Math.PI, () => fitterBench(a));
  machineStation(a, -edge + 1.28, -edge + 1.68, 0.28, () => coalBunker(a));
  a.cast = 1;
  const low = -edge + 0.341,
    stationX = edge - 2.31,
    stationAngle = -0.48;
  const outletX = stationX - 0.64 * Math.cos(stationAngle) + 1.1 * Math.sin(stationAngle);
  const outletZ = -1.65 + 0.64 * Math.sin(stationAngle) + 1.1 * Math.cos(stationAngle);
  const bendX = outletX + 0.31 * Math.sin(stationAngle),
    bendZ = outletZ + 0.31 * Math.cos(stationAngle);
  pipe(
    a,
    [
      [outletX, low, outletZ],
      [bendX, low, bendZ],
      [bendX, low, -0.4],
      [edge - 1.26, low, -0.4],
      [edge - 1.26, low, -edge + 0.4],
      [-2.03, low, -edge + 0.4],
      [-2.03, -edge + 1.42, -edge + 0.4],
      [-2.03, -edge + 1.42, -edge + 0.7],
      [-2.34, -edge + 1.42, -edge + 0.7]
    ],
    0.073,
    copper,
    0.14,
    10
  );
  ring(a, [-2.225, -edge + 1.42, -edge + 0.7], east, 0.067, 0.116, 0.049, brass, 12);
  for (const z of [-1.71, -3.18, -4.52]) {
    ring(a, [edge - 1.26, low, z], front, 0.066, 0.115, 0.047, brass, 12);
    a.box(edge - 1.26, low - 0.19, z, 0.243, 0.257, 0.115, iron);
  }
  for (let i = first; i < a.parts.length; i++) {
    const part = a.parts[i];
    if (!part.convex) continue;
    if ([casting, iron, red, polished, dark, 'engineSoot'].includes(part.mat.name))
      part.cutMaterial = a.mats.get('engineCut');
    else if ([brass, copper, stone, 'engineIvory', wood, 'engineLeather'].includes(part.mat.name))
      part.cutMaterial = part.mat;
  }
  a.cast = 1;
}
