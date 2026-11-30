import {cartouche} from './insignia';
import type {Builder} from '../src/geometry'
import {random} from '../src/materials'

type Paint = CanvasRenderingContext2D
type Point = [number, number, number]
type XY = [number, number]

const pi=Math.PI, tau=pi*2
const pressFloor=-3.590
const plateInk='#282829', paper='#ead7ac', leafRed='#934436'
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

function stroke(c:Paint,points:XY[],color:string,width=1){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath()
  for(let i=0;i<points.length;i++)if(i)c.lineTo(...points[i]);else c.moveTo(...points[i])
  c.stroke()
}
function typeLine(c:Paint,txt:string,x:number,y:number,font:string,color:string,max?:number){
  c.font=font;c.fillStyle=color;c.textAlign='center'
  if(max)cartouche(c,txt,x,y,max);else cartouche(c,txt,x,y)
}
function printPaper(c:Paint,w:number,h:number,seed:number){
  const rand=random(seed),g=c.createLinearGradient(0,0,w*.88,h)
  g.addColorStop(0,'#c5ad81');g.addColorStop(.08,'#e6cfa1');g.addColorStop(.53,'#eeddb9');g.addColorStop(.91,'#e6d3ad');g.addColorStop(1,'#b89b6e');c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<9400;i++){
    c.fillStyle=rand()<.58?'rgba(106,77,46,.115)':'rgba(252,238,196,.19)'
    c.fillRect(rand()*w,rand()*h,.4+rand()*1.6,.5+rand()*1.3)
  }
}
function framedPrint(c:Paint,w:number,h:number){
  c.strokeStyle=plateInk;c.lineWidth=2;c.strokeRect(12,12,w-24,h-24)
  c.lineWidth=.8;c.strokeRect(16,16,w-32,h-32)
  for(const x of [23,w-23])for(const y of [23,h-23]){
    c.fillStyle=leafRed;c.beginPath();c.moveTo(x,y-3.8);c.lineTo(x+3.2,y);c.lineTo(x,y+3.8);c.lineTo(x-3.2,y);c.closePath();c.fill()
  }
}
function balloonBroadside(c:Paint,w:number,h:number){
  printPaper(c,w,h,1859);framedPrint(c,w,h)
  typeLine(c,'V E S P E R   G A R D E N S',w/2,42,'bold 13px Georgia, serif',plateInk)
  stroke(c,[[35,51],[w-35,51]],plateInk,1.3)
  typeLine(c,'THE GRAND',w/2,85,'bold 34px Georgia, serif',plateInk,w-48)
  typeLine(c,'ASCENT',w/2,137,'bold 60px Georgia, serif',leafRed,w-53)
  stroke(c,[[33,149],[w-33,149]],plateInk,1.4)
  const left=34,right=w-34,top=160,bottom=h-87,cx=w*.51,cy=top+74
  c.save();c.beginPath();c.rect(left,top,right-left,bottom-top);c.clip()
  c.fillStyle='#d9c397';c.fillRect(left,top,right-left,bottom-top)
  const rng=random(409)
  for(let i=0;i<105;i++){
    const yy=top+rng()*(bottom-top-8),xx=left+rng()*(right-left),len=7+rng()*38
    stroke(c,[[xx,yy],[xx+len*.46,yy-.4-rng()*.5],[xx+len,yy-.2]],'rgba(81,76,60,.38)',.6)
  }
  c.strokeStyle='#6e6a57';c.lineWidth=.9
  for(const [xx,yy,sc] of [[42,207,.8],[265,205,1],[65,301,.6],[235,295,.72],[260,260,.48]]){
    c.save();c.translate(xx,yy);c.scale(sc,sc)
    for(let row=0;row<7;row++){
      c.beginPath();c.moveTo(0,13+row*2)
      c.bezierCurveTo(11,13+row,14,6+row*2,23,8+row*1.7)
      c.bezierCurveTo(28,-7+row*2,43,-4+row*2,47,5+row*2)
      c.bezierCurveTo(63,3+row*2,67,12+row,83-row*3,11+row*1.2)
      c.stroke()
    }c.restore()
  }
  const skylineY=bottom-29
  for(let i=0;i<31;i++){
    const x=left+i*(right-left)/29-2,bw=7+rng()*10,high=6+rng()*17
    c.fillStyle=i%3?'#6d6752':'#5b594b';c.beginPath();c.moveTo(x,skylineY+21)
    c.lineTo(x,skylineY-high*.45);c.lineTo(x+bw*.46,skylineY-high);c.lineTo(x+bw,skylineY-high*.45);c.lineTo(x+bw,skylineY+21);c.fill()
    if(i%4===0)c.fillRect(x+bw*.73,skylineY-high*.9,2,high*.57)
    c.fillStyle='#c4ab80';for(let k=0;k<3;k++)c.fillRect(x+1+k*3.4,skylineY-high*.25,1.3,2.8)
  }
  for(let j=0;j<15;j++)stroke(c,[[left,skylineY+9+j*2],[left+35,skylineY+8+j*2],[right-65,skylineY+9+j*2],[right,skylineY+6+j*2]],'#77725b',.78)
  c.save();c.translate(cx,cy)
  const balloon=()=>{
    c.beginPath();c.moveTo(-10,85);c.bezierCurveTo(-17,67,-48,48,-58,18)
    c.bezierCurveTo(-72,-26,-45,-62,-4,-64);c.bezierCurveTo(36,-69,65,-39,64,1)
    c.bezierCurveTo(64,36,34,64,13,86);c.quadraticCurveTo(1,91,-10,85);c.closePath()
  }
  balloon();c.fillStyle='#d59b58';c.fill();c.save();c.clip()
  const g=c.createLinearGradient(-60,0,69,0);g.addColorStop(0,'#87603f');g.addColorStop(.28,'#e4b975');g.addColorStop(.58,'#dab078');g.addColorStop(1,'#8b6244')
  c.fillStyle=g;c.fillRect(-75,-75,150,175)
  for(let k=-5;k<6;k++){
    const a=k/6,b=(k+.56)/6
    c.beginPath();c.moveTo(-2,-64);c.bezierCurveTo(a*90,-43,a*78,23,a*43,62);c.quadraticCurveTo(a*15,82,2,89)
    c.bezierCurveTo(b*30,63,b*101,27,b*75,-25);c.quadraticCurveTo(b*47,-60,-2,-64)
    c.fillStyle=k%2?'#9e5140':'#cca068';c.fill()
  }
  for(let j=0;j<48;j++){
    const y=-62+j*3.3
    stroke(c,[[-67,y+2],[-40,y+4],[-16,y+5],[7,y+5],[31,y+4],[65,y-1]],'rgba(59,48,37,.57)',.55)
  }
  c.strokeStyle='#5b4b36';c.lineWidth=.72
  for(let k=-5;k<=5;k++){
    const t=k/5;c.beginPath();c.moveTo(-2,-65);c.bezierCurveTo(t*90,-42,t*83,27,t*40,61);c.quadraticCurveTo(t*16,82,2,89);c.stroke()
  }
  for(let row=0;row<8;row++){
    const y=-34+row*13
    for(let j=-5;j<5;j++){
      c.beginPath();c.moveTo(j*14+(row%2)*7,y);c.quadraticCurveTo(j*14+6+(row%2)*7,y+11,j*14+14+(row%2)*7,y);c.stroke()
    }
  }c.restore();balloon();c.strokeStyle='#3c362d';c.lineWidth=2.3;c.stroke()
  for(const x of [-36,-23,-11,10,24,35])stroke(c,[[x,69-Math.abs(x)*.33],[x*.45,98],[x*.19,107]],'#443c2c',.9)
  c.fillStyle='#755638';c.fillRect(-10,107,22,14);c.strokeStyle=plateInk;c.lineWidth=1;c.strokeRect(-10,107,22,14)
  for(let i=0;i<6;i++)stroke(c,[[-10+i*4,108],[-6+i*4,120]],'#bb9969',.75)
  stroke(c,[[-9,112],[11,112]],plateInk,.9);stroke(c,[[-9,116],[11,116]],plateInk,.9)
  c.restore();c.restore();c.strokeStyle=plateInk;c.lineWidth=1.1;c.strokeRect(left,top,right-left,bottom-top)
  typeLine(c,'A E R O N A U T I C A L   F Ê T E',w/2,h-65,'bold 12px Georgia, serif',plateInk,w-65)
  typeLine(c,'SATURDAY  ·  FIVE O’CLOCK',w/2,h-42,'bold 16px Georgia, serif',leafRed,w-58)
  typeLine(c,'Vesper Letterpress  ·  London',w/2,h-24,'italic 7px Georgia, serif',plateInk)
}
function mothProof(c:Paint,w:number,h:number){
  printPaper(c,w,h,555);framedPrint(c,w,h)
  typeLine(c,'PLATE  XIV',w/2,37,'12px Georgia, serif',leafRed)
  typeLine(c,'L E P I D O P T E R A',w/2,63,'bold 19px Georgia, serif',plateInk,w-49)
  stroke(c,[[28,74],[w-28,74]],plateInk,1)
  c.save();c.translate(w*.5,h*.51)
  const rng=random(6387)
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1)
    const wing=()=>{c.beginPath();c.moveTo(0,-10);c.bezierCurveTo(17,-40,58,-61,96,-66);c.bezierCurveTo(89,-37,67,-7,39,11)
      c.bezierCurveTo(52,15,61,37,62,51);c.quadraticCurveTo(54,45,48,48);c.quadraticCurveTo(44,41,37,45)
      c.quadraticCurveTo(29,39,24,39);c.quadraticCurveTo(8,29,0,3);c.closePath()}
    wing();c.fillStyle='#af8a60';c.fill();c.save();c.clip()
    for(let i=0;i<100;i++){
      const x=rng()*105,y=rng()*133-76
      stroke(c,[[x,y],[x-8,y+4.5],[x-12-rng()*9,y+8]],'#6b5441',.8)
    }
    for(const [x,y] of [[84,-60],[64,-41],[50,-28],[39,-13],[53,10],[54,42],[35,39],[27,22]]){
      c.strokeStyle='#43382d';c.lineWidth=1.3;c.beginPath();c.moveTo(1,-4);c.quadraticCurveTo(x*.55,y*.33,x,y);c.stroke()
    }
    c.strokeStyle='#4c4033';c.lineWidth=7;c.beginPath();c.moveTo(18,-39);c.quadraticCurveTo(44,-28,75,-38);c.stroke()
    for(const [xx,yy,rx,ry]of [[53,-32,10,8],[31,18,8,6]]){
      c.fillStyle=leafRed;c.beginPath();c.ellipse(xx,yy,rx,ry,-.36,0,tau);c.fill()
      c.fillStyle='#4d4130';c.beginPath();c.ellipse(xx-1,yy,rx*.6,ry*.59,-.36,0,tau);c.fill()
      c.fillStyle='#e9d6ac';c.beginPath();c.ellipse(xx-2,yy-1,rx*.28,ry*.25,-.36,0,tau);c.fill()
    }
    c.restore();wing();c.lineWidth=1.9;c.strokeStyle=plateInk;c.stroke();c.restore()
  }
  c.fillStyle=plateInk;c.beginPath();c.ellipse(0,2,5.1,24,0,0,tau);c.fill()
  for(let i=0;i<9;i++)stroke(c,[[-3,-13+i*4],[3,-12+i*4]],'#b4966e',.7)
  for(const sign of [-1,1]){c.beginPath();c.moveTo(0,-17);c.quadraticCurveTo(sign*6,-37,sign*18,-39);c.strokeStyle=plateInk;c.lineWidth=1.2;c.stroke()}
  c.restore()
  typeLine(c,'Sphinx ligustri',w/2,h-57,'italic 23px Georgia, serif',plateInk,w-46)
  typeLine(c,'NATURAL HISTORY SERIES',w/2,h-31,'bold 8px Georgia, serif',leafRed,w-46)
}
function typeSpecimen(c:Paint,w:number,h:number){
  printPaper(c,w,h,667);framedPrint(c,w,h)
  typeLine(c,'T Y P E   F O U N D R Y',w/2,37,'bold 13px Georgia, serif',plateInk,w-35)
  typeLine(c,'VESPER',w/2,80,'bold 44px Georgia, serif',leafRed,w-42)
  stroke(c,[[24,90],[w-24,90]],plateInk,1.5)
  typeLine(c,'Rr',w/2,192,'bold 113px Georgia, serif',plateInk,w-46)
  stroke(c,[[29,207],[w-29,207]],leafRed,1.3);stroke(c,[[35,211],[w-35,211]],leafRed,.6)
  for(const [i,s]of ['A B C D E F G H','I J K L M N O P','Q R S T U V W','X Y Z & Æ'].entries()){
    typeLine(c,s,w/2,240+i*25,'bold 16px Georgia, serif',i===3?leafRed:plateInk,w-38)
  }
  typeLine(c,'Ornamental Roman',w/2,h-38,'italic 15px Georgia, serif',plateInk,w-50)
  typeLine(c,'SERIES IV  ·  36 POINT',w/2,h-22,'8px Georgia, serif',leafRed,w-50)
}

