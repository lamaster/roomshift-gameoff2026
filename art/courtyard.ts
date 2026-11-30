import * as T from 'three'
import {emboss,type Emblem} from './insignia'

export interface CourtyardArt {
  geometry:T.BufferGeometry
  atlas:HTMLCanvasElement
}
type V=[number,number,number]
type U=[number,number]
type YZ=[number,number]
type Texel={x:number;y:number;w:number;h:number}
type Paint=CanvasRenderingContext2D
type FaceStyle={tint?:number; gain?:number; lit?:number; uv?:U[]}
type House={x:number;l:number;r:number;e:number;d:number;s:number;ink:number;stone:boolean; trade:string; variety:number}
type Opening={l:number;r:number;b:number;t:number;skin:string;depth:number;isDoor?:boolean;plain?:boolean}
const pi=Math.PI,tau=pi*2,white=0xffffff
const add=(a:V,b:V):V=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const sub=(a:V,b:V):V=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const mul=(v:V,s:number):V=>[v[0]*s,v[1]*s,v[2]*s]
const cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const unit=(v:V):V=>mul(v,1/(Math.hypot(...v)||1))
const ground=(z:number)=>-3.77+z*.013
function random(seed:number){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}

function grad(c:Paint,x:number,y:number,z:number,w:number,colors:string[]){
  const g=c.createLinearGradient(x,y,z,w)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
function ellipse(c:Paint,x:number,y:number,rx:number,ry:number,color:string|CanvasGradient){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill()
}
function polygon(c:Paint,points:U[],color:string|CanvasGradient){
  c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();c.fill()
}
function dash(c:Paint,x:number,y:number,z:number,w:number,n:number,color:string){
  c.strokeStyle=color;c.lineWidth=n;c.beginPath();c.moveTo(x,y);c.lineTo(z,w);c.stroke()
}
function rangeNoise(c:Paint,w:number,h:number,amount:number,r:()=>number,dark:string,bright:string){
  for(let n=0;n<amount;n++){c.fillStyle=r()<.53?dark:bright;c.fillRect(r()*w,r()*h,.6+r()*2,.5+r()*1.25)}
}
function brick(c:Paint,w:number,h:number,stone:boolean){
  const r=random(stone?1359:7633),bw=stone?45:22,bh=stone?10.5:4.9
  c.fillStyle=stone?'#8c796a':'#88685d';c.fillRect(0,0,w,h)
  const tones=stone?['#ae9279','#b69a81','#b39b85','#a68e79','#baa189','#a9917e']:['#b07a61','#a56e58','#af8065','#986350','#b5846d','#b9765a','#a87b69','#9e735f']
  for(let j=-1;j<h/bh;j++)for(let k=-2;k<w/bw+1;k++){
    const x=k*bw+(j%2)*bw*.5,y=j*bh,m=stone?.82:.49
    c.fillStyle=tones[Math.floor(r()*tones.length)];c.fillRect(x+m,y+m,bw-m*1.55,bh-m*1.59)
    c.fillStyle=stone?'rgba(225,198,165,.46)':'rgba(212,160,123,.45)';c.fillRect(x+m,y+m,bw-m*2,stone?1.06:.62)
    c.fillStyle='rgba(73,58,62,.24)';c.fillRect(x+bw-.92,y+1.0,.81,bh-1.3)
    if(r()<.41){c.fillStyle='rgba(99,70,61,.15)';c.fillRect(x+bw*r()*.5,y+bh*(.39+r()*.30),bw*(.24+r()*.42),.9+r()*1.7)}
  }
  for(let i=0;i<51;i++){
    const x=r()*w,y=r()*h,size=2.5+r()*16
    const patina=c.createRadialGradient(x,y,0,x,y,size)
    patina.addColorStop(0,i%3?'rgba(71,62,65,.095)':'rgba(210,176,143,.13)');patina.addColorStop(1,'rgba(121,102,90,0)')
    c.fillStyle=patina;c.fillRect(x-size,y-size,size*2,size*2)
  }
  rangeNoise(c,w,h,2200,r,'rgba(51,47,54,.15)','rgba(223,193,159,.18)')
}
function paving(c:Paint,w:number,h:number,flags:boolean){
  const r=random(flags?461:9527)
  c.fillStyle=flags?'#676465':'#514e56';c.fillRect(0,0,w,h)
  const ny=flags?6:14,bh=h/ny,baseW=flags?50:23
  for(let j=0;j<ny;j++){
    let x=-baseW*(j%2)*.52
    for(;x<w;){
      const width=baseW*(flags?(1-.1*r()):(.72+r()*.51))
      const y=j*bh,edge=flags?.80:1.12
      const value=(r()-.5)*24
      const rr=Math.round((flags?133:116)+value),gg=Math.round((flags?123:110)+value*.87),bb=Math.round((flags?111:111)+value*.84)
      const col='rgb('+rr+','+gg+','+bb+')'
      polygon(c,[[x+edge+1,y+edge],[x+width-edge-1,y+edge],[x+width-edge,y+edge+2],[x+width-edge,y+bh-edge-1],[x+width-edge-2,y+bh-edge],[x+edge+1,y+bh-edge],[x+edge,y+bh-edge-2],[x+edge,y+edge+1]],col)
      dash(c,x+edge+2,y+edge+1,x+width-edge-2,y+edge+.7,flags?1.1:1.45,'rgba(203,185,157,.49)')
      if(r()>.49)dash(c,x+edge+2,y+bh-edge-1.1,x+width-edge-2,y+bh-edge-1.2,1.1,'rgba(62,61,67,.36)')
      if(r()>.87)dash(c,x+width*.25,y+bh*.3,x+width*.55,y+bh*.62,.64,'rgba(62,57,61,.45)')
      x+=width
    }
  }
  rangeNoise(c,w,h,3100,r,'rgba(49,53,64,.16)','rgba(214,199,171,.19)')
}
function slates(c:Paint,w:number,h:number){
  const r=random(394)
  c.fillStyle='#4d4e59';c.fillRect(0,0,w,h)
  const bw=24,bh=12
  for(let j=-1;j<h/bh+1;j++)for(let i=-1;i<w/bw+1;i++){
    const x=(i+(j%2)*.5)*bw,y=j*bh,q=r()
    const tones=['#636675','#6c6c79','#797581','#686776','#727381','#666876','#77717d']
    polygon(c,[[x+.7,y],[x+bw-.8,y],[x+bw-1.6,y+bh-2],[x+bw-3.8,y+bh-.65],[x+2.5,y+bh-.65],[x+.8,y+bh-1.6]],tones[r()*tones.length|0])
    if(q>.16)dash(c,x+2.5,y+bh-1.7,x+bw-3,y+bh-1.8,.86,'rgba(196,173,152,.56)')
    if(q>.6)dash(c,x+3,y+2,x+5.5,y+bh-3,.83,'rgba(182,178,180,.25)')
  }
}
function dial(c:Paint,x:number,y:number,rad:number){
  ellipse(c,x+1.2,y+2,rad*1.05,rad*1.05,'#574c44');ellipse(c,x,y,rad,rad,'#ad8857')
  ellipse(c,x,y,rad*.83,rad*.83,'#e6c798')
  for(let i=0;i<12;i++){
    const a=i*pi/6,xx=Math.sin(a),yy=-Math.cos(a)
    dash(c,x+xx*rad*.61,y+yy*rad*.61,x+xx*rad*.78,y+yy*rad*.78,Math.max(.6,rad*.07),'#625348')
  }
  dash(c,x,y,x+rad*.18,y-rad*.55,Math.max(.8,rad*.076),'#4c4544')
  dash(c,x,y,x-rad*.42,y-rad*.15,Math.max(.85,rad*.093),'#514643')
}
function glazing(c:Paint,w:number,h:number,warm:boolean){
  c.fillStyle=grad(c,0,0,w*.17,h,warm?['#916d56','#e0af75','#eac282','#b58b65']:['#8a8d9c','#747f91','#626d7d','#424951']);c.fillRect(0,0,w,h)
  const r=random(warm?561:895)
  if(warm){
    for(const s of [-1,1]){
      const x=s===1?w:0,dir=-s
      polygon(c,[[x,0],[x+dir*w*.29,0],[x+dir*w*.095,h*.58],[x+dir*w*.16,h],[x,h]],grad(c,0,0,0,h,['#a87864','#b88869','#98705a']))
      for(let i=0;i<4;i++)dash(c,x+dir*(3+i*w*.060),1,x+dir*(3+i*w*.015),h*.57,1.2,'rgba(216,172,128,.5)')
    }
    ellipse(c,w*.67,h*.73,w*.083,h*.068,'rgba(115,98,76,.53)')
    c.fillStyle='rgba(114,96,76,.57)';c.fillRect(w*.627,h*.73,w*.09,h*.19)
  }else{
    const points:U[]=[]
    for(let i=0;i<=25;i++){const x=i*w/25;points.push([x,h*(.63+.085*Math.sin(i*.9)+r()*.07)])}
    polygon(c,[[0,h],...points,[w,h]],'#626777')
    polygon(c,[[0,h*.10],[w*.09,0],[w*.63,0],[0,h*.53]],'rgba(202,196,186,.15)')
    polygon(c,[[w*.45,h],[w,h*.51],[w,h*.64],[w*.63,h]],'rgba(180,176,175,.15)')
  }
  c.strokeStyle='rgba(65,57,60,.26)';c.lineWidth=4;c.strokeRect(2,2,w-4,h-4)
  rangeNoise(c,w,h,220,r,'rgba(66,56,56,.09)','rgba(241,218,176,.13)')
}
function shop(c:Paint,w:number,h:number,kind:string){
  const r=random(kind==='books'?108:kind==='clock'?961:744)
  c.fillStyle=grad(c,0,0,w*.2,h,['#5c525c','#a38970','#c19c76','#a27a59']);c.fillRect(0,0,w,h)
  if(kind==='clock'){
    for(let j=0;j<3;j++){
      const x=w*(.18+.31*j),y=h*(j===1?.32:.45),rad=h*[.115,.19,.12][j]
      c.fillStyle='#776050';c.fillRect(x-rad*.48,y,rad*.96,rad*1.86)
      dash(c,x,y+rad*.45,x,y+rad*1.54,1.4,'#c1a36f');ellipse(c,x,y+rad*1.54,rad*.18,rad*.18,'#c9a56e');dial(c,x,y,rad)
    }
    for(let j=0;j<5;j++){const x=w*(j+.5)/5,y=h*.82,rad=h*(.056+r()*.025);c.fillStyle='#6a594d';c.fillRect(x-rad*1.5,y-rad*.19,rad*3,rad*1.27);dial(c,x,y,rad)}
    c.fillStyle='#655247';c.fillRect(0,h*.91,w,h*.03)
  }else if(kind==='books'){
    for(let shelf=0;shelf<3;shelf++){
      const y=h*(.28+shelf*.30);let x=w*.015
      while(x<w*.98){
        const bw=w*(.011+r()*.030),bh=h*(.11+r()*.13)
        const colors=['#7a5d4d','#9d705a','#6c7775','#8f785c','#b49b73','#736675']
        c.fillStyle=colors[r()*colors.length|0];c.fillRect(x,y-bh,bw,bh)
        dash(c,x+1,y-bh*.80,x+bw-1,y-bh*.80,.85,'#c2a274');x+=bw+1+r()*1.6
      }
      c.fillStyle='#634f45';c.fillRect(0,y,w,h*.028)
    }
  }else{
    for(let shelf=0;shelf<2;shelf++){
      const y=h*(.53+shelf*.40),count=shelf===0?7:10
      for(let j=0;j<count;j++){
        const x=w*(j+.5)/count,ww=w*(.019+r()*.015),hh=h*(.15+r()*.14)
        const colors=['#5d8079','#a07453','#8e755d','#6b7280','#9b7156']
        const col=colors[(j+shelf)%5];ellipse(c,x,y-hh*.45,ww,hh*.43,col)
        c.fillStyle=col;c.fillRect(x-ww*.43,y-hh,ww*.86,hh*.54)
        c.fillStyle='#c9b18a';c.fillRect(x-ww*.72,y-hh*.50,ww*1.44,hh*.22)
        c.fillStyle='#776959';c.fillRect(x-ww*.53,y-hh-.8,ww*1.06,h*.024)
      }
      c.fillStyle='#655147';c.fillRect(0,y,w,h*.03)
    }
  }
  polygon(c,[[0,0],[w*.58,0],[0,h*.38]],'rgba(205,206,206,.11)')
  polygon(c,[[w*.63,h],[w,h*.56],[w,h*.63],[w*.70,h]],'rgba(219,200,176,.17)')
}
function makeAtlas(){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024
  const c=canvas.getContext('2d')!,patches:Record<string,Texel>={}
  c.fillStyle='#8e847a';c.fillRect(0,0,1024,1024)
  let sx=3,sy=3,lineH=0
  const tile=(name:string,w:number,h:number,draw:(brush:Paint,width:number,height:number)=>void)=>{
    if(sx+w+3>1024){sx=3;sy+=lineH+6;lineH=0}
    if(sy+h+3>1024)throw new Error('Courtyard texture atlas is full')
    const tex=document.createElement('canvas');tex.width=w;tex.height=h
    draw(tex.getContext('2d')!,w,h)
    c.drawImage(tex,sx,sy);c.drawImage(tex,0,0,1,h,sx-2,sy,2,h);c.drawImage(tex,w-1,0,1,h,sx+w,sy,2,h)
    c.drawImage(tex,0,0,w,1,sx,sy-2,w,2);c.drawImage(tex,0,h-1,w,1,sx,sy+h,w,2)
    patches[name]={x:sx,y:sy,w,h};sx+=w+6;lineH=Math.max(lineH,h)
  }
  tile('brick',244,180,(p,w,h)=>brick(p,w,h,false))
  tile('stone',244,180,(p,w,h)=>brick(p,w,h,true))
  tile('slate',244,180,slates)
  tile('cobble',244,180,(p,w,h)=>paving(p,w,h,false))
  tile('paving',244,160,(p,w,h)=>paving(p,w,h,true))
  tile('clock',240,146,(p,w,h)=>shop(p,w,h,'clock'))
  tile('books',240,146,(p,w,h)=>shop(p,w,h,'books'))
  tile('chemist',240,146,(p,w,h)=>shop(p,w,h,'chemist'))
  tile('glass',134,132,(p,w,h)=>glazing(p,w,h,false))
  tile('warmglass',134,132,(p,w,h)=>glazing(p,w,h,true))
  tile('door',114,154,(p,w,h)=>{
    p.fillStyle=grad(p,0,0,w,h,['#64625d','#424c4f','#595552']);p.fillRect(0,0,w,h)
    for(let j=0;j<2;j++)for(let k=0;k<2;k++){
      const x=w*(.08+k*.46),y=h*(.12+j*.43),ww=w*.36,hh=h*.32
      p.fillStyle='#333d41';p.fillRect(x,y,ww,hh);p.fillStyle='#6f6c60';p.fillRect(x+3,y+3,ww-6,hh-5)
      p.fillStyle='#535b56';p.fillRect(x+5,y+4,ww-10,hh-9)
    }
    ellipse(p,w*.91,h*.54,w*.037,w*.038,'#d6b476')
  })
  tile('clockface',80,80,(p,w,h)=>{p.fillStyle='#514a43';p.fillRect(0,0,w,h);dial(p,w*.5,h*.50,w*.473)})
  tile('lampglass',82,120,(p,w,h)=>{
    p.fillStyle=grad(p,0,0,w*.22,h,['#d29b5e','#ffe0a0','#f8cf83','#ce965f']);p.fillRect(0,0,w,h)
    polygon(p,[[w*.07,0],[w*.28,0],[w*.14,h],[w*.07,h]],'rgba(255,237,191,.47)')
    ellipse(p,w*.52,h*.61,w*.085,h*.17,'#ffedb6')
    p.fillStyle='#bd8e5b';p.fillRect(w*.47,h*.77,w*.12,h*.18)
  })
  tile('paint',92,118,(p,w,h)=>{
    const r=random(68);p.fillStyle=grad(p,0,0,w*.1,h,['#e5ded4','#dfdad2','#d7d1cb']);p.fillRect(0,0,w,h)
    for(let j=0;j<160;j++){const x=r()*w,y=r()*h;dash(p,x,y,x+(.7-r())*2,y+r()*22,.5,'rgba(115,107,103,.15)')}
  })
  tile('white',12,12,(p,w,h)=>{p.fillStyle='#fff';p.fillRect(0,0,w,h)})
  const shopCrests:[string,Emblem][]=[['clockSign','watch'],['bookSign','book'],['chemistSign','mortar'],['innSign','stag'],['mewsSign','horseshoe']]
  for(const [name,crest] of shopCrests){
    tile(name,190,50,(p,w,h)=>{
      p.fillStyle=grad(p,0,0,0,h,['#514853','#383640','#4b4048']);p.fillRect(0,0,w,h)
      p.strokeStyle='#b19a73';p.lineWidth=1.4;p.strokeRect(3,3,w-6,h-6)
      for(const side of [-1,1]){
        const cx=w*.5,cy=h*.50
        dash(p,cx+side*24,cy,cx+side*72,cy,1.2,'#be9766')
        polygon(p,[[cx+side*64,cy],[cx+side*73,cy-2.5],[cx+side*81,cy],[cx+side*73,cy+2.5]],'#cba87a')
      }
      emboss(p,crest,w*.5,h*.53,h*.38,'#ecd4a4',1.45)
    })
  }
  return {canvas,patches}
}

class Yard {
  p:number[]=[];uv:number[]=[];color:number[]=[];normal:number[]=[];index:number[]=[]
  private patches:Record<string,Texel>
  private directLight:number[]=[]
  private gaslight:number[]=[]
  constructor(patches:Record<string,Texel>){this.patches=patches}
  face(vertices:V[],skin:string,wants:V,style:FaceStyle={}){
    const first=this.p.length/3,tex=this.patches[skin]
    let n=unit(cross(sub(vertices[1],vertices[0]),sub(vertices[2],vertices[0])))
    const reverse=dot(n,wants)<0
    if(reverse)n=mul(n,-1)
    const sky=Math.max(0,n[1]),under=Math.max(0,-n[1])
    const unlit=style.lit||0,ink=style.tint??white,gain=style.gain??1
    const tr=(ink>>>16)/255,tg=((ink>>8)&255)/255,tb=(ink&255)/255
    const corners=style.uv||[[0,0],[1,0],[1,1],[0,1]]
    for(let i=0;i<vertices.length;i++){
      const v=vertices[i],q=corners[i%corners.length]
      this.gaslight.push(skin==='lampglass'?.96:skin==='warmglass'?.65:0)
      this.p.push(...v);this.normal.push(...n)
      this.uv.push((tex.x+1.5+q[0]*(tex.w-3))/1024,1-(tex.y+1.5+(1-q[1])*(tex.h-3))/1024)
      const foot=.92+.08*Math.min(1,Math.max(0,(v[1]-ground(v[2]))/.98))
      const ambient=.82+.073*sky-.225*under
      const warmth=.048/(1+.36*((v[0]-5.15)**2+(v[1]-.04)**2+(v[2]+3.03)**2))
      const reflected=(1-unlit)*.37*gain*foot
      this.directLight.push(reflected*tr,reflected*tg*.91,reflected*tb*.76,1-unlit)
      this.color.push((unlit+(1-unlit)*(ambient*foot+warmth))*tr*gain,(unlit+(1-unlit)*((ambient*.96+.035)*foot+warmth*.55))*tg*gain,(unlit+(1-unlit)*((ambient*.93+.062)*foot+warmth*.19))*tb*gain)
    }
    for(let i=1;i<vertices.length-1;i++)if(reverse)this.index.push(first,first+i+1,first+i);else this.index.push(first,first+i,first+i+1)
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,skin:string,tint=white,gain=1){
    const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2,s={tint,gain}
    this.face([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],skin,[-1,0,0],s)
    this.face([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],skin,[1,0,0],s)
    this.face([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],skin,[0,0,1],s)
    this.face([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],skin,[0,0,-1],s)
    this.face([[x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0]],skin,[0,1,0],s)
    this.face([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],skin,[0,-1,0],s)
  }
  ring(x:number,y:number,z:number,r:number,n:number,angle:number):V[]{
    return Array.from({length:n},(_,i)=>[x+r*Math.cos(angle+tau*i/n),y,z+r*Math.sin(angle+tau*i/n)])
  }
  profile(x:number,z:number,bands:U[],skin:string,tint:number,n=8,angle=0,lit=0){
    const rings=bands.map(([y,rad])=>this.ring(x,y,z,rad,n,angle))
    for(let k=1;k<rings.length;k++)for(let i=0;i<n;i++){
      const j=(i+1)%n,ang=angle+tau*(i+.5)/n
      const line=bands[k][0]-bands[k-1][0],radius=bands[k-1][1]-bands[k][1]
      this.face([rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i]],skin,[Math.cos(ang)*line,radius,Math.sin(ang)*line],{tint,lit})
    }
    this.face(rings[0],skin,[0,-1,0],{tint,lit})
    this.face(rings[rings.length-1],skin,[0,1,0],{tint,lit})
  }
  beam(a:V,b:V,r:number,tint:number,sides=5,end=r){
    const direction=unit(sub(b,a))
    const u=unit(cross(direction,Math.abs(direction[1])>.86?[1,0,0]:[0,1,0])),v=unit(cross(direction,u))
    const section=(at:V,radius:number,angle:number)=>add(at,add(mul(u,radius*Math.cos(angle)),mul(v,radius*Math.sin(angle))))
    for(let i=0;i<sides;i++){
      const a0=tau*i/sides,a1=tau*(i+1)/sides,mid=(a0+a1)/2
      this.face([section(a,r,a0),section(a,r,a1),section(b,end,a1),section(b,end,a0)],'white',add(mul(u,Math.cos(mid)),mul(v,Math.sin(mid))),{tint})
    }
  }
  finish(canvas:HTMLCanvasElement):CourtyardArt{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(this.color,3))
    g.setAttribute('gaslight',new T.Float32BufferAttribute(this.gaslight,1))
    g.setAttribute('sunResponse',new T.Float32BufferAttribute(this.directLight,4))
    g.setAttribute('normal',new T.Float32BufferAttribute(this.normal,3))
    g.setIndex(this.index);g.computeBoundingSphere();g.computeBoundingBox()
    return {geometry:g,atlas:canvas}
  }
}

