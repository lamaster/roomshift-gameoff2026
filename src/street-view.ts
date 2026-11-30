import * as T from 'three';
import { paintStreet, type StreetLayer } from '../art/street';
import { activeTime, glassX, windowApertures } from './apertures';
import { observatorySky } from './observatory-sky';
import { solarSkyTexture, type SoftwareSky } from './sky-view';
import { portalUniforms, type SoftwareCourtyard } from './window-portals';

export const streetUniforms = {
  ...portalUniforms,
  roofSky: { value: null as T.Texture | null },
  nightSky: { value: null as T.Texture | null },
  streetMaps: { value: [] as T.Texture[] },
  streetCenter: { value: new T.Vector4() },
  streetBounds: { value: [] as T.Vector4[] }
};
export function prepareNightSky() {
  streetUniforms.nightSky.value ??= observatorySky();
}
let layers: StreetLayer[], maps: T.Texture[];
export function usesDaySky() {
  return windowApertures().some((w) => !w.opening.bare);
}
export function setStreetSky() {
  streetUniforms.roofSky.value = usesDaySky() ? solarSkyTexture() : null;
}
export function makeStreet() {
  layers ??= paintStreet();
  setStreetSky();
  maps ??= layers.map((layer) => {
    const map = new T.CanvasTexture(layer.canvas);
    map.name = 'Vesper exterior, ' + layer.depth + ' m';
    map.wrapS = T.RepeatWrapping;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.magFilter = T.LinearFilter;
    map.premultiplyAlpha = true;
    return map;
  });
  streetUniforms.streetMaps.value = maps;
  streetUniforms.streetBounds.value = layers.map(
    (l) => new T.Vector4(l.depth, 1 / l.width, l.bottom, 1 / (l.top - l.bottom))
  );
  streetUniforms.streetCenter.value.set(layers[0].centerZ, layers[1].centerZ, 0, 0);
  return layers;
}
export const streetGLSL = `
uniform sampler2D streetMaps[2],courtyardView,roofSky,nightSky;
uniform vec4 facade;
uniform vec3 landscapeTint;
vec2 celestialUV(vec3 ray){
  vec3 d=normalize(ray);return vec2(atan(d.z,d.x)*.159154943+.5,asin(clamp(d.y,-1.,1.))*.318309886+.5);
}
vec3 skyThroughGlass(vec3 ray){return texture2D(roofSky,celestialUV(ray)).rgb;}
uniform vec4 streetBounds[2],streetCenter;
uniform vec2 windowRaster;
uniform float cellWidth,roomHalfExtent;
vec2 paneSpace(vec3 p){return p.zy+vec2(0.,roomHalfExtent-1.5*cellWidth);}
vec2 courtyardUV(vec3 p){
  vec2 base=facade.xy,extent=facade.zw;
  vec2 shift=vec2(0.,roomHalfExtent-1.5*cellWidth);
  vec2 cellLo=floor((p.zy+roomHalfExtent)/cellWidth)*cellWidth-roomHalfExtent+shift;
  vec2 lo=max(base,cellLo),hi=min(base+extent,cellLo+cellWidth);
  vec2 texel=(paneSpace(p)-base)/extent*windowRaster;
  texel=clamp(texel,round((lo-base)/extent*windowRaster)+.5,round((hi-base)/extent*windowRaster)-.5);
  return texel/windowRaster;
}
vec2 streetUV(vec2 pane,vec2 slope,vec4 b,float center){
  vec2 point=pane+slope*b.x;
  return vec2(.5+(point.x-center)*b.y,(point.y-b.z)*b.w);
}
vec3 streetThroughGlass(vec3 pane,vec3 localRay,vec3 worldRay){
  if(localRay.x<=.035)return vec3(.27,.31,.36)*landscapeTint;
  vec4 model=texture2D(courtyardView,courtyardUV(pane));
  vec3 result=model.rgb;
  if(model.a<.999){
    vec2 slope=localRay.zy/max(localRay.x,.065);
    vec2 uv=streetUV(paneSpace(pane),slope,streetBounds[0],streetCenter.x);
    vec4 hills=texture2D(streetMaps[0],uv)*step(uv.y,1.);
    vec3 sky=hills.rgb*landscapeTint+skyThroughGlass(worldRay)*(1.-hills.a);
    uv=streetUV(paneSpace(pane),slope,streetBounds[1],streetCenter.y);
    vec4 skyline=texture2D(streetMaps[1],uv)*step(0.,uv.y)*step(uv.y,1.);
    result+=(skyline.rgb*landscapeTint+sky*(1.-skyline.a))*(1.-model.a);
  }
  float grazing=pow(1.-clamp(normalize(localRay).x,0.,1.),3.);
  return mix(result,vec3(.59,.66,.71)*landscapeTint,.075*grazing);
}`;