export function printSurfaces(a:Builder):void{
  const named=(key:string,color:string,spec:number)=>{
    const m=a.material(key,{color,roughness:1-spec*.62,metalness:spec>.62?.38:.035})
    m.userData.spec=spec;return m
  }
  for(const [key,color,spec] of [
    ['printIron','#403e47',.48],['printBlack','#302b39',.52],['printIronEdge','#726b73',.61],['printOxblood','#924239',.41],
    ['printSteel','#aca9ad',.72],['printLead','#827c85',.57],['printBrass','#b38a51',.68],['printGold','#d6ad6c',.77],
    ['printInk','#222128',.56],['printCalf','#55433c',.33],['printOak','#946846',.31],['printWalnut','#644934',.34],
    ['printPaper','#d8c4a0',.12],['printStone','#635c55',.30],['printSmoke','#716458',.14],['printPlaster','#b49a75',.13],
    ['printRust','#a27b5e',.19],['printEnd','#b18c64',.12],['printCutSteel','#898590',.30],
    ['printBookClaret','#833b46',.19],['printBookIndigo','#4d4c70',.19],['printTwine','#b8a38a',.15]
  ] as [string,string,number][])named(key,color,spec)
  const wood=(key:string,base:string,veins:string[],seed:number)=>{
    const mat=a.canvasMat(key,256,144,(c,w,h)=>{
      const rng=random(seed);c.fillStyle=base;c.fillRect(0,0,w,h)
      for(let k=0;k<350;k++){const y=rng()*h,x=rng()*w; c.beginPath();c.moveTo(-4,y);c.bezierCurveTo(x*.6,y+2,x,y-4,x+24,y+rng()*3-1.5);c.bezierCurveTo(x+50,y+2,x+70,y+.7,w+5,y-1)
        c.strokeStyle=veins[k%veins.length];c.lineWidth=.36+rng()*1.25;c.globalAlpha=.15+rng()*.28;c.stroke()}c.globalAlpha=1
    });mat.userData.spec=.29;return mat
  }
  const benchWood=wood('printBenchWood','#866348',['#5c4537','#ad865d','#7d5640'],280)
  const beech=wood('printBeech','#a37d55',['#7c573e','#c69f6e','#927147'],813)
  const panel=wood('printWallBoards','#6c6252',['#524b41','#927e61','#615646'],563)
  a.mats.set('panelwood',panel);a.mats.set('woodgrain',benchWood);a.mats.set('oak',beech)
  a.mats.set('plaster',a.mats.get('printPlaster')!);a.mats.set('plasterDark',a.mats.get('printSmoke')!)
  a.mats.set('silk',a.canvasMat('printLimeBrick',768,704,(c,w,h)=>{
    const rng=random(57118)
    c.fillStyle='#a38866';c.fillRect(0,0,w,h)
    const brick=['#9f7053','#a8795a','#a97757','#aa7e5f','#a98265','#98705a','#bc9371','#ae8365']
    for(let row=0;row<35;row++)for(let k=-1;k<21;k++){
      const x=k*43+(row%2)*21.5,y=row*21.2;const margin=.8+rng()*.7
      const tone=brick[(rng()*brick.length)|0];c.fillStyle=tone;c.fillRect(x+margin,y+margin,43-margin-1,21.2-margin-1)
      c.fillStyle='rgba(225,202,157,.26)';c.fillRect(x+2,y+1.5,38,1.1)
      c.fillStyle='rgba(63,52,45,.21)';c.fillRect(x+2,y+19.7,39,1.4)
      for(let j=0;j<7;j++){c.fillStyle=j%2?'rgba(219,192,143,.21)':'rgba(81,65,48,.17)';c.fillRect(x+2+rng()*38,y+2+rng()*15,1+rng()*5,.7+rng()*1.9)}
    }
    for(let j=0;j<130;j++){
      const px=rng()*w,py=rng()*h,rad=17+rng()*80
      const g=c.createRadialGradient(px,py,0,px,py,rad)
      g.addColorStop(0,'rgba(208,183,141,'+(.12+rng()*.40)+')');g.addColorStop(1,'rgba(210,181,138,0)')
      c.fillStyle=g;c.fillRect(px-rad,py-rad,rad*2,rad*2)
    }
    const soot=c.createLinearGradient(0,0,0,h);soot.addColorStop(0,'rgba(54,48,43,.37)');soot.addColorStop(.25,'rgba(54,48,43,0)');soot.addColorStop(.78,'rgba(68,50,38,.08)');soot.addColorStop(1,'rgba(53,42,36,.35)');c.fillStyle=soot;c.fillRect(0,0,w,h)
  }))
  a.mats.set('parquet',a.canvasMat('printFloor',640,640,(c,w,h)=>{
    const rng=random(1820);c.fillStyle='#4d4134';c.fillRect(0,0,w,h)
    const shades=['#8b775b','#9b8060','#7c6a53','#8d7459','#a28a67','#806f57']
    for(let b=0;b<16;b++){
      const x=b*w/16,st=(b%3)*83-250
      for(let k=0;k<4;k++){
        const y=st+k*252,bw=w/16-1.5;c.fillStyle=shades[(rng()*shades.length)|0];c.fillRect(x+1,y+1.1,bw,250)
        for(let j=0;j<25;j++){const u=x+2+rng()*(bw-4);c.strokeStyle=j%3?'rgba(73,56,45,.21)':'rgba(201,171,123,.31)';c.lineWidth=.65;c.beginPath();c.moveTo(u,y+2);c.bezierCurveTo(u+1,y+76,u-2,y+166,u+.4,y+247);c.stroke()}
        c.fillStyle='#514a3d';for(const n of [5,bw-4]){c.fillRect(x+n,y+4,1.9,2);c.fillRect(x+n,y+246,1.9,2)}
      }
    }
    for(const [xx,yy,rad]of [[.22,.28,37],[.71,.34,23],[.26,.77,29]]){
      for(let i=0;i<90;i++){const r=Math.sqrt(rng())*rad,t=rng()*tau;c.fillStyle='rgba(47,39,38,'+(.10+rng()*.29)+')';c.beginPath();c.ellipse(xx*w+Math.cos(t)*r*1.45,yy*h+Math.sin(t)*r,rng()*4+.4,rng()*2.4+.3,t,0,tau);c.fill()}
    }
  }))
  a.canvasMat('printBalloon',384,492,balloonBroadside);a.canvasMat('printMoth',248,330,mothProof);a.canvasMat('printTypePoster',256,364,typeSpecimen)
  a.canvasMat('printTypeFaces',384,320,(c,w,h)=>{
    c.fillStyle='#705f52';c.fillRect(0,0,w,h)
    const cw=48,ch=53
    for(let i=0;i<alphabet.length;i++){
      const col=i%8,row=i/8|0,x=col*cw,y=row*ch
      c.fillStyle='#514c46';c.fillRect(x+1,y+1,cw-2,ch-2)
      c.strokeStyle='#a8997f';c.lineWidth=1;c.strokeRect(x+3.5,y+3.5,cw-7,ch-7)
      c.save();c.translate(x+cw*.5,y);c.scale(-1,1)
      typeLine(c,alphabet[i],.8,42,'bold 39px Georgia, serif','#302f2c',cw-8)
      typeLine(c,alphabet[i],0,40,'bold 39px Georgia, serif','#d1c3a5',cw-8);c.restore()
    }
  })
  a.canvasMat('printSign',448,92,(c,w,h)=>{
    c.fillStyle='#4b3e37';c.fillRect(0,0,w,h)
    c.strokeStyle='#b39568';c.lineWidth=1.4;c.strokeRect(5.5,5.5,w-11,h-11);c.lineWidth=.8;c.strokeRect(9.5,9.5,w-19,h-19)
    typeLine(c,'V E S P E R   P R I N T I N G   W O R K S',w/2,50,'bold 23px Georgia, serif','#e3c79b',w-42)
    typeLine(c,'LETTERPRESS     ·     COPPERPLATE     ·     BOOKBINDING',w/2,70,'9px Georgia, serif','#c4a780',w-40)
  })
  a.canvasMat('printCastMark',272,64,(c,w,h)=>{
    c.fillStyle='#733f37';c.fillRect(0,0,w,h);c.strokeStyle='#cfa266';c.lineWidth=1.5;c.strokeRect(3,3,w-6,h-6)
    typeLine(c,'A L B I O N',w/2,35,'bold 25px Georgia, serif','#e6c28a');typeLine(c,'V E S P E R   ·   1 8 6 4',w/2,51,'8px Georgia, serif','#e1bd82')
  })
  const glass=a.material('printGlass',{color:'#f3d4a0',emissive:'#efbf80',emissiveIntensity:1.15});glass.userData.glow=.35
}