export function courtyardSunMask(geometry:T.BufferGeometry,ray:T.Vector3){
  const light:V=[-ray.x,-ray.y,-ray.z],right=unit(cross([0,1,0],light)),up=unit(cross(light,right))
  const position=geometry.getAttribute('position').array,normal=geometry.getAttribute('normal').array
  const surfaces=geometry.getAttribute('sunResponse').array,indices=geometry.getIndex()!.array
  const count=position.length/3,visibility=new Uint8Array(count).fill(255)
  const lu=new Float32Array(count),lv=new Float32Array(count),lz=new Float32Array(count)
  let minU=Infinity,maxU=-Infinity,minV=Infinity,maxV=-Infinity
  for(let i=0;i<count;i++){
    const k=3*i,x=position[k],y=position[k+1],z=position[k+2]
    const u=x*right[0]+y*right[1]+z*right[2],v=x*up[0]+y*up[1]+z*up[2]
    lu[i]=u;lv[i]=v;lz[i]=x*light[0]+y*light[1]+z*light[2]
    minU=Math.min(minU,u);maxU=Math.max(maxU,u);minV=Math.min(minV,v);maxV=Math.max(maxV,v)
  }
  const density=12
  const w=Math.ceil((maxU-minU)*density)+5,h=Math.ceil((maxV-minV)*density)+5
  const depth=new Float32Array(w*h).fill(-Infinity)
  for(let i=0;i<count;i++){lu[i]=2+(lu[i]-minU)*density;lv[i]=2+(lv[i]-minV)*density}
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    const ax=lu[a],ay=lv[a],du=lu[b]-ax,dv=lv[b]-ay,eu=lu[c]-ax,ev=lv[c]-ay
    const area=du*ev-dv*eu
    if(Math.abs(area)<.005)continue
    const x0=Math.floor(Math.min(ax,lu[b],lu[c])),x1=Math.ceil(Math.max(ax,lu[b],lu[c]))
    const y0=Math.floor(Math.min(ay,lv[b],lv[c])),y1=Math.ceil(Math.max(ay,lv[b],lv[c]))
    const inverse=1/area,dzB=lz[b]-lz[a],dzC=lz[c]-lz[a]
    for(let y=y0;y<=y1;y++){
      const yy=y+.5-ay
      for(let x=x0;x<=x1;x++){
        const xx=x+.5-ax,v=(xx*ev-yy*eu)*inverse,t=(du*yy-dv*xx)*inverse
        if(v<0||t<0||v+t>1)continue
        const off=x+y*w,level=lz[a]+v*dzB+t*dzC
        if(depth[off]<level)depth[off]=level
      }
    }
  }
  for(let i=0;i<count;i++){
    const n=i*3,cosine=normal[n]*light[0]+normal[n+1]*light[1]+normal[n+2]*light[2]
    const weight=surfaces[i*4+3]*Math.min(1,Math.max(0,cosine)*1.25)
    if(weight<.01)continue
    const compare=lz[i]+.06+.082/(.22+weight)
    const x=Math.floor(lu[i]),y=Math.floor(lv[i]),key=x+y*w
    let lit=0
    for(const by of [-w,0,w])for(const bx of [-1,0,1])lit+=depth[key+bx+by]<=compare?1:0
    visibility[i]=Math.round(255*(.19+.81*lit/9))
  }
  return new T.Uint8BufferAttribute(visibility,1,true)
}

