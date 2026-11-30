import {cartouche} from './insignia';
import {eyeRelief,eyepieceDistance,onOpticalAxis,observatoryDome,observingAxis,telescopeMount} from '../src/observing-axis'
import {prepareNightSky} from '../src/street-view'
import type { Builder } from '../src/geometry'

type Point = [number, number, number]
type Profile = [number, number][]
type Brush = CanvasRenderingContext2D
type Color = string | CanvasGradient
const turn = Math.PI * 2
const up:Point = [0,1,0]
const front:Point = [0,0,1]
const add=(a:Point,b:Point):Point=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const scale=(a:Point,k:number):Point=>[a[0]*k,a[1]*k,a[2]*k]
const cross=(a:Point,b:Point):Point=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const normal=(a:Point):Point=>scale(a,1/(Math.hypot(...a)||1))
const at=(origin:Point,axis:Point,t:number):Point=>add(origin,scale(axis,t))

function random(seed:number){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function fill(c:Brush,x:number,y:number,w:number,h:number,color:Color){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
function line(c:Brush,x:number,y:number,xx:number,yy:number,color:string,weight=1){
  c.strokeStyle=color;c.lineWidth=weight;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke()
}
function circle(c:Brush,x:number,y:number,r:number,color:Color,stroke=0){
  c.beginPath();c.arc(x,y,r,0,turn)
  if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}
  else{c.fillStyle=color;c.fill()}
}
function star(c:Brush,x:number,y:number,r:number,ink:string){
  if(r<1.65){circle(c,x,y,r,ink);return}
  c.fillStyle=ink;c.beginPath()
  for(let k=0;k<8;k++){
    const ang=k*Math.PI/4,rad=k%2?r*.23:r,xx=x+Math.cos(ang)*rad,yy=y+Math.sin(ang)*rad
    if(k)c.lineTo(xx,yy);else c.moveTo(xx,yy)
  }
  c.closePath();c.fill();circle(c,x,y,r*.28,ink)
}
function noise(c:Brush,w:number,h:number,r:()=>number,n:number,light:string,dark:string){
  for(let i=0;i<n;i++)fill(c,r()*w,r()*h,.5+r()*2.1,.5+r(),r()<.5?light:dark)
}
function gradient(c:Brush,x:number,y:number,xx:number,yy:number,colors:string[]){
  const grad=c.createLinearGradient(x,y,xx,yy);colors.forEach((s,i)=>grad.addColorStop(i/(colors.length-1),s));return grad
}
function radial(c:Brush,x:number,y:number,start:number,end:number,stops:[number,string][]){
  const g=c.createRadialGradient(x,y,start,x,y,end);for(const [n,ink]of stops)g.addColorStop(n,ink);return g
}
function ringTicks(c:Brush,x:number,y:number,r:number,count:number,long:number,short:number,ink:string){
  for(let i=0;i<count;i++){
    const a=i*turn/count,s=Math.sin(a),v=Math.cos(a),inside=r-(i%5===0?long:short)
    line(c,x+s*inside,y-v*inside,x+s*r,y-v*r,ink,i%5===0?1.45:.68)
  }
}

function blueWall(c:Brush,w:number,h:number){
  const r=random(9731)
  fill(c,0,0,w,h,gradient(c,0,0,w*.15,h,['#304258','#384b62','#2e435b','#2a394d']))
  for(let i=0;i<w;i+=3)fill(c,i,0,.74,h,i%2?'rgba(179,173,155,.075)':'rgba(23,24,36,.09)')
  const columns=12,rows=9
  for(let j=-1;j<=rows;j++)for(let i=-1;i<=columns;i++){
    const x=(i+(j%2)*.5)*w/columns,y=j*h/rows
    circle(c,x,y,9.4,'rgba(164,147,113,.27)',.90)
    for(let a=0;a<4;a++){
      const ang=a*Math.PI/2
      line(c,x+Math.cos(ang)*7,y+Math.sin(ang)*7,x+Math.cos(ang)*14,y+Math.sin(ang)*14,'rgba(167,151,121,.32)',.66)
    }
    star(c,x,y,4.3,'rgba(193,170,126,.60)')
    if((i+j)%2===0)circle(c,x+w/(columns*2),y,1.2,'rgba(196,175,139,.47)')
  }
  noise(c,w,h,r,5500,'rgba(188,184,171,.11)','rgba(32,33,44,.12)')
}
function floorPlate(c:Brush,w:number,h:number){
  const r=random(52188),step=w/12,tones=['#56616a','#58616b','#4b555e','#515c62','#54606b','#626669','#575b62']
  fill(c,0,0,w,h,'#343c43')
  for(let j=-1;j<16;j++)for(let i=-2;i<13;i++){
    const x=(i+(j%2)*.5)*step,y=j*step*.82
    fill(c,x+.8,y+.8,step-1.6,step*.82-1.6,tones[r()*tones.length|0])
    line(c,x+2,y+1.9,x+step-2,y+1.9,'rgba(180,173,151,.34)',1.1)
    for(let k=0;k<3;k++){
      const dx=x+step*r(),dy=y+step*.77*r()
      line(c,dx,dy,Math.min(x+step-1,dx+10+r()*18),dy+2+r()*3,'rgba(155,152,142,.18)',.65)
    }
  }
  const cx=w*.573,cy=h*.296
  const rings=[w*.147,w*.158,w*.205,w*.215]
  for(const [i,rad]of rings.entries())circle(c,cx,cy,rad,i%2?'#b28f62':'#938261',i%2?1.2:2.2)
  ringTicks(c,cx,cy,rings[3],120,9,3.8,'#bca97e')
  for(let i=0;i<16;i++){
    c.save();c.translate(cx,cy);c.rotate(i*turn/16)
    const size=(i%4===0?.21:i%2===0?.163:.126)*w
    c.fillStyle=i%2?'#a18968':'#c1a473';c.beginPath();c.moveTo(0,-size);c.lineTo(-w*.011,-w*.079);c.lineTo(0,-w*.094);c.closePath();c.fill()
    c.fillStyle='#685d4b';c.beginPath();c.moveTo(0,-size);c.lineTo(w*.011,-w*.079);c.lineTo(0,-w*.094);c.closePath();c.fill();c.restore()
  }
  for(const s of [-1,1])line(c,cx+s*3,0,cx+s*3,h,'rgba(188,153,99,.82)',1.25)
  for(const inset of [12,17,w*.048]){c.strokeStyle='#ae966d';c.lineWidth=1.4;c.strokeRect(inset,inset,w-inset*2,h-inset*2)}
  noise(c,w,h,r,6100,'rgba(197,186,164,.13)','rgba(29,33,37,.18)')
}
function barrelFinish(c:Brush,w:number,h:number){
  const r=random(708)
  const band=c.createLinearGradient(0,0,w,0)
  for(const [x,ink]of [[0,'#68423d'],[.11,'#7d5048'],[.23,'#a47a67'],[.34,'#68433e'],[.46,'#49373b'],[.60,'#78504d'],[.74,'#9c7366'],[.87,'#654440'],[1,'#68423d']]as[number,string][])band.addColorStop(x,ink)
  fill(c,0,0,w,h,band)
  for(let i=0;i<650;i++){
    const x=r()*w,y=r()*h
    line(c,x,y,x+1+r()*16,y+(r()-.5)*.38,r()<.5?'rgba(249,217,156,.18)':'rgba(97,71,48,.15)',.35+r()*.6)
  }
  for(let i=0;i<27;i++){const x=r()*w,y=r()*h;line(c,x,y,x+1+r()*3,y+1+r()*5,'rgba(82,66,51,.17)',.6)}
}
function lensGlass(c:Brush,w:number,h:number){
  const x=w/2,y=h/2,r=Math.min(w,h)/2
  fill(c,0,0,w,h,radial(c,w*.40,h*.38,1,r*1.21,[[0,'#5a709a'],[.40,'#394f78'],[.73,'#29394d'],[.86,'#736f80'],[.96,'#28384d'],[1,'#17232e']]))
  const glint=gradient(c,0,0,w,h,['rgba(187,204,240,.32)','rgba(145,162,207,.15)','rgba(99,129,153,.03)'])
  c.fillStyle=glint;c.beginPath();c.ellipse(w*.45,h*.35,w*.44,h*.115,-.54,0,turn);c.fill()
  c.save();c.translate(w*.57,h*.41);c.rotate(-.42)
  for(const side of [-1,1]){
    c.strokeStyle=side<0?'rgba(188,210,248,.61)':'rgba(159,184,219,.32)'
    c.lineWidth=w*.013;c.beginPath();c.moveTo(side*w*.12,-h*.20)
    c.quadraticCurveTo(side*w*.05,-h*.04,side*w*.03,h*.12);c.stroke()
  }
  circle(c,-w*.056,-h*.11,w*.019,'rgba(213,226,249,.75)')
  c.restore()
  for(let i=0;i<3;i++){c.strokeStyle=['#9b91a1','#6b7b9e','#a9b8d5'][i];c.lineWidth=1.04;c.beginPath();c.arc(x,y,r*(.86+i*.027),.15,1.97);c.stroke()}
}
function instrumentScale(c:Brush,w:number,h:number){
  fill(c,0,0,w,h,gradient(c,0,0,0,h,['#b49161','#d5bd8e','#c1a16c','#b09264']))
  for(let i=0;i<96;i++){
    const x=w*i/96
    line(c,x,0,x,i%8===0?h*.49:i%4===0?h*.33:h*.19,'#594b3e',i%4===0?1.5:.74)
    if(i%8===0){c.fillStyle='#51463a';c.font='bold '+Math.round(h*.28)+'px Georgia, serif';c.textAlign='center';cartouche(c,String(i/8*2).padStart(2,'0'),x+w/96*3.0,h*.79)}
  }
  line(c,0,h*.91,w,h*.91,'#82684a',1.2)
}
function polarMap(c:Brush,w:number,h:number){
  const r=random(39396),x=w*.5,y=h*.5,R=w*.47
  fill(c,0,0,w,h,'#a58761')
  circle(c,x,y,R*1.04,radial(c,x-R*.24,y-R*.31,3,R*1.36,[[0,'#eed9ac'],[.60,'#d3b78a'],[.91,'#ae8e64'],[1,'#776149']]))
  for(const ratio of [.99,.98,.908,.89])circle(c,x,y,R*ratio,'#736753',1.4)
  ringTicks(c,x,y,R*.975,240,10,3.3,'#7a6954')
  c.fillStyle='#534f48';c.textAlign='center';c.font='bold 11px Georgia, serif'
  const months=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
  months.forEach((s,i)=>{c.save();c.translate(x,y);c.rotate(i*turn/12);cartouche(c,s,0,-R*.917);c.restore()})
  const disk=R*.874
  circle(c,x,y,disk,radial(c,x*.91,y*.91,2,disk*1.22,[[0,'#475c73'],[.48,'#354c67'],[.85,'#2d415b'],[1,'#27364c']]))
  c.save();c.beginPath();c.arc(x,y,disk,0,turn);c.clip()
  for(let band=0;band<28;band++){
    const py=y-disk+band*disk*.072,xx=x+Math.cos(band*.16-.5)*disk*.30
    c.fillStyle=radial(c,xx,py,0,disk*.43,[[0,'rgba(173,166,150,.064)'],[1,'rgba(121,129,145,0)']]);c.fillRect(xx-disk*.45,py-disk*.45,disk*.90,disk*.90)
  }
  for(let i=1;i<7;i++)circle(c,x,y,i*disk/7,'rgba(190,179,143,.49)',i%2?.70:1)
  for(let i=0;i<24;i++){
    const ang=i*turn/24;line(c,x+Math.cos(ang)*disk*.052,y+Math.sin(ang)*disk*.052,x+Math.cos(ang)*disk,y+Math.sin(ang)*disk,'rgba(197,181,143,.43)',.75)
  }
  c.strokeStyle='rgba(211,175,117,.78)';c.lineWidth=1.4;c.setLineDash([5,4]);c.beginPath();c.ellipse(x,y+disk*.51,disk*.95,disk*.46,-.33,0,turn);c.stroke();c.setLineDash([])
  for(let i=0;i<568;i++){
    const angle=r()*turn,rr=Math.sqrt(r())*disk,mag=.39+Math.pow(r(),3.5)*1.16
    circle(c,x+Math.cos(angle)*rr,y+Math.sin(angle)*rr,mag,r()>.22?'#cfcbb9':'#c6b18d')
  }
  const groups:{name:string;stars:[number,number][];label:[number,number]}[]=[
    {name:'URSA MAJOR',stars:[[-.77,-.21],[-.61,-.36],[-.46,-.34],[-.51,-.16],[-.68,-.12],[-.77,-.21]],label:[-.61,-.02]},
    {name:'DRACO',stars:[[-.56,.19],[-.38,.09],[-.22,.17],[-.11,.39],[.04,.45],[.13,.34],[.066,.23]],label:[-.20,.36]},
    {name:'CYGNUS',stars:[[.32,.15],[.48,.28],[.62,.42],[.73,.49]],label:[.55,.53]},
    {name:'CASSIOPEIA',stars:[[.26,-.49],[.44,-.39],[.48,-.57],[.63,-.49],[.67,-.67]],label:[.47,-.68]},
    {name:'PERSEUS',stars:[[-.06,-.75],[.065,-.66],[.13,-.78],[.20,-.73]],label:[.04,-.87]},
    {name:'LYRA',stars:[[.19,.62],[.28,.66],[.36,.78],[.27,.80],[.19,.69]],label:[.18,.85]},
    {name:'AURIGA',stars:[[-.43,.47],[-.58,.53],[-.62,.69],[-.46,.75],[-.31,.62],[-.43,.47]],label:[-.52,.84]},
    {name:'CEPHEUS',stars:[[.15,-.16],[.28,-.21],[.36,-.11],[.26,-.01],[.13,-.04],[.15,-.16]],label:[.38,-.24]}
  ]
  c.font='italic 9px Georgia, serif';c.textAlign='center'
  groups.forEach(g=>{
    c.beginPath();g.stars.forEach(([dx,dy],i)=>{if(i)c.lineTo(x+dx*disk,y+dy*disk);else c.moveTo(x+dx*disk,y+dy*disk)});c.lineWidth=1.30;c.strokeStyle='rgba(224,205,162,.82)';c.stroke()
    for(const [dx,dy]of g.stars)star(c,x+dx*disk,y+dy*disk,2.35+r()*1.5,'#f3dfaf')
    c.fillStyle='#dfcfaa';cartouche(c,g.name,x+g.label[0]*disk,y+g.label[1]*disk)
  })
  star(c,x,y,7.4,'#ffe6aa');c.fillStyle='#e3d6b4';cartouche(c,'POLARIS',x+28,y-3);c.restore()
}
function lunarSheet(c:Brush,w:number,h:number){
  const r=random(1072)
  fill(c,0,0,w,h,gradient(c,0,0,w*.6,h,['#c7aa82','#e0c79b','#cfb28a','#b29a79']))
  noise(c,w,h,r,2600,'rgba(250,227,182,.25)','rgba(98,79,64,.21)')
  for(const inset of [5,9,13]){c.strokeStyle='#7c6a54';c.lineWidth=inset===9?1:.65;c.strokeRect(inset,inset,w-2*inset,h-2*inset)}
  c.fillStyle='#554f46';c.textAlign='center';c.font='bold 18px Georgia, serif';cartouche(c,'SELENOGRAPHIA',w*.5,36,w-31)
  c.font='italic 10px Georgia, serif';cartouche(c,'Observations of the lunar surface',w*.5,52,w-27);line(c,24,61,w-24,61,'#897455',1)
  const moon=(xx:number,yy:number,rad:number,phase:number)=>{
    circle(c,xx,yy,rad,'#393e45');c.save();c.beginPath();c.arc(xx,yy,rad-.6,0,turn);c.clip()
    circle(c,xx,yy,rad*.98,radial(c,xx-rad*.48,yy-rad*.46,rad*.04,rad*1.49,[[0,'#e4d9bb'],[.57,'#b9b39f'],[.87,'#929198'],[1,'#626674']]))
    for(let i=0;i<105;i++){
      const angle=r()*turn,off=Math.sqrt(r())*rad,rr=rad*(.017+r()**2*.145)
      const px=xx+Math.cos(angle)*off,py=yy+Math.sin(angle)*off
      circle(c,px,py,rr,'rgba(84,84,93,.44)');c.strokeStyle='rgba(239,221,184,.68)';c.lineWidth=Math.max(.43,rr*.13);c.beginPath();c.arc(px,py,rr,-1.06,1.72);c.stroke()
    }
    if(phase>.05){c.fillStyle='rgba(43,48,55,.84)';c.beginPath();c.ellipse(xx+rad*(1.28-phase),yy,rad*.85,rad*1.11,0,0,turn);c.fill()}
    c.restore();circle(c,xx,yy,rad,'#706459',.92)
  }
  moon(w*.5,h*.36,w*.324,.22)
  for(const [i,phase]of [.91,.57,.10].entries())moon(w*(.244+i*.255),h*.677,w*.088,phase)
  c.fillStyle='#635947';c.font='italic 10px Georgia, serif';cartouche(c,'Mare Imbrium    ·    Sinus Iridum',w*.5,h*.578)
  c.font='9px Georgia, serif';cartouche(c,'I.               II.              III.',w*.5,h*.757);line(c,26,h*.80,w-26,h*.80,'#9b8565',.8)
  for(let j=0;j<4;j++){const y=h*.835+j*8;for(let x=31;x<w-31;){const len=5+Math.floor(r()*16);line(c,x,y,Math.min(w-32,x+len),y,'#897962',.55);x+=len+2+r()*4}}
}
function observationLog(c:Brush,w:number,h:number){
  const r=random(8805);fill(c,0,0,w,h,gradient(c,0,0,w,h,['#d4bd97','#e9d5aa','#c3a780']))
  c.textAlign='center';c.fillStyle='#645646';c.font='bold 16px Georgia, serif';cartouche(c,'TRANSIT OBSERVATIONS',w/2,24,w-23)
  line(c,13,32,w-13,32,'#957b5e',1)
  for(let i=0;i<10;i++)line(c,15,46+i*(h-55)/10,w-15,46+i*(h-55)/10,'#ad9879',.7)
  for(const f of [.18,.45,.70])line(c,w*f,36,w*f,h-10,'#ac9474',.6)
  for(let j=0;j<8;j++){
    const y=43+j*(h-55)/10;c.fillStyle='#605a4e';c.font='italic 9px Georgia, serif';c.textAlign='left';cartouche(c,String(12+j),20,y)
    for(const f of [.21,.48,.72]){let x=w*f;for(let k=0;k<6;k++){const d=2+r()*3;c.strokeStyle='#7e705a';c.lineWidth=.7;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+1,y-r()*4,x+d,y-.5);c.stroke();x+=d}}
  }
}
export function observatorySurfaces(a:Builder):void{
  const palette:[string,string,number][]=[
    ['obsIron','#354756',.42],['obsIronRim','#526875',.58],['obsEbony','#282a33',.31],['obsCopper','#ae704b',.67],
    ['obsCopperDark','#7f5142',.52],['obsPaleBrass','#d9b473',.82],['obsBronze','#aa854f',.72],['obsIvory','#d6c7a4',.42],
    ['obsWalnut','#735340',.33],['obsDomeA','#33465f',.39],['obsDomeB','#3e526b',.41],['obsDomeShadow','#283746',.24],
    ['obsParchment','#c6ae82',.26],['obsSlate','#53616e',.19],['obsSilver','#b3bac0',.82]
  ]
  for(const [name,color,spec]of palette){const m=a.material(name,{color,roughness:1-spec*.68,metalness:spec>.60?.42:.13});m.userData.spec=spec}
  a.mats.set('silk',a.canvasMat('obsWall',480,384,blueWall));a.mats.set('parquet',a.canvasMat('obsMeridianFloor',640,640,floorPlate))
  const panel=a.canvasMat('obsWallPanel',200,96,(c,w,h)=>{
    const r=random(283);fill(c,0,0,w,h,gradient(c,0,0,w*.12,h,['#39465a','#424e66','#343e52']))
    for(let i=0;i<145;i++){const x=r()*w,y=r()*h;line(c,x,y,Math.min(w,x+9+r()*25),y+.4,'rgba(143,147,159,.14)',.45+r())}
  })
  a.mats.set('panelwood',panel);a.mats.set('plaster',a.mats.get('obsDomeB')!);a.mats.set('plasterDark',a.mats.get('obsDomeShadow')!)
  const barrel=a.canvasMat('obsBarrel',320,112,barrelFinish,{roughness:.45});barrel.userData.spec=.86
  const lens=a.canvasMat('obsLens',224,224,lensGlass,{roughness:.20});lens.userData.spec=.36;lens.userData.glow=.65
  const chart=a.canvasMat('obsPlanisphere',512,512,polarMap);chart.userData.glow=.13
  a.canvasMat('obsLunarPlate',192,320,lunarSheet);a.canvasMat('obsLog',224,166,observationLog);a.canvasMat('obsScale',384,52,instrumentScale)
  a.canvasMat('obsTransitCircle',224,224,(c,w,h)=>{
    const r=w*.5
    fill(c,0,0,w,h,gradient(c,0,0,w,h,['#bd9a64','#edd29a','#a78152']))
    circle(c,r,r,r*.961,'#785a40',1.25)
    circle(c,r,r,r*.79,'#8d6a47',1.4)
    ringTicks(c,r,r,r*.939,120,r*.128,r*.057,'#493b37')
    for(let i=0;i<12;i++){
      const angle=i*turn/12
      star(c,r+r*.745*Math.sin(angle),r-r*.745*Math.cos(angle),i%3===0?3.6:2.1,'#554035')
    }
  })
  a.canvasMat('obsCopperSection',64,64,(c,w,h)=>{
    const r=random(379);fill(c,0,0,w,h,'#b3895b');for(let i=0;i<62;i++)line(c,i*2-62,0,i*2,h,i%4?'#a77c53':'#c29e6a',.75)
    noise(c,w,h,r,240,'rgba(232,203,156,.19)','rgba(91,64,49,.16)')
  })
  const ruby=a.material('obsRuby',{color:'#c96e4f',emissive:'#db7046',emissiveIntensity:1.04});ruby.userData.glow=.28
  const sky=a.material('obsNight',{color:'#16243d'});sky.userData.observingSky=true;sky.userData.glow=1
  prepareNightSky()
}

