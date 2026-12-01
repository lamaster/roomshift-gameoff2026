import type { GameGPU } from './gpu/renderer';
import * as T from 'three';
import { daylight, maxPanes, apertureUniformsGLSL } from './apertures';
import { shaftGLSL, paneScatterCPU } from './shafts';
import { shadowGLSL, shadowUniforms, type SoftwareDepth } from './shadowmaps';

const farAir = 15;
function hasLightShaft() {
  for (let i = 0; i < daylight.wCount.value; i++) if (daylight.wProjection.value[i].z > 0.0001) return true;
  return false;
}
const screenVertex = `varying vec2 screenUV;void main(){screenUV=.5+.5*position.xy;gl_Position=vec4(position.xy,0.,1.);}`;
const depthGLSL = `
uniform vec2 nearFar;uniform sampler2D roomDepth;
float viewDepth(float raw){return nearFar.x*nearFar.y/(nearFar.y-raw*(nearFar.y-nearFar.x));}
`;
const fogFragment = `
precision highp float;
varying vec2 screenUV;
uniform mat4 inverseVP;uniform vec3 eye;uniform float clock,densityScale;
${depthGLSL}
${apertureUniformsGLSL}
uniform vec3 wEye[${maxPanes}];
${shadowGLSL}
${shaftGLSL}
void main(){
  float raw=texture2D(roomDepth,screenUV).r;
  vec4 unproject=inverseVP*vec4(2.*screenUV-1.,2.*raw-1.,1.);
  vec3 world=unproject.xyz/unproject.w;
  vec3 ray=world-eye;
  float distanceToSurface=length(ray);
  vec3 viewDir=ray/max(distanceToSurface,.00001);
  float len=min(distanceToSurface,${farAir}.);
  world=eye+viewDir*len;
  float tau=0.;
  for(int i=0;i<${maxPanes};i++){
    if(i>=wCount)break;
    vec4 projection=wProjection[i];if(projection.z<=0.)continue;
    vec3 delta=world-wPos[i];
    float d=dot(delta,wNormal[i]);
    vec3 projected=vec3(dot(delta,wU[i])+d*projection.x,dot(delta,wV[i])+d*projection.y,d);
    float viewSun=-dot(viewDir,sunDirection);
    tau+=projection.z*paneScatter(wEye[i],projected,wRange[i],len,viewSun,clock,wPattern[i],eye,world);
  }
  float alpha=1.-exp(-min(.64,tau*densityScale));
  float z=clamp(viewDepth(raw)/nearFar.y,0.,1.)*255.;
  float encoded=alpha*255.;
  gl_FragColor=vec4(floor(encoded)/255.,floor(z)/255.,fract(z),fract(encoded));
}`;
const compositeFragment = `
precision highp float;
varying vec2 screenUV;
uniform sampler2D roomColor,fog,adjacentColor,adjacentDepth;uniform vec3 dustColor;
uniform bool hasAdjacent,fogEnabled;
${depthGLSL}
vec4 airTexel(ivec2 xy,ivec2 size){
  return texelFetch(fog,clamp(xy,ivec2(0),size-1),0);
}
vec2 weightedAir(vec4 texel,float z,float k){
  float delta=(nearFar.y*(texel.g+texel.b/255.)-z)/(.13+.042*z);
  float weight=(k+.00001)/(1.+delta*delta);
  return vec2(texel.r+texel.a/255.,1.)*weight;
}
void main(){
  float closest=1.;
  if(hasAdjacent){
    closest=texture2D(roomDepth,screenUV).r;
    if(texture2D(adjacentDepth,screenUV).r<closest){gl_FragColor=texture2D(adjacentColor,screenUV);return;}
  }
  vec4 base=texture2D(roomColor,screenUV);
  if(!fogEnabled){gl_FragColor=base;return;}
  ivec2 size=textureSize(fog,0);
  vec2 samplePos=screenUV*vec2(size)-.5,f=fract(samplePos);
  ivec2 p=ivec2(floor(samplePos));
  vec4 a=airTexel(p,size),b=airTexel(p+ivec2(1,0),size);
  vec4 c=airTexel(p+ivec2(0,1),size),d=airTexel(p+ivec2(1),size);
  if(dot(a.ra+b.ra+c.ra+d.ra,vec2(1.))==0.){gl_FragColor=vec4(base.rgb,1.);return;}
  if(!hasAdjacent)closest=texture2D(roomDepth,screenUV).r;
  float z=viewDepth(closest);
  vec2 sum=weightedAir(a,z,(1.-f.x)*(1.-f.y));
  sum+=weightedAir(b,z,f.x*(1.-f.y));
  sum+=weightedAir(c,z,(1.-f.x)*f.y);
  sum+=weightedAir(d,z,f.x*f.y);
  vec3 color=mix(pow(base.rgb,vec3(2.2)),dustColor,sum.x/max(.0000001,sum.y));
  gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(1./2.2)),1.);
}`;

