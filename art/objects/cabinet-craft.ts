import type { Builder } from '../../src/geometry';
import type { XYZ } from '../../src/objects/types';

type Course = [number, number, number, number];

function cornerPoints(width: number, depth: number, r: number) {
  const hw = width / 2,
    hd = depth / 2;
  const points: [number, number][] = [];
  for (let q = 0; q < 4; q++) {
    const sx = q === 0 || q === 3 ? 1 : -1,
      sz = q < 2 ? 1 : -1;
    for (let i = 0; i <= 3; i++) {
      const angle = (q + i / 3) * Math.PI * 0.5;
      points.push([sx * (hw - r) + r * Math.cos(angle), sz * (hd - r) + r * Math.sin(angle)]);
    }
  }
  return points;
}
export function casketStock(a: Builder, courses: Course[], material: string, capBottom = false, capTop = false) {
  const positions: number[] = [],
    uvs: number[] = [],
    faces: number[] = [];
  const rings = courses.map(([y, w, d, r]) => cornerPoints(w, d, r).map(([x, z]) => [x, y, z] as XYZ));
  function quad(p: XYZ, q: XYZ, r: XYZ, s: XYZ) {
    const k = positions.length / 3;
    positions.push(...p, ...q, ...r, ...s);
    uvs.push(0, 0, 0, 1, 1, 1, 1, 0);
    faces.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  for (let j = 1; j < rings.length; j++) {
    const lo = rings[j - 1],
      hi = rings[j];
    for (let i = 0; i < lo.length; i++) quad(lo[i], hi[i], hi[(i + 1) % hi.length], lo[(i + 1) % lo.length]);
  }
  function close(cap: XYZ[], up: boolean) {
    const k = positions.length / 3,
      hw = Math.max(...cap.map((p) => p[0])),
      hd = Math.max(...cap.map((p) => p[2]));
    positions.push(0, cap[0][1], 0);
    uvs.push(0.5, 0.5);
    for (const [x, y, z] of cap) {
      positions.push(x, y, z);
      uvs.push(0.5 + (0.5 * x) / hw, 0.5 - (0.5 * z) / hd);
    }
    for (let i = 0; i < cap.length; i++) {
      const current = k + i + 1,
        next = k + ((i + 1) % cap.length) + 1;
      if (up) faces.push(k, next, current);
      else faces.push(k, current, next);
    }
  }
  if (capBottom) close(rings[0], false);
  if (capTop) close(rings.at(-1)!, true);
  const g = new a.T.BufferGeometry();
  g.setAttribute('position', new a.T.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new a.T.Float32BufferAttribute(uvs, 2));
  g.setIndex(faces);
  g.computeVertexNormals();
  a.mesh(g, material);
}

export function screw(a: Builder, point: XYZ, radius: number, mat: string, angle = 0) {
  const [x, y, z] = point;
  a.cyl(x, y, z, radius, radius * 1.07, radius * 0.42, mat, 12, Math.PI / 2);
  a.box(x, y, z + radius * 0.23, radius * 1.46, radius * 0.17, radius * 0.06, 'iron', 0, 0, angle);
}
export function coil(a: Builder, points: XYZ[], radius: number, material: string) {
  const path = new a.T.CatmullRomCurve3(points.map((p) => new a.T.Vector3(...p)));
  a.mesh(new a.T.TubeGeometry(path, points.length - 1, radius, 6, false), material);
}
export const clampUnit = (n: number) => Math.min(1, Math.max(0, n));
export function eased(n: number) {
  const t = clampUnit(n);
  return t * t * (3 - 2 * t);
}