function align(a:Builder,position:Point,reference:Point,direction:Point){
  const T=a.T
  const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(...reference),new T.Vector3(...direction).normalize())
  return new T.Matrix4().compose(new T.Vector3(...position),rotation,new T.Vector3(1,1,1))
}
function turned(a:Builder,origin:Point,axis:Point,rim:Profile,material:string,sides=24,bore:number|Profile=0){
  const inner:Profile=typeof bore==='number'?[[rim[rim.length-1][0],bore],[rim[0][0],bore]]:bore.slice().reverse()
  const profile:Profile=[...rim,...inner,rim[0]]
  const g=new a.T.LatheGeometry(profile.map(([t,r])=>new a.T.Vector2(r,t)),sides)
  a.add(g,material,align(a,origin,up,axis),true)
}
function collar(a:Builder,o:Point,v:Point,t:number,length:number,outer:number,base:number,material:string,n=24){
  const bevel=Math.min(length*.23,.014)
  turned(a,o,v,[[t,outer-.007],[t+bevel,outer],[t+length-bevel,outer],[t+length,outer-.007]],material,n,base)
}
function ring(a:Builder,center:Point,axis:Point,r:number,wire:number,material:string,n=30){
  a.add(new a.T.TorusGeometry(r,wire,5,n),material,align(a,center,front,axis),true)
}
function radialFrame(axis:Point):[Point,Point]{
  const u=normal(cross(axis,Math.abs(axis[1])>.90?front:up))
  return [u,normal(cross(axis,u))]
}
function disk(a:Builder,center:Point,axis:Point,r:number,material:string,n=48){
  a.add(new a.T.CircleGeometry(r,n),material,align(a,center,front,axis))
}
function gear(a:Builder,center:Point,axis:Point,rad:number,bore:number,depth:number,teeth:number){
  const T=a.T,outline=new T.Shape()
  for(let j=0;j<teeth;j++){
    for(const [part,size]of [[0,.919],[.14,.919],[.30,1],[.66,1],[.82,.919]]){
      const theta=turn*(j+part)/teeth,x=Math.cos(theta)*rad*size,y=Math.sin(theta)*rad*size
      if(!j&&!part)outline.moveTo(x,y);else outline.lineTo(x,y)
    }
  }
  outline.closePath()
  const hole=new T.Path();hole.absarc(0,0,bore,0,turn,true);outline.holes.push(hole)
  const g=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false,curveSegments:12})
  a.add(g,'obsBronze',align(a,at(center,axis,-depth*.5),front,axis),true)
}
function wheel(a:Builder,center:Point,axis:Point,r:number,skin:string,spokes=4){
  ring(a,center,axis,r,.018,skin,24)
  const [u,v]=radialFrame(axis)
  for(let k=0;k<spokes;k++){
    const theta=k*turn/spokes,end=add(center,add(scale(u,Math.cos(theta)*r),scale(v,Math.sin(theta)*r)))
    a.rod(center,end,.013,skin,.016,6)
  }
  turned(a,center,axis,[[-.026,r*.24],[.021,r*.25],[.043,r*.18]],skin,10)
}
function objectiveLens(a:Builder,position:Point,axis:Point,r:number){
  const positions:number[]=[],uv:number[]=[],ix:number[]=[]
  const radialBands=4,n=32
  for(let side=0;side<2;side++){
    const start=positions.length/3
    positions.push(0,0,side===0?.027:-.018);uv.push(.5,.5)
    for(let j=1;j<=radialBands;j++){
      const rr=j/radialBands
      for(let i=0;i<n;i++){
        const theta=turn*i/n,x=Math.cos(theta)*rr,y=Math.sin(theta)*rr
        positions.push(x*r,y*r,side===0?.027*(1-rr*rr):-.010-.008*(1-rr*rr));uv.push(.5+x*.5,.5+y*.5)
      }
    }
    const emit=(x:number,y:number,z:number)=>{if(side===0)ix.push(x,y,z);else ix.push(x,z,y)}
    for(let i=0;i<n;i++)emit(start,start+1+i,start+1+(i+1)%n)
    for(let j=1;j<radialBands;j++)for(let i=0;i<n;i++){
      const k=start+1+(j-1)*n+i,l=start+1+(j-1)*n+(i+1)%n
      emit(k,k+n,l+n);emit(k,l+n,l)
    }
  }
  const edge=1+(radialBands-1)*n,back=1+radialBands*n
  for(let i=0;i<n;i++){const p=edge+i,q=edge+(i+1)%n;ix.push(p,q+back,q,p,p+back,q+back)}
  const g=new a.T.BufferGeometry()
  g.setAttribute('position',new a.T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new a.T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
  a.add(g,'obsLens',align(a,position,front,axis),true)
}
function transitMount(a:Builder,pivot:Point,trunnion:Point){
  const yaw=Math.atan2(-trunnion[2],trunnion[0]),across:Point=[-trunnion[2],0,trunnion[0]]
  const floor:Point=[pivot[0],-3.595,pivot[2]],height=pivot[1]-floor[1]
  const fixture=(offset:number,rise:number,depth=0):Point=>add(at(floor,trunnion,offset),add([0,rise,0],scale(across,depth)))
  a.box(...fixture(0,.054),1.32,.108,.57,'obsSlate',0,yaw)
  a.box(...fixture(0,.121),1.25,.046,.527,'obsIronRim',0,yaw)
  for(const hand of [-1,1]){
    const column=(y:number,d=0)=>fixture(.402*hand,y,d)
    const base=column(.142)
    turned(a,base,up,[[0,.191],[.039,.203],[.068,.201],[.107,.159],[.176,.140],[.211,.133],[height-.42,.090],[height-.37,.118],[height-.31,.122],[height-.275,.109]],'obsIron',16)
    for(const rise of [.106,height-.385])collar(a,base,up,rise,.027,rise<1?.164:.127,rise<1?.136:.091,'obsBronze',16)
    for(const offset of [-1,1]){
      const shoe=column(.185,offset*.171)
      a.rod(shoe,column(.62,offset*.073),.052,'obsIronRim',.045,6)
      a.cyl(shoe[0],shoe[1]-.011,shoe[2],.066,.078,.060,'obsBronze',8)
    }
    const axle=(offset:number)=>at(pivot,trunnion,hand*offset)
    a.rod(column(height-.20),axle(.402),.109,'obsIronRim',.125,12)
    a.rod(axle(.164),axle(.505),.065,'obsSilver',.065,14)
    turned(a,axle(.405),trunnion,[[-.087,.098],[-.076,.126],[.068,.126],[.083,.101]],'obsIronRim',22,.057)
    ring(a,axle(.497),trunnion,.081,.010,'obsBronze',24)
  }
  const graduated=at(pivot,trunnion,-.543)
  turned(a,graduated,trunnion,[[-.034,.268],[-.020,.278],[.019,.278],[.030,.265]],'obsBronze',48,.211)
  const face=at(graduated,trunnion,-.035)
  a.add(new a.T.RingGeometry(.207,.268,48), 'obsTransitCircle',align(a,face,front,scale(trunnion,-1)))
  ring(a,face,trunnion,.271,.007,'obsPaleBrass',42)
  for(let i=0;i<6;i++){
    const angle=turn*i/6
    const spoke=add(scale(across,Math.cos(angle)),scale(up,Math.sin(angle)))
    a.rod(at(graduated,spoke,.057),at(graduated,spoke,.217),.016,'obsBronze',.013,7)
  }
  turned(a,graduated,trunnion,[[-.053,.053],[-.041,.075],[.032,.075],[.045,.052]],'obsPaleBrass',16)
  const index=at(graduated,trunnion,-.048)
  a.rod(add(index,[0,-.287,0]),add(index,[0,-.226,0]),.014,'obsEbony',.002,6)
  a.rod(add(index,[0,-.292,0]),fixture(-.42,height-.286),.016,'obsIronRim',.024,7)
  const slowMotion=at(pivot,trunnion,.548)
  gear(a,slowMotion,trunnion,.193,.052,.032,32)
  const screw=add(slowMotion,[0,-.186,0])
  a.rod(at(screw,across,-.145),at(screw,across,.18),.025,'obsSilver',.029,10)
  for(let i=-2;i<=2;i++)collar(a,screw,across,i*.024,.014,.038,.025,'obsBronze',10)
  wheel(a,at(screw,across,.190),across,.082,'obsPaleBrass')
  for(const side of [-1,1]){
    const foot=at(screw,across,.119*side)
    a.rod(foot,fixture(.408,height-.26,.119*side),.028,'obsIron',.032,7)
  }
}

function refractor(a:Builder){
  const pivot=telescopeMount,axis=observingAxis.toArray(),[side,down]=radialFrame(axis),upper=scale(down,-1)
  transitMount(a,pivot,side)
  const barrel:Profile=[[-.777,.080],[-.748,.100],[-.699,.104],[-.626,.142],[-.577,.151],[-.18,.156],[.48,.165],[.771,.171],[.803,.178]]
  turned(a,pivot,axis,barrel,'obsBarrel',28,barrel.map(([t,r])=>[t,r-.012]))
  for(const [t,r,width]of [[-.68,.121,.025],[-.572,.157,.027],[.413,.171,.017],[.75,.181,.04]]){
    collar(a,pivot,axis,t,width,r+.006,r-.018,'obsPaleBrass',28)
  }
  collar(a,pivot,axis,-.067,.132,.191,.148,'obsIronRim',28)
  for(const t of [-.068,.05])collar(a,pivot,axis,t,.019,.196,.183,'obsBronze',28)
  const hood:Profile=[[.782,.177],[.803,.191],[.842,.201],[.877,.205],[1.074,.216],[1.102,.222],[1.132,.222]]
  turned(a,pivot,axis,hood,'obsBronze',32,hood.map(([t,r])=>[t,r-.014]))
  turned(a,pivot,axis,[[.86,.184],[1.105,.202]],'obsEbony',32,[[.86,.176],[1.105,.194]])
  collar(a,pivot,axis,1.104,.031,.229,.203,'obsPaleBrass',32)
  objectiveLens(a,onOpticalAxis(1.046),axis,.191)
  collar(a,pivot,axis,1.047,.023,.202,.185,'obsEbony',30)
  for(const [t,r]of [[-.51,.139],[.15,.148],[.655,.157]])collar(a,pivot,axis,t,.011,r,r-.021,'obsEbony',22)

  const ocular=onOpticalAxis(eyepieceDistance)
  turned(a,pivot,axis,[[-1.034,.053],[-1.010,.066],[-.973,.064],[-.951,.051],[-.924,.050],[-.905,.065],[-.880,.064],[-.849,.079],[-.814,.081],[-.803,.094],[-.752,.095]],'obsPaleBrass',20,.043)
  collar(a,pivot,axis,eyepieceDistance+.006,.046,.080,.060,'obsEbony',24)
  turned(a,ocular,axis,[[0,.065],[.008,.067],[.014,.063]],'obsEbony',32,[[0,.046],[.008,.044],[.014,.044]])
  ring(a,ocular,axis,.065,.003,'obsBronze',28)
  disk(a,at(ocular,axis,.008),scale(axis,-1),.046,'obsNight',40)
  for(const direction of [side,upper,scale(side,-1),scale(upper,-1)])
    a.rod(at(ocular,direction,.041),at(ocular,direction,.0457),.00062,'obsBronze',.00074,6)
  const focuser=at(at(pivot,axis,-.802),upper,-.101)
  a.rod(at(focuser,side,-.096),at(focuser,side,.115),.016,'obsSilver',.018,10)
  for(const offset of [-.1,.10])turned(a,at(focuser,side,offset),side,[[-.018,.046],[-.011,.054],[.012,.054],[.017,.046]],'obsBronze',14)
  const finder=add(at(pivot,axis,.02),add(scale(side,-.09),scale(upper,.198)))
  turned(a,finder,axis,[[-.346,.022],[-.328,.034],[-.249,.032],[-.221,.043],[.193,.045],[.22,.056],[.276,.059]],'obsBronze',16,.020)
  collar(a,finder,axis,-.355,.035,.038,.024,'obsEbony',16)
  disk(a,at(finder,axis,.269),axis,.045,'obsLens',18)
  for(const t of [-.173,.130]){
    const holder=at(finder,axis,t)
    a.rod(at(holder,upper,-.103),at(holder,upper,-.035),.018,'obsIronRim',.023,7)
    ring(a,holder,axis,.047,.008,'obsPaleBrass',18)
  }
}

const {rise:domeRise,radius:domeRadius,base:domeBase,shutterEdge,shutterEnd}=observatoryDome
function domePoint(crossfall:number,meridian:number,offset=0):Point{
  const transverse=Math.cos(crossfall),radius=domeRadius+offset
  return [radius*Math.sin(crossfall),domeBase+(domeRise+offset)*transverse*Math.sin(meridian),-radius*transverse*Math.cos(meridian)]
}
function shellPanel(a:Builder,west:number,east:number,near:number,far:number,offset:number,thickness:number,material:string){
  const columns=Math.max(2,Math.ceil((east-west)/.22)),rows=Math.max(2,Math.ceil((far-near)/.18))
  const vertices:number[]=[],uv:number[]=[],indices:number[]=[],stride=columns+1,surface=(rows+1)*stride
  const skins=thickness?2:1
  for(let skin=0;skin<skins;skin++)for(let row=0;row<=rows;row++)for(let column=0;column<=columns;column++){
    const u=column/columns,v=row/rows
    vertices.push(...domePoint(west+(east-west)*u,near+(far-near)*v,offset+skin*thickness));uv.push(u,v)
  }
  const quad=(p:number,q:number,r:number,s:number)=>indices.push(p,q,r,p,r,s)
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const k=j*stride+i
    quad(k,k+1,k+stride+1,k+stride)
    if(thickness)quad(k+surface,k+stride+surface,k+stride+1+surface,k+1+surface)
  }
  if(thickness){
    for(let i=0;i<columns;i++){
      const top=rows*stride+i
      quad(i,i+surface,i+surface+1,i+1);quad(top,top+1,top+surface+1,top+surface)
    }
    for(let j=0;j<rows;j++){
      const l=j*stride,r=l+columns
      quad(l,l+stride,l+stride+surface,l+surface);quad(r,r+surface,r+stride+surface,r+stride)
    }
  }
  const geometry=new a.T.BufferGeometry()
  geometry.setAttribute('position',new a.T.Float32BufferAttribute(vertices,3));geometry.setAttribute('uv',new a.T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices);geometry.computeVertexNormals();a.add(geometry,material,new a.T.Matrix4(),!!thickness)
}
function domeRib(a:Builder,points:Point[],radius:number,material:string){
  for(let i=1;i<points.length;i++)a.rod(points[i-1],points[i],radius,material,radius,7)
}
function cupola(a:Builder){
  const steps=16
  for(const side of [-1,1]){
    const edges=[shutterEdge,.48,.66,.905,1.14,1.365,Math.PI/2]
    for(let i=0;i<edges.length-1;i++){
      const a0=side*edges[i],a1=side*edges[i+1],west=Math.min(a0,a1),east=Math.max(a0,a1);
      shellPanel(a,west,east,0,Math.PI,i===0?-.045:0,.048,i===0?'obsCopperDark':i%2?'obsDomeB':'obsDomeA')
      const points=Array.from({length:steps+1},(_,j)=>domePoint(a0,j*Math.PI/steps,i===0?-.095:-.023))
      domeRib(a,points,i===0?.044:.025,i===0?'obsPaleBrass':'obsCopperDark')
    }
    for(let rib=1;rib<8;rib++){
      const angle=rib*Math.PI/8
      const points=Array.from({length:9},(_,j)=>domePoint(side*(.49+(Math.PI/2-.49)*j/8),angle,-.033))
      domeRib(a,points,rib===4?.033:.018,rib===4?'obsIronRim':'obsBronze')
    }
    for(let i=1;i<steps;i++){
      const point=domePoint(side*.429,i*Math.PI/steps,-.083)
      if(!point.some(v=>a.grid.onCut(v,.055)))a.ball(...point,.033,.029,.029,'obsPaleBrass',6)
    }
  }
  shellPanel(a,-shutterEdge,shutterEdge,shutterEnd,Math.PI,0,.058,'obsDomeShadow')
  domeRib(a,Array.from({length:9},(_,i)=>domePoint(shutterEdge*(i/4-1),shutterEnd,-.035)),.044,'obsCopper')
  const previousKind=a.kind,previousCast=a.cast
  a.kind='observing-aperture';a.cast=0
  shellPanel(a,-shutterEdge-.016,shutterEdge+.016,.004,shutterEnd+.022,.138,0,'obsNight')
  a.kind=previousKind;a.cast=previousCast
  const center:Point=[0,domeBase,0]
  turned(a,center,up,[[-.104,3.38],[-.084,3.42],[-.052,3.422],[.017,3.402],[.058,3.397]],'obsIronRim',48,3.302)
  turned(a,center,up,[[-.079,3.382],[-.061,3.398],[-.044,3.394]],'obsBronze',48,3.276)
  for(const angle of [-Math.PI*.75,-Math.PI*.25,Math.PI*.25,Math.PI*.75]){
    const v:Point=[Math.cos(angle),0,Math.sin(angle)],p=scale(v,3.33),wall=scale(v,4.75)
    p[1]=1.84;wall[1]=1.84
    a.rod(wall,p,.086,'obsIron',.076,8);a.rod(add(wall,[0,-.50,0]),at(p,v,.05),.063,'obsIronRim',.052,8)
    a.cyl(wall[0],1.59,wall[2],.091,.097,.572,'obsBronze',8)
  }
}
function charts(a:Builder){
  const t=a.T,north:Point=[-.96,.26,-3.475],r=1.29
  const off=(z:number)=>at(north,front,z)
  turned(a,north,front,[[-.088,1.254],[-.063,1.319],[-.038,1.34],[.028,1.34],[.061,1.289]],'obsWalnut',56)
  turned(a,north,front,[[.032,1.297],[.042,1.324],[.077,1.326],[.108,1.303]],'obsCopper',56,1.267)
  disk(a,off(.075),front,r,'obsPlanisphere',64)
  ring(a,off(.091),front,1.280,.020,'obsPaleBrass',56)
  const arm:Point=[Math.cos(.58),Math.sin(.58),0],pivot=off(.117)
  const begin=at(pivot,arm,-1.01),end=at(pivot,arm,1.21)
  a.rod(begin,end,.013,'obsBronze',.024,7)
  for(const d of [-.98,.84,1.15]){
    const p=at(pivot,arm,d)
    ring(a,at(p,front,.008),front,.048,.010,'obsPaleBrass',16)
    a.rod(p,at(p,front,.051),.015,'obsBronze',.019,8)
  }
  turned(a,pivot,front,[[0,.057],[.019,.082],[.039,.068],[.057,.037]],'obsPaleBrass',16)
  for(let i=0;i<12;i++){
    const theta=i*turn/12,x=north[0]+Math.cos(theta)*1.307,y=north[1]+Math.sin(theta)*1.307
    turned(a,[x,y,-3.377],front,[[0,.016],[.014,.017],[.019,.011]],'obsBronze',6)
  }
  const lunar=(u:number,v:number,relief:number):Point=>[3.478-relief,.19+v,-.17+u]
  a.box(...lunar(0,0,-.023),.047,1.87,1.18,'obsWalnut')
  for(const s of [-1,1]){
    a.box(...lunar(s*.55,0,.013),.037,1.84,.037,'obsBronze')
    a.rod(lunar(-.609,s*.94,.018),lunar(.609,s*.94,.018),.035,'obsEbony',.035,12)
    for(const end of [-1,1])turned(a,lunar(end*.610,s*.94,.018),[0,0,end],[[0,.043],[.036,.051],[.057,.034]],'obsBronze',10)
    a.rod(lunar(s*.401,.950,0),lunar(0,1.18,-.044),.008,'obsBronze',.008,5)
  }
  a.mesh(new t.PlaneGeometry(1.073,1.78),'obsLunarPlate',...lunar(0,0,.019),0,-Math.PI/2)

}
function lantern(a:Builder){
  const x=-2.87,z=-2.10,base:Point=[x,-2.011,z]
  turned(a,base,up,[[0,.180],[.024,.194],[.052,.187],[.067,.139],[.104,.122],[.134,.077],[.273,.080],[.294,.127],[.321,.139],[.363,.119]],'obsCopperDark',12)
  turned(a,base,up,[[.329,.107],[.362,.125],[.467,.136],[.584,.126],[.601,.111]],'obsRuby',6)
  turned(a,base,up,[[.585,.134],[.601,.159],[.620,.157],[.637,.130],[.678,.100],[.682,.061],[.732,.059],[.741,.072],[.753,.072]],'obsCopperDark',12,.042)
  collar(a,base,up,.344,.019,.133,.110,'obsBronze',12)
  for(let i=0;i<6;i++){
    const theta=turn*(i+.5)/6,dx=Math.cos(theta),dz=Math.sin(theta)
    a.rod([x+dx*.114,base[1]+.341,z+dz*.114],[x+dx*.124,base[1]+.598,z+dz*.124],.010,'obsBronze',.011,6)
  }
  const top=add(base,[0,.746,0]);ring(a,add(top,[0,.019,-.043]),normal([0,.91,.38]),.055,.009,'obsBronze',14)
  turned(a,[x+.134,-1.877,z],front,[[-.047,.022],[.037,.028],[.049,.034]],'obsBronze',8)
}
function bureau(a:Builder){
  const x=-2.973,z=-1.91
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const xx=x+sx*.283,zz=z+sz*.857
    a.lathe(xx,-3.595,zz,[[.087,0],[.095,.031],[.107,.073],[.085,.107],[.077,.165],[.092,.21]],'obsWalnut',8)
  }
  a.box(x,-2.785,z,.739,1.179,1.954,'obsWalnut')
  for(const [yy,w,h,d,m]of [[-3.390,.80,.11,2.009,'woodgrain'],[-3.323,.768,.042,1.995,'obsBronze'],[-2.102,.806,.080,2.012,'woodgrain'],[-2.043,.837,.054,2.073,'obsWalnut']]as[number,number,number,number,string][]){
    a.box(x,yy,z,w,h,d,m)
  }
  const face=x+.394
  for(const s of [-1,1]){
    a.box(face-.009,-2.724,z+s*.929,.053,1.145,.064,'woodgrain')
    for(const y of [-3.26,-2.206])a.box(face-.006,y,z+s*.929,.059,.044,.079,'obsBronze')
  }
  for(let i=0;i<6;i++){
    const yy=-3.205+i*.174
    a.box(face-.006,yy,z,.048,.153,1.775,'woodgrain')
    a.box(face+.016,yy,z,.023,.104,1.708,'obsWalnut')
    a.box(face+.035,yy+.004,z,.014,.068,.21,'obsBronze')
    a.box(face+.043,yy+.005,z,.006,.038,.148,'obsParchment')
    for(const s of [-1,1]){
      const pull=z+s*.59
      for(const dz of [-.065,.065])a.rod([face+.014,yy+.009,pull+dz],[face+.070,yy+.009,pull+dz],.015,'obsBronze',.016,7)
      a.rod([face+.071,yy+.009,pull-.071],[face+.071,yy+.009,pull+.071],.018,'obsPaleBrass',.018,7)
    }
  }
  a.box(x+.053,-2.002,z+.555,.418,.028,.52,'obsEbony',0,-.12)
  a.mesh(new a.T.PlaneGeometry(.390,.485),'obsLog',x+.054,-1.985,z+.554,-Math.PI/2,0,.123)
  for(let i=0;i<3;i++){
    const start:Point=[x-.206,-1.981+i*.041,z-.66+i*.043],axis=normal([.98,0,.1+i*.060])
    turned(a,start,axis,[[-.024,.020],[-.009,.032],[.406+i*.064,.032],[.421+i*.064,.029]],'obsParchment',10,.013)
    collar(a,start,axis,.18,.036,.035,.02,'obsCopperDark',10)
  }
  const ink:Point=[x-.10,-2.014,z+.169]
  turned(a,ink,up,[[0,.034],[.010,.055],[.086,.048],[.095,.034]],'obsEbony',8)
  collar(a,ink,up,.087,.023,.043,.023,'obsBronze',9)
  a.rod(add(ink,[-.002,.092,.003]),add(ink,[-.094,.270,.033]),.004,'obsWalnut',.009,6)
  lantern(a)
}
function observerChair(a:Builder){
  const eye=onOpticalAxis(eyepieceDistance-eyeRelief),heading=normal([observingAxis.x,0,observingAxis.z]),yaw=Math.atan2(heading[0],heading[2])
  const x=eye[0]-heading[0]*.20,z=eye[2]-heading[2]*.20,y=-3.57
  const local=(xx:number,yy:number,zz:number):Point=>{
    const dx=xx*Math.cos(yaw)+zz*Math.sin(yaw),dz=-xx*Math.sin(yaw)+zz*Math.cos(yaw)
    return [x+dx,y+yy*.67,z+dz]
  }
  for(const side of [-1,1]){
    a.rod(local(side*.250,0,-.226),local(side*.215,1.650,-.014),.041,'woodgrain',.038,8)
    a.rod(local(side*.244,0,.349),local(side*.216,1.130,-.092),.041,'obsWalnut',.036,8)
    const pin=local(side*.223,1.127,-.092)
    a.rod(pin,add(pin,[side*.036,0,0]),.051,'obsBronze',.044,8)
    a.rod(local(side*.22,.930,-.13),local(side*.22,.816,.090),.027,'obsIron',.025,8)
    a.rod(local(side*.22,.822,.085),local(side*.22,.957,.234),.025,'obsIron',.026,8)
  }
  for(const h of [.227,.471,.711,.962,1.314,1.55]){
    const zz=-.226+.212*h/1.650
    a.rod(local(-.218,h,zz),local(.218,h,zz),h>1.3?.043:.026,'obsWalnut',h>1.3?.043:.026,8)
  }
  a.rod(local(-.23,.105,.307),local(.23,.105,.307),.030,'obsWalnut',.030,8)
  const s=local(0,.954,.082)
  a.box(...s,.561,.055,.383,'woodgrain',0,yaw)
  for(const off of [-.114,-.038,.038,.114])a.box(...local(0,.989,off+.08),.547,.025,.070,'obsWalnut',0,yaw)
}
function quadrantStand(a:Builder){
  const x=-1.82,z=2.86,shelf:Point=[x,-2.67,z]
  for(const xx of [-.32,.32])for(const zz of [-.21,.21]){
    a.rod([x+xx*1.12,-3.59,z+zz*1.12],[x+xx,-2.69,z+zz],.034,'obsWalnut',.050,8)
  }
  a.box(x,-2.79,z,.752,.196,.53,'obsWalnut')
  a.box(x,-2.681,z,.822,.067,.603,'woodgrain')
  const pedestal=add(shelf,[0,.029,0])
  turned(a,pedestal,up,[[0,.185],[.033,.183],[.054,.126],[.091,.092],[.108,.064],[.169,.056],[.191,.073]],'obsBronze',16)
  const axis=normal([.26,0,1]),across=normal([1,0,-.26]),center=add(shelf,[0,.645,0])
  a.rod(add(pedestal,[0,.158,0]),at(center,axis,-.032),.039,'obsIronRim',.030,8)
  const spoke=(theta:number,r:number)=>add(center,add(scale(across,Math.sin(theta)*r),[0,-Math.cos(theta)*r,0]))
  const arc=(r:number,wire:number,mat:string)=>{
    const count=10
    for(let i=0;i<count;i++){
      const from=-.78+i*1.56/count,to=from+1.56/count
      a.rod(spoke(from,r),spoke(to,r),wire,mat,wire,6)
    }
  }
  arc(.395,.019,'obsPaleBrass');arc(.345,.014,'obsBronze')
  for(const theta of [-.78,-.41,0,.41,.78])a.rod(center,spoke(theta,.39),.013,'obsBronze',.018,6)
  const point=at(center,axis,.036),incline=normal(add(scale(across,.74),[0,.51,0]))
  turned(a,point,incline,[[-.20,.021],[-.173,.033],[-.15,.028],[.175,.028],[.22,.038],[.238,.037]],'obsEbony',10,.013)
  const index=at(spoke(.24,.406),axis,.041);a.rod(point,index,.013,'obsCopper',.021,6)
  turned(a,point,axis,[[0,.043],[.022,.048],[.036,.027]],'obsPaleBrass',10)
}
export function buildObservatory(a:Builder):void{
  const first=a.parts.length
  cupola(a);charts(a);bureau(a);observerChair(a);quadrantStand(a);refractor(a)
  const copper=new Set(['obsBronze','obsPaleBrass','obsCopper','obsCopperDark','obsScale','obsBarrel'])
  const section=a.mats.get('obsCopperSection')!
  for(const part of a.parts.slice(first))if(copper.has(part.mat.name))part.cutMaterial=section
}
