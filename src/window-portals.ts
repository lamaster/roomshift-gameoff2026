import type { GameGPU } from './gpu/renderer';
import * as T from 'three';
import { buildCourtyard, courtyardSunMask, type CourtyardArt } from '../art/courtyard';
import { activeTime, daylight, glassX, windowApertures } from './apertures';
import type { Cell } from './geometry';
import { grids, type RoomGrid } from './grid';

export const portalUniforms = {
  courtyardView: { value: null as T.Texture | null },
  windowRaster: { value: new T.Vector2(1, 1) },
  facade: { value: new T.Vector4(0, 0, 1, 1) }
};
type Aperture = ReturnType<typeof windowApertures>[number]['whole'];
interface Portal {
  aperture: Aperture;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  left: number;
  right: number;
  bottom: number;
  top: number;
  lastEye: T.Vector3;
  lastLight: T.Vector3;
  valid: boolean;
}
function portal(aperture: Aperture, width: number, height: number, offset: number): Portal {
  const { origin, bounds } = aperture,
    facade = portalUniforms.facade.value;
  const x0 = Math.round(((origin.z - bounds.x - facade.x) / facade.z) * width),
    x1 = Math.round(((origin.z + bounds.x - facade.x) / facade.z) * width);
  const y0 = Math.round(((origin.y + offset - bounds.y - facade.y) / facade.w) * height),
    y1 = Math.round(((origin.y + offset + bounds.y - facade.y) / facade.w) * height);
  return {
    aperture,
    x0,
    x1,
    y0,
    y1,
    left: facade.x + (facade.z * x0) / width,
    right: facade.x + (facade.z * x1) / width,
    bottom: facade.y + (facade.w * y0) / height,
    top: facade.y + (facade.w * y1) / height,
    lastEye: new T.Vector3(),
    lastLight: new T.Vector3(),
    valid: false
  };
}

