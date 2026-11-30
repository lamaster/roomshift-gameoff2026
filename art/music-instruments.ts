import {cartouche} from './insignia';
import * as T from 'three'
import type {Builder} from '../src/geometry'
import {random} from '../src/materials'

type Plan = [number, number]
type Point = [number, number, number]
type Finish = T.MeshStandardMaterial

const floorY = -3.594
const leftX = -2.73
const frontZ = .18
const width = 2.50
const length = 2.82
const tau = Math.PI*2

function planOutline(front: number): Plan[] {
  const s = new T.Shape()
  s.moveTo(.049, front)
  s.lineTo(2.443, front)
  s.quadraticCurveTo(2.50, front, 2.50, front+.065)
  s.lineTo(2.50, .999)
  s.bezierCurveTo(2.50, 1.294, 2.295, 1.441, 2.025, 1.571)
  s.bezierCurveTo(1.718, 1.719, 1.493, 1.873, 1.445, 2.112)
  s.bezierCurveTo(1.349, 2.593, 1.113, 2.816, .743, 2.816)
  s.bezierCurveTo(.367, 2.816, .090, 2.704, .026, 2.484)
  s.quadraticCurveTo(0, 2.392, 0, 2.215)
  s.lineTo(0, front+.066)
  s.quadraticCurveTo(0, front, .049, front)
  const points=s.getPoints(6)
  points.pop()
  return points.map(p=>[p.x,p.y])
}

function inset(plan:Plan[], scaleU:number, scaleV=scaleU, centerU=1.23, centerV=1.55):Plan[] {
  return plan.map(([u,v])=>[centerU+(u-centerU)*scaleU,centerV+(v-centerV)*scaleV])
}

