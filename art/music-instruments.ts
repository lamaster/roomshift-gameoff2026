import { cartouche } from './insignia';
import * as T from 'three';
import type { Builder } from '../src/geometry';
import { random } from '../src/materials';

type Plan = [number, number];
type Point = [number, number, number];
type Finish = T.MeshStandardMaterial;

const floorY = -3.594;
const leftX = -2.73;
const frontZ = 0.18;
const width = 2.5;
const length = 2.82;
const tau = Math.PI * 2;

function planOutline(front: number): Plan[] {
  const s = new T.Shape();
  s.moveTo(0.049, front);
  s.lineTo(2.443, front);
  s.quadraticCurveTo(2.5, front, 2.5, front + 0.065);
  s.lineTo(2.5, 0.999);
  s.bezierCurveTo(2.5, 1.294, 2.295, 1.441, 2.025, 1.571);
  s.bezierCurveTo(1.718, 1.719, 1.493, 1.873, 1.445, 2.112);
  s.bezierCurveTo(1.349, 2.593, 1.113, 2.816, 0.743, 2.816);
  s.bezierCurveTo(0.367, 2.816, 0.09, 2.704, 0.026, 2.484);
  s.quadraticCurveTo(0, 2.392, 0, 2.215);
  s.lineTo(0, front + 0.066);
  s.quadraticCurveTo(0, front, 0.049, front);
  const points = s.getPoints(6);
  points.pop();
  return points.map((p) => [p.x, p.y]);
}

function inset(plan: Plan[], scaleU: number, scaleV = scaleU, centerU = 1.23, centerV = 1.55): Plan[] {
  return plan.map(([u, v]) => [centerU + (u - centerU) * scaleU, centerV + (v - centerV) * scaleV]);
}

function slab(contour: Plan[], bottom: number, top: number, holes: Plan[][] = []) {
  const pos: number[] = [],
    norm: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  const loops = [contour, ...holes];
  const outline = loops.flat();
  const flat = contour.map((p) => new T.Vector2(...p));
  const triangles = T.ShapeUtils.triangulateShape(
    flat,
    holes.map((h) => h.map((p) => new T.Vector2(...p)))
  );
  const add = (u: number, h: number, v: number, nx: number, ny: number, nz: number, s: number, t: number) => {
    pos.push(u, h, -v);
    norm.push(nx, ny, nz);
    uv.push(s, t);
  };
  for (const [height, ny] of [
    [top, 1],
    [bottom, -1]
  ]) {
    const first = pos.length / 3;
    for (const [u, v] of outline) add(u, height, v, 0, ny, 0, u / width, v / length);
    for (const [i, j, k] of triangles) {
      if (ny === 1) idx.push(first + i, first + j, first + k);
      else idx.push(first + k, first + j, first + i);
    }
  }
  for (let l = 0; l < loops.length; l++) {
    const loop = l === 0 ? loops[l] : loops[l].slice().reverse();
    const lengths = loop.map((p, i) =>
      Math.hypot(loop[(i + 1) % loop.length][0] - p[0], loop[(i + 1) % loop.length][1] - p[1])
    );
    const perimeter = lengths.reduce((a, b) => a + b, 0);
    let s = 0;
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i],
        q = loop[(i + 1) % loop.length],
        prev = loop[(i + loop.length - 1) % loop.length],
        next = loop[(i + 2) % loop.length];
      const dx = q[0] - p[0],
        dv = q[1] - p[1],
        nx = dv / lengths[i],
        nz = dx / lengths[i];
      const first = pos.length / 3;
      function sideNormal(a: Plan, b: Plan) {
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
          ox = (b[1] - a[1]) / length,
          oz = (b[0] - a[0]) / length;
        if (ox * nx + oz * nz < 0.76) return [nx, nz];
        const len = Math.hypot(ox + nx, oz + nz);
        return [(ox + nx) / len, (oz + nz) / len];
      }
      const n0 = sideNormal(prev, p),
        n1 = sideNormal(q, next),
        s0 = s / perimeter,
        s1 = (s + lengths[i]) / perimeter;
      add(p[0], bottom, p[1], n0[0], 0, n0[1], s0, 0.05);
      add(q[0], bottom, q[1], n1[0], 0, n1[1], s1, 0.05);
      add(q[0], top, q[1], n1[0], 0, n1[1], s1, 0.95);
      add(p[0], top, p[1], n0[0], 0, n0[1], s0, 0.95);
      idx.push(first, first + 1, first + 2, first, first + 2, first + 3);
      s += lengths[i];
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return geo;
}

class RepeatedSolids {
  private p: number[] = [];
  private n: number[] = [];
  private uv: number[] = [];
  private colors: number[] = [];
  private indices: number[] = [];
  private vector = new T.Vector3();
  private normal = new T.Matrix3();

  add(g: T.BufferGeometry, m: T.Matrix4, tint = 1) {
    const start = this.p.length / 3,
      position = g.getAttribute('position'),
      normals = g.getAttribute('normal'),
      tex = g.getAttribute('uv');
    this.normal.getNormalMatrix(m);
    for (let i = 0; i < position.count; i++) {
      this.vector.fromBufferAttribute(position, i).applyMatrix4(m);
      this.p.push(this.vector.x, this.vector.y, this.vector.z);
      this.vector.fromBufferAttribute(normals, i).applyNormalMatrix(this.normal);
      this.n.push(this.vector.x, this.vector.y, this.vector.z);
      this.uv.push(tex ? tex.getX(i) : 0, tex ? tex.getY(i) : 0);
      this.colors.push(tint, tint, tint);
    }
    for (let i = 0; i < (g.index?.count ?? position.count); i++)
      this.indices.push(start + (g.index ? g.index.getX(i) : i));
  }

