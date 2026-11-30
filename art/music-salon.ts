import type {Vector2} from 'three';
import type {Builder} from '../src/geometry';
import {random} from '../src/materials';
import {place as placeAsset} from './era-craft';

type XY = [number, number];
type XYZ = [number, number, number];
type Ink = CanvasRenderingContext2D;
const tau = Math.PI * 2;

function leaf(c:Ink, x:number, y:number, angle:number, length:number, width:number, color:string) {
  c.save(); c.translate(x,y); c.rotate(angle); c.beginPath(); c.moveTo(0,0);
  c.bezierCurveTo(-width*.7,-length*.28,-width,-length*.67,0,-length);
  c.bezierCurveTo(width*.4,-length*.65,width,-length*.24,0,0); c.fillStyle=color; c.fill(); c.restore();
}

function silk(c:Ink, w:number, h:number) {
  c.fillStyle='#50405e'; c.fillRect(0,0,w,h);
  const randomise=random(1875);
  for(let x=0;x<w;x+=3){c.fillStyle=x%2?'#594763':'#483c58'; c.fillRect(x,0,1,h)}
  const print=(x:number,y:number)=>{
    c.save(); c.translate(x,y);
    for(const face of [-1,1]){
      c.save();c.scale(face,1);c.lineWidth=1.4; c.strokeStyle='#897084';
      c.beginPath(); c.moveTo(0,28); c.bezierCurveTo(4,11,26,11,26,-5); c.bezierCurveTo(26,-16,14,-17,16,-8);c.stroke();
      leaf(c,4,18,.9,13,3.4,'#9b838d');leaf(c,11,12,.22,11,3,'#75657c');leaf(c,21,4,.96,9,2.7,'#a18780');
      c.strokeStyle='#62536f';c.lineWidth=1.7;c.beginPath();c.moveTo(2,-29);c.bezierCurveTo(9,-17,7,-11,4,-3);c.bezierCurveTo(18,-19,26,-29,34,-31);c.stroke();
      leaf(c,8,-6,.76,16,4.7,'#84718a'); leaf(c,5,0,.29,14,3.2,'#ae927a');
      c.restore();
    }
    leaf(c,0,-4,0,16,4,'#b59a8b'); leaf(c,0,4,0,8,2.6,'#79677b');
    c.fillStyle='#c0a893';c.beginPath();c.arc(0,24,1.7,0,tau);c.fill();c.restore();
  };
  for(let j=-1;j<12;j++)for(let i=-1;i<12;i++)print((i+(j&1)*.5)*72,j*58);
  for(let k=0;k<3200;k++){c.fillStyle=k%3?'rgba(234,206,180,.045)':'rgba(32,26,47,.09)';c.fillRect(randomise()*w,randomise()*h,1,1+randomise()*3)}
}

function walnutPanels(c:Ink,w:number,h:number) {
  const rand=random(1903);c.fillStyle='#54483d';c.fillRect(0,0,w,h);
  for(let j=0;j<120;j++){
    const y=rand()*h,curve=rand()*4;c.strokeStyle=j%4?'#514139':'#78634b';c.lineWidth=.4+rand();c.globalAlpha=.45;
    c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.43,y-curve,w*.56,y+curve*2,w,y+curve*.25);c.stroke();
  }
  c.globalAlpha=1;
}

function marquetry(c:Ink,w:number,h:number) {
  const rand=random(1867),unit=w/7;
  c.fillStyle='#654d38';c.fillRect(0,0,w,h);
  const timbers=['#986f49','#a67c55','#725440','#8e694b','#a07952','#835e41','#ba8e5b'];
  function veneer(x:number,y:number,rotation:number,points:XY[]){
    c.save();c.translate(x,y);c.rotate(rotation);c.beginPath();points.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));c.closePath();
    c.fillStyle=timbers[Math.floor(rand()*timbers.length)];c.fill();c.save();c.clip();
    for(let k=0;k<24;k++){
      const yy=rand()*unit-unit*.5;c.beginPath();c.strokeStyle=k%3?'rgba(64,39,28,.17)':'rgba(226,183,128,.26)';c.lineWidth=.7;
      c.moveTo(-unit,yy);c.bezierCurveTo(-unit*.2,yy+2,unit*.2,yy-3,unit,yy+1);c.stroke();
    }
    c.restore();c.strokeStyle='#654d38';c.lineWidth=1.1;c.stroke();c.restore();
  }
  for(let row=0;row<7;row++)for(let col=0;col<7;col++){
    const x=(col+.5)*unit,y=(row+.5)*unit,half=unit*.48;
    for(let j=0;j<4;j++){
      veneer(x,y,j*Math.PI/2,[[0,0],[-half,-half],[0,-half]]);
      veneer(x,y,j*Math.PI/2,[[0,0],[0,-half],[half,-half]]);
    }
    c.strokeStyle='#a58359';c.lineWidth=1;c.strokeRect(col*unit+1,row*unit+1,unit-2,unit-2);
  }
  for(const [i,thick,col] of [[10,8,'#523f34'],[17,3,'#ccb281'],[23,6,'#775940'],[28,2,'#c7ab73']] as [number,number,string][]){c.strokeStyle=col;c.lineWidth=thick;c.strokeRect(i,i,w-2*i,h-2*i)}
}

