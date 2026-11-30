import {cartouche} from './insignia';
import type {Builder} from '../src/geometry'
import {random} from '../src/materials'
import type {Path, Shape} from 'three'

type Point=[number,number,number]
type XY=[number,number]
type Brush=CanvasRenderingContext2D
const tau=Math.PI*2
const up:Point=[0,1,0],front:Point=[0,0,1],east:Point=[1,0,0]
const wood='engineMahogany',iron='engineIron',casting='engineEnamel',polished='engineSteel',red='engineClaret',brass='engineBrass',copper='engineCopper',dark='engineBlack',stone='engineStone'

function brickWall(c:Brush,w:number,h:number){
  const r=random(47163),cols=20,rows=37,bw=w/cols,bh=h/rows
  const hues=['#bc9478','#cbab87','#af8d78','#c4a080','#b99677','#ccab8e','#b89883']
  c.fillStyle='#8d8071';c.fillRect(0,0,w,h)
  for(let iy=0;iy<rows;iy++)for(let ix=-1;ix<cols;ix++){
    const x=(ix+(iy%2)*.5)*bw+.8,y=iy*bh+.7
    const band=iy===10||iy===29,edge=iy<2||iy>33
    c.fillStyle=band?(ix%2?'#97584a':'#804f45'):edge?(r()<.4?'#947766':'#a1846e'):hues[Math.floor(r()*hues.length)]
    c.fillRect(x,y,bw-1.35,bh-1.1)
    c.fillStyle='rgba(251,225,180,.19)';c.fillRect(x,y,bw-2,.8)
    for(let i=0;i<4;i++){
      const px=x+r()*(bw-2),py=y+1+r()*(bh-3)
      c.fillStyle=r()<.55?'rgba(42,37,37,.11)':'rgba(248,224,189,.16)';c.fillRect(px,py,1+r()*3,.6+r()*.7)
    }
    if(r()<.06){
      c.strokeStyle='rgba(69,53,49,.30)';c.lineWidth=.7
      c.beginPath();c.moveTo(x+5,y);c.lineTo(x+8,y+bh*.41);c.lineTo(x+7,y+bh*.70);c.stroke()
    }
  }
}
function glazedRecess(c:Brush,w:number,h:number){
  const r=random(509188),cols=8,rows=19,tw=w/cols,th=h/rows
  c.fillStyle='#857d79';c.fillRect(0,0,w,h)
  const tones=['#b1a59a','#aca097','#b9aa9a','#b4a69d','#bdaf9e']
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x=i*tw,y=j*th;c.fillStyle=tones[Math.floor(r()*tones.length)];c.fillRect(x+1,y+1,tw-1.6,th-1.7)
    c.fillStyle='rgba(245,226,203,.30)';c.fillRect(x+1,y+1,tw-2,1.1)
    c.fillStyle='rgba(91,83,89,.15)';c.fillRect(x+tw-2.2,y+2,1.4,th-3)
    if(j===6||j===16){
      c.fillStyle='#7b7582';c.fillRect(x+1,y+th*.30,tw-2,2.3);c.fillStyle='#c3b18b';c.fillRect(x+1,y+th*.30+3.5,tw-2,2)
      c.beginPath();c.moveTo(x+tw*.25,y+th*.67);c.lineTo(x+tw*.5,y+th*.51);c.lineTo(x+tw*.75,y+th*.67);c.lineTo(x+tw*.5,y+th*.82);c.closePath();c.strokeStyle='#90828c';c.lineWidth=1.65;c.stroke()
    }
    if(r()<.27){
      c.strokeStyle='rgba(83,76,88,.18)';c.lineWidth=.7;c.beginPath();c.moveTo(x+2,y+3);c.lineTo(x+tw*.22,y+th*.35);c.lineTo(x+tw*.30,y+th*.68);c.stroke()
    }
  }
}
function firebed(c:Brush,w:number,h:number){
  const r=random(401160),glow=c.createLinearGradient(0,0,0,h)
  glow.addColorStop(0,'#591e21');glow.addColorStop(.33,'#d25425');glow.addColorStop(.69,'#ffa942');glow.addColorStop(1,'#7c2822');c.fillStyle=glow;c.fillRect(0,0,w,h)
  for(let i=0;i<14;i++){
    const x=r()*w,reach=h*(.18+r()*.48),bend=(r()-.5)*w*.12
    c.fillStyle=['#f19835','#ffcb65','#e86b25','#ffd982'][i%4];c.beginPath();c.moveTo(x-5,h*.75)
    c.bezierCurveTo(x-8,h*.60,x+bend+7,reach+h*.15,x+bend,reach);c.bezierCurveTo(x+bend+12,reach+h*.21,x+10,h*.58,x+7,h*.76);c.closePath();c.fill()
  }
  for(let j=0;j<4;j++)for(let i=-1;i<14;i++){
    const x=(i+.4*(j%2)+r()*.3)*w/13,y=h*.68+j*h*.086,rr=6+r()*5
    c.fillStyle=['#7e2822','#a13a26','#6d2827','#a7502e'][Math.floor(r()*4)];c.beginPath()
    c.moveTo(x-rr,y);c.lineTo(x-rr*.61,y-rr*.47);c.lineTo(x+rr*.21,y-rr*.52);c.lineTo(x+rr,y-rr*.17);c.lineTo(x+rr*.66,y+rr*.57);c.lineTo(x-rr*.54,y+rr*.52);c.closePath();c.fill()
    c.strokeStyle='#ffb144';c.lineWidth=1.5;c.beginPath();c.moveTo(x-rr*.61,y-rr*.47);c.lineTo(x+rr*.21,y-rr*.52);c.lineTo(x+rr*.71,y-rr*.20);c.stroke()
  }
}
function floorTiles(c:Brush,w:number,h:number){
  const r=random(78121),n=16,size=w/n
  c.fillStyle='#45413d';c.fillRect(0,0,w,h)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const edge=Math.min(x,y,n-1-x,n-1-y),v=r()
    const base=edge===1?(v>.5?'#41465b':'#4a4b62'):edge===2?(v>.5?'#bd9b72':'#b79873'):
      (x+y)%2===0?(v>.43?'#9b624e':'#9f6a53'):(v>.52?'#786051':'#806252')
    const l=x*size+1,t=y*size+1
    c.fillStyle=base;c.fillRect(l,t,size-1.7,size-1.7)
    c.fillStyle='rgba(241,208,153,.19)';c.fillRect(l,t,size-2,1)
    const accent=edge===1?'#bf9e71':edge===2?'#71695a':'#b18564'
    if(edge===1||edge>2&&(x+y)%4===0){
      c.save();c.translate(l+size/2,t+size/2);c.rotate(Math.PI/4);c.strokeStyle=accent;c.lineWidth=1.65;c.strokeRect(-size*.18,-size*.18,size*.36,size*.36);c.restore()
    }
    for(let i=0;i<15;i++){
      c.fillStyle=i%3?'rgba(27,23,25,.1)':'rgba(251,223,181,.17)';c.fillRect(l+1+r()*(size-4),t+1+r()*(size-4),.8+r()*2.2,.7)
    }
  }
}
function plateSkin(c:Brush,w:number,h:number){
  const r=random(1918);c.fillStyle='#424861';c.fillRect(0,0,w,h)
  c.strokeStyle='#343443';c.lineWidth=3;c.strokeRect(4,4,w-8,h-8)
  c.strokeStyle='#838394';c.lineWidth=1;c.strokeRect(6,6,w-12,h-12)
  for(const x of [10,w-10])for(const y of [11,h-11]){
    c.fillStyle='#322f40';c.fillRect(x-2,y-1,5,4);c.fillStyle='#9a98a4';c.fillRect(x-1,y-1,3,1)
  }
  for(let i=0;i<21;i++){
    const x=r()*w,y=i%3===0?7+r()*8:h-20+r()*12;c.fillStyle='rgba(131,112,86,.4)';c.fillRect(x,y,1+r()*7,1)
  }
}
function lagging(c:Brush,w:number,h:number){
  const r=random(21204)
  for(let i=0;i<20;i++){
    const x=i*w/20,ww=w/20,tones=['#754831','#814c2e','#91593b','#9b6242','#764329']
    c.fillStyle=tones[Math.floor(r()*tones.length)];c.fillRect(x,0,ww+.1,h)
    c.fillStyle='#442f29';c.fillRect(x,0,1.3,h);c.fillStyle='#b78254';c.fillRect(x+2,0,.8,h)
    for(let k=0;k<5;k++){
      const u=x+3+r()*(ww-5);c.strokeStyle=k%2?'rgba(218,157,96,.22)':'rgba(49,33,31,.33)';c.lineWidth=.7
      c.beginPath();c.moveTo(u,0);c.bezierCurveTo(u+3,h*.28,u-2,h*.70,u+.5,h);c.stroke()
    }
  }
}
function pressureFace(c:Brush,w:number,h:number){
  const x=w*.5,y=h*.5,R=w*.465
  c.fillStyle='#ccbd95';c.fillRect(0,0,w,h)
  c.save();c.translate(x,y)
  for(const r of [.96,.91,.66]){c.strokeStyle=r===.66?'#99835e':'#655949';c.lineWidth=r===.91?2:1.1;c.beginPath();c.arc(0,0,R*r,0,tau);c.stroke()}
  const start=Math.PI*.72,range=Math.PI*1.58
  c.lineWidth=4;c.strokeStyle='#923e31';c.beginPath();c.arc(0,0,R*.88,start+range*.80,start+range);c.stroke()
  for(let i=0;i<=40;i++){
    const t=start+range*i/40,heavy=i%5===0,co=Math.cos(t),si=Math.sin(t)
    c.strokeStyle='#443831';c.lineWidth=heavy?2.5:1.1
    c.beginPath();c.moveTo(R*.88*co,R*.88*si);c.lineTo(R*(heavy?.74:.81)*co,R*(heavy?.74:.81)*si);c.stroke()
    if(heavy){
      c.font='bold 15px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#43392f'
      cartouche(c,String(i*5),R*.61*co,R*.61*si)
    }
  }
  c.fillStyle='#554735';c.textAlign='center';c.font='bold 11px Georgia,serif';cartouche(c,'VESPER',0,R*.27)
  c.font='8px Georgia,serif';cartouche(c,'LBS  PER  SQ.  IN.',0,R*.42);c.restore()
}
function makersPlate(c:Brush,w:number,h:number){
  c.fillStyle='#7b5b34';c.fillRect(0,0,w,h)
  for(const [i,color] of [[4,'#d8b97b'],[7,'#523e2b'],[13,'#bc995e']] as const){
    c.strokeStyle=color;c.lineWidth=2;c.strokeRect(i,i,w-2*i,h-2*i)
  }
  c.fillStyle='#e9d3a5';c.textAlign='center';c.font='bold 26px Georgia,serif';cartouche(c,'VESPER IRON WORKS',w/2,h*.44)
  c.font='15px Georgia,serif';cartouche(c,'BEAM ENGINE   ·   No. VII',w/2,h*.68)
  c.font='italic 12px Georgia,serif';cartouche(c,'1886',w/2,h*.84)
}
export function engineSurfaces(a:Builder):void{
  const paint=(name:string,colour:string,spec:number)=>{
    const m=a.material(name,{color:colour,roughness:.96-spec*.54,metalness:spec>.47?.51:.08});m.userData.spec=spec;return m
  }
  paint(iron,'#535664',.45);paint(casting,'#414e75',.50);paint(polished,'#a7a9b3',.72)
  paint(dark,'#32373a',.28);paint(red,'#913e39',.47);paint(brass,'#c4a064',.78);paint(copper,'#ad7051',.63)
  paint(stone,'#928777',.12);paint('engineIvory','#d1bea0',.16);paint('engineSoot','#4f4544',.13)
  paint('engineLeather','#55463b',.2);paint('enginePorcelain','#e2d3af',.49);paint('engineCut','#7b7e8c',.25)
  const skin=a.canvasMat('enginePlate',144,192,plateSkin,{roughness:.53});skin.userData.spec=.36
  const bricks=a.canvasMat('engineBond',768,640,brickWall,{roughness:.92})
  const floor=a.canvasMat('enginePaving',640,640,floorTiles,{roughness:.85});floor.userData.spec=.19
  a.canvasMat(wood,432,144,lagging,{roughness:.63}).userData.spec=.31
  a.canvasMat('engineGauge',224,224,pressureFace,{roughness:.64})
  a.canvasMat('engineBuilder',384,120,makersPlate,{roughness:.60}).userData.spec=.40
  a.canvasMat('engineRecess',256,512,glazedRecess,{roughness:.70}).userData.spec=.25
  const fire=a.canvasMat('engineFire',256,176,firebed,{emissive:'#ff9765',emissiveIntensity:1.50});fire.userData.fire=true
  paint('engineWater','#7d8ba9',.62)
  const opal=a.material('engineOpal',{color:'#ffdfa7',emissive:'#ffcf8e',emissiveIntensity:1.38});opal.userData.glow=.14
  a.mats.set('silk',bricks);a.mats.set('parquet',floor);a.mats.set('panelwood',skin)
  for(const [old,key] of [['plaster','engineIvory'],['plasterDark',iron],['woodgrain',casting],['walnut',dark],['oak',iron],['ebony','engineSoot']])a.mats.set(old,a.mats.get(key)!)
}