  geometry() {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    geo.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    geo.setIndex(this.indices);
    return geo;
  }
}

function musicPaper(c: CanvasRenderingContext2D, w: number, h: number) {
  const rng = random(1872),
    cx = w * 0.5;
  c.fillStyle = '#d5c3a2';
  c.fillRect(0, 0, w, h);
  for (let side = 0; side < 2; side++) {
    const x = side * cx;
    const page = c.createLinearGradient(x, 0, x + cx, 0);
    page.addColorStop(0, side ? '#94795c' : '#ab9678');
    page.addColorStop(0.09, '#e0d0ad');
    page.addColorStop(0.46, '#f0dfb9');
    page.addColorStop(0.89, '#e0cba5');
    page.addColorStop(1, side ? '#b49b7c' : '#9b8062');
    c.fillStyle = page;
    c.fillRect(x, 0, cx, h);
    c.textAlign = 'center';
    c.fillStyle = '#44392e';
    c.font = side ? 'italic 14px Georgia, serif' : 'bold 22px Georgia, serif';
    cartouche(c, side ? 'Andante con moto' : 'NOCTURNE', x + cx * 0.5, side ? 31 : 34);
    c.font = 'italic 9px Georgia, serif';
    cartouche(c, side ? 'II' : 'pour le pianoforte', x + cx * 0.5, side ? 45 : 49);
    for (let group = 0; group < 3; group++) {
      const top = 67 + group * 68,
        left = x + 17,
        right = x + cx - 14;
      c.strokeStyle = '#62523d';
      c.lineWidth = 0.7;
      for (const stem of [0, 27])
        for (let j = 0; j < 5; j++) {
          c.beginPath();
          c.moveTo(left, top + stem + j * 2.7);
          c.lineTo(right, top + stem + j * 2.7);
          c.stroke();
        }
      for (let k = 0; k <= 3; k++) {
        const bx = left + ((right - left) * k) / 3;
        c.fillStyle = '#665440';
        c.fillRect(bx, top, 0.9, 38);
      }
      c.font = 'italic bold 15px Georgia, serif';
      cartouche(c, '&', left + 6, top + 11);
      c.font = 'bold 12px Georgia, serif';
      cartouche(c, ':', left + 6, top + 37);
      for (let bar = 0; bar < 3; bar++) {
        const begin = left + 11 + (bar * (right - left)) / 3;
        for (let j = 0; j < 4; j++) {
          const bx = begin + 6 + (j * (right - left - 29)) / 12,
            ty = top + 3 + Math.floor(rng() * 9) * 1.36;
          c.fillStyle = '#544536';
          c.beginPath();
          c.ellipse(bx, ty, 2.6, 1.65, -0.34, 0, tau);
          c.fill();
          c.fillRect(bx + 1.8, ty - 10, 0.88, 10);
          if (j % 2 === 0) {
            c.save();
            c.translate(bx + 2, ty - 10);
            c.rotate(-0.08);
            c.fillRect(0, 0, 6.5, 1.35);
            c.restore();
          }
          if (j % 2 === 0) {
            const by = top + 30 + Math.floor(rng() * 7) * 1.35;
            c.beginPath();
            c.ellipse(bx, by, 2.5, 1.55, -0.35, 0, tau);
            c.fill();
            c.fillRect(bx - 2.1, by, 0.85, 9);
          }
        }
      }
      c.font = 'italic 7px Georgia, serif';
      cartouche(c, ['p', 'dolce', 'cresc.'][group], left + 27, top + 21);
    }
  }
  for (let i = 0; i < 2500; i++) {
    c.fillStyle = rng() < 0.4 ? 'rgba(90,63,40,.065)' : 'rgba(255,244,204,.10)';
    c.fillRect(rng() * w, rng() * h, 1, 0.8);
  }
}

