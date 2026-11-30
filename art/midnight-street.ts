import type {Builder} from '../src/geometry';
import {random} from '../src/materials';
import {place,solid,tau,type Point2} from './era-craft';

const brick='street-brick',stone='street-dress',shadow='street-shadow',roof='street-slate',lead='street-lead';
const oak='street-storefront',glass='street-sash',lit='street-lamplit',trim='street-edge',dial='street-dial';

function materials(a:Builder){
  for(const [name,color,glow] of [[stone,'#a6958e',.45],[trim,'#b6b1a8',.44],[shadow,'#332e3c',.38],[roof,'#454454',.35],[lead,'#686a7b',.40],[oak,'#69514b',.42],['street-dial-ink','#322e39',.40],['street-arch-interior','#5b5157',.36],['street-dusk-masonry','#565462',.49],['street-dusk-roof','#4e5162',.51],['street-parcel-red','#984b48',.42],['street-apothecary','#705661',.64],['street-warm-bottle','#aa7b57',.50]] as const)
    a.material(name,{color,roughness:.78}).userData.glow=glow;
  a.canvasMat(brick,192,160,(c,w,h)=>{
    const next=random(4891),colors=['#855d61','#765560','#815c60','#845f67','#73565f','#916867'];
    c.fillStyle='#534b58';c.fillRect(0,0,w,h);
    for(let row=0;row<20;row++)for(let col=-1;col<11;col++){
      const x=col*20+row%2*10,y=row*8;
      c.fillStyle=colors[Math.floor(next()*colors.length)];c.fillRect(x+.8,y+1,19,6.9);
      c.fillStyle='rgba(200,176,165,.30)';c.fillRect(x+1.3,y+1.1,17.8,.7);
      for(let j=0;j<4;j++){c.fillStyle=j%2?'rgba(71,59,72,.22)':'rgba(189,146,141,.25)';c.fillRect(x+1+next()*17,y+2+next()*4,2+next()*3,.7);}
    }
  },{roughness:.9}).userData.glow=.46;
  for(const [name,upper,lower,glow] of [[glass,'#777c90','#353444',.41],[lit,'#e7b679','#9d6650',.94]] as const){
    a.canvasMat(name,80,112,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,w*.42,h);
      g.addColorStop(0,upper);g.addColorStop(1,lower);c.fillStyle=g;c.fillRect(0,0,w,h);
      const next=random(name===lit?791:724);
      for(let i=0;i<14;i++){
        const x=i*w/14;
        c.fillStyle=name===lit?'rgba(91,58,51,.15)':'rgba(42,45,64,.18)';
        c.fillRect(x,0,1+next()*2,h);
      }
      if(name===lit){
        c.fillStyle='rgba(94,57,62,.48)';c.beginPath();c.moveTo(0,0);c.lineTo(w*.31,0);c.bezierCurveTo(w*.29,h*.29,w*.13,h*.50,w*.1,h*.55);c.lineTo(w*.19,h);c.lineTo(0,h);c.fill();
      }else{
        c.fillStyle='rgba(171,169,184,.15)';c.beginPath();c.moveTo(w*.08,0);c.lineTo(w*.49,0);c.lineTo(w*.05,h);c.lineTo(0,h);c.fill();
      }
    },{roughness:.36}).userData.glow=glow;
  }
  a.canvasMat(dial,150,150,(c,w,h)=>{
    const center=w*.5,r=w*.486,g=c.createRadialGradient(center*.84,center*.8,3,center,center,r);
    g.addColorStop(0,'#ffe5a6');g.addColorStop(.7,'#e5bb80');g.addColorStop(1,'#a7836d');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.translate(center,center);c.strokeStyle='#715d52';
    for(const radius of [.96,.76]){c.lineWidth=1.6;c.beginPath();c.arc(0,0,r*radius,0,tau);c.stroke();}
    for(let i=0;i<60;i++){
      const angle=i*tau/60;c.save();c.rotate(angle);
      const major=i%5===0;
      c.fillStyle=major?'#514550':'#8d755d';
      c.fillRect(major?-2.7:-.7,-r*.9,major?5.4:1.4,major?r*.16:r*.045);
      c.restore();
    }
  },{roughness:.68}).userData.glow=1.15;
}

