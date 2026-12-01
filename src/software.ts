import { SoftwareSky } from './sky-view';
import { sashBars } from './shafts';
import type { DustField } from './dust';
import { grids, type RoomGrid } from './grid';
import type { SoftwareCourtyard } from './window-portals';
import { PaintedStreet, usesDaySky } from './street-view';
import type { StreetLayer } from '../art/street';
import type { RoomShadows } from './shadowmaps';
import { SoftwareAir } from './atmosphere';
import * as T from 'three';
type FloatArray = ArrayLike<number>;
interface TriBatch {
  faceSides?: Uint8Array;
  hasGlass: boolean;
  mesh: T.Mesh;
  indices: ArrayLike<number>;
  pos: FloatArray;
  uv: FloatArray;
  norm: FloatArray;
  color: FloatArray;
  response: FloatArray;
  center: Float32Array;
  normal: Float32Array;
  shade: Float32Array;
  last: T.Matrix4;
  normalMatrix: T.Matrix3;
  scaled: boolean;
}
type Corner = [number, number, number, number, number];
const texturePixels = new WeakMap<T.Texture, Uint8ClampedArray>();
const preparedMeshes = new WeakMap<T.Group, TriBatch[]>();
const saturate = (v: number) => Math.max(0, Math.min(1, v));
export class SoftwareView {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  ratio = 1;
  width = 0;
  height = 0;
  image: ImageData;
  pixels: Uint32Array;
  depth: Float32Array;
  atlas: Uint8ClampedArray;
  atlasSize = 0;
  batches: TriBatch[] = [];
  uniform: T.ShaderMaterial['uniforms'];
  geometryReady = false;
  matrix = new T.Matrix4();
  stamp = 0;
  private bulbPower = -1;
  private shadowRevision = -1;
  private shadows!: RoomShadows;
  private street!: PaintedStreet;
  private air: SoftwareAir | null = null;
  private dust!: DustField;
  private sky = new SoftwareSky();
  private hasExposedSky = true;
  private nightSky = new SoftwareSky(true);
  private grid: RoomGrid = grids[3];
  private clean: Uint32Array | null = null;
  private menuView = new T.PerspectiveCamera();
  private menuTime = -1;
  get airResolution() {
    return this.air?.resolution ?? [0, 0];
  }
  private inverseWorld = new T.Matrix4();
  private eyeLocal = new T.Vector3();
  info = { render: { calls: 0 }, programs: [] };
  outputColorSpace = T.SRGBColorSpace;
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d', { alpha: false })!;
    canvas.style.imageRendering = 'auto';
  }
  setClearColor(_color: number, _a: number) {}
  setPixelRatio(n: number) {
    this.ratio = n;
  }
  setSize(w: number, h: number, _style: boolean) {
    const width = Math.max(2, Math.floor(w * this.ratio)),
      height = Math.max(2, Math.floor(h * this.ratio));
    if (this.width === width && this.height === height) return;
    this.width = this.canvas.width = width;
    this.height = this.canvas.height = height;
    this.clean = null;
    this.image = this.context.createImageData(this.width, this.height);
    this.pixels = new Uint32Array(this.image.data.buffer);
    this.depth = new Float32Array(this.width * this.height);
    this.menuTime = -1;
  }
  prepare(
    root: T.Group,
    shader: T.ShaderMaterial,
    shadows: RoomShadows,
    layers: StreetLayer[],
    courtyard: SoftwareCourtyard,
    motes: DustField,
    airEnabled: boolean,
    low: boolean,
    grid: RoomGrid = grids[3]
  ) {
    this.grid = grid;
    this.hasExposedSky = usesDaySky();
    this.shadowRevision = -1;
    this.bulbPower = -1;
    this.menuTime = -1;
    this.clean = null;
    this.shadows = shadows;
    this.street = new PaintedStreet(layers, courtyard, this.sky);
    this.dust = motes;
    this.air = airEnabled ? new SoftwareAir(shadows.cpu!, low) : null;
    this.uniform = shader.uniforms;
    const texture = shader.uniforms.atlas.value,
      image = texture.image as HTMLCanvasElement;
    this.atlas =
      texturePixels.get(texture) ?? image.getContext('2d')!.getImageData(0, 0, image.width, image.height).data;
    texturePixels.set(texture, this.atlas);
    this.atlasSize = image.width;
    const prepared = preparedMeshes.get(root);
    if (prepared) {
      this.batches = prepared;
      this.geometryReady = true;
      return;
    }
    this.batches = [];
    root.traverse((o) => {
      if (!(o instanceof T.Mesh) || !o.userData.role) return;
      const g = o.geometry,
        p = g.attributes.position.array,
        ns = g.attributes.normal.array,
        indices = g.index?.array ?? Uint32Array.from({ length: g.attributes.position.count }, (_, i) => i),
        center = new Float32Array(indices.length),
        normal = new Float32Array(indices.length),
        shade = new Float32Array(indices.length);
      for (let j = 0; j < indices.length; j += 3) {
        const a = 3 * indices[j],
          b = 3 * indices[j + 1],
          c = 3 * indices[j + 2];
        let length = 0;
        for (let ax = 0; ax < 3; ax++) {
          center[j + ax] = (p[a + ax] + p[b + ax] + p[c + ax]) / 3;
          normal[j + ax] = ns[a + ax] + ns[b + ax] + ns[c + ax];
          length += normal[j + ax] ** 2;
        }
        const inv = 1 / (Math.sqrt(length) || 1);
        for (let ax = 0; ax < 3; ax++) normal[j + ax] *= inv;
      }
      let hasGlass = false;
      const fx = g.attributes.response.array;
      for (let j = 0; j < indices.length; j += 3)
        if (fx[indices[j] * 4 + 3] < -0.5) {
          hasGlass = true;
          break;
        }
      const last = new T.Matrix4();
      last.elements[15] = -123;
      this.batches.push({
        mesh: o,
        indices,
        faceSides: o.userData.twoSidedFaces?.slice(),
        hasGlass,
        pos: p,
        uv: g.attributes.uv.array,
        norm: ns,
        color: g.attributes.tint.array,
        response: g.attributes.response.array,
        center,
        normal,
        shade,
        last,
        normalMatrix: new T.Matrix3(),
        scaled: false
      });
    });
    preparedMeshes.set(root, this.batches);
    this.geometryReady = true;
  }
  tri(
    x0: number,
    y0: number,
    d0: number,
    u0: number,
    v0: number,
    x1: number,
    y1: number,
    d1: number,
    u1: number,
    v1: number,
    x2: number,
    y2: number,
    d2: number,
    u2: number,
    v2: number,
    rr: number,
    gg: number,
    bb: number,
    street: PaintedStreet | SoftwareSky | null,
    twoSided: boolean
  ) {
    const w = this.width,
      h = this.height;
    const left = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - 0.5)),
      right = Math.min(w - 1, Math.floor(Math.max(x0, x1, x2) - 0.5));
    const top = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - 0.5)),
      bottom = Math.min(h - 1, Math.floor(Math.max(y0, y1, y2) - 0.5));
    if (left > right || top > bottom) return;
    const ax = x1 - x0,
      bx = x2 - x0,
      ay = y1 - y0,
      by = y2 - y0,
      det = ax * by - bx * ay;
    if (twoSided ? Math.abs(det) < 0.00001 : det >= -0.00001) return;
    const ia = 1 / det,
      daX = by * ia,
      daY = -bx * ia,
      dbX = -ay * ia,
      dbY = ax * ia;
    const fx = left + 0.5 - x0,
      fy = top + 0.5 - y0;
    let aa = fx * daX + fy * daY,
      ba = fx * dbX + fy * dbY;
    u0 *= d0;
    u1 *= d1;
    u2 *= d2;
    v0 *= d0;
    v1 *= d1;
    v2 *= d2;
    const ad = d1 - d0,
      bd = d2 - d0,
      au = u1 - u0,
      bu = u2 - u0,
      av = v1 - v0,
      bv = v2 - v0;
    const ds = ad * daX + bd * dbX,
      us = au * daX + bu * dbX,
      vs = av * daX + bv * dbX;
    const atlas = this.atlas,
      pixels = this.pixels,
      depth = this.depth,
      side = this.atlasSize;
    const floorColor = 0xff000000;
    const solid =
      !street &&
      Math.abs(au - d1 * (u0 / d0) + u0) < 1e-6 &&
      Math.abs(bu - d2 * (u0 / d0) + u0) < 1e-6 &&
      Math.abs(av - d1 * (v0 / d0) + v0) < 1e-6 &&
      Math.abs(bv - d2 * (v0 / d0) + v0) < 1e-6;
    let color = 0;
    if (solid) {
      const off = (((v0 / d0) | 0) * side + ((u0 / d0) | 0)) * 4;
      color =
        (floorColor |
          (Math.min(255, atlas[off + 2] * bb) << 16) |
          (Math.min(255, atlas[off + 1] * gg) << 8) |
          Math.min(255, atlas[off] * rr)) >>>
        0;
    }
    for (let y = top; y <= bottom; y++, aa += daY, ba += dbY) {
      let a = aa,
        b = ba,
        z = d0 + aa * ad + ba * bd,
        u = u0 + aa * au + ba * bu,
        v = v0 + aa * av + ba * bv,
        p = y * w + left;
      for (let x = left; x <= right; x++, p++, a += daX, b += dbX, z += ds, u += us, v += vs) {
        if (a < -0.00001 || b < -0.00001 || a + b > 1.00001 || z <= depth[p]) continue;
        depth[p] = z;
        if (street) {
          const iz = 1 / z;
          pixels[p] = street instanceof SoftwareSky ? street.sample(x, y) : street.sample(u * iz, v * iz, x, y);
          continue;
        }
        if (solid) {
          pixels[p] = color;
          continue;
        }
        const inv = 1 / z,
          off = (((v * inv) | 0) * side + ((u * inv) | 0)) * 4;
        pixels[p] =
          floorColor |
          (Math.min(255, atlas[off + 2] * bb) << 16) |
          (Math.min(255, atlas[off + 1] * gg) << 8) |
          Math.min(255, atlas[off] * rr);
      }
    }
  }
  needsMenuBackground(camera: T.PerspectiveCamera, time: number) {
    return (
      this.menuTime < 0 ||
      time - this.menuTime > 0.28 ||
      Math.abs(this.menuView.fov - camera.fov) > 0.001 ||
      Math.abs(this.menuView.aspect - camera.aspect) > 0.0001 ||
      this.menuView.position.distanceToSquared(camera.position) > 0.000018 ||
      this.menuView.quaternion.angleTo(camera.quaternion) > 0.00085
    );
  }
  renderDustOverMenu(time: number) {
    if (!this.clean) return;
    this.pixels.set(this.clean);
    if (this.dust.points.visible)
      this.dust.drawSoftware(
        this.width,
        this.height,
        this.pixels,
        this.depth,
        this.menuView,
        time,
        this.shadows.cpu!
      );
    this.context.putImageData(this.image, 0, 0);
  }
  render(scene: T.Scene, cam: T.PerspectiveCamera, cacheMenu = false, adjacent?: SoftwareView, present = true) {
    if (!this.geometryReady) return;
    const width = this.width,
      height = this.height,
      midX = width * 0.5,
      midY = height * 0.5;
    if (this.hasExposedSky) this.sky.setCamera(cam, width, height);
    const length = cam.projectionMatrix.elements[5] * midY,
      near = cam.near,
      view = cam.matrixWorldInverse;
    const offset = this.grid.wallOffset,
      aoWidth = 2 * this.grid.aoExtent;
    const u = this.uniform,
      fires = u.fires.value as T.Vector3[],
      wp = u.wPos.value as T.Vector3[],
      us = u.wU.value as T.Vector3[],
      vs = u.wV.value as T.Vector3[],
      range = u.wRange.value as T.Vector4[];
    this.nightSky.setCamera(
      cam,
      width,
      height,
      this.inverseWorld.multiplyMatrices(u.celestialFrame.value, cam.matrixWorld)
    );
    const ground = u.groundLight.value,
      overhead = u.overheadLight.value,
      beam = u.directLight.value,
      fillLight = u.skyFill.value,
      lamps = u.fixtureGain.value;
    const powers = [lamps.x * 2.25, lamps.y * 1.75, lamps.z * 2.35];
    const fixtureTravel = fires.map((f, i) => f.distanceTo(u.fixtureOrigins.value[i]));
    const relight = this.shadowRevision !== this.shadows.stats.updates;
    this.shadowRevision = this.shadows.stats.updates;
    this.pixels.fill(0xff211b19);
    this.depth.fill(0);
    this.info.render.calls = 0;
    const atlasSize = this.atlasSize;
    const qx = cam.position.x,
      qy = cam.position.y,
      qz = cam.position.z;
    const vol = u.aoVolume?.value?.image;
    const corners: number[][] = [
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0]
    ];
    const clipNear = (
      points: number[][],
      r: number,
      g: number,
      b: number,
      street: PaintedStreet | SoftwareSky | null,
      twoSided: boolean
    ) => {
      let first = points[points.length - 1];
      const out: Corner[] = [];
      for (const last of points) {
        if (first[2] >= near !== last[2] >= near) {
          const t = (near - first[2]) / (last[2] - first[2]);
          out.push([
            first[0] + t * (last[0] - first[0]),
            first[1] + t * (last[1] - first[1]),
            near,
            first[3] + t * (last[3] - first[3]),
            first[4] + t * (last[4] - first[4])
          ]);
        }
        if (last[2] >= near) out.push(last as Corner);
        first = last;
      }
      for (let j = 1; j < out.length - 1; j++) {
        const a = out[0],
          bb = out[j],
          c = out[j + 1];
        this.tri(
          midX + (a[0] * length) / a[2],
          midY - (a[1] * length) / a[2],
          1 / a[2],
          a[3],
          a[4],
          midX + (bb[0] * length) / bb[2],
          midY - (bb[1] * length) / bb[2],
          1 / bb[2],
          bb[3],
          bb[4],
          midX + (c[0] * length) / c[2],
          midY - (c[1] * length) / c[2],
          1 / c[2],
          c[3],
          c[4],
          r,
          g,
          b,
          street,
          twoSided
        );
      }
    };
    const bulbPower = u.practicalPower.value,
      bulbChanged = bulbPower !== this.bulbPower;
    this.bulbPower = bulbPower;
    for (const batch of this.batches) {
      const { mesh, indices, pos, uv, color, center, normal, shade, response, faceSides } = batch;
      if (!mesh.visible) continue;
      const model = mesh.matrixWorld.elements;
      if (batch.hasGlass) {
        this.eyeLocal.copy(cam.position).applyMatrix4(this.inverseWorld.copy(mesh.matrixWorld).invert());
        this.street.setEye(this.eyeLocal.x - offset, this.eyeLocal.y + offset, this.eyeLocal.z);
      }
      const moved = !batch.last.equals(mesh.matrixWorld);
      const normals = batch.normalMatrix.elements;
      if (moved) {
        batch.normalMatrix.getNormalMatrix(mesh.matrixWorld);
        batch.last.copy(mesh.matrixWorld);
        batch.scaled = [0, 3, 6].some(
          (i) =>
            Math.abs(
              normals[i] * normals[i] + normals[i + 1] * normals[i + 1] + normals[i + 2] * normals[i + 2] - 1
            ) > 0.00001
        );
      }
      if (moved || relight || bulbChanged) shade.fill(0);
      const v = this.matrix.multiplyMatrices(view, mesh.matrixWorld).elements;
      this.info.render.calls++;
      for (let j = 0; j < indices.length; j += 3) {
        const a = indices[j],
          b = indices[j + 1],
          c = indices[j + 2];
        const i = a * 3,
          ib = b * 3,
          ic = c * 3,
          off = a * 4;
        const x = center[j],
          y = center[j + 1],
          z = center[j + 2];
        const x0 = pos[i],
          y0 = pos[i + 1],
          z0 = pos[i + 2],
          x1 = pos[ib],
          y1 = pos[ib + 1],
          z1 = pos[ib + 2],
          x2 = pos[ic],
          y2 = pos[ic + 1],
          z2 = pos[ic + 2];
        const d0 = -(v[2] * x0 + v[6] * y0 + v[10] * z0 + v[14]),
          d1 = -(v[2] * x1 + v[6] * y1 + v[10] * z1 + v[14]),
          d2 = -(v[2] * x2 + v[6] * y2 + v[10] * z2 + v[14]);
        if (Math.max(d0, d1, d2) < near) continue;
        const cx0 = v[0] * x0 + v[4] * y0 + v[8] * z0 + v[12],
          cy0 = v[1] * x0 + v[5] * y0 + v[9] * z0 + v[13],
          cx1 = v[0] * x1 + v[4] * y1 + v[8] * z1 + v[12],
          cy1 = v[1] * x1 + v[5] * y1 + v[9] * z1 + v[13],
          cx2 = v[0] * x2 + v[4] * y2 + v[8] * z2 + v[12],
          cy2 = v[1] * x2 + v[5] * y2 + v[9] * z2 + v[13];
        const sx0 = midX + (cx0 / d0) * length,
          sy0 = midY - (cy0 / d0) * length,
          sx1 = midX + (cx1 / d1) * length,
          sy1 = midY - (cy1 / d1) * length,
          sx2 = midX + (cx2 / d2) * length,
          sy2 = midY - (cy2 / d2) * length;
        const allFront = Math.min(d0, d1, d2) >= near;
        const winding = (sx1 - sx0) * (sy2 - sy0) - (sx2 - sx0) * (sy1 - sy0);
        const face = j / 3,
          cachedSide = faceSides?.[face] ?? 0,
          twoSided = cachedSide !== 0;
        if (
          allFront &&
          (Math.max(sx0, sx1, sx2) < 0 ||
            Math.min(sx0, sx1, sx2) > width ||
            Math.max(sy0, sy1, sy2) < 0 ||
            Math.min(sy0, sy1, sy2) > height ||
            (!twoSided && winding >= -0.00001))
        )
          continue;
        let normalSign = 1;
        if (twoSided && faceSides) {
          const back = allFront
            ? winding > 0
            : cx0 * (cy2 * d1 - cy1 * d2) + cy0 * (cx1 * d2 - cx2 * d1) + d0 * (cx2 * cy1 - cx1 * cy2) > 0;
          const side = back ? 2 : 1;
          normalSign = back ? -1 : 1;
          if (cachedSide !== side) {
            faceSides[face] = side;
            shade[j] = 0;
          }
        }
        const glass = response[off + 3] < -0.5;
        if (!glass && !shade[j]) {
          const wx = model[0] * x + model[4] * y + model[8] * z + model[12],
            wy = model[1] * x + model[5] * y + model[9] * z + model[13],
            wz = model[2] * x + model[6] * y + model[10] * z + model[14];
          const localX = normal[j] * normalSign,
            localY = normal[j + 1] * normalSign,
            localZ = normal[j + 2] * normalSign;
          let nx = normals[0] * localX + normals[3] * localY + normals[6] * localZ,
            ny = normals[1] * localX + normals[4] * localY + normals[7] * localZ,
            nz = normals[2] * localX + normals[5] * localY + normals[8] * localZ;
          if (batch.scaled) {
            const inv = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
            nx *= inv;
            ny *= inv;
            nz *= inv;
          }
          const em = response[off],
            spec = response[off + 1];
          let ao = 0.91,
            probe = -1;
          if (vol) {
            const size = vol.width;
            const cal = (val: number, n: number) =>
              Math.min(size - 1, Math.max(0, (size * (0.5 + (val + n * 0.15) / aoWidth)) | 0));
            probe = 4 * ((cal(z, localZ) * size + cal(y, localY)) * size + cal(x, localX));
            ao = 0.19 + (0.81 * vol.data[probe]) / 255;
          }
          const skyWeight = 0.5 + 0.5 * ny,
            floorWeight = 1 - skyWeight;
          let rr = (ground.x * floorWeight + overhead.x * skyWeight) * ao,
            gg = (ground.y * floorWeight + overhead.y * skyWeight) * ao,
            bb = (ground.z * floorWeight + overhead.z * skyWeight) * ao,
            glint = 0;
          const travelX = wx - x,
            travelY = wy - y,
            travelZ = wz - z;
          const travel = Math.sqrt(travelX * travelX + travelY * travelY + travelZ * travelZ);
          for (let k = 0; k < 3; k++) {
            if (!powers[k]) continue;
            const f = fires[k],
              dx = f.x - wx,
              dy = f.y - wy,
              dz = f.z - wz,
              dist = 0.015 + dx * dx + dy * dy + dz * dz;
            const nd = Math.max(0, (dx * nx + dy * ny + dz * nz) / Math.sqrt(dist));
            const atRest = probe >= 0 ? 0.12 + (0.88 * vol.data[probe + k + 1]) / 255 : 1;
            const moved = saturate((Math.max(travel, fixtureTravel[k]) - 0.06) / 0.69);
            const visibility = atRest + (0.89 - atRest) * moved * moved * (3 - 2 * moved);
            const val = ((powers[k] * visibility) / (0.8 + dist * 0.8)) * (0.12 + 0.88 * nd);
            rr += val;
            gg += val * (k === 0 ? 0.41 : k === 1 ? 0.68 : 0.72);
            bb += val * (k === 0 ? 0.18 : k === 1 ? 0.32 : 0.45);
            if (spec > 0.2 && nd > 0.38) {
              const vx = qx - wx,
                vy = qy - wy,
                vz = qz - wz,
                iv = 1 / Math.sqrt(0.001 + vx * vx + vy * vy + vz * vz),
                il = 1 / Math.sqrt(dist),
                hx = vx * iv + dx * il,
                hy = vy * iv + dy * il,
                hz = vz * iv + dz * il;
              const hn = (hx * nx + hy * ny + hz * nz) / Math.sqrt(0.001 + hx * hx + hy * hy + hz * hz);
              if (hn > 0.74) glint += val * Math.pow(hn, 20) * spec * 0.35;
            }
          }
          if (bulbPower > 0.001) {
            const p = u.practicalPosition.value,
              color = u.practicalColor.value,
              dx = p.x - wx,
              dy = p.y - wy,
              dz = p.z - wz,
              sq = dx * dx + dy * dy + dz * dz;
            if (sq < 3.6) {
              const fall = saturate((sq - 1) / 2.6),
                v =
                  ((bulbPower * (1 - fall * fall * (3 - 2 * fall))) / (0.22 + sq * 2.1)) *
                  (0.06 + 0.94 * Math.max(0, (dx * nx + dy * ny + dz * nz) / Math.sqrt(sq + 0.0003)));
              rr += color.x * v;
              gg += color.y * v;
              bb += color.z * v;
            }
          }
          for (let k = 0; k < u.wCount.value; k++) {
            const p = wp[k],
              ux = us[k],
              vt = vs[k],
              ax = ux.y * vt.z - ux.z * vt.y,
              ay = ux.z * vt.x - ux.x * vt.z,
              az = ux.x * vt.y - ux.y * vt.x;
            const dx = wx - p.x,
              dy = wy - p.y,
              dz = wz - p.z,
              dep = dx * ax + dy * ay + dz * az;
            if (dep < 0) continue;
            const h = range[k],
              projection = u.wProjection.value[k],
              pu = dx * ux.x + dy * ux.y + dz * ux.z,
              pv = dx * vt.x + dy * vt.y + dz * vt.z;
            const u0 = pu + dep * projection.x,
              v0 = pv + dep * projection.y;
            const soft = 0.055 + dep * 0.035;
            const bandU = saturate(0.5 + (u0 + h.x) / (2 * soft)) - saturate(0.5 + (u0 - h.x) / (2 * soft));
            const bandV = saturate(0.5 + (v0 + h.y) / (2 * soft)) - saturate(0.5 + (v0 - h.y) / (2 * soft));
            let spot = bandU * bandV * projection.z;
            if (spot > 0.0001)
              spot *=
                0.32 +
                0.68 * sashBars(u0 + h.z, v0 + h.w, 0.019 + dep * 0.012, 0.019 + dep * 0.012, u.wPattern.value[k]);
            const sun = u.sunDirection.value,
              tan = Math.max(0, -(nx * sun.x + ny * sun.y + nz * sun.z));
            if (spot * tan > 0.001)
              spot *=
                0.11 + 0.89 * this.shadows.cpu!.visibility(0, wx + nx * 0.023, wy + ny * 0.023, wz + nz * 0.023);
            const spread = 0.9 + 0.79 * dep;
            const hu = (pu + h.x) / spread,
              lu = (pu - h.x) / spread,
              hv = (pv + h.y) / spread,
              lv = (pv - h.y) / spread;
            const xu = hu / Math.sqrt(1 + hu * hu) - lu / Math.sqrt(1 + lu * lu),
              xv = hv / Math.sqrt(1 + hv * hv) - lv / Math.sqrt(1 + lv * lv);
            const xx = dx + h.z * ux.x + h.w * vt.x,
              yy = dy + h.z * ux.y + h.w * vt.y,
              zz = dz + h.z * ux.z + h.w * vt.z;
            const fill =
              0.3875 *
              projection.w *
              xu *
              xv *
              Math.max(
                0,
                0.25 - (0.75 * (xx * nx + yy * ny + zz * nz)) / Math.sqrt(0.12 + xx * xx + yy * yy + zz * zz)
              );
            const key = (spot * tan) / (1 + dep * 0.055);
            rr += beam.x * key + fill * fillLight.x;
            gg += beam.y * key + fill * fillLight.y;
            bb += beam.z * key + fill * fillLight.z;
          }
          const lit = (val: number, c: number) => {
            const energy = Math.max(
              0.0001,
              c * (val * (1 - Math.min(1, em)) + (0.95 + 0.3 * em) * Math.min(1, em)) + glint * 0.07
            );
            return Math.pow(energy / (1 + 0.19 * energy), 1 / 2.2);
          };
          shade[j] = lit(rr, color[i]);
          shade[j + 1] = lit(gg, color[i + 1]);
          shade[j + 2] = lit(bb, color[i + 2]);
        }
        const rr = shade[j],
          gg = shade[j + 1],
          bb = shade[j + 2],
          A = atlasSize;
        const ua = glass ? z0 : uv[a * 2] * A,
          ub = glass ? z1 : uv[b * 2] * A,
          uc = glass ? z2 : uv[c * 2] * A;
        const va = glass ? y0 + offset : (1 - uv[a * 2 + 1]) * A,
          vb = glass ? y1 + offset : (1 - uv[b * 2 + 1]) * A,
          vc = glass ? y2 + offset : (1 - uv[c * 2 + 1]) * A;
        const street = glass
          ? response[off + 3] < -2.5
            ? this.nightSky
            : response[off + 3] < -1.5
              ? this.sky
              : this.street
          : null;
        if (allFront)
          this.tri(
            sx0,
            sy0,
            1 / d0,
            ua,
            va,
            sx1,
            sy1,
            1 / d1,
            ub,
            vb,
            sx2,
            sy2,
            1 / d2,
            uc,
            vc,
            rr,
            gg,
            bb,
            street,
            twoSided
          );
        else {
          const a = corners[0],
            b = corners[1],
            c = corners[2];
          a[0] = cx0;
          a[1] = cy0;
          a[2] = d0;
          a[3] = ua;
          a[4] = va;
          b[0] = cx1;
          b[1] = cy1;
          b[2] = d1;
          b[3] = ub;
          b[4] = vb;
          c[0] = cx2;
          c[1] = cy2;
          c[2] = d2;
          c[3] = uc;
          c[4] = vc;
          clipNear(corners, rr, gg, bb, street, twoSided);
        }
      }
    }
    if (u.rift.value > 0.02) {
      const color = u.flash.value > 0.32 ? 0xff85c2fa : 0xff577ea4,
        project = (m: T.Matrix4, x: number, y: number, z: number) => {
          const el = m.elements,
            cx = el[0] * x + el[4] * y + el[8] * z + el[12],
            cy = el[1] * x + el[5] * y + el[9] * z + el[13],
            d = -(el[2] * x + el[6] * y + el[10] * z + el[14]);
          return [midX + (cx * length) / d, midY - (cy * length) / d, 1 / d];
        };
      for (const batch of this.batches) {
        const mesh = batch.mesh,
          id = mesh.userData.cell;
        if (mesh.userData.role !== 'body') continue;
        const grid = this.grid,
          h = grid.coordinates(id),
          mat = this.matrix.multiplyMatrices(view, mesh.matrixWorld);
        for (let f = 0; f < 3; f++) {
          if (Math.abs(h[f]) !== grid.radius) continue;
          for (let o = 0; o < 3; o++) {
            if (o === f) continue;
            const free = 3 - o - f;
            for (const s of [-1, 1]) {
              const x = (h[o] + s * 0.5) * grid.cellWidth;
              if (!grid.onCut(x)) continue;
              const a = [0, 0, 0],
                b = [0, 0, 0];
              a[f] = b[f] = Math.sign(h[f]) * (grid.halfExtent - 0.035);
              a[o] = b[o] = x;
              a[free] = (h[free] - 0.5) * grid.cellWidth;
              b[free] = a[free] + grid.cellWidth;
              const p = project(mat, a[0], a[1], a[2]),
                q = project(mat, b[0], b[1], b[2]);
              if (p[2] <= 0 || q[2] <= 0) continue;
              const len = Math.ceil(Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])));
              if (!len || len > 1500) continue;
              for (let j = 0; j <= len; j++) {
                const t = j / len,
                  xx = Math.round(p[0] + (q[0] - p[0]) * t),
                  yy = Math.round(p[1] + (q[1] - p[1]) * t);
                if (xx < 0 || xx >= width || yy < 0 || yy >= height) continue;
                const at = yy * width + xx,
                  iz = p[2] + (q[2] - p[2]) * t;
                if (this.depth[at] < iz + 0.0015) this.pixels[at] = color;
              }
            }
          }
        }
      }
    }
    this.air?.draw(width, height, this.pixels, this.depth, cam, u.clock.value);
    if (cacheMenu) {
      if (!this.clean || this.clean.length !== this.pixels.length)
        this.clean = new Uint32Array(this.pixels.length);
      this.clean.set(this.pixels);
      this.menuView.copy(cam);
      this.menuTime = u.clock.value;
    } else this.menuTime = -1;
    if (adjacent) {
      for (let i = 0; i < this.depth.length; i++) {
        if (adjacent.depth[i] <= this.depth[i]) continue;
        this.depth[i] = adjacent.depth[i];
        this.pixels[i] = adjacent.pixels[i];
      }
    }
    if (present) {
      if (this.dust.points.visible)
        this.dust.drawSoftware(width, height, this.pixels, this.depth, cam, u.clock.value, this.shadows.cpu!);
      this.context.putImageData(this.image, 0, 0);
    }
    this.stamp++;
  }
}