const limestone=0xd7b699,iron=0x56545b,ironBright=0x888275,bronze=0xb59569
function chimney(a:Yard,x:number,z:number,y:number,pots:number,ink:number){
  const w=.29,d=.16+.13*pots
  a.box(x,y+.32,z,w,.71,d,'brick',ink)
  a.box(x,y+.63,z,w+.040,.057,d+.040,'white',0x946c58)
  a.box(x,y+.733,z,w+.095,.102,d+.084,'white',0xc39473)
  for(let n=0;n<pots;n++){
    const zz=z+(n-(pots-1)/2)*.135,top=y+.98+.044*(n%2)
    a.profile(x,zz,[[y+.77,.057],[y+.85,.049],[top,.044],[top+.028,.058],[top+.060,.058]],'white',0xaf765e,6)
    a.profile(x,zz,[[top+.061,.040],[top+.063,.037]],'white',0x65534f,6)
  }
}
function windowHole(a:Yard,h:House,o:Opening,seed:number){
  const x=h.x,xr=x+o.depth,l=o.l,r=o.r,b=o.b,t=o.t,w=r-l,hh=t-b,zc=(l+r)/2
  const jamb=h.stone?0xc2a991:0xb39680,frame=o.isDoor?0x5e5e59:0x655c58
  a.face([[x,b,l],[xr,b,l],[xr,t,l],[x,t,l]],'paint',[0,0,1],{tint:jamb,gain:.86})
  a.face([[xr,b,r],[x,b,r],[x,t,r],[xr,t,r]],'paint',[0,0,-1],{tint:jamb,gain:.80})
  a.face([[x,t,l],[x,t,r],[xr,t,r],[xr,t,l]],'white',[0,-1,0],{tint:0xa28d7d,gain:.81})
  a.face([[x,b,l],[xr,b,l],[xr,b,r],[x,b,r]],'white',[0,1,0],{tint:0xbdac97,gain:.89})
  a.face([[xr,b,l],[xr,b,r],[xr,t,r],[xr,t,l]],o.skin,[-1,0,0],{lit:o.skin==='warmglass'||o.skin==='clock'||o.skin==='books'||o.skin==='chemist'?.74:.29})
  if(o.isDoor){
    a.box(xr-.016,t-.23,zc,.037,.035,w,'white',0x695c52)
    a.box(xr-.028,b+.73,r-.078,.045,.14,.041,'white',bronze)
    return
  }
  if(!o.plain){
    a.box(x-.064,b-.035,zc,.22,.073,w+.15,'white',limestone)
    a.box(x-.034,t+.036,zc,.145,.077,w+.128,'white',limestone)
    if(seed%2===0)a.box(x-.050,t+.080,zc,.164,.045,w+.20,'white',0xdbbfa2)
  }
  const wide=w>.90,frameX=xr-(wide?.07:.056)
  a.box(frameX,(b+t)/2,zc,.042,hh,wide?.043:.032,'white',frame)
  if(wide){
    for(const p of [.251,.749])a.box(frameX,(b+t)/2,l+w*p,.040,hh,.026,'white',frame)
    a.box(frameX,b+hh*.74,zc,.046,.039,w,'white',frame)
  }else a.box(frameX,b+hh*.46,zc,.038,.038,w,'white',frame)
}
function bay(a:Yard,h:House,center:number,bottom:number,top:number,width:number,lit:boolean){
  const front=h.x,outer=front-.70,w=width
  const footprint:U[]=[[front+.02,center-w*.5],[outer+.20,center-w*.49],[outer,center-w*.28],[outer,center+w*.28],[outer+.20,center+w*.49],[front+.02,center+w*.5]]
  const cc:V=[front-.27,0,center]
  const shell=(lo:number,hi:number,scale:number,ink:number)=>{
    const q=footprint.map(([x,z]):U=>[front+(x-front)*scale,center+(z-center)*scale])
    for(let i=0;i<q.length;i++){
      const j=(i+1)%q.length,uu=q[i],v=q[j]
      const outward:V=[(uu[0]+v[0])/2-cc[0],0,(uu[1]+v[1])/2-center]
      a.face([[uu[0],lo,uu[1]],[v[0],lo,v[1]],[v[0],hi,v[1]],[uu[0],hi,uu[1]]],'paint',outward,{tint:ink})
    }
    a.face(q.map(([x,z])=>[x,hi,z]),'white',[0,1,0],{tint:ink})
    a.face(q.map(([x,z])=>[x,lo,z]),'white',[0,-1,0],{tint:ink})
  }
  shell(bottom-.15,bottom+.18,1.0,0xad947c);shell(bottom-.11,bottom-.035,1.10,0xd1b294)
  shell(top-.18,top+.035,1.0,0xa88e76);shell(top-.025,top+.064,1.075,0xd0ac8a)
  const ceiling:V=[front-.10,top+.55,center]
  for(let i=0;i<footprint.length-1;i++){
    const p=footprint[i],q=footprint[i+1],normal:V=[(p[0]+q[0])*.5-cc[0],0,(p[1]+q[1])*.5-center]
    const aside=(s:number,y:number,offset=0):V=>[p[0]+(q[0]-p[0])*s+normal[0]*offset,y,p[1]+(q[1]-p[1])*s+normal[2]*offset]
    const low=bottom+.17,high=top-.15
    a.face([aside(0,low),aside(1,low),aside(1,high),aside(0,high)],lit?'warmglass':'glass',normal,{lit:lit?.63:.22,tint:i===0||i===4?0xc9c4bc:white})
    a.beam(aside(0,low),aside(0,high),.034,0x746559,5)
    a.beam(aside(0,low+(high-low)*.60),aside(1,low+(high-low)*.60),.019,0x736252,4)
    if(i===2)a.beam(aside(.50,low),aside(.50,high),.034,0x806d56,5)
    a.face([[p[0]-.016,top+.059,p[1]],[q[0]-.016,top+.059,q[1]],ceiling],'slate',[normal[0],.66,normal[2]],{tint:0xe9dfca,uv:[[0,0],[1,0],[.5,1]]})
  }
  for(const s of [-1,1]){
    const z=center+s*w*.28
    a.beam([front-.10,bottom-.50,z],[outer+.09,bottom-.13,z],.066,0xb39a7d,6,.092)
  }
}
function sideWall(a:Yard,h:House,side:number,floor:number,rich:boolean){
  const edge=side>0?h.r:h.l
  const loc=(t:number,y:number,inside=0):V=>[h.x+h.d*t,y,edge+h.s*t-side*inside]
  const normal:V=[-side*h.s/h.d,0,side]
  const skin=h.stone?'stone':'brick'
  const spaces=rich?[ [.18,.36,-1.55,-.31],[.56,.74,-1.47,-.36] ]:[]
  const xs=[0,...spaces.flatMap(o=>[o[0],o[1]]),1].sort((p,q)=>p-q)
  const ys=[floor,...spaces.flatMap(o=>[o[2],o[3]]),h.e].sort((p,q)=>p-q)
  const uv=(x:number,y:number):U=>[x,(y-floor)/(h.e-floor)]
  for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){
    const x=xs[i],xx=xs[i+1],y=ys[j],yy=ys[j+1],mx=(x+xx)/2,my=(y+yy)/2
    if(xx-x<.001||yy-y<.001||spaces.some(g=>mx>g[0]&&mx<g[1]&&my>g[2]&&my<g[3]))continue
    a.face([loc(x,y),loc(xx,y),loc(xx,yy),loc(x,yy)],skin,normal,{tint:h.ink,gain:.91,uv:[uv(x,y),uv(xx,y),uv(xx,yy),uv(x,yy)]})
  }
  for(const [from,to,lo,hi] of spaces){
    a.face([loc(from,lo,.14),loc(to,lo,.14),loc(to,hi,.14),loc(from,hi,.14)],'glass',normal,{lit:.15,tint:0xd6d2cf})
    for(const [t,dir] of [[from,1],[to,-1]])a.face([loc(t,lo),loc(t,lo,.14),loc(t,hi,.14),loc(t,hi)],'white',[dir,0,0],{tint:0xac927e})
    for(const [y,dir] of [[lo,1],[hi,-1]])a.face([loc(from,y),loc(to,y),loc(to,y,.14),loc(from,y,.14)],'white',[0,dir,0],{tint:0xb29b85})
    a.beam(loc(from,lo-.02,-.046),loc(to,lo-.02,-.046),.050,limestone,4)
    a.beam(loc(from,(lo+hi)*.5,.097),loc(to,(lo+hi)*.5,.097),.026,0x635c5c,4)
  }
}
function dormer(a:Yard,x:number,y:number,z:number,w:number){
  const b=y,t=y+.48,back=x+.63,l=z-w*.50,r=z+w*.50,ridge=t+.30
  a.face([[x,b,l],[x,b,r],[x,t,r],[x,ridge,z],[x,t,l]],'stone',[-1,0,0],{uv:[[0,0],[1,0],[1,.72],[.5,1],[0,.72]],gain:.95})
  a.face([[x,b,r],[back,b,r],[back,t,r],[x,t,r]],'slate',[0,0,1])
  a.face([[x,b,l],[back,b,l],[back,t,l],[x,t,l]],'slate',[0,0,-1])
  a.face([[x-.055,t-.015,l-.056],[back,t-.015,l-.056],[back,ridge+.022,z],[x-.055,ridge+.022,z]],'slate',[0,1,-1])
  a.face([[x-.055,ridge+.022,z],[back,ridge+.022,z],[back,t-.015,r+.056],[x-.055,t-.015,r+.056]],'slate',[0,1,1])
  a.beam([x-.059,t,l-.045],[x-.059,ridge+.022,z],.023,limestone,5)
  a.beam([x-.059,ridge+.022,z],[x-.059,t,r+.045],.023,limestone,5)
  a.face([[x-.006,b+.033,z-w*.29],[x-.006,b+.033,z+w*.29],[x-.006,t-.029,z+w*.29],[x-.006,t-.029,z-w*.29]],'glass',[-1,0,0],{lit:.30})
  a.box(x-.036,(b+t)/2,z,.046,t-b,.034,'white',0xa89989)
}
function pitchedRoof(a:Yard,h:House,rich:boolean){
  const half=.50,from=h.x-.11,to=h.x+h.d+.12,zl=h.l-.11,zr=h.r+.11,xm=h.x+h.d*half
  const hi=h.e+(h.variety%3===1?1.14:.87),s=h.s,hip=h.variety%2?.41:.13
  const f0:V=[from,h.e,zl],f1:V=[from,h.e,zr],b0:V=[to,h.e,zl+s],b1:V=[to,h.e,zr+s]
  const p0:V=[xm,hi,zl+s*half+hip],p1:V=[xm,hi,zr+s*half-hip]
  a.face([f0,f1,p1,p0],'slate',[-1,1,0],{tint:h.variety%3===1?0xe6ddd8:white})
  a.face([p0,p1,b1,b0],'slate',[1,1,0])
  a.face([f0,p0,b0],'slate',[0,1,-1],{uv:[[0,0],[.5,1],[1,0]],gain:.94})
  a.face([f1,b1,p1],'slate',[0,1,1],{uv:[[0,0],[1,0],[.5,1]],gain:.90})
  a.beam(p0,p1,.041,0xafa18e,6)
  a.box(h.x-.047,h.e-.052,(h.l+h.r)/2,.20,.106,h.r-h.l+.13,'white',limestone)
  a.box(h.x-.037,h.e-.123,(h.l+h.r)/2,.16,.042,h.r-h.l+.075,'white',0xb29984)
  if(!rich){chimney(a,xm,(h.l+h.r)/2+s*.35,hi-.24,2,h.ink);return}
  chimney(a,h.x+h.d*.37,h.l+(h.r-h.l)*.21+h.s*.37,hi-.33,2,h.ink)
  chimney(a,h.x+h.d*.66,h.r-(h.r-h.l)*.15+h.s*.66,hi-.41,3,h.ink)
  for(const u of h.variety%3===0?[.27,.73]:[.46]){
    const z=h.l+(h.r-h.l)*u+s*.14
    dormer(a,h.x+.34,h.e+.12,z,.61+(h.variety%2)*.16)
  }
}
function awning(a:Yard,x:number,z:number,y:number,w:number){
  const left=z-w/2,panels=Math.ceil(w/.23)
  for(let i=0;i<panels;i++){
    const l=left+w*i/panels,r=left+w*(i+1)/panels
    const ink=i%2?0xb57867:0xd8c3a4
    a.face([[x-.51,y-.21,l],[x-.51,y-.21,r],[x,y,r],[x,y,l]],'paint',[-.22,1,0],{tint:ink})
    a.face([[x-.51,y-.208,l],[x-.51,y-.208,r],[x-.51,y-.291,r-.035],[x-.51,y-.308,(l+r)*.5],[x-.51,y-.291,l+.035]],'white',[-1,0,0],{tint:ink})
  }
  for(const s of [-1,1])a.beam([x,y-.73,z+s*w*.47],[x-.49,y-.216,z+s*w*.47],.019,0x77736a,5)
}
function porch(a:Yard,h:House,z:number,w:number){
  const x=h.x-.03,b=ground(z)+.16,front=x-.70,t=b+1.98
  for(let j=0;j<3;j++)a.box(x-.42+j*.09,b+.036+j*.07,z,.87-j*.18,.072,w+.29-j*.09,'stone',0xf2e5cf)
  for(const s of [-1,1]){
    const zz=z+s*w*.43
    a.box(front+.12,b+.28,zz,.24,.26,.24,'white',0xb59e87)
    a.profile(front+.12,zz,[[b+.39,.128],[b+.45,.119],[b+.50,.076],[t-.17,.070],[t-.12,.10],[t-.075,.128]],'paint',0xd7b99b,8,pi/8)
    a.box(front+.12,t-.055,zz,.255,.072,.255,'white',0xc7ad90)
  }
  a.box((x+front)/2,t,z,x-front+.095,.105,w+.21,'white',0xcdb299)
  const end0=z-w*.64,end1=z+w*.64
  a.face([[front-.075,t+.05,end0],[front-.075,t+.05,end1],[front-.075,t+.40,z]],'stone',[-1,0,0],{uv:[[0,0],[1,0],[.5,1]]})
  a.face([[front-.10,t+.053,end0],[x,t+.053,end0],[x,t+.41,z],[front-.10,t+.41,z]],'slate',[0,1,-.5])
  a.face([[front-.10,t+.41,z],[x,t+.41,z],[x,t+.053,end1],[front-.10,t+.053,end1]],'slate',[0,1,.5])
}
function clockSign(a:Yard,x:number,z:number,y:number){
  a.beam([x,y+.47,z],[x-.69,y+.47,z],.032,iron,6)
  a.beam([x,y+.14,z],[x-.43,y+.46,z],.023,ironBright,5)
  const cx=x-.58
  a.beam([cx,y+.48,z],[cx,y+.275,z],.022,bronze,6)
  a.beam([cx,y,z-.085],[cx,y,z+.085],.269,0x9c7a52,12)
  for(const s of [-1,1]){
    const zz=z+s*.087
    const vertices:V[]=[],uv:U[]=[]
    for(let i=0;i<14;i++){const a=tau*i/14,dx=Math.cos(a),dy=Math.sin(a);vertices.push([cx+dx*.251,y+dy*.251,zz]);uv.push([.5+dx*.491,.5+dy*.491])}
    a.face(vertices,'clockface',[0,0,s],{uv,lit:.56})
  }
}
function house(a:Yard,h:House,rich=true){
  const left=h.l,right=h.r,width=right-left,x=h.x
  const floor=ground((left+right)/2)+.14
  const residential=h.trade==='home'
  const center=(u:number)=>left+width*u
  const upperLo=h.e-1.62,upperHi=h.e-.37
  const openings:Opening[]=[]
  for(let k=0;k<(rich?3:2);k++){
    const u=rich?(k+.56)/3:(k+.52)/2,ww=Math.min(.62,width*(rich?.158:.22))
    if((h.variety===2||h.variety===5)&&k===1)continue
    openings.push({l:center(u)-ww*.5,r:center(u)+ww*.5,b:upperLo,t:upperHi,skin:(k*5+h.variety*3)%8<3?'warmglass':'glass',depth:.185+(k%2)*.046,plain:!rich})
  }
  const doorCenter=center(residential?.30:.82),dw=Math.min(.71,width*.205),entranceTop=floor+1.79
  openings.push({l:doorCenter-dw*.5,r:doorCenter+dw*.5,b:floor+.04,t:entranceTop,skin:'door',depth:residential?.43:.33,isDoor:true})
  if(!residential){
    openings.push({l:center(.09),r:center(.65),b:floor+.40,t:floor+1.73,skin:h.trade,depth:.30,plain:!rich})
  }else openings.push({l:center(.55),r:center(.92),b:floor+.66,t:floor+1.78,skin:'warmglass',depth:.22,plain:!rich})
  const limitsZ=[left,...openings.flatMap(o=>[o.l,o.r]),right].sort((p,q)=>p-q)
  const limitsY=[floor,...openings.flatMap(o=>[o.b,o.t]),h.e].sort((p,q)=>p-q)
  const paint=h.stone?'stone':'brick'
  const tex=(z:number,y:number):U=>[(z-left)/width,(y-floor)/(h.e-floor)]
  for(let j=0;j<limitsY.length-1;j++)for(let i=0;i<limitsZ.length-1;i++){
    const l=limitsZ[i],r=limitsZ[i+1],b=limitsY[j],t=limitsY[j+1],zc=(l+r)*.5,y=(b+t)*.5
    if(r-l<.001||t-b<.001||openings.some(g=>zc>g.l&&zc<g.r&&y>g.b&&y<g.t))continue
    a.face([[x,b,l],[x,b,r],[x,t,r],[x,t,l]],paint,[-1,0,0],{tint:h.ink,uv:[tex(l,b),tex(r,b),tex(r,t),tex(l,t)]})
  }
  openings.forEach((o,i)=>windowHole(a,h,o,h.variety+i))
  sideWall(a,h,1,floor,rich);sideWall(a,h,-1,floor,rich&&h.variety%3===0)
  a.face([[x+h.d,floor,right+h.s],[x+h.d,floor,left+h.s],[x+h.d,h.e,left+h.s],[x+h.d,h.e,right+h.s]],paint,[1,0,0],{tint:h.ink})
  for(const u of [.24,.72]){
    const z=center(u)+h.s,xx=x+h.d+.012
    a.face([[xx,upperLo,z+.24],[xx,upperLo,z-.24],[xx,upperHi-.11,z-.24],[xx,upperHi-.11,z+.24]],'glass',[1,0,0],{gain:.83})
  }
  a.box(x-.055,floor-.01,center(.5),.19,.18,width+.04,'stone',0xd9c7b0)
  pitchedRoof(a,h,rich)
  if(residential&&rich)porch(a,h,doorCenter,.99)
  if(!residential){
    const signZ=center(.377),signW=width*.61,y=floor+1.94
    a.box(x-.063,y,signZ,.15,.27,signW+.07,'paint',0x81735e)
    const sign=h.trade==='clock'?'clockSign':h.trade==='books'?'bookSign':h.variety===4?'innSign':'chemistSign'
    a.face([[x-.142,y-.111,signZ-signW*.5],[x-.142,y-.111,signZ+signW*.5],[x-.142,y+.113,signZ+signW*.5],[x-.142,y+.113,signZ-signW*.5]],sign,[-1,0,0],{lit:.34})
    if(h.trade==='books'&&rich)awning(a,x-.013,signZ,y-.130,signW+.10)
  }
  if(h.variety===2||h.variety===5){
    bay(a,h,center(.49),upperLo-.20,upperHi+.19,Math.min(1.73,width*.53),h.variety===2)
    if(h.variety===2)clockSign(a,x,center(.85),floor+2.35)
  }
  if(rich){
    const zz=right-.093
    a.beam([x-.089,floor+.11,zz],[x-.089,h.e-.14,zz],.036,0x85776d,6)
    for(let j=0;j<3;j++)a.box(x-.065,floor+.49+j*1.12,zz,.107,.034,.106,'white',0x9f8b76)
    a.beam([x-.089,h.e-.14,zz],[x-.13,h.e-.05,zz+.05],.039,0x81736c,6)
  }
}
function outerHouse(a:Yard,h:House){
  const x=h.x,l=h.l,r=h.r,y=ground((l+r)/2)+.13,top=h.e,z=(l+r)/2
  const skin=h.stone?'stone':'brick',s={tint:h.ink}
  a.face([[x,y,l],[x,y,r],[x,top,r],[x,top,l]],skin,[-1,0,0],s)
  for(const zz of [l,r]){
    const side=zz===l?-1:1
    a.face([[x,y,zz],[x+h.d,y,zz+h.s],[x+h.d,top,zz+h.s],[x,top,zz]],skin,[0,0,side],s)
  }
  a.face([[x+h.d,y,r+h.s],[x+h.d,y,l+h.s],[x+h.d,top,l+h.s],[x+h.d,top,r+h.s]],skin,[1,0,0],s)
  for(let j=0;j<3;j++){
    const mid=l+(r-l)*(j+.5)/3
    for(const yy of [y+.40,top-1.45]){
      const w=Math.min(.61,(r-l)*.19),xx=x-.011
      a.face([[xx,yy,mid-w/2],[xx,yy,mid+w/2],[xx,yy+.94,mid+w/2],[xx,yy+.94,mid-w/2]],j===1&&h.variety%2?'warmglass':'glass',[-1,0,0],{lit:.28})
      a.face([[xx-.007,yy+.43,mid-w/2],[xx-.007,yy+.43,mid+w/2],[xx-.007,yy+.46,mid+w/2],[xx-.007,yy+.46,mid-w/2]],'white',[-1,0,0],{tint:0x756859})
      a.face([[xx-.06,yy-.05,mid-w/2-.05],[xx-.06,yy-.05,mid+w/2+.05],[xx-.06,yy,mid+w/2+.05],[xx-.06,yy,mid-w/2-.05]],'white',[-1,0,0],{tint:limestone})
    }
  }
  const a0:V=[x-.11,top,l-.09],a1:V=[x-.11,top,r+.09]
  const b0:V=[x+h.d+.09,top,l+h.s-.09],b1:V=[x+h.d+.09,top,r+h.s+.09]
  const c0:V=[x+h.d*.5,top+.81,l+h.s*.5+.13],c1:V=[x+h.d*.5,top+.81,r+h.s*.5-.13]
  a.face([a0,a1,c1,c0],'slate',[-1,1,0]);a.face([c0,c1,b1,b0],'slate',[1,1,0])
  a.face([a0,b0,c0],'slate',[0,1,-1],{uv:[[0,0],[1,0],[.5,1]]})
  a.face([a1,c1,b1],'slate',[0,1,1],{uv:[[0,0],[.5,1],[1,0]]})
  a.box(x-.045,top-.044,z,.19,.089,r-l+.13,'white',limestone)
  a.box(x+h.d*.45,top+.91,z+h.s*.43,.26,.77,.33,'brick',h.ink)
  a.box(x+h.d*.45,top+1.31,z+h.s*.43,.32,.062,.39,'white',0xba8d70)
}
function archway(a:Yard){
  const x=15.21,back=15.97,z=-10.85,w=2.16,lo=ground(z),spring=-1.76,rise=.96,top=-.27
  const radius=w*.50,post=.34
  for(const s of [-1,1]){
    const zz=z+s*(radius+post*.5)
    a.box((x+back)/2,(lo+top)/2,zz,back-x,top-lo,post,'stone',0xdfc9b8)
    a.box((x+back)/2,spring-.015,zz,back-x+.07,.11,post+.14,'white',0xbfa695)
  }
  const key=(angle:number,rx:number,ry:number)=>[z+rx*Math.cos(angle),spring+ry*Math.sin(angle)] as U
  for(let j=0;j<13;j++){
    const theta=j*pi/13,phi=(j+1)*pi/13
    const [z0,y0]=key(theta,radius,rise),[z1,y1]=key(phi,radius,rise)
    a.face([[x,y0,z0],[back,y0,z0-.24],[back,y1,z1-.24],[x,y1,z1]],'stone',[0,-1,-Math.cos((theta+phi)*.5)],{gain:.76})
    const [o0,p0]=key(theta,radius+.15,rise+.16),[o1,p1]=key(phi,radius+.15,rise+.16)
    a.face([[x-.046,y0,z0],[x-.046,y1,z1],[x-.046,p1,o1],[x-.046,p0,o0]],'paint',[-1,0,0],{tint:j===6?0xecd4b6:j%3?0xc2ad99:0xd8bda4})
    a.face([[x,y0,z0],[x,y1,z1],[x,top,z1],[x,top,z0]],'stone',[-1,0,0],{tint:0xcfc3b5})
    a.face([[back,y1,z1-.24],[back,y0,z0-.24],[back,top,z0-.24],[back,top,z1-.24]],'brick',[1,0,0])
  }
  a.box((x+back)/2,top+.045,z,back-x+.14,.105,w+2*post+.18,'white',limestone)
  for(const xx of [x+.06,back-.06]){
    for(let i=0;i<=12;i++){
      const zz=z-(w+post)*.5+i*(w+post)/12
      a.beam([xx,top+.08,zz],[xx,top+.66,zz],.014,iron,4)
    }
    a.beam([xx,top+.64,z-(w+post)*.53],[xx,top+.64,z+(w+post)*.53],.029,ironBright,5)
  }
  const zx=-11.83,gate=18.35
  a.box(gate,-1.92,zx,.49,3.06,3.27,'stone',0xd2c3b8)
  a.face([[gate-.251,-3.31,zx-.47],[gate-.251,-3.31,zx+.47],[gate-.251,-1.69,zx+.47],[gate-.251,-1.69,zx-.47]],'door',[-1,0,0],{gain:.76})
  for(let n=0;n<4;n++)a.box(gate-.30-n*.13,-3.53-n*.061,zx,.29,.09,.98+n*.10,'stone',0xc4b8a8)
}

