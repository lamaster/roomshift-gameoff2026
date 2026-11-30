import * as THREE from 'three';
import { grids, type RoomGrid } from './grid';

export interface ShadowCaster {
  source: THREE.Mesh;
  geometry: THREE.BufferGeometry;
}

interface Surface {
  vertices: number[];
  bounds: THREE.Box3;
  faces: number[];
  boxFaces?: number[];
}

const spacing = 0.112;
const weldScale = 10000;
const square = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1]
];
const bin = (v: number) => Math.floor(v / 0.34);
const binKey = (x: number, y: number, z: number) => (x * 256 + y) * 256 + z;

function isSolidBox(surface: Surface, vertices: THREE.Vector3[], faces: number[]) {
  if (surface.vertices.length < 8) return false;
  const { min, max } = surface.bounds;
  const span = new THREE.Vector3().subVectors(max, min);
  if (Math.min(span.x, span.y, span.z) < 0.001) return false;
  const area = [0, 0, 0, 0, 0, 0];
  const edge1 = new THREE.Vector3(),
    edge2 = new THREE.Vector3();
  for (const start of surface.faces) {
    const a = vertices[faces[start]],
      b = vertices[faces[start + 1]],
      c = vertices[faces[start + 2]];
    let plane = -1;
    for (let axis = 0; axis < 3 && plane < 0; axis++) {
      const v = a.getComponent(axis);
      if (Math.abs(v - b.getComponent(axis)) > 0.00012 || Math.abs(v - c.getComponent(axis)) > 0.00012) continue;
      if (Math.abs(v - min.getComponent(axis)) < 0.00012) plane = axis * 2;
      else if (Math.abs(v - max.getComponent(axis)) < 0.00012) plane = axis * 2 + 1;
    }
    if (plane < 0) return false;
    area[plane] +=
      Math.abs(
        edge1
          .subVectors(b, a)
          .cross(edge2.subVectors(c, a))
          .getComponent(plane >> 1)
      ) * 0.5;
  }
  const sides = [span.y * span.z, span.x * span.z, span.x * span.y];
  return area.every((value, i) => Math.abs(value - sides[i >> 1]) <= sides[i >> 1] * 0.005);
}

function boxProxy(bounds: THREE.Box3, size: THREE.Vector3, vertices: THREE.Vector3[], grid: RoomGrid) {
  const { min, max } = bounds;
  const dimensions = [size.x, size.y, size.z];
  const short = dimensions.indexOf(Math.min(...dimensions));
  const thickness = dimensions[short];
  const across = Math.min(dimensions[(short + 1) % 3], dimensions[(short + 2) % 3]);
  const sheet =
    thickness <= 0.054 &&
    across > thickness * 5 &&
    !grid.onCut(min.getComponent(short)) &&
    !grid.onCut(max.getComponent(short));
  const axis = sheet ? short : dimensions.indexOf(Math.max(...dimensions));
  const u = (axis + 1) % 3,
    v = (axis + 2) % 3;
  const base = vertices.length;
  for (let side = 0; side < (sheet ? 1 : 2); side++) {
    const depth = min.getComponent(axis) + dimensions[axis] * (sheet ? 0.5 : side);
    for (const [i, j] of square) {
      const p = min.clone().setComponent(axis, depth);
      if (i) p.setComponent(u, max.getComponent(u));
      if (j) p.setComponent(v, max.getComponent(v));
      vertices.push(p);
    }
  }
  const indices: number[] = [];
  const quad = (a: number, b: number, c: number, d: number) =>
    indices.push(base + a, base + b, base + c, base + a, base + c, base + d);
  quad(0, 1, 2, 3);
  if (sheet) return { indices, solid: false };
  quad(4, 7, 6, 5);
  const width = Math.max(dimensions[u], dimensions[v]);
  if (width < 0.13 && dimensions[axis] > width * 2.6) {
    quad(0, 2, 6, 4);
    quad(1, 3, 7, 5);
  } else {
    for (let side = 0; side < 4; side++) {
      const next = (side + 1) % 4;
      quad(side, next, next + 4, side + 4);
    }
  }
  return { indices, solid: true };
}