function windowBay(a:Builder,x:number,y:number,w:number,h:number,litRoom:boolean,z=0){
  a.box(x,y,z+.037,w+.22,h+.19,.085,shadow);
  a.box(x,y,z+.088,w,h,.033,litRoom?lit:glass);
  a.box(x,y,z+.119,.040,h+.04,.040,lead);
  a.box(x,y+.075*h,z+.142,w+.04,.045,.037,lead);
  for(const side of [-1,1])a.box(x+side*(w+.07)*.5,y,z+.105,.068,h+.16,.13,stone);
  a.box(x,y-h*.5-.075,z+.15,w+.28,.105,.24,stone);
  a.box(x,y+h*.5+.088,z+.105,w+.23,.12,.15,stone);
}

function chimney(a:Builder,x:number,h:number,z:number){
  a.box(x,h+.33,z,.49,.8,.42,brick);
  a.box(x,h+.74,z,.59,.11,.49,stone);
  for(const side of [-1,1])a.lathe(x+side*.135,h+.79,z,[[.095,0],[.078,.07],[.084,.35],[.097,.38],[.096,.42]],'court-lampstone',7);
}

function roofBlock(a:Builder,w:number,d:number,h:number){
  const vertices=[-w*.53,0,-d/2,w*.53,0,-d/2,w*.53,0,d/2,-w*.53,0,d/2,-w*.37,.87,-.12*d,w*.37,.87,-.12*d];
  const g=new a.T.BufferGeometry();g.setAttribute('position',new a.T.Float32BufferAttribute(vertices,3));
  g.setIndex([3,2,5,3,5,4,2,1,5,1,0,4,1,4,5,0,3,4,0,1,2,0,2,3]);g.computeVertexNormals();a.mesh(g,roof,0,h,-d*.5+.055);
}

function shop(a:Builder,w:number,h:number,d:number,evening:boolean){
  a.box(0,h*.5,-d*.5,w,h,d,brick);
  a.box(0,.15,.034,w+.045,.30,.16,stone);
  a.box(0,h-.13,.06,w+.13,.16,.23,stone);
  a.box(0,h+.005,.025,w+.22,.085,.32,lead);
  roofBlock(a,w,d,h+.052);
  const upperBays=w>4.2?3:2;
  for(let i=0;i<upperBays;i++)windowBay(a,((i+.5)/upperBays-.5)*w,h-1.04,.65,.91,evening&&i===upperBays-1);
  const shopWidth=w-.46,left=-shopWidth*.5,right=shopWidth*.5,entry=left+.5,showWidth=shopWidth-1.24,center=right-showWidth*.5;
  a.box(0,.28,.10,shopWidth+.08,.40,.25,oak);
  a.box(0,1.93,.11,shopWidth+.08,.26,.27,oak);
  a.box(entry,1.08,.228,.76,1.71,.085,shadow);
  a.box(entry,1.29,.28,.54,1.06,.042,glass);
  a.box(entry+.238,.68,.30,.045,.21,.048,'court-bronze');
  a.box(center,1.14,.033,showWidth,1.30,.043,evening?lit:glass);
  a.box(center,.51,.20,showWidth+.09,.105,.36,oak);
  a.box(center,1.775,.20,showWidth+.07,.105,.36,shadow);
  for(const s of [-1,1])a.box(center+s*(showWidth-.05)*.5,1.14,.19,.10,1.27,.32,shadow);
  a.box(center,.81,.17,showWidth-.14,.055,.24,oak);
  if(evening){
    for(let i=0;i<4;i++){
      const cx=center+(i%2===0?-.16:.15)*showWidth+(i<2?-.12:.095),scale=i%3===0?.75:1;
      const profile=[[.11,0],[.13,.035],[.16,.13],[.13,.25],[.062,.28],[.052,.39],[.064,.405],[.063,.44]].map(([r,y])=>[r*scale,y*scale]);
      a.lathe(cx,.838,.185,profile,i%2?'street-apothecary':'street-warm-bottle',7);
    }
  }else{
    for(let i=0;i<4;i++){
      const cx=center-.23*showWidth+.045*i;
      a.box(cx,.868+i*.076,.174,.45-i*.047,.073,.248,i%2?oak:'street-warm-bottle',0,i%2?.11:-.03);
    }
    const cx=center+.22*showWidth;
    a.box(cx,1.017,.182,.32,.35,.14,oak);a.cyl(cx,1.20,.16,.165,.165,.16,oak,12,Math.PI/2);
    a.mesh(new a.T.CircleGeometry(.098,12),stone,cx,1.142,.258);
    a.box(cx,1.172,.271,.015,.069,.013,shadow);
  }
  a.box(center,.442,.25,showWidth+.10,.09,.18,oak);
  for(let i=0;i<=3;i++)a.box(center+(i/3-.5)*showWidth,1.14,.37,.060,1.28,.085,oak);
  a.box(center,1.52,.387,showWidth,.052,.061,oak);
  a.box(center,1.67,.38,showWidth,.021,.052,stone);
  for(const pos of [left,left+1.04,right]){
    a.box(pos,1.12,.24,.12,1.87,.23,oak);
    a.box(pos,1.88,.275,.18,.13,.26,stone);
  }
  a.box(0,2.05,.315,shopWidth+.32,.13,.44,stone);
  a.box(0,2.20,.17,shopWidth+.26,.19,.29,oak);
  a.box(0,2.318,.22,shopWidth+.38,.055,.39,lead);
  for(const side of [-1,1]){
    a.box(side*(w*.48),h*.52,.10,.078,h-.26,.14,'court-iron');
    a.box(side*(w*.48),2.21,.18,.132,.12,.22,'court-bronze');
  }
  chimney(a,(evening?-.25:.31)*w,h+.38,-d*.56);
}

