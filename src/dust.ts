import {sashBars,barsGLSL} from './shafts'
import {grids,type RoomGrid} from './grid'
import * as T from 'three'
import {apertureUniformsGLSL, activeTime, daylight, fires, maxPanes, windowApertures} from './apertures'
import {random} from './materials'
import {shadowGLSL, shadowUniforms, type SoftwareDepth} from './shadowmaps'

export interface DustLight {
  sun: number
  hearth: number
  lamplight: number
}
type DustShadow = Pick<SoftwareDepth, 'visibility'>

function smooth(lo: number, hi: number, value: number) {
  const t = Math.max(0, Math.min(1, (value-lo)/(hi-lo)))
  return t*t*(3-2*t)
}

function interval(lightCoord: number, halfWidth: number, soft: number) {
  return smooth(-soft,soft,lightCoord+halfWidth)-smooth(-soft,soft,lightCoord-halfWidth)
}

export function sampleDustLight(x: number, y: number, z: number, shadow: DustShadow, result: DustLight): DustLight {
  let sun=0, hearth=0, lamplight=0
  for (let i=0;i<daylight.wCount.value;i++) {
    const p=daylight.wPos.value[i], normal=daylight.wNormal.value[i], u=daylight.wU.value[i], v=daylight.wV.value[i]
    const rx=x-p.x, ry=y-p.y, rz=z-p.z, depth=rx*normal.x+ry*normal.y+rz*normal.z
    if (depth<.012 || depth>8.2) continue
    const projection=daylight.wProjection.value[i];if(projection.z<=0)continue
    const coordU=rx*u.x+ry*u.y+rz*u.z+projection.x*depth,coordV=rx*v.x+ry*v.y+rz*v.z+projection.y*depth
    const bounds=daylight.wRange.value[i], soft=.023+.020*depth
    if (Math.abs(coordU)>bounds.x+soft || Math.abs(coordV)>bounds.y+soft) continue
    const aperture=interval(coordU,bounds.x,soft)*interval(coordV,bounds.y,soft)
    const sashX=coordU+bounds.z, sashY=coordV+bounds.w
    const transmission=sashBars(sashX,sashY,soft,soft,daylight.wPattern.value[i])
    const clear=shadow.visibility(0,x,y,z,.0012)
    sun+=projection.z*aperture*transmission*(.018+.982*clear)/(1+.077*depth+.008*depth*depth)
  }
  for (let i=0;i<3;i++) {
    const lamp=fires.value[i], dx=x-lamp.x, dy=y-lamp.y, dz=z-lamp.z, d2=dx*dx+dy*dy+dz*dz
    const radius2=i===0?8.4:i===1?6.2:7.6
    if (d2>=radius2) continue
    const edge=1-d2/radius2
    const local=daylight.fixtureGain.value.getComponent(i)*edge*edge*(i===0?1.10:i===1?.99:.78)/(1+1.70*d2)
    if (i===0) hearth+=local
    else lamplight+=local
  }
  result.sun=Math.min(1.65,sun);result.hearth=hearth;result.lamplight=lamplight
  return result
}

const opticsGLSL=`
${apertureUniformsGLSL}
${shadowGLSL}
${barsGLSL}
uniform vec3 fires[3];
float dustBand(float coord,float halfWidth,float blur){
  return smoothstep(-blur,blur,coord+halfWidth)-smoothstep(-blur,blur,coord-halfWidth);
}
vec3 dustLightAt(vec3 p){
  vec3 light=vec3(0.);
  for(int i=0;i<${maxPanes};i++){
    if(i>=wCount)break;
    vec3 relative=p-wPos[i],normal=wNormal[i];
    float depth=dot(relative,normal);
    if(depth<.012||depth>8.2)continue;
    vec4 projection=wProjection[i];if(projection.z<=0.)continue;
    vec2 uv=vec2(dot(relative,wU[i]),dot(relative,wV[i]))+depth*projection.xy,size=wRange[i].xy;
    float blur=.023+.020*depth;
    if(any(greaterThan(abs(uv),size+vec2(blur))))continue;
    float opening=dustBand(uv.x,size.x,blur)*dustBand(uv.y,size.y,blur);
    vec2 sash=uv+wRange[i].zw;
    float clear=lightComparison(0,p,.0012);
    light.x+=projection.z*opening*sashBars(sash,vec2(blur),wPattern[i])*(.018+.982*clear)/(1.+.077*depth+.008*depth*depth);
  }
  light.x=min(1.65,light.x);
  for(int i=0;i<3;i++){
    vec3 delta=p-fires[i];float d2=dot(delta,delta);
    float radius2=i==0?8.4:i==1?6.2:7.6;
    if(d2>=radius2)continue;
    float edge=1.-d2/radius2;
    float localLight=fixtureGain[i]*edge*edge*(i==0?1.10:i==1?.99:.78)/(1.+1.70*d2);
    if(i==0)light.y+=localLight;else light.z+=localLight;
  }
  return light;
}
`

