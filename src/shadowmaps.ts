import type { GameGPU } from './gpu/renderer';
import * as T from 'three';
import { buildShadowCasters, type ShadowCaster } from './casters';
import { daylight, positionLights } from './apertures';
import type { Cell } from './geometry';
import { grids, type RoomGrid } from './grid';

export const shadowProgram = {
  vertex: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragment: 'void main(){gl_FragColor=vec4(0.);}'
};
export const shadowUniforms = {
  depthAtlas: { value: null as T.DepthTexture | null },
  lightVP: { value: Array.from({ length: 1 }, () => new T.Matrix4()) },
  lightTile: { value: Array.from({ length: 1 }, () => new T.Vector4()) },
  inverseAtlasSize: { value: new T.Vector2(1, 1) }
};
export const shadowGLSL = `
precision highp sampler2DShadow;
uniform sampler2DShadow depthAtlas;
uniform mat4 lightVP[1];
uniform vec4 lightTile[1];
uniform vec2 inverseAtlasSize;
#ifndef SAMPLE_SHADOW
#define SAMPLE_SHADOW(atlas, coords) texture(atlas, coords)
#endif
float lightComparison(int slot,vec3 p,float bias){
  vec3 clip=(lightVP[slot]*vec4(p,1.)).xyz*.5+.5;
  if(any(lessThan(clip,vec3(0.)))||any(greaterThan(clip,vec3(1.))))return 1.;
  vec4 tile=lightTile[slot];
  vec2 inner=clamp(clip.xy*tile.zw,inverseAtlasSize,tile.zw-inverseAtlasSize);
  return SAMPLE_SHADOW(depthAtlas,vec3(tile.xy+inner,clip.z-bias));
}
float surfaceVisibility(int slot,vec3 p,vec3 n,float facing){
  return .11+.89*lightComparison(slot,p+n*(.012+.024*(1.-facing)),.00115);
}
float beamVisibility(int slot,vec3 p){
  return .12+.88*lightComparison(slot,p,.0011);
}`;

