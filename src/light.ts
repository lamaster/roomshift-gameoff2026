import type { GameGPU } from './gpu/renderer';
import * as T from 'three';
import { vec, type Cell } from './geometry';
import { grids, type RoomGrid } from './grid';
import { daylight, fires, fixtureOrigins, positionViewer, maxPanes, apertureUniformsGLSL } from './apertures';
import { barsGLSL } from './shafts';
import { RoomShadows, shadowGLSL, shadowUniforms } from './shadowmaps';
import { makeStreet, setStreetSky, streetGLSL, streetUniforms } from './street-view';
import { WindowPortals } from './window-portals';

export const practical = {
  position: { value: new T.Vector3() },
  color: { value: new T.Vector3(1, 0.59, 0.26) },
  power: { value: 0 }
};
const uniforms = {
  practicalPosition: practical.position,
  practicalColor: practical.color,
  practicalPower: practical.power,
  ...daylight,
  ...shadowUniforms,
  ...streetUniforms,
  fires,
  fixtureOrigins,
  cellWidth: { value: grids[3].cellWidth },
  roomHalfExtent: { value: grids[3].halfExtent },
  aoExtent: { value: grids[3].aoExtent },
  atlas: { value: null as T.Texture | null },
  aoVolume: { value: null as T.Data3DTexture | null },
  clock: { value: 0 },
  rift: { value: 0 },
  flash: { value: 0 },
  focus: { value: new T.Vector3() },
  slice: { value: 4 }
};
const vertex = `
attribute vec3 tint;attribute vec4 response;
varying vec2 vUv;varying vec3 world;varying vec3 local;varying vec3 norm;varying vec3 restN;varying vec3 dye;varying vec4 fx;varying vec3 portalRay;
uniform float clock,roomHalfExtent;
void main(){vec3 lp=position;float aboveFloor=position.y+roomHalfExtent;if(response.w>.5 && aboveFloor < 1.3){float h=smoothstep(.29,.98,aboveFloor);lp.x+=h*(.043*sin(clock*5.3+position.x*16.+position.z*9.)+.020*sin(clock*8.4-position.y*13.));lp.y+=h*.042*sin(clock*6.8+position.x*15.);lp.z+=h*.021*sin(clock*5.9-position.x*11.);}vec4 p=modelMatrix*vec4(lp,1.);world=p.xyz;local=position;restN=normal;norm=normalize(transpose(mat3(viewMatrix))*(normalMatrix*normal));vUv=uv;dye=tint;fx=response;portalRay=response.w<-.5?transpose(mat3(modelMatrix))*(p.xyz-cameraPosition):vec3(0.);gl_Position=projectionMatrix*viewMatrix*p;}`;
const fragment = `
precision highp float;
precision highp sampler3D;uniform sampler3D aoVolume;uniform sampler2D atlas;
uniform mat4 celestialFrame;
uniform vec3 practicalPosition,practicalColor;uniform float practicalPower;
uniform float clock,rift,flash,slice,aoExtent;uniform vec3 focus;uniform vec3 fires[3],fixtureOrigins[3];
${apertureUniformsGLSL}
${shadowGLSL}
${barsGLSL}
${streetGLSL}
varying vec2 vUv;varying vec3 world;varying vec3 local;varying vec3 norm;varying vec3 restN;varying vec3 dye;varying vec4 fx;varying vec3 portalRay;
float dither(vec2 p){return fract(dot(p,vec2(.754877666,.569840296)));}
void main(){
 if(fx.w<-.125&&fx.w>-.5&&!gl_FrontFacing)discard;
 if(fx.w< -2.5){gl_FragColor=vec4(texture2D(nightSky,celestialUV(mat3(celestialFrame)*(world-cameraPosition))).rgb,1.);return;}
 if(fx.w< -1.5){gl_FragColor=vec4(skyThroughGlass(world-cameraPosition),1.);return;}
 if(fx.w<-.5){gl_FragColor=vec4(streetThroughGlass(local,portalRay,world-cameraPosition),1.);return;}
 vec3 n=normalize(norm);if(!gl_FrontFacing)n=-n;vec3 viewDir=normalize(cameraPosition-world);
 vec3 tex=texture2D(atlas,vUv).rgb;vec3 albedo=pow(max(tex,vec3(.002)),vec3(2.15))*dye;
 float up=n.y*.5+.5;
 vec3 air=normalize(restN)*(gl_FrontFacing?1.:-1.);
 vec4 roomAO=texture(aoVolume,clamp((local+air*.115+aoExtent)/(2.*aoExtent),.001,.999));
 float ambientOpen=mix(.19,1.,roomAO.r);
 vec3 shade=mix(groundLight,overheadLight,up)*ambientOpen;
 vec3 key=vec3(0.);float glint=0.;
 float angle=max(0.,dot(n,-sunDirection));
 float sunGlint=pow(max(dot(n,normalize(viewDir-sunDirection)),0.),24.);
 float sunShadow=-1.;
 for(int i=0;i<${maxPanes};i++){
   if(i>=wCount)break;
   vec3 delta=world-wPos[i],u=wU[i],v=wV[i],inside=wNormal[i];
   float dep=dot(delta,inside);if(dep<-.04)continue;
   vec4 projection=wProjection[i];
   vec2 uv=vec2(dot(delta,u),dot(delta,v));
   vec2 size=wRange[i].xy;
   if(projection.z>0.){
     vec2 projected=uv+dep*projection.xy;
     float soft=.055+dep*.035;
     vec2 band=smoothstep(vec2(-soft),vec2(soft),projected+size)-smoothstep(vec2(-soft),vec2(soft),projected-size);
     float edge=band.x*band.y*projection.z;
     if(edge>0.){
       float activeShadow=1.;
       if(edge>.001 && angle>.001){
         if(sunShadow<0.)sunShadow=surfaceVisibility(0,world,n,angle);
         activeShadow=sunShadow;
       }
       float bars=sashBars(projected+wRange[i].zw,vec2(.019+dep*.012),wPattern[i]);
       float spot=edge*(.32+.68*bars)*angle*activeShadow/(1.+dep*.055);
       key+=directLight*spot;
       glint+=edge*sunGlint*activeShadow*.8;
     }
   }
   float spread=.90+.79*max(dep,0.);
   vec2 hi=(uv+size)/spread,lo=(uv-size)/spread;
   vec2 solidAngle=.5*(hi*inversesqrt(1.+hi*hi)-lo*inversesqrt(1.+lo*lo));
   vec3 toCenter=-(delta+wRange[i].z*u+wRange[i].w*v);
   vec3 toward=toCenter*inversesqrt(.12+dot(toCenter,toCenter));
   float fill=1.55*projection.w*solidAngle.x*solidAngle.y*max(dot(n,toward)*.75+.25,0.);
   shade+=skyFill*fill*mix(.39,1.,roomAO.r);
 }
 for(int i=0;i<3;i++){
   if(fixtureGain[i]==0.)continue;
   vec3 delta=fires[i]-world;float dd=dot(delta,delta)+.015;vec3 dir=delta*inversesqrt(dd);
   float intensity=i==0?2.25+.13*sin(clock*8.)+.095*sin(clock*12.7):i==1?1.75:2.35;
   vec3 tintLight=i==0?vec3(1.,.41,.18):i==1?vec3(1.,.68,.32):vec3(1.,.72,.45);
   float f=fixtureGain[i]*intensity/(.8+dd*.80);
   vec3 original=fixtureOrigins[i];
   float restVis=i==0?roomAO.g:i==1?roomAO.b:roomAO.a;
   float mobile=max(length(world-local),length(fires[i]-original));
   float visibility=mix(.12+.88*restVis,.89,smoothstep(.06,.75,mobile));
   shade+=tintLight*f*(.12+.88*max(dot(n,dir),0.))*visibility;
   glint+=f*pow(max(dot(n,normalize(viewDir+dir)),0.),30.)*visibility;
 }
 if(practicalPower>.001){
   vec3 d=practicalPosition-world;float sq=dot(d,d);vec3 dir=d*inversesqrt(sq+.0003);
   float intensity=practicalPower*(1.-smoothstep(1.,3.6,sq))/(.22+sq*2.1);
   shade+=practicalColor*intensity*(.06+.94*max(0.,dot(dir,n)));
   glint+=.35*intensity*pow(max(dot(n,normalize(viewDir+dir)),0.),24.);
 }
 vec3 wall=clamp((roomHalfExtent-abs(local))/.62,0.,1.);
 float corner=.79+.21*clamp(wall.x+wall.y+wall.z-1.,0.,1.);
 float floorOcc=.76+.24*smoothstep(0.,.46,local.y+roomHalfExtent);floorOcc=mix(floorOcc,1.,smoothstep(.6,.95,n.y));
 vec3 linearLight=albedo*(shade*corner*floorOcc+key);
 linearLight+=vec3(.94,.73,.45)*fx.y*(glint+.014*pow(1.-max(dot(n,viewDir),0.),3.));
 float em=fx.x*(1.+fx.w*(.12*sin(clock*7.2+world.x*3.)+.07*sin(clock*11.)));
 linearLight=mix(linearLight,albedo*(.91+em*.27),clamp(em,0.,1.))+albedo*max(0.,em-1.)*.22;
 vec3 nearestPlane=clamp(round((local+roomHalfExtent)/cellWidth),vec3(1.),vec3(2.*roomHalfExtent/cellWidth-1.));
 vec3 spl=abs(local+roomHalfExtent-nearestPlane*cellWidth);
 float seam=min(spl.x,min(spl.y,spl.z));float shell=smoothstep(roomHalfExtent-.82,roomHalfExtent-.05,max(abs(local.x),max(abs(local.y),abs(local.z))));
 float layerDistance=abs(dot(world,focus)-slice*cellWidth*(1.+rift*.03833));
 float nearSlice=1.-smoothstep(.49*cellWidth,.57*cellWidth,layerDistance);
 float glow=(1.-smoothstep(.001,.018+flash*.017,seam))*shell*rift;
 linearLight+=vec3(.97,.49,.14)*glow*(.24+flash*1.3+nearSlice*.60);
 linearLight+=vec3(.032,.018,.006)*nearSlice*rift*(1.-smoothstep(.03,.115,seam))*shell;
 vec3 col=pow(max(vec3(0.),linearLight/(vec3(1.)+linearLight*.20)),vec3(1./2.20));
 col+=vec3((dither(floor(gl_FragCoord.xy))-.5)*.008);
 gl_FragColor=vec4(col,1.);
}`;
export const roomProgram = { vertex, fragment };
export const shader = new T.ShaderMaterial({
  name: 'room',
  uniforms,
  vertexShader: vertex,
  fragmentShader: fragment,
  side: T.DoubleSide
});
export function lighting(
  renderer: GameGPU | null,
  room: T.Group,
  cells: Cell[],
  low: boolean,
  grid: RoomGrid = grids[3]
) {
  function setRoomBounds(bounds: RoomGrid) {
    uniforms.roomHalfExtent.value = bounds.halfExtent;
    uniforms.aoExtent.value = bounds.aoExtent;
  }
  setRoomBounds(grid);
  const layers = makeStreet();
  const portals = new WindowPortals(renderer, cells, low, grid);
  let shadows = new RoomShadows(renderer, room, cells, low, grid);
  function changeRoom(next: T.Group, newCells: Cell[], nextGrid: RoomGrid) {
    setRoomBounds(nextGrid);
    setStreetSky();
    shadows.dispose();
    shadows = new RoomShadows(renderer, next, newCells, low, nextGrid);
    portals.changeRoom(newCells, nextGrid);
  }
  function update(time: number, eye: T.Vector3) {
    uniforms.clock.value = time;
    shadows.update();
    positionViewer(eye);
  }
  return {
    update,
    changeRoom,
    dispose() {
      shadows.dispose();
      portals.dispose();
    },
    uniforms,
    layers,
    get shadows() {
      return shadows;
    },
    portals
  };
}
export function fissure(open: number, flash: number, axis: T.Vector3 | null, layer: number) {
  uniforms.rift.value = open;
  uniforms.flash.value = flash;
  uniforms.focus.value.copy(axis || vec());
  uniforms.slice.value = axis ? layer : 4;
}