function lantern(a:Yard,x:number,z:number,y:number,scale:number){
  const at=(h:number)=>y+h*scale
  a.profile(x,z,[[at(-.32),.034*scale],[at(-.285),.086*scale],[at(-.24),.119*scale],[at(-.207),.154*scale],[at(-.177),.151*scale]],'white',iron,8,pi/8)
  const n=6,phase=pi/6,lower=a.ring(x,at(-.183),z,.147*scale,n,phase),upper=a.ring(x,at(.185),z,.238*scale,n,phase)
  for(let i=0;i<n;i++){
    const j=(i+1)%n,angle=phase+tau*(i+.5)/n
    a.face([lower[i],lower[j],upper[j],upper[i]],'lampglass',[Math.cos(angle),-.12,Math.sin(angle)],{lit:.91,tint:i%3===0?0xe5c391:i%3===1?0xffeee0:white})
    a.beam(lower[i],upper[i],.010*scale,iron,5)
  }
  const sections:U[]=[ [at(.181),.248*scale],[at(.200),.264*scale],[at(.233),.257*scale],[at(.249),.232*scale],[at(.285),.183*scale],[at(.322),.139*scale],[at(.381),.070*scale],[at(.405),.059*scale] ]
  a.profile(x,z,sections,'paint',0x7b7468,6,phase)
  a.profile(x,z,[[at(.385),.049*scale],[at(.414),.059*scale],[at(.444),.052*scale],[at(.461),.029*scale],[at(.504),.015*scale],[at(.525),.006*scale]],'white',bronze,8,phase)
}
function gasStandard(a:Yard,x:number,z:number,y:number,s:number){
  const base=ground(z)+.17
  a.box(x,base+.045,z,.36*s,.09*s,.36*s,'stone',0xd5bd99)
  const bands:U[]=[
    [base+.09*s,.157*s],[base+.125*s,.160*s],[base+.16*s,.143*s],[base+.20*s,.128*s],
    [base+.46*s,.119*s],[base+.60*s,.083*s],[base+.68*s,.074*s],[base+.70*s,.088*s],
    [base+.75*s,.085*s],[base+.785*s,.061*s],[y-.73*s,.047*s],[y-.65*s,.071*s],
    [y-.61*s,.069*s],[y-.56*s,.047*s],[y-.41*s,.044*s],[y-.37*s,.069*s],[y-.30*s,.042*s]
  ]
  a.profile(x,z,bands,'paint',0x686968,9,pi/9)
  for(let i=0;i<7;i++){
    const angle=tau*i/7
    a.beam([x+Math.cos(angle)*.115*s,base+.19*s,z+Math.sin(angle)*.115*s],[x+Math.cos(angle)*.092*s,base+.50*s,z+Math.sin(angle)*.092*s],.011*s,ironBright,4)
  }
  lantern(a,x,z,y,s)
}
function wallLight(a:Yard,x:number,z:number,y:number){
  a.box(x-.04,y+.09,z,.09,.28,.19,'white',0x756459)
  a.beam([x-.02,y+.16,z],[x-.36,y+.16,z],.025,ironBright,6)
  a.beam([x-.04,y-.04,z],[x-.31,y+.15,z],.019,iron,5)
  a.beam([x-.34,y+.17,z],[x-.34,y+.08,z],.017,bronze,4)
  lantern(a,x-.34,z,y-.03,.48)
}
function yardRail(a:Yard){
  const paths:U[][]=[[[4.63,-10.80],[4.63,-4.06],[4.88,-3.76],[4.88,-2.31]],[[4.61,-.92],[4.61,1.59],[4.94,2.08],[4.94,3.56],[4.60,4.03],[4.60,9.80]]]
  const he=(z:number)=>ground(z)+1.65
  for(const path of paths){
    for(let j=0;j<path.length;j++){
      const p=path[j]
      a.profile(p[0],p[1],[[ground(p[1])+.16,.068],[he(p[1])+.10,.047],[he(p[1])+.135,.069],[he(p[1])+.174,.049],[he(p[1])+.206,.029],[he(p[1])+.239,.004]],'white',ironBright,5,pi/4)
      if(!j)continue
      const prev=path[j-1],length=Math.hypot(p[0]-prev[0],p[1]-prev[1]),n=Math.max(2,Math.round(length/.267))
      for(const dy of [-.015,-.63]){
        a.beam([prev[0],he(prev[1])+dy,prev[1]],[p[0],he(p[1])+dy,p[1]],.024,iron,5)
      }
      for(let k=1;k<n;k++){
        const t=k/n,x=prev[0]+(p[0]-prev[0])*t,z=prev[1]+(p[1]-prev[1])*t,top=he(z)+.082+(k%3===0?.068:0)
        a.beam([x,ground(z)+.22,z],[x,top,z],.0137,iron,4)
        if(z< -7.0||z>5.70)continue
        const belt=a.ring(x,top-.012,z,.036,4,pi/4)
        for(let q=0;q<4;q++){
          const qq=(q+1)%4,ang=pi/4+tau*(q+.5)/4
          a.face([belt[q],belt[qq],[x,top+.062,z]],'white',[Math.cos(ang),.27,Math.sin(ang)],{tint:0x7f7974})
          a.face([belt[qq],belt[q],[x,top-.052,z]],'white',[Math.cos(ang),-.51,Math.sin(ang)],{tint:0x5e5d65})
        }
      }
    }
  }
  const x=4.59,z=.90,y=he(z)+.19
  for(const side of [-1,1])a.beam([x+.056,y-.24,z+side*.219],[x+.056,y+.079,z+side*.219],.022,ironBright,5)
  a.box(x+.06,y,z,.21,.30,.68,'paint',0x9f8e73)
  a.face([[x-.051,y-.113,z-.30],[x-.051,y-.113,z+.30],[x-.051,y+.113,z+.30],[x-.051,y+.113,z-.30]],'mewsSign',[-1,0,0],{lit:.31})
}
function trees(a:Yard){
  const plant=(x:number,z:number,seed:number,lean:V)=>{
    const rnd=random(seed)
    const twig=(start:V,dir:V,len:number,rad:number,depth:number,hand:number)=>{
      const angle=(rnd()-.5)*.35
      const end=add(start,mul(unit([dir[0]+angle*.32,dir[1],dir[2]-angle*.48]),len))
      a.beam(start,end,rad,depth>2?0x665a57:0x666169,depth>3?6:4,rad*(depth>2?.67:.46))
      if(depth===0)return
      const side=unit([Math.sin(hand*1.8+depth*.83),.23+rnd()*.24,Math.cos(hand*1.8+depth*.83)])
      twig(end,unit(add(mul(dir,.83),[.08*(rnd()-.5),.11+(rnd()-.5)*.23,.22*(rnd()-.5)])),len*(.61+rnd()*.12),rad*.64,depth-1,hand+.49)
      const fork=add(start,mul(sub(end,start),.66+rnd()*.27))
      twig(fork,unit(add(mul(dir,.49),mul(side,.91))),len*(.44+rnd()*.20),rad*.41,depth-1,hand+1.98)
    }
    const g=ground(z)+.12,root:V=[x,g,z]
    const branchRoot=add(root,mul(unit(lean),1.52))
    a.beam(root,branchRoot,.144,0x685e58,8,.105)
    twig(branchRoot,unit(add(lean,[.13,.17,-.04])),1.14,.100,4,.3)
    twig(add(root,mul(unit(lean),1.20)),unit([-.27,.73,seed%2?-.77:.76]),1.33,.070,4,1.9)
    twig(add(root,mul(unit(lean),1.39)),unit([.49,.67,seed%2?.66:-.62]),.98,.059,3,4.6)
    if(seed===341)twig(branchRoot,unit([-.17,.71,-.76]),1.57,.073,4,5.4)
    for(let i=0;i<4;i++){
      const angle=tau*i/4+.38
      a.beam([x,g+.39,z],[x+.33*Math.cos(angle),g+.007,z+.30*Math.sin(angle)],.066,0x685d57,5,.023)
    }
  }
  plant(5.93,-5.25,258,[-.09,1,-.06]);plant(5.42,3.22,341,[.13,1,.11])
}
function pavingAndCurbs(a:Yard){
  for(let i=0;i<11;i++)for(let j=0;j<28;j++){
    const x=3.57+i*1.66,xx=x+1.66,z=-32+j*2.07,zz=z+2.07
    const shade=.94+.032*Math.sin(i*5.7+j*.85)
    const damp=i>0&&i<4?0xf1ede6:0xf6f1ed
    a.face([[x,ground(z),z],[x,ground(zz),zz],[xx,ground(zz),zz],[xx,ground(z),z]],'cobble',[0,1,0],{tint:damp,gain:shade})
  }
  const nearX=(z:number)=>5.52+.23*Math.sin(z*.49)+.085*Math.sin(z*.81)
  for(let j=0;j<56;j++){
    const z=-25+j*.92,zz=z+.92,x=nearX(z),xx=nearX(zz),by=ground(z),ey=ground(zz)
    const nz=(z+zz)/2
    const gate=nz>-2.23&&nz<-.81
    const lip=gate?.07:.164
    a.face([[3.575,by+lip,z],[3.575,ey+lip,zz],[xx,ey+lip,zz],[x,by+lip,z]],'paving',[0,1,0],{gain:.91})
    a.face([[x,by,z],[xx,ey,zz],[xx,ey+lip,zz],[x,by+lip,z]],'stone',[1,0,0],{tint:0xd7c8b8})
    a.face([[x-.065,by+lip+.003,z+.008],[xx-.065,ey+lip+.003,zz-.008],[xx,ey+lip+.003,zz-.008],[x,by+lip+.003,z+.008]],'white',[0,1,0],{tint:0xb6a895})
    const farX=(z:number)=>9.56+.22*Math.sin(z*.53)+.12*Math.sin(z*.77)
    const f0=farX(z),f1=farX(zz),alley=nz>-8.18&&nz< -5.48,fl=alley?.03:.144
    a.face([[f0,by+fl,z],[f1,ey+fl,zz],[13.7,ey+fl,zz],[13.7,by+fl,z]],'paving',[0,1,0],{gain:.98})
    a.face([[f0,by,z],[f1,ey,zz],[f1,ey+fl,zz],[f0,by+fl,z]],'stone',[-1,0,0],{tint:0xe2d2bc})
  }
  for(const z of [-8.8,-3.35,.26,4.63]){
    const x=nearX(z)+.15,y=ground(z)+.008
    a.face([[x-.09,y,z-.23],[x-.09,y,z+.23],[x+.09,y,z+.23],[x+.09,y,z-.23]],'white',[0,1,0],{tint:0x514e52})
    for(let j=0;j<7;j++){
      const zc=z-.185+j*.061
      a.face([[x-.08,y+.021,zc-.010],[x-.08,y+.021,zc+.010],[x+.08,y+.021,zc+.010],[x+.08,y+.021,zc-.010]],'white',[0,1,0],{tint:0x938778})
    }
  }
  for(const z of [-1.62,1.38]){
    a.box(3.826,-2.149,z,.483,.120,1.932,'stone',0xd4beaa)
    a.box(3.779,-2.229,z,.385,.068,1.84,'white',0xa48b78)
  }
}
function pillarPost(a:Yard,x:number,z:number){
  const g=ground(z)+.035
  a.profile(x,z,[[g,.209],[g+.046,.222],[g+.118,.207],[g+.15,.174],[g+.31,.171]],'white',0x49494c,10,pi/10)
  a.profile(x,z,[[g+.28,.177],[g+.34,.181],[g+1.09,.171],[g+1.14,.185],[g+1.18,.190],[g+1.21,.182]],'paint',0xb86754,10,pi/10)
  a.profile(x,z,[[g+1.19,.177],[g+1.224,.214],[g+1.266,.214],[g+1.30,.174],[g+1.339,.115],[g+1.360,.047],[g+1.38,.029]],'paint',0x9c6454,10,pi/10)
  a.box(x-.172,g+.99,z,.035,.079,.178,'white',0x494348)
  a.box(x-.188,g+1.036,z,.053,.021,.199,'white',0xc68d6b)
  a.box(x-.178,g+.76,z,.025,.125,.105,'paint',0xdcc9a8)
  a.box(x-.176,g+.52,z,.016,.148,.066,'white',0xc3956e)
}
function cart(a:Yard){
  const x=9.07,z=-8.48,y=ground(z)+.035,angle=-.34,cc=Math.cos(angle),ss=Math.sin(angle)
  const local=(u:number,v:number,h:number):V=>[x+u*cc-v*ss,y+h,z+u*ss+v*cc]
  const wheelR=.28
  for(const side of [-1,1]){
    const u=side*.295
    for(let i=0;i<10;i++){
      const t=tau*i/10,r=tau*(i+1)/10
      const p=local(u,Math.cos(t)*wheelR,wheelR+Math.sin(t)*wheelR)
      const q=local(u,Math.cos(r)*wheelR,wheelR+Math.sin(r)*wheelR)
      a.beam(p,q,.025,0x716052,4)
      if(i%2===0)a.beam(local(u,0,wheelR),p,.011,0x9a765b,4)
    }
    a.beam(local(u,-.44,.34),local(u,1.04,.32),.032,0xad825f,5)
  }
  const box=(x0:number,x1:number,z0:number,z1:number,h0:number,h1:number,tint:number)=>{
    for(const u of [x0,x1])a.face([local(u,z0,h0),local(u,z1,h0),local(u,z1,h1),local(u,z0,h1)],'paint',[u<0?-cc:cc,0,u<0?-ss:ss],{tint})
    for(const v of [z0,z1])a.face([local(x0,v,h0),local(x1,v,h0),local(x1,v,h1),local(x0,v,h1)],'paint',[v<0?ss:-ss,0,v<0?-cc:cc],{tint})
    a.face([local(x0,z0,h1),local(x1,z0,h1),local(x1,z1,h1),local(x0,z1,h1)],'paint',[0,1,0],{tint})
  }
  box(-.26,.26,-.38,.44,.33,.393,0xb08d68)
  for(let k=0;k<3;k++){
    const yy=.397+k*.086
    box(-.28,-.247,-.382,.447,yy,yy+.066,0xb89672);box(.247,.28,-.382,.447,yy,yy+.066,0xa07c5e)
  }
  box(-.245,.246,-.375,-.34,.392,.638,0xb6926f)
  box(-.15,.09,-.21,.019,.396,.71,0xbda185)
  box(-.065,.21,.04,.23,.397,.58,0xa48765)
}
export function buildCourtyard():CourtyardArt {
  const {canvas,patches}=makeAtlas(),a=new Yard(patches)
  pavingAndCurbs(a)
  const town:House[]=[
    {x:12.08,l:-22.4,r:-17.72,e:.84,d:3.1,s:-1.1,ink:0xe6ccc1,stone:true,trade:'home',variety:1},
    {x:11.30,l:-17.57,r:-13.36,e:.59,d:3.3,s:-1.25,ink:0xeac4b0,stone:false,trade:'books',variety:3},
    {x:11.01,l:-13.33,r:-11.40,e:.76,d:3.1,s:-1.65,ink:0xf0d3c6,stone:true,trade:'home',variety:4},
    {x:10.48,l:-11.38,r:-8.28,e:1.28,d:3.85,s:-2.67,ink:0xffe0c2,stone:false,trade:'clock',variety:2},
    {x:10.80,l:-5.27,r:-2.39,e:.83,d:3.52,s:-2.5,ink:0xf8c8b0,stone:false,trade:'books',variety:0},
    {x:10.37,l:-2.27,r:.63,e:1.09,d:3.65,s:-1.40,ink:0xf1ddc9,stone:true,trade:'home',variety:1},
    {x:11.06,l:.68,r:4.05,e:1.26,d:3.43,s:-.84,ink:0xe6d6bc,stone:true,trade:'chemist',variety:5},
    {x:11.87,l:4.16,r:7.43,e:.74,d:3.30,s:-.67,ink:0xeec5af,stone:false,trade:'chemist',variety:4},
    {x:12.56,l:8.46,r:12.80,e:1.03,d:3.46,s:-.66,ink:0xe3d1c1,stone:true,trade:'home',variety:1},
    {x:13.04,l:12.88,r:16.65,e:.63,d:3.0,s:-.61,ink:0xd9beb5,stone:false,trade:'books',variety:3}
  ]
  town.forEach((h,i)=>{if(i>=3&&i<=7)house(a,h);else outerHouse(a,h)})
  archway(a);yardRail(a);trees(a)
  gasStandard(a,5.15,-3.03,.04,1)
  gasStandard(a,8.91,5.25,-.54,.73)
  wallLight(a,10.77,-5.14,-1.47)
  wallLight(a,10.48,-8.49,-1.46)
  pillarPost(a,6.64,1.98);cart(a)
  return a.finish(canvas)
}
