import * as T from 'three';
import type {Builder} from '../../src/geometry';
import {random} from '../../src/materials';
import type {Craft,HouseObject,XYZ} from '../../src/objects/types';
import {circle,ribbon,solid,type Point2} from '../era-craft';

const brass='stageGold',bronze='stageBronze',iron='stagePipe',enamel='promptShade';
const shellac='promptBakelite',porcelain='promptPorcelain',paper='promptPaper',braid='promptBraid';
const axis:XYZ=[.92847669,0,-.37139068],travel=.59,mouth:XYZ=[.764,.235,.120];
const globe:XYZ=[-.47,.67,.08];
const angle=Math.atan2(axis[0],axis[2]);
const along=(pos:XYZ,length:number):XYZ=>[pos[0]+axis[0]*length,pos[1]+axis[1]*length,pos[2]+axis[2]*length];
const start=along(mouth,-travel-.125),rootCord:XYZ=[-.785,.183,.308];
const segments=14,cordLength=1.44;
const vec=(p:XYZ)=>new T.Vector3(...p);
const yAxis=new T.Vector3(0,1,0);

function transform(a:Builder,m:T.Matrix4,draw:()=>void){
  const first=a.parts.length;draw();
  for(let i=first;i<a.parts.length;i++)a.parts[i].m.premultiply(m);
}
function station(a:Builder,p:XYZ,yaw:number,draw:()=>void){
  const m=new T.Matrix4().makeRotationY(yaw);m.setPosition(...p);transform(a,m,draw);
}
function scoreArt(c:CanvasRenderingContext2D,w:number,h:number){
  const rng=random(7128),page=c.createLinearGradient(0,0,w,0);
  page.addColorStop(0,'#ddc6a0');page.addColorStop(.42,'#f5e7cd');page.addColorStop(.497,'#aa8e73');page.addColorStop(.517,'#d8bd99');page.addColorStop(.78,'#f1dfbd');page.addColorStop(1,'#dbbd98');
  c.fillStyle=page;c.fillRect(0,0,w,h);
  for(let i=0;i<7100;i++){c.fillStyle=i%5?'rgba(86,57,48,.06)':'rgba(255,250,229,.21)';c.fillRect(rng()*w,rng()*h,rng()*2+.5,.8);}
  c.strokeStyle='#a7805e';c.lineWidth=1.65;
  for(const side of [0,1]){c.strokeRect(w*(side*.49+.037),h*.063,w*.43,h*.877);c.strokeStyle='#ba9b73';}
  c.fillStyle='#6a4c45';c.textAlign='center';c.font='italic '+Math.round(h*.082)+'px Georgia';c.fillText('Ouverture',w*.249,h*.205);
  for(const [i,x,y,len] of [[0,.07,.30,.37],[1,.07,.53,.37],[2,.54,.21,.39],[3,.54,.46,.39],[4,.54,.72,.39]]){
    c.lineWidth=.9;c.strokeStyle='#887060';c.fillStyle='#554743';
    for(let j=0;j<5;j++){const yy=(y+j*.026)*h;c.beginPath();c.moveTo(x*w,yy);c.lineTo((x+len)*w,yy);c.stroke();}
    for(let k=0;k<7;k++){const px=(x+.04+k*.044)*w,py=(y+.082-.013*((k*k+3*k+i*2)%8))*h;
      c.save();c.translate(px,py);c.rotate(-.26);c.beginPath();c.ellipse(0,0,h*.018,h*.011,0,0,Math.PI*2);c.fill();c.restore();
      c.strokeStyle='#604b42';c.lineWidth=1.7;c.beginPath();c.moveTo(px+h*.014,py);c.lineTo(px+h*.014,py-h*.088);c.stroke();
      if(k===2||k===5){c.beginPath();c.moveTo(px+h*.014,py-h*.088);c.lineTo(px+h*.045,py-h*.065);c.lineTo(px+h*.028,py-h*.04);c.stroke();}
    }
  }
  c.textAlign='center';c.font='italic '+Math.round(h*.047)+'px Georgia';c.fillStyle='#8b6b54';c.fillText('Andante',w*.23,h*.787);
  for(const x of [.246,.746]){c.fillRect(w*(x-.018),h*.88,w*.036,1);}
}
function woven(c:CanvasRenderingContext2D,w:number,h:number){
  c.fillStyle='#462d31';c.fillRect(0,0,w,h);
  for(let i=-13;i<23;i++){
    const x=i*w/8;c.lineWidth=w*.044;c.strokeStyle=i%3?'#75533e':'#9f7750';
    c.beginPath();c.moveTo(x,0);c.lineTo(x+w*.61,h);c.stroke();
    c.lineWidth=w*.029;c.strokeStyle='#4c3840';c.beginPath();c.moveTo(x-w*.62,h);c.lineTo(x,0);c.stroke();
  }
}
function prep(a:Builder){
  a.material(enamel,{color:'#3c4054',roughness:.32,metalness:.26});
  a.material(shellac,{color:'#553134',roughness:.26,metalness:.06});
  a.material(porcelain,{color:'#d6bf97',roughness:.43});
  a.material('promptReflector',{color:'#c39a63',roughness:.26,metalness:.65});
  a.material('promptBulbCold',{color:'#998d84',roughness:.38,metalness:.11});
  a.material('promptBulbLit',{color:'#ffe1aa',emissive:'#ffc273',emissiveIntensity:2.2,roughness:.3});
  a.material('promptSocketWell',{color:'#251d25',roughness:.85});
  a.canvasMat(paper,448,235,scoreArt,{roughness:.84});
  a.canvasMat(braid,64,96,woven,{roughness:.88});
}
function brackets(a:Builder){
  a.box(.005,.027,-.003,2.10,.086,.58,'woodgrain');
  a.box(.005,.019,.295,2.125,.068,.043,bronze);
  a.box(.005,-.04,.190,2.02,.065,.076,iron);
  for(const x of [-.83,.86]){
    a.box(x,-.19,-.098,.091,.40,.086,iron);
    a.rod([x,-.37,-.11],[x,-.018,.275],.026,bronze,undefined,7);
    a.cyl(x,-.325,-.037,.032,.032,.024,brass,7,Math.PI/2);
    a.cyl(x,.078,.208,.024,.024,.014,bronze,6);
  }
}
function sockets(a:Builder){
  const rear=along(mouth,.135);
  a.box(rear[0],.135,rear[2],.21,.110,.24,'stagePipe',0,angle);
  a.box(rear[0],.090,rear[2],.29,.053,.32,bronze,0,angle);
  station(a,mouth,angle,()=>{
    for(const s of [-1,1])a.cyl(s*.103,-.142,.206,.023,.025,.019,brass,6);
    a.cyl(0,0,.212,.132,.152,.239,shellac,22,Math.PI/2);
    a.torus(0,0,.266,.128,.016,bronze);a.torus(0,0,.111,.143,.012,bronze);
    const holes=[-.055,.055].map(y=>circle(0,y,.029,14).reverse());
    solid(a,circle(0,0,.147,36),0,.093,porcelain,holes);
    a.cyl(0,0,.103,.145,.145,.014,'promptSocketWell',24,Math.PI/2);
    for(const y of [-.055,.055]){a.torus(0,y,-.002,.029,.0072,bronze);}
    a.torus(0,0,.006,.144,.0105,brass);
    for(const x of [-.096,.096]){
      a.cyl(x,0,-.008,.010,.010,.008,bronze,8,Math.PI/2);a.box(x,0,-.013,.011,.002,.002,iron,0,0,.41);
    }
  });
  const out=along(mouth,.31);ribbon(a,[out,[out[0]+.02,.17,out[2]-.067],[out[0]+.01,.11,-.27],[out[0]+.02,-.32,-.37]],.031,iron,8);
}
function plug(a:Builder){
  station(a,start,angle,()=>{
    const line:Point2[]=[[-.057,-.108],[.057,-.108],[.094,-.084],[.101,.082],[.065,.109],[-.064,.109],[-.099,.079],[-.098,-.076]];
    solid(a,line,-.093,.198,shellac);
    a.cyl(0,0,.115,.102,.104,.027,porcelain,24,Math.PI/2);
    a.cyl(0,0,-.102,.074,.086,.034,bronze,16,Math.PI/2);
    a.cyl(0,0,-.144,.057,.073,.059,iron,12,Math.PI/2);
    for(let i=0;i<4;i++)a.torus(0,0,-.169-i*.010,.055-i*.004,.0064,shellac);
    for(const y of [-.055,.055]){
      a.cyl(0,y,.183,.021,.021,.137,brass,10,Math.PI/2);
      a.cyl(0,y,.255,.017,.020,.016,bronze,10,Math.PI/2);
    }
    for(const s of [-1,1])for(const z of [-.049,-.010,.028,.066])a.box(s*.097,0,z,.011,.104,.014,bronze);
    a.cyl(0,.109,.017,.022,.022,.013,brass,10);
    a.box(0,.117,.017,.028,.003,.005,iron,0,.44);
  });
}
function book(a:Builder){
  const m=new T.Matrix4().makeRotationX(-.93);m.setPosition(-.295,.283,.036);
  transform(a,m,()=>{
    const shape:Point2[]=[[-.45,-.215],[-.40,-.240],[.417,-.240],[.452,-.207],[.431,.240],[.383,.255],[-.415,.250],[-.457,.217]];
    solid(a,shape,-.034,.048,'stageDark');
    for(const side of [-1,1]){a.box(side*.206,.006,.027,.406,.448,.018,'parchment');a.box(side*.206,-.219,.03,.402,.009,.026,bronze);}
    a.mesh(new a.T.PlaneGeometry(.808,.438),paper,0,.008,.042);
    for(const side of [-1,1])a.cyl(side*.37,-.205,.058,.023,.018,.040,bronze,10,Math.PI/2);
    a.box(.281,-.244,.043,.030,.098,.006,shellac,0,0,-.067);
  });
  for(const s of [-1,1]){const x=-.295+s*.324;ribbon(a,[[x,.079,-.092],[x,.34,-.165],[x,.42,-.133]],.021,bronze,6);}
}
function lamp(a:Builder){
  a.lathe(-.665,.071,-.104,[[.155,0],[.179,.018],[.176,.043],[.132,.073],[.089,.087],[.071,.119],[.055,.125],[.049,.148]],bronze,18);
  a.rod([-.665,.191,-.104],[-.665,.681,-.104],.033,brass,undefined,9);
  for(const y of [.204,.305,.63])a.cyl(-.665,y,-.104,.047,.047,.026,bronze,10);
  const route:XYZ[]=[[-.665,.62,-.104],[-.662,.76,-.105],[-.642,.865,-.111],[-.585,.937,-.097],[-.505,.946,-.079],[-.458,.922,-.058],[-.444,.871,-.040]];
  const curve=new T.CatmullRomCurve3(route.map(vec));a.mesh(new T.TubeGeometry(curve,17,.030,8,false),brass);
  a.cyl(-.665,.666,-.104,.064,.064,.072,enamel,10,0,0,Math.PI/2);
  const shade=new T.Matrix4().compose(new T.Vector3(-.455,.827,-.018),new T.Quaternion().setFromEuler(new T.Euler(-.52,0,.080)),new T.Vector3(1,1,1));
  transform(a,shade,()=>{
    a.lathe(0,0,0,[[.037,.092],[.077,.087],[.084,.062],[.078,.043],[.119,.027],[.157,-.019],[.199,-.095],[.228,-.126],[.235,-.139]],enamel,28);
    a.lathe(0,0,0,[[.235,-.139],[.226,-.144],[.206,-.112],[.179,-.080],[.139,-.013],[.090,.037],[.055,.044]],'promptReflector',28);
    a.torus(0,-.137,0,.230,.012,brass,Math.PI/2);
    a.lathe(0,0,0,[[.054,.057],[.049,.020],[.049,.004],[.045,-.022],[.036,-.031]],porcelain,12);
    for(let i=0;i<3;i++)a.cyl(0,-.010-i*.011,0,.046,.046,.005,bronze,12);
  });
  ribbon(a,[[-.663,.169,-.102],[-.735,.146,-.028],[-.773,.144,.151],rootCord],.024,braid,9);
  a.cyl(rootCord[0],rootCord[1]-.029,rootCord[2]-.009,.043,.055,.081,bronze,10);
}
function bulb(a:Builder,material:string){
  const m=new T.Matrix4().compose(new T.Vector3(...globe),new T.Quaternion().setFromEuler(new T.Euler(-.52,0,.080)),new T.Vector3(1,1,1));
  transform(a,m,()=>{
    a.lathe(0,0,0,[[0,-.102],[.025,-.098],[.053,-.082],[.071,-.051],[.072,-.027],[.064,.004],[.044,.037],[.035,.064],[.036,.104],[.032,.122],[0,.123]],material,18);
  });
}
function curveAt(fraction:number){
  const end=along(start,travel*fraction-.199);
  const startVec=vec(rootCord),endVec=vec(end);
  const points=Array.from({length:segments+1},()=>new T.Vector3());
  function length(sag:number){
    let sum=0;
    for(let i=0;i<=segments;i++){
      const u=i/segments,curve=4*u*(1-u);
      const p=points[i].copy(startVec).lerp(endVec,u);p.y-=sag*curve*.84;p.z+=sag*curve*.59;
      p.x-=.11*Math.sin(2*Math.PI*u)*(1-fraction*.68);
      if(i)sum+=p.distanceTo(points[i-1]);
    }
    return sum;
  }
  let lo=0,hi=.94;
  for(let j=0;j<15;j++){const mid=(lo+hi)*.5;if(length(mid)<cordLength)lo=mid;else hi=mid;}
  length((lo+hi)*.5);return points;
}
function bone(a:T.Vector3,b:T.Vector3){
  const delta=b.clone().sub(a),len=delta.length();
  return new T.Matrix4().compose(a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(yAxis,delta.divideScalar(len)),new T.Vector3(1,len,1));
}
const rest=curveAt(0),bind=Array.from({length:segments},(_,i)=>bone(rest[i],rest[i+1]).invert());
let cablePosition=-1;
const deformed=Array.from({length:segments},()=>new T.Matrix4());
function build(kit:Craft){
  const a=kit.a;prep(a);
  kit.part('support',()=>brackets(a));
  kit.part('base',()=>{book(a);sockets(a);lamp(a);});
  kit.part('plug',()=>plug(a));
  kit.part('bulb-cold',()=>bulb(a,'promptBulbCold'));
  kit.part('bulb-hot',()=>bulb(a,'promptBulbLit'));
  for(let i=0;i<segments;i++)kit.part('cord'+i,()=>{
    a.rod(rest[i].toArray() as XYZ,rest[i+1].toArray() as XYZ,.023,braid,undefined,9);
    if(i)a.ball(rest[i].x,rest[i].y,rest[i].z,.0234,.0234,.0234,braid,7);
  });
}
export const circuit:HouseObject={
  id:'circuit',room:'theatre',name:['Лампа суфлёра','The prompter’s lamp'],
  goal:['Вставьте вилку в розетку, чтобы осветить ноты.','Slide the plug into the socket to light the score.'],
  success:['Лампа зажглась. Суфлёр снова видит ноты.','The lamp is on. The prompter can read the score.'],
  origin:[-4.77,-4.77,-2.13],yaw:.10,eye:[-.32,.86,2.18],look:[.00,.20,.08],width:2.34,height:1.78,
  practical:{point:globe,power:1.55,color:[1,.59,.26]},
  controls:[{id:'plug',label:['Вилка','Plug'],point:start,axis,step:travel,min:0,max:1,start:0,goal:1,radius:.16,voice:'metal'}],
  build,pose(p){
    const f=Math.max(0,Math.min(1,p.shown('plug')));
    if(Math.abs(f-cablePosition)>1e-6){
      const path=curveAt(f);
      for(let i=0;i<segments;i++)deformed[i].multiplyMatrices(bone(path[i],path[i+1]),bind[i]);
      cablePosition=f;
    }
    for(let i=0;i<segments;i++)p.matrix('cord'+i,deformed[i]);
    p.visible('bulb-cold',p.done<.25);p.visible('bulb-hot',p.done>=.25);
  },voice:'spark'
};
