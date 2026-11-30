import * as T from 'three';
import type {Builder} from '../../src/geometry';
import type {Control,HouseObject,Instrument,InstrumentHandle,Pose,ReadControl,Words,XYZ} from '../../src/objects/types';
import {finish} from '../era-craft';
import {chapterKeyLength,drawWardKey} from './ward-key';
import {boneMaterials,drawBones,type Bones} from './human-bones';

type Specimen={id:Bones;label:Words;joint:XYZ;holder:XYZ;incline:number};
const specimens:Specimen[]=[
  {id:'spine',label:['Позвоночник','Vertebral column'],joint:[0,2.190,.156],holder:[-1.78,2.636,.156],incline:-.07},
  {id:'pelvis',label:['Таз','Pelvis'],joint:[0,1.988,.160],holder:[1.72,2.89,.160],incline:-.14},
  {id:'ribcage',label:['Грудная клетка','Rib cage'],joint:[0,2.470,.271],holder:[-1.142,2.94,.271],incline:.10},
  {id:'skull',label:['Череп с нижней челюстью','Skull and mandible'],joint:[0,3.055,.259],holder:[1.074,2.90,.259],incline:-.13},
  {id:'rightHumerus',label:['Правая плечевая кость','Right humerus'],joint:[-.384,2.453,.155],holder:[1.73,1.18,.155],incline:-.24},
  {id:'leftHumerus',label:['Левая плечевая кость','Left humerus'],joint:[.384,2.453,.155],holder:[-1.12,1.18,.155],incline:.16},
  {id:'rightForearm',label:['Правое предплечье','Right radius and ulna'],joint:[-.461,2.006,.159],holder:[1.08,1.17,.159],incline:.16},
  {id:'leftForearm',label:['Левое предплечье','Left radius and ulna'],joint:[.461,2.006,.159],holder:[-1.10,2.07,.159],incline:-.17},
  {id:'rightFemur',label:['Правая бедренная кость','Right femur'],joint:[-.162,1.607,.182],holder:[-1.74,2.03,.182],incline:-.21},
  {id:'leftFemur',label:['Левая бедренная кость','Left femur'],joint:[.162,1.607,.182],holder:[1.72,2.04,.182],incline:.22},
  {id:'rightShin',label:['Правая голень','Right tibia and fibula'],joint:[-.155,1.019,.168],holder:[1.10,2.07,.168],incline:-.13},
  {id:'leftShin',label:['Левая голень','Left tibia and fibula'],joint:[.155,1.019,.168],holder:[-1.72,1.15,.168],incline:.14}
];
const latch='cabinetLatch',latchAt:XYZ=[.593,.36,.264],latchStroke=-Math.PI*.48;
const plinthHeight=.594;
const travel=.147,drawAt:XYZ=[0,.355,.328],lid:XYZ=[0,.213,.251],latchLabel:Words=['Рычаг выдвижного ящика','Specimen drawer lever'];
const byId=new Map(specimens.map((f,i)=>[f.id,i]));
function knobAt(open:number):XYZ{
  const a=open*latchStroke,c=Math.cos(a),s=Math.sin(a),[x,y,z]=latchAt;
  return [x+.116*c-.076*s,y+.116*s+.076*c,z+.037];
}
const controls:Control[]=specimens.map(f=>({id:f.id,label:f.label,min:0,max:1,start:0,goal:1,point:f.holder,axis:[0,0,0],step:0,voice:'wood'}));
controls.push({id:latch,label:latchLabel,min:0,max:1,start:0,goal:1,point:knobAt(0),axis:[0,0,0],step:0,voice:'metal'});
const l=specimens.length;
function joints(read:ReadControl){return specimens.every(f=>read(f.id)===1);}
const handles:InstrumentHandle[]=specimens.map(f=>({
  id:f.id,label:f.label,kind:'drop',part:f.id,planeNormal:[0,0,1],
  point:r=>r(f.id)===1?f.joint:f.holder,
  targets:r=>r(f.id)===1?[{value:0,point:f.holder}]:specimens.flatMap((s,i)=>r(s.id)?[]:[{value:i+1,point:s.joint}])
}));
handles.push({id:latch,label:latchLabel,kind:'dial',point:r=>knobAt(r(latch)),dial:{pivot:latchAt,axis:[0,0,1],detents:4},part:latch});
const instrument:Instrument={
  handles,
  apply(values,move){
    if(values[l])return null;
    if(move.id===latch){
      if(move.target!==1||!specimens.every((_,i)=>values[i]===1))return null;
      const next=values.slice();next[l]=1;return next;
    }
    const i=byId.get(move.id as Bones);
    if(i===undefined||move.target!==(values[i]?0:i+1))return null;
    const next=values.slice();next[i]=1-values[i];return next;
  },
  next(values){
    if(values[l])return null;
    const i=specimens.findIndex((_,index)=>values[index]===0);
    return i<0?{id:latch,target:1}:{id:specimens[i].id,target:i+1};
  }
};