function vector(a:Builder,p:Point){return new a.T.Vector3(...p)}
function shape(a:Builder,outline:XY[],holes:XY[][]=[]){
  const path=(target:Shape|Path,points:XY[])=>{target.moveTo(...points[0]);for(let i=1;i<points.length;i++)target.lineTo(...points[i]);target.closePath()}
  const s=new a.T.Shape();path(s,outline)
  for(const h of holes){const hole=new a.T.Path();path(hole,h);s.holes.push(hole)}return s
}
function plate(a:Builder,s:Shape,p:Point,depth:number,mat:string,rz=0,ry=0,bevel=.008,faceUV?:[number,number,number,number]){
  const g=new a.T.ExtrudeGeometry(s,{depth:Math.max(.001,depth-2*bevel),steps:1,curveSegments:7,bevelEnabled:bevel>0,bevelSegments:1,bevelOffset:0,bevelThickness:bevel,bevelSize:bevel})
  if(faceUV){
    const pos=g.getAttribute('position'),uv=g.getAttribute('uv'),[x0,y0,width,height]=faceUV
    for(let i=0;i<pos.count;i++)uv.setXY(i,Math.min(1,Math.max(0,(pos.getX(i)-x0)/width)),Math.min(1,Math.max(0,(pos.getY(i)-y0)/height)))
  }
  g.translate(0,0,-Math.max(.001,depth-2*bevel)/2)
  const m=new a.T.Matrix4().makeRotationFromEuler(new a.T.Euler(0,ry,rz,'YXZ'));m.setPosition(...p);a.add(g,mat,m,true)
}
function ring(a:Builder,p:Point,axis:Point,inner:number,outer:number,depth:number,material:string,n=28,lip=.007){
  const b=Math.min(lip,depth*.26,(outer-inner)*.28)
  if(depth<.055){
    turned(a,p,axis,[[inner,-depth*.5],[outer,-depth*.5],[outer,depth*.5],[inner,depth*.5],[inner,-depth*.5]],material,n);return
  }
  turned(a,p,axis,[[inner,-depth*.5],[outer-b,-depth*.5],[outer,-depth*.5+b],[outer,depth*.5-b],[outer-b,depth*.5],[inner,depth*.5],[inner,-depth*.5]],material,n)
}
function turned(a:Builder,p:Point,axis:Point,rim:XY[],material:string,n=24){
  const geo=new a.T.LatheGeometry(rim.map(v=>new a.T.Vector2(...v)),n)
  const m=new a.T.Matrix4().makeRotationFromQuaternion(new a.T.Quaternion().setFromUnitVectors(vector(a,up),vector(a,axis).normalize()))
  m.setPosition(...p);a.add(geo,material,m,true)
}
function boltCircle(a:Builder,p:Point,axis:Point,ringRadius:number,boltRadius:number,length:number,count:number,mat=polished){
  const d=vector(a,axis).normalize(),u=Math.abs(d.y)>.9?vector(a,east):vector(a,up).cross(d).normalize(),v=d.clone().cross(u)
  for(let i=0;i<count;i++){
    const angle=(i+.5)*tau/count,start=vector(a,p).addScaledVector(u,Math.cos(angle)*ringRadius).addScaledVector(v,Math.sin(angle)*ringRadius)
    a.rod(start.toArray() as Point,start.clone().addScaledVector(d,length).toArray() as Point,boltRadius,mat,boltRadius,6)
  }
}
function pipe(a:Builder,corners:Point[],radius:number,mat:string,round=.17,sides=12){
  const knots=corners.map(p=>vector(a,p)),path=[knots[0]]
  for(let i=1;i<knots.length-1;i++){
    const prev=knots[i-1],current=knots[i],next=knots[i+1]
    const reach=Math.min(round,prev.distanceTo(current)*.40,current.distanceTo(next)*.40)
    const a0=current.clone().addScaledVector(prev.clone().sub(current).normalize(),reach)
    const b=current.clone().addScaledVector(next.clone().sub(current).normalize(),reach)
    for(let j=0;j<=5;j++){const t=j/5;path.push(a0.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(current,2*t*(1-t)).addScaledVector(b,t*t))}
  }
  path.push(knots[knots.length-1])
  const vertices:number[]=[],normals:number[]=[],indices:number[]=[],uv:number[]=[]
  const axis=path[1].clone().sub(path[0]).normalize()
  let ref=Math.abs(axis.y)<.85?vector(a,up):vector(a,east)
  const cap=(j:number,sign:number,normal:ReturnType<typeof vector>)=>{
    const base=vertices.length/3
    vertices.push(...path[j].toArray());normals.push(...normal.toArray());uv.push(.5,.5)
    for(let k=0;k<sides;k++){
      const from=(j*sides+k)*3
      vertices.push(vertices[from],vertices[from+1],vertices[from+2]);normals.push(...normal.toArray());uv.push(.5+.5*Math.cos(k*tau/sides),.5+.5*Math.sin(k*tau/sides))
    }
    for(let k=0;k<sides;k++){const l=(k+1)%sides;indices.push(base,base+1+(sign>0?k:l),base+1+(sign>0?l:k))}
  }
  for(let j=0;j<path.length;j++){
    const tangent=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(j-1,0)]).normalize()
    ref=ref.clone().addScaledVector(tangent,-ref.dot(tangent)).normalize()
    const across=tangent.clone().cross(ref)
    for(let k=0;k<sides;k++){
      const angle=k*tau/sides,n=ref.clone().multiplyScalar(Math.cos(angle)).addScaledVector(across,Math.sin(angle))
      vertices.push(...path[j].clone().addScaledVector(n,radius).toArray());normals.push(...n.toArray());uv.push(k/sides,j/(path.length-1))
      if(j+1<path.length){const k1=(k+1)%sides,i=j*sides+k,i1=j*sides+k1;indices.push(i,i1,i+sides,i1,i1+sides,i+sides)}
    }
  }
  cap(0,-1,axis.multiplyScalar(-1));cap(path.length-1,1,path[path.length-1].clone().sub(path[path.length-2]).normalize())
  const g=new a.T.BufferGeometry();g.setAttribute('position',new a.T.Float32BufferAttribute(vertices,3));g.setAttribute('normal',new a.T.Float32BufferAttribute(normals,3));g.setAttribute('uv',new a.T.Float32BufferAttribute(uv,2));g.setIndex(indices)
  a.add(g,mat,new a.T.Matrix4(),true)
}