const vertexShader=`
attribute float size,opacity;
attribute vec4 dustMark;
uniform float clock,pixelHeight;
varying vec4 particle;
varying vec3 scatterColor;
varying vec4 shape;
${opticsGLSL}
void main(){
  vec4 world=modelMatrix*vec4(position,1.);
  vec4 view=viewMatrix*world;float distanceToEye=-view.z;
  if(opacity<.001||distanceToEye<.055){
    gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
  }
  gl_Position=projectionMatrix*view;
  float kind=dustMark.x,seed=dustMark.y,spin=dustMark.z,variation=dustMark.w;
  float pulse=sin(clock*(.70+abs(spin)*.48)+seed*2.07);
  float angle=seed+clock*spin+.42*pulse;
  float cap=kind>1.5&&kind<2.5?59.:kind>.5?21.:14.;
  float px=size*pixelHeight*.5*projectionMatrix[1][1]/distanceToEye;
  float stamp=clamp(px,1.45,cap);
  gl_PointSize=stamp;
  vec3 light=dustLightAt(world.xyz);
  vec3 linearLight=overheadLight*.225+light.x*shaftLight*1.92+
    light.y*vec3(1.89,.74,.24)+light.z*vec3(1.57,.96,.43);
  vec3 col=pow(linearLight/(1.+.24*linearLight),vec3(.454545));
  if(kind>1.5)col*=kind<2.5?vec3(.92,.87,.80):vec3(.90,.76,.62);
  scatterColor=min(col,vec3(1.));
  float available=light.x+.73*light.y+.78*light.z;
  float low=kind>1.5?.16:.065;
  float visible=low+(1.-low)*(1.-1./(1.+4.25*available));
  float glint=kind>.5&&kind<1.5?.76+.24*(.5+.5*pulse):.93+.07*pulse;
  float proximity=smoothstep(.09,.33,distanceToEye);
  float coverage=min(1.,(px*px)/(stamp*stamp));
  particle=vec4(kind,opacity*visible*glint*proximity*coverage,cos(angle),sin(angle));
  shape=vec4(variation,pulse,1./stamp,seed);
}
`

const fragmentShader=`
varying vec4 particle;
varying vec3 scatterColor;
varying vec4 shape;
void main(){
  if(particle.y<=.001)discard;
  vec2 d=gl_PointCoord*2.-1.;
  vec2 q=vec2(d.x*particle.z+d.y*particle.w,-d.x*particle.w+d.y*particle.z);
  float kind=particle.x,variation=shape.x,pulse=shape.y,fw=shape.z;
  float mask=0.;
  if(kind<.5){
    q.x+=.09*(q.y*q.y-.22)*(variation*2.-1.);
    q.y*=1.10+.40*variation;
    float r=dot(q,q);
    mask=(1.-smoothstep(.03,1.,r))*(1.-.37*smoothstep(.07,.70,r));
  }else if(kind<1.5){
    float h=.105+.095*variation+.035*pulse;
    float bent=q.y-(.18+.15*variation)*(q.x*q.x-.28)*pulse;
    float tip=max(0.,1.-q.x*q.x);
    float radius=h*(.26+.74*tip),aa=.65*fw;
    mask=(1.-smoothstep(max(0.,radius-aa),radius+aa,abs(bent)))*
      (1.-smoothstep(.65,1.,abs(q.x)))*min(1.,h/(.035+aa));
  }else if(kind<2.5){
    vec2 a=q-vec2(-.16,.04),b=q-vec2(.24,-.15);
    float base=1.-smoothstep(.02,1.,q.x*q.x+1.18*q.y*q.y);
    float lobeA=1.-smoothstep(.01,.56,dot(a,a));
    float lobeB=1.-smoothstep(.01,.34,dot(b,b));
    mask=base*(.19+.43*lobeA+.31*lobeB);
  }else{
    float corner=max(abs(q.x+.18*q.y)*1.18,abs(q.y)*(1.42+.32*variation));
    mask=1.-smoothstep(.47, .85+min(.14,fw*.28),corner);
  }
  float alpha=mask*particle.y;
  if(alpha<.002)discard;
  gl_FragColor=vec4(scatterColor,alpha);
}
`
export const dustProgram={vertex:vertexShader,fragment:fragmentShader};


