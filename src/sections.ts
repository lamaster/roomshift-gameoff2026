type Point = [number, number];
type Segment = [Point, Point];
type Triangle = [Point, Point, Point];
type Strip = {
  left: number;
  right: number;
  bottomLeft: number;
  bottomRight: number;
  topLeft: number;
  topRight: number;
  lowerSlope: number;
  upperSlope: number;
};

const tolerance = 0.0000002;
const snap = (v: number) => Math.round(v / tolerance);
const sign = (v: number) => (Math.abs(v) <= tolerance ? 0 : Math.sign(v));

function filledTriangles(segments: Segment[]): Triangle[] {
  const unique = new Map<string, Segment>();
  for (const segment of segments) {
    const [a, b] = segment;
    const ka = snap(a[0]) + ',' + snap(a[1]),
      kb = snap(b[0]) + ',' + snap(b[1]);
    if (ka === kb) continue;
    const key = ka < kb ? ka + '/' + kb : kb + '/' + ka;
    if (unique.has(key)) unique.delete(key);
    else unique.set(key, segment);
  }
  if (unique.size < 3) return [];

  let minU = Infinity,
    maxU = -Infinity,
    minV = Infinity,
    maxV = -Infinity;
  for (const segment of unique.values())
    for (const [u, v] of segment) {
      minU = Math.min(minU, u);
      maxU = Math.max(maxU, u);
      minV = Math.min(minV, v);
      maxV = Math.max(maxV, v);
    }
  const swap = maxV - minV > maxU - minU;
  const h = swap ? 1 : 0,
    v = 1 - h;
  const edges: { start: number; end: number; base: number; slope: number }[] = [];
  const stops: number[] = [];
  for (const pair of unique.values()) {
    let [a, b] = pair;
    if (a[h] > b[h]) [a, b] = [b, a];
    stops.push(a[h], b[h]);
    if (b[h] - a[h] > tolerance)
      edges.push({ start: a[h], end: b[h], base: a[v], slope: (b[v] - a[v]) / (b[h] - a[h]) });
  }
  stops.sort((a, b) => a - b);
  const breaks = stops.filter((value, i) => !i || value - stops[i - 1] > tolerance);
  const strips: Strip[] = [];
  let previous: Strip[] = [];
  for (let i = 1; i < breaks.length; i++) {
    const left = breaks[i - 1],
      right = breaks[i],
      mid = (left + right) * 0.5;
    const hits = edges
      .filter((e) => e.start < mid && e.end > mid)
      .map((e) => ({ s: e.slope, z: e.base + (mid - e.start) * e.slope }))
      .sort((a, b) => a.z - b.z);
    const next: Strip[] = [];
    if (hits.length % 2 === 0)
      for (let j = 0; j < hits.length; j += 2) {
        const lo = hits[j],
          hi = hits[j + 1];
        if (hi.z - lo.z <= tolerance) continue;
        const bottomLeft = lo.z + (left - mid) * lo.s,
          bottomRight = lo.z + (right - mid) * lo.s;
        const topLeft = hi.z + (left - mid) * hi.s,
          topRight = hi.z + (right - mid) * hi.s;
        let run = previous.find(
          (s) =>
            Math.abs(s.bottomRight - bottomLeft) < tolerance &&
            Math.abs(s.topRight - topLeft) < tolerance &&
            Math.abs(s.lowerSlope - lo.s) < tolerance &&
            Math.abs(s.upperSlope - hi.s) < tolerance
        );
        if (run) {
          run.right = right;
          run.bottomRight = bottomRight;
          run.topRight = topRight;
        } else {
          run = { left, right, bottomLeft, bottomRight, topLeft, topRight, lowerSlope: lo.s, upperSlope: hi.s };
          strips.push(run);
        }
        next.push(run);
      }
    previous = next;
  }
  const triangles: Triangle[] = [];
  const pair = (x: number, y: number): Point => (swap ? [y, x] : [x, y]);
  for (const s of strips) {
    const a = pair(s.left, s.bottomLeft),
      b = pair(s.right, s.bottomRight),
      c = pair(s.right, s.topRight),
      d = pair(s.left, s.topLeft);
    if (s.topRight - s.bottomRight > tolerance) triangles.push(swap ? [a, c, b] : [a, b, c]);
    if (s.topLeft - s.bottomLeft > tolerance) triangles.push(swap ? [a, d, c] : [a, c, d]);
  }
  return triangles;
}