function salonCarpet(c:Ink,w:number,h:number) {
  const indigo='#3d3b56',ox='#955347',lilac='#8a7386',gold='#b79464',ivory='#cdb992';
  c.fillStyle=indigo;c.fillRect(0,0,w,h);
  const line=(i:number,b:number,color:string)=>{c.strokeStyle=color;c.lineWidth=b;c.strokeRect(i,i,w-2*i,h-2*i)};
  line(5,8,'#a47e50');line(12,4,'#262f38');line(26,23,ox);line(40,4,ivory);line(48,9,'#645873');line(55,3,gold);
  const diamond=(x:number,y:number,r:number,fill:string)=>{c.fillStyle=fill;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.78,y);c.lineTo(x,y+r);c.lineTo(x-r*.78,y);c.closePath();c.fill()};
  const sprig=(x:number,y:number,s:number)=>{
    c.save();c.translate(x,y);c.scale(s,s);
    for(let i=0;i<4;i++){c.rotate(Math.PI*.5);leaf(c,0,-3,0,17,4.5,ivory);leaf(c,3,-5,.70,13,3,lilac);leaf(c,-3,-5,-.7,13,3,lilac)}
    diamond(0,0,4.8,ox);c.restore();
  };
  for(let x=26;x<w-16;x+=24){diamond(x,26,7,gold);diamond(x,h-26,7,gold)}
  for(let y=50;y<h-31;y+=24){diamond(26,y,7,gold);diamond(w-26,y,7,gold)}
  for(let j=0;j<14;j++)for(let i=0;i<12;i++){
    const x=82+(i+(j&1)*.5)*44,y=77+j*41;if(x>w-68||y>h-67)continue;
    if((i+j)%3===0)sprig(x,y,.39);else diamond(x,y,3.5,lilac);
  }
  c.save();c.translate(w/2,h/2);
  for(const [rx,ry,lw,col] of [[w*.33,h*.315,5,gold],[w*.31,h*.298,2,ivory],[w*.275,h*.265,3,lilac]] as [number,number,number,string][]){
    c.strokeStyle=col;c.lineWidth=lw;c.beginPath();for(let j=0;j<=128;j++){const t=j*tau/128,r=1+.06*Math.cos(t*8);const x=Math.cos(t)*rx*r,y=Math.sin(t)*ry*r;j?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
  }
  diamond(0,0,113,gold);diamond(0,0,106,ox);diamond(0,0,92,'#745969');diamond(0,0,72,indigo);sprig(0,0,2.65);
  for(let i=0;i<8;i++){const t=tau*i/8;sprig(Math.cos(t)*w*.248,Math.sin(t)*h*.227,.78)}c.restore();
  for(const x of [78,w-78])for(const y of [81,h-81])sprig(x,y,1.15);
  for(let y=0;y<h;y+=3){c.fillStyle=y%2?'rgba(210,194,159,.11)':'rgba(25,29,42,.18)';c.fillRect(0,y,w,1)}
}

function metal(c:Ink,w:number,h:number,light:boolean) {
  const base=light?'#b9b6a7':'#bc9e72',rim=light?'#776e5a':'#826a47',gold='#e3c885';
  c.fillStyle=base;c.fillRect(0,0,w,h);const r=random(light?721:857);
  for(let x=0;x<w;x+=2){c.globalAlpha=.045+r()*.045;c.fillStyle=x%6?'#4a493f':'#f7e5b5';c.fillRect(x,0,1,h)}c.globalAlpha=1;
  for(const y of [h*.086,h*.855]){
    c.fillStyle=rim;c.fillRect(0,y-3,w,11);c.fillStyle=gold;c.fillRect(0,y-1,w,2);c.fillRect(0,y+5,w,2);
    c.strokeStyle=rim;c.lineWidth=1.25;c.beginPath();
    for(let i=0;i<=12;i++){const x=i*w/12;c.moveTo(x-5,y+8);c.quadraticCurveTo(x+2,y+10,x,y+17);c.quadraticCurveTo(x+6,y+12,x+6,y+8)}c.stroke();
  }
}

function paintedMaple(c:Ink,w:number,h:number){
  const rand=random(1811),gold='#d9b679',stem='#71523a',plum='#854655',violet='#665475';
  c.fillStyle='#b58b5d';c.fillRect(0,0,w,h);
  for(let i=0;i<210;i++){
    const x=rand()*w,drift=rand()*13;c.lineWidth=.4+rand()*.9;c.strokeStyle=i%3?'rgba(92,63,43,.18)':'rgba(245,194,128,.25)';
    c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+drift,h*.22,x-drift,h*.53,x+drift*.35,h);c.stroke();
  }
  for(const x of [.16,.185,.86,.878]){c.fillStyle=x===.185||x===.86?gold:stem;c.fillRect(x*w,0,w*.011,h)}
  const cx=w*.528;
  c.save();c.translate(cx,h*.66);c.scale(w/220,h/540);
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);c.strokeStyle=stem;c.lineWidth=2.3;
    c.beginPath();c.moveTo(1,112);c.bezierCurveTo(1,80,52,64,32,31);c.bezierCurveTo(21,12,1,26,13,35);c.bezierCurveTo(21,40,24,29,19,28);c.stroke();
    c.beginPath();c.moveTo(3,77);c.bezierCurveTo(6,29,35,6,21,-27);c.bezierCurveTo(12,-49,9,-61,21,-75);c.stroke();
    leaf(c,18,66,.09,34,6,violet);leaf(c,29,51,.99,18,4.5,plum);leaf(c,13,46,.32,24,5.8,gold);
    leaf(c,18,11,.74,29,5.8,violet);leaf(c,22,-9,.75,18,4.2,plum);leaf(c,13,-39,.07,19,4.3,violet);
    for(let j=0;j<3;j++){leaf(c,21,-75,-.55+j*.55,12,3.3,j===1?gold:plum)}
    c.restore();
  }
  leaf(c,0,48,0,45,7.9,plum);leaf(c,0,30,0,26,3.6,gold);leaf(c,0,-22,0,44,6.5,violet);
  for(const dy of [-155,-106,128]){leaf(c,0,dy,0,17,4,plum);leaf(c,0,dy+10,Math.PI,11,3,gold)}
  c.restore();
  for(const ratio of [.105,.122,.897,.914]){c.fillStyle=ratio===.122||ratio===.897?gold:stem;c.fillRect(0,ratio*h,w,h*.006)}
}