function semicircle(r:number,spring:number,steps:number){
  return Array.from({length:steps+1},(_,i):Point2=>{const t=Math.PI*i/steps;return [r*Math.cos(t),spring+r*Math.sin(t)];});
}

function arch(a:Builder,z:number,depth:number,w:number,h:number,r:number,spring:number,trimmed:boolean){
  const points:Point2[]=[[-w/2,0],[-r,0],...semicircle(r,spring,14).reverse(),[r,0],[w/2,0],[w/2,h],[-w/2,h]];
  solid(a,points,z-depth,depth,trimmed?brick:'street-arch-interior');
  if(!trimmed)return;
  for(const s of [-1,1]){
    for(let k=0;k<5;k++)a.box(s*(r+.14),spring*(k+.5)/5,z+.052,.282,spring/5-.017,.14,k%2?stone:trim);
    a.box(s*(r+.12),spring-.035,z+.106,.41,.13,.23,stone);
  }
  const divisions=11;
  for(let i=0;i<divisions;i++){
    const t0=i*Math.PI/divisions+.003,t1=(i+1)*Math.PI/divisions-.003;
    const outer=r+(i===5?.42:.26);
    const p=(t:number,n:number):Point2=>[Math.cos(t)*n,spring+Math.sin(t)*n];
    solid(a,[p(t0,r),p(t1,r),p(t1,outer),p(t0,outer)],z+.012,i===5?.19:.145,i%3?stone:trim);
  }
  a.box(0,h-.13,z+.075,w+.14,.20,.235,stone);
}