function architecture(a:Builder){
  const pi=Math.PI
  a.cast=0
  a.fitStructure(()=>{
    for(const x of [-2.39,0,2.39]){
      const radius=1.08,spring=1.30,base=-2.19
      const reveal=new a.T.Shape();reveal.moveTo(-radius,base);reveal.lineTo(radius,base);reveal.lineTo(radius,spring)
      reveal.absarc(0,spring,radius,0,pi,false);reveal.closePath()
      plate(a,reveal,[x,0,-3.551],.050,'engineRecess',0,0,0,[-radius,base,2*radius,spring+radius-base])
      for(let i=0;i<17;i++){
        const t0=i*pi/17+.004,t1=(i+1)*pi/17-.004,keystone=i===8,outer=radius+(keystone?.212:.144)
        const arc=(r:number,t:number):XY=>[r*Math.cos(t),spring+r*Math.sin(t)]
        plate(a,shape(a,[arc(radius,t0),arc(outer,t0),arc(outer,t1),arc(radius,t1)]),[x,0,-3.485],keystone?.168:.115,i%5===1?'engineStone':'engineIvory',0,0,.004)
      }
      for(const side of [-1,1]){
        for(let i=0;i<7;i++){
          const h=(spring-base)/7;a.box(x+side*(radius+.067),base+h*(i+.5),-3.483,.134,h-.009,.13,i===2||i===5?'engineStone':'engineIvory')
        }
        a.box(x+side*(radius+.067),spring-.045,-3.453,.243,.080,.17,'engineIvory')
      }
      for(let k=0;k<3;k++){
        const radius2=.18+.11*k;a.torus(x,1.81,-3.498,radius2,.010,k===1?'engineIvory':iron)
      }
      for(let i=0;i<8;i++){
        const angle=tau*i/8;a.rod([x+.16*Math.cos(angle),1.81+.16*Math.sin(angle),-3.497],[x+.39*Math.cos(angle),1.81+.39*Math.sin(angle),-3.497],.013,iron,.012,5)
      }
      a.cyl(x,1.81,-3.487,.097,.097,.034,iron,12,pi/2)
    }
    for(const z of [-2.55,.12,2.63]){
      a.cast=1
      a.box(0,2.81,z,6.96,.12,.12,iron)
      for(const side of [-1,1]){
        a.box(side*3.40,2.56,z,.18,.83,.27,casting)
        a.box(side*3.38,2.88,z,.31,.13,.32,iron)
        a.rod([side*3.38,2.83,z],[0,3.42,z],.067,iron,.068,8)
        a.rod([side*3.35,2.41,z],[side*2.74,2.81,z],.042,casting,.041,8)
        for(let k=0;k<4;k++){
          const x0=3.35-.835*k,x1=x0-.835
          a.rod([side*x0,2.85+(3.35-x0)*.17,z],[side*x1,2.82,z],.026,casting,.026,7)
          a.rod([side*x1,2.82,z],[side*x1,2.85+(3.35-x1)*.17,z],.025,casting,.024,7)
        }
      }
      a.cast=0
      for(const x of [-3.3,-1.66,0,1.66,3.3]){
        a.box(x,2.81,z+.064,.117,.156,.023,iron)
        for(const dx of [-.032,.032])a.rod([x+dx,2.81,z+.072],[x+dx,2.81,z+.085],.018,polished,.018,6)
      }
    }
    for(let i=-3;i<=3;i++){
      const x=i*.97,y=3.40-Math.abs(x)*.17
      a.box(x,y+.067,0,.070,.105,6.99,iron)
    }
  });
  a.cast=0
  a.anchored(0,-1,0,()=>{
    a.box(.02,-3.58,.34,3.05,.032,.49,dark)
    for(let k=0;k<35;k++)a.box(-1.43+k*.085,-3.557,.34,.041,.026,.442,iron)
    for(const side of [-1,1])a.box(.02,-3.552,.34+side*.225,3.04,.025,.024,polished)
  });
}
function pendant(a:Builder,x:number,y:number,z:number,ceiling:number){
  a.rod([x,ceiling,z],[x,y+.34,z],.021,iron,.021,8)
  a.cyl(x,ceiling-.045,z,.111,.109,.088,iron,12)
  turned(a,[x,y,z],up,[[.305,.017],[.309,.043],[.238,.103],[.140,.19],[.095,.25],[.089,.31],[.052,.31],[.052,.25],[.103,.195],[.200,.104],[.305,.017]],casting,24)
  ring(a,[x,y+.018,z],up,.291,.315,.026,brass)
  a.ball(x,y+.012,z,.124,.140,.124,'engineOpal',14)
  a.cyl(x,y+.36,z,.059,.071,.115,brass,12)
}
function sconce(a:Builder,x:number,y:number,z:number){
  a.cyl(x,y+.19,-3.477,.102,.112,.058,iron,12,Math.PI/2)
  pipe(a,[[x,y+.19,-3.49],[x,y+.19,z],[x,y+.076,z]],.033,brass,.065,8)
  a.cyl(x,y+.096,z,.12,.17,.057,casting,16)
  a.ball(x,y,z,.097,.149,.097,'engineOpal',12)
  ring(a,[x,y-.13,z],up,.057,.081,.025,brass,16)
  for(let k=0;k<4;k++){
    const t=k*tau/4
    a.rod([x+Math.cos(t)*.115,y+.077,z+Math.sin(t)*.115],[x+Math.cos(t)*.067,y-.134,z+Math.sin(t)*.067],.009,iron,.009,5)
  }
}
function pedestals(a:Builder){
  a.cast=1
  a.box(-.12,-3.493,-2.36,4.88,.207,1.87,stone)
  a.box(-.12,-3.353,-2.36,4.98,.078,1.90,'engineIvory')
  a.box(-.12,-3.267,-2.36,4.82,.108,1.76,stone)
  for(const z of [-1.91,-2.58]){
    const x=-.20,y=-3.20
    a.box(x,y+.09,z,.762,.180,.64,iron)
    turned(a,[x,y,z],up,[[0,.17],[.35,.17],[.35,.235],[.315,.256],[.300,.335],[.275,.355],[.257,.405],[.228,.431],[.177,3.70],[.217,3.722],[.233,3.80],[.271,3.83],[.279,3.917],[0,3.917]],casting,24)
    for(const [dy,rr] of [[.267,.315],[.396,.273],[3.69,.195],[3.824,.269]])ring(a,[x,y+dy,z],up,rr-.017,rr+.013,.027,brass,24)
    a.box(x,y+3.97,z,.641,.116,.60,iron)
    a.cast=0
    for(let k=0;k<10;k++){
      const t=tau*k/10
      a.rod([x+.224*Math.cos(t),y+.51,z+.224*Math.sin(t)],[x+.174*Math.cos(t),y+3.62,z+.174*Math.sin(t)],.014,'engineIron',.010,6)
    }
    for(const dx of [-.29,.29])for(const dz of [-.23,.23])a.cyl(x+dx,y+.193,z+dz,.042,.042,.041,polished,6)
    a.cast=1
  }
  a.box(-.20,.827,-2.245,.74,.164,1.40,casting)
}
function beam(a:Builder){
  const pivotX=-.20,pivotY=1.055,theta=.226,left=1.59,right=1.72,z=-2.245
  const body=new a.T.Shape()
  body.moveTo(-left,.108);body.bezierCurveTo(-1.18,.104,-.59,.375,-.06,.387);body.quadraticCurveTo(.17,.396,.47,.315)
  body.bezierCurveTo(.87,.216,1.31,.121,right,.100);body.quadraticCurveTo(right+.09,0,right,-.100)
  body.bezierCurveTo(1.17,-.13,.42,-.39,-.01,-.36);body.bezierCurveTo(-.61,-.354,-1.20,-.131,-left,-.104)
  body.quadraticCurveTo(-left-.08,.002,-left,.108);body.closePath()
  const windows:XY[][]=[
    [[-1.28,-.024],[-1.25,.045],[-.76,.181],[-.71,.143],[-.66,-.138],[-.77,-.125]],
    [[-.62,.176],[-.52,.223],[-.256,.272],[-.209,.210],[-.220,-.211],[-.30,-.222],[-.567,-.157]],
    [[.236,-.190],[.211,.160],[.277,.251],[.63,.181],[.59,-.146],[.49,-.177]],
    [[.717,-.137],[.770,.144],[.88,.132],[1.38,.026],[1.38,-.029],[.814,-.111]]
  ]
  for(const contour of windows){const hole=new a.T.Path();hole.moveTo(...contour[0]);for(const p of contour.slice(1))hole.lineTo(...p);hole.closePath();body.holes.push(hole)}
  plate(a,body,[pivotX,pivotY,z],.257,casting,theta,0,.012)
  const point=(along:number):Point=>[pivotX+Math.cos(theta)*along,pivotY+Math.sin(theta)*along,z]
  for(const along of [-left,0,right]){
    const [x,y]=point(along),radius=along===0?.20:.135
    a.cyl(x,y,z,radius,radius,.327,iron,22,Math.PI/2)
    a.cyl(x,y,z+.155,radius*.77,radius*.77,.105,brass,22,Math.PI/2)
    a.cyl(x,y,z+.223,radius*.48,radius*.48,.055,polished,12,Math.PI/2)
  }
  a.cyl(pivotX,pivotY,z,.123,.123,1.24,polished,24,Math.PI/2)
  for(const pz of [-2.68,-1.82]){
    const s=new a.T.Shape();s.moveTo(-.20,.89);s.lineTo(.20,.89);s.lineTo(.17,1.11);s.quadraticCurveTo(0,1.276,-.17,1.11);s.closePath()
    plate(a,s,[pivotX,0,pz],.165,iron)
    a.cyl(pivotX,pivotY,pz+.096,.118,.118,.041,brass,18,Math.PI/2)
  }
  a.cyl(pivotX,pivotY,-1.609,.090,.101,.076,polished,14,Math.PI/2)
  return {left:point(-left),right:point(right)}
}
function dial(a:Builder,x:number,y:number,z:number,r:number,angle:number){
  const pi=Math.PI
  a.cyl(x,y,z,r*1.05,r*1.04,r*.32,iron,24,pi/2)
  a.mesh(new a.T.CircleGeometry(r*.937,36),'engineGauge',x,y,z+r*.168)
  ring(a,[x,y,z+r*.167],front,r*.918,r*1.031,r*.12,brass,36)
  const needle=shape(a,[[0,-.69*r],[.024*r,.12*r],[.046*r,.23*r],[0,.27*r],[-.047*r,.23*r],[-.024*r,.12*r]])
  plate(a,needle,[x,y,z+.177*r],.014,dark,angle,0,0)
  a.cyl(x,y,z+r*.195,.067*r,.067*r,.016,brass,12,pi/2)
}
function gaugeWheel(a:Builder,p:Point,r:number,material=red){
  const [x,y,z]=p
  ring(a,p,front,r*.859,r,r*.155,material,24)
  a.cyl(x,y,z,r*.208,r*.208,r*.195,brass,12,Math.PI/2)
  for(let k=0;k<5;k++){const t=tau*(k+.5)/5;a.rod([x+r*.14*Math.cos(t),y+r*.14*Math.sin(t),z],[x+r*.88*Math.cos(t+.16),y+r*.88*Math.sin(t+.16),z],r*.061,material,r*.053,7)}
}
function cylinder(a:Builder,pivot:Point){
  const x=pivot[0],z=pivot[2],bodyY=-3.20
  turned(a,[x,bodyY,z],up,[[0,0],[.513,0],[.533,.075],[.533,.151],[.463,.237],[.406,.31],[.406,.43],[0,.43]],casting,28)
  a.cyl(x,-2.167,z,.42,.453,1.39,wood,32)
  for(const [y,rr,h] of [[-2.82,.471,.14],[-2.48,.456,.045],[-1.90,.444,.047],[-1.46,.46,.155]])ring(a,[x,y,z],up,rr-.043,rr,h,y===-2.82||y===-1.46?iron:brass,32)
  turned(a,[x,-1.47,z],up,[[0,0],[.466,0],[.467,.071],[.431,.102],[.392,.107],[.293,.178],[.158,.209],[.144,.248],[.152,.252],[.149,.299],[0,.299]],casting,30)
  boltCircle(a,[x,-1.383,z],up,.418,.026,.035,12,polished)
  a.cyl(x,-1.135,z,.115,.141,.105,brass,18)
  a.rod([x,-1.15,z],[x,.150,z],.065,polished,.059,16)
  a.box(x,.057,z,.387,.166,.239,casting)
  for(const sx of [-1,1]){
    const rx=x+sx*.227
    a.rod([rx,-1.337,z],[rx,.167,z],.033,polished,.033,10)
    a.box(rx,.064,z,.088,.18,.162,brass)
    a.rod([x,.072,z+sx*.10],[pivot[0],pivot[1],pivot[2]+sx*.110],.042,iron,.049,10)
  }
  const cx=x+.40,cz=z+.217
  a.box(cx,-2.02,cz,.31,.94,.40,casting)
  a.box(cx,-1.995,cz+.21,.342,.84,.066,iron)
  for(const sx of [-1,1])for(const sy of [-1,0,1])a.cyl(cx+sx*.134,-2+sy*.34,cz+.25,.024,.024,.023,polished,6,Math.PI/2)
  const trapX=cx+.45
  pipe(a,[[cx,-1.57,cz],[cx,-1.25,cz],[trapX,-1.25,cz],[trapX,-2.57,cz]],.070,copper,.131,12)
  turned(a,[trapX,-2.84,cz],up,[[0,0],[.102,0],[.138,.057],[.147,.141],[.134,.195],[.153,.215],[.153,.245],[.126,.26],[.082,.289],[0,.289]],iron,16)
  ring(a,[trapX,-2.604,cz],up,.119,.157,.027,brass,16)
  a.rod([trapX,-2.84,cz],[trapX,-3.227,cz],.050,copper,.050,12)
  ring(a,[trapX,-3.195,cz],up,.037,.084,.038,iron,12)
  const gx=cx+.25,gz=cz+.34
  a.rod([cx,-1.72,cz+.11],[gx,-1.56,gz],.064,brass,.058,9)
  turned(a,[gx,-1.60,gz],up,[[0,0],[.106,0],[.108,.07],[.056,.119],[.050,.16],[.066,.176],[.059,.211],[0,.211]],brass,12)
  a.rod([gx,-1.45,gz],[gx,-.77,gz],.024,polished,.022,9)
  a.cyl(gx,-1.278,gz,.056,.060,.116,brass,12)
  for(const [dx,dz] of [[-.137,-.042],[.137,.042]]){
    a.rod([gx,-.80,gz],[gx+dx,-1.151,gz+dz],.014,brass,.015,7)
    a.rod([gx+dx,-1.151,gz+dz],[gx,-1.29,gz],.014,brass,.013,7)
    a.ball(gx+dx,-1.151,gz+dz,.062,.067,.062,brass,10)
  }
  a.ball(gx,-.79,gz,.046,.042,.046,brass,9)
}