export function salonSurfaces(a:Builder):void {
  a.mats.set('silk',a.canvasMat('salonIrisSilk',720,580,silk));
  a.mats.set('panelwood',a.canvasMat('salonSmokeMarquetry',224,112,walnutPanels,{roughness:.72}));
  a.mats.set('parquet',a.canvasMat('salonParquet',700,700,marquetry,{roughness:.73}));
  a.mats.set('rug',a.canvasMat('salonAubusson',516,680,salonCarpet,{roughness:.97}));
  a.mats.set('plaster',a.material('salonLimestone',{color:'#b9ab9b'}));
  a.mats.set('plasterDark',a.material('salonCornice',{color:'#807b73'}));
  a.canvasMat('salonPaintedMaple',192,448,paintedMaple,{roughness:.60}).userData.spec=.25;
  a.canvasMat('salonSpottedTin',144,256,(c,w,h)=>metal(c,w,h,true)).userData.spec=.75;
  a.canvasMat('salonBrassPipe',144,256,(c,w,h)=>metal(c,w,h,false)).userData.spec=.70;
  for(const [name,hex,spec] of [
    ['salonCase','#79553c',.26],['salonBole','#483438',.22],['salonOak','#b38b57',.30],['salonFoil','#d6b478',.68],
    ['salonGilt','#b88b53',.58],['salonNight','#353244',.18],['salonEnamel','#655173',.29],['salonIvory','#dfcaa3',.31],
    ['salonString','#ceb890',.31],['salonCopper','#a2654f',.30],['salonWireBlue','#8292ad',.29],['salonHide','#8c5262',.18],['salonPeg','#685040',.37]
  ] as [string,string,number][]){a.material(name,{color:hex}).userData.spec=spec}
  a.material('salonOpal',{color:'#ffdfaf',emissive:'#eab780',emissiveIntensity:1.21}).userData.spec=.4;
}

function solid(a:Builder,points:XY[],back:number,depth:number,material:string,x=0,y=0,z=0,angle=0) {
  const shape=new a.T.Shape();points.forEach(([u,v],i)=>i?shape.lineTo(u,v):shape.moveTo(u,v));shape.closePath();
  const geo=new a.T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:1,steps:1});
  geo.translate(0,0,back);
  const m=new a.T.Matrix4().makeRotationY(angle);m.setPosition(x,y,z);a.add(geo,material,m,true);
}

function archY(x:number,half:number,spring:number,top:number){
  const t=Math.min(1,Math.abs(x/half));return spring+(top-spring)*Math.sqrt((1-t)*(1+t+1.08)/2.08);
}
function arch(half:number,spring:number,top:number,steps:number):XY[]{
  const left:XY[]=[];
  for(let i=0;i<=steps;i++){const x=-half*Math.cos(Math.PI*i/(steps*2));left.push([x,archY(x,half,spring,top)])}
  return [...left,...left.slice(0,-1).reverse().map(([x,y]):XY=>[-x,y])];
}
function casingBand(a:Builder,x:number,half:number,spring:number,top:number,width:number,back:number,depth:number,mat:string){
  const outer=arch(half,spring,top,10),inner=arch(half-width,spring,top-width*1.45,10).reverse();
  solid(a,[...outer,...inner],back,depth,mat,x);
}

function pipe(a:Builder,x:number,z:number,bottom:number,top:number,r:number,mouth:number,material:string) {
  const sides=14,cut=2,foot=r*.42,inner=r*.83;
  const points:number[]=[],normals:number[]=[],uv:number[]=[],tint:number[]=[];
  type Corner=[number,number,number];
  const corner=(i:number,y:number,radius:number):Corner=>[i,y,radius];
  const draw=(a0:Corner,b:Corner,c:Corner,d:Corner,dark:number,flat=false)=>{
    const coords=(s:Corner):XYZ=>{const theta=s[0]*tau/sides;return [Math.sin(theta)*s[2],s[1],Math.cos(theta)*s[2]]};
    const corners=[a0,b,c,d],xyz=corners.map(coords),p=xyz[0],q=xyz[1],s=xyz[2];
    const normal=new a.T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).cross(new a.T.Vector3(s[0]-p[0],s[1]-p[1],s[2]-p[2])).normalize();
    for(const k of (a0===d?[0,1,2]:[0,1,2,0,2,3])){
      const [i,yy]=corners[k],v=xyz[k];const theta=i*tau/sides;
      points.push(...v);if(flat)normals.push(normal.x,normal.y,normal.z);else {const sign=dark<.35?-1:1;normals.push(sign*Math.sin(theta),0,sign*Math.cos(theta))}
      uv.push(i/sides,(yy-bottom)/(top-bottom));tint.push(dark,dark,dark);
    }
  };
  const upper=(i:number)=>{const distance=Math.min(Math.abs(i),Math.abs(sides-i));return mouth+r*(.55+1.02*Math.max(0,1-distance/cut))};
  const ring=(i:number,y0:number,y1:number,r0:number,r1:number,color=1,flat=false)=>draw(corner(i,y0,r0),corner(i+1,y0,r0),corner(i+1,y1,r1),corner(i,y1,r1),color,flat);
  for(let i=0;i<sides;i++){
    const j=i+1,y0=upper(i),y1=upper(j);
    ring(i,bottom,bottom+.06,foot,foot);ring(i,bottom+.06,mouth-.045,foot,r,1,true);ring(i,mouth-.045,mouth,r,r);
    const join=(radius:number,lowA:number,lowB:number,highA:number,highB:number,inside:boolean)=>{
      const p=corner(i,lowA,radius),q=corner(j,lowB,radius),s=corner(j,highB,radius),t=corner(i,highA,radius);
      if(inside)draw(t,s,q,p,.19);else draw(p,q,s,t,1);
    };
    const window=i<cut||i>=sides-cut;
    if(!window){join(r,mouth,mouth,y0,y1,false);join(inner,mouth,mouth,y0,y1,true)}
    join(r,y0,y1,top,top,false);join(inner,y0,y1,top,top,true);
    draw(corner(i,top,r),corner(j,top,r),corner(j,top,inner),corner(i,top,inner),.94,true);
    if(window){
      draw(corner(i,mouth,r),corner(j,mouth,r),corner(j,mouth,inner),corner(i,mouth,inner),.85,true);
      draw(corner(i,y0,inner),corner(j,y1,inner),corner(j,y1,r),corner(i,y0,r),.58,true);
    }
    const mid:Corner=[i,mouth,0];draw(mid,corner(i,mouth,inner),corner(j,mouth,inner),mid,.23,true);
    const base:Corner=[i,bottom,0];draw(base,corner(j,bottom,foot),corner(i,bottom,foot),base,.68,true);
  }
  for(const [i,s] of [[cut,1],[sides-cut,-1]]){
    const p=corner(i,mouth,r),q=corner(i,upper(i),r),t=corner(i,upper(i),inner),v=corner(i,mouth,inner);
    if(s===1)draw(p,q,t,v,.42,true);else draw(p,v,t,q,.42,true);
  }
  const geometry=new a.T.BufferGeometry();
  geometry.setAttribute('position',new a.T.Float32BufferAttribute(points,3));geometry.setAttribute('normal',new a.T.Float32BufferAttribute(normals,3));
  geometry.setAttribute('uv',new a.T.Float32BufferAttribute(uv,2));geometry.setAttribute('color',new a.T.Float32BufferAttribute(tint,3));
  a.add(geometry,material,new a.T.Matrix4().makeTranslation(x,0,z),true);a.parts[a.parts.length-1].cutMaterial=a.mats.get('salonGilt');
}