function clockTower(a:Builder){
  const width=3.96,archRadius=1.04,spring=1.67,top=3.51;
  arch(a,0,.62,width,top,archRadius,spring,true);
  arch(a,-2.02,.41,width,top,archRadius,spring,false);
  for(const side of [-1,1]){
    a.box(side*1.63,top/2,-1.32,.66,top,1.38,'street-arch-interior');
    a.box(side*1.02,.105,-1.29,.17,.21,2.51,stone);
  }
  a.box(0,3.16,-1.31,2.98,.69,1.42,'street-arch-interior');
  for(const y of [3.49,3.72])a.box(0,y,-.85,3.25,.145,2.74,trim);
  const clockY=4.88;
  a.box(0,4.65,-.92,2.79,1.98,2.44,brick);
  for(const side of [-1,1]){
    a.box(side*1.32,4.69,.331,.18,1.96,.23,stone);
    a.box(side*1.35,5.68,.30,.35,.15,.37,trim);
  }
  a.cyl(0,clockY,.368,.866,.866,.19,shadow,24,Math.PI/2);
  a.cyl(0,clockY,.481,.771,.771,.13,stone,28,Math.PI/2);
  a.mesh(new a.T.CircleGeometry(.680,40),dial,0,clockY,.552);
  a.torus(0,clockY,.564,.693,.033,'court-bronze');
  solid(a,[[-.052,-.12],[-.053,.17],[0,.53],[.048,.19],[.05,-.12]].map(([u,v]):Point2=>[u,clockY+v]),.576,.024,'street-dial-ink');
  solid(a,[[-.045,-.09],[-.066,.17],[0,.351],[.06,.13],[.055,-.09]].map(([u,v]):Point2=>[u,clockY+v]),.608,.026,'street-dial-ink');
  a.cyl(0,clockY,.650,.073,.073,.053,'court-bronze',12,Math.PI/2);
  a.box(0,5.77,-.88,3.12,.17,2.79,stone);
  a.box(0,5.90,-.88,3.24,.10,2.94,lead);
  solid(a,[[-1.26,5.93],[0,6.56],[1.26,5.93]],.20,.25,stone);
  solid(a,[[-.91,5.992],[0,6.40],[.91,5.992]],.465,.045,roof);
  const profile=[[1.89,0],[1.91,.083],[1.45,.35],[1.09,.77],[.75,1.32],[.54,1.54],[.38,1.66]];
  place(a,[0,5.94,-.91],Math.PI/4,()=>{a.lathe(0,0,0,profile,roof,4);});
  for(const sx of [-1,1])for(const sz of [-1,1]){
    for(let i=1;i<profile.length;i++){
      const [r0,h0]=profile[i-1],[r1,h1]=profile[i];
      a.rod([sx*r0*.708,h0+5.95,-.91+sz*r0*.708],[sx*r1*.708,h1+5.95,-.91+sz*r1*.708],.021,lead,undefined,5);
    }
  }
  a.lathe(0,7.59,-.91,[[.30,0],[.34,.05],[.19,.10],[.155,.23],[.08,.32],[.04,.55],[.012,.81]],'court-bronze',8);
}

function gasPost(a:Builder,x:number,z:number,level:number,s:number){
  place(a,[x,level,z],0,()=>{
    const scaled=(p:number[][])=>p.map(([r,y])=>[r*s,y*s]);
    a.lathe(0,0,0,scaled([[.23,0],[.23,.12],[.19,.17],[.16,.44],[.13,.60],[.085,.64],[.064,2.24],[.12,2.31],[.11,2.43],[.15,2.49]]),'court-iron',8);
    const bottom=2.49*s,height=.44*s;
    a.cyl(0,bottom+height*.5,0,.243*s,.151*s,height,'court-gaslight',4,0,Math.PI/4);
    for(const sx of [-1,1])for(const sz of [-1,1])a.rod([sx*.108*s,bottom,sz*.108*s],[sx*.172*s,bottom+height,sz*.172*s],.013*s,'court-iron',undefined,5);
    a.lathe(0,bottom+height,0,scaled([[.27,0],[.273,.035],[.165,.12],[.07,.18],[.033,.25],[.012,.30]]),'court-iron',4);
  });
}

function nearCorner(a:Builder,axis:number,side:number,level:number){
  const near=-10.22,far=-14.03;
  const x=(near+far)/2,z=axis+side*3.66,dx=(far-near)*side,dz=.94;
  const angle=Math.atan2(-dz,dx);
  place(a,[x,level,z],angle,()=>shop(a,Math.hypot(dx,dz),4.04+(side===1?.39:0),.57,side===1));
}

function cityWindow(a:Builder,x:number,y:number,z:number,w:number,h:number,litRoom:boolean){
  a.box(x,y,z,w+.125,h+.13,.095,shadow);
  a.box(x,y,z+.058,w,h,.042,litRoom?lit:glass);
  a.box(x,y+.03,z+.090,w,.045,.032,'street-dusk-roof');
  a.box(x,y-h*.56,z+.094,w+.16,.087,.18,'street-dusk-masonry');
}