export class SoftwareDepth {
  readonly resolution: number;
  private depth: Uint16Array;
  private projected: Float32Array;
  private transform = new T.Matrix4();
  constructor(
    private casters: ShadowCaster[],
    low: boolean
  ) {
    this.resolution = low ? 160 : 224;
    this.depth = new Uint16Array(this.resolution * this.resolution);
    this.projected = new Float32Array(
      3 * Math.max(1, ...casters.map((c) => c.geometry.attributes.position.count))
    );
  }
  draw(slot: number, vp: T.Matrix4) {
    const n = this.resolution,
      base = slot * n * n,
      depth = this.depth,
      v = this.projected;
    depth.fill(65535, base, base + n * n);
    for (const caster of this.casters) {
      if (!caster.source.visible) continue;
      const m = this.transform.multiplyMatrices(vp, caster.source.matrixWorld).elements;
      const pos = caster.geometry.attributes.position.array,
        indices = caster.geometry.index!.array;
      for (let j = 0; j < pos.length; j += 3) {
        const x = pos[j],
          y = pos[j + 1],
          z = pos[j + 2];
        v[j] = (m[0] * x + m[4] * y + m[8] * z + m[12] + 1) * 0.5 * n;
        v[j + 1] = (m[1] * x + m[5] * y + m[9] * z + m[13] + 1) * 0.5 * n;
        v[j + 2] = (m[2] * x + m[6] * y + m[10] * z + m[14] + 1) * 32767.5;
      }
      for (let j = 0; j < indices.length; j += 3) {
        const i = indices[j] * 3,
          k = indices[j + 1] * 3,
          h = indices[j + 2] * 3;
        const x = v[i],
          y = v[i + 1],
          z = v[i + 2],
          bx = v[k],
          by = v[k + 1],
          cx = v[h],
          cy = v[h + 1];
        const x0 = Math.max(0, Math.ceil(Math.min(x, bx, cx) - 0.5)),
          x1 = Math.min(n - 1, Math.floor(Math.max(x, bx, cx) - 0.5));
        const y0 = Math.max(0, Math.ceil(Math.min(y, by, cy) - 0.5)),
          y1 = Math.min(n - 1, Math.floor(Math.max(y, by, cy) - 0.5));
        if (x0 > x1 || y0 > y1) continue;
        const dx1 = bx - x,
          dy1 = by - y,
          dx2 = cx - x,
          dy2 = cy - y,
          det = dx1 * dy2 - dx2 * dy1;
        if (Math.abs(det) < 1e-6) continue;
        const du = dy2 / det,
          dv = -dy1 / det,
          eu = -dx2 / det,
          ev = dx1 / det;
        let u0 = (x0 + 0.5 - x) * du + (y0 + 0.5 - y) * eu,
          v0 = (x0 + 0.5 - x) * dv + (y0 + 0.5 - y) * ev;
        const dz1 = v[k + 2] - z,
          dz2 = v[h + 2] - z,
          dz = du * dz1 + dv * dz2;
        for (let yy = y0; yy <= y1; yy++, u0 += eu, v0 += ev) {
          let a = u0,
            b = v0,
            zz = z + a * dz1 + b * dz2,
            at = base + yy * n + x0;
          for (let xx = x0; xx <= x1; xx++, at++, a += du, b += dv, zz += dz) {
            if (a >= -0.00001 && b >= -0.00001 && a + b <= 1.00001 && zz < depth[at] && zz >= 0) depth[at] = zz;
          }
        }
      }
    }
  }
  visibility(slot: number, x: number, y: number, z: number, bias = 0.0021) {
    const m = shadowUniforms.lightVP.value[slot].elements,
      n = this.resolution;
    const u = (m[0] * x + m[4] * y + m[8] * z + m[12] + 1) * 0.5 * n - 0.5,
      v = (m[1] * x + m[5] * y + m[9] * z + m[13] + 1) * 0.5 * n - 0.5;
    const px = Math.floor(u),
      py = Math.floor(v);
    if (px < 0 || px >= n - 1 || py < 0 || py >= n - 1) return 1;
    const test = ((m[2] * x + m[6] * y + m[10] * z + m[14] + 1) * 0.5 - bias) * 65535;
    const f = u - px,
      g = v - py,
      k = (slot * n + py) * n + px,
      d = this.depth;
    return (
      (1 - g) * ((d[k] >= test ? 1 - f : 0) + (d[k + 1] >= test ? f : 0)) +
      g * ((d[k + n] >= test ? 1 - f : 0) + (d[k + n + 1] >= test ? f : 0))
    );
  }
}