function createProxy(source: THREE.BufferGeometry, grid: RoomGrid): THREE.BufferGeometry | null {
  const position = source.getAttribute('position');
  const response = source.getAttribute('response');
  if (!position || !response) return null;

  const bounds = new THREE.Box3().setFromBufferAttribute(position as THREE.BufferAttribute);
  const yStride = 2 + Math.ceil((bounds.max.y - bounds.min.y) * weldScale);
  const zStride = 2 + Math.ceil((bounds.max.z - bounds.min.z) * weldScale);
  const welded = new Map<number, number>();
  const vertices: THREE.Vector3[] = [];
  const parents: number[] = [];
  const faces: number[] = [];

  function weld(corner: number) {
    const x = position.getX(corner),
      y = position.getY(corner),
      z = position.getZ(corner);
    const ix = Math.round((x - bounds.min.x) * weldScale);
    const iy = Math.round((y - bounds.min.y) * weldScale);
    const iz = Math.round((z - bounds.min.z) * weldScale);
    const key = (ix * yStride + iy) * zStride + iz;
    const found = welded.get(key);
    if (found !== undefined) return found;
    const id = vertices.length;
    welded.set(key, id);
    vertices.push(new THREE.Vector3(x, y, z));
    parents.push(id);
    return id;
  }

  function root(id: number) {
    while (parents[id] !== id) {
      parents[id] = parents[parents[id]];
      id = parents[id];
    }
    return id;
  }

  const indices = source.getIndex();
  const count = indices?.count ?? position.count;
  for (let i = 0; i < count; i += 3) {
    const first = indices ? indices.getX(i) : i;
    if (response.getZ(first) < 0.5 || response.getX(first) > 0.99 || Math.abs(response.getW(first)) > 0.5)
      continue;
    const a = weld(first);
    const b = weld(indices ? indices.getX(i + 1) : i + 1);
    const c = weld(indices ? indices.getX(i + 2) : i + 2);
    if (a === b || b === c || a === c) continue;
    const owner = root(a);
    parents[root(b)] = owner;
    parents[root(c)] = owner;
    faces.push(a, b, c);
  }
  if (!faces.length) return null;

  const surfaces = new Map<number, Surface>();
  for (let i = 0; i < vertices.length; i++) {
    const owner = root(i);
    let surface = surfaces.get(owner);
    if (!surface) {
      surface = { vertices: [], faces: [], bounds: new THREE.Box3() };
      surfaces.set(owner, surface);
    }
    surface.vertices.push(i);
    surface.bounds.expandByPoint(vertices[i]);
  }

  for (let i = 0; i < faces.length; i += 3) surfaces.get(root(faces[i]))!.faces.push(i);

  const remap = new Int32Array(vertices.length);
  const reduced: THREE.Vector3[] = [];
  const size = new THREE.Vector3();
  const solids = new Map<number, Surface[]>();

  for (const surface of surfaces.values()) {
    const { min, max } = surface.bounds;
    surface.bounds.getSize(size);
    if (isSolidBox(surface, vertices, faces)) {
      const shape = boxProxy(surface.bounds, size, reduced, grid);
      surface.boxFaces = shape.indices;
      if (shape.solid) {
        for (let x = bin(min.x); x <= bin(max.x); x++) {
          for (let y = bin(min.y); y <= bin(max.y); y++) {
            for (let z = bin(min.z); z <= bin(max.z); z++) {
              const key = binKey(x, y, z);
              const list = solids.get(key);
              if (list) list.push(surface);
              else solids.set(key, [surface]);
            }
          }
        }
      }
      continue;
    }
    const nx = Math.max(1, Math.round(size.x / spacing));
    const ny = Math.max(1, Math.round(size.y / spacing));
    const nz = Math.max(1, Math.round(size.z / spacing));
    const sx = size.x > 0 ? nx / size.x : 0;
    const sy = size.y > 0 ? ny / size.y : 0;
    const sz = size.z > 0 ? nz / size.z : 0;
    const clusters = new Map<number, { id: number; count: number; extremes: number }>();
    for (const i of surface.vertices) {
      const p = vertices[i];
      if (surface.vertices.length <= 12 || grid.onCut(p.x) || grid.onCut(p.y) || grid.onCut(p.z)) {
        remap[i] = reduced.length;
        reduced.push(p);
        continue;
      }
      const x = Math.round((p.x - min.x) * sx);
      const y = Math.round((p.y - min.y) * sy);
      const z = Math.round((p.z - min.z) * sz);
      const key = (x * (ny + 1) + y) * (nz + 1) + z;
      let cluster = clusters.get(key);
      if (!cluster) {
        cluster = { id: reduced.length, count: 0, extremes: 0 };
        clusters.set(key, cluster);
        reduced.push(new THREE.Vector3());
      }
      reduced[cluster.id].add(p);
      for (let axis = 0; axis < 3; axis++) {
        const coordinate = p.getComponent(axis);
        if (Math.abs(coordinate - min.getComponent(axis)) < 0.000045) cluster.extremes |= 1 << (axis * 2);
        if (Math.abs(coordinate - max.getComponent(axis)) < 0.000045) cluster.extremes |= 2 << (axis * 2);
      }
      cluster.count++;
      remap[i] = cluster.id;
    }
    for (const cluster of clusters.values()) {
      const point = reduced[cluster.id].divideScalar(cluster.count);
      for (let axis = 0; axis < 3; axis++) {
        const boundary = (cluster.extremes >> (axis * 2)) & 3;
        if (boundary === 1) point.setComponent(axis, min.getComponent(axis));
        if (boundary === 2) point.setComponent(axis, max.getComponent(axis));
      }
    }
  }

  const emitted = new Set<number>();
  const resultIndices: number[] = [];
  const resultPositions: number[] = [];
  const packed = new Int32Array(reduced.length).fill(-1);
  const edge1 = new THREE.Vector3(),
    edge2 = new THREE.Vector3();
  function pack(i: number) {
    if (packed[i] < 0) {
      packed[i] = resultPositions.length / 3;
      const p = reduced[i];
      resultPositions.push(p.x, p.y, p.z);
    }
    return packed[i];
  }
  const center = new THREE.Vector3();
  function emit(surface: Surface, a: number, b: number, c: number) {
    if (a === b || a === c || b === c) return;
    const lo = Math.min(a, b, c),
      hi = Math.max(a, b, c);
    const middle = a + b + c - lo - hi;
    const key = (lo * reduced.length + middle) * reduced.length + hi;
    if (emitted.has(key)) return;

    const pa = reduced[a],
      pb = reduced[b],
      pc = reduced[c];
    edge1.subVectors(pb, pa);
    edge2.subVectors(pc, pa);
    if (edge1.cross(edge2).lengthSq() < 1e-17) return;

    center
      .copy(pa)
      .add(pb)
      .add(pc)
      .multiplyScalar(1 / 3);
    const candidates = solids.get(binKey(bin(center.x), bin(center.y), bin(center.z)));
    if (candidates) {
      for (const box of candidates) {
        if (box === surface) continue;
        const { min, max } = box.bounds;
        if (
          center.x <= min.x + 0.00012 ||
          center.x >= max.x - 0.00012 ||
          center.y <= min.y + 0.00012 ||
          center.y >= max.y - 0.00012 ||
          center.z <= min.z + 0.00012 ||
          center.z >= max.z - 0.00012
        )
          continue;
        if (box.bounds.containsPoint(pa) && box.bounds.containsPoint(pb) && box.bounds.containsPoint(pc)) return;
      }
    }
    emitted.add(key);
    resultIndices.push(pack(a), pack(b), pack(c));
  }

  for (const surface of surfaces.values()) {
    if (surface.boxFaces) {
      const indices = surface.boxFaces;
      for (let i = 0; i < indices.length; i += 3) emit(surface, indices[i], indices[i + 1], indices[i + 2]);
    } else {
      for (const i of surface.faces) emit(surface, remap[faces[i]], remap[faces[i + 1]], remap[faces[i + 2]]);
    }
  }
  if (!resultIndices.length) return null;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(resultPositions, 3));
  geometry.setIndex(resultIndices);
  geometry.computeBoundingSphere();
  return geometry;
}

export function buildShadowCasters(room: THREE.Group, grid: RoomGrid = grids[3]): ShadowCaster[] {
  const casters: ShadowCaster[] = [];
  room.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    if (
      object.userData.role !== 'body' &&
      object.userData.role !== 'leaf' &&
      !object.userData.role?.startsWith('kinetic-') &&
      !object.userData.role?.startsWith('item/')
    )
      return;
    const geometry = createProxy(object.geometry, grid);
    if (geometry) casters.push({ source: object, geometry });
  });
  return casters;
}