function pianoFinishes(a: Builder) {
  const make = (key: string, color: number, spec: number) => {
    const mat = a.material(key, { color, roughness: 1 - spec * 0.62, metalness: spec > 0.6 ? 0.32 : 0 });
    mat.userData.spec = spec;
    return mat;
  };
  const surface = (
    key: string,
    w: number,
    h: number,
    draw: (c: CanvasRenderingContext2D, w: number, h: number) => void,
    spec: number
  ) => {
    const mat = a.canvasMat(key, w, h, draw, { roughness: 1 - spec * 0.55 });
    mat.userData.spec = spec;
    return mat;
  };
  const grain = (
    c: CanvasRenderingContext2D,
    w: number,
    h: number,
    seed: number,
    colors: string[],
    amount: number
  ) => {
    const rng = random(seed);
    c.fillStyle = colors[0];
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < amount; j++) {
      const y = rng() * h,
        wide = rng() * 16,
        diagonal = (rng() - 0.5) * 5,
        source = rng() * w;
      c.strokeStyle = colors[1 + Math.floor(rng() * (colors.length - 1))];
      c.globalAlpha = 0.15 + 0.38 * rng();
      c.lineWidth = 0.35 + 1.35 * rng();
      c.beginPath();
      c.moveTo(-3, y);
      c.bezierCurveTo(source * 0.6, y + wide * 0.31, source - 8, y - wide, source + 30, y + diagonal);
      c.bezierCurveTo(source + 48, y + wide * 0.33, source + 94, y + diagonal, w + 3, y + diagonal);
      c.stroke();
    }
    c.globalAlpha = 1;
  };
  const lacquer = surface(
    'salon-piano-ebonized-rosewood',
    384,
    160,
    (c, w, h) => grain(c, w, h, 4165, ['#443236', '#543c38', '#2d252a', '#6a4942', '#30272a'], 370),
    0.6
  );
  const cut = surface(
    'salon-piano-sawn-maple',
    132,
    96,
    (c, w, h) => grain(c, w, h, 460, ['#ba8254', '#85573b', '#cd9768', '#a36e4a'], 170),
    0.11
  );
  const cross = surface(
    'salon-piano-laminated-rim',
    144,
    112,
    (c, w, h) => {
      const rng = random(97);
      c.fillStyle = '#b4875d';
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 5) {
        c.fillStyle = y % 3 ? '#916848' : '#c29a73';
        c.fillRect(0, y, w, 1.2);
      }
      for (let i = 0; i < 1000; i++) {
        c.fillStyle = 'rgba(76,46,30,.32)';
        c.fillRect(rng() * w, rng() * h, 0.7 + rng(), 1.3);
      }
    },
    0.1
  );
  const inner = surface(
    'salon-piano-lid-marquetry',
    512,
    448,
    (c, w, h) => {
      const rng = random(1887);
      c.fillStyle = '#98644a';
      c.fillRect(0, 0, w, h);
      for (const sign of [-1, 1]) {
        c.save();
        c.translate(w * 0.48, 0);
        c.scale(sign, 1);
        c.beginPath();
        c.rect(0, 0, w, h);
        c.clip();
        for (let j = 0; j < 900; j++) {
          const y = rng() * h * 1.8 - h * 0.52,
            curve = 8 + rng() * 24,
            band = rng();
          c.lineWidth = band < 0.06 ? 3 + rng() * 2 : 0.38 + rng() * 1.6;
          c.strokeStyle = rng() < 0.48 ? '#5c3d37' : '#d0a16c';
          c.globalAlpha = 0.09 + rng() * 0.29;
          c.beginPath();
          c.moveTo(-1, y);
          c.bezierCurveTo(w * 0.12, y + curve * 0.2, w * 0.2, y + curve, w * 0.27, y + curve + w * 0.1);
          c.bezierCurveTo(w * 0.36, y + w * 0.18, w * 0.44, y + w * 0.12, w * 0.58, y + w * 0.18);
          c.stroke();
        }
        c.restore();
      }
      c.save();
      c.translate(w * 0.46, h * 0.48);
      c.rotate(-0.06);
      c.strokeStyle = '#c39a66';
      c.fillStyle = '#cda26a';
      c.lineWidth = 1.6;
      for (const sign of [-1, 1]) {
        c.save();
        c.scale(sign, 1);
        c.beginPath();
        c.moveTo(0, 27);
        c.bezierCurveTo(29, 17, 36, -6, 31, -19);
        c.stroke();
        for (let j = 0; j < 7; j++) {
          const t = j / 7,
            x = 4 + Math.sin(t * 1.6) * 26,
            y = 23 - t * 37;
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + 7, y - 1, x + 8, y - 7);
          c.quadraticCurveTo(x + 3, y - 6, x, y);
          c.fill();
        }
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(0, 11);
        c.bezierCurveTo(20, 13, 19, -4, 10, -15);
        c.quadraticCurveTo(5, -22, 10, -24);
        c.quadraticCurveTo(17, -27, 14, -19);
        c.stroke();
        c.restore();
      }
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(-10, -17);
      c.lineTo(10, -17);
      c.stroke();
      for (let j = -3; j <= 3; j++) {
        c.beginPath();
        c.moveTo(j * 2.35, -15);
        c.lineTo(j * 1.55, 8);
        c.stroke();
      }
      c.fillRect(-10, 14, 20, 2);
      c.restore();
    },
    0.41
  );
  const spruce = surface(
    'salon-piano-soundboard',
    400,
    384,
    (c, w, h) => {
      grain(c, w, h, 1742, ['#bd8b50', '#cfaa6c', '#946535', '#d6b47a'], 570);
      c.lineWidth = 1.3;
      c.strokeStyle = '#9d7447';
      for (let y = 49; y < h; y += 56) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y + 4);
        c.stroke();
      }
    },
    0.26
  );
  const velvet = surface(
    'salon-piano-bench-velvet',
    256,
    128,
    (c, w, h) => {
      const rng = random(6911);
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#694047');
      g.addColorStop(0.5, '#88464c');
      g.addColorStop(1, '#542d3c');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 4700; i++) {
        c.fillStyle = rng() < 0.46 ? 'rgba(231,156,121,.12)' : 'rgba(38,20,38,.12)';
        c.fillRect(rng() * w, rng() * h, 1.1, 1.9);
      }
      for (let row = -1; row < 3; row++)
        for (let col = -1; col < 7; col++) {
          const x = col * 57 + (row % 2) * 28,
            y = row * 57 + 24;
          c.strokeStyle = 'rgba(53,22,39,.65)';
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(x - 28, y - 29);
          c.quadraticCurveTo(x - 10, y - 12, x, y);
          c.lineTo(x + 28, y - 29);
          c.stroke();
          const d = c.createRadialGradient(x, y, 0, x, y, 12);
          d.addColorStop(0, 'rgba(42,16,29,.75)');
          d.addColorStop(1, 'rgba(63,21,32,0)');
          c.fillStyle = d;
          c.fillRect(x - 12, y - 12, 24, 24);
        }
    },
    0.22
  );
  const score = surface('salon-piano-nocturne', 576, 278, musicPaper, 0.08);
  const label = surface(
    'salon-piano-makers-mark',
    320,
    70,
    (c, w, h) => {
      c.fillStyle = '#36292a';
      c.fillRect(0, 0, w, h);
      c.textAlign = 'center';
      c.fillStyle = '#d2ad72';
      c.strokeStyle = '#9c754f';
      c.lineWidth = 1;
      c.strokeRect(3.5, 3.5, w - 7, h - 7);
      c.font = 'bold 26px Georgia, serif';
      cartouche(c, 'V E S P E R', w / 2, 33);
      c.font = '12px Georgia, serif';
      cartouche(c, 'F A C T E U R   D E   P I A N O S', w / 2, 53);
    },
    0.36
  );
  return {
    lacquer,
    cut,
    cross,
    inner,
    spruce,
    velvet,
    score,
    label,
    black: make('salon-piano-polished-ebony', 0x2a2529, 0.7),
    ivory: make('salon-piano-aged-ivory', 0xf5e6c5, 0.29),
    rim: make('salon-piano-bronze-rim', 0xb68a50, 0.75),
    plate: make('salon-piano-gold-iron-plate', 0xd5a954, 0.68),
    pale: make('salon-piano-wire-silver', 0xe4cfa9, 0.75),
    copper: make('salon-piano-wire-copper', 0xc88650, 0.7),
    felt: make('salon-piano-wine-felt', 0x903b46, 0.12),
    metalCut: make('salon-piano-metal-section', 0xb0a28a, 0.31)
  };
}

