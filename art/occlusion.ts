import * as T from 'three';
import { fixtureOrigins } from '../src/apertures';

const resolution = 64;
const planeSize = resolution * resolution;
const volumeSize = planeSize * resolution;
const maxCoordinate = resolution - 1;
const cubeResolution = 64;
const cubeArea = cubeResolution * cubeResolution;

type Emitter = { spread: [number, number, number]; clearance: number };
const emitters: Emitter[] = [
  { spread: [0.19, 0.1, 0.05], clearance: 0.34 },
  { spread: [0.095, 0.065, 0.095], clearance: 0.36 },
  { spread: [0.43, 0.11, 0.43], clearance: 0.82 }
];
const emitterSamples = [
  [-0.87, -0.34, -0.29],
  [0.19, 0.74, 0.92],
  [0.68, -0.4, -0.63]
];

function markProjection(
  solid: Uint8Array,
  u0: number,
  v0: number,
  w0: number,
  u1: number,
  v1: number,
  w1: number,
  u2: number,
  v2: number,
  w2: number,
  strideU: number,
  strideV: number,
  strideW: number
) {
  const au = u1 - u0,
    av = v1 - v0,
    aw = w1 - w0;
  const bu = u2 - u0,
    bv = v2 - v0,
    bw = w2 - w0;
  const det = au * bv - av * bu;
  if (Math.abs(det) < 1e-6) return;
  const orientation = det > 0 ? 1 : -1;
  const h0 = Math.min(maxCoordinate, Math.floor(Math.max(u0, u1, u2)));
  const k0 = Math.min(maxCoordinate, Math.floor(Math.max(v0, v1, v2)));
  const lu = Math.max(0, Math.floor(Math.min(u0, u1, u2)));
  const lv = Math.max(0, Math.floor(Math.min(v0, v1, v2)));
  const lowW = Math.max(0, Math.floor(Math.min(w0, w1, w2)));
  const highW = Math.min(maxCoordinate, Math.floor(Math.max(w0, w1, w2)));
  if (lu > h0 || lv > k0 || lowW > highW) return;
  const ax = -av * orientation,
    ay = au * orientation;
  const bx = -(v2 - v1) * orientation,
    by = (u2 - u1) * orientation;
  const cx = bv * orientation,
    cy = -bu * orientation;
  const ba = ax * u0 + ay * v0 - (Math.abs(ax) + Math.abs(ay)) * 0.5 - 0.00001;
  const bb = bx * u1 + by * v1 - (Math.abs(bx) + Math.abs(by)) * 0.5 - 0.00001;
  const bc = cx * u2 + cy * v2 - (Math.abs(cx) + Math.abs(cy)) * 0.5 - 0.00001;
  const slopeU = (aw * bv - av * bw) / det;
  const slopeV = (au * bw - aw * bu) / det;
  const depthRange = 0.5 * (Math.abs(slopeU) + Math.abs(slopeV)) + 0.00001;
  for (let v = lv; v <= k0; v++) {
    const cv = v + 0.5;
    const avRow = ay * cv - ba,
      bvRow = by * cv - bb,
      cvRow = cy * cv - bc;
    const rowDepth = w0 + slopeV * (cv - v0);
    const row = v * strideV;
    for (let u = lu; u <= h0; u++) {
      const cu = u + 0.5;
      if (ax * cu + avRow < 0 || bx * cu + bvRow < 0 || cx * cu + cvRow < 0) continue;
      const centerDepth = rowDepth + slopeU * (cu - u0);
      const first = Math.max(lowW, Math.floor(centerDepth - depthRange));
      const last = Math.min(highW, Math.floor(centerDepth + depthRange));
      const base = row + u * strideU;
      for (let w = first; w <= last; w++) solid[base + w * strideW] = 1;
    }
  }
}