function finial(a:Builder,x:number,y:number,z:number,s:number){
  a.lathe(x,y,z,[[.088,0],[.095,.035],[.056,.065],[.048,.11],[.074,.16],[.067,.24],[.039,.285],[.018,.34],[.006,.38]].map(([r,h])=>[r*s,h*s]),'salonGilt',10);
}

function pipeShade(a:Builder,x:number,half:number,spring:number,top:number,small:boolean){
  const rail=arch(half-.079,spring,top-.108,22),distances=[0];
  for(let i=1;i<rail.length;i++)distances.push(distances[i-1]+Math.hypot(rail[i][0]-rail[i-1][0],rail[i][1]-rail[i-1][1]));
  const point=(f:number,inset:number):XY=>{
    const d=distances[distances.length-1]*f;let j=1;while(j+1<distances.length&&distances[j]<d)j++;
    const p=rail[j-1],q=rail[j],len=distances[j]-distances[j-1],ux=(q[0]-p[0])/len,uy=(q[1]-p[1])/len;
    return [p[0]+(d-distances[j-1])*ux+inset*uy,p[1]+(d-distances[j-1])*uy-inset*ux];
  };
  const reeds=small?8:12,rise=small?.082:.155;
  for(let k=0;k<reeds;k++){
    const edge:XY[]=[],inside:XY[]=[];
    for(let i=0;i<=8;i++){
      const t=i/8,f=(k+t)/reeds,dist=.008+rise*(.47+.52*Math.pow(Math.abs(2*t-1),1.7));
      edge.push(point(f,dist));inside.push(point(f,dist+(small?.014:.021)));
    }
    solid(a,[...edge,...inside.reverse()],-3.095,.039,'salonFoil',x);
    if(k){const f=k/reeds,root=point(f,.003),tip=point(f,rise+.018),l=point(f-.009,rise*.67),r=point(f+.009,rise*.67);
      solid(a,[root,r,tip,l],-3.099,.054,k%2?'salonOak':'salonGilt',x);}
  }
}

function bay(a:Builder,x:number,half:number,spring:number,top:number,count:number,small:boolean){
  const back=-3.515,thick=.094,flat=small?.025:.06;
  solid(a,[[-half,-1.65],[half,-1.65],...arch(half,spring,top,10).reverse()],back,.055,'salonNight',x);
  const pitch=(half*2-(small?.14:.255))/count,radius=pitch*(small?.408:.452);
  for(let j=0;j<count;j++){
    const u=(j-(count-1)/2)*pitch,off=Math.abs(u/half),z=-3.268+(1-off*off)*(small?.028:.058);
    const lip=-1.025+(1-off)*(small?.13:.23),high=archY(u,half,spring,top)-flat-(small?.21:.34)-off*.075;
    pipe(a,x+u,z,-1.627,high,radius,lip,j%3===1||small?'salonBrassPipe':'salonSpottedTin');
  }
  for(const s of [-1,1]){
    const cx=x+s*(half-thick/2);
    a.box(cx,(spring-1.64)*.5,-3.18,thick,spring+1.64,.27,'salonBole');
    a.box(cx,(spring-1.64)*.5,-3.024,thick*.73,spring+1.64,.056,'salonOak');
    a.box(cx,(spring-1.64)*.5,-2.993,.019,spring+1.64,.018,'salonFoil');
    for(const [cy,w,h,mat] of [[-1.51,.143,.20,'salonCase'],[-1.396,.141,.031,'salonGilt'],[spring-.055,.132,.078,'salonOak'],[spring,.169,.039,'salonFoil']] as [number,number,number,string][]){a.box(cx,cy,-3.085,w,h,.23,mat)}
  }
  casingBand(a,x,half,spring,top,.106,-3.32,.265,'salonCase');casingBand(a,x,half+.03,spring,top+.052,.035,-3.125,.115,'salonGilt');
  casingBand(a,x,half-.071,spring,top-.105,.028,-3.121,.118,'salonFoil');
  const petals=small?3:7;
  for(let j=0;j<petals;j++){
    const u=(j-(petals-1)*.5)*(half*1.61/petals),y=archY(u,half,spring,top)-.115;
    const spread=small?.025:.041,len=(small?.115:.185)+.047*Math.cos(u/half*Math.PI/2);
    solid(a,[[u,y+.029],[u+spread,y-.039],[u+spread*.63,y-len*.60],[u,y-len],[u-spread*.63,y-len*.60],[u-spread,y-.039]],-3.188,.035,'salonOak',x);
  }
  pipeShade(a,x,half,spring,top,small);
  finial(a,x,top+.012,-3.122,small?.45:.81);
}