const wood='osteology-walnut',edge='osteology-ebonised',brass='osteology-brass',relief='osteology-patinated',steel='osteology-steel',velvet='osteology-velvet',linen='osteology-twill',drawerLining='osteology-morocco';
function cabinetMaterials(a:Builder){
  boneMaterials(a);
  a.canvasMat(wood,256,144,(c,w,h)=>{
    c.fillStyle='#624346';c.fillRect(0,0,w,h);
    for(let j=0;j<88;j++){
      c.strokeStyle=j%3?'rgba(44,26,33,.34)':'rgba(164,104,78,.39)';c.lineWidth=.6+(j%4)*.22;
      c.beginPath();for(let i=0;i<=32;i++){const x=i*w/32,y=j*h/88+2.1*Math.sin(i*.27+j*.03)+1.05*Math.sin(i*.61+j*.13);if(i)c.lineTo(x,y);else c.moveTo(x,y);}c.stroke();
    }
  },{roughness:.59,metalness:.075});
  a.canvasMat(velvet,196,196,(c,w,h)=>{
    c.fillStyle='#34404e';c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=3){c.fillStyle=y%9?'rgba(112,107,111,.10)':'rgba(19,27,42,.20)';c.fillRect(0,y,w,1);}
    for(let x=0;x<w;x+=3){c.fillStyle='rgba(14,25,43,.12)';c.fillRect(x,0,1,h);}
  },{roughness:.96});
  finish(a,edge,'#493138',.12,.59);finish(a,brass,'#cba372',.58,.43,.056);finish(a,relief,'#977254',.45,.55);
  finish(a,steel,'#72828f',.50,.54);finish(a,linen,'#513e4a',.035,.92);finish(a,drawerLining,'#613d4a',.025,.85);
}
function pin(a:Builder,x:number,y:number,z:number,r:number,metal=brass){
  a.rod([x,y,z-.015],[x,y,z+.009],r,metal,undefined,9);
}
function cradle(a:Builder,point:XYZ,half:number,wall=false){
  const [x,y,z]=point,at=wall?-.052:-.097,tip=z-.035;
  const metal=wall?relief:brass;
  pin(a,x,y,at+.015,wall?.028:.023,metal);
  a.rod([x,y,at],[x,y,tip-.012],.0084,metal,undefined,7);
  for(const k of [-1,1]){
    a.rod([x,y,tip-.022],[x+k*half,y-.012,tip],.0055,metal,undefined,6);
    a.rod([x+k*half,y-.012,tip],[x+k*half,y+.004,tip+.014],.0057,metal,.004,6);
  }
}
function articulation(a:Builder,x:number,y:number,z:number,r:number,tilt=0){
  const contour=(t:number):XYZ=>[x+Math.cos(t+tilt)*r,y+Math.sin(t+tilt)*r,z];
  const low=contour(1.5*Math.PI);
  a.rod([x,y,-.042],[x,y,z-.024],.0065,steel,undefined,6);
  a.rod([x,y,z-.024],low,.0058,relief,undefined,6);
  for(let i=0;i<6;i++)a.rod(contour(Math.PI*(.91+i*.195)),contour(Math.PI*(.91+(i+1)*.195)),.0045,relief,undefined,6);
}
function panel(a:Builder,center:number,width:number,material:string){
  const lo=.485,hi=3.376;
  a.box(center,(lo+hi)/2,-.18,width,hi-lo,.155,wood);
  a.box(center,(lo+hi)/2,-.093,width-.072,hi-lo-.075,.024,material);
  for(const k of [-1,1]){
    a.box(center+k*(width/2-.021),(lo+hi)/2,-.062,.042,hi-lo,.070,edge);
    a.box(center+k*(width/2-.047),(lo+hi)/2,-.053,.010,hi-lo-.056,.012,relief);
  }
  for(const y of [lo+.017,hi-.017]){
    a.box(center,y,-.054,width,.039,.061,wood);
    a.box(center,y+(y>1?-.027:.027),-.047,width-.057,.008,.014,relief);
  }
}
function plinth(a:Builder){
  a.box(0,-plinthHeight+.041,-.046,4.208,.082,.668,edge);
  a.box(0,-plinthHeight+.095,-.046,4.164,.026,.627,wood);
  a.box(0,-.279,-.052,4.050,.426,.54,wood);
  for(const [x,w] of [[-1.432,.985],[0,1.630],[1.432,.985]]){
    a.box(x,-.287,.226,w,.302,.024,edge);
    a.box(x,-.287,.240,w-.065,.236,.019,wood);
  }
  a.box(0,-.068,-.046,4.115,.064,.591,edge);
  a.box(0,-.033,-.046,4.183,.018,.652,wood);
  a.box(0,-.013,-.046,4.220,.026,.668,wood);
}
function woodwork(a:Builder){
  const w=2.055;
  plinth(a);
  for(const x of [-1.71,1.71])for(const z of [-.22,.12]){
    a.lathe(x,.00,z,[[.077,0],[.089,.035],[.085,.065],[.056,.085],[.065,.131],[.084,.15],[.07,.24]],edge,10);
    a.cyl(x,.073,z,.070,.076,.012,relief,10);
  }
  a.box(0,.153,-.035,2*w+.06,.078,.53,edge);
  a.box(0,.199,-.04,2*w+.013,.033,.53,wood);
  a.box(0,.453,-.036,2*w+.043,.073,.53,wood);
  a.box(0,.492,-.048,2*w+.069,.024,.55,relief);
  a.box(0,.331,-.243,2*w,.247,.068,edge);
  for(const k of [-1,1]){
    a.box(k*1.265,.324,-.036,1.555,.23,.443,wood);
    a.box(k*1.265,.324,.190,1.465,.17,.022,edge);
    a.box(k*1.265,.324,.207,1.411,.137,.014,wood);
  }
  panel(a,0,1.528,velvet);panel(a,-1.420,1.260,linen);panel(a,1.420,1.260,linen);
  for(const k of [-1,1]){
    for(const y of [1.625,2.485])a.box(k*1.42,y,-.061,1.13,.017,.092,wood);
    a.box(k*1.421,1.93,-.063,.012,2.78,.044,edge);
    for(const y of [1.10,2.75]){
      a.cyl(k*.777,y,-.053,.022,.022,.107,brass,9);
      a.box(k*.777,y,-.059,.117,.072,.012,relief);
    }
    a.lathe(k*2.047,.45,-.042,[[.043,0],[.052,.024],[.045,.11],[.031,.15],[.030,2.68],[.040,2.74],[.052,2.79],[.048,2.91]],wood,10);
    for(const y of [.60,3.22])a.cyl(k*2.047,y,-.042,.040,.041,.021,brass,10);
  }
  a.box(0,3.397,-.115,4.150,.074,.25,wood);a.box(0,3.442,-.121,4.199,.025,.27,edge);
  a.box(0,3.428,.006,4.131,.009,.014,brass);
  for(const x of [-1.92,-.70,.70,1.92])for(const y of [.57,3.302])pin(a,x,y,-.05,.017);
  a.box(0,1.865,-.023,.018,2.711,.024,steel);
  for(const f of specimens){
    const clip=f.id==='ribcage'?.042:f.id==='pelvis'||f.id==='skull'?.048:.024;
    cradle(a,f.joint,clip,true);cradle(a,f.holder,clip);
  }
  for(const side of [-1,1]){
    a.rod([0,2.66,-.025],[side*.329,2.663,-.030],.009,steel,undefined,7);
    a.rod([side*.329,2.663,-.030],[side*.393,2.436,-.03],.008,steel,undefined,6);
    a.rod([side*.391,2.436,-.030],[side*.488,1.722,-.030],.006,steel,undefined,6);
    a.rod([side*.485,1.733,-.043],[side*.487,1.732,.153],.008,relief,undefined,7);
    a.rod([side*.167,.535,-.052],[side*.172,.538,.165],.014,relief,undefined,7);
    a.rod([0,1.962,-.031],[side*.135,1.27,-.030],.007,steel,undefined,7);
    a.rod([side*.135,1.27,-.030],[side*.166,.539,-.030],.006,steel,undefined,7);
    articulation(a,side*.328,2.663,.107,.039,side*.41);
    articulation(a,side*.411,2.200,.125,.023,side*.14);
    articulation(a,side*.157,1.948,.128,.039,side*.52);
    for(const condyle of [-1,1])articulation(a,side*.135+condyle*.027,1.286,.115,.023);
    a.box(side*.18,.504,.158,.173,.025,.309,edge);
  }
  drawBones(a,'fixed');
  a.rod([latchAt[0],latchAt[1],.209],[latchAt[0],latchAt[1],.263],.070,brass,.064,18);
  a.rod([.6,.408,.208],[.48,.466,.208],.009,relief,undefined,7);
}
function tray(a:Builder){
  a.box(0,.230,.040,.936,.034,.357,wood);a.box(0,.253,.041,.894,.012,.314,drawerLining);
  a.box(0,.339,.140,.870,.184,.032,edge);
  a.box(0,.339,.159,.824,.155,.018,drawerLining);
  for(const x of [-.45,.45])a.box(x,.278,.039,.028,.095,.370,wood);
  for(const x of [-.153,.137]){a.rod([x,.332,.170],[x,.332,.189],.006,brass,undefined,6);a.rod([x,.33,.189],[x,.354,.189],.006,brass,undefined,6);}
}
function front(a:Builder){
  a.box(0,.330,.246,.960,.230,.038,wood);a.box(0,.330,.268,.906,.181,.015,edge);
  a.box(0,.331,.278,.862,.144,.012,wood);
  for(const x of [-.092,.092])a.rod([x,.333,.281],[x,.333,.310],.010,relief,undefined,7);
  a.rod([-.092,.333,.311],[.092,.333,.311],.011,brass,undefined,8);
  for(const x of [-.342,.342])a.rod([x-.045,lid[1],lid[2]],[x+.045,lid[1],lid[2]],.014,brass,undefined,8);
}
function latchHandle(a:Builder){
  const p=knobAt(0);
  a.rod(latchAt,[p[0],p[1],p[2]-.012],.017,brass,.013,9);
  a.ball(p[0],p[1],p[2],.023,.023,.025,edge,8);
  a.rod([latchAt[0],latchAt[1],latchAt[2]-.013],[latchAt[0],latchAt[1],latchAt[2]+.018],.031,relief,undefined,10);
}
const transform=new T.Matrix4();
type LastHold={id:string;x:number;y:number;at:number};
const hands=new WeakMap<Pose,LastHold>();
function heldBone(p:Pose){
  let hold=hands.get(p);
  if(p.drag){
    if(!hold){hold={id:'',x:0,y:0,at:0};hands.set(p,hold);}
    hold.id=p.drag.id;hold.x=p.drag.delta[0];hold.y=p.drag.delta[1];hold.at=p.time;
  }else if(hold&&(p.reset||hold.at>p.time||p.time-hold.at>.31)){hands.delete(p);hold=undefined;}
  return hold;
}
export const skeletonMount:HouseObject={
  id:'skeletonmount',room:'anatomy',revision:'articulated-cabinet-1',latches:true,
  name:['Анатомический препарат','The articulated skeleton'],
  goal:['Переносите кости из боковых держателей на стойку. Посмотрите, как головки входят в соседние суставы. Собрав скелет, поверните рычаг ящика.','Move bones from the side racks to the stand. Follow how each head fits its neighbouring joint. When the skeleton is complete, turn the drawer lever.'],
  success:['Ключ показался в выдвинувшемся ящике.','The key is in the open drawer.'],
  working:['Засов освободил пружину ящика.','The bolt released the drawer spring.'],
  blocked:()=>['Посмотрите на изгиб кости и на ширину сустава.','Follow the curve of the bone and the width of the joint.'],
  origin:[0,-6+plinthHeight,-4.40],eye:[0,2.075,4.66],look:[0,1.81,.085],width:4.48,height:3.72,
  voice:'wood',completionSeconds:1.22,practical:{point:[-.92,3.36,.61],power:.41,color:[1,.79,.61]},
  controls,instrument,pickup:{point:drawAt,radius:.238},
  isSolved:r=>r(latch)===1,validValues:r=>controls.every(c=>r(c.id)===0||r(c.id)===1)&&(!r(latch)||joints(r)),
  build({a,part}){
    cabinetMaterials(a);part('frame',()=>woodwork(a));
    for(const f of specimens)part(f.id,()=>drawBones(a,f.id));
    part('drawer',()=>tray(a));part('fallfront',()=>front(a));part(latch,()=>latchHandle(a));
    part('interlock',()=>a.rod([.446,.426,.220],[.58,.426,.220],.012,brass,undefined,8));
    part('reward-key',()=>drawWardKey(a,[drawAt[0],drawAt[1],drawAt[2]-travel],chapterKeyLength.anatomy,-.10));
  },
  pose(p){
    const hold=heldBone(p),decay=hold?Math.exp(-23*(p.time-hold.at)):0;
    let seated=0;
    for(const f of specimens){
      const t=T.MathUtils.clamp(p.shown(f.id),0,1),out=1-t,a=out*f.incline,c=Math.cos(a),s=Math.sin(a);
      const hand=hold?.id===f.id?hold:undefined;
      const [x,y,z]=f.joint,h=f.holder,arc=.15*Math.sin(Math.PI*t),lift=hand?.id?decay*.167:0;
      transform.makeRotationZ(a);
      transform.setPosition(x+(h[0]-x)*out-x*c+y*s+(hand?.x??0)*decay,y+(h[1]-y)*out-x*s-y*c+(hand?.y??0)*decay,(h[2]-z)*out+Math.max(lift,arc));
      p.matrix(f.id,transform);seated+=t;
    }
    p.shift('interlock',-.079*T.MathUtils.smoothstep(seated,specimens.length-1,specimens.length),0,0);
    p.turn(latch,latchAt,[0,0,1],latchStroke*p.shown(latch));
    const t=T.MathUtils.smootherstep(p.phase,.16,.94),hinge=T.MathUtils.smootherstep(p.phase,.025,.65);
    p.turn('fallfront',lid,[1,0,0],hinge*1.50);
    p.shift('drawer',0,0,t*travel);p.shift('reward-key',0,0,t*travel);
    p.visible('reward-key',!p.keyTaken&&p.phase>.22);
  }
};