function markTriangles(root: T.Group, grid: (position: number) => number) {
  const occupied = new Uint8Array(volumeSize);
  root.updateMatrixWorld(true);
  root.traverse((object) => {
    if (!(object instanceof T.Mesh) || object.userData.role === 'hall') return;
    const role = String(object.userData.role);
    if (role.startsWith('item/') && !role.endsWith('/base') && !role.endsWith('/support')) return;
    const geometry = object.geometry as T.BufferGeometry;
    const position = geometry.getAttribute('position');
    if (!position) return;
    const response = geometry.getAttribute('response');
    const direction = new T.Vector3();
    const coords = new Float32Array(position.count * 3);
    const indices = geometry.getIndex()?.array;
    for (let i = 0; i < position.count; i++) {
      direction.fromBufferAttribute(position, i).applyMatrix4(object.matrixWorld);
      const j = i * 3;
      coords[j] = grid(direction.x);
      coords[j + 1] = grid(direction.y);
      coords[j + 2] = grid(direction.z);
    }
    const count = indices?.length ?? position.count;
    for (let i = 0; i < count; i += 3) {
      const va = indices ? indices[i] : i;
      if (response && (response.getW(va) > 0.4 || response.getX(va) > 0.09)) continue;
      const a = va * 3,
        b = (indices ? indices[i + 1] : i + 1) * 3,
        c = (indices ? indices[i + 2] : i + 2) * 3;
      const x0 = coords[a],
        y0 = coords[a + 1],
        z0 = coords[a + 2];
      const x1 = coords[b],
        y1 = coords[b + 1],
        z1 = coords[b + 2];
      const x2 = coords[c],
        y2 = coords[c + 1],
        z2 = coords[c + 2];
      const ix = Math.floor(x0),
        iy = Math.floor(y0),
        iz = Math.floor(z0);
      if (
        ix === Math.floor(x1) &&
        ix === Math.floor(x2) &&
        iy === Math.floor(y1) &&
        iy === Math.floor(y2) &&
        iz === Math.floor(z1) &&
        iz === Math.floor(z2)
      ) {
        if ((ix | iy | iz) >= 0 && ix < resolution && iy < resolution && iz < resolution)
          occupied[ix + iy * resolution + iz * planeSize] = 1;
        continue;
      }
      const ux = x1 - x0,
        uy = y1 - y0,
        uz = z1 - z0;
      const vx = x2 - x0,
        vy = y2 - y0,
        vz = z2 - z0;
      const nx = Math.abs(uy * vz - uz * vy),
        ny = Math.abs(uz * vx - ux * vz),
        nz = Math.abs(ux * vy - uy * vx);
      if (nx >= ny && nx >= nz)
        markProjection(occupied, y0, z0, x0, y1, z1, x1, y2, z2, x2, resolution, planeSize, 1);
      else if (ny >= nz) markProjection(occupied, z0, x0, y0, z1, x1, y1, z2, x2, y2, planeSize, 1, resolution);
      else markProjection(occupied, x0, y0, z0, x1, y1, z1, x2, y2, z2, 1, resolution, planeSize);
    }
  });
  return occupied;
}

function writeOpenness(solid: Uint8Array, packed: Uint8Array, gridScale: number) {
  const accumulated = new Uint16Array(volumeSize);
  const distance = new Uint8Array(volumeSize);
  const far = 14;
  const weight = new Uint8Array(far + 1);
  for (let dz = -1; dz <= 1; dz++)
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!(dx || dy || dz)) continue;
        const rayLength = Math.hypot(dx, dy, dz) / gridScale;
        for (let d = 1; d <= far; d++) {
          const normalized = Math.min(1, ((d - 0.46) * rayLength) / 0.92);
          weight[d] = Math.round(255 * (1 - normalized * normalized * (3 - 2 * normalized)));
        }
        const px = dx > 0 ? -1 : 1,
          py = dy > 0 ? -1 : 1,
          pz = dz > 0 ? -1 : 1;
        const exitX = dx > 0 ? maxCoordinate : dx < 0 ? 0 : -1;
        const exitY = dy > 0 ? maxCoordinate : dy < 0 ? 0 : -1;
        const exitZ = dz > 0 ? maxCoordinate : dz < 0 ? 0 : -1;
        const offset = dx + dy * resolution + dz * planeSize;
        for (let z = dz > 0 ? maxCoordinate : 0; z >= 0 && z < resolution; z += pz) {
          for (let y = dy > 0 ? maxCoordinate : 0; y >= 0 && y < resolution; y += py) {
            const edge = z === exitZ || y === exitY;
            const base = z * planeSize + y * resolution;
            for (let x = dx > 0 ? maxCoordinate : 0; x >= 0 && x < resolution; x += px) {
              const i = base + x;
              if (edge || x === exitX) {
                distance[i] = far;
                continue;
              }
              const neighbor = i + offset;
              const d = solid[neighbor] ? 1 : Math.min(far, distance[neighbor] + 1);
              distance[i] = d;
              accumulated[i] += weight[d];
            }
          }
        }
      }
  for (let i = 0; i < volumeSize; i++)
    packed[i * 4] = Math.round(Math.max(0.21, 1 - (1.08 * accumulated[i]) / (255 * 26)) * 255);
}