function spriteMask(kind:number,x:number,y:number,variation:number,pulse:number,fw:number){
  if(kind===0){
    x+=.09*(y*y-.22)*(variation*2-1);y*=1.10+.40*variation
    const r=x*x+y*y
    return (1-smooth(.03,1,r))*(1-.37*smooth(.07,.70,r))
  }
  if(kind===1){
    const h=.105+.095*variation+.035*pulse
    const b=y-(.18+.15*variation)*(x*x-.28)*pulse
    const r=h*(.26+.74*Math.max(0,1-x*x)),aa=.65*fw
    return (1-smooth(Math.max(0,r-aa),r+aa,Math.abs(b)))*
      (1-smooth(.65,1,Math.abs(x)))*Math.min(1,h/(.035+aa))
  }
  if(kind===2){
    const ax=x+.16,ay=y-.04,bx=x-.24,by=y+.15
    const base=1-smooth(.02,1,x*x+1.18*y*y)
    return base*(.19+.43*(1-smooth(.01,.56,ax*ax+ay*ay))+.31*(1-smooth(.01,.34,bx*bx+by*by)))
  }
  return 1-smooth(.47,.85+Math.min(.14,fw*.28),Math.max(Math.abs(x+.18*y)*1.18,Math.abs(y)*(1.42+.32*variation)))
}

function displayValue(luminance:number,tint:number){
  return 255*Math.min(1,Math.pow(luminance/(1+.24*luminance),1/2.2)*tint)
}