function organSconce(a:Builder,x:number){
  a.cyl(x,-1.19,-3.112,.079,.079,.08,'salonGilt',12,Math.PI/2);
  a.rod([x,-1.21,-3.08],[x,-1.28,-2.9],.024,'salonGilt');a.rod([x,-1.28,-2.9],[x,-1.20,-2.874],.025,'salonGilt');
  a.lathe(x,-1.22,-2.874,[[.035,0],[.078,.027],[.084,.042],[.051,.066],[.039,.10]],'salonGilt',14);
  a.lathe(x,-1.125,-2.874,[[.030,0],[.068,.031],[.089,.07],[.088,.116],[.068,.153],[.033,.177],[.023,.193],[0,.20]],'salonOpal',14);
}

function organ(a:Builder){
  const fields=[[-2.10,.686,-.07,1.42,7],[-1.12,.299,-.41,.62,4],[0,.793,.25,2.36,9],[1.12,.299,-.41,.62,4],[2.10,.686,-.07,1.42,7]];
  const center=-.290;
  placeAsset(a,[0,-.146,0],0,()=>{
    for(const [x,half,spring,top,count] of fields)bay(a,center+x,half,spring,top,count,count===4);
  });
  for(const [y,w,h,depth,mat] of [[-3.521,5.63,.16,.56,'salonBole'],[-3.405,5.59,.068,.59,'salonOak'],[-3.334,5.52,.074,.52,'salonCase'],[-1.793,5.54,.096,.50,'salonBole'],[-1.71,5.64,.07,.61,'salonOak'],[-1.653,5.62,.044,.60,'salonFoil']] as [number,number,number,number,string][]){a.box(center,y,-3.218,w,h,depth,mat)}
  a.box(center,-2.567,-3.43,5.49,1.46,.21,'salonCase');
  for(let j=0;j<8;j++){
    const xx=center+(j-3.5)*.681;
    a.box(xx,-2.57,-3.30,.609,1.24,.078,'salonBole');a.box(xx,-2.57,-3.245,.529,1.151,.042,'salonOak');
    a.box(xx,-2.57,-3.215,.478,1.095,.023,'salonEnamel');
    const k=.17,top=-2.10,bottom=-3.02,mid=(top+bottom)/2;
    solid(a,[[-k,mid],[0,bottom],[k,mid],[0,top]],-3.201,.024,'salonGilt',xx);
    solid(a,[[-k+.033,mid],[0,bottom+.080],[k-.033,mid],[0,top-.08]],-3.175,.012,'salonCase',xx);
  }
  const frieze=a.canvasMat('salonOrganMarquetry',750,50,(c,w,h)=>{
    c.fillStyle='#5d4236';c.fillRect(0,0,w,h);
    for(const y of [3,h-5]){c.fillStyle='#bf9c67';c.fillRect(0,y,w,2)}
    for(let i=-1;i<31;i++){
      const x=i*27;c.strokeStyle='#b68d58';c.lineWidth=1.25;c.beginPath();c.moveTo(x-14,25);c.quadraticCurveTo(x-5,12,x,24);c.quadraticCurveTo(x+8,36,x+14,24);c.stroke();
      leaf(c,x,25,.29,14,3,'#c7a572');leaf(c,x+3,26,1.38,7,2.4,'#a5878d');leaf(c,x-3,26,-1.38,7,2.4,'#a5878d');
    }
  });
  a.mesh(new a.T.PlaneGeometry(5.43,.114),frieze,center,-1.792,-2.961);
  const consoleWidth=1.55;
  a.box(center,-2.41,-3.105,consoleWidth,.86,.18,'salonCase');
  a.box(center,-2.55,-2.992,consoleWidth+.09,.109,.21,'salonBole');
  for(const [y,z,n] of [[-2.475,-2.975,24],[-2.396,-3.035,24]]){
    const pitch=1.32/n;
    a.box(center,y-.012,z,1.357,.046,.236,'salonNight');
    for(let i=0;i<n;i++){
      const xx=center+(i-(n-1)/2)*pitch;a.box(xx,y+.015,z+.019,pitch-.004,.026,.174,'salonIvory');
      if([0,1,3,4,5].includes(i%7)&&i<n-1)a.box(xx+pitch*.5,y+.042,z-.018,pitch*.55,.026,.097,'salonNight');
    }
  }
  for(const side of [-1,1]){
    a.box(center+side*.728,-2.34,-3.001,.106,.36,.19,'salonOak');
    for(let j=0;j<3;j++)a.cyl(center+side*.73,-2.43+j*.104,-2.890,.032,.027,.038,'salonIvory',9,Math.PI/2);
    placeAsset(a,[0,-.098,0],0,()=>organSconce(a,center+side*1.61));
  }
  for(const xx of [center-2.82,center+2.82]){
    a.box(xx,-2.57,-3.20,.11,1.46,.35,'salonCase');a.box(xx,-2.57,-3.009,.040,1.34,.037,'salonGilt');
    a.lathe(xx,-1.64,-3.185,[[.077,0],[.115,.068],[.10,.12],[.066,.18],[.059,1.48],[.085,1.53],[.098,1.58],[.075,1.65]],'salonCase',12);
    finial(a,xx,.008,-3.185,.97);
  }
}

