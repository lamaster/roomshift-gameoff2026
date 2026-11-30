import * as T from 'three';
import { observatorySky } from './observatory-sky';
import { activeTime } from './apertures';

const width = 768,
  height = 384,
  tau = 2 * Math.PI;
type SkyCue = ReturnType<typeof activeTime>;
const recentSkies = new Map<SkyCue, T.DataTexture>();
const compass = Array.from({ length: width }, (_, i) => {
  const a = ((i + 0.5) / width - 0.5) * tau;
  return [Math.cos(a), Math.sin(a)];
});
let vapour: Uint8Array;

function hash(x: number, y: number, z: number) {
  let v = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791);
  v = Math.imul(v ^ (v >>> 13), 1274126177);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
}
function noise(x: number, y: number, z: number) {
  const i = Math.floor(x),
    j = Math.floor(y),
    k = Math.floor(z);
  const a = T.MathUtils.smoothstep(x - i, 0, 1),
    b = T.MathUtils.smoothstep(y - j, 0, 1),
    c = T.MathUtils.smoothstep(z - k, 0, 1);
  const mix = T.MathUtils.lerp;
  return mix(
    mix(mix(hash(i, j, k), hash(i + 1, j, k), a), mix(hash(i, j + 1, k), hash(i + 1, j + 1, k), a), b),
    mix(
      mix(hash(i, j, k + 1), hash(i + 1, j, k + 1), a),
      mix(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), a),
      b
    ),
    c
  );
}

function cloudField() {
  if (vapour) return vapour;
  vapour = new Uint8Array(width * height);
  const stride = 2,
    lowWidth = width / stride,
    lowHeight = height / stride;
  const coarse = new Float32Array(lowWidth * lowHeight);
  for (let j = 0; j < lowHeight; j++) {
    const altitude = ((j * stride + 0.5) / height - 0.5) * Math.PI,
      y = Math.sin(altitude),
      horizontal = Math.cos(altitude);
    for (let i = 0; i < lowWidth; i++) {
      const x = compass[i * stride][0] * horizontal,
        z = compass[i * stride][1] * horizontal;
      const plume =
        0.56 * noise(7 * x, 13 * y - 2, 6 * z) +
        0.29 * noise(15 * x + 8, 31 * y, 12 * z) +
        0.15 * noise(x * 32, y * 69 + 3, z * 28);
      coarse[j * lowWidth + i] = 255 * T.MathUtils.smoothstep(plume, 0.44, 0.68);
    }
  }
  for (let j = 0; j < lowHeight; j++) {
    const row = j * lowWidth,
      below = Math.min(j + 1, lowHeight - 1) * lowWidth;
    for (let i = 0; i < lowWidth; i++) {
      const next = (i + 1) % lowWidth,
        a = coarse[row + i],
        b = coarse[row + next],
        c = coarse[below + i],
        d = coarse[below + next];
      const k = j * stride * width + i * stride;
      vapour[k] = a;
      vapour[k + 1] = (a + b) * 0.5;
      vapour[k + width] = (a + c) * 0.5;
      vapour[k + width + 1] = (a + b + c + d) * 0.25;
    }
  }
  return vapour;
}
function addStars(bytes: Uint8Array, cloud: Uint8Array, cue: SkyCue) {
  if (!cue.stars) return;
  const dusk = cue.stars < 0.5;
  const rotation = cue.hour * 0.031;
  for (let i = 0; i < 1740; i++) {
    const u = (hash(i, 73, 51) + rotation) % 1,
      altitude = Math.asin(hash(19, i, 122));
    const j = Math.min(height - 1, Math.floor((altitude / Math.PI + 0.5) * height)),
      x = Math.floor(u * width),
      pixel = j * width + x;
    const shine = cue.stars * (0.55 + 0.45 * Math.sin(altitude)) * (1 - cloud[pixel] / 290);
    const strength = shine * ((dusk ? 26 : 35) + 188 * Math.pow(hash(70, 92, i), 4));
    const tint = hash(97, i, 20),
      offset = pixel * 4;
    bytes[offset] = Math.min(255, bytes[offset] + strength * (0.7 + 0.3 * tint));
    bytes[offset + 1] = Math.min(255, bytes[offset + 1] + strength * (0.83 + 0.14 * tint));
    bytes[offset + 2] = Math.min(255, bytes[offset + 2] + strength * (1 - 0.19 * tint));
  }
}
export function solarSkyTexture() {
  const cue = activeTime();
  const saved = recentSkies.get(cue);
  if (saved) return saved;
  const bytes = new Uint8ClampedArray(width * height * 4),
    clouds = cloudField();
  const { horizon, zenith, ray } = cue;
  const night = cue.hour >= 21,
    dusk = cue.hour > 15 && cue.hour < 21;
  for (let j = 0; j < height; j++) {
    const altitude = ((j + 0.5) / height - 0.5) * Math.PI,
      y = Math.sin(altitude),
      horizontal = Math.cos(altitude);
    const level = T.MathUtils.smoothstep(y, -0.08, 0.93),
      haze = Math.exp(-Math.abs(y) * 6);
    const r = horizon.x + (zenith.x - horizon.x) * level,
      g = horizon.y + (zenith.y - horizon.y) * level,
      b = horizon.z + (zenith.z - horizon.z) * level;
    for (let i = 0; i < width; i++) {
      const pixel = j * width + i,
        x = compass[i][0] * horizontal,
        z = compass[i][1] * horizontal;
      const toward = Math.max(0, -x * ray.x - y * ray.y - z * ray.z);
      const cloud = (clouds[pixel] / 255) * (0.7 - 0.21 * level) * (night ? 0.44 : 1);
      const t2 = toward * toward,
        t4 = t2 * t2,
        t8 = t4 * t4,
        t16 = t8 * t8,
        t32 = t16 * t16,
        t64 = t32 * t32,
        t128 = t64 * t64;
      const glare = (night ? t64 : t16) * (night ? 13 : dusk ? 37 : 18) + t128 * t32 * t16 * (night ? 12 : 17);
      const disc =
        T.MathUtils.smoothstep(toward, night ? 0.99983 : 0.99972, 0.99998) *
        (night ? 175 : dusk ? 117 : 69) *
        (1 - cloud * 0.7);
      const redBand = dusk ? (toward - 0.31) * haze : 0,
        k = 4 * pixel;
      bytes[k] = r + (cue.clouds.x - r) * cloud + glare + redBand * 34 + disc;
      bytes[k + 1] =
        g +
        (cue.clouds.y - g) * cloud +
        glare * (night ? 1.19 : 0.77) +
        redBand * 14 +
        disc * (night ? 1.1 : 0.95);
      bytes[k + 2] =
        b +
        (cue.clouds.z - b) * cloud +
        glare * (night ? 1.54 : 0.52) -
        redBand * 5 +
        disc * (night ? 1.22 : 0.76);
      bytes[k + 3] = 255;
    }
  }
  const data = new Uint8Array(bytes.buffer);
  addStars(data, clouds, cue);
  const map = new T.DataTexture(data, width, height, T.RGBAFormat);
  map.name = 'Manor sky ' + cue.hour;
  map.wrapS = T.RepeatWrapping;
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  if (recentSkies.size >= 2) {
    const oldest = recentSkies.keys().next().value!;
    recentSkies.get(oldest)!.dispose();
    recentSkies.delete(oldest);
  }
  recentSkies.set(cue, map);
  return map;
}