export function dust(scene:T.Scene,low:boolean,grid:RoomGrid=grids[3]) {
  const rng=random(11426)
  const ambient=low?235:535, burstCapacity=low?176:340, count=ambient+burstCapacity
  const pos=new Float32Array(count*3),velocity=new Float32Array(count*3),marks=new Float32Array(count*4)
  const sizes=new Float32Array(count),baseSizes=new Float32Array(count),alpha=new Float32Array(count),baseAlpha=new Float32Array(count)
  const remaining=new Float32Array(count),lifetime=new Float32Array(count)
  const wakes=new Float32Array((low?6:10)*8),wakeCount=wakes.length/8
  const facadeAxis=new T.Vector3(0,0,1),start=new T.Vector3();
  let next=ambient, nextWake=0, markChanged=false
  const stats={ambient,burstCapacity,capacity:count,activeBurst:0,peakBurst:0,totalEmitted:0}
  let bound=grid.halfExtent-.12,span=2*bound,floor=-grid.halfExtent+.04
  function changeRoom(nextGrid:RoomGrid){
    grid=nextGrid;bound=grid.halfExtent-.12;span=2*bound;floor=-grid.halfExtent+.04;
    const spread=2*grid.halfExtent-.29
    const ray=activeTime().ray,panes=windowApertures().map(pane=>pane.opening)
    for(let i=0;i<ambient;i++){
      const k=i*3,j=i*4
      pos[k]=(rng()-.5)*spread;pos[k+1]=(rng()-.5)*spread;pos[k+2]=(rng()-.5)*spread
      if(i%4===0&&panes.length){
        const depth=.32+rng()*Math.min(grid.halfExtent,4.8),pane=panes[Math.floor(rng()*panes.length)]
        start.copy(pane.center).addScaledVector(pane.horizontal??facadeAxis,(rng()-.5)*1.77*pane.halfW)
          .addScaledVector(pane.vertical,(rng()-.5)*1.54*pane.halfH).addScaledVector(ray,depth).clampScalar(-bound,bound)
        start.toArray(pos,k)
      }
      const fiber=rng()<.085,large=!fiber&&rng()<.16
      marks[j]=fiber?1:0;marks[j+1]=rng()*Math.PI*2;marks[j+2]=(rng()-.5)*(fiber?1.85:.90);marks[j+3]=rng()
      baseSizes[i]=sizes[i]=fiber?.052+rng()*.054:large?.032+rng()*.029:.015+rng()*.021
      baseAlpha[i]=alpha[i]=fiber?.52+rng()*.36:large?.36+rng()*.34:.48+rng()*.38
    }
    markChanged=true
  }
  changeRoom(grid)
  const geo=new T.BufferGeometry()
  const setAttribute=(name:string,data:Float32Array,stride:number)=>{
    const attribute=new T.BufferAttribute(data,stride).setUsage(T.DynamicDrawUsage)
    geo.setAttribute(name,attribute);return attribute
  }
  const positionsAttr=setAttribute('position',pos,3),sizesAttr=setAttribute('size',sizes,1)
  const alphaAttr=setAttribute('opacity',alpha,1),marksAttr=setAttribute('dustMark',marks,4)
  const uniforms={...daylight,...shadowUniforms,fires,clock:{value:0},pixelHeight:{value:720}}
  const material=new T.ShaderMaterial({name:'dust',uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,depthTest:true})
  const points=new T.Points(geo,material)
  points.frustumCulled=false;points.renderOrder=3;scene.add(points)
  const sampled: DustLight={sun:0,hearth:0,lamplight:0}

  function emit(at:T.Vector3,sourceVelocity:T.Vector3,amount:number){
    if(!(amount>0))return
    const supplied=Math.sqrt(sourceVelocity.x*sourceVelocity.x+sourceVelocity.y*sourceVelocity.y+sourceVelocity.z*sourceVelocity.z)
    const pace=Math.min(5.2,supplied),limit=pace/Math.max(.0001,supplied)
    const vx=sourceVelocity.x*limit,vy=sourceVelocity.y*limit,vz=sourceVelocity.z*limit
    const inv=1/Math.max(.15,Math.sqrt(at.x*at.x+at.y*at.y+at.z*at.z)),nx=-at.x*inv,ny=-at.y*inv,nz=-at.z*inv
    const num=Math.min(burstCapacity,Math.max(1,Math.round(amount*1.55)))
    const wk=(nextWake++%wakeCount)*8
    wakes[wk]=at.x;wakes[wk+1]=at.y;wakes[wk+2]=at.z
    wakes[wk+3]=vx*.25+nx*.14;wakes[wk+4]=vy*.25+ny*.14;wakes[wk+5]=vz*.25+nz*.14
    wakes[wk+6]=.38+.065*pace;wakes[wk+7]=rng()<.5?1:-1
    const cloudX=at.x+nx*.058,cloudY=at.y+ny*.058,cloudZ=at.z+nz*.058
    for(let j=0;j<num;j++){
      const i=next,k=i*3,m=i*4
      next++;if(next===count)next=ambient
      if(remaining[i]<=0)stats.activeBurst++
      const roll=rng(),kind=j===0&&num>=2?2:roll<.15?2:roll<.29?3:roll<.49?1:0
      const spread=kind===2?.076:.095
      pos[k]=cloudX+(rng()-.5)*spread;pos[k+1]=cloudY+(rng()-.5)*spread;pos[k+2]=cloudZ+(rng()-.5)*spread
      const carry=(kind===2?.16:.24)+rng()*.20, inward=.07+rng()*(kind===3?.34:.19), scatter=kind===3?.51:.28
      velocity[k]=vx*carry+nx*inward+(rng()-.5)*scatter
      velocity[k+1]=vy*carry+ny*inward+(rng()-.5)*scatter+(kind===2?.11:.035)
      velocity[k+2]=vz*carry+nz*inward+(rng()-.5)*scatter
      marks[m]=kind;marks[m+1]=rng()*Math.PI*2;marks[m+2]=(rng()-.5)*(kind===3?6.0:2.7);marks[m+3]=rng()
      remaining[i]=lifetime[i]=kind===2?.72+rng()*1.20:kind===3?.45+rng()*.70:1.00+rng()*1.70
      baseSizes[i]=kind===2?.125+rng()*.19:kind===3?.027+rng()*.046:kind===1?.045+rng()*.067:.023+rng()*.043
      baseAlpha[i]=kind===2?.26+rng()*.21:kind===3?.65+rng()*.25:.51+rng()*.34
      sizes[i]=baseSizes[i]*(kind===2?.22:.58);alpha[i]=0
    }
    stats.peakBurst=Math.max(stats.peakBurst,stats.activeBurst);stats.totalEmitted+=num;markChanged=true
  }

  function tick(dt:number,time:number,height:number){
    const step=Math.min(.16,Math.max(0,dt))
    uniforms.clock.value=time;uniforms.pixelHeight.value=height
    for(let j=0;j<wakes.length;j+=8){
      if(wakes[j+6]<=0)continue
      wakes[j+6]=Math.max(0,wakes[j+6]-step);wakes[j]+=wakes[j+3]*step*.30
      wakes[j+1]+=wakes[j+4]*step*.30;wakes[j+2]+=wakes[j+5]*step*.30
    }
    for(let i=0;i<ambient;i++){
      const k=i*3,m=i*4,x=pos[k],y=pos[k+1],z=pos[k+2],seed=marks[m+1]
      let vx=.014+.032*Math.sin(z*.89+time*.30+seed),vy=-.008+.024*Math.cos(x*.87+time*.44+seed*1.28)
      let vz=.030*Math.sin(y*.83-time*.23+seed)
      for(let j=0;j<wakes.length;j+=8){
        const life=wakes[j+6];if(life<=0)continue
        const dx=x-wakes[j],dy=y-wakes[j+1],dz=z-wakes[j+2],r2=dx*dx+dy*dy+dz*dz
        if(r2>.74)continue
        const w=(1-r2/.74)*life,spin=wakes[j+7]
        vx+=w*(wakes[j+3]*.62+dz*.86*spin);vy+=w*(wakes[j+4]*.62+.07+dx*.24*spin)
        vz+=w*(wakes[j+5]*.62-dx*.86*spin)
      }
      const xx=x+vx*step,yy=y+vy*step,zz=z+vz*step
      pos[k]=xx>bound?xx-span:xx< -bound?xx+span:xx
      pos[k+1]=yy>bound?yy-span:yy< -bound?yy+span:yy
      pos[k+2]=zz>bound?zz-span:zz< -bound?zz+span:zz
    }
    for(let i=ambient;i<count;i++){
      if(remaining[i]<=0)continue
      const k=i*3,m=i*4,kind=marks[m],seed=marks[m+1]
      remaining[i]=Math.max(0,remaining[i]-step)
      if(remaining[i]===0){alpha[i]=0;stats.activeBurst--;continue}
      const age=1-remaining[i]/lifetime[i],drag=Math.exp(-(kind===3?1.2:kind===2?1.85:1.35)*step)
      const swirl=(kind===3?.075:.27)*(1-age),fall=kind===3?1.78:kind===1?.28:.16
      velocity[k]=velocity[k]*drag+swirl*Math.sin(time*3.7+seed+age*2.7)*step
      velocity[k+2]=velocity[k+2]*drag+swirl*Math.cos(time*3.2+seed+age*3.9)*step
      velocity[k+1]=velocity[k+1]*drag+((kind===2?.18*(1-age):.025)-fall)*step
      pos[k]+=velocity[k]*step;const oldY=pos[k+1];pos[k+1]+=velocity[k+1]*step;pos[k+2]+=velocity[k+2]*step
      if(oldY>=floor&&pos[k+1]<floor){pos[k+1]=floor;velocity[k+1]=kind===3?-velocity[k+1]*.14:0;velocity[k]*=.58;velocity[k+2]*=.58}
      sizes[i]=baseSizes[i]*(kind===2?.22+1.29*age:.65+.36*smooth(0,.19,age))
      alpha[i]=baseAlpha[i]*smooth(0,kind===2?.16:.095,age)*(1-smooth(kind===2?.33:.51,1,age))
    }
    positionsAttr.needsUpdate=true;sizesAttr.needsUpdate=true;alphaAttr.needsUpdate=true
    if(markChanged){marksAttr.needsUpdate=true;markChanged=false}
  }

  function drawSoftware(w:number,h:number,pixels:Uint32Array,depth:Float32Array,camera:T.PerspectiveCamera,time:number,shadow:SoftwareDepth){
    const view=camera.matrixWorldInverse.elements,focal=h*.5*camera.projectionMatrix.elements[5]
    for(let i=0;i<count;i++){
      if(alpha[i]<.001)continue
      const k=i*3,m=i*4,x=pos[k],y=pos[k+1],z=pos[k+2]
      const viewZ=-(view[2]*x+view[6]*y+view[10]*z+view[14])
      if(viewZ<camera.near||viewZ>camera.far)continue
      const iz=1/viewZ,sx=w*.5+focal*(view[0]*x+view[4]*y+view[8]*z+view[12])*iz
      const sy=h*.5-focal*(view[1]*x+view[5]*y+view[9]*z+view[13])*iz
      const kind=marks[m],naturalSize=sizes[i]*focal*iz,stamp=Math.max(1.45,Math.min(kind===2?59:kind===0?14:21,naturalSize)),r=stamp*.5
      if(sx+r<0||sx-r>=w||sy+r<0||sy-r>=h)continue
      const seed=marks[m+1],spin=marks[m+2],variation=marks[m+3]
      const pulse=Math.sin(time*(.70+Math.abs(spin)*.48)+seed*2.07),angle=seed+time*spin+.42*pulse
      const co=Math.cos(angle),sn=Math.sin(angle),rr=1/r,fw=1/stamp
      sampleDustLight(x,y,z,shadow,sampled)
      const {sun,hearth,lamplight}=sampled,available=sun+.73*hearth+.78*lamplight,lowLight=kind>1?.16:.065
      const lit=lowLight+(1-lowLight)*(1-1/(1+4.25*available))
      const glint=kind===1?.76+.24*(.5+.5*pulse):.93+.07*pulse
      const op=alpha[i]*lit*glint*smooth(.09,.33,viewZ)*Math.min(1,naturalSize*naturalSize/(stamp*stamp))
      if(op<.002)continue
      const ground=daylight.overheadLight.value,shaft=daylight.shaftLight.value
      const cr=displayValue(ground.x*.225+shaft.x*1.92*sun+1.89*hearth+1.57*lamplight,kind===2?.92:kind===3?.90:1)
      const cg=displayValue(ground.y*.225+shaft.y*1.92*sun+.74*hearth+.96*lamplight,kind===2?.87:kind===3?.76:1)
      const cb=displayValue(ground.z*.225+shaft.z*1.92*sun+.24*hearth+.43*lamplight,kind===2?.80:kind===3?.62:1)
      const left=Math.max(0,Math.ceil(sx-r-.5)),right=Math.min(w-1,Math.floor(sx+r-.5))
      const top=Math.max(0,Math.ceil(sy-r-.5)),bottom=Math.min(h-1,Math.floor(sy+r-.5))
      for(let yy=top;yy<=bottom;yy++){
        const dy=(yy+.5-sy)*rr
        for(let xx=left,idx=yy*w+xx;xx<=right;xx++,idx++){
          if(depth[idx]>iz)continue
          const dx=(xx+.5-sx)*rr
          const a=spriteMask(kind,dx*co+dy*sn,-dx*sn+dy*co,variation,pulse,fw)*op
          if(a<.002)continue
          const pixel=pixels[idx],red=pixel&255,green=(pixel>>>8)&255,blue=(pixel>>>16)&255
          pixels[idx]=0xff000000|Math.round(red+(cr-red)*a)|(Math.round(green+(cg-green)*a)<<8)|(Math.round(blue+(cb-blue)*a)<<16)
        }
      }
    }
  }
  function clearBursts(){
    remaining.fill(0,ambient);alpha.fill(0,ambient);wakes.fill(0);
    next=ambient;nextWake=0;stats.activeBurst=stats.peakBurst=stats.totalEmitted=0;
    alphaAttr.needsUpdate=true;
  }
  return {points,emit,tick,drawSoftware,clearBursts,changeRoom,stats}
}

export type DustField=ReturnType<typeof dust>