function distantLane(a:Builder,axis:number,level:number){
  place(a,[-26.85,level,axis-.16],Math.PI/2,()=>{
    a.box(0,2.15,-.33,2.75,4.3,.66,'street-arch-interior');
    a.box(0,4.33,-.32,2.83,.14,.81,lead);
    roofBlock(a,2.75,.75,4.40);windowBay(a,.09,1.58,.52,.94,true);
  });
  const terraces=[[-8.06,-26.08,2.85,5.81],[-5.10,-26.95,3.48,6.42],[-2.15,-27.05,2.40,4.87],[2.18,-26.62,2.6,5.48],[5.06,-26.26,3.07,6.09],[8.08,-25.99,2.86,5.06]];
  for(const [offset,x,w,h] of terraces){
    place(a,[x,level,axis+offset],Math.PI/2,()=>{
      a.box(0,h/2,-.22,w,h,.44,'street-dusk-masonry');roofBlock(a,w,.56,h);
      a.box(0,h-.105,-.14,w+.11,.11,.58,'street-dusk-roof');
      for(const side of [-1,1]){
        cityWindow(a,side*w*.25,h-.80,.005,.46,.79,false);
        if(side===-1||w>3.2)chimney(a,side*w*.31,h+.54,-.22);
      }
    });
  }
}

function archwayReturn(a:Builder,w:number,h:number,side:number){
  const radius=1.18,spring=1.70;
  arch(a,0,.24,w,h,radius,spring,true);
  a.box(0,spring*.72,-.57,2.75,spring*1.5,.075,'street-arch-interior');
  a.box(0,2.24,-.57,2.45,1.46,.075,'street-arch-interior');
  for(const s of [-1,1])a.box(s*1.31,h*.5,-.40,.32,h,.33,'street-arch-interior');
  cityWindow(a,side*.46,1.44,-.51,.28,.56,false);
  a.box(0,.045,-.42,2.74,.15,.32,'street-dusk-masonry');
  for(const s of [-1,0,1])cityWindow(a,s*w*.30,h-.83,.067,.53,.90,side===1&&s===-1);
  a.box(0,h+.07,-.035,w+.045,.11,.42,lead);
  solid(a,[[-w*.31,h+.13],[-.23,h+.97],[w*.29,h+.13]],-.17,.30,'street-dusk-masonry');
  roofBlock(a,w,.33,h+.13);
  chimney(a,w*.34,h+.42,-.21);
}

function streetReturns(a:Builder,axis:number,level:number){
  for(const side of [-1,1]){
    const outer=[[-7.96,3.31],[-8.85,3.34],[-13.58,5.06],[-19.91,7.36],[-27.70,10.18]];
    for(let i=1;i<outer.length;i++){
      const [xn,zn]=outer[i-1],[xf,zf]=outer[i],dx=(xf-xn)*side,dz=zf-zn,h=i===1?1.21:i===2?2.17:3.36;
      place(a,[(xn+xf)/2,level-.15,axis+side*((zf+zn)*.5-.12)],Math.atan2(-dz,dx),()=>{
        a.box(0,h*.5,0,Math.hypot(dx,dz)+.025,h,.11,'street-dusk-masonry');
      });
    }
    const segments=[[-8.74,-13.58,3.74],[-13.58,-19.91,4.70+(side===1?.28:0)],[-19.91,-23.78,4.84],[-23.78,-27.66,5.32]];
    for(let i=0;i<segments.length;i++){
      const [near,far,h]=segments[i];
      const edge=(x:number)=>3.34+Math.max(0,-8.85-x)*.364;
      const depthOffset=i===1?.73:.42;
      const zn=side*(edge(near)-depthOffset),zf=side*(edge(far)-depthOffset);
      const dx=(far-near)*side,dz=(zf-zn)*side,w=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx);
      place(a,[(near+far)/2,level-.09,axis+(zn+zf)/2],yaw,()=>{
        if(i===1){archwayReturn(a,w+.04,h,side);return;}
        a.box(0,h*.5,-.11,w+.055,h,.22,'street-dusk-masonry');
        a.box(0,h-.12,-.055,w+.080,.13,.37,'street-dusk-roof');
        a.box(0,.185,.018,w,.37,.18,'street-arch-interior');
        roofBlock(a,w,.31,h+.01);
        for(let j=-1;j<=1;j++){
          const u=j*w*.31;
          cityWindow(a,u,h-.89,.014,.40+.12*(j%2===0?1:0),.81,side===-1&&i===3&&j===0);
          if(i>1)cityWindow(a,u,h-2.41,.012,.43,.81,false);
        }
        chimney(a,w*(i%2?.23:-.28),h+.44,-.15);
      });
    }
  }
}