export class SoftwareSky {
  private view = new Float64Array(9);
  private skyMap: T.DataTexture | null = null;
  private pixels: Uint32Array | null = null;
  private nightPixels: Uint32Array | null = null;
  private nightWidth = 0;
  private nightHeight = 0;
  constructor(private night = false) {}
  setCamera(cam: T.PerspectiveCamera, w: number, h: number, frame = cam.matrixWorld) {
    if (!this.night) {
      const sky = solarSkyTexture();
      if (this.skyMap !== sky) {
        this.skyMap = sky;
        this.pixels = new Uint32Array(sky.image.data.buffer as ArrayBuffer);
      }
    }
    const m = frame.elements,
      halfW = cam.projectionMatrixInverse.elements[0],
      halfH = cam.projectionMatrixInverse.elements[5],
      v = this.view;
    for (let i = 0; i < 3; i++) {
      v[i] = (m[i] * 2 * halfW) / w;
      v[i + 3] = (-m[i + 4] * 2 * halfH) / h;
      v[i + 6] = -m[i] * halfW + m[i + 4] * halfH - m[i + 8] + 0.5 * (v[i] + v[i + 3]);
    }
  }
  sample(x: number, y: number) {
    const v = this.view;
    const rx = v[0] * x + v[3] * y + v[6],
      ry = v[1] * x + v[4] * y + v[7],
      rz = v[2] * x + v[5] * y + v[8];
    const u = Math.atan2(rz, rx) / tau + 0.5,
      vv = Math.asin(ry / Math.hypot(rx, ry, rz)) / Math.PI + 0.5;
    if (!this.night)
      return this.pixels![Math.min(height - 1, Math.floor(vv * height)) * width + (Math.floor(u * width) % width)];
    if (!this.nightPixels) {
      const night = observatorySky().image;
      this.nightPixels = new Uint32Array(night.data.buffer as ArrayBuffer);
      this.nightWidth = night.width;
      this.nightHeight = night.height;
    }
    const w = this.nightWidth,
      h = this.nightHeight,
      px = u * w - 0.5,
      py = Math.max(0, Math.min(h - 1, vv * h - 0.5));
    const ix = Math.floor(px),
      iy = Math.floor(py),
      left = (ix + w) % w,
      right = (left + 1) % w;
    const top = iy * w,
      bottom = Math.min(h - 1, iy + 1) * w,
      fx = px - ix,
      fy = py - iy;
    const a = this.nightPixels[top + left],
      b = this.nightPixels[top + right],
      c = this.nightPixels[bottom + left],
      d = this.nightPixels[bottom + right];
    let color = 0xff000000;
    for (let shift = 0; shift < 24; shift += 8) {
      const first = ((a >>> shift) & 255) * (1 - fx) + ((b >>> shift) & 255) * fx;
      const last = ((c >>> shift) & 255) * (1 - fx) + ((d >>> shift) & 255) * fx;
      color |= Math.round(first + (last - first) * fy) << shift;
    }
    return color;
  }
}