function curvedSpoke(a:Builder,radius:number){
  const s=new a.T.Shape()
  s.moveTo(.14,-.084);s.bezierCurveTo(.46,-.244,.61,-.228,.84,-.079);s.bezierCurveTo(.97,-.004,1.029,.038,radius,-.011)
  s.lineTo(radius,.086);s.bezierCurveTo(1.04,.174,.939,.142,.766,.036);s.bezierCurveTo(.518,-.111,.367,-.065,.184,.118);s.closePath();return s
}
function belt(a:Builder,large:XY,small:XY,r:number,q:number,z:number){
  const dx=small[0]-large[0],dy=small[1]-large[1],phi=Math.atan2(dy,dx),spread=Math.acos((r-q)/Math.hypot(dx,dy))
  const top=phi+spread,bottom=phi-spread
  function outline(target:Shape|Path,r1:number,r2:number){
    target.moveTo(large[0]+r1*Math.cos(top),large[1]+r1*Math.sin(top))
    target.absarc(large[0],large[1],r1,top,bottom+tau,false)
    target.lineTo(small[0]+r2*Math.cos(bottom),small[1]+r2*Math.sin(bottom))
    target.absarc(small[0],small[1],r2,bottom,top,false);target.closePath()
  }
  const s=new a.T.Shape(),inner=new a.T.Path()
  outline(s,r+.024,q+.024);outline(inner,r,q);s.holes.push(inner)
  plate(a,s,[0,0,z],.111,'engineLeather',0,0,0)
}
function flywheel(a:Builder,end:Point){
  const x=1.40,y=-1.87,z=-1.47,r=1.282
  const pin:Point=[x+.388,y+.305,-2.28]
  for(const pz of [-2.08,-2.80]){
    const px=x,h=-3.212
    a.box(px,h+.087,pz,.82,.175,.40,iron)
    const standard=new a.T.Shape();standard.moveTo(-.358,h+.12);standard.lineTo(.358,h+.12);standard.quadraticCurveTo(.29,h+.53,.18,y+.016)
    standard.quadraticCurveTo(0,y+.23,-.18,y+.016);standard.quadraticCurveTo(-.25,h+.68,-.358,h+.12);standard.closePath()
    plate(a,standard,[px,0,pz],.246,casting,0,0,.022)
    a.cyl(px,y,pz,.192,.192,.325,iron,20,Math.PI/2)
    ring(a,[px,y,pz+.164],front,.094,.157,.037,brass,20)
    a.box(px,y+.097,pz,.44,.067,.32,iron)
    for(const sx of [-1,1])a.cyl(px+sx*.169,y+.149,pz,.031,.031,.075,polished,6)
  }
  a.cyl(x,y,-2.10,.092,.092,1.74,polished,22,Math.PI/2)
  const angle=Math.atan2(pin[1]-y,pin[0]-x)
  const crank=new a.T.Shape();crank.moveTo(-.19,-.094);crank.quadraticCurveTo(-.276,0,-.19,.115);crank.quadraticCurveTo(-.064,.20,.09,.136)
  crank.lineTo(.516,.104);crank.quadraticCurveTo(.626,0,.516,-.104);crank.lineTo(.080,-.14);crank.quadraticCurveTo(-.055,-.213,-.19,-.094);crank.closePath()
  plate(a,crank,[x,y,pin[2]],.158,red,angle,0,.008)
  for(const [px,py] of [[x,y],[pin[0],pin[1]]])a.cyl(px,py,pin[2]+.050,.091,.091,.216,polished,16,Math.PI/2)
  const dx=end[0]-pin[0],dy=end[1]-pin[1],length=Math.hypot(dx,dy)
  const rod=shape(a,[[0,-.077],[.14,-.103],[.28,-.069],[length-.21,-.052],[length-.09,-.077],[length,-.072],[length,.072],[length-.09,.077],[length-.21,.052],[.28,.069],[.14,.103],[0,.077]])
  plate(a,rod,[pin[0],pin[1],pin[2]+.105],.093,polished,Math.atan2(dy,dx),0,.008)
  for(const [px,py,rr] of [[pin[0],pin[1],.133],[end[0],end[1],.101]]){
    ring(a,[px,py,pin[2]+.102],front,rr*.48,rr,.116,iron,18)
    a.cyl(px,py,pin[2]+.172,rr*.49,rr*.49,.033,brass,12,Math.PI/2)
  }
  ring(a,[x,y,z],front,r-.161,r-.022,.194,red,56,.018)
  ring(a,[x,y,z],front,r-.026,r+.018,.214,polished,56,.009)
  for(const dz of [-.099,.099])ring(a,[x,y,z+dz],front,r-.104,r-.086,.008,brass,56,.001)
  const sp=curvedSpoke(a,r-.133)
  for(let i=0;i<8;i++)plate(a,sp,[x,y,z],.125,red,.116+i*tau/8,0,.014)
  turned(a,[x,y,z],front,[[0,-.176],[.165,-.176],[.197,-.132],[.224,-.120],[.229,.090],[.206,.121],[.165,.147],[.157,.173],[.096,.173],[0,.173]],red,28)
  ring(a,[x,y,z+.169],front,.085,.156,.036,brass,28)
  a.cyl(x,y,z+.203,.086,.09,.072,polished,16,Math.PI/2)
  boltCircle(a,[x,y,z+.115],front,.187,.025,.026,6,'engineSteel')
  const pulleyZ=-2.99,lo:XY=[x,y],hi:XY=[2.63,.88]
  for(const [cx,cy,rr] of [[x,y,.42],[hi[0],hi[1],.26]]){
    turned(a,[cx,cy,pulleyZ],front,[[0,-.087],[rr-.018,-.087],[rr,-.078],[rr,.078],[rr-.018,.087],[0,.087]],iron,28)
    a.cyl(cx,cy,pulleyZ+.069,rr*.40,rr*.43,.080,brass,15,Math.PI/2)
    for(let i=0;i<5;i++){
      const t=tau*i/5;a.cyl(cx+Math.cos(t)*rr*.72,cy+Math.sin(t)*rr*.72,pulleyZ+.087,rr*.075,rr*.075,.020,dark,10,Math.PI/2)
    }
  }
  a.box(2.63,.87,-3.32,.39,.43,.18,iron)
  a.rod([2.63,.88,-3.42],[2.63,.88,pulleyZ+.14],.077,polished,.077,15)
  belt(a,lo,hi,.422,.262,pulleyZ)
}
function boiler(a:Builder,cylinderPin:Point){
  const x=-2.76,y=-1.91,z=-2.17
  a.cast=1
  a.box(x,-3.318,z,1.38,.55,2.11,stone)
  a.box(x,-2.799,z,1.34,.49,2.055,'engineSoot')
  a.box(x,-2.54,z,1.38,.092,2.11,stone)
  a.cyl(x,y,z,.587,.587,2.14,iron,32,Math.PI/2)
  for(const pz of [-3.17,-2.66,-2.18,-1.61,-1.129]){
    ring(a,[x,y,pz],front,.567,.609,.067,pz===-1.129?brass:dark,32)
  }
  turned(a,[x,y,-1.106],front,[[0,-.047],[.57,-.047],[.588,-.035],[.582,.021],[.51,.05],[.41,.109],[.23,.157],[0,.171]],iron,32)
  boltCircle(a,[x,y,-1.082],front,.53,.033,.042,14,polished)
  turned(a,[x,y,-.932],front,[[0,-.055],[.137,-.055],[.147,-.022],[.139,.023],[.102,.029],[.089,.081],[0,.081]],brass,18)
  gaugeWheel(a,[x,y,-.831],.181,red)
  pipe(a,[[x-.217,-1.40,-1.39],[x-.217,-1.045,-1.39],[x-.217,-1.045,-1.119]],.039,brass,.091,10)
  dial(a,x-.217,-.934,-1.117,.178,.75)
  a.rod([x+.346,-2.23,-.924],[x+.346,-1.63,-.924],.034,'enginePorcelain',.034,12)
  a.rod([x+.346,-2.23,-.924],[x+.346,-1.94,-.924],.035,'engineWater',.035,12)
  for(const yy of [-2.251,-1.618]){
    a.rod([x+.347,yy,-1.154],[x+.347,yy,-.920],.052,brass,.045,10)
    a.cyl(x+.347,yy,-.924,.050,.051,.070,brass,10)
  }
  const apron=new a.T.Shape(),archRadius=.332,top=-2.958,bottom=-3.265
  apron.moveTo(-.466,bottom-.035);apron.lineTo(.466,bottom-.035);apron.lineTo(.466,top)
  apron.quadraticCurveTo(.431,-2.573,0,-2.565);apron.quadraticCurveTo(-.431,-2.573,-.466,top);apron.closePath()
  const hole=new a.T.Path();hole.moveTo(-archRadius,bottom+.056);hole.lineTo(archRadius,bottom+.056);hole.lineTo(archRadius,top)
  hole.absarc(0,top,archRadius,0,Math.PI,false);hole.closePath();apron.holes.push(hole)
  const fire=new a.T.Shape();fire.moveTo(-.361,bottom+.029);fire.lineTo(.361,bottom+.029);fire.lineTo(.361,top)
  fire.absarc(0,top,.361,0,Math.PI,false);fire.closePath()
  plate(a,fire,[x,0,-1.104],.021,'engineFire',0,0,0,[-.361,bottom+.029,.722,top+.361-bottom-.029])
  plate(a,apron,[x,0,-1.051],.119,iron,0,0,.009)
  for(let i=-3;i<=3;i++){
    const xx=i*.091,max=top+Math.sqrt(archRadius*archRadius-xx*xx)
    a.rod([x+xx,bottom+.035,-1.034],[x+xx,max+.032,-1.034],.022,dark,.020,7)
  }
  a.box(x,-3.287,-1.026,.927,.072,.18,iron)
  for(const xx of [-.42,.42])for(const yy of [-3.20,-2.90])a.cyl(x+xx,yy,-.987,.026,.026,.036,polished,6,Math.PI/2)
  a.cyl(x,-1.237,-2.55,.204,.253,.19,copper,24)
  turned(a,[x,-1.16,-2.55],up,[[0,0],[.192,0],[.196,.055],[.147,.117],[.126,.229],[.089,.255],[0,.255]],brass,20)
  pipe(a,[[x,-1.0,-2.55],[x,-.44,-2.55],[cylinderPin[0]+.47,-.44,-2.55],[cylinderPin[0]+.47,-.44,cylinderPin[2]+.20],[cylinderPin[0]+.47,-1.61,cylinderPin[2]+.20]],.083,copper,.16,12)
  for(const px of [-2.55,-2.14,-1.53]){
    ring(a,[px,-.44,-2.55],east,.055,.119,.048,brass,14)
  }
  a.cyl(x,-.41,-2.55,.106,.118,.118,brass,14)
  a.rod([x,-.408,-2.55],[x,-.408,-2.348],.040,brass,.044,10)
  gaugeWheel(a,[x,-.408,-2.336],.141,red)
  a.cyl(-2.97,.96,-3.045,.233,.253,4.52,'engineSoot',22)
  for(const yy of [-1.21,-.42,.83,2.26,3.08])ring(a,[-2.97,yy,-3.045],up,.233,.271,.058,iron,22)
  for(const yy of [.25,2.72]){
    a.rod([-2.97,yy,-3.25],[-2.97,yy,-3.52],.050,iron,.050,8)
    ring(a,[-2.97,yy,-3.045],up,.237,.264,.057,iron,20)
  }
}
function serviceManifold(a:Builder){
  const z=3.219
  for(const x of [-2.77,-2.34,-1.89]){
    pipe(a,[[x,-3.51,z-.26],[x,-2.85,z-.26],[x,-2.85,z],[x,.61,z],[x,.61,3.51]],.052,copper,.102,10)
    for(const yy of [-2.43,-.55,.39])ring(a,[x,yy,z],up,.041,.065,.047,brass,12)
    a.rod([x,-1.93,z+.08],[x,-1.93,z-.13],.078,brass,.067,10)
    gaugeWheel(a,[x,-1.93,z-.14],.139)
    const r=x===-2.34?.160:.126
    a.rod([x,-.98,z],[x,-.98,z-.12],.046,brass,.044,10)
    const dialStart=a.parts.length
    dial(a,0,0,0,r,x+3.28)
    const frame=new a.T.Matrix4().makeRotationY(Math.PI);frame.setPosition(x,-.97,z-.128)
    for(let i=dialStart;i<a.parts.length;i++)a.parts[i].m.premultiply(frame)
  }
  a.cast=0
  a.box(2.18,-2.84,3.28,1.54,.105,.44,wood)
  for(const x of [1.57,2.78]){
    a.rod([x,-2.86,3.18],[x,-3.15,3.43],.043,iron,.039,7)
    a.box(x,-3.11,3.46,.104,.26,.061,iron)
  }
  for(const [x,size] of [[1.72,.68],[1.96,.52],[2.19,.62],[2.42,.44]]){
    const y=-1.40
    const open=new a.T.Shape()
    open.moveTo(-.038,.064);open.lineTo(-.046,-size*.43);open.lineTo(-.024,-size*.59);open.lineTo(.028,-size*.59);open.lineTo(.045,-size*.43);open.lineTo(.032,.06)
    open.bezierCurveTo(.12,.072,.135,.162,.12,.216);open.lineTo(.046,.142);open.lineTo(-.02,.15);open.lineTo(-.081,.213);open.lineTo(-.068,.262);open.bezierCurveTo(-.188,.216,-.145,.101,-.038,.064);open.closePath()
    plate(a,open,[x,y,3.488],.029,polished,x%1*.4,Math.PI,.004)
    a.rod([x,y+.17,3.54],[x,y+.17,3.44],.020,brass,.022,6)
  }
}
function machineStation(a:Builder,x:number,z:number,facing:number,build:()=>void){
  const begin=a.parts.length
  build()
  const placement=new a.T.Matrix4().makeRotationY(facing)
  placement.setPosition(x,-a.grid.halfExtent+.013,z)
  for(const part of a.parts.slice(begin))part.m.premultiply(placement)
}

