import { DataTexture, LinearFilter, RepeatWrapping, RGBAFormat } from 'three';
import { dipperDirections, moonward } from './observing-axis';

const width = 1536,
  height = 768,
  tau = 2 * Math.PI;
let cached: DataTexture;

const lunarSeas = [
  [-0.3, 0.29, 0.36, 0.22, 0.24],
  [-0.5, -0.04, 0.28, 0.24, 0.2],
  [-0.25, -0.14, 0.25, 0.17, 0.15],
  [0.16, 0.31, 0.23, 0.25, 0.21],
  [0.42, 0.12, 0.14, 0.16, 0.13],
  [0.22, -0.13, 0.13, 0.1, 0.09],
  [-0.12, 0.65, 0.3, 0.063, 0.15],
  [0.17, -0.43, 0.22, 0.08, 0.09]
];
const impactBasins = [
  [-0.44, -0.41, 0.097],
  [0.23, -0.57, 0.12],
  [0.6, -0.12, 0.085],
  [-0.2, 0.52, 0.08],
  [-0.62, 0.2, 0.085]
];
const hazeColor = [0.55, 0.76, 1],
  stoneColor = [0.92, 0.965, 1],
  earthshine = [0, 2, 7];

function paintMoon(bytes: Uint8Array) {
  const azimuth = Math.atan2(moonward.z, moonward.x),
    altitude = Math.asin(moonward.y);
  const ca = Math.cos(altitude),
    sa = Math.sin(altitude),
    radius = 0.032,
    fringe = radius * 3.7;
  const cx = (azimuth / tau + 0.5) * width - 0.5,
    cy = (altitude / Math.PI + 0.5) * height - 0.5;
  const dx = Math.ceil((fringe * width) / (tau * ca)),
    dy = Math.ceil((fringe * height) / Math.PI);
  const pixel = Math.PI / (height * radius);
  for (let j = Math.floor(cy) - dy; j <= Math.ceil(cy) + dy; j++) {
    const lat = ((j + 0.5) / height - 0.5) * Math.PI,
      cl = Math.cos(lat),
      sl = Math.sin(lat);
    for (let i = Math.floor(cx) - dx; i <= Math.ceil(cx) + dx; i++) {
      const da = ((i + 0.5) / width - 0.5) * tau - azimuth;
      const x = (cl * Math.sin(da)) / radius,
        y = (sl * ca - cl * sa * Math.cos(da)) / radius;
      const distance = Math.hypot(x, y);
      const k = 4 * (j * width + i),
        haze = Math.exp(-distance * distance * 0.55) * 22 + Math.exp(-distance * distance * 0.17) * 5.8;
      const coverage = Math.max(0, Math.min(1, (1 - distance) / pixel + 0.5));
      let grey = 0;
      if (coverage > 0) {
        const z = Math.sqrt(Math.max(0, 1 - distance * distance));
        const sunlight = Math.max(0, -0.49 * x + 0.21 * y + 0.846 * z);
        let albedo = 1 + 0.022 * Math.sin(43 * x - 21 * y) * Math.sin(33 * y + 13 * x);
        for (const [mx, my, rx, ry, depth] of lunarSeas) {
          const ex = (x - mx) / rx,
            ey = (y - my) / ry;
          albedo -= depth * Math.exp(-1.5 * (ex * ex + ey * ey));
        }
        for (const [mx, my, r] of impactBasins) {
          const ex = (x - mx) / r,
            ey = (y - my) / r,
            delta = Math.hypot(ex, ey);
          albedo += 0.1 * Math.exp(-((delta - 1) ** 2) * 12) * (ex - ey) - 0.085 * Math.exp(-delta * delta * 1.8);
        }
        grey = (29 + 218 * Math.pow(sunlight, 0.37)) * albedo;
      }
      for (let ch = 0; ch < 3; ch++) {
        const air = bytes[k + ch] + haze * hazeColor[ch];
        const face = grey * stoneColor[ch] + earthshine[ch];
        bytes[k + ch] = Math.min(255, Math.round(air * (1 - coverage) + face * coverage));
      }
    }
  }
}
export function observatorySky() {
  if (cached) return cached;
  const bytes = new Uint8Array(width * height * 4);
  const step = 8,
    columns = width / step,
    rows = height / step;
  const galaxy = new Float32Array((columns + 1) * (rows + 1));
  const azimuth = Array.from({ length: columns + 1 }, (_, i) => {
    const a = ((i * step + 0.5) / width - 0.5) * tau;
    return [Math.cos(a), Math.sin(a)];
  });
  for (let row = 0; row <= rows; row++) {
    const altitude = ((row * step + 0.5) / height - 0.5) * Math.PI,
      y = Math.sin(altitude),
      horizontal = Math.cos(altitude);
    for (let column = 0; column <= columns; column++) {
      const x = azimuth[column][0] * horizontal,
        z = azimuth[column][1] * horizontal,
        band = 0.81 * x + 0.28 * y + 0.515 * z;
      const filament =
        0.61 +
        0.15 * Math.sin(26 * x + 8 * z) * Math.sin(20 * y - 7 * x) +
        0.13 * Math.sin(43 * z + 39 * y) +
        0.09 * Math.sin(84 * x + 27 * z);
      galaxy[row * (columns + 1) + column] = Math.exp(-band * band * 29) * filament;
    }
  }
  const rowLight = new Float32Array(columns + 1);
  for (let j = 0; j < height; j++) {
    const row = Math.floor(j / step) * (columns + 1),
      fy = (j % step) / step,
      low = Math.exp(-Math.abs(Math.sin(((j + 0.5) / height - 0.5) * Math.PI)) * 4.5);
    for (let i = 0; i <= columns; i++)
      rowLight[i] = galaxy[row + i] * (1 - fy) + galaxy[row + columns + 1 + i] * fy;
    let k = j * width * 4;
    for (let column = 0; column < columns; column++) {
      let haze = rowLight[column];
      const slope = (rowLight[column + 1] - haze) / step;
      for (let i = 0; i < step; i++, k += 4, haze += slope) {
        bytes[k] = 7 + 10 * low + 13 * haze;
        bytes[k + 1] = 11 + 12 * low + 14 * haze;
        bytes[k + 2] = 25 + 15 * low + 23 * haze;
        bytes[k + 3] = 255;
      }
    }
  }
  let seed = 1893;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  function emit(longitude: number, latitude: number, strength: number, diameter: number, temperature: number) {
    const cx = (longitude / tau + 0.5) * width - 0.5,
      cy = (latitude / Math.PI + 0.5) * height - 0.5;
    const cosine = Math.max(0.045, Math.cos(latitude)),
      halo = diameter * (strength > 180 ? 4 : 2),
      limit = Math.ceil(halo / cosine),
      rows = Math.ceil(halo);
    const red = 0.83 + 0.17 * temperature,
      green = 0.88 + 0.065 * temperature,
      blue = 1 - 0.18 * temperature;
    for (let j = Math.max(0, Math.floor(cy) - rows); j <= Math.min(height - 1, Math.ceil(cy) + rows); j++)
      for (let i = Math.floor(cx) - limit; i <= Math.ceil(cx) + limit; i++) {
        const x = (i - cx) * cosine,
          y = j - cy,
          r2 = (x * x + y * y) / (diameter * diameter);
        const power = strength * (Math.exp(-r2 * 2.6) + (strength > 180 ? 0.11 * Math.exp(-r2 * 0.28) : 0));
        if (power < 0.8) continue;
        const index = (j * width + (((i % width) + width) % width)) * 4;
        bytes[index] = Math.min(255, bytes[index] + power * red);
        bytes[index + 1] = Math.min(255, bytes[index + 1] + power * green);
        bytes[index + 2] = Math.min(255, bytes[index + 2] + power * blue);
      }
  }
  for (let i = 0; i < 13300; i++) {
    const az = (random() - 0.5) * tau,
      alt = Math.asin(2 * random() - 1),
      size = Math.pow(random(), 6);
    emit(az, alt, 38 + size * 151, 0.47 + size * 0.98, random());
  }
  function featured(
    direction: (typeof dipperDirections)[number],
    intensity: number,
    diameter: number,
    color: number
  ) {
    emit(Math.atan2(direction.z, direction.x), Math.asin(direction.y), intensity, diameter, color);
  }
  dipperDirections.forEach((star, i) =>
    featured(star, 237 + (i % 3) * 14, 2.15 + (i % 3) * 0.13, [0.82, 0.43, 0.38, 0.57, 0.55, 0.72, 0.46][i])
  );
  const alcor = dipperDirections[5].clone();
  alcor.x += 0.01;
  alcor.y += 0.003;
  featured(alcor.normalize(), 139, 1.09, 0.38);
  paintMoon(bytes);
  const texture = new DataTexture(bytes, width, height, RGBAFormat);
  texture.name = 'Moon and Ursa Major';
  texture.wrapS = RepeatWrapping;
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  cached = texture;
  return texture;
}