function harp(a:Builder){
  const x=1.949,y=-3.617,z=-1.224,angle=-.29,c=Math.cos(angle),s=Math.sin(angle);
  const place=(u:number,h:number,v=0):XYZ=>[x+u*c+v*s,y+h,z-u*s+v*c];
  const rod=(p:XYZ,q:XYZ,r:number,mat:string,r2=r,n=8)=>a.rod(place(...p),place(...q),r,mat,r2,n);
  const knob=(p:XYZ,rx:number,ry:number,rz:number,mat:string,n=10)=>a.ball(...place(...p),rx,ry,rz,mat,n);
  const piece=(path:XY[],back:number,depth:number,mat:string)=>solid(a,path,back,depth,mat,x,y,z,angle);
  const shape=(p:XY[],depth:number,color:string)=>piece(p,-depth*.5,depth,color);
  const base:XY[]=[[-.31,.10],[-.24,.006],[.59,.006],[.81,.062],[.795,.132],[.63,.217],[.41,.285],[.055,.266]];
  const platform=([[-.29,.108],[-.255,.079],[.621,.081],[.805,.128],[.769,.157],[.673,.162]] as XY[]);
  shape(base,.56,'salonCase');shape(platform,.578,'salonGilt');
  const column:XYZ=[.58,.19,0];
  const colPos=place(...column);
  a.lathe(...colPos,[[0,0],[.129,0],[.146,.036],[.167,.077],[.151,.112],[.118,.133],[.112,.177],[.145,.213],[.137,.257],[.104,.29],[.079,2.13],[.11,2.16],[.151,2.208],[.152,2.249],[.129,2.288],[.125,2.47],[.175,2.502],[.159,2.581],[.103,2.613],[0,2.62]],'salonGilt',16);
  for(let k=0;k<9;k++){
    const t=tau*k/9,ux=Math.sin(t),uz=Math.cos(t);
    rod([.58+ux*.104,.49,uz*.104],[.58+ux*.079,2.295,uz*.079],.0095,'salonFoil',.0075,6);
    const root:XYZ=[.58+ux*.112,2.494,uz*.112];
    knob(root,.030,.069,.027,'salonOak',9);
  }
  a.lathe(...place(.58,2.81),[[.10,0],[.155,.046],[.138,.09],[.08,.121],[.078,.149],[.031,.207],[0,.222]],'salonFoil',14);
  const boardStart:XYZ=[.16,.18,0],boardEnd:XYZ=[-.76,2.24,0];
  const p0=new a.T.Vector3(...place(...boardStart)),p1=new a.T.Vector3(...place(...boardEnd));
  const axis=p1.clone().sub(p0).normalize(),right=new a.T.Vector3(c,0,-s),normal=right.clone().addScaledVector(axis,-right.dot(axis)).normalize();
  const front=new a.T.Vector3(s,0,c);
  const shapeRings=[[0,.249,.270],[.08,.25,.268],[.24,.206,.238],[.63,.136,.162],[.95,.080,.098],[1,.065,.085]];
  const positions:number[]=[],indices:number[]=[],uv:number[]=[];
  const colors:number[]=[];
  const section:XY[]=[[.80,1],[-.13,1],[-.89,.64],[-.89,-.64],[-.13,-1],[.8,-1],[1,-.63],[1,.63]];
  const facePoint=(u:number,v:number,t:number,dark=1)=>{
    const anchor=shapeRings.findIndex((r,i)=>i>0&&r[0]>=t-.000001),lo=shapeRings[anchor-1],hi=shapeRings[anchor];
    const f=(t-lo[0])/(hi[0]-lo[0]),dep=lo[1]+f*(hi[1]-lo[1]),wid=lo[2]+f*(hi[2]-lo[2]),
      p=p0.clone().lerp(p1,t).addScaledVector(normal,u*dep).addScaledVector(front,v*wid);
    positions.push(p.x,p.y,p.z);uv.push(u*.5+.5,t);colors.push(dark,dark,dark);return positions.length/3-1;
  };
  for(const [t] of shapeRings)for(const [u,v] of section)facePoint(u,v,t);
  const n=section.length;
  for(let j=0;j<shapeRings.length-1;j++)for(let i=0;i<n;i++){
    if(i===2)continue;
    const k=(i+1)%n,b=j*n;indices.push(b+i,(j+1)*n+i,b+k,b+k,(j+1)*n+i,(j+1)*n+k);
  }
  const ports=[[.157,.048,.335],[.329,.052,.352],[.505,.050,.369],[.699,.044,.373],[.845,.034,.39]];
  for(let j=1;j<shapeRings.length;j++){
    const lo=shapeRings[j-1][0],hi=shapeRings[j][0];
    const outline=[new a.T.Vector2(-.64,lo),new a.T.Vector2(.64,lo),new a.T.Vector2(.64,hi),new a.T.Vector2(-.64,hi)];
    const holes=ports.filter(([center])=>center>lo&&center<hi).map(([center,length,radius])=>Array.from({length:16},(_,k)=>new a.T.Vector2(radius*Math.cos(tau*k/16),center+length*Math.sin(tau*k/16))));
    const ids=[...outline,...holes.flat()].map(p=>facePoint(-.89,p.x,p.y));
    const project=(p:Vector2)=>new a.T.Vector2(p.x*(shapeRings[j-1][2]+(shapeRings[j][2]-shapeRings[j-1][2])*(p.y-lo)/(hi-lo)),p.y);
    for(const [a0,b0,c0] of a.T.ShapeUtils.triangulateShape(outline.map(project),holes.map(hole=>hole.map(project))))indices.push(ids[a0],ids[b0],ids[c0]);
    for(const ring of holes){
      const center=ring.reduce((acc,p)=>acc+p.y,0)/ring.length;
      const rim=ring.map(p=>facePoint(-.89,p.x,p.y));
      const well=ring.map(p=>facePoint(-.75,p.x*.88,center+(p.y-center)*.91,.30));
      const bottom=ring.map(p=>facePoint(-.67,p.x*.84,center+(p.y-center)*.87,.059));
      for(let k=0;k<ring.length;k++){
        const next=(k+1)%ring.length;
        indices.push(rim[k],rim[next],well[next],rim[k],well[next],well[k]);
        indices.push(well[k],well[next],bottom[next],well[k],bottom[next],bottom[k]);
      }
      for(let k=1;k<ring.length-1;k++)indices.push(bottom[0],bottom[k],bottom[k+1]);
    }
  }
  const end=(shapeRings.length-1)*n;
  for(let i=1;i<n-1;i++)indices.push(0,i,i+1,end,end+i+1,end+i);
  const soundbox=new a.T.BufferGeometry();soundbox.setAttribute('position',new a.T.Float32BufferAttribute(positions,3));soundbox.setAttribute('uv',new a.T.Float32BufferAttribute(uv,2));soundbox.setAttribute('color',new a.T.Float32BufferAttribute(colors,3));soundbox.setIndex(indices);soundbox.computeVertexNormals();
  a.add(soundbox,'salonPaintedMaple',new a.T.Matrix4(),true);a.parts[a.parts.length-1].cutMaterial=a.mats.get('salonCase');
  const frontPlate:XY[]=[[-.744,2.174],[-.691,2.20],[.432,.33],[.381,.279],[.217,.254]];
  shape(frontPlate,.053,'salonFoil');
  const neck:XY[]=[[-.87,2.185],[-.93,2.30],[-.899,2.41],[-.81,2.48],[-.666,2.496],[-.52,2.46],[-.342,2.426],[-.15,2.454],[.05,2.56],[.255,2.733],[.435,2.823],[.622,2.859],[.706,2.783],[.678,2.650],[.58,2.590],[.422,2.57],[.25,2.475],[.049,2.316],[-.153,2.246],[-.35,2.226],[-.547,2.260],[-.691,2.291],[-.758,2.28],[-.785,2.193]];
  shape(neck,.218,'salonGilt');
  const trim:XY[]=[[-.841,2.31],[-.788,2.414],[-.643,2.439],[-.464,2.402],[-.325,2.386],[-.142,2.413],[.065,2.516],[.276,2.693],[.427,2.776],[.577,2.804],[.575,2.768],[.446,2.738],[.30,2.662],[.085,2.487],[-.135,2.381],[-.325,2.35],[-.47,2.368],[-.652,2.406],[-.775,2.381],[-.818,2.294]];
  for(const vv of [-.121,.110])piece(trim,vv,.013,'salonFoil');
  const crest=place(-.828,2.337,.121);a.torus(...crest,.064,.012,'salonFoil',0,angle);
  const topStops:XY[]=[[-.71,2.344],[-.51,2.317],[-.337,2.288],[-.14,2.314],[.07,2.405],[.275,2.556],[.46,2.664]];
  const bottomStops:XY[]=[[-.71,2.189],[-.51,1.925],[-.337,1.61],[-.14,1.27],[.07,.905],[.275,.558],[.46,.273]];
  const at=(stops:XY[],u:number)=>{let j=1;while(j<stops.length-1&&stops[j][0]<u)j++;const [x0,y0]=stops[j-1],[x1,y1]=stops[j];return y0+(y1-y0)*(u-x0)/(x1-x0)};
  for(let i=0;i<25;i++){
    const u=-.699+1.136*i/24,hi=at(topStops,u),lo=at(bottomStops,u);
    rod([u,lo,.027],[u,hi,.026],i%7===1?.0069:.0059,i%7===1?'salonCopper':i%7===4?'salonWireBlue':'salonString',.0056,5);
    rod([u,hi,-.117],[u,hi,.126],.014,'salonPeg',.015,6);
  }
  for(let j=0;j<5;j++)rod([.23+j*.079,.081,.225],[.16+j*.085,.076,.365],.0185,'salonGilt',.026,7);
}