function accumulator(a:Builder){
  a.cast=1
  a.cyl(0,.095,0,.77,.81,.19,stone,12)
  turned(a,[0,.19,0],up,[[0,0],[.67,0],[.67,.068],[.55,.12],[.46,.21],[.45,.29],[0,.29]],iron,20)
  const body:XY[]=[[0,0],[.38,0],[.49,.07],[.54,.22],[.545,.31],[.545,2.06],[.53,2.22],[.47,2.34],[.35,2.44],[.15,2.52],[0,2.53]]
  turned(a,[0,.45,0],up,body,'engineClaret',26)
  for(const y of [.76,1.25,1.87,2.48]){
    ring(a,[0,y,0],up,.526,.567,.058,iron,22)
    for(const sign of [-1,1])a.cyl(.21*sign,y,.523,.032,.032,.055,polished,6,Math.PI/2)
  }
  ring(a,[0,2.91,0],up,.16,.219,.092,brass,16)
  a.cyl(0,3.02,0,.085,.12,.18,copper,14)
  turned(a,[0,3.09,0],up,[[0,0],[.13,0],[.127,.039],[.079,.065],[.068,.145],[.042,.169],[0,.169]],brass,14)
  pipe(a,[[.245,2.61,.42],[.245,2.61,.645],[.245,2.33,.645]],.034,brass,.053,8)
  pipe(a,[[.245,1.18,.46],[.245,1.18,.645],[.245,1.43,.645]],.034,brass,.053,8)
  a.cyl(.245,1.88,.645,.022,.022,.98,'enginePorcelain',9)
  a.cyl(.245,1.64,.645,.025,.025,.47,'engineWater',9)
  for(const y of [1.41,2.34])ring(a,[.245,y,.645],up,.022,.058,.092,brass,10)
  pipe(a,[[-.169,2.71,.24],[-.169,2.94,.24],[-.169,2.94,.497]],.040,copper,.075,8)
  dial(a,-.169,3.08,.50,.203,.86)
  pipe(a,[[-.38,.57,.19],[-.72,.57,.19],[-.72,.57,-.72],[-.72,.019,-.72]],.078,copper,.11,10)
  ring(a,[-.72,.043,-.72],up,.072,.142,.076,iron,12)
  ring(a,[-.70,.57,-.10],front,.066,.104,.041,brass,12)
  a.rod([-.72,.57,-.23],[-.72,.823,-.23],.040,brass,.037,9)
  const start=a.parts.length
  gaugeWheel(a,[0,0,0],.182)
  const swivel=new a.T.Matrix4().makeRotationX(-Math.PI/2);swivel.setPosition(-.72,.85,-.23)
  for(const part of a.parts.slice(start))part.m.premultiply(swivel)
}