function placed(a:Builder,at:Point,ry:number,build:()=>void,rx=0,rz=0){
  const first=a.parts.length
  build()
  const transform=new a.T.Matrix4().makeRotationFromEuler(new a.T.Euler(rx,ry,rz))
  transform.setPosition(...at)
  for(let i=first;i<a.parts.length;i++)a.parts[i].m.premultiply(transform)
}
function relief(a:Builder,s:InstanceType<Builder['T']['Shape']>,z:number,thickness:number,mat:string,bevel=0){
  const geometry=new a.T.ExtrudeGeometry(s,{depth:thickness,steps:1,curveSegments:5,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1})
  a.add(geometry,mat,new a.T.Matrix4().makeTranslation(0,0,z),true)
}
function ring(a:Builder,p:Point,outer:number,wire:number,mat:string,rx=0,ry=0){
  a.torus(...p,outer,wire,mat,rx,ry)
}
function oilRod(a:Builder,pts:Point[],r:number,material:string,n=8){
  const path=new a.T.CatmullRomCurve3(pts.map(p=>new a.T.Vector3(...p)))
  const segments=Math.max(7,pts.length*3),tube=new a.T.TubeGeometry(path,segments,r,n,false)
  const positions=Array.from(tube.attributes.position.array),normals=Array.from(tube.attributes.normal.array)
  const uv=Array.from(tube.attributes.uv.array),triangles=Array.from(tube.index!.array)
  const v=new a.T.Vector3(),edgeA=new a.T.Vector3(),edgeB=new a.T.Vector3()
  for(const end of [0,1]){
    const center=path.getPointAt(end),normal=path.getTangentAt(end).multiplyScalar(end?1:-1)
    const ringStart=end*segments*(n+1),cap=positions.length/3
    positions.push(...center.toArray());normals.push(...normal.toArray());uv.push(.5,.5)
    for(let j=0;j<n;j++){
      v.fromBufferAttribute(tube.attributes.position,ringStart+j)
      positions.push(...v.toArray());normals.push(...normal.toArray());uv.push(.5+.5*Math.cos(tau*j/n),.5+.5*Math.sin(tau*j/n))
      edgeA.copy(v).sub(center);edgeB.fromBufferAttribute(tube.attributes.position,ringStart+j+1).sub(center)
      const next=cap+1+(j+1)%n
      if(edgeA.cross(edgeB).dot(normal)>0)triangles.push(cap,cap+1+j,next)
      else triangles.push(cap,next,cap+1+j)
    }
  }
  tube.setAttribute('position',new a.T.Float32BufferAttribute(positions,3));tube.setAttribute('normal',new a.T.Float32BufferAttribute(normals,3))
  tube.setAttribute('uv',new a.T.Float32BufferAttribute(uv,2));tube.setIndex(triangles)
  a.add(tube,material,new a.T.Matrix4(),true)
}
function arch(a:Builder){
  const s=new a.T.Shape()
  s.moveTo(-.99,1.42);s.quadraticCurveTo(-1.17,1.54,-1.14,1.72)
  s.bezierCurveTo(-1.04,1.96,-1.17,2.42,-1.105,2.85)
  s.bezierCurveTo(-1.075,3.20,-.974,3.42,-.732,3.54)
  s.bezierCurveTo(-.56,3.63,-.24,3.64,-.145,3.75)
  s.quadraticCurveTo(0,3.865,.145,3.75)
  s.bezierCurveTo(.24,3.64,.56,3.63,.732,3.54)
  s.bezierCurveTo(.974,3.42,1.075,3.20,1.105,2.85)
  s.bezierCurveTo(1.17,2.42,1.04,1.96,1.14,1.72)
  s.quadraticCurveTo(1.17,1.54,.99,1.42);s.lineTo(-.99,1.42);s.closePath()
  const h=new a.T.Path()
  h.moveTo(-.747,1.685);h.lineTo(.747,1.685);h.quadraticCurveTo(.795,1.70,.79,1.83)
  h.lineTo(.79,2.73);h.quadraticCurveTo(.792,2.986,.609,3.063)
  h.bezierCurveTo(.31,3.18,-.31,3.18,-.609,3.063)
  h.quadraticCurveTo(-.792,2.986,-.79,2.73);h.lineTo(-.79,1.83);h.quadraticCurveTo(-.795,1.70,-.747,1.685);h.closePath()
  s.holes.push(h)
  return s
}
function foundryFoot(a:Builder){
  const s=new a.T.Shape()
  s.moveTo(-.77,.083);s.lineTo(-.37,.083);s.quadraticCurveTo(-.27,.39,-.20,.58)
  s.quadraticCurveTo(-.04,.83,.14,.57);s.lineTo(.41,.083);s.lineTo(.82,.083)
  s.lineTo(.83,.168);s.quadraticCurveTo(.64,.30,.62,.57)
  s.lineTo(.51,1.15);s.quadraticCurveTo(.51,1.24,.65,1.30);s.lineTo(.65,1.415)
  s.lineTo(-.57,1.415);s.lineTo(-.59,1.3);s.quadraticCurveTo(-.45,1.24,-.49,1.10)
  s.lineTo(-.595,.502);s.quadraticCurveTo(-.616,.272,-.77,.164);s.closePath()
  const hole=new a.T.Path();hole.moveTo(-.35,1.12);hole.lineTo(.33,1.12);hole.quadraticCurveTo(.415,1.005,.30,.90)
  hole.lineTo(.16,.78);hole.quadraticCurveTo(.02,.848,-.12,.78);hole.lineTo(-.30,.904);hole.quadraticCurveTo(-.409,1.02,-.35,1.12);hole.closePath();s.holes.push(hole)
  relief(a,s,-.067,.138,'printIron',.024)
}
function AlbionPress(a:Builder){
  placed(a,[-1.11,pressFloor,-2.08],-.285,()=>{
    for(const sign of [-1,1]){
      placed(a,[sign*.688,0,0],pi/2,()=>foundryFoot(a))
      for(const v of [-.60,.61]){
        a.box(sign*.686,.097,v,.31,.111,.338,'printBlack')
        a.box(sign*.686,.055,v,.37,.077,.370,'printIronEdge')
        for(const end of [-1,1])a.cyl(sign*.686+end*.115,.106,v,.030,.032,.034,'printSteel',7)
      }
      a.box(sign*.455,1.382,.399,.115,.142,2.49,'printIron')
      a.box(sign*.455,1.464,.399,.074,.040,2.49,'printSteel')
      for(const v of [-.50,1.31]){
        a.rod([sign*.66,.97,.18],[sign*.45,1.375,v],.058,'printIronEdge',.047,8)
      }
    }
    a.box(0,1.283,.028,1.72,.171,1.04,'printIron')
    a.rod([-.68,.539,-.43],[.68,.539,-.43],.055,'printIron',.055,10)
    a.rod([-.68,1.079,.44],[.68,1.079,.44],.053,'printIronEdge',.053,10)
    relief(a,arch(a),-.235,.480,'printIron',.029)
    for(const side of [-1,1]){
      const points:Point[]=[[side*1.03,1.62,.275],[side*.99,1.87,.279],[side*1.022,2.48,.278],
        [side*.943,2.99,.278],[side*.81,3.27,.278],[side*.57,3.41,.278],[side*.29,3.49,.278]]
      oilRod(a,points,.024,'printIronEdge')
      oilRod(a,[[side*.839,1.72,.269],[side*.844,2.16,.269],[side*.844,2.69,.269],[side*.773,2.97,.269],[side*.638,3.09,.269]],.014,'printBrass',6)
      for(const h of [1.68,2.04,2.57,2.94,3.21]){
        const x=side*(h>3.12?.85:h>2.89?.97:1.00)
        a.cyl(x,h,.284,.043,.048,.032,'printBlack',10,pi/2)
        a.cyl(x,h,.309,.029,.029,.023,'printSteel',6,pi/2)
      }
      a.cyl(side*.649,2.716,.007,.024,.024,.683,'printSteel',10)
      a.lathe(side*.649,2.243,.007,[[.053,0],[.058,.035],[.050,.066],[.047,.168],[.060,.182],[.060,.202],[.045,.214]],'printIronEdge',12)
      a.rod([side*.649,2.323,0],[side*.53,2.281,.066],.037,'printIron')
    }
    a.lathe(0,3.746,0,[[.123,0],[.165,.038],[.171,.074],[.131,.093],[.105,.13],[.099,.209],[.14,.234],[.14,.260],[.083,.279],[.082,.321],[0,.321]],'printIron',18)
    a.ball(0,4.170,0,.181,.161,.172,'printIron',18)
    a.cyl(0,4.304,0,.059,.072,.043,'printBrass',12)
    a.ball(0,4.35,0,.042,.046,.042,'printSteel',10)
    a.box(0,3.403,.277,.785,.184,.040,'printOxblood')
    a.box(0,3.402,.301,.747,.148,.012,'printCastMark')
    for(const sign of [-1,1])a.ball(sign*.358,3.405,.312,.014,.014,.009,'printGold',7)
    a.cyl(0,2.961,0,.085,.085,.395,'printSteel',16)
    a.lathe(0,2.953,0,[[.11,0],[.153,.035],[.15,.077],[.115,.091],[.113,.179],[.155,.201],[.15,.237],[.10,.25]],'printIron',16)
    for(const sign of [-1,1]){
      const z=sign*.087
      a.rod([0,3.095,z],[.157,2.812,z],.048,'printIronEdge',.061,10)
      a.rod([.157,2.812,z],[.003,2.535,z],.061,'printIron',.048,10)
      a.cyl(.155,2.812,z+sign*.018,.079,.079,.060,'printBrass',13,pi/2)
    }
    a.lathe(0,2.375,0,[[.148,0],[.170,.032],[.146,.063],[.086,.097],[.078,.148],[.089,.167],[.077,.189],[0,.189]],'printIronEdge',14)
    a.box(0,2.317,0,1.38,.127,.891,'printIron')
    a.box(0,2.244,0,1.431,.039,.934,'printSteel');a.box(0,2.215,0,1.404,.021,.910,'printBlack')
    for(const sx of [-1,1])for(const sz of [-1,1])a.rod([sx*.085,2.489,sz*.062],[sx*.627,2.370,sz*.347],.058,'printIron',.039,8)
    a.cyl(.150,2.82,.185,.094,.098,.241,'printIronEdge',16,pi/2)
    a.cyl(.150,2.82,.328,.073,.068,.048,'printBrass',14,pi/2)
    const lever:Point[]=[[.151,2.82,.351],[.342,2.815,.41],[.562,2.735,.477],[.875,2.575,.506],[1.192,2.493,.572],[1.408,2.469,.626]]
    oilRod(a,lever,.037,'printIronEdge',10);a.rod(lever[lever.length-2],lever[lever.length-1],.040,'printBrass',.038,9)
    a.rod([1.365,2.474,.615],[1.647,2.437,.693],.051,'printWalnut',.068,11)
    a.ball(1.651,2.436,.696,.068,.066,.066,'printWalnut',12)

    a.box(0,1.515,.44,1.501,.102,1.78,'printIron')
    a.box(0,1.571,.437,1.522,.023,1.815,'printSteel')
    a.box(0,1.602,.383,1.439,.041,1.555,'printCalf')
    for(const s of [-1,1]){
      a.box(s*.668,1.644,.399,.037,.047,1.476,'printIronEdge')
      a.box(0,1.645,.397+s*.717,1.373,.045,.038,'printIronEdge')
    }
    a.box(0,1.639,.479,1.275,.040,1.107,'printLead')
    a.box(-.064,1.667,.651,.785,.008,.878,'printPaper',0,.045)
    a.mesh(new a.T.PlaneGeometry(.737,.818),'printBalloon',-.064,1.674,.65,-pi/2,0,.045)
    for(const s of [-1,1]){
      a.box(s*.705,1.647,1.309,.056,.068,.199,'printBrass')
      a.rod([s*.605,1.643,1.30],[s*.605,1.784,1.524],.025,'printBeech',.025,6)
    }
    a.box(0,1.779,1.52,1.256,.045,.062,'printBeech')
    a.cyl(0,1.241,.720,.083,.083,2.266,'printSteel',14,0,0,pi/2)
    a.cyl(.02,1.24,.719,.147,.146,.68,'printWalnut',16,0,0,pi/2)
    for(const s of [-1,1]){
      a.box(s*.785,1.249,.72,.177,.209,.224,'printIronEdge')
      a.cyl(s*.905,1.24,.719,.134,.135,.070,'printIron',14,0,0,pi/2)
    }
    const wx=1.180,wy=1.236,wz=.72,wr=.428
    ring(a,[wx,wy,wz],wr,.033,'printIron',0,pi/2)
    ring(a,[wx+.019,wy,wz],wr,.012,'printIronEdge',0,pi/2)
    a.cyl(wx,wy,wz,.081,.09,.157,'printIronEdge',16,0,0,pi/2)
    a.cyl(wx+.091,wy,wz,.058,.064,.033,'printBrass',8,0,0,pi/2)
    for(let i=0;i<6;i++){
      const t=i*tau/6+.23
      const spokes:Point[]=[[wx,wy+Math.sin(t)*.062,wz+Math.cos(t)*.062],[wx+.008,wy+Math.sin(t+.14)*.221,wz+Math.cos(t+.14)*.221],[wx,wy+Math.sin(t)*wr,wz+Math.cos(t)*wr]]
      oilRod(a,spokes,.021,'printIronEdge',7)
    }
    const handleY=wy+.275,handleZ=wz+.314
    a.rod([wx,handleY,handleZ],[wx+.28,handleY,handleZ],.020,'printSteel')
    a.cyl(wx+.17,handleY,handleZ,.042,.037,.157,'printWalnut',12,0,0,pi/2);a.ball(wx+.267,handleY,handleZ,.041,.044,.044,'printWalnut',9)
  })
}

