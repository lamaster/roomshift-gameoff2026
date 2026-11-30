import type {Builder} from '../../src/geometry';
import {random} from '../../src/materials';
import type {Craft,HouseObject,Pose,XYZ} from '../../src/objects/types';
import {ribbon,solid,type Point2} from '../era-craft';

const tau=Math.PI*2,notch=Math.PI/6;
const ink='towerHand',bronze='towerCopper',brass='towerGold',steel='towerSteel';
const wine='regulatorEnamel',chapter='regulatorNumbers',ivory='regulatorFace';
const center:XYZ=[0,0,.075];
const clockAxis:XYZ=[0,0,1];
const movements=new WeakMap<Pose,{previous:number;elapsed:number}>();
const angleAtStart=-2*notch;
const orbit=(r:number,t:number):[number,number]=>[r*Math.sin(t),r*Math.cos(t)];

function enamel(c:CanvasRenderingContext2D,n:number,base:string,last:string){
  const rand=random(1873),gr=c.createRadialGradient(n*.40,n*.37,n*.05,n*.5,n*.52,n*.62);
  gr.addColorStop(0,base);gr.addColorStop(.84,base);gr.addColorStop(1,last);
  c.fillStyle=gr;c.fillRect(0,0,n,n);
  for(let i=0;i<n*17;i++){
    c.fillStyle=i%4?'rgba(76,52,41,.060)':'rgba(255,250,216,.22)';
    c.fillRect(rand()*n,rand()*n,rand()*1.6+.4,rand()+.6);
  }
}
function textureRing(c:CanvasRenderingContext2D,w:number,h:number){
  enamel(c,w,'#f3e6c7','#ccaf90');c.save();c.translate(w/2,h/2);const r=w*.5;
  for(const radius of [.737,.766,.956,.983]){
    c.strokeStyle=radius>.96?'#986b4a':'#a59177';c.lineWidth=radius>.96?2.4:1.3;
    c.beginPath();c.arc(0,0,r*radius,0,tau);c.stroke();
  }
  c.fillStyle='#342a2c';c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<12;i++){
    const number=i||12,rad=i*notch;
    c.save();c.translate(Math.sin(rad)*.86*r,-Math.cos(rad)*.86*r);
    c.font='bold '+Math.round(w*.078)+'px Georgia,serif';
    c.fillStyle=i===0?'#87362e':'#322a2c';c.fillText(String(number),0,w*.003);c.restore();
    const below=(i+.5)*notch;c.fillStyle='#aa8c69';c.beginPath();c.arc(Math.sin(below)*.85*r,-Math.cos(below)*.85*r,1.6,0,tau);c.fill();
  }
  c.restore();
}
function textureCenter(c:CanvasRenderingContext2D,w:number,h:number){
  enamel(c,w,'#e8cf9e','#b79269');c.save();c.translate(w/2,h/2);const r=w*.5;
  for(const [radius,width,colour] of [[.94,1.5,'#9c7754'],[.86,1,'#a48060'],[.58,1,'#bd9d71'],[.55,1,'#bfa47a']] as [number,number,string][]){
    c.strokeStyle=colour;c.lineWidth=width;c.beginPath();c.arc(0,0,r*radius,0,tau);c.stroke();
  }
  for(let i=0;i<60;i++){const t=Math.PI*i/30;c.strokeStyle=i%5?'#ac9576':'#624f45';c.lineWidth=i%5?1.3:2.8;c.beginPath();
    c.moveTo(Math.sin(t)*r*.916,-Math.cos(t)*r*.916);c.lineTo(Math.sin(t)*r*(i%5?.879:.835),-Math.cos(t)*r*(i%5?.879:.835));c.stroke();}
  c.font='italic '+Math.round(w*.064)+'px Georgia';c.fillStyle='#806442';c.textAlign='center';c.fillText('Vesper',0,r*.383);
  c.strokeStyle='#b1936e';c.lineWidth=1.3;
  for(const s of [-1,1]){
    c.beginPath();c.moveTo(s*.04*r,.48*r);c.bezierCurveTo(s*.16*r,.38*r,s*.24*r,.51*r,s*.32*r,.403*r);c.stroke();
  }
  c.restore();
}
function newMaterials(a:Builder){
  a.canvasMat(chapter,448,448,textureRing,{roughness:.46});
  a.canvasMat(ivory,322,322,textureCenter,{roughness:.49});
  a.material(wine,{color:'#993a3d',metalness:.12,roughness:.33});
}
function annulus(a:Builder,r1:number,r2:number,z:number,material:string,rotation=0){
  a.mesh(new a.T.RingGeometry(r1,r2,72),material,0,0,z,0,0,rotation);
}
function flange(a:Builder,shape:number[][],mat:string){
  const verts=shape.map(([r,z])=>new a.T.Vector2(r,z));
  a.mesh(new a.T.LatheGeometry(verts,64),mat,0,0,0,Math.PI/2);
}
function screw(a:Builder,x:number,y:number,z:number,r=.026){
  a.cyl(x,y,z,r,r*.99,.026,brass,12,Math.PI/2);
  a.box(x,y,z+.015,r*1.10,.006,.004,ink,0,0,-.34+x*.81);
}
function swanNeck(a:Builder,side:number){
  const path:XYZ[]=[[side*.55,-.32,-.25],[side*.68,-.67,-.21],[side*.68,-.74,-.17],[side*.595,-.758,-.17],[side*.51,-.63,-.17],[side*.37,-.65,-.17],[side*.26,-.78,-.17]];
  ribbon(a,path,.032,bronze,8);
}
function carryingCase(a:Builder){
  flange(a,[[.04,-.25],[.62,-.25],[.70,-.224],[.756,-.156],[.808,-.128],[.836,-.070],[.841,-.036],[.831,-.021],[.835,.018],[.804,.057],[.768,.064],[.748,.035],[.72,-.012],[.04,-.012]],'towerCasing');
  flange(a,[[.773,-.019],[.837,-.017],[.849,0],[.845,.025],[.83,.039],[.790,.037],[.774,.02]],bronze);
  flange(a,[[.772,.029],[.792,.032],[.8,.047],[.796,.058],[.778,.062],[.768,.053]],brass);
  for(const s of [-1,1]){
    swanNeck(a,s);
    solid(a,[[s*.055,.751],[s*.17,.765],[s*.29,.815],[s*.34,.882],[s*.273,.87],[s*.192,.832],[s*.09,.836]],-.083,.119,bronze);
  }
  solid(a,[[-.11,.782],[-.145,.837],[-.083,.89],[-.049,.913],[0,.958],[.045,.915],[.082,.89],[.145,.837],[.11,.783]],-.09,.156,brass);
  solid(a,[[-.065,.871],[.065,.871],[.047,.84],[.025,.839],[0,.795],[-.025,.839],[-.047,.84]],.154,.015,wine);
  for(const s of [-1,1]){screw(a,s*.126,.815,.061,.021);screw(a,s*.602,-.542,.029,.020);}
  a.mesh(new a.T.CircleGeometry(.526,64),ivory,0,0,.067);
  flange(a,[[.515,.052],[.526,.055],[.53,.07],[.521,.08],[.510,.079]],bronze);
}
function hand(a:Builder,r:number,wide:boolean,angle:number,z:number,mat:string){
  const breadth=wide?.047:.032;
  const shape:Point2[]=[[0,r],[breadth*.46,r*.88],[breadth*.72,r*.53],[breadth,r*.47],[breadth*.47,r*.38],[breadth*.36,r*.13],[breadth*.65,-r*.16],[0,-r*.24],[-breadth*.65,-r*.16],[-breadth*.36,r*.13],[-breadth*.47,r*.38],[-breadth,r*.47],[-breadth*.72,r*.53],[-breadth*.46,r*.88]];
  const p=shape.map(([x,y])=>[x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle)] as Point2);solid(a,p,z,.017,mat);
  const t=r*.47;a.cyl(-t*Math.sin(angle),t*Math.cos(angle),z+.019,breadth*.37,breadth*.37,.008,brass,10,Math.PI/2);
}
function dial(kit:Craft){
  const a=kit.a;newMaterials(a);
  kit.part('support',()=>{
    a.box(.14,.13,-.399,.39,.68,.24,'woodgrain');a.box(.14,.13,-.267,.445,.71,.064,ink);
    for(const h of [-.115,.37]){a.box(.15,h,-.42,.47,.07,.25,'towerSteel');for(const x of [-.033,.332])a.cyl(x,h,-.269,.029,.029,.03,brass,7,Math.PI/2);}
    for(const s of [-1,1])a.rod([.12,-.05,-.39],[s*.55,-.39,-.17],.048,'towerFrame',.040,8);
  });
  kit.part('base',()=>carryingCase(a));
  kit.part('rim',()=>{
    flange(a,[[.542,.030],[.746,.030],[.757,.049],[.756,.092],[.746,.106],[.539,.106],[.526,.098],[.526,.054],[.542,.030]],bronze);
    annulus(a,.538,.745,.109,chapter,angleAtStart);
    flange(a,[[.523,.064],[.536,.077],[.542,.094],[.541,.108],[.535,.118],[.523,.119],[.517,.096]],brass);
    const [sx,sy]=orbit(.759,2*notch);const tangent:Point2=[Math.cos(2*notch),-Math.sin(2*notch)],up:Point2=[Math.sin(2*notch),Math.cos(2*notch)];
    const local=(x:number,y:number):Point2=>[sx+tangent[0]*x+up[0]*y,sy+tangent[1]*x+up[1]*y];
    solid(a,[local(-.087,-.008),local(-.078,.037),local(.078,.037),local(.087,-.008),local(.04,-.035),local(-.04,-.035)],.069,.064,brass);
    solid(a,[local(-.038,.004),local(.038,.004),local(0,.038)],.138,.008,wine);
    for(let i=0;i<48;i++){
      const q=i*tau/48;
      if(Math.abs(q-2*notch)<.18)continue;
      const [x,y]=orbit(.759,q);a.box(x,y,.076,.018,.034,.046,brass,0,0,-q);
    }
  });
  kit.part('minute',()=>hand(a,.458,false,-.97,.112,ink));
  kit.part('hour',()=>hand(a,.31,true,1.70,.13,ink));
  kit.part('seconds',()=>{
    a.rod([0,-.103,.165],[0,.49,.165],.0085,wine,.004,7);
    a.torus(0,-.102,.166,.029,.006,wine);
  });
  kit.part('base',()=>{
    a.cyl(0,0,.168,.055,.055,.045,bronze,14,Math.PI/2);a.cyl(0,0,.196,.033,.045,.025,brass,12,Math.PI/2);
  });
}
export const radial:HouseObject={
  id:'radial',room:'tower',name:['Часы звонаря','The bellringer’s clock'],
  goal:['Поверните обод, чтобы число 12 встало под красной меткой.','Turn the rim until 12 sits beneath the red mark.'],
  success:['Обод встал на место. Секундная стрелка пошла.','The rim has seated. The second hand is ticking.'],
  origin:[2.60,-2.48,-3.07],yaw:-.29,eye:[-.32,.20,2.65],look:[0,.06,.045],width:2.08,height:2.20,
  controls:[{id:'rim',label:['Обод с цифрами','Numbered rim'],point:[.64,.37,.135],pivot:center,axis:clockAxis,step:-notch,radius:.7,wrap:true,min:0,max:11,start:2,goal:0,voice:'wheel'}],
  build:dial,pose(p){
    let movement=movements.get(p);
    if(!movement||p.time<movement.previous){movement={previous:p.time,elapsed:0};movements.set(p,movement);}
    if(p.done>.24)movement.elapsed+=p.time-movement.previous;
    movement.previous=p.time;
    const t=movement.elapsed,whole=Math.floor(t),sweep=Math.min(1,(t-whole)/.095);
    const seconds=whole+.5-.5*Math.cos(sweep*Math.PI);
    p.turn('seconds',center,clockAxis,-(seconds%60)*tau/60);
    p.turn('minute',center,clockAxis,-(t%3600)*tau/3600);
    p.turn('hour',center,clockAxis,-(t%43200)*tau/43200);
  },voice:'bell'
};