function duplexFeedPump(a:Builder){
  a.cast=1
  const outline:XY[]=[[-.65,.08],[.65,.08],[.76,.18],[.76,.26],[.57,.32],[.48,.48],[-.48,.48],[-.57,.32],[-.76,.26],[-.76,.18]]
  a.box(0,.087,0,1.79,.174,2.37,stone)
  for(const z of [-.67,.59])plate(a,shape(a,outline),[0,0,z],.36,casting,0,0,.012)
  for(const sign of [-1,1]){
    const x=sign*.338
    turned(a,[x,.726,-.62],front,[[0,-.51],[.211,-.51],[.276,-.451],[.279,-.402],[.245,-.36],[.245,.34],[.287,.36],[.287,.443],[.221,.473],[0,.473]],wood,18)
    for(const z of [-1.06,-.76,-.41,-.195])ring(a,[x,.726,z],front,.230,.267,.059,iron,16)
    a.cyl(x,.726,-.115,.147,.169,.198,casting,14,Math.PI/2)
    a.cyl(x,.726,.108,.049,.049,.437,polished,10,Math.PI/2)
    for(const direction of [-1,1])a.rod([x+direction*.158,.83,-.192],[x+direction*.158,.83,.377],.026,polished,.026,8)
    a.box(x,.733,.193,.297,.149,.138,brass)
    turned(a,[x,.726,.633],front,[[0,-.313],[.155,-.313],[.205,-.252],[.219,-.19],[.204,.206],[.242,.237],[.24,.294],[.18,.323],[0,.323]],casting,16)
    boltCircle(a,[x,.726,.944],front,.189,.026,.043,6,brass)
    a.cyl(x,1.026,.65,.111,.143,.37,iron,12)
    ring(a,[x,1.137,.65],up,.098,.153,.042,brass,12)
    a.cyl(x,1.21,.65,.076,.093,.10,polished,6)
  }
  pipe(a,[[-.34,1.005,.39],[-.34,1.34,.39],[.34,1.34,.39],[.34,1.005,.39]],.059,copper,.13,10)
  turned(a,[0,1.34,.39],up,[[0,0],[.114,0],[.116,.078],[.090,.145],[.155,.217],[.194,.31],[.204,.455],[.174,.575],[.111,.652],[.037,.693],[0,.694]],brass,18)
  a.cyl(0,2.057,.39,.038,.039,.062,polished,8)
  pipe(a,[[-.34,.635,.61],[-.64,.635,.61],[-.64,.328,.61],[-.64,.328,1.10]],.075,iron,.112,10)
  ring(a,[-.64,.328,1.04],front,.064,.114,.051,brass,12)
  pipe(a,[[.34,.726,-.89],[.66,.726,-.89],[.66,1.358,-.89],[.43,1.358,-.89]],.043,copper,.091,10)
  dial(a,.434,1.481,-.90,.147,.46)
}