export function buildMusicInstruments(a: Builder): void {
  const finish = pianoFinishes(a),
    rng = random(1891);
  const base = new T.Matrix4().makeTranslation(leftX, floorY, frontZ);
  const lifted = new T.Matrix4()
    .makeTranslation(leftX + 0.006, floorY + 1.823, frontZ)
    .multiply(new T.Matrix4().makeRotationZ(0.8465));
  type Ref = string | Finish;
  const point = (u: number, h: number, v: number): Point => [leftX + u, floorY + h, frontZ - v];
  const last = (cut: Finish = finish.cut, axis = 2) => {
    const part = a.parts[a.parts.length - 1];
    part.cutMaterial = cut;
    part.crossCut = cut === finish.cut ? finish.cross : cut;
    part.grainAxis = axis;
  };
  const closed = (g: T.BufferGeometry, mat: Ref, m = base, cut = finish.cut, axis = 2) => {
    a.add(g, mat, m, true);
    last(cut, axis);
  };
  const box = (
    u: number,
    h: number,
    v: number,
    w: number,
    t: number,
    d: number,
    mat: Ref,
    cut = finish.cut,
    axis = 2,
    rx = 0,
    ry = 0,
    rz = 0
  ) => {
    a.box(...point(u, h, v), w, t, d, mat, rx, ry, rz);
    last(cut, axis);
  };
  const rod = (start: Point, end: Point, r: number, mat: Ref, r2 = r, cut = finish.metalCut, n = 8) => {
    a.rod(point(...start), point(...end), r, mat, r2, n);
    last(cut);
  };
  const lathe = (u: number, h: number, v: number, profile: number[][], mat: Ref, n = 14, cut = finish.cut) => {
    a.lathe(...point(u, h, v), profile, mat, n);
    last(cut, 1);
  };
  const band = (u: number, h: number, v: number, r: number, t: number, mat: Ref = finish.rim) => {
    a.cyl(...point(u, h, v), r, r, t, mat, 14);
    last(finish.metalCut);
  };
  const body = planOutline(0.0),
    outline = planOutline(0.552);
  closed(slab(inset(body, 0.975, 0.976), 1.2, 1.262), finish.black);
  closed(slab(body, 1.258, 1.412), finish.lacquer);
  closed(slab(inset(body, 1.008, 1.006), 1.276, 1.305, [inset(body, 0.98, 0.976)]), finish.black);
  closed(
    slab(inset(body, 1.009, 1.007), 1.293, 1.301, [inset(body, 0.99, 0.985)]),
    finish.rim,
    base,
    finish.metalCut
  );
  closed(slab(inset(outline, 0.963, 0.962), 1.412, 1.479), finish.spruce);
  closed(slab(inset(outline, 0.942, 0.941), 1.475, 1.516), finish.spruce);
  closed(slab(outline, 1.408, 1.765, [inset(outline, 0.942, 0.942)]), finish.lacquer);
  closed(
    slab(inset(outline, 1.002, 1.002), 1.706, 1.722, [inset(outline, 0.991, 0.988)]),
    finish.rim,
    base,
    finish.metalCut
  );
  closed(slab(inset(outline, 1.004, 1.002), 1.755, 1.792, [inset(outline, 0.939, 0.938)]), finish.black);
  closed(
    slab(inset(outline, 0.977, 0.977), 1.788, 1.795, [inset(outline, 0.969, 0.969)]),
    finish.rim,
    base,
    finish.metalCut
  );

  const ellipse = (cx: number, cy: number, rx: number, ry: number, lean: number): Plan[] => {
    const edge: Plan[] = [];
    for (let i = 0; i < 20; i++) {
      const t = (tau * i) / 20,
        s = Math.sin(t),
        c = Math.cos(t);
      edge.push([cx + rx * c + lean * s, cy + ry * s]);
    }
    return edge;
  };
  const castOutline = inset(outline, 0.895, 0.89);
  const holes = [
    ellipse(0.57, 1.67, 0.26, 0.635, 0.12),
    ellipse(1.05, 1.5, 0.19, 0.445, 0.08),
    ellipse(1.51, 1.292, 0.19, 0.255, 0.055),
    ellipse(1.993, 1.117, 0.13, 0.119, 0.014)
  ];
  closed(slab(castOutline, 1.525, 1.576, holes), finish.plate, base, finish.metalCut);
  const bridgePath: Point[] = [
    [0.224, 1.615, 2.415],
    [0.53, 1.615, 2.533],
    [0.81, 1.615, 2.536],
    [1.1, 1.615, 2.342],
    [1.35, 1.615, 1.979],
    [1.57, 1.615, 1.702],
    [1.88, 1.615, 1.481],
    [2.14, 1.615, 1.349],
    [2.32, 1.615, 1.158]
  ];
  for (let i = 1; i < bridgePath.length; i++)
    rod(bridgePath[i - 1], bridgePath[i], 0.032, 'walnut', 0.03, finish.cut);
  const stays: [Point, Point][] = [
    [
      [0.15, 1.605, 0.821],
      [0.37, 1.604, 2.51]
    ],
    [
      [0.75, 1.601, 0.816],
      [0.995, 1.603, 2.445]
    ],
    [
      [1.21, 1.598, 0.813],
      [1.47, 1.602, 1.802]
    ],
    [
      [1.75, 1.598, 0.801],
      [1.91, 1.597, 1.49]
    ]
  ];
  for (const [p, q] of stays) rod(p, q, 0.034, finish.plate, 0.025, finish.metalCut, 9);

  const stringCopper = new RepeatedSolids(),
    stringSteel = new RepeatedSolids(),
    pinheads = new RepeatedSolids(),
    railRivets = new RepeatedSolids();
  const unitRod = new T.CylinderGeometry(1, 1, 1, 5),
    unitPin = new T.CylinderGeometry(1, 1, 1, 7);
  const unitBox = new T.BoxGeometry(1, 1, 1),
    unitUp = new T.Vector3(0, 1, 0);
  const between = (p: Point, q: Point, r: number) => {
    const start = new T.Vector3(p[0], p[1], -p[2]),
      delta = new T.Vector3(q[0] - p[0], q[1] - p[1], p[2] - q[2]),
      len = delta.length();
    return new T.Matrix4().compose(
      start.addScaledVector(delta, 0.5),
      new T.Quaternion().setFromUnitVectors(unitUp, delta.normalize()),
      new T.Vector3(r, len, r)
    );
  };
  const scaled = (x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
    return new T.Matrix4().makeScale(sx, sy, sz).setPosition(x, y, -z);
  };
  const endV = (u: number) => {
    for (let i = 1; i < bridgePath.length; i++) {
      const p = bridgePath[i - 1],
        q = bridgePath[i];
      if (u <= q[0]) return T.MathUtils.lerp(p[2], q[2], Math.max(0, (u - p[0]) / (q[0] - p[0])));
    }
    return 1.148;
  };
  for (let i = 0; i < 57; i++) {
    const f = i / 56,
      u = 0.173 + 2.118 * f,
      bass = i < 16,
      wire = bass ? stringCopper : stringSteel;
    const endU = u + (bass ? 0.25 + (0.23 * i) / 15 : (1 - f) * 0.1) + 0.017 * Math.sin(f * Math.PI);
    const startV = 0.797 + 0.074 * f,
      endDepth = endV(endU);
    const num = bass ? 1 : 2;
    for (let j = 0; j < num; j++) {
      const gap = (j - (num - 1) * 0.5) * 0.012;
      const p: Point = [u + gap, (bass ? 1.682 : 1.64) + f * 0.014, startV],
        q: Point = [endU + gap, (bass ? 1.692 : 1.644) + f * 0.014, endDepth];
      wire.add(unitRod, between(p, q, bass ? 0.0062 : 0.0035), 0.91 + 0.09 * rng());
      pinheads.add(unitPin, scaled(u + gap, p[1] - 0.021, startV, 0.0088, 0.047, 0.0088), 0.83 + rng() * 0.16);
    }
    if (i % 3 === 0) pinheads.add(unitPin, scaled(endU, 1.627, endDepth, 0.013, 0.041, 0.013));
  }
  for (const [u, v] of [
    [0.16, 0.8],
    [0.22, 1.21],
    [0.235, 1.9],
    [0.27, 2.31],
    [0.51, 2.57],
    [0.8, 2.61],
    [1.14, 2.37],
    [1.39, 2.0],
    [1.61, 1.67],
    [1.91, 1.49],
    [2.19, 1.32],
    [2.34, 1.08]
  ]) {
    railRivets.add(unitPin, scaled(u, 1.606, v, 0.024, 0.031, 0.024));
  }
  closed(stringCopper.geometry(), finish.copper, base, finish.metalCut);
  closed(stringSteel.geometry(), finish.pale, base, finish.metalCut);
  closed(pinheads.geometry(), finish.pale, base, finish.metalCut);
  closed(railRivets.geometry(), finish.rim, base, finish.metalCut);

  const leaf = planOutline(0.642);
  closed(slab(inset(leaf, 1.014, 1.014), 0.0, 0.059), finish.lacquer, lifted);
  closed(slab(inset(leaf, 1.004, 1.005), -0.008, 0.01), finish.black, lifted);
  closed(slab(inset(leaf, 0.973, 0.973), -0.014, -0.007), finish.inner, lifted);
  closed(
    slab(inset(leaf, 0.987, 0.988), -0.016, -0.008, [inset(leaf, 0.976, 0.977)]),
    finish.rim,
    lifted,
    finish.metalCut
  );
  closed(
    slab(inset(leaf, 0.925, 0.927), -0.015, -0.011, [inset(leaf, 0.921, 0.923)]),
    finish.rim,
    lifted,
    finish.metalCut
  );
  const stickU = 1.915,
    stickV = 1.235;
  const lidPoint = new T.Vector3(stickU, -0.016, -stickV).applyMatrix4(lifted);
  const socket = point(2.31, 1.77, 1.08);
  a.rod(socket, lidPoint.toArray() as Point, 0.025, finish.lacquer, 0.023, 9);
  last(finish.cut);
  a.ball(...socket, 0.065, 0.028, 0.041, finish.rim, 10);
  last(finish.metalCut);
  a.ball(lidPoint.x, lidPoint.y, lidPoint.z, 0.046, 0.035, 0.043, finish.rim, 9);
  last(finish.metalCut);
  for (const v of [0.83, 1.64, 2.26]) {
    box(0.016, 1.791, v, 0.058, 0.04, 0.147, finish.rim, finish.metalCut);
    rod([0.012, 1.82, v - 0.086], [0.012, 1.82, v + 0.086], 0.016, finish.rim);
  }

  const whiteKeys = new RepeatedSolids(),
    blackKeys = new RepeatedSolids();
  const keyStart = 0.121,
    keyEnd = 2.379,
    keyWidth = (keyEnd - keyStart) / 52;
  box(width / 2, 1.432, 0.283, 2.43, 0.043, 0.488, finish.black);
  box(width / 2, 1.461, 0.512, 2.26, 0.023, 0.058, finish.felt);
  for (let i = 0; i < 52; i++) {
    const u = keyStart + (i + 0.5) * keyWidth,
      wear = 0.93 + 0.066 * rng();
    whiteKeys.add(unitBox, scaled(u, 1.483, 0.271, keyWidth - 0.0024, 0.064, 0.383), wear);
    const natural = [9, 11, 0, 2, 4, 5, 7][i % 7];
    if (natural !== 4 && natural !== 11 && i < 51) {
      const offset = natural === 0 || natural === 5 ? -0.0024 : natural === 2 || natural === 9 ? 0.0022 : 0;
      blackKeys.add(
        unitBox,
        scaled(u + keyWidth * 0.5 + offset, 1.543, 0.381, keyWidth * 0.615, 0.064, 0.224),
        0.86 + 0.12 * rng()
      );
    }
  }
  closed(whiteKeys.geometry(), finish.ivory, base, finish.ivory, 2);
  closed(blackKeys.geometry(), finish.black, base, finish.cut, 2);
  box(1.25, 1.461, 0.032, 2.46, 0.102, 0.045, finish.lacquer, finish.cut, 0);
  box(1.25, 1.457, 0.004, 2.42, 0.009, 0.012, finish.rim, finish.metalCut, 0);
  for (const u of [0.059, 2.441]) {
    box(u, 1.492, 0.255, 0.11, 0.156, 0.472, finish.lacquer);
    box(u, 1.57, 0.291, 0.116, 0.026, 0.398, finish.black);
    box(u, 1.581, 0.315, 0.076, 0.007, 0.319, finish.rim, finish.metalCut);
  }
  box(1.25, 1.658, 0.534, 2.439, 0.271, 0.093, finish.lacquer, finish.cut, 0, -0.12);
  box(1.25, 1.784, 0.56, 2.478, 0.035, 0.148, finish.black, finish.cut, 0);
  box(1.25, 1.79, 0.482, 2.46, 0.01, 0.008, finish.rim, finish.metalCut, 0);
  box(1.25, 1.653, 0.476, 0.644, 0.134, 0.009, finish.label, finish.cut, 0, -0.12);

  function makeLeg(u: number, v: number) {
    lathe(
      u,
      0.086,
      v,
      [
        [0, 0.0],
        [0.059, 0.0],
        [0.084, 0.032],
        [0.081, 0.062],
        [0.062, 0.09],
        [0.057, 0.117],
        [0.061, 0.143],
        [0.059, 0.174],
        [0.049, 0.203],
        [0.044, 0.254],
        [0.054, 0.425],
        [0.071, 0.559],
        [0.085, 0.614],
        [0.085, 0.649],
        [0.069, 0.673],
        [0.072, 0.688],
        [0.093, 0.708],
        [0.092, 0.735],
        [0.066, 0.757],
        [0.057, 0.786],
        [0.064, 0.819],
        [0.094, 0.847],
        [0.118, 0.89],
        [0.116, 0.94],
        [0.088, 0.978],
        [0.081, 1.017],
        [0.102, 1.038],
        [0.103, 1.119],
        [0, 1.123]
      ],
      finish.lacquer,
      14
    );
    for (const [h, r, t] of [
      [0.148, 0.082, 0.019],
      [0.245, 0.063, 0.018],
      [0.74, 0.087, 0.015],
      [0.815, 0.095, 0.018],
      [1.113, 0.105, 0.021]
    ]) {
      band(u, h, v, r, t);
    }
    for (let i = 0; i < 10; i++) {
      const t = (i * tau) / 10,
        cs = Math.cos(t),
        sn = Math.sin(t);
      rod(
        [u + 0.045 * cs, 0.36, v + 0.045 * sn],
        [u + 0.069 * cs, 0.644, v + 0.069 * sn],
        0.008,
        finish.black,
        0.013,
        finish.cut,
        6
      );
    }
    box(u, 1.202, v, 0.231, 0.189, 0.221, finish.lacquer);
    box(u, 1.273, v, 0.265, 0.043, 0.254, finish.rim, finish.metalCut);
    for (const side of [-1, 1])
      box(u + side * 0.044, 0.074, v + 0.012, 0.022, 0.096, 0.077, finish.rim, finish.metalCut);
    a.cyl(...point(u, 0.05, v + 0.008), 0.048, 0.048, 0.08, finish.black, 12, 0, 0, Math.PI / 2);
    last(finish.metalCut);
    a.cyl(...point(u, 0.05, v + 0.008), 0.017, 0.017, 0.111, finish.rim, 9, 0, 0, Math.PI / 2);
    last(finish.metalCut);
  }
  for (const [u, v] of [
    [0.194, 0.252],
    [2.307, 0.252],
    [0.584, 2.505]
  ])
    makeLeg(u, v);
  for (const sign of [-1, 1]) {
    rod([1.245 + sign * 0.19, 1.225, 0.613], [1.245 + sign * 0.111, 0.311, 0.473], 0.026, finish.rim, 0.02);
    rod(
      [1.245 + sign * 0.144, 1.216, 0.665],
      [1.245 + sign * 0.066, 0.297, 0.519],
      0.022,
      finish.lacquer,
      0.018,
      finish.cut
    );
  }
  box(1.245, 1.195, 0.614, 0.487, 0.116, 0.162, finish.lacquer);
  box(1.245, 0.28, 0.47, 0.409, 0.109, 0.192, finish.lacquer);
  box(1.245, 0.237, 0.471, 0.424, 0.023, 0.207, finish.rim, finish.metalCut);
  for (let i = -1; i <= 1; i++) {
    const u = 1.245 + i * 0.092;
    rod([u, 0.321, 0.488], [u, 0.269, 0.391], 0.012, finish.rim);
    rod([u, 0.269, 0.39], [u, 0.232, 0.257], 0.013, finish.rim, 0.017);
    a.ball(...point(u, 0.235, 0.246), 0.033, 0.014, 0.067, finish.plate, 10);
    last(finish.metalCut);
  }

  for (const u of [0.813, 1.562]) {
    rod([u, 1.791, 0.635], [u, 1.9, 0.602], 0.016, finish.rim);
    rod([u, 1.9, 0.602], [u, 2.224, 0.733], 0.013, finish.rim);
  }
  rod([0.765, 2.224, 0.732], [1.615, 2.224, 0.732], 0.015, finish.rim);
  box(1.19, 1.85, 0.573, 0.923, 0.054, 0.128, finish.lacquer);
  box(1.19, 1.874, 0.513, 0.929, 0.021, 0.026, finish.rim, finish.metalCut);

  function folio() {
    const p: number[] = [],
      n: number[] = [],
      uv: number[] = [],
      indices: number[] = [];
    const corners: Point[] = [];
    const baseWidth = 0.824,
      pageHeight = 0.431,
      cx = 1.19;
    function pageVertex(t: number, y: number, back = 0): Point {
      const u = (t - 0.5) * 2,
        fold = Math.abs(u),
        curl = Math.max(0, fold - 0.8) * Math.max(0, y - 0.54);
      return [
        cx + u * baseWidth * 0.5,
        1.876 + pageHeight * y - 0.01 * fold + 0.009 * Math.sin(fold * Math.PI),
        -(0.557 + 0.152 * y + 0.049 * fold + 0.045 * curl + back)
      ];
    }
    const vec = (a: Point) => new T.Vector3(...a);
    function quad(points: Point[], coords: Plan[]) {
      const begin = p.length / 3,
        normal = vec(points[1])
          .sub(vec(points[0]))
          .cross(vec(points[2]).sub(vec(points[0])))
          .normalize();
      for (let i = 0; i < 4; i++) {
        p.push(...points[i]);
        n.push(normal.x, normal.y, normal.z);
        uv.push(...coords[i]);
      }
      indices.push(begin, begin + 1, begin + 2, begin, begin + 2, begin + 3);
    }
    const nx = 12,
      ny = 3,
      thickness = 0.014;
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const x0 = i / nx,
          x1 = (i + 1) / nx,
          y0 = j / ny,
          y1 = (j + 1) / ny;
        quad(
          [pageVertex(x0, y0), pageVertex(x1, y0), pageVertex(x1, y1), pageVertex(x0, y1)],
          [
            [x0, y0],
            [x1, y0],
            [x1, y1],
            [x0, y1]
          ]
        );
        quad(
          [
            pageVertex(x0, y1, thickness),
            pageVertex(x1, y1, thickness),
            pageVertex(x1, y0, thickness),
            pageVertex(x0, y0, thickness)
          ],
          [
            [x0, y1],
            [x1, y1],
            [x1, y0],
            [x0, y0]
          ]
        );
      }
    for (let i = 0; i < nx; i++) corners.push(pageVertex(i / nx, 0));
    for (let j = 0; j < ny; j++) corners.push(pageVertex(1, j / ny));
    for (let i = nx; i > 0; i--) corners.push(pageVertex(i / nx, 1));
    for (let j = ny; j > 0; j--) corners.push(pageVertex(0, j / ny));
    for (let k = 0; k < corners.length; k++) {
      const first = corners[k],
        second = corners[(k + 1) % corners.length];
      quad(
        [second, first, [first[0], first[1], first[2] - thickness], [second[0], second[1], second[2] - thickness]],
        [
          [0.12, 0.08],
          [0.14, 0.08],
          [0.14, 0.09],
          [0.12, 0.09]
        ]
      );
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(indices);
    return g;
  }
  closed(folio(), finish.score, base, finish.ivory);

  const bx = 1.12,
    bv = -0.532,
    benchW = 1.218,
    benchD = 0.495;
  const benchRect = (wi: number, de: number, r: number): Plan[] => {
    const x = wi / 2,
      v = de / 2,
      s = new T.Shape();
    s.moveTo(-x + r, -v);
    s.lineTo(x - r, -v);
    s.quadraticCurveTo(x, -v, x, -v + r);
    s.lineTo(x, v - r);
    s.quadraticCurveTo(x, v, x - r, v);
    s.lineTo(-x + r, v);
    s.quadraticCurveTo(-x, v, -x, v - r);
    s.lineTo(-x, -v + r);
    s.quadraticCurveTo(-x, -v, -x + r, -v);
    const points = s.getPoints(4);
    points.pop();
    return points.map((p) => [p.x + bx, p.y + bv]);
  };
  for (const dx of [-0.462, 0.462])
    for (const dv of [-0.151, 0.151]) {
      lathe(
        bx + dx,
        0.01,
        bv + dv,
        [
          [0.042, 0],
          [0.055, 0.013],
          [0.056, 0.038],
          [0.043, 0.065],
          [0.032, 0.091],
          [0.031, 0.202],
          [0.044, 0.377],
          [0.059, 0.448],
          [0.052, 0.492],
          [0.043, 0.53],
          [0.061, 0.568],
          [0.063, 0.627],
          [0, 0.628]
        ],
        finish.lacquer,
        11
      );
      band(bx + dx, 0.05, bv + dv, 0.054, 0.02);
      band(bx + dx, 0.575, bv + dv, 0.059, 0.015);
    }
  closed(slab(benchRect(benchW, benchD, 0.061), 0.6, 0.704), finish.lacquer);
  closed(slab(benchRect(benchW + 0.009, benchD + 0.01, 0.065), 0.686, 0.71), finish.rim, base, finish.metalCut);
  const seatRing = benchRect(benchW, benchD, 0.074);
  const layers: [[number, number], ...[number, number][]] = [
    [0.91, 0.705],
    [0.985, 0.723],
    [1.0, 0.757],
    [0.986, 0.807],
    [0.951, 0.833],
    [0.89, 0.846]
  ];
  const seatP: number[] = [],
    seatN: number[] = [],
    seatUV: number[] = [],
    seatIdx: number[] = [];
  for (let i = 0; i < layers.length; i++) {
    const [s, h] = layers[i];
    for (let j = 0; j < seatRing.length; j++) {
      const pt = seatRing[j],
        prev = seatRing[(j + seatRing.length - 1) % seatRing.length],
        next = seatRing[(j + 1) % seatRing.length];
      const sx = pt[0] - bx,
        sz = pt[1] - bv;
      const outward = new T.Vector3(
        next[1] - prev[1],
        i === 0 ? -0.026 : i === layers.length - 1 ? 0.17 : 0.008,
        next[0] - prev[0]
      ).normalize();
      seatP.push(bx + sx * s, h, -(bv + sz * s));
      seatN.push(outward.x, outward.y, outward.z);
      seatUV.push(j / seatRing.length, 0.15 + (0.58 * i) / (layers.length - 1));
      if (!i) continue;
      const lo = (i - 1) * seatRing.length + j,
        loNext = (i - 1) * seatRing.length + ((j + 1) % seatRing.length);
      seatIdx.push(lo, loNext, loNext + seatRing.length, lo, loNext + seatRing.length, lo + seatRing.length);
    }
  }
  const firstTop = seatP.length / 3;
  for (const [s, h] of [layers[layers.length - 1], layers[0]]) {
    const top = h > 0.8,
      start = seatP.length / 3;
    for (const pt of seatRing) {
      const sx = (pt[0] - bx) * s,
        sz = (pt[1] - bv) * s;
      seatP.push(bx + sx, h, -(bv + sz));
      seatN.push(0, top ? 1 : -1, 0);
      seatUV.push(0.5 + sx / benchW, 0.5 + sz / benchD);
    }
    for (let i = 1; i < seatRing.length - 1; i++) {
      if (start === firstTop) seatIdx.push(start, start + i, start + i + 1);
      else seatIdx.push(start, start + i + 1, start + i);
    }
  }
  const seat = new T.BufferGeometry();
  seat.setAttribute('position', new T.Float32BufferAttribute(seatP, 3));
  seat.setAttribute('normal', new T.Float32BufferAttribute(seatN, 3));
  seat.setAttribute('uv', new T.Float32BufferAttribute(seatUV, 2));
  seat.setIndex(seatIdx);
  const padding = a.material('salon-piano-horsehair-pad', { color: 0x9c8265, roughness: 1 });
  closed(seat, finish.velvet, base, padding);
  for (let i = 0; i < 5; i++)
    for (const dv of [-0.1, 0.09]) {
      const du = (i - 2) * 0.208 + (dv < 0 ? 0 : 0.041);
      a.ball(...point(bx + du, 0.85, bv + dv), 0.018, 0.007, 0.016, 'burgundy', 8);
      last(padding);
    }
  for (const side of [-1, 1]) {
    a.cyl(...point(bx + side * 0.626, 0.653, bv), 0.046, 0.046, 0.064, finish.rim, 13, 0, 0, Math.PI / 2);
    last(finish.metalCut);
    a.cyl(...point(bx + side * 0.665, 0.653, bv), 0.036, 0.032, 0.03, finish.black, 13, 0, 0, Math.PI / 2);
    last(finish.metalCut);
  }
}