interface Cluster {
  first: number;
  end: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
}
const courtyardPixels = new WeakMap<HTMLCanvasElement, Uint32Array>();
export class SoftwareCourtyard {
  readonly color: Uint32Array;
  private readonly depth: Float32Array;
  private readonly projected: Float32Array;
  private readonly stamp: Uint32Array;
  private readonly texels: Uint32Array;
  private readonly clusters: Cluster[] = [];
  private serial = 0;
  private readonly position: T.BufferAttribute;
  private readonly uv: T.BufferAttribute;
  private readonly tint: T.BufferAttribute;
  private readonly normal: T.BufferAttribute;
  private readonly direct: T.BufferAttribute;
  private readonly gas: T.BufferAttribute;
  private readonly index: T.BufferAttribute;
  constructor(
    private art: CourtyardArt,
    private width: number,
    private height: number
  ) {
    const g = art.geometry;
    this.position = g.getAttribute('position') as T.BufferAttribute;
    this.uv = g.getAttribute('uv') as T.BufferAttribute;
    this.normal = g.getAttribute('normal') as T.BufferAttribute;
    this.direct = g.getAttribute('sunResponse') as T.BufferAttribute;
    this.gas = g.getAttribute('gaslight') as T.BufferAttribute;
    this.tint = g.getAttribute('color') as T.BufferAttribute;
    this.index = g.getIndex()!;
    this.color = new Uint32Array(width * height);
    this.depth = new Float32Array(width * height);
    this.projected = new Float32Array(this.position.count * 8);
    this.stamp = new Uint32Array(this.position.count);
    let texels = courtyardPixels.get(art.atlas);
    if (!texels) {
      texels = new Uint32Array(
        art.atlas.getContext('2d')!.getImageData(0, 0, art.atlas.width, art.atlas.height).data.buffer
      );
      courtyardPixels.set(art.atlas, texels);
    }
    this.texels = texels;
    const ids = this.index.array,
      position = this.position.array;
    for (let first = 0; first < ids.length; first += 96 * 3) {
      const c = {
        first,
        end: Math.min(first + 96 * 3, ids.length),
        x0: Infinity,
        x1: -Infinity,
        y0: Infinity,
        y1: -Infinity,
        z0: Infinity,
        z1: -Infinity
      };
      for (let j = first; j < c.end; j++) {
        const k = ids[j] * 3,
          x = position[k],
          y = position[k + 1],
          z = position[k + 2];
        c.x0 = Math.min(c.x0, x);
        c.x1 = Math.max(c.x1, x);
        c.y0 = Math.min(c.y0, y);
        c.y1 = Math.max(c.y1, y);
        c.z0 = Math.min(c.z0, z);
        c.z1 = Math.max(c.z1, z);
      }
      this.clusters.push(c);
    }
  }
  private raster(a: number, b: number, c: number, region: Portal, nearInv: number) {
    const v = this.projected;
    const ax = v[a],
      ay = v[a + 1],
      bx = v[b],
      by = v[b + 1],
      cx = v[c],
      cy = v[c + 1];
    const x0 = Math.max(region.x0, Math.ceil(Math.min(ax, bx, cx) - 0.5)),
      x1 = Math.min(region.x1 - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
    const y0 = Math.max(region.y0, Math.ceil(Math.min(ay, by, cy) - 0.5)),
      y1 = Math.min(region.y1 - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    if (x0 > x1 || y0 > y1) return;
    const dx1 = bx - ax,
      dx2 = cx - ax,
      dy1 = by - ay,
      dy2 = cy - ay,
      area = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(area) < 0.00001) return;
    const inv = 1 / area,
      ua = dy2 * inv,
      ub = -dy1 * inv,
      va = -dx2 * inv,
      vb = dx1 * inv;
    const rz = v[a + 2],
      dr = v[b + 2] - rz,
      er = v[c + 2] - rz,
      sr = dr * ua + er * ub;
    const tu = v[a + 3],
      du = v[b + 3] - tu,
      eu = v[c + 3] - tu,
      su = du * ua + eu * ub;
    const tv = v[a + 4],
      dv = v[b + 4] - tv,
      ev = v[c + 4] - tv,
      sv = dv * ua + ev * ub;
    const r = v[a + 5],
      g = v[a + 6],
      blue = v[a + 7];
    const flat =
      Math.abs(r / v[a + 2] - v[b + 5] / v[b + 2]) +
        Math.abs(r / v[a + 2] - v[c + 5] / v[c + 2]) +
        Math.abs(g / v[a + 2] - v[b + 6] / v[b + 2]) +
        Math.abs(g / v[a + 2] - v[c + 6] / v[c + 2]) +
        Math.abs(blue / v[a + 2] - v[b + 7] / v[b + 2]) +
        Math.abs(blue / v[a + 2] - v[c + 7] / v[c + 2]) <
      0.0001;
    const flatR = r / rz,
      flatG = g / rz,
      flatB = blue / rz;
    const tr = v[b + 5] - r,
      rr = v[c + 5] - r,
      tg = v[b + 6] - g,
      rg = v[c + 6] - g,
      tb = v[b + 7] - blue,
      rb = v[c + 7] - blue;
    const texWidth = this.art.atlas.width,
      texHeight = this.art.atlas.height;
    let rowA = (x0 + 0.5 - ax) * ua + (y0 + 0.5 - ay) * va,
      rowB = (x0 + 0.5 - ax) * ub + (y0 + 0.5 - ay) * vb;
    for (let y = y0; y <= y1; y++, rowA += va, rowB += vb) {
      let h = rowA,
        k = rowB,
        iz = rz + h * dr + k * er,
        u = tu + h * du + k * eu,
        w = tv + h * dv + k * ev,
        at = y * this.width + x0;
      for (let x = x0; x <= x1; x++, at++, h += ua, k += ub, iz += sr, u += su, w += sv) {
        if (h < -0.00001 || k < -0.00001 || h + k > 1.00001 || iz <= this.depth[at] || iz > nearInv) continue;
        const d = 1 / iz,
          tx = Math.max(0, Math.min(texWidth - 1, Math.floor(u * d))),
          ty = Math.max(0, Math.min(texHeight - 1, Math.floor(w * d)));
        const ink = this.texels[ty * texWidth + tx];
        if (ink >>> 24 < 115) continue;
        const red = flat ? flatR : (r + h * tr + k * rr) * d,
          green = flat ? flatG : (g + h * tg + k * rg) * d,
          bl = flat ? flatB : (blue + h * tb + k * rb) * d;
        this.depth[at] = iz;
        this.color[at] =
          0xff000000 |
          (Math.min(255, ((ink >>> 16) & 255) * bl) << 16) |
          (Math.min(255, ((ink >>> 8) & 255) * green) << 8) |
          Math.min(255, (ink & 255) * red);
      }
    }
  }
  draw(region: Portal, eye: T.Vector3, light: T.Vector3, baked: number, exposure: T.Uint8BufferAttribute) {
    const { x0, x1, y0, y1 } = region;
    for (let y = y0; y < y1; y++) {
      const row = y * this.width;
      this.color.fill(0, row + x0, row + x1);
      this.depth.fill(0, row + x0, row + x1);
    }
    const near = glassX - eye.x,
      nearInv = 1 / near;
    const left = (region.left - eye.z) / near,
      right = (region.right - eye.z) / near,
      bottom = (region.bottom - eye.y) / near,
      top = (region.top - eye.y) / near;
    const facade = portalUniforms.facade.value,
      baseX = ((eye.z - facade.x) * this.width) / facade.z,
      baseY = ((eye.y - facade.y) * this.height) / facade.w;
    const focalX = (near * this.width) / facade.z,
      focalY = (near * this.height) / facade.w;
    const pos = this.position.array,
      uv = this.uv.array,
      color = this.tint.array,
      ids = this.index.array,
      v = this.projected,
      serial = ++this.serial;
    const tw = this.art.atlas.width,
      th = this.art.atlas.height,
      direct = this.direct.array,
      norm = this.normal.array;
    const outside = daylight.landscapeTint.value,
      beam = daylight.directLight.value,
      lantern = daylight.litWindows.value;
    const beamPower = activeTime().beamPower,
      kr = 0.61 * beam.x * beamPower,
      kg = 0.69 * beam.y * beamPower,
      kb = 0.87 * beam.z * beamPower;
    for (const c of this.clusters) {
      const d0 = c.x0 - eye.x,
        d1 = c.x1 - eye.x;
      if (
        d1 < near ||
        c.z1 - eye.z < Math.min(left * d0, left * d1) ||
        c.z0 - eye.z > Math.max(right * d0, right * d1) ||
        c.y1 - eye.y < Math.min(bottom * d0, bottom * d1) ||
        c.y0 - eye.y > Math.max(top * d0, top * d1)
      )
        continue;
      for (let j = c.first; j < c.end; j += 3) {
        for (let k = 0; k < 3; k++) {
          const id = ids[j + k];
          if (this.stamp[id] === serial) continue;
          this.stamp[id] = serial;
          const f = id * 8,
            p = id * 3,
            t = id * 2,
            d = 1 / Math.max(0.001, pos[p] - eye.x);
          v[f] = baseX + (pos[p + 2] - eye.z) * focalX * d;
          v[f + 1] = baseY + (pos[p + 1] - eye.y) * focalY * d;
          v[f + 2] = d;
          v[f + 3] = uv[t] * tw * d;
          v[f + 4] = (1 - uv[t + 1]) * th * d;
          const channel = id * 4,
            lambert = Math.max(0, light.x * norm[p] + light.y * norm[p + 1] + light.z * norm[p + 2]);
          const strength = lambert * (1 + baked * (exposure.array[id] / 255 - 1));
          const gas = this.gas.array[id] * lantern;
          v[f + 5] = (color[p] * outside.x + strength * direct[channel] * kr + gas) * d;
          v[f + 6] = (color[p + 1] * outside.y + strength * direct[channel + 1] * kg + gas * 0.83) * d;
          v[f + 7] = (color[p + 2] * outside.z + strength * direct[channel + 2] * kb + gas * 0.54) * d;
        }
        this.raster(ids[j] * 8, ids[j + 1] * 8, ids[j + 2] * 8, region, nearInv);
      }
    }
  }
  sample(z: number, y: number) {
    const facade = portalUniforms.facade.value;
    const x = Math.min(this.width - 1, Math.max(0, Math.floor(((z - facade.x) * this.width) / facade.z)));
    const row = Math.min(this.height - 1, Math.max(0, Math.floor(((y - facade.y) * this.height) / facade.w)));
    return this.color[row * this.width + x];
  }
}

const portalVertex = `
uniform vec3 exteriorSun,landscapeTint,directLight;uniform float shadowBlend,litWindows,beamPower;attribute vec4 sunResponse;attribute float gaslight,sunExposure;
varying vec2 tex; varying vec3 shade;
void main(){tex=uv;shade=color*landscapeTint+sunResponse.rgb*directLight*vec3(.61,.69,.87)*beamPower*max(0.,dot(normal,exteriorSun))*mix(1.,sunExposure,shadowBlend)+gaslight*litWindows*vec3(1.,.83,.54);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const portalFragment = `
uniform sampler2D ink; varying vec2 tex; varying vec3 shade;
void main(){vec4 sampleColor=texture2D(ink,tex);if(sampleColor.a<.45)discard;gl_FragColor=vec4(sampleColor.rgb*shade,1.);}
`;
export const courtyardProgram = { vertex: portalVertex, fragment: portalFragment };
let courtyard: CourtyardArt;
let courtyardInk: T.CanvasTexture;
const sunMasks = new Map<ReturnType<typeof activeTime>, T.Uint8BufferAttribute>();
export class WindowPortals {
  readonly software: SoftwareCourtyard | null;
  readonly stats: {
    triangles: number;
    width: number;
    height: number;
    views: number;
    valid: number;
    frames: number;
  };
  private layout: { whole: Portal; slices: Portal[]; joined: boolean | null }[];
  private sunMask: T.Uint8BufferAttribute | null = null;
  private camera = new T.PerspectiveCamera();
  private target: T.WebGLRenderTarget | null = null;
  private scene = new T.Scene();
  private frustum = new T.Frustum();
  private viewProjection = new T.Matrix4();
  private inverseCell = new T.Matrix4();
  private windowOffset = new T.Vector3();
  private eye = new T.Vector3();
  private exteriorSun = { value: new T.Vector3() };
  private shadowBlend = { value: 1 };
  private center = new T.Vector3();
  private clear = new T.Color();
  constructor(
    private renderer: GameGPU | null,
    private cells: Cell[],
    low: boolean,
    grid: RoomGrid = grids[3]
  ) {
    const art = (courtyard ??= buildCourtyard());
    const width = renderer ? (low ? 800 : 1408) : low ? 320 : 560,
      height = renderer ? (low ? 656 : 1120) : low ? 256 : 448;
    this.stats = { triangles: art.geometry.index!.count / 3, width, height, views: 0, valid: 0, frames: 0 };
    this.changeRoom(cells, grid);
    this.software = renderer ? null : new SoftwareCourtyard(art, width, height);
    if (renderer) {
      const target = (this.target = new T.WebGLRenderTarget(width, height, {
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
        depthBuffer: true,
        stencilBuffer: false
      }));
      target.scissorTest = true;
      target.texture.generateMipmaps = false;
      const ink = (courtyardInk ??= new T.CanvasTexture(art.atlas));
      ink.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      const mat = new T.ShaderMaterial({
        name: 'courtyard',
        uniforms: {
          ink: { value: ink },
          exteriorSun: this.exteriorSun,
          shadowBlend: this.shadowBlend,
          landscapeTint: daylight.landscapeTint,
          directLight: daylight.directLight,
          litWindows: daylight.litWindows,
          beamPower: daylight.beamPower
        },
        vertexShader: portalVertex,
        fragmentShader: portalFragment,
        vertexColors: true,
        side: T.DoubleSide
      });
      const mesh = new T.Mesh(art.geometry, mat);
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      this.camera.rotation.y = -Math.PI / 2;
      portalUniforms.courtyardView.value = target.texture;
    }
    portalUniforms.windowRaster.value.set(width, height);
  }
  dispose() {
    this.target?.dispose();
    this.scene.traverse((node) => {
      if (node instanceof T.Mesh) node.material.dispose();
    });
    this.scene.clear();
  }
  changeRoom(cells: Cell[], grid: RoomGrid) {
    this.cells = cells;
    this.windowOffset.set(grid.wallOffset, -grid.wallOffset, 0);
    const { width, height } = this.stats;
    const east = windowApertures().filter((w) => w.opening.type === 'east');
    if (!east.length) {
      this.layout = [];
      this.stats.valid = 0;
      portalUniforms.facade.value.set(0, 0, 1, 1);
      return;
    }
    const cue = activeTime();
    if (!sunMasks.has(cue)) sunMasks.set(cue, courtyardSunMask(courtyard.geometry, cue.ray));
    this.sunMask = sunMasks.get(cue)!;
    const left = Math.min(...east.map((w) => w.opening.center.z - w.opening.halfW)),
      right = Math.max(...east.map((w) => w.opening.center.z + w.opening.halfW));
    const bottom = Math.min(...east.map((w) => w.opening.center.y - w.opening.halfH)),
      top = Math.max(...east.map((w) => w.opening.center.y + w.opening.halfH));
    portalUniforms.facade.value.set(left, bottom + grid.wallOffset, right - left, top - bottom);
    this.layout = east.map((w) => ({
      whole: portal(w.whole, width, height, grid.wallOffset),
      slices: w.slices.map((piece) => portal(piece, width, height, grid.wallOffset)),
      joined: null
    }));
  }
  private visible(region: Portal, m: T.Matrix4) {
    this.center.copy(region.aperture.origin).applyMatrix4(m);
    const a = m.elements,
      h = region.aperture.bounds;
    for (const plane of this.frustum.planes) {
      const n = plane.normal;
      const reach =
        h.x * Math.abs(n.x * a[8] + n.y * a[9] + n.z * a[10]) +
        h.y * Math.abs(n.x * a[4] + n.y * a[5] + n.z * a[6]);
      if (plane.distanceToPoint(this.center) < -reach - 0.025) return false;
    }
    return true;
  }
  private renderRegion(region: Portal, main: T.PerspectiveCamera) {
    const transform = this.cells[region.aperture.cell].group.matrixWorld;
    if (!this.visible(region, transform)) return false;
    this.eye.copy(main.position).applyMatrix4(this.inverseCell.copy(transform).invert()).sub(this.windowOffset);
    if (this.eye.x >= glassX - 0.035) return false;
    const localSun = this.exteriorSun.value
      .copy(daylight.sunDirection.value)
      .negate()
      .transformDirection(this.inverseCell);
    if (
      region.valid &&
      this.eye.distanceToSquared(region.lastEye) < 0.000001 &&
      localSun.distanceToSquared(region.lastLight) < 0.000001
    )
      return false;
    region.valid = true;
    region.lastEye.copy(this.eye);
    region.lastLight.copy(localSun);
    this.shadowBlend.value = T.MathUtils.smoothstep(-localSun.dot(activeTime().ray), 0.9, 0.999);
    const r = this.renderer,
      target = this.target;
    if (r && target) {
      const cam = this.camera,
        near = glassX - this.eye.x,
        far = near + 100;
      cam.position.copy(this.eye);
      cam.near = near;
      cam.far = far;
      cam.updateMatrixWorld();
      cam.projectionMatrix.makePerspective(
        region.left - this.eye.z,
        region.right - this.eye.z,
        region.top - this.eye.y,
        region.bottom - this.eye.y,
        near,
        far
      );
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      target.viewport.set(region.x0, region.y0, region.x1 - region.x0, region.y1 - region.y0);
      target.scissor.copy(target.viewport);
      r.setRenderTarget(target);
      r.render(this.scene, cam);
    } else this.software!.draw(region, this.eye, localSun, this.shadowBlend.value, this.sunMask!);
    this.stats.views++;
    return true;
  }
  update(main: T.PerspectiveCamera) {
    this.stats.frames++;
    if (!this.layout.length) return;
    this.frustum.setFromProjectionMatrix(
      this.viewProjection.multiplyMatrices(main.projectionMatrix, main.matrixWorldInverse)
    );
    const r = this.renderer;
    const alpha = r?.getClearAlpha();
    if (r) {
      courtyard.geometry.setAttribute('sunExposure', this.sunMask!);
      r.getClearColor(this.clear);
      r.setClearColor(0x000000, 0);
    }
    let rendered = false,
      valid = 0;
    for (const w of this.layout) {
      const first = this.cells[w.whole.aperture.cell].group.matrixWorld;
      const joined = w.slices.every((s) => this.cells[s.aperture.cell].group.matrixWorld.equals(first));
      if (joined !== w.joined) {
        w.joined = joined;
        w.whole.valid = false;
        for (const p of w.slices) p.valid = false;
      }
      if (joined) {
        if (this.renderRegion(w.whole, main)) rendered = true;
        if (w.whole.valid) valid++;
      } else
        for (const p of w.slices) {
          if (this.renderRegion(p, main)) rendered = true;
          if (p.valid) valid++;
        }
    }
    this.stats.valid = valid;
    if (r) {
      if (rendered) r.setRenderTarget(null);
      r.setClearColor(this.clear, alpha);
    }
  }
}