function fitterBench(a:Builder){
  a.cast=1
  const w=2.48,d=1.05,h=1.27
  for(const sign of [-1,1])for(const end of [-1,1]){
    const x=sign*(w/2-.15),z=end*(d/2-.13)
    a.rod([x+sign*.046,.085,z+end*.045],[x,1.20,z],.075,iron,.060,7)
    a.box(x+sign*.046,.049,z+end*.045,.213,.098,.212,casting)
    a.rod([x,.87,z],[x-sign*.34,1.20,z],.036,casting,.036,6)
  }
  a.box(0,.343,0,w-.18,.081,d-.12,wood)
  a.box(0,h-.088,0,w-.048,.145,d-.014,iron)
  for(const z of [-.35,0,.35])a.box(0,h,z,w,.116,.344,wood)
  const x=.60
  turned(a,[x,h+.064,.29],up,[[0,0],[.171,0],[.197,.034],[.193,.074],[.148,.10],[.137,.141],[0,.141]],casting,14)
  const jaw:XY[]=[[-.105,.080],[.105,.080],[.108,.173],[.077,.275],[.074,.338],[-.082,.338],[-.102,.208]]
  plate(a,shape(a,jaw),[x,h+.107,.449],.137,iron,0,Math.PI/2,.008)
  plate(a,shape(a,jaw),[x,h+.107,.163],.140,casting,0,Math.PI/2,.008)
  for(const z of [.163,.449])a.box(x,h+.447,z,.242,.048,.084,polished)
  a.rod([x,h+.287,.175],[x,h+.287,.61],.035,polished,.034,9)
  a.cyl(x,h+.287,.602,.066,.06,.068,brass,10,Math.PI/2)
  const handleA:Point=[x-.131,h+.134,.642],handleB:Point=[x+.102,h+.398,.642]
  a.rod(handleA,handleB,.013,polished,.013,7)
  a.ball(...handleA,.030,.031,.030,brass,6);a.ball(...handleB,.030,.031,.030,brass,6)
  const cx=-.68,cz=.086
  turned(a,[cx,h+.060,cz],up,[[0,0],[.119,0],[.163,.029],[.174,.157],[.158,.24],[.091,.316],[.045,.342],[0,.342]],copper,16)
  pipe(a,[[cx-.137,h+.267,cz],[cx-.224,h+.306,cz],[cx-.269,h+.216,cz],[cx-.181,h+.162,cz]],.020,brass,.039,7)
  a.rod([cx+.129,h+.212,cz],[cx+.323,h+.448,cz],.052,brass,.015,9)
  a.cyl(cx,h+.403,cz,.045,.046,.035,brass,9)
  for(const xx of [-.69,-.20,.33]){
    const rad=xx<-.5?.20:.153
    ring(a,[xx,.3921,0],up,rad*.62,rad,.070,polished,14)
    if(xx<-.5)ring(a,[xx+.028,.4575,.003],up,rad*.62,rad,.06,brass,14)
  }
}