function pillarBox(a:Builder,x:number,z:number,level:number){
  a.lathe(x,level,z,[[.20,0],[.24,.03],[.244,.13],[.18,.18],[.175,.30]],'court-iron',12);
  a.lathe(x,level+.28,z,[[.175,0],[.191,.065],[.18,.11],[.18,.76],[.20,.80],[.201,.83],[.18,.87],[.208,.91],[.23,.93],[.23,.97],[.18,.996],[.08,1.05],[.018,1.075]],'street-parcel-red',12);
  a.box(x+.174,level+1.01,z,.026,.072,.215,shadow);
  a.box(x+.176,level+1.071,z,.058,.028,.238,'court-iron');
  a.box(x+.176,level+.81,z,.031,.141,.116,'court-bronze');
}

export function streetLighting(a:Builder,first:number,axis:number,level:number){
  const lights=[[-7.96,level+2.55,axis-1.61,1.15],[-7.96,level+2.55,axis+1.61,1.15],[-19.67,level+2.94,axis+3.42,1.85],[-20.06,level+2.72,axis-4.42,1.80]];
  const vertex=new a.T.Vector3(),normal=new a.T.Vector3(),moon=new a.T.Vector3(.42,.77,-.47).normalize();
  const normalMatrix=new a.T.Matrix3();
  for(const p of a.parts.slice(first)){
    if(p.mat.userData.windowGlass||(p.mat.userData.glow||0)>=.85||p.mat.name==='court-gaslight')continue;
    if(p.mat.name==='court-flagstones'||p.mat.name==='street-wet-setts'||p.mat.name==='street-pavement')continue;
    const geometry=p.g.clone(),positions=geometry.getAttribute('position'),normals=geometry.getAttribute('normal'),existing=geometry.getAttribute('color');
    const colors=new Float32Array(positions.count*3);
    normalMatrix.getNormalMatrix(p.m);
    for(let i=0;i<positions.count;i++){
      vertex.fromBufferAttribute(positions,i).applyMatrix4(p.m);normal.fromBufferAttribute(normals,i).applyNormalMatrix(normalMatrix);
      const moonlight=Math.max(0,normal.dot(moon)),up=Math.max(0,normal.y);
      const ground=Math.max(0,Math.min(1,(vertex.y-level)/1.6));
      const shade=.36+.23*moonlight+.09*up+.065*ground;
      let flame=0;
      for(const [x,y,z,power] of lights){
        const dx=x-vertex.x,dy=y-vertex.y,dz=z-vertex.z,d2=dx*dx+dy*dy+dz*dz;
        const facing=Math.max(0,(normal.x*dx+normal.y*dy+normal.z*dz)/Math.sqrt(d2+.02));
        flame+=power*(.13+.87*facing)/(.61+.42*d2);
      }
      colors[i*3]=(existing?existing.getX(i):1)*(shade*.88+flame*.96);
      colors[i*3+1]=(existing?existing.getY(i):1)*(shade*.95+flame*.52);
      colors[i*3+2]=(existing?existing.getZ(i):1)*(shade*1.25+flame*.23);
    }
    geometry.setAttribute('color',new a.T.BufferAttribute(colors,3));p.g=geometry;
  }
}

export function midnightStreet(a:Builder,axis:number,level:number){
  materials(a);
  distantLane(a,axis,level);streetReturns(a,axis,level);
  place(a,[-22.16,level,axis-.55],Math.PI/2,()=>clockTower(a));
  place(a,[-22.73,level,axis+3.47],Math.PI/2,()=>shop(a,4.12,4.94,1.23,false));
  place(a,[-23.45,level,axis-4.79],Math.PI/2-.060,()=>shop(a,4.66,4.61,1.51,true));
  for(const side of [-1,1])nearCorner(a,axis,side,level);
  pillarBox(a,-19.99,axis-2.74,level+.07);
  gasPost(a,-19.67,axis+3.42,level+.08,1.03);
  gasPost(a,-20.06,axis-4.42,level+.08,.93);
}