function movableType(a:Builder,sorts:{x:number;y:number;z:number;w:number;h:number;d:number;glyph:number;angle:number}[]){
  const position:number[]=[],normal:number[]=[],texture:number[]=[],indices:number[]=[]
  const cube=new a.T.BoxGeometry(1,1,1),p=cube.attributes.position,n=cube.attributes.normal,uv=cube.attributes.uv
  for(const piece of sorts){
    const base=position.length/3,cs=Math.cos(piece.angle),sn=Math.sin(piece.angle),col=piece.glyph%8,row=piece.glyph/8|0
    for(let j=0;j<p.count;j++){
      const x=p.getX(j)*piece.w,z=p.getZ(j)*piece.d
      position.push(piece.x+cs*x+sn*z,piece.y+p.getY(j)*piece.h,piece.z-sn*x+cs*z)
      normal.push(cs*n.getX(j)+sn*n.getZ(j),n.getY(j),-sn*n.getX(j)+cs*n.getZ(j))
      if(n.getY(j)>.9)texture.push((col*48+2+uv.getX(j)*44)/384,1-(row*53+2+(1-uv.getY(j))*49)/320)
      else texture.push(.17,.036)
    }
    for(let j=0;j<cube.index!.count;j++)indices.push(base+cube.index!.getX(j))
  }
  const geo=new a.T.BufferGeometry();geo.setAttribute('position',new a.T.Float32BufferAttribute(position,3));geo.setAttribute('normal',new a.T.Float32BufferAttribute(normal,3));geo.setAttribute('uv',new a.T.Float32BufferAttribute(texture,2));geo.setIndex(indices)
  a.add(geo,'printTypeFaces',new a.T.Matrix4(),true)
}
function deskLamp(a:Builder){
  placed(a,[2.49,-2.224,-2.42],0,()=>{
    a.lathe(.07,0,-.39,[[0,0],[.155,0],[.165,.017],[.155,.041],[.122,.055],[.104,.086],[.076,.092],[.065,.13],[.045,.147],[.039,.201],[.050,.21]],'printBrass',17)
    a.lathe(.07,.193,-.39,[[.039,0],[.050,.023],[.044,.057],[.031,.099],[.027,.836],[.053,.86],[.052,.888],[.036,.908]],'printIron',13)
    oilRod(a,[[.07,1.06,-.39],[.065,1.11,-.30],[.025,1.10,-.15],[0,1.09,0]],.026,'printBrass');a.lathe(0,1.09,0,[[.031,0],[.070,.021],[.075,.062],[.055,.082],[.041,.133],[.032,.149]],'printBrass',13)
    a.lathe(0,1.216,0,[[.033,0],[.074,.01],[.126,.054],[.141,.114],[.136,.167],[.107,.226],[.074,.255],[.063,.285],[.065,.298]],'printGlass',18)
    a.torus(0,1.516,0,.066,.007,'printBrass',pi/2)
  })
}
function typeCabinet(a:Builder){
  placed(a,[1.78,pressFloor,-2.17],-.055,()=>{
    const width=2.02
    a.box(0,.083,0,width+.093,.166,.981,'printWalnut');a.box(0,.194,0,width+.05,.078,.949,'printBeech')
    a.box(0,.813,0,width-.075,1.245,.873,'printBenchWood')
    for(const s of [-1,1]){a.box(s*(width*.5-.027),.856,.012,.087,1.327,.936,'printWalnut');a.box(s*.967,.885,.477,.035,1.196,.032,'printBeech')}
    a.box(0,.854,.437,.052,1.275,.062,'printWalnut')
    for(let j=0;j<8;j++)for(let side=0;side<2;side++){
      const x=side?.48:-.48,h=.296+j*.147,open=j===5&&side===0?.082:0
      a.box(x,h,.442+open,.882,.124,.078+open,'printBenchWood')
      a.box(x,h-.004,.486+open,.83,.086,.014,'printBeech')
      a.box(x-.145,h,.500+open,.146,.042,.014,'printBrass')
      a.box(x-.145,h,.512+open,.103,.023,.005,'printPaper')
      for(const s of [-1,1])a.rod([x+.138+s*.072,h+.013,.503+open],[x+.138+s*.072,h-.008,.544+open],.012,'printBrass',.012,6)
      a.rod([x+.066,h-.009,.544+open],[x+.210,h-.009,.544+open],.013,'printBlack',.013,6)
    }
    a.box(0,1.372,0,width+.10,.115,1.014,'printBenchWood');a.box(0,1.443,0,width+.132,.039,1.035,'printBeech')
    placed(a,[-.089,1.683,-.038],0,()=>{
      a.box(0,-.026,0,1.79,.058,.891,'printBenchWood')
      for(const s of [-1,1]){
        a.box(s*.890,.037,0,.052,.095,.951,'printBeech')
        a.box(0,.043,s*.461,1.825,.106,.051,'printBeech')
      }
      const rng=random(733),pieces:Parameters<typeof movableType>[1]=[]
      const rows=[[1,1,1,1,1,1,1,1],[1.4,1,1,1.3,1,.8,.8],[1,1,.8,.9,1,1,1,.9],[1.6,1.3,1,1,1,.75,.7]]
      for(let row=0;row<4;row++){
        const z=-.428+row*.215,total=rows[row].reduce((a,b)=>a+b,0)
        if(row)a.box(0,.036,z-.003,1.72,.077,.025,'printWalnut')
        let start=-.858
        for(let col=0;col<rows[row].length;col++){
          const w=1.716*rows[row][col]/total
          if(col)a.box(start,.039,z+.101,.023,.083,.201,'printBeech')
          const nx=Math.max(2,Math.min(4,Math.floor((w-.025)/.044)))
          for(let line=0;line<2;line++)for(let letter=0;letter<nx;letter++){
            if(rng()<.19)continue
            const u=start+.021+(w-.044)*(letter+.5)/nx
            pieces.push({x:u,y:.028+rng()*.012,z:z+.047+line*.076+(rng()-.5)*.009,w:.032+rng()*.006,h:.054,d:.059+rng()*.009,glyph:(row*8+col)%36,angle:(rng()-.5)*.12})
          }
          start+=w
        }
      }
      const cast=a.cast;a.cast=0;movableType(a,pieces);a.cast=cast
    },.44)
    for(const side of [-1,1])a.rod([side*.72,1.46,-.43],[side*.72,1.816,-.38],.032,'printIron',.028,8)
    a.box(.17,1.486,.483,1.36,.024,.102,'printBlack')
    a.box(.17,1.506,.442,1.36,.036,.016,'printSteel')
  })
  a.box(2.56,-2.264,-2.91,.66,.078,.571,'printBeech')
  for(const x of [2.36,2.77])a.rod([x,-2.53,-3.255],[x,-2.28,-2.72],.040,'printIronEdge',.042,7)
  deskLamp(a)
}