const stripPixels = new WeakMap<HTMLCanvasElement, Uint32Array>();
export class PaintedStreet {
  private layers: {
    art: StreetLayer;
    data: Uint32Array;
    width: number;
    height: number;
    sx: number;
    sy: number;
    tx: number;
    ty: number;
  }[];
  private back = false;
  private tint = activeTime().outside;
  private packedBack =
    (0xff000000 |
      (Math.round(92 * this.tint.z) << 16) |
      (Math.round(79 * this.tint.y) << 8) |
      Math.round(69 * this.tint.x)) >>>
    0;
  private graded(color: number) {
    const red = Math.min(255, (color & 255) * this.tint.x + 0.5),
      green = Math.min(255, ((color >>> 8) & 255) * this.tint.y + 0.5),
      blue = Math.min(255, ((color >>> 16) & 255) * this.tint.z + 0.5);
    return ((color & 0xff000000) | (blue << 16) | (green << 8) | red) >>> 0;
  }
  constructor(
    layers: StreetLayer[],
    private courtyard: SoftwareCourtyard,
    private sky: SoftwareSky
  ) {
    this.layers = layers.map((art) => {
      const { width, height } = art.canvas;
      let data = stripPixels.get(art.canvas);
      if (!data) {
        data = new Uint32Array(art.canvas.getContext('2d')!.getImageData(0, 0, width, height).data.buffer);
        stripPixels.set(art.canvas, data);
      }
      return { art, data, width, height, sx: 0, sy: 0, tx: 0, ty: 0 };
    });
  }
  setEye(x: number, y: number, z: number) {
    const dx = glassX - x;
    this.back = dx <= 0.035;
    for (const l of this.layers) {
      const a = l.art,
        ratio = a.depth / Math.max(0.065, dx);
      l.sx = (l.width * (1 + ratio)) / a.width;
      l.tx = l.width * (0.5 - (a.centerZ + z * ratio) / a.width);
      l.sy = (-l.height * (1 + ratio)) / (a.top - a.bottom);
      l.ty = (l.height * (a.top + y * ratio)) / (a.top - a.bottom);
    }
    return this;
  }
  sample(z: number, y: number, pixelX: number, pixelY: number) {
    if (this.back) return this.packedBack;
    const model = this.courtyard.sample(z, y);
    if (model >>> 24) return model;
    let mixed = 0,
      remaining = 1,
      red = 0,
      green = 0,
      blue = 0;
    for (let i = this.layers.length - 1; i >= 0; i--) {
      const l = this.layers[i],
        py = Math.floor(y * l.sy + l.ty);
      if (py < 0 || (i > 0 && py >= l.height)) continue;
      let px = Math.floor(z * l.sx + l.tx) % l.width;
      if (px < 0) px += l.width;
      const color = l.data[Math.max(0, Math.min(l.height - 1, py)) * l.width + px],
        alpha = color >>> 24;
      if (!alpha) continue;
      const ink = this.graded(color);
      if (alpha === 255 && !mixed) return ink;
      const mix = (remaining * alpha) / 255;
      red += (ink & 255) * mix;
      green += ((ink >>> 8) & 255) * mix;
      blue += ((ink >>> 16) & 255) * mix;
      mixed++;
      remaining -= mix;
      if (remaining < 0.002) break;
    }
    if (remaining > 0.002) {
      const sky = this.sky.sample(pixelX, pixelY);
      if (!mixed) return sky;
      red += (sky & 255) * remaining;
      green += ((sky >>> 8) & 255) * remaining;
      blue += ((sky >>> 16) & 255) * remaining;
    }
    return (0xff000000 | ((blue + 0.5) << 16) | ((green + 0.5) << 8) | (red + 0.5)) >>> 0;
  }
}