function slab(contour:Plan[], bottom:number, top:number, holes:Plan[][]=[]){
  const pos:number[]=[],norm:number[]=[],uv:number[]=[],idx:number[]=[]
  const loops=[contour,...holes]
  const outline=loops.flat()
  const flat=contour.map(p=>new T.Vector2(...p))
  const triangles=T.ShapeUtils.triangulateShape(flat,holes.map(h=>h.map(p=>new T.Vector2(...p))))
  const add=(u:number,h:number,v:number,nx:number,ny:number,nz:number,s:number,t:number)=>{
    pos.push(u,h,-v);norm.push(nx,ny,nz);uv.push(s,t)
  }
  for(const [height,ny] of [[top,1],[bottom,-1]]){
    const first=pos.length/3
    for(const [u,v] of outline)add(u,height,v,0,ny,0,u/width,v/length)
    for(const [i,j,k] of triangles){
      if(ny===1)idx.push(first+i,first+j,first+k)
      else idx.push(first+k,first+j,first+i)
    }
  }
  for(let l=0;l<loops.length;l++){
    const loop=l===0?loops[l]:loops[l].slice().reverse()
    const lengths=loop.map((p,i)=>Math.hypot(loop[(i+1)%loop.length][0]-p[0],loop[(i+1)%loop.length][1]-p[1]))
    const perimeter=lengths.reduce((a,b)=>a+b,0)
    let s=0
    for(let i=0;i<loop.length;i++){
      const p=loop[i],q=loop[(i+1)%loop.length],prev=loop[(i+loop.length-1)%loop.length],next=loop[(i+2)%loop.length]
      const dx=q[0]-p[0],dv=q[1]-p[1],nx=dv/lengths[i],nz=dx/lengths[i]
      const first=pos.length/3
      function sideNormal(a:Plan,b:Plan){
        const length=Math.hypot(b[0]-a[0],b[1]-a[1]),ox=(b[1]-a[1])/length,oz=(b[0]-a[0])/length
        if(ox*nx+oz*nz<.76)return [nx,nz]
        const len=Math.hypot(ox+nx,oz+nz)
        return [(ox+nx)/len,(oz+nz)/len]
      }
      const n0=sideNormal(prev,p),n1=sideNormal(q,next),s0=s/perimeter,s1=(s+lengths[i])/perimeter
      add(p[0],bottom,p[1],n0[0],0,n0[1],s0,.05);add(q[0],bottom,q[1],n1[0],0,n1[1],s1,.05)
      add(q[0],top,q[1],n1[0],0,n1[1],s1,.95);add(p[0],top,p[1],n0[0],0,n0[1],s0,.95)
      idx.push(first,first+1,first+2,first,first+2,first+3);s+=lengths[i]
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
  return geo
}

class RepeatedSolids {
  private p:number[]=[]
  private n:number[]=[]
  private uv:number[]=[]
  private colors:number[]=[]
  private indices:number[]=[]
  private vector=new T.Vector3()
  private normal=new T.Matrix3()

  add(g:T.BufferGeometry,m:T.Matrix4,tint=1){
    const start=this.p.length/3,position=g.getAttribute('position'),normals=g.getAttribute('normal'),tex=g.getAttribute('uv')
    this.normal.getNormalMatrix(m)
    for(let i=0;i<position.count;i++){
      this.vector.fromBufferAttribute(position,i).applyMatrix4(m)
      this.p.push(this.vector.x,this.vector.y,this.vector.z)
      this.vector.fromBufferAttribute(normals,i).applyNormalMatrix(this.normal)
      this.n.push(this.vector.x,this.vector.y,this.vector.z)
      this.uv.push(tex?tex.getX(i):0,tex?tex.getY(i):0);this.colors.push(tint,tint,tint)
    }
    for(let i=0;i<(g.index?.count??position.count);i++)this.indices.push(start+(g.index?g.index.getX(i):i))
  }

  geometry(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    geo.setIndex(this.indices)
    return geo
  }
}

function musicPaper(c:CanvasRenderingContext2D,w:number,h:number){
  const rng=random(1872),cx=w*.5
  c.fillStyle='#d5c3a2';c.fillRect(0,0,w,h)
  for(let side=0;side<2;side++){
    const x=side*cx
    const page=c.createLinearGradient(x,0,x+cx,0)
    page.addColorStop(0,side?'#94795c':'#ab9678');page.addColorStop(.09,'#e0d0ad')
    page.addColorStop(.46,'#f0dfb9');page.addColorStop(.89,'#e0cba5')
    page.addColorStop(1,side?'#b49b7c':'#9b8062');c.fillStyle=page;c.fillRect(x,0,cx,h)
    c.textAlign='center';c.fillStyle='#44392e'
    c.font=side?'italic 14px Georgia, serif':'bold 22px Georgia, serif'
    cartouche(c,side?'Andante con moto':'NOCTURNE',x+cx*.5,side?31:34)
    c.font='italic 9px Georgia, serif';cartouche(c,side?'II':'pour le pianoforte',x+cx*.5,side?45:49)
    for(let group=0;group<3;group++){
      const top=67+group*68,left=x+17,right=x+cx-14
      c.strokeStyle='#62523d';c.lineWidth=.7
      for(const stem of [0,27])for(let j=0;j<5;j++){
        c.beginPath();c.moveTo(left,top+stem+j*2.7);c.lineTo(right,top+stem+j*2.7);c.stroke()
      }
      for(let k=0;k<=3;k++){
        const bx=left+(right-left)*k/3;c.fillStyle='#665440';c.fillRect(bx,top,.9,38)
      }
      c.font='italic bold 15px Georgia, serif';cartouche(c,'&',left+6,top+11)
      c.font='bold 12px Georgia, serif';cartouche(c,':',left+6,top+37)
      for(let bar=0;bar<3;bar++){
        const begin=left+11+bar*(right-left)/3
        for(let j=0;j<4;j++){
          const bx=begin+6+j*(right-left-29)/12, ty=top+3+Math.floor(rng()*9)*1.36
          c.fillStyle='#544536';c.beginPath();c.ellipse(bx,ty,2.6,1.65,-.34,0,tau);c.fill()
          c.fillRect(bx+1.8,ty-10, .88,10)
          if(j%2===0){c.save();c.translate(bx+2,ty-10);c.rotate(-.08);c.fillRect(0,0,6.5,1.35);c.restore()}
          if(j%2===0){
            const by=top+30+Math.floor(rng()*7)*1.35;c.beginPath();c.ellipse(bx,by,2.5,1.55,-.35,0,tau);c.fill()
            c.fillRect(bx-2.1,by,.85,9)
          }
        }
      }
      c.font='italic 7px Georgia, serif';cartouche(c,['p','dolce','cresc.'][group],left+27,top+21)
    }
  }
  for(let i=0;i<2500;i++){c.fillStyle=rng()<.4?'rgba(90,63,40,.065)':'rgba(255,244,204,.10)';c.fillRect(rng()*w,rng()*h,1,.8)}
}

function pianoFinishes(a:Builder){
  const make=(key:string,color:number,spec:number)=>{
    const mat=a.material(key,{color,roughness:1-spec*.62,metalness:spec>.6?.32:0})
    mat.userData.spec=spec;return mat
  }
  const surface=(key:string,w:number,h:number,draw:(c:CanvasRenderingContext2D,w:number,h:number)=>void,spec:number)=>{
    const mat=a.canvasMat(key,w,h,draw,{roughness:1-spec*.55})
    mat.userData.spec=spec;return mat
  }
  const grain=(c:CanvasRenderingContext2D,w:number,h:number,seed:number,colors:string[],amount:number)=>{
    const rng=random(seed);c.fillStyle=colors[0];c.fillRect(0,0,w,h)
    for(let j=0;j<amount;j++){
      const y=rng()*h,wide=rng()*16,diagonal=(rng()-.5)*5,source=rng()*w
      c.strokeStyle=colors[1+Math.floor(rng()*(colors.length-1))];c.globalAlpha=.15+.38*rng();c.lineWidth=.35+1.35*rng()
      c.beginPath();c.moveTo(-3,y);c.bezierCurveTo(source*.6,y+wide*.31,source-8,y-wide,source+30,y+diagonal)
      c.bezierCurveTo(source+48,y+wide*.33,source+94,y+diagonal,w+3,y+diagonal);c.stroke()
    }c.globalAlpha=1
  }
  const lacquer=surface('salon-piano-ebonized-rosewood',384,160,(c,w,h)=>grain(c,w,h,4165,['#443236','#543c38','#2d252a','#6a4942','#30272a'],370),.60)
  const cut=surface('salon-piano-sawn-maple',132,96,(c,w,h)=>grain(c,w,h,460,['#ba8254','#85573b','#cd9768','#a36e4a'],170),.11)
  const cross=surface('salon-piano-laminated-rim',144,112,(c,w,h)=>{
    const rng=random(97);c.fillStyle='#b4875d';c.fillRect(0,0,w,h)
    for(let y=0;y<h;y+=5){c.fillStyle=y%3?'#916848':'#c29a73';c.fillRect(0,y,w,1.2)}
    for(let i=0;i<1000;i++){c.fillStyle='rgba(76,46,30,.32)';c.fillRect(rng()*w,rng()*h,.7+rng(),1.3)}
  },.1)
  const inner=surface('salon-piano-lid-marquetry',512,448,(c,w,h)=>{
    const rng=random(1887);c.fillStyle='#98644a';c.fillRect(0,0,w,h)
    for(const sign of [-1,1]){
      c.save();c.translate(w*.48,0);c.scale(sign,1)
      c.beginPath();c.rect(0,0,w,h);c.clip()
      for(let j=0;j<900;j++){
        const y=rng()*h*1.8-h*.52,curve=8+rng()*24,band=rng()
        c.lineWidth=band<.06?3+rng()*2:.38+rng()*1.6
        c.strokeStyle=rng()<.48?'#5c3d37':'#d0a16c';c.globalAlpha=.09+rng()*.29
        c.beginPath();c.moveTo(-1,y);c.bezierCurveTo(w*.12,y+curve*.20,w*.20,y+curve,w*.27,y+curve+w*.10)
        c.bezierCurveTo(w*.36,y+w*.18,w*.44,y+w*.12,w*.58,y+w*.18);c.stroke()
      }c.restore()
    }
    c.save();c.translate(w*.46,h*.48);c.rotate(-.06)
    c.strokeStyle='#c39a66';c.fillStyle='#cda26a';c.lineWidth=1.6
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1)
      c.beginPath();c.moveTo(0,27);c.bezierCurveTo(29,17,36,-6,31,-19);c.stroke()
      for(let j=0;j<7;j++){const t=j/7,x=4+Math.sin(t*1.6)*26,y=23-t*37
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+7,y-1,x+8,y-7);c.quadraticCurveTo(x+3,y-6,x,y);c.fill()}
      c.lineWidth=3;c.beginPath();c.moveTo(0,11);c.bezierCurveTo(20,13,19,-4,10,-15)
      c.quadraticCurveTo(5,-22,10,-24);c.quadraticCurveTo(17,-27,14,-19);c.stroke()
      c.restore()
    }
    c.lineWidth=1.3;c.beginPath();c.moveTo(-10,-17);c.lineTo(10,-17);c.stroke()
    for(let j=-3;j<=3;j++){c.beginPath();c.moveTo(j*2.35,-15);c.lineTo(j*1.55,8);c.stroke()}
    c.fillRect(-10,14,20,2);c.restore()
  },.41)
  const spruce=surface('salon-piano-soundboard',400,384,(c,w,h)=>{
    grain(c,w,h,1742,['#bd8b50','#cfaa6c','#946535','#d6b47a'],570)
    c.lineWidth=1.3;c.strokeStyle='#9d7447';for(let y=49;y<h;y+=56){c.beginPath();c.moveTo(0,y);c.lineTo(w,y+4);c.stroke()}
  },.26)
  const velvet=surface('salon-piano-bench-velvet',256,128,(c,w,h)=>{
    const rng=random(6911);const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#694047');g.addColorStop(.5,'#88464c');g.addColorStop(1,'#542d3c');c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<4700;i++){c.fillStyle=rng()<.46?'rgba(231,156,121,.12)':'rgba(38,20,38,.12)';c.fillRect(rng()*w,rng()*h,1.1,1.9)}
    for(let row=-1;row<3;row++)for(let col=-1;col<7;col++){
      const x=col*57+(row%2)*28,y=row*57+24
      c.strokeStyle='rgba(53,22,39,.65)';c.lineWidth=1.6;c.beginPath();c.moveTo(x-28,y-29);c.quadraticCurveTo(x-10,y-12,x,y);c.lineTo(x+28,y-29);c.stroke()
      const d=c.createRadialGradient(x,y,0,x,y,12);d.addColorStop(0,'rgba(42,16,29,.75)');d.addColorStop(1,'rgba(63,21,32,0)');c.fillStyle=d;c.fillRect(x-12,y-12,24,24)
    }
  },.22)
  const score=surface('salon-piano-nocturne',576,278,musicPaper,.08)
  const label=surface('salon-piano-makers-mark',320,70,(c,w,h)=>{
    c.fillStyle='#36292a';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#d2ad72';c.strokeStyle='#9c754f';c.lineWidth=1;c.strokeRect(3.5,3.5,w-7,h-7)
    c.font='bold 26px Georgia, serif';cartouche(c,'V E S P E R',w/2,33);c.font='12px Georgia, serif';cartouche(c,'F A C T E U R   D E   P I A N O S',w/2,53)
  },.36)
  return {lacquer,cut,cross,inner,spruce,velvet,score,label,
    black:make('salon-piano-polished-ebony',0x2a2529,.70),ivory:make('salon-piano-aged-ivory',0xf5e6c5,.29),
    rim:make('salon-piano-bronze-rim',0xb68a50,.75),plate:make('salon-piano-gold-iron-plate',0xd5a954,.68),
    pale:make('salon-piano-wire-silver',0xe4cfa9,.75),copper:make('salon-piano-wire-copper',0xc88650,.70),
    felt:make('salon-piano-wine-felt',0x903b46,.12),metalCut:make('salon-piano-metal-section',0xb0a28a,.31)}
}