export class RoomShadows {
  readonly cpu: SoftwareDepth | null;
  readonly stats = { frames: 0, updates: 0, passes: 0, directions: 0, lastUpdatedFrame: 0, triangles: 0, tile: 0 };
  private geometry: ShadowCaster[];
  private shadowScene = new T.Scene();
  private camera: T.OrthographicCamera;
  private proxies: T.Mesh[] = [];
  private tracked: { source: T.Object3D; matrix: T.Matrix4; visible: boolean }[];
  private target: T.WebGLRenderTarget | null = null;
  private maxAtlasSize: number;
  private scale = 1;
  private resolutionChanged = false;
  constructor(
    private renderer: GameGPU | null,
    root: T.Group,
    private cells: Cell[],
    private low: boolean,
    private grid: RoomGrid = grids[3]
  ) {
    const scale = grid.size / 3,
      span = 6.52 * scale;
    this.camera = new T.OrthographicCamera(-span, span, span, -span, 0.1, 21 * scale);
    this.geometry = buildShadowCasters(root, grid);
    this.stats.triangles = this.geometry.reduce((sum, c) => sum + c.geometry.index!.count / 3, 0);
    this.maxAtlasSize = renderer ? Math.min(renderer.capabilities.maxTextureSize, low ? 1536 : 3072) : 1;
    this.cpu = renderer ? null : new SoftwareDepth(this.geometry, low);
    this.tracked = [
      ...cells.map((c) => c.group),
      ...this.geometry
        .filter(
          (c) =>
            c.source.userData.role === 'leaf' ||
            c.source.userData.role?.startsWith('kinetic-') ||
            c.source.userData.role?.startsWith('item/')
        )
        .map((c) => c.source)
    ].map((source) => ({ source, matrix: new T.Matrix4(), visible: source.visible }));
    if (renderer) {
      const depth = new T.DepthTexture(1, 1, T.UnsignedIntType);
      depth.minFilter = depth.magFilter = T.LinearFilter;
      depth.compareFunction = T.LessEqualCompare;
      this.target = new T.WebGLRenderTarget(1, 1, {
        format: T.RedFormat,
        minFilter: T.NearestFilter,
        magFilter: T.NearestFilter,
        depthBuffer: true,
        stencilBuffer: false
      });
      this.target.depthTexture = depth;
      this.target.scissorTest = true;
      shadowUniforms.depthAtlas.value = depth;
      const material = new T.ShaderMaterial({
        name: 'shadow',
        side: T.DoubleSide,
        colorWrite: false,
        depthWrite: true,
        vertexShader: shadowProgram.vertex,
        fragmentShader: shadowProgram.fragment
      });
      for (const item of this.geometry) {
        const proxy = new T.Mesh(item.geometry, material);
        proxy.matrixAutoUpdate = false;
        this.shadowScene.add(proxy);
        this.proxies.push(proxy);
      }
    }
  }
  dispose() {
    this.target?.dispose();
    const material = this.proxies[0]?.material as T.Material | undefined;
    material?.dispose();
    for (const caster of this.geometry) caster.geometry.dispose();
    this.shadowScene.clear();
  }
  setResolutionScale(scale: number) {
    const next = Math.max(0.75, scale);
    if (this.renderer && next !== this.scale) {
      this.scale = next;
      this.resolutionChanged = true;
    }
  }
  update() {
    const { stats } = this;
    stats.frames++;
    let changed = stats.updates === 0 || this.resolutionChanged;
    for (const state of this.tracked) {
      if (!state.matrix.equals(state.source.matrixWorld) || state.visible !== state.source.visible) {
        changed = true;
        state.matrix.copy(state.source.matrixWorld);
        state.visible = state.source.visible;
      }
    }
    if (!changed) return;
    this.resolutionChanged = false;
    positionLights(this.cells, this.grid);
    const n = 1,
      columns = 1;
    const rows = Math.ceil(n / columns);
    const tile = Math.max(
      1,
      16 * Math.floor((this.scale * Math.min(this.low ? 768 : 1536, this.maxAtlasSize / columns)) / 16)
    );
    if (this.target) {
      const width = Math.max(this.target.width, tile * columns),
        height = Math.max(this.target.height, tile * rows);
      if (width !== this.target.width || height !== this.target.height) this.target.setSize(width, height);
      shadowUniforms.inverseAtlasSize.value.set(1 / width, 1 / height);
    }
    stats.updates++;
    stats.lastUpdatedFrame = stats.frames;
    stats.directions = n;
    stats.tile = this.cpu?.resolution ?? tile;
    for (let j = 0; j < this.proxies.length; j++) {
      const p = this.proxies[j],
        source = this.geometry[j].source;
      p.visible = source.visible;
      p.matrix.copy(source.matrixWorld);
      p.matrixWorldNeedsUpdate = true;
    }
    for (let i = 0; i < n; i++) {
      const camera = this.camera;
      camera.position.copy(daylight.sunDirection.value).multiplyScalar((-9.5 * this.grid.size) / 3);
      camera.up.set(0, 1, 0);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();
      const vp = shadowUniforms.lightVP.value[i].multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse
      );
      if (this.target && this.renderer) {
        const x = (i % columns) * tile,
          y = Math.floor(i / columns) * tile;
        this.target.viewport.set(x, y, tile, tile);
        this.target.scissor.copy(this.target.viewport);
        shadowUniforms.lightTile.value[i].set(
          x / this.target.width,
          y / this.target.height,
          tile / this.target.width,
          tile / this.target.height
        );
        this.renderer.setRenderTarget(this.target);
        this.renderer.render(this.shadowScene, camera);
      } else this.cpu!.draw(i, vp);
    }
    if (this.renderer) this.renderer.setRenderTarget(null);
    stats.passes += n;
  }
}