function coalBunker(a:Builder){
  a.cast=1
  const width=1.28,depth=1.04,h=.89
  a.box(0,.122,0,width+.04,.191,depth+.07,iron)
  a.box(0,.48,-depth*.46,width,h-.10,.093,wood)
  a.box(0,.290,depth*.47,width,.28,.085,wood)
  const wall=shape(a,[[-depth*.5,.105],[depth*.5,.105],[depth*.5,.43],[depth*.32,.47],[-depth*.32,.89],[-depth*.5,.94]])
  for(const sign of [-1,1]){
    plate(a,wall,[sign*(width*.5-.026),0,0],.10,wood,0,-Math.PI/2,.008)
    a.rod([sign*width*.5,.43,depth*.45],[sign*width*.5,.89,-depth*.33],.025,iron,.025,6)
  }
  const rand=random(52890)
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    const z=(j-1)*.290,x=(i-1.5)*.27
    a.mesh(new a.T.DodecahedronGeometry(1,0),'engineSoot',x+rand()*.06,.50-z*.48+rand()*.08,z,
      rand()*2,rand()*2,rand()*2,.18+rand()*.07,.129+rand()*.066,.18+rand()*.05)
    a.parts[a.parts.length-1].convex=true
  }
  const start:Point=[-.34,.598,.066],end:Point=[-.59,1.51,-.259]
  a.rod(start,end,.027,wood,.026,8)
  const spade=shape(a,[[-.112,-.045],[-.082,-.133],[.003,-.18],[.112,-.12],[.13,.073],[.075,.132],[-.090,.13]])
  plate(a,spade,[-.319,.616,.086],.027,iron,-.26,.14,.003)
  const grip=shape(a,[[-.05,-.030],[-.133,.076],[-.121,.180],[.113,.180],[.129,.093],[.048,-.025]],
    [[[-.082,.10],[-.074,.142],[.072,.142],[.079,.103],[.029,.036],[-.031,.036]]])
  plate(a,grip,end,.036,iron,.26,0,.004)
}

export function buildEngineHall(a:Builder):void{
  const first=a.parts.length
  architecture(a)
  a.anchored(0,-1,-1,()=>{
    pedestals(a)
    const ends=beam(a);cylinder(a,ends.left);flywheel(a,ends.right);boiler(a,ends.left)
    a.cast=0
    const x=-.22,z=-1.407
    a.box(x,-3.257,z,.309,.072,.033,brass)
    a.box(-.22,-2.894,-1.60,.78,.267,.064,iron)
    a.rod([-.53,-3.23,-1.71],[-.53,-2.89,-1.62],.026,iron,.023,7)
    a.rod([.09,-3.23,-1.71],[.09,-2.89,-1.62],.026,iron,.023,7)
    a.mesh(new a.T.PlaneGeometry(.732,.225),'engineBuilder',-.22,-2.894,-1.565)
    for(const px of [-.557,.117])for(const yy of [-2.973,-2.817])a.rod([px,yy,-1.57],[px,yy,-1.552],.013,brass,.013,7)
  },[0]);
  a.anchored(0,1,0,()=>pendant(a,-.42,2.18,.12,2.81*a.grid.size/3-a.grid.wallOffset),[2])
  a.anchored(0,-1,-1,()=>sconce(a,2.82,.43,-3.18),[1])
  a.anchored(0,-1,1,()=>serviceManifold(a))
  const edge=a.grid.halfExtent
  machineStation(a,-edge+2.06,-1.60,.46,()=>accumulator(a))
  machineStation(a,edge-2.31,-1.65,-.48,()=>duplexFeedPump(a))
  machineStation(a,edge-3.40,edge-1.28,Math.PI,()=>fitterBench(a))
  machineStation(a,-edge+1.28,-edge+1.68,.28,()=>coalBunker(a))
  a.cast=1
  const low=-edge+.341,stationX=edge-2.31,stationAngle=-.48
  const outletX=stationX-.64*Math.cos(stationAngle)+1.10*Math.sin(stationAngle)
  const outletZ=-1.65+.64*Math.sin(stationAngle)+1.10*Math.cos(stationAngle)
  const bendX=outletX+.31*Math.sin(stationAngle),bendZ=outletZ+.31*Math.cos(stationAngle)
  pipe(a,[[outletX,low,outletZ],[bendX,low,bendZ],[bendX,low,-.40],[edge-1.26,low,-.40],
    [edge-1.26,low,-edge+.40],[-2.03,low,-edge+.40],[-2.03,-edge+1.42,-edge+.40],[-2.03,-edge+1.42,-edge+.70],[-2.34,-edge+1.42,-edge+.70]],.073,copper,.14,10)
  ring(a,[-2.225,-edge+1.42,-edge+.70],east,.067,.116,.049,brass,12)
  for(const z of [-1.71,-3.18,-4.52]){
    ring(a,[edge-1.26,low,z],front,.066,.115,.047,brass,12)
    a.box(edge-1.26,low-.19,z,.243,.257,.115,iron)
  }
  for(let i=first;i<a.parts.length;i++){
    const part=a.parts[i]
    if(!part.convex)continue
    if([casting,iron,red,polished,dark,'engineSoot'].includes(part.mat.name))part.cutMaterial=a.mats.get('engineCut')
    else if([brass,copper,stone,'engineIvory',wood,'engineLeather'].includes(part.mat.name))part.cutMaterial=part.mat
  }
  a.cast=1
}