function wallEngraving(c:Ink,w:number,h:number,instrument:'viola'|'lyre'|'horn'){
  c.fillStyle='#c2ad81';c.fillRect(0,0,w,h);const rand=random(1887);
  for(let i=0;i<4500;i++){c.fillStyle=i%2?'rgba(75,58,45,.10)':'rgba(247,218,169,.20)';c.fillRect(rand()*w,rand()*h,1+rand(),1)}
  const cx=w*.5,cy=h*.5;
  for(const [rx,ry,thick,ink] of [[w*.467,h*.469,2.5,'#826945'],[w*.45,h*.456,1,'#805f42'],[w*.394,h*.401,2,'#997b51']] as [number,number,number,string][]){c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,tau);c.strokeStyle=ink;c.lineWidth=thick;c.stroke()}
  c.save();c.translate(cx,cy);
  for(const s of [-1,1]){
    c.save();c.scale(s,1);c.beginPath();c.moveTo(1,63);c.bezierCurveTo(39,58,67,15,62,-41);c.strokeStyle='#765e53';c.lineWidth=2;c.stroke();
    for(let k=0;k<10;k++){
      const t=k/9,xx=12+51*Math.sin(t*1.66),yy=60-91*t*t-13*t;
      leaf(c,xx,yy,.20+.56*t,13,3.4,'#978275');leaf(c,xx,yy,1.43+.14*t,11,3.1,'#826c61');
    }
    c.restore();
  }
  if(instrument==='lyre'){
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);c.beginPath();c.moveTo(2,44);c.bezierCurveTo(18,44,41,36,39,15);c.bezierCurveTo(35,-5,17,-17,21,-40);c.bezierCurveTo(22,-53,30,-60,38,-54);c.bezierCurveTo(45,-47,31,-39,30,-48);c.strokeStyle='#655039';c.lineWidth=6;c.stroke();c.lineWidth=2.6;c.strokeStyle='#b39359';c.stroke();c.restore();
    }
    c.fillStyle='#86623e';c.fillRect(-31,-43,62,4);c.fillRect(-26,32,52,5);c.fillRect(-17,44,34,5);c.fillRect(-22,49,44,3);
    c.strokeStyle='#715d45';c.lineWidth=.9;for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(i*4.6,-41);c.lineTo(i*3.1,37);c.stroke()}
    c.restore();return;
  }
  if(instrument==='horn'){
    const hornTube=(draw:()=>void,r:number)=>{c.beginPath();draw();c.strokeStyle='#6b583d';c.lineWidth=r+2.5;c.stroke();c.strokeStyle='#b99a64';c.lineWidth=r;c.stroke()};
    c.rotate(-.19);
    hornTube(()=>{c.ellipse(-6,12,30,37,-.13,0,tau)},6);
    hornTube(()=>{c.ellipse(-6,12,20,28,-.15,0,tau)},4.9);
    hornTube(()=>{c.moveTo(-23,36);c.bezierCurveTo(12,56,24,24,13,-8);c.quadraticCurveTo(5,-24,19,-38)},7);
    hornTube(()=>{c.moveTo(-18,-18);c.quadraticCurveTo(-35,-22,-36,-40);c.lineTo(-47,-51)},3.4);
    c.beginPath();c.moveTo(12,-28);c.quadraticCurveTo(18,-49,11,-59);c.bezierCurveTo(24,-59,42,-48,45,-43);c.quadraticCurveTo(29,-42,20,-23);c.closePath();c.fillStyle='#a98955';c.fill();c.strokeStyle='#6b583d';c.lineWidth=1.6;c.stroke();
    c.save();c.translate(28,-52);c.rotate(.36);c.beginPath();c.ellipse(0,0,19,4.3,0,0,tau);c.fillStyle='#776442';c.fill();c.stroke();c.restore();
    for(let i=0;i<3;i++){c.strokeStyle='#69533d';c.lineWidth=2;c.strokeRect(-15+i*7,-7,3,22)}
    c.restore();return;
  }
  c.rotate(-.21);c.fillStyle='#8e6440';c.strokeStyle='#604e3c';c.lineWidth=2;
  const body=()=>{c.beginPath();c.moveTo(0,-37);c.bezierCurveTo(-17,-41,-28,-27,-22,-15);c.quadraticCurveTo(-15,-3,-21,4);c.bezierCurveTo(-36,9,-34,35,-20,43);c.bezierCurveTo(-8,51,7,51,20,44);c.bezierCurveTo(34,38,37,16,25,9);c.bezierCurveTo(14,1,18,-8,23,-17);c.bezierCurveTo(29,-31,15,-41,0,-37);c.closePath()};
  body();c.fill();c.stroke();c.save();c.scale(.91,.92);body();c.strokeStyle='#c19d66';c.lineWidth=1.2;c.stroke();c.restore();
  for(const s of [-1,1]){
    c.save();c.scale(s,1);c.strokeStyle='#443e34';c.lineWidth=2;c.beginPath();c.moveTo(11,-9);c.bezierCurveTo(16,-15,19,-10,14,-5);c.lineTo(11,9);c.quadraticCurveTo(10,15,7,11);c.stroke();c.restore();
  }
  c.fillStyle='#56483d';c.fillRect(-3.7,-91,7.4,93);c.beginPath();c.ellipse(0,-98,5.3,7,0,0,tau);c.fill();
  c.fillStyle='#473e36';c.beginPath();c.moveTo(-6,33);c.lineTo(-5,13);c.lineTo(5,13);c.lineTo(6,33);c.lineTo(0,39);c.fill();
  c.fillStyle='#c7ac7a';c.fillRect(-10,9,20,3);c.strokeStyle='#d2bc8e';c.lineWidth=.7;for(const i of [-2,-.66,.66,2]){c.beginPath();c.moveTo(i,-92);c.lineTo(i*1.7,22);c.stroke()}
  c.strokeStyle='#624c37';c.lineWidth=1.8;c.beginPath();c.moveTo(30,-92);c.lineTo(24,62);c.stroke();c.restore();
}