function framed(a:Builder,x:number,y:number,z:number,w:number,h:number,face:string,rotation=0){
  placed(a,[x,y,z],rotation,()=>{
    a.box(0,0,0,w+.096,h+.096,.048,'printWalnut')
    a.box(0,0,.028,w+.055,h+.055,.018,'printPaper')
    a.mesh(new a.T.PlaneGeometry(w,h),face,0,0,.040)
    for(const s of [-1,1]){
      a.box(s*(w/2+.046),0,.033,.062,h+.149,.064,'printBlack')
      a.box(0,s*(h/2+.045),.033,w+.148,.061,.065,'printBlack')
      a.box(s*(w/2+.018),0,.071,.010,h+.05,.010,'printBrass')
      a.box(0,s*(h/2+.019),.071,w+.042,.010,.010,'printBrass')
    }
  })
}
function looseSheet(a:Builder,x:number,y:number,z:number,w:number,d:number,design:string,twist=0,raised=.013){
  placed(a,[x,y,z],twist,()=>{
    const p:number[]=[],uv:number[]=[],idx:number[]=[]
    const cols=7,rows=6
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows,cornerRise=raised*Math.pow(Math.max(0,(u-.5)*2),2)*Math.pow(v,3)
      p.push((u-.5)*w,.003+cornerRise+.005*Math.sin(u*pi)*Math.sin(v*pi),(v-.5)*d)
      uv.push(u,1-v)
      if(j&&i){const k=j*(cols+1)+i;idx.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)}
    }
    const g=new a.T.BufferGeometry();g.setAttribute('position',new a.T.Float32BufferAttribute(p,3));g.setAttribute('uv',new a.T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
    a.mesh(g,design)
  })
}
function inkStation(a:Builder){
  placed(a,[2.38,pressFloor,.87],-.12,()=>{
    for(const x of [-.715,.715])for(const z of [-.317,.317]){
      a.box(x,.617,z,.098,1.198,.102,'printWalnut')
      a.box(x,.116,z,.133,.165,.132,'printIronEdge')
      a.box(x,1.11,z,.145,.279,.143,'printBenchWood')
    }
    a.box(0,.393,0,1.49,.079,.71,'printBenchWood')
    a.box(0,1.229,0,1.62,.189,.815,'printBenchWood')
    for(const x of [-.42,.42]){
      a.box(x,1.224,.424,.731,.124,.040,'printBeech')
      a.ball(x,1.23,.458,.044,.039,.032,'printBlack',10)
    }
    a.box(0,1.371,0,1.78,.105,.947,'printBeech')
    a.box(-.216,1.461,-.027,1.054,.079,.715,'printStone')
    a.box(-.218,1.504,-.027,1.003,.018,.670,'printInk')
    for(let i=0;i<3;i++){
      const x=-.592+i*.064
      a.box(x,1.519,-.03,.019,.007,.456,i%2?'printBlack':'printIron')
    }
    placed(a,[-.16,1.511,-.030],-.24,()=>{
      a.cyl(0,.081,0,.077,.077,.495,'printInk',16,0,0,pi/2)
      for(const s of [-1,1]){
        a.cyl(s*.253,.081,0,.069,.069,.019,'printCalf',14,0,0,pi/2)
        a.rod([s*.281,.081,0],[s*.254,.110,.15],.019,'printSteel')
        a.rod([s*.254,.11,.15],[s*.042,.105,.229],.017,'printSteel')
      }
      a.rod([0,.105,.215],[0,.112,.306],.026,'printBrass')
      a.rod([0,.112,.292],[0,.158,.493],.044,'printWalnut',.058,10)
      a.ball(0,.16,.499,.056,.050,.054,'printWalnut',9)
    })
    for(const [xx,zz,s] of [[.56,-.23,1],[.68,-.095,.72]]){
      a.lathe(xx,1.424,zz,[[0,0],[.088*s,0],[.094*s,.018*s],[.091*s,.154*s],[.10*s,.158*s],[.10*s,.176*s],[.088*s,.186*s],[0,.186*s]],'printOxblood',14)
      a.cyl(xx,1.424+.179*s,zz,.091*s,.094*s,.018*s,'printSteel',14)
      a.cyl(xx,1.424+.19*s,zz,.074*s,.075*s,.009*s,'printInk',14)
    }
    for(const [x,z,s] of [[-.63,-.325,1],[-.483,-.342,.85]]){
      a.ball(x,1.59,z,.075*s,.061*s,.075*s,'printInk',10)
      a.lathe(x,1.615,z,[[.047*s,0],[.055*s,.013*s],[.031*s,.048*s],[.022*s,.09*s],[.032*s,.14*s],[.033*s,.164*s],[0,.172*s]],'printWalnut',11)
    }
    a.box(.528,1.445,.248,.558,.032,.302,'printWalnut')
    movableType(a,[{x:.393,y:1.493,z:.234,w:.125,h:.073,d:.165,glyph:17,angle:.066},{x:.543,y:1.493,z:.230,w:.119,h:.073,d:.164,glyph:0,angle:-.058},{x:.697,y:1.491,z:.244,w:.113,h:.070,d:.154,glyph:21,angle:.118}])
    for(let j=0;j<4;j++)a.box(-.32,.459+j*.046,-.053,.66,.040,.459,j%2?'printPaper':'printPlaster',0,j*.014-.016)
    looseSheet(a,-.31,.624,-.042,.61,.435,'printTypePoster',-.037,.028)
  })
}
function reelCabinet(a:Builder){
  placed(a,[-2.61,pressFloor,2.49],.12,()=>{
    a.box(0,.091,0,1.42,.173,.803,'printWalnut')
    for(const s of [-1,1])a.box(s*.655,1.026,0,.084,1.76,.757,'printBenchWood')
    a.box(0,1.036,-.345,1.30,1.79,.051,'printWalnut')
    for(const y of [.216,.725,1.244,1.84])a.box(0,y,0,1.397,.071,.769,'printBeech')
    const rng=random(303),paperTypes=['printPaper','printPlaster','printRust']
    for(const [row,y] of [.278,.789,1.307].entries()){
      for(let i=0;i<4;i++){
        const mat=paperTypes[(i+row)%3===0?1:0],x=-.215+(rng()-.5)*.085
        a.box(x,y+i*.075,0,.724+rng()*.045,.064,.51,mat,0,(rng()-.5)*.075)
      }
      for(let i=0;i<(row===0?3:2);i++){
        const x=.359,z=.056+rng()*.06
        a.cyl(x,y+.068+i*.105,z,.081,.082,.422,'printPaper',14,0,0,pi/2)
        for(const end of [-1,1]){
          a.cyl(x+end*.13,y+.068+i*.105,z,.083,.083,.026,'printCalf',12,0,0,pi/2)
          a.cyl(x+end*.214,y+.068+i*.105,z,.039,.038,.011,'printRust',12,0,0,pi/2)
        }
      }
    }
    looseSheet(a,-.07,1.886,.025,.79,.61,'printMoth',.085,.058)
  })
}
function proofLine(a:Builder,at:Point,yaw:number,designs:string[]){
  placed(a,at,yaw,()=>{
    a.rod([-1.28,.082,0],[-1.12,0,.147],.020,'printSteel')
    a.rod([1.28,.082,0],[1.12,0,.147],.020,'printSteel')
    oilRod(a,[[-1.13,0,.147],[-.64,-.029,.16],[0,-.044,.177],[.6,-.035,.163],[1.13,0,.147]],.009,'printCalf',6)
    for(let i=0;i<designs.length;i++){
      const x=(i-(designs.length-1)/2)*.715
      placed(a,[x,-.04,.185],(i%2?1:-1)*.055,()=>{
        const width=.582,height=.81,px:number[]=[],uv:number[]=[],index:number[]=[],nx=7,ny=7
        for(let j=0;j<=ny;j++)for(let k=0;k<=nx;k++){
          const u=k/nx,v=j/ny
          px.push((u-.5)*width,-v*height,.025*Math.sin(u*pi*2+.48*i)*v+.072*v*v+.008*Math.cos(u*6)*v)
          uv.push(u,1-v)
          if(k&&j){const n=j*(nx+1)+k;index.push(n-nx-2,n-1,n,n-nx-2,n,n-nx-1)}
        }
        const g=new a.T.BufferGeometry();g.setAttribute('position',new a.T.Float32BufferAttribute(px,3));g.setAttribute('uv',new a.T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();a.mesh(g,designs[i])
        for(const side of [-1,1]){
          a.box(side*.201,-.012,.021,.030,.092,.033,'printBeech',-.10,0,side*.06)
          a.cyl(side*.201,.001,.04,.013,.013,.018,'printIronEdge',8,pi/2)
        }
      })
    }
  })
}

function dryingRack(a:Builder){
  const width=1.61,depth=.97;
  for(const x of [-.78,.78])for(const z of [-.411,.411]){
    a.box(x,1.11,z,.079,2.18,.081,'printBenchWood')
    a.box(x,.093,z,.127,.164,.134,'printIronEdge')
    a.box(x,2.162,z,.113,.104,.114,'printBeech')
  }
  for(const height of [.27,1.97]){
    for(const z of [-.411,.411])a.box(0,height,z,width,.094,.062,'printWalnut')
    for(const x of [-.78,.78])a.box(x,height,0,.074,.094,depth,'printWalnut')
  }
  a.rod([-.768,.285,-.436],[.762,1.947,-.436],.017,'printIronEdge',.017,6)
  a.rod([.762,.285,-.432],[-.768,1.947,-.432],.017,'printIronEdge',.017,6)
  const prints=['printTypePoster','printMoth','printBalloon','printMoth','printTypePoster','printBalloon'];
  for(let i=0;i<7;i++){
    const y=.367+i*.226,opened=i===6;
    const tilt=opened?-.21:-.063,extension=i===4?.174:.015;
    placed(a,[0,y,extension],0,()=>{
      for(const x of [-.727,.727]){
        a.box(x,0,.015,.058,.052,.889,'printBeech')
        a.cyl(x,-.001,-.409,.038,.038,.107,'printBrass',8,0,0,pi/2)
      }
      for(const z of [-.398,-.014,.44])a.box(0,0,z,1.49,.046,.047,'printBeech')
      for(const x of [-.49,-.27,-.06,.16,.38,.57])a.rod([x,.009,-.395],[x,.009,.43],.007,'printSteel',.007,4)
      if(i!==2){
        const design=prints[i%prints.length];
        looseSheet(a,-.305,.028,.020,.56,.734,design,i%2?.018:-.034,.035)
        if(i%3!==1)looseSheet(a,.364,.029,.035,.53,.679,prints[(i+2)%prints.length],-.038,.018)
      }
      a.box(.10,-.024,.462,.252,.051,.025,'printBrass')
    },tilt)
  }
}

function imposingStone(a:Builder){
  const top=1.344;
  for(const x of [-.774,.774])for(const z of [-.38,.38]){
    a.box(x,.622,z,.176,1.239,.172,'printBenchWood')
    a.box(x,.07,z,.195,.13,.192,'printBlack')
  }
  a.box(0,.234,0,1.65,.081,.784,'printWalnut')
  a.box(0,1.143,0,1.799,.164,.931,'printBenchWood')
  a.box(0,1.273,0,1.903,.142,1.034,'printStone')
  for(const s of [-1,1])a.box(s*.875,1.179,.44,.088,.136,.082,'printIronEdge')
  for(let i=0;i<7;i++){
    const x=-.574+i*.188;
    a.box(x,.568,-.065,.041,.598,.643,i%2?'printWalnut':'printBeech')
    if(i<6){
      a.box(x+.061,.399,-.04,.058,.23,.566,'printLead')
      a.box(x+.113,.438,.016,.035,.314,.64,'printBeech')
    }
  }
  placed(a,[-.259,top,-.014],.073,()=>{
    const halfW=.491,halfD=.333;
    for(const s of [-1,1]){
      a.box(s*halfW,.025,0,.029,.05,halfD*2+.030,'printBlack')
      a.box(0,.025,s*halfD,halfW*2,.05,.029,'printBlack')
    }
    a.box(0,.022,-.002,.775,.041,.523,'printLead')
    for(const [x,z,w,d] of [[-.44,0,.047,.52],[.434,0,.059,.52],[0,-.288,.717,.039],[0,.289,.749,.039],[-.078,-.195,.058,.117],[.257,.061,.058,.304]]){
      a.box(x,.022,z,w,.042,d,'printBeech')
    }
    const sorts:Parameters<typeof movableType>[1]=[],rng=random(1862)
    for(let j=0;j<6;j++){
      const limit=j===3?6:10+(j%3)*2;
      for(let i=0;i<limit;i++){
        sorts.push({x:-.33+i*.046,y:.051,z:-.198+j*.078,w:.039,h:.027,d:.060,glyph:Math.floor(rng()*32),angle:0})
      }
    }
    movableType(a,sorts)
    for(const s of [-1,1])a.box(s*.292,.031,-.298,.166,.05,.029,'printSteel')
  })
  placed(a,[.508,top,-.178],-.28,()=>{
    a.rod([0,.027,-.135],[0,.027,.132],.026,'printSteel',.022,10)
    a.rod([-.133,.038,.105],[.143,.038,.105],.024,'printBrass',.024,10)
    for(const x of [-.142,.148])a.ball(x,.038,.105,.026,.028,.029,'printIronEdge',8)
  })
  for(let j=0;j<3;j++)a.box(.617,top+.011+j*.022,.21,.396,.020,.151,j%2?'printPaper':'printBeech',0,j*.055)
  a.box(.640,top+.082,.198,.378,.037,.133,'printOxblood',0,.035)
}

function boundVolume(a:Builder,x:number,y:number,z:number,w:number,d:number,h:number,cover:string,yaw=0){
  placed(a,[x,y,z],yaw,()=>{
    const board=.014;
    a.box(.007,h*.5,0,w-.028,h-2*board,d-.035,'printPaper')
    for(const side of [-1,1])a.box(0,h*.5+side*(h*.5-board*.5),0,w,board,d,cover)
    a.box(-w*.477,h*.5,0,.046,h,d,cover)
    for(const s of [-1,1])a.box(-w*.486,h*.52,s*d*.275,.05,h+.003,.015,'printGold')
    a.box(0,h+.002,-d*.24,w*.41,.005,.011,'printGold')
  })
}

function bindingPress(a:Builder){
  for(const x of [-.785,.785])for(const z of [-.312,.312]){
    a.box(x,.534,z,.117,1.059,.113,'printWalnut')
    a.box(x,.074,z,.157,.14,.146,'printIron')
  }
  a.box(0,.307,0,1.66,.066,.705,'printBenchWood')
  a.box(0,1.014,0,1.75,.162,.801,'printBenchWood')
  a.box(0,1.138,0,1.862,.086,.893,'printBeech')
  for(let j=0;j<4;j++)boundVolume(a,.411,.344+j*.077,-.003,.558,.407,.076,j%2?'printBookClaret':'printBookIndigo',j*.023-.04)
  placed(a,[-.335,1.181,0],0,()=>{
    a.box(0,.058,0,.848,.116,.605,'printIron')
    a.box(0,.141,0,.754,.051,.512,'printSteel')
    for(let i=0;i<3;i++){
      a.box(0,.186+i*.053,.007,.604,.049,.415,i===1?'printPaper':'printBeech')
    }
    a.box(0,.342,0,.721,.094,.508,'printOxblood')
    for(const s of [-1,1]){
      a.lathe(s*.354,0,0,[[.076,.105],[.074,.169],[.048,.194],[.042,.725],[.064,.75],[.063,.805]],'printBlack',12)
      a.cyl(s*.354,.117,0,.072,.078,.078,'printBrass',8)
      a.cyl(s*.354,.827,0,.062,.068,.056,'printSteel',6)
    }
    const yoke=new a.T.Shape()
    yoke.moveTo(-.412,.724);yoke.lineTo(-.412,.791);yoke.quadraticCurveTo(-.380,.839,-.321,.824)
    yoke.quadraticCurveTo(-.206,.808,-.107,.864);yoke.quadraticCurveTo(-.067,.893,0,.893)
    yoke.quadraticCurveTo(.067,.893,.107,.864);yoke.quadraticCurveTo(.206,.808,.321,.824)
    yoke.quadraticCurveTo(.384,.837,.412,.791);yoke.lineTo(.412,.724)
    yoke.quadraticCurveTo(.337,.684,.203,.737);yoke.quadraticCurveTo(0,.816,-.203,.737)
    yoke.quadraticCurveTo(-.337,.684,-.412,.724);yoke.closePath()
    relief(a,yoke,-.072,.144,'printIron',.012)
    a.lathe(0,.384,0,[[.084,0],[.082,.038],[.052,.056],[.044,.401],[.073,.412],[.071,.445],[.044,.449],[.039,.58],[.055,.594],[.056,.635],[.042,.649]],'printSteel',12)
    const thread:Point[]=[]
    for(let i=0;i<=46;i++){const t=i/46,theta=tau*t*5.5;thread.push([Math.sin(theta)*.045,.443+t*.269,Math.cos(theta)*.045])}
    oilRod(a,thread,.007,'printLead',5)
    a.cyl(0,.847,0,.081,.084,.105,'printBrass',6)
    a.rod([-.258,.994,.034],[.34,.994,-.045],.021,'printSteel',.021,8)
    for(const [x,z] of [[-.26,.034],[.34,-.045]])a.ball(x,.994,z,.044,.045,.044,'printWalnut',9)
  })
  boundVolume(a,.426,1.181,-.01,.462,.595,.091,'printBookIndigo',.11)
  boundVolume(a,.414,1.272,-.008,.426,.544,.074,'printBookClaret',-.047)
  a.lathe(.749,1.181,.222,[[0,0],[.070,0],[.070,.027],[.050,.029],[.047,.200],[.065,.206],[.064,.228],[.039,.23],[.027,.211]],'printBeech',12)
  a.cyl(.749,1.291,.222,.059,.059,.140,'printTwine',12)
}

function finishingTools(a:Builder){
  a.box(0,0,0,1.06,.176,.090,'printWalnut')
  a.box(0,.048,.054,1.005,.014,.014,'printBrass')
  for(const side of [-1,1])a.cyl(side*.463,.003,.055,.019,.019,.022,'printBrass',7,pi/2)
  for(const [x,size,wheel] of [[-.34,.92,1],[-.11,.72,0],[.155,1.02,1],[.36,.79,0]]){
    a.rod([x,.016,.065],[x,.028,.146],.013,'printBrass',.015,6)
    a.torus(x,-.001,.146,.033,.006,'printCalf',0,0,0,pi*1.97)
    a.lathe(x,-.295*size,.146,[[0,0],[.039,.009],[.041,.034],[.027,.078],[.024,.138],[.032,.185],[.039,.224],[.033,.257],[.016,.270],[0,.272]].map(([r,y])=>[r*size,y*size]),'printBeech',11)
    a.cyl(x,-.299*size,.146,.032*size,.031*size,.036*size,'printBrass',10)
    if(wheel){
      for(const sign of [-1,1])a.rod([x,-.303*size,.146],[x,-.439*size,.146+sign*.041*size],.010,'printIronEdge',.012,6)
      a.cyl(x,-.445*size,.146,.071*size,.071*size,.059*size,'printBrass',16,pi/2)
      a.cyl(x,-.445*size,.146,.018*size,.018*size,.10*size,'printSteel',8,pi/2)
    }else{
      const edge=new a.T.Shape()
      edge.moveTo(-.014,0);edge.lineTo(.014,0);edge.lineTo(.021,-.086*size);edge.lineTo(.054*size,-.123*size)
      edge.lineTo(.038*size,-.176*size);edge.lineTo(-.047*size,-.154*size);edge.lineTo(-.024,-.083*size);edge.closePath()
      placed(a,[x,-.308*size,.146],0,()=>relief(a,edge,-.005,.010,'printSteel'))
    }
  }
}

function printFixtures(a:Builder){
  a.anchored(0,-1,-1,()=>{
    const left:Point=[-2.72,-.5,-2.95]
    a.box(left[0],-.79,-3.454,.186,.287,.091,'printIronEdge')
    oilRod(a,[[left[0],-.79,-3.41],[left[0],-.79,-3.23],[left[0],-.87,-3.05],[left[0],-.82,-2.95],[left[0],-.71,-2.95]],.029,'printBrass')
    a.lathe(left[0],-.729,left[2],[[.039,0],[.099,.023],[.100,.054],[.075,.071],[.062,.114]],'printIron',14)
    a.lathe(left[0],-.625,left[2],[[.050,0],[.083,.015],[.125,.072],[.127,.148],[.112,.218],[.076,.255],[.069,.282]],'printGlass',20)
    ring(a,[left[0],-.343,left[2]],.070,.008,'printBrass',pi/2)
  },[0]);
  a.anchored(0,1,0,()=>{
    const cx=-.43,cz=.14
    a.lathe(cx,3.11,cz,[[.038,0],[.053,.04],[.057,.089],[.113,.141],[.155,.17],[.160,.196],[0,.2]],'printIron',16)
    for(let j=0;j<6;j++)ring(a,[cx,3.10-j*.097,cz],.060,.010,'printIronEdge',0,j%2*pi/2)
    a.lathe(cx,2.248,cz,[[.05,0],[.086,.023],[.103,.075],[.076,.101],[.064,.180],[.067,.214],[.042,.238]],'printBrass',15)
    const shade=a.T.LatheGeometry
    const profile=[[.339,0],[.360,.021],[.357,.042],[.292,.084],[.215,.128],[.139,.206],[.089,.258],[.068,.265]]
    const outside=new shade(profile.map(([r,y])=>new a.T.Vector2(r,y)),24)
    a.mesh(outside,'printIron',cx,2.202,cz)
    const inner=new shade(profile.slice().reverse().map(([r,y])=>new a.T.Vector2(r-.010,y-.004)),24)
    a.mesh(inner,'printPaper',cx,2.202,cz);ring(a,[cx,2.220,cz],.354,.013,'printBrass',pi/2)
    a.ball(cx,2.178,cz,.124,.122,.124,'printGlass',16)
  },[2]);
  a.anchored(0,1,0,()=>{
    for(const z of [-2.32,.14,2.24]){
      a.box(0,3.444,z,7.16+2*a.grid.wallOffset,.245,.22,'printBenchWood')
      a.box(0,3.314,z,7.11+2*a.grid.wallOffset,.039,.251,'printWalnut')
      for(const x of [-2.96,-1.46,.94,2.74])a.box(x,3.337,z,.058,.070,.268,'printIronEdge')
    }
  });
  a.anchored(0,-1,-1,()=>{
    const height=2.77+2*a.grid.wallOffset
    a.rod([-3.42,height,-3.399],[3.42,height,-3.399],.027,'printIron',.027,10)
    for(const x of [-3.34,-1.33,.02,1.74,2.95]){
      a.cyl(x,height,-3.398,.036,.036,.082,'printBrass',10,0,0,pi/2)
      a.box(x,height,-3.469,.083,.094,.081,'printIronEdge')
    }
    a.rod([-3.34,height,-3.39],[-3.34,-.64,-3.39],.016,'printIronEdge')
    oilRod(a,[[-3.34,-.63,-3.39],[-3.34,-.75,-3.39],[-3.29,-.79,-3.39],[-3.22,-.79,-3.39]],.016,'printIronEdge',7)
    a.rod([-3.22,-.79,-3.39],[-2.72,-.79,-3.39],.016,'printIronEdge')
  });
}
function artOnWalls(a:Builder){
  a.anchored(0,-1,-1,()=>{
    framed(a,1.22,.425,-3.454,1.63,2.108,'printBalloon')
    framed(a,2.75,.344,-3.448,.915,1.232,'printMoth')
    framed(a,-2.71,.689,-3.445,.943,1.329,'printTypePoster')
    a.box(-.777,1.938,-3.443,2.72,.482,.09,'printWalnut')
    a.box(-.777,1.938,-3.386,2.62,.411,.021,'printSign')
    for(const x of [-2.046,.492])for(const y of [1.775,2.10])a.ball(x,y,-3.357,.019,.019,.014,'printBrass',8)
  });
  a.anchored(-1,-1,0,()=>framed(a,-3.45,.614,2.31,1.05,1.44,'printMoth',pi/2))
  a.anchored(0,-1,1,()=>{
    proofLine(a,[-2.09,.812,3.455],pi,['printTypePoster','printBalloon'])
    proofLine(a,[2.12,.826,3.459],pi,['printMoth','printTypePoster'])
  });
  a.anchored(-1,-1,0,()=>proofLine(a,[-3.437,.292,-1.63],pi/2,['printBalloon','printMoth']))
}
export function buildPrintRoom(a:Builder):void{
  const first=a.parts.length
  const previousCast=a.cast
  a.cast=1
  a.anchored(-.35,-1,-.35,()=>AlbionPress(a))
  a.anchored(0,-1,-1,()=>typeCabinet(a),[1])
  a.anchored(1,-1,0,()=>inkStation(a))
  a.anchored(-1,-1,1,()=>reelCabinet(a))
  a.anchored(-1,-1,-.43,()=>placed(a,[-2.58,pressFloor,-1.66],1.45,()=>dryingRack(a)))
  a.anchored(.60,-1,-.34,()=>placed(a,[1.73,pressFloor,-1.05],-.17,()=>imposingStone(a)))
  a.anchored(.55,-1,1,()=>placed(a,[1.82,pressFloor,1.68],-.17,()=>bindingPress(a)))
  a.anchored(0,-1,1,()=>placed(a,[2.89,-1.08,3.55],pi,()=>finishingTools(a)))
  printFixtures(a);artOnWalls(a)
  for(let i=first;i<a.parts.length;i++){
    const part=a.parts[i],name=part.mat.name
    let section='printCutSteel'
    if(/Wood|Beech|Oak|Walnut|Sign|Boards|Rust/.test(name))section='printEnd'
    else if(/Paper|Moth|Balloon|Poster|Plaster|Glass|Book|Twine/.test(name))section='printPaper'
    else if(/Brass|Gold/.test(name))section='printBrass'
    else if(/Stone|Calf|Ink/.test(name))section=name
    else if(name==='printBlack')section='printIronEdge'
    part.cutMaterial=a.mats.get(section)
    part.crossCut=part.cutMaterial
    if(/CastMark|TypeFaces|Glass|Sign|Moth|Balloon|Poster/.test(name))part.shadow=0
  }
  a.cast=previousCast
}