export function buildMusicInstruments(a:Builder):void {
  const finish=pianoFinishes(a), rng=random(1891)
  const base=new T.Matrix4().makeTranslation(leftX,floorY,frontZ)
  const lifted=new T.Matrix4().makeTranslation(leftX+.006,floorY+1.823,frontZ)
    .multiply(new T.Matrix4().makeRotationZ(.8465))
  type Ref=string|Finish
  const point=(u:number,h:number,v:number):Point=>[leftX+u,floorY+h,frontZ-v]
  const last=(cut:Finish=finish.cut,axis=2)=>{
    const part=a.parts[a.parts.length-1]
    part.cutMaterial=cut;part.crossCut=cut===finish.cut?finish.cross:cut;part.grainAxis=axis
  }
  const closed=(g:T.BufferGeometry,mat:Ref,m=base,cut=finish.cut,axis=2)=>{
    a.add(g,mat,m,true);last(cut,axis)
  }
  const box=(u:number,h:number,v:number,w:number,t:number,d:number,mat:Ref,cut=finish.cut,axis=2,rx=0,ry=0,rz=0)=>{
    a.box(...point(u,h,v),w,t,d,mat,rx,ry,rz);last(cut,axis)
  }
  const rod=(start:Point,end:Point,r:number,mat:Ref,r2=r,cut=finish.metalCut,n=8)=>{
    a.rod(point(...start),point(...end),r,mat,r2,n);last(cut)
  }
  const lathe=(u:number,h:number,v:number,profile:number[][],mat:Ref,n=14,cut=finish.cut)=>{
    a.lathe(...point(u,h,v),profile,mat,n);last(cut,1)
  }
  const band=(u:number,h:number,v:number,r:number,t:number,mat:Ref=finish.rim)=>{
    a.cyl(...point(u,h,v),r,r,t,mat,14);last(finish.metalCut)
  }
  const body=planOutline(.000), outline=planOutline(.552)
  closed(slab(inset(body,.975,.976),1.200,1.262),finish.black)
  closed(slab(body,1.258,1.412),finish.lacquer)
  closed(slab(inset(body,1.008,1.006),1.276,1.305,[inset(body,.980,.976)]),finish.black)
  closed(slab(inset(body,1.009,1.007),1.293,1.301,[inset(body,.990,.985)]),finish.rim,base,finish.metalCut)
  closed(slab(inset(outline,.963,.962),1.412,1.479),finish.spruce)
  closed(slab(inset(outline,.942,.941),1.475,1.516),finish.spruce)
  closed(slab(outline,1.408,1.765,[inset(outline,.942,.942)]),finish.lacquer)
  closed(slab(inset(outline,1.002,1.002),1.706,1.722,[inset(outline,.991,.988)]),finish.rim,base,finish.metalCut)
  closed(slab(inset(outline,1.004,1.002),1.755,1.792,[inset(outline,.939,.938)]),finish.black)
  closed(slab(inset(outline,.977,.977),1.788,1.795,[inset(outline,.969,.969)]),finish.rim,base,finish.metalCut)

  const ellipse=(cx:number,cy:number,rx:number,ry:number,lean:number):Plan[]=>{
    const edge:Plan[]=[]
    for(let i=0;i<20;i++){
      const t=tau*i/20,s=Math.sin(t),c=Math.cos(t)
      edge.push([cx+rx*c+lean*s,cy+ry*s])
    }
    return edge
  }
  const castOutline=inset(outline,.895,.890)
  const holes=[
    ellipse(.57,1.67,.26,.635,.12),ellipse(1.05,1.50,.19,.445,.08),
    ellipse(1.51,1.292,.190,.255,.055),ellipse(1.993,1.117,.13,.119,.014)
  ]
  closed(slab(castOutline,1.525,1.576,holes),finish.plate,base,finish.metalCut)
  const bridgePath:Point[]=[[.224,1.615,2.415],[.53,1.615,2.533],[.81,1.615,2.536],[1.10,1.615,2.342],[1.35,1.615,1.979],[1.57,1.615,1.702],[1.88,1.615,1.481],[2.14,1.615,1.349],[2.32,1.615,1.158]]
  for(let i=1;i<bridgePath.length;i++)rod(bridgePath[i-1],bridgePath[i],.032,'walnut',.030,finish.cut)
  const stays:[Point,Point][]=[
    [[.15,1.605,.821],[.37,1.604,2.51]],[[.75,1.601,.816],[.995,1.603,2.445]],
    [[1.21,1.598,.813],[1.47,1.602,1.802]],[[1.75,1.598,.801],[1.91,1.597,1.49]]
  ]
  for(const [p,q] of stays)rod(p,q,.034,finish.plate,.025,finish.metalCut,9)

  const stringCopper=new RepeatedSolids(),stringSteel=new RepeatedSolids(),pinheads=new RepeatedSolids(),railRivets=new RepeatedSolids()
  const unitRod=new T.CylinderGeometry(1,1,1,5),unitPin=new T.CylinderGeometry(1,1,1,7)
  const unitBox=new T.BoxGeometry(1,1,1),unitUp=new T.Vector3(0,1,0)
  const between=(p:Point,q:Point,r:number)=>{
    const start=new T.Vector3(p[0],p[1],-p[2]),delta=new T.Vector3(q[0]-p[0],q[1]-p[1],p[2]-q[2]),len=delta.length()
    return new T.Matrix4().compose(start.addScaledVector(delta,.5),new T.Quaternion().setFromUnitVectors(unitUp,delta.normalize()),new T.Vector3(r,len,r))
  }
  const scaled=(x:number,y:number,z:number,sx:number,sy:number,sz:number)=>{
    return new T.Matrix4().makeScale(sx,sy,sz).setPosition(x,y,-z)
  }
  const endV=(u:number)=>{
    for(let i=1;i<bridgePath.length;i++){
      const p=bridgePath[i-1],q=bridgePath[i]
      if(u<=q[0])return T.MathUtils.lerp(p[2],q[2],Math.max(0,(u-p[0])/(q[0]-p[0])))
    }
    return 1.148
  }
  for(let i=0;i<57;i++){
    const f=i/56,u=.173+2.118*f,bass=i<16,wire=bass?stringCopper:stringSteel
    const endU=u+(bass?.25+.23*i/15:(1-f)*.10)+.017*Math.sin(f*Math.PI)
    const startV=.797+.074*f,endDepth=endV(endU)
    const num=bass?1:2
    for(let j=0;j<num;j++){
      const gap=(j-(num-1)*.5)*.012
      const p:Point=[u+gap,(bass?1.682:1.640)+f*.014,startV],q:Point=[endU+gap,(bass?1.692:1.644)+f*.014,endDepth]
      wire.add(unitRod,between(p,q,bass?.0062:.0035),.91+.09*rng())
      pinheads.add(unitPin,scaled(u+gap,p[1]-.021,startV,.0088,.047,.0088),.83+rng()*.16)
    }
    if(i%3===0)pinheads.add(unitPin,scaled(endU,1.627,endDepth,.013,.041,.013))
  }
  for(const [u,v] of [[.16,.80],[.22,1.21],[.235,1.9],[.27,2.31],[.51,2.57],[.80,2.61],[1.14,2.37],[1.39,2.00],[1.61,1.67],[1.91,1.49],[2.19,1.32],[2.34,1.08]]){
    railRivets.add(unitPin,scaled(u,1.606,v,.024,.031,.024))
  }
  closed(stringCopper.geometry(),finish.copper,base,finish.metalCut)
  closed(stringSteel.geometry(),finish.pale,base,finish.metalCut)
  closed(pinheads.geometry(),finish.pale,base,finish.metalCut)
  closed(railRivets.geometry(),finish.rim,base,finish.metalCut)

  const leaf=planOutline(.642)
  closed(slab(inset(leaf,1.014,1.014),.000,.059),finish.lacquer,lifted)
  closed(slab(inset(leaf,1.004,1.005),-.008,.010),finish.black,lifted)
  closed(slab(inset(leaf,.973,.973),-.014,-.007),finish.inner,lifted)
  closed(slab(inset(leaf,.987,.988),-.016,-.008,[inset(leaf,.976,.977)]),finish.rim,lifted,finish.metalCut)
  closed(slab(inset(leaf,.925,.927),-.015,-.011,[inset(leaf,.921,.923)]),finish.rim,lifted,finish.metalCut)
  const stickU=1.915,stickV=1.235
  const lidPoint=new T.Vector3(stickU,-.016,-stickV).applyMatrix4(lifted)
  const socket=point(2.31,1.77,1.08)
  a.rod(socket,lidPoint.toArray() as Point,.025,finish.lacquer,.023,9);last(finish.cut)
  a.ball(...socket,.065,.028,.041,finish.rim,10);last(finish.metalCut)
  a.ball(lidPoint.x,lidPoint.y,lidPoint.z,.046,.035,.043,finish.rim,9);last(finish.metalCut)
  for(const v of [.83,1.64,2.26]){
    box(.016,1.791,v,.058,.040,.147,finish.rim,finish.metalCut)
    rod([.012,1.820,v-.086],[.012,1.820,v+.086],.016,finish.rim)
  }

  const whiteKeys=new RepeatedSolids(),blackKeys=new RepeatedSolids()
  const keyStart=.121,keyEnd=2.379,keyWidth=(keyEnd-keyStart)/52
  box(width/2,1.432,.283,2.43,.043,.488,finish.black)
  box(width/2,1.461,.512,2.26,.023,.058,finish.felt)
  for(let i=0;i<52;i++){
    const u=keyStart+(i+.5)*keyWidth,wear=.93+.066*rng()
    whiteKeys.add(unitBox,scaled(u,1.483,.271,keyWidth-.0024,.064,.383),wear)
    const natural=[9,11,0,2,4,5,7][i%7]
    if(natural!==4&&natural!==11&&i<51){
      const offset=natural===0||natural===5?-.0024:natural===2||natural===9?.0022:0
      blackKeys.add(unitBox,scaled(u+keyWidth*.5+offset,1.543,.381,keyWidth*.615,.064,.224),.86+.12*rng())
    }
  }
  closed(whiteKeys.geometry(),finish.ivory,base,finish.ivory,2)
  closed(blackKeys.geometry(),finish.black,base,finish.cut,2)
  box(1.25,1.461,.032,2.46,.102,.045,finish.lacquer,finish.cut,0)
  box(1.25,1.457,.004,2.42,.009,.012,finish.rim,finish.metalCut,0)
  for(const u of [.059,2.441]){
    box(u,1.492,.255,.11,.156,.472,finish.lacquer)
    box(u,1.570,.291,.116,.026,.398,finish.black)
    box(u,1.581,.315,.076,.007,.319,finish.rim,finish.metalCut)
  }
  box(1.25,1.658,.534,2.439,.271,.093,finish.lacquer,finish.cut,0,-.12)
  box(1.25,1.784,.560,2.478,.035,.148,finish.black,finish.cut,0)
  box(1.25,1.790,.482,2.46,.010,.008,finish.rim,finish.metalCut,0)
  box(1.25,1.653,.476,.644,.134,.009,finish.label,finish.cut,0,-.12)

  function makeLeg(u:number,v:number){
    lathe(u,.086,v,[[0,.00],[.059,.00],[.084,.032],[.081,.062],[.062,.090],[.057,.117],[.061,.143],
      [.059,.174],[.049,.203],[.044,.254],[.054,.425],[.071,.559],[.085,.614],[.085,.649],[.069,.673],
      [.072,.688],[.093,.708],[.092,.735],[.066,.757],[.057,.786],[.064,.819],[.094,.847],
      [.118,.890],[.116,.940],[.088,.978],[.081,1.017],[.102,1.038],[.103,1.119],[0,1.123]],finish.lacquer,14)
    for(const [h,r,t] of [[.148,.082,.019],[.245,.063,.018],[.740,.087,.015],[.815,.095,.018],[1.113,.105,.021]]){
      band(u,h,v,r,t)
    }
    for(let i=0;i<10;i++){
      const t=i*tau/10,cs=Math.cos(t),sn=Math.sin(t)
      rod([u+.045*cs,.360,v+.045*sn],[u+.069*cs,.644,v+.069*sn],.008,finish.black,.013,finish.cut,6)
    }
    box(u,1.202,v,.231,.189,.221,finish.lacquer)
    box(u,1.273,v,.265,.043,.254,finish.rim,finish.metalCut)
    for(const side of [-1,1])box(u+side*.044,.074,v+.012,.022,.096,.077,finish.rim,finish.metalCut)
    a.cyl(...point(u,.050,v+.008),.048,.048,.080,finish.black,12,0,0,Math.PI/2);last(finish.metalCut)
    a.cyl(...point(u,.050,v+.008),.017,.017,.111,finish.rim,9,0,0,Math.PI/2);last(finish.metalCut)
  }
  for(const [u,v] of [[.194,.252],[2.307,.252],[.584,2.505]])makeLeg(u,v)
  for(const sign of [-1,1]){
    rod([1.245+sign*.19,1.225,.613],[1.245+sign*.111,.311,.473],.026,finish.rim,.020)
    rod([1.245+sign*.144,1.216,.665],[1.245+sign*.066,.297,.519],.022,finish.lacquer,.018,finish.cut)
  }
  box(1.245,1.195,.614,.487,.116,.162,finish.lacquer)
  box(1.245,.280,.470,.409,.109,.192,finish.lacquer)
  box(1.245,.237,.471,.424,.023,.207,finish.rim,finish.metalCut)
  for(let i=-1;i<=1;i++){
    const u=1.245+i*.092
    rod([u,.321,.488],[u,.269,.391],.012,finish.rim)
    rod([u,.269,.39],[u,.232,.257],.013,finish.rim,.017)
    a.ball(...point(u,.235,.246),.033,.014,.067,finish.plate,10);last(finish.metalCut)
  }

  for(const u of [.813,1.562]){
    rod([u,1.791,.635],[u,1.90,.602],.016,finish.rim)
    rod([u,1.90,.602],[u,2.224,.733],.013,finish.rim)
  }
  rod([.765,2.224,.732],[1.615,2.224,.732],.015,finish.rim)
  box(1.19,1.85,.573,.923,.054,.128,finish.lacquer)
  box(1.19,1.874,.513,.929,.021,.026,finish.rim,finish.metalCut)

  function folio(){
    const p:number[]=[],n:number[]=[],uv:number[]=[],indices:number[]=[]
    const corners:Point[]=[]
    const baseWidth=.824,pageHeight=.431,cx=1.19
    function pageVertex(t:number,y:number,back=0):Point{
      const u=(t-.5)*2,fold=Math.abs(u),curl=Math.max(0,fold-.80)*Math.max(0,y-.54)
      return [cx+u*baseWidth*.5,1.876+pageHeight*y-.010*fold+.009*Math.sin(fold*Math.PI),
        -(.557+.152*y+.049*fold+.045*curl+back)]
    }
    const vec=(a:Point)=>new T.Vector3(...a)
    function quad(points:Point[],coords:Plan[]){
      const begin=p.length/3,normal=vec(points[1]).sub(vec(points[0])).cross(vec(points[2]).sub(vec(points[0]))).normalize()
      for(let i=0;i<4;i++){p.push(...points[i]);n.push(normal.x,normal.y,normal.z);uv.push(...coords[i])}
      indices.push(begin,begin+1,begin+2,begin,begin+2,begin+3)
    }
    const nx=12,ny=3,thickness=.014
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const x0=i/nx,x1=(i+1)/nx,y0=j/ny,y1=(j+1)/ny
      quad([pageVertex(x0,y0),pageVertex(x1,y0),pageVertex(x1,y1),pageVertex(x0,y1)],[[x0,y0],[x1,y0],[x1,y1],[x0,y1]])
      quad([pageVertex(x0,y1,thickness),pageVertex(x1,y1,thickness),pageVertex(x1,y0,thickness),pageVertex(x0,y0,thickness)],[[x0,y1],[x1,y1],[x1,y0],[x0,y0]])
    }
    for(let i=0;i<nx;i++)corners.push(pageVertex(i/nx,0))
    for(let j=0;j<ny;j++)corners.push(pageVertex(1,j/ny))
    for(let i=nx;i>0;i--)corners.push(pageVertex(i/nx,1))
    for(let j=ny;j>0;j--)corners.push(pageVertex(0,j/ny))
    for(let k=0;k<corners.length;k++){
      const first=corners[k],second=corners[(k+1)%corners.length]
      quad([second,first,[first[0],first[1],first[2]-thickness],[second[0],second[1],second[2]-thickness]],[[.12,.08],[.14,.08],[.14,.09],[.12,.09]])
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices)
    return g
  }
  closed(folio(),finish.score,base,finish.ivory)

  const bx=1.12,bv=-.532,benchW=1.218,benchD=.495
  const benchRect=(wi:number,de:number,r:number):Plan[]=>{
    const x=wi/2,v=de/2,s=new T.Shape()
    s.moveTo(-x+r,-v);s.lineTo(x-r,-v);s.quadraticCurveTo(x,-v,x,-v+r)
    s.lineTo(x,v-r);s.quadraticCurveTo(x,v,x-r,v);s.lineTo(-x+r,v);s.quadraticCurveTo(-x,v,-x,v-r)
    s.lineTo(-x,-v+r);s.quadraticCurveTo(-x,-v,-x+r,-v)
    const points=s.getPoints(4);points.pop();return points.map(p=>[p.x+bx,p.y+bv])
  }
  for(const dx of [-.462,.462])for(const dv of [-.151,.151]){
    lathe(bx+dx,.010,bv+dv,[[.042,0],[.055,.013],[.056,.038],[.043,.065],[.032,.091],[.031,.202],
      [.044,.377],[.059,.448],[.052,.492],[.043,.53],[.061,.568],[.063,.627],[0,.628]],finish.lacquer,11)
    band(bx+dx,.050,bv+dv,.054,.020)
    band(bx+dx,.575,bv+dv,.059,.015)
  }
  closed(slab(benchRect(benchW,benchD,.061),.600,.704),finish.lacquer)
  closed(slab(benchRect(benchW+.009,benchD+.010,.065),.686,.710),finish.rim,base,finish.metalCut)
  const seatRing=benchRect(benchW,benchD,.074)
  const layers:[[number,number],...[number,number][]]=[[.91,.705],[.985,.723],[1.00,.757],[.986,.807],[.951,.833],[.89,.846]]
  const seatP:number[]=[],seatN:number[]=[],seatUV:number[]=[],seatIdx:number[]=[]
  for(let i=0;i<layers.length;i++){
    const [s,h]=layers[i]
    for(let j=0;j<seatRing.length;j++){
      const pt=seatRing[j],prev=seatRing[(j+seatRing.length-1)%seatRing.length],next=seatRing[(j+1)%seatRing.length]
      const sx=pt[0]-bx,sz=pt[1]-bv
      const outward=new T.Vector3(next[1]-prev[1],i===0?-.026:i===layers.length-1?.17:.008,next[0]-prev[0]).normalize()
      seatP.push(bx+sx*s,h,-(bv+sz*s));seatN.push(outward.x,outward.y,outward.z)
      seatUV.push(j/seatRing.length,.15+.58*i/(layers.length-1))
      if(!i)continue
      const lo=(i-1)*seatRing.length+j,loNext=(i-1)*seatRing.length+(j+1)%seatRing.length
      seatIdx.push(lo,loNext,loNext+seatRing.length,lo,loNext+seatRing.length,lo+seatRing.length)
    }
  }
  const firstTop=seatP.length/3
  for(const [s,h] of [layers[layers.length-1],layers[0]]){
    const top=h>.80,start=seatP.length/3
    for(const pt of seatRing){
      const sx=(pt[0]-bx)*s,sz=(pt[1]-bv)*s
      seatP.push(bx+sx,h,-(bv+sz));seatN.push(0,top?1:-1,0);seatUV.push(.5+sx/benchW,.5+sz/benchD)
    }
    for(let i=1;i<seatRing.length-1;i++){
      if(start===firstTop)seatIdx.push(start,start+i,start+i+1)
      else seatIdx.push(start,start+i+1,start+i)
    }
  }
  const seat=new T.BufferGeometry()
  seat.setAttribute('position',new T.Float32BufferAttribute(seatP,3));seat.setAttribute('normal',new T.Float32BufferAttribute(seatN,3))
  seat.setAttribute('uv',new T.Float32BufferAttribute(seatUV,2));seat.setIndex(seatIdx)
  const padding=a.material('salon-piano-horsehair-pad',{color:0x9c8265,roughness:1});closed(seat,finish.velvet,base,padding)
  for(let i=0;i<5;i++)for(const dv of [-.10,.09]){
    const du=(i-2)*.208+(dv<0?0:.041)
    a.ball(...point(bx+du,.850,bv+dv),.018,.007,.016,'burgundy',8);last(padding)
  }
  for(const side of [-1,1]){
    a.cyl(...point(bx+side*.626,.653,bv),.046,.046,.064,finish.rim,13,0,0,Math.PI/2);last(finish.metalCut)
    a.cyl(...point(bx+side*.665,.653,bv),.036,.032,.030,finish.black,13,0,0,Math.PI/2);last(finish.metalCut)
  }
}