export class SectionPlane {
  private common: Segment[] = [];
  private lower: Segment[] = [];
  private upper: Segment[] = [];
  readonly u: number;
  readonly v: number;
  constructor(
    readonly axis: number,
    readonly at: number
  ) {
    this.u = (axis + 1) % 3;
    this.v = (axis + 2) % 3;
  }
  coplanar(a: number[], b: number[], c: number[]) {
    const axis = this.axis,
      at = this.at;
    return (
      Math.abs(a[axis] - at) <= tolerance &&
      Math.abs(b[axis] - at) <= tolerance &&
      Math.abs(c[axis] - at) <= tolerance
    );
  }
  cut(a: number[], b: number[], c: number[]) {
    const da = a[this.axis] - this.at,
      db = b[this.axis] - this.at,
      dc = c[this.axis] - this.at;
    const sa = sign(da),
      sb = sign(db),
      sc = sign(dc);
    if (!sa && !sb && !sc) return true;
    if (
      (sa === sb && sb === sc) ||
      (Number(sa === 0) + Number(sb === 0) + Number(sc === 0) === 1 && sa + sb + sc !== 0)
    )
      return false;
    const positions = [a, b, c],
      distances = [da, db, dc],
      sides = [sa, sb, sc],
      points: Point[] = [];
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3,
        p = positions[i],
        q = positions[j];
      if (sides[i] === 0) points.push([p[this.u], p[this.v]]);
      if (sides[i] * sides[j] < 0) {
        const t = distances[i] / (distances[i] - distances[j]);
        points.push([p[this.u] + (q[this.u] - p[this.u]) * t, p[this.v] + (q[this.v] - p[this.v]) * t]);
      }
    }
    if (points.length !== 2) return false;
    const target =
      sides.includes(1) && sides.includes(-1) ? this.common : sides.includes(-1) ? this.lower : this.upper;
    target.push([points[0], points[1]]);
    return false;
  }
  forEachFace(emit: (a: Point, b: Point, c: Point, outward: number) => void, side = 0) {
    if (!this.lower.length && !this.upper.length) {
      for (const [a, b, c] of filledTriangles(this.common)) {
        if (side >= 0) emit(a, b, c, 1);
        if (side <= 0) emit(a, c, b, -1);
      }
      return;
    }
    if (side >= 0) for (const [a, b, c] of filledTriangles(this.common.concat(this.lower))) emit(a, b, c, 1);
    if (side <= 0) for (const [a, b, c] of filledTriangles(this.common.concat(this.upper))) emit(a, c, b, -1);
  }
}

export type SectionFace = { vertices: number[][]; skin: boolean; twoSided: boolean };

function sideOf(a: number[], b: number[], p: number[], u: number, v: number) {
  return (b[u] - a[u]) * (p[v] - a[v]) - (b[v] - a[v]) * (p[u] - a[u]);
}

function sharesArea(polygon: number[][], other: number[][], u: number, v: number, sign: number) {
  for (let n = 0; n < polygon.length; n++) {
    const a = polygon[n],
      b = polygon[(n + 1) % polygon.length];
    const edge = Math.abs(a[u] - b[u]) + Math.abs(a[v] - b[v]);
    if (edge < 1e-12) continue;
    const limit = 1e-8 * edge;
    if (other.every((point) => sign * sideOf(a, b, point, u, v) <= limit)) return false;
  }
  return true;
}

function subtractFace(subject: number[][], triangle: number[][], u: number, v: number, sign: number) {
  if (!sharesArea(triangle, subject, u, v, sign) || !sharesArea(subject, triangle, u, v, sign)) return [subject];
  const pieces: number[][][] = [];
  let remaining = subject;
  for (let edge = 0; edge < 3 && remaining.length; edge++) {
    const a = triangle[edge],
      b = triangle[(edge + 1) % 3],
      inside: number[][] = [],
      outside: number[][] = [];
    let previous = remaining[remaining.length - 1],
      last = sign * sideOf(a, b, previous, u, v);
    for (const p of remaining) {
      const d = sign * sideOf(a, b, p, u, v);
      if (d * last < 0) {
        const t = last / (last - d),
          hit = previous.map((value, i) => value + (p[i] - value) * t);
        inside.push(hit);
        outside.push(hit);
      }
      if (d >= 0) inside.push(p);
      if (d <= 0) outside.push(p);
      previous = p;
      last = d;
    }
    if (outside.length > 2) pieces.push(outside);
    remaining = inside;
  }
  return pieces;
}

export function partitionSection(
  faces: SectionFace[],
  axis: number,
  emit: (face: SectionFace, a: number[], b: number[], c: number[]) => void
) {
  if (faces.length === 1) {
    const face = faces[0],
      [a, b, c] = face.vertices;
    emit(face, a, b, c);
    return;
  }
  const u = (axis + 1) % 3,
    v = (axis + 2) % 3;
  const occupied = new Map<number, number[]>();
  const spans = faces.map(({ vertices: p }) => {
    const [a, b, c] = p;
    return [
      Math.min(a[u], b[u], c[u]),
      Math.min(a[v], b[v], c[v]),
      Math.max(a[u], b[u], c[u]),
      Math.max(a[v], b[v], c[v])
    ];
  });
  const visited = new Int32Array(faces.length);
  let stamp = 0;
  for (const skin of [true, false])
    for (let i = faces.length - 1; i >= 0; i--) {
      const face = faces[i];
      if (face.skin !== skin) continue;
      const triangle = face.vertices,
        sign = Math.sign(sideOf(triangle[0], triangle[1], triangle[2], u, v));
      const box = spans[i];
      let fragments = [triangle];
      stamp++;
      const x0 = Math.floor(box[0] * 4),
        x1 = Math.floor(box[2] * 4),
        y0 = Math.floor(box[1] * 4),
        y1 = Math.floor(box[3] * 4);
      for (let x = x0; x <= x1; x++)
        for (let y = y0; y <= y1; y++) {
          const key = x * 4096 + y;
          let occupants = occupied.get(key);
          if (!occupants) {
            occupants = [];
            occupied.set(key, occupants);
          }
          if (fragments.length)
            for (const j of occupants) {
              if (visited[j] === stamp) continue;
              visited[j] = stamp;
              const blocker = spans[j];
              if (
                box[0] >= blocker[2] - 1e-8 ||
                box[1] >= blocker[3] - 1e-8 ||
                box[2] <= blocker[0] + 1e-8 ||
                box[3] <= blocker[1] + 1e-8
              )
                continue;
              fragments = fragments.flatMap((polygon) => subtractFace(polygon, faces[j].vertices, u, v, sign));
              if (!fragments.length) break;
            }
          occupants.push(i);
        }
      for (const polygon of fragments)
        for (let j = 1; j < polygon.length - 1; j++) emit(face, polygon[0], polygon[j], polygon[j + 1]);
    }
}