export const scatterProgram = { vertex: screenVertex, fragment: fogFragment };
export const resolveProgram = { vertex: screenVertex, fragment: compositeFragment };

export type AdjoiningFrame = { color: T.Texture; depth: T.DepthTexture };

export class RoomAir {
  private room: T.WebGLRenderTarget;
  private air: T.WebGLRenderTarget;
  private screen = new T.Camera();
  private quadScene = new T.Scene();
  private quad: T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
  private scatter: T.ShaderMaterial;
  private resolve: T.ShaderMaterial;
  private inverseVP = new T.Matrix4();
  private eye = new T.Vector3();
  private nearFar = new T.Vector2();
  private time = { value: 0 };
  constructor(
    private renderer: GameGPU,
    private low: boolean,
    private enabled: boolean
  ) {
    this.room = new T.WebGLRenderTarget(1, 1, {
      depthBuffer: true,
      minFilter: T.NearestFilter,
      magFilter: T.NearestFilter
    });
    this.room.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType);
    this.air = new T.WebGLRenderTarget(1, 1, {
      depthBuffer: false,
      minFilter: T.NearestFilter,
      magFilter: T.NearestFilter
    });
    const shared = { roomDepth: { value: this.room.depthTexture }, nearFar: { value: this.nearFar } };
    this.scatter = new T.ShaderMaterial({
      name: 'scatter',
      uniforms: {
        ...shared,
        ...daylight,
        ...shadowUniforms,
        inverseVP: { value: this.inverseVP },
        eye: { value: this.eye },
        clock: this.time,
        densityScale: daylight.hazeDensity
      },
      vertexShader: screenVertex,
      fragmentShader: fogFragment,
      depthTest: false,
      depthWrite: false
    });
    this.resolve = new T.ShaderMaterial({
      name: 'resolve',
      uniforms: {
        ...shared,
        roomColor: { value: this.room.texture },
        fog: { value: this.air.texture },
        adjacentColor: { value: null },
        adjacentDepth: { value: null },
        hasAdjacent: { value: false },
        fogEnabled: { value: this.enabled },
        dustColor: daylight.shaftLight
      },
      vertexShader: screenVertex,
      fragmentShader: compositeFragment,
      depthTest: false,
      depthWrite: false
    });
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.quad = new T.Mesh(geometry, this.scatter);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
  }
  get resolution() {
    return [this.air.width, this.air.height];
  }
  dispose() {
    this.room.dispose();
    this.air.dispose();
    this.scatter.dispose();
    this.resolve.dispose();
    this.quad.geometry.dispose();
  }
  render(
    scene: T.Scene,
    camera: T.PerspectiveCamera,
    time: number,
    adjoining?: AdjoiningFrame,
    output?: T.WebGLRenderTarget
  ): AdjoiningFrame | undefined {
    const r = this.renderer,
      scatter = this.enabled && hasLightShaft();
    if (!scatter && !adjoining && !output) {
      r.render(scene, camera);
      return;
    }
    const width = output?.width ?? r.domElement.width,
      height = output?.height ?? r.domElement.height;
    this.resolve.uniforms.fogEnabled.value = scatter;
    this.resolve.uniforms.hasAdjacent.value = !!adjoining;
    this.resolve.uniforms.adjacentColor.value = adjoining?.color ?? this.room.texture;
    this.resolve.uniforms.adjacentDepth.value = adjoining?.depth ?? this.room.depthTexture;
    if (this.room.width !== width || this.room.height !== height) {
      this.room.setSize(width, height);
      const ratio = Math.min(this.low ? 0.58 : 0.78, Math.sqrt((this.low ? 150000 : 540000) / (width * height)));
      this.air.setSize(Math.max(2, Math.round(width * ratio)), Math.max(2, Math.round(height * ratio)));
    }
    this.time.value = time;
    this.eye.copy(camera.position);
    this.nearFar.set(camera.near, camera.far);
    this.inverseVP.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    r.setRenderTarget(this.room);
    r.render(scene, camera);
    if (scatter) {
      this.quad.material = this.scatter;
      r.setRenderTarget(this.air);
      r.render(this.quadScene, this.screen);
    }
    this.quad.material = this.resolve;
    r.setRenderTarget(output ?? null);
    // The full-screen resolve samples the room's depth. Its output needs only color.
    r.render(this.quadScene, this.screen, false);
    if (output) {
      r.setRenderTarget(null);
      return { color: output.texture, depth: this.room.depthTexture };
    }
  }
}