function sideGallery(a:Builder){
  const plates:[number,number,number,'viola'|'horn'|'lyre'][]=[[-3.516,-2.02,Math.PI/2,'viola'],[-2.22,3.514,Math.PI,'horn'],[2.37,3.514,Math.PI,'lyre']];
  for(const [x,z,angle,art] of plates){
    const etching=a.canvasMat('salonEtching'+art,208,272,(c,w,h)=>wallEngraving(c,w,h,art));
    const nx=Math.sin(angle),nz=Math.cos(angle),y=-.34;
    a.box(x,y,z,1.03,1.52,.10,'salonBole',0,angle);a.box(x+.068*nx,y,z+.068*nz,.94,1.42,.045,'salonFoil',0,angle);
    a.box(x+.106*nx,y,z+.106*nz,.868,1.344,.035,'salonCase',0,angle);
    a.mesh(new a.T.PlaneGeometry(.805,1.281),etching,x+.127*nx,y,z+.127*nz,0,angle);
  }
  const x=-2.06,z=2.96;
  for(const s of [-1,1])for(const d of [-1,1]){
    a.rod([x+s*.76,-3.603,z+d*.23],[x+s*.67,-3.02,z+d*.20],.045,'salonCase',.073,9);
  }
  a.box(x,-3.035,z,1.56,.16,.54,'salonCase');a.box(x,-2.943,z,1.58,.036,.55,'salonGilt');
  a.ball(x,-2.904,z,.82,.134,.318,'salonHide',20);
  for(const side of [-1,1]){
    a.lathe(x+side*.778,-3.025,z+.19,[[.08,0],[.057,.085],[.043,.21],[.062,.278],[.056,.33]],'salonCase',10);
    a.ball(x+side*.778,-2.68,z+.19,.071,.064,.073,'salonGilt',10);
    a.rod([x+side*.778,-2.70,z+.19],[x+side*.721,-2.73,z-.218],.051,'salonCase',.046,9);
    a.rod([x+side*.65,-2.91,z+.19],[x+side*.66,-2.51,z+.23],.040,'salonCase',.030,8);
  }
  a.ball(x,-2.59,z+.226,.727,.254,.071,'salonHide',20);
  for(let j=-2;j<=2;j++)a.ball(x+j*.227,-2.59,z+.164,.022,.02,.009,'salonGilt',8);
}

export function buildMusicSalon(a:Builder):void {
  a.mesh(new a.T.PlaneGeometry(3.91,4.47),'rug',.18,-3.593,.13,-Math.PI/2);
  organ(a);harp(a);sideGallery(a);
}