function makeDepthCube(solid: Uint8Array, ex: number, ey: number, ez: number, clearance: number) {
  const depths = new Float32Array(cubeArea * 6);
  const increment = 0.5;
  for (let face = 0; face < 6; face++) {
    const axis = face >> 1,
      sign = face & 1 ? -1 : 1;
    const faceBase = face * cubeArea;
    for (let row = 0; row < cubeResolution; row++) {
      const v = (row + 0.5) * (2 / cubeResolution) - 1;
      for (let col = 0; col < cubeResolution; col++) {
        const u = (col + 0.5) * (2 / cubeResolution) - 1;
        const dx = axis === 0 ? sign : axis === 1 ? v : u;
        const dy = axis === 0 ? u : axis === 1 ? sign : v;
        const dz = axis === 0 ? v : axis === 1 ? u : sign;
        let depth = clearance / Math.sqrt(1 + u * u + v * v);
        let x = ex + dx * depth,
          y = ey + dy * depth,
          z = ez + dz * depth;
        let hit = 128;
        const sx = dx * increment,
          sy = dy * increment,
          sz = dz * increment;
        while (x >= 0 && x < resolution && y >= 0 && y < resolution && z >= 0 && z < resolution) {
          if (solid[(x | 0) + (y | 0) * resolution + (z | 0) * planeSize]) {
            hit = depth;
            break;
          }
          x += sx;
          y += sy;
          z += sz;
          depth += increment;
        }
        depths[faceBase + row * cubeResolution + col] = hit;
      }
    }
  }
  return depths;
}

function lightSample(sampleDepth: number, probeDepth: number) {
  return Math.max(0, Math.min(1, (sampleDepth + 1.65 - probeDepth) * 1.2));
}

function addVisibility(
  depths: Float32Array,
  ex: number,
  ey: number,
  ez: number,
  packed: Uint8Array,
  channel: number
) {
  const half = cubeResolution * 0.5;
  const max = cubeResolution - 1.001;
  for (let z = 0; z < resolution; z++) {
    const dz = z + 0.5 - ez,
      az = Math.abs(dz);
    for (let y = 0; y < resolution; y++) {
      const dy = y + 0.5 - ey,
        ay = Math.abs(dy);
      let output = (z * planeSize + y * resolution) * 4 + channel;
      for (let x = 0; x < resolution; x++, output += 4) {
        const dx = x + 0.5 - ex,
          ax = Math.abs(dx);
        let depth: number, face: number, u: number, v: number;
        if (ax >= ay && ax >= az) {
          depth = ax;
          face = dx < 0 ? 1 : 0;
          u = dy;
          v = dz;
        } else if (ay >= az) {
          depth = ay;
          face = dy < 0 ? 3 : 2;
          u = dz;
          v = dx;
        } else {
          depth = az;
          face = dz < 0 ? 5 : 4;
          u = dx;
          v = dy;
        }
        if (depth < 0.15) {
          packed[output] += 85;
          continue;
        }
        const scale = half / depth;
        const su = Math.max(0, Math.min(max, u * scale + half - 0.5));
        const sv = Math.max(0, Math.min(max, v * scale + half - 0.5));
        const col = su | 0,
          row = sv | 0,
          fx = su - col,
          fy = sv - row;
        const k = face * cubeArea + row * cubeResolution + col;
        const a = lightSample(depths[k], depth);
        const b = lightSample(depths[k + 1], depth);
        const c = lightSample(depths[k + cubeResolution], depth);
        const d = lightSample(depths[k + cubeResolution + 1], depth);
        const upper = a + (b - a) * fx;
        const lower = c + (d - c) * fx;
        packed[output] += Math.round((upper + (lower - upper) * fy) * 85);
      }
    }
  }
}

export function makeOcclusion(root: T.Group, extent: number): T.Data3DTexture {
  const gridScale = resolution / (2 * extent);
  const grid = (position: number) => (position + extent) * gridScale;
  const solid = markTriangles(root, grid);
  const packed = new Uint8Array(volumeSize * 4);
  writeOpenness(solid, packed, gridScale);
  for (let light = 0; light < emitters.length; light++) {
    const { spread, clearance } = emitters[light];
    const position = fixtureOrigins.value[light];
    for (const sample of emitterSamples) {
      const ex = grid(position.x + sample[0] * spread[0]);
      const ey = grid(position.y + sample[1] * spread[1]);
      const ez = grid(position.z + sample[2] * spread[2]);
      const depths = makeDepthCube(solid, ex, ey, ez, clearance * gridScale);
      addVisibility(depths, ex, ey, ez, packed, light + 1);
    }
  }
  const texture = new T.Data3DTexture(packed, resolution, resolution, resolution);
  texture.name = 'RoomRestOpenness';
  texture.format = T.RGBAFormat;
  texture.type = T.UnsignedByteType;
  texture.colorSpace = T.NoColorSpace;
  texture.minFilter = texture.magFilter = T.LinearFilter;
  texture.wrapS = texture.wrapT = texture.wrapR = T.ClampToEdgeWrapping;
  texture.generateMipmaps = false;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}