export class SoftwareAir {
  private nx = 0;
  private ny = 0;
  private opacity = new Float32Array(0);
  private distance = new Float32Array(0);
  private pxIndex = new Int32Array(0);
  private pxFrac = new Float32Array(0);
  private tone = new Uint8Array(256 * 256 * 3);
  private eye = new T.Vector3();
  private ray = new T.Vector3();
  private lookup = (t: number) =>
    0.12 +
    0.88 *
      this.shadows.visibility(
        0,
        this.eye.x + t * this.ray.x,
        this.eye.y + t * this.ray.y,
        this.eye.z + t * this.ray.z
      );
  constructor(
    private shadows: SoftwareDepth,
    private low = false
  ) {
    const shaftColor = daylight.shaftLight.value.toArray();
    const input = Array.from({ length: 256 }, (_, i) => Math.pow(i / 255, 2.2));
    for (let a = 0; a < 256; a++)
      for (let c = 0; c < 3; c++)
        for (let b = 0; b < 256; b++) {
          const mix = a / 255;
          this.tone[(a * 3 + c) * 256 + b] = Math.round(
            255 * Math.pow((1 - mix) * input[b] + mix * shaftColor[c], 1 / 2.2)
          );
        }
  }
  get resolution() {
    return [this.nx, this.ny];
  }
  private size(w: number, h: number) {
    const step = Math.max(this.low ? 4 : 3, Math.sqrt((w * h) / (this.low ? 36000 : 72000)));
    const nx = Math.max(2, Math.ceil(w / step)),
      ny = Math.max(2, Math.ceil(h / step));
    if (nx !== this.nx || ny !== this.ny || this.pxIndex.length !== w) {
      this.nx = nx;
      this.ny = ny;
      this.opacity = new Float32Array(nx * ny);
      this.distance = new Float32Array(nx * ny);
      this.pxIndex = new Int32Array(w);
      this.pxFrac = new Float32Array(w);
      for (let x = 0; x < w; x++) {
        const p = Math.max(0, Math.min(nx - 1.00001, ((x + 0.5) * nx) / w - 0.5));
        this.pxIndex[x] = Math.floor(p);
        this.pxFrac[x] = p - this.pxIndex[x];
      }
    }
  }
  draw(w: number, h: number, pixels: Uint32Array, depth: Float32Array, cam: T.PerspectiveCamera, time: number) {
    if (!hasLightShaft()) return;
    this.size(w, h);
    this.eye.copy(cam.position);
    const m = cam.matrixWorld.elements,
      halfH = cam.projectionMatrixInverse.elements[5],
      halfW = cam.projectionMatrixInverse.elements[0];
    const { nx, ny, distance, opacity } = this,
      n = daylight.wCount.value;
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++) {
        const u = (x + 0.5) / nx,
          v = (y + 0.5) / ny,
          j = y * nx + x;
        const inverse = depth[Math.min(h - 1, Math.floor(v * h)) * w + Math.min(w - 1, Math.floor(u * w))];
        const z = inverse > 0 ? 1 / inverse : cam.far;
        distance[j] = z;
        const cx = (u * 2 - 1) * halfW,
          cy = (1 - v * 2) * halfH;
        this.ray.set(m[0] * cx + m[4] * cy - m[8], m[1] * cx + m[5] * cy - m[9], m[2] * cx + m[6] * cy - m[10]);
        const unitLength = this.ray.length(),
          len = Math.min(farAir, z * unitLength);
        this.ray.multiplyScalar(len / unitLength);
        let optical = 0;
        for (let i = 0; i < n; i++) {
          const projection = daylight.wProjection.value[i];
          if (projection.z <= 0) continue;
          const a = daylight.wEye.value[i],
            b = daylight.wRange.value[i],
            d = this.ray.dot(daylight.wNormal.value[i]);
          const du = this.ray.dot(daylight.wU.value[i]) + projection.x * d,
            dv = this.ray.dot(daylight.wV.value[i]) + projection.y * d;
          const viewSun = -this.ray.dot(daylight.sunDirection.value) / len;
          optical +=
            projection.z *
            paneScatterCPU(
              a.x,
              a.y,
              a.z,
              a.x + du,
              a.y + dv,
              a.z + d,
              b.x,
              b.y,
              b.z,
              b.w,
              len,
              viewSun,
              time,
              this.lookup,
              daylight.wPattern.value[i]
            );
        }
        opacity[j] = 255 * (1 - Math.exp(-Math.min(0.64, optical * daylight.hazeDensity.value)));
      }
    for (let y = 0, k = 0; y < h; y++) {
      const yp = Math.max(0, Math.min(ny - 1.00001, ((y + 0.5) * ny) / h - 0.5)),
        row = Math.floor(yp) * nx,
        v = yp - Math.floor(yp);
      for (let x = 0; x < w; x++, k++) {
        const i = row + this.pxIndex[x],
          a = opacity[i],
          b = opacity[i + 1],
          c = opacity[i + nx],
          d = opacity[i + nx + 1];
        if (a + b + c + d < 1) continue;
        const z = depth[k] > 0 ? 1 / depth[k] : cam.far,
          tolerance = 1 / (0.13 + 0.042 * z),
          u = this.pxFrac[x];
        const da = (distance[i] - z) * tolerance,
          db = (distance[i + 1] - z) * tolerance,
          dc = (distance[i + nx] - z) * tolerance,
          dd = (distance[i + nx + 1] - z) * tolerance;
        const wa = ((1 - u) * (1 - v) + 0.00001) / (1 + da * da),
          wb = (u * (1 - v) + 0.00001) / (1 + db * db),
          wc = ((1 - u) * v + 0.00001) / (1 + dc * dc),
          wd = (u * v + 0.00001) / (1 + dd * dd);
        const alpha = Math.round((a * wa + b * wb + c * wc + d * wd) / (wa + wb + wc + wd));
        const base = alpha * 768,
          col = pixels[k],
          table = this.tone;
        pixels[k] =
          0xff000000 |
          table[base + (col & 255)] |
          (table[base + 256 + ((col >>> 8) & 255)] << 8) |
          (table[base + 512 + ((col >>> 16) & 255)] << 16);
      }
    }
  }
}
