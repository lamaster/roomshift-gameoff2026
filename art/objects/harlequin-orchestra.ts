import {Euler,MathUtils,Matrix4,Quaternion,Vector3} from 'three';
import type {Builder} from '../../src/geometry';
import type {Craft,Pose,XYZ} from '../../src/objects/types';
import {finish,ribbon,tau,type Point2} from '../era-craft';

const step=MathUtils.smoothstep;
const fieldX=-.095,fieldY=1.627,fieldZ=.088,rowWidth=.25;
const bronze='salonGameBrass',gold='salonGameEdge',dark='salonGameEbony',ink='salonGameInk',wine='salonGameClaret';
const lampColour:XYZ=[.63,.65,1];
const sides=[-1,1] as const;
const orchestra=new WeakMap<Pose,{rows:Matrix4[];raised:boolean;time:number;changed:boolean}>();
const maskFrames=new WeakMap<Pose,{time:number;body:Matrix4;reduced:boolean}>();
const cueLights=new WeakMap<Pose,{point:XYZ;color:XYZ;power:number}>();
const transform=new Matrix4(),local=new Matrix4(),turn=new Euler(),point=new Vector3();
const base=new Vector3(),elbow=new Vector3(),tip=new Vector3(),vector=new Vector3(),pivot=new Vector3();
const up=new Vector3(0,1,0),lampPoint=new Vector3();
const toneMarks=[.37,.50,.66,.84,1.03,1.25,1.49,1.69];
export const lossDuration=4.04;

export function buildBoardRows(k:Craft){
  const a=k.a;
  for(let rank=0;rank<8;rank++)k.part('marquetry'+rank,()=>{
    const z=fieldZ+(3.5-rank)*rowWidth;
    const g=new a.T.PlaneGeometry(8*rowWidth,rowWidth-.001);
    const uv=g.getAttribute('uv');
    for(let i=0;i<uv.count;i++)uv.setY(i,(rank+uv.getY(i))/8);
    a.box(fieldX,fieldY-.015,z,1.999,.023,rowWidth-.003,dark);
    a.box(fieldX,fieldY-.013,z+rowWidth*.5-.007,1.995,.012,.006,bronze);
    a.mesh(g,'salonGameField',fieldX,fieldY,z,-Math.PI/2);
  });
}

export function poseBoardRows(p:Pose){
  let state=orchestra.get(p);
  if(!state){state={rows:Array.from({length:8},()=>new Matrix4()),raised:false,time:-1,changed:false};orchestra.set(p,state);}
  const t=p.parlour?.time??0;
  if(!state.raised&&t<=toneMarks[0])return null;
  state.changed=state.time!==t||!!p.reset;
  if(!state.changed)return state;
  state.time=t;
  const reduced=p.parlour?.reduceMotion,amplitude=reduced?.19:1;
  for(let rank=0;rank<8;rank++){
    const phase=toneMarks[rank],sign=rank%2?1:-1;
    const rise=step(t,phase,phase+.38),settle=step(t,phase+.38,phase+.87);
    const skew=step(t,1.48,2.30)*(1-step(t,2.31,2.79));
    const angle=-amplitude*(.80*rise-.52*settle+(.14+.16*(rank%3))*skew);
    const frame=state.rows[rank],z=fieldZ+(3-rank)*rowWidth;
    pivot.set(fieldX,fieldY,z);frame.makeRotationX(angle);
    point.copy(pivot).applyMatrix4(frame).multiplyScalar(-1).add(pivot);
    point.x+=sign*amplitude*(.065*rise-.044*settle+.042*skew);
    point.y+=amplitude*(.015+.010*(rank%3))*rise;
    frame.setPosition(point);p.matrix('marquetry'+rank,frame);
  }
  state.raised=t>toneMarks[0];return state;
}

export function rowSounds(previous:number,t:number,play:(rank:number)=>void,reduced:boolean){
  for(let i=0;i<toneMarks.length;i++)if(previous<toneMarks[i]&&t>=toneMarks[i]&&(!reduced||i===0||i===4||i===7))play(i);
}

function depthAt(x:number,y:number){
  const width=.185*(1+.19*y/.236),r2=(x/width)**2+(y/.236)**2;
  const nose=.035*Math.exp(-((x/.047)**2+((y+.002)/.067)**2));
  return .024+.065*Math.pow(Math.max(0,1-r2),.66)+nose;
}

const front=(x:number,y:number,lift=.004):XYZ=>[x,y,depthAt(x,y)+lift];
function patchOnFace(a:Builder,xs:number[],top:(u:number)=>number,bottom:(u:number)=>number,material:string,lift=.005){
  const verts:number[]=[],indices:number[]=[];
  xs.forEach((x,i)=>{
    const u=i/(xs.length-1)*2-1;verts.push(...front(x,bottom(u),lift),...front(x,top(u),lift));
    if(i){const j=i*2;indices.push(j-2,j,j-1,j,j+1,j-1);}
  });
  const g=new a.T.BufferGeometry();g.setAttribute('position',new a.T.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();a.mesh(g,material);
}

function operaMask(a:Builder,sign:number){
  const material=sign<0?'marotteMoon':'marotteSun',lips=sign<0?wine:gold;
  const verts:number[]=[0,0,depthAt(0,0)],indices:number[]=[],rim:XYZ[]=[];
  const rings=8,points=36;
  for(let ring=1;ring<=rings;ring++)for(let slot=0;slot<points;slot++){
    const theta=slot*tau/points,rad=ring/rings;
    const y=.236*rad*Math.sin(theta),x=.185*rad*Math.cos(theta)*(1+.19*y/.236);
    verts.push(x,y,depthAt(x,y));
    const i=1+(ring-1)*points+slot,j=1+(ring-1)*points+(slot+1)%points;
    if(ring===1)indices.push(0,i,j);else indices.push(i-points,i,j,i-points,j,j-points);
    if(ring===rings)rim.push([x,y,depthAt(x,y)]);
  }
  const g=new a.T.BufferGeometry();g.setAttribute('position',new a.T.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();a.mesh(g,material);
  const back:Point2[]=rim.map(v=>[v[0],v[1]]);const shape=new a.T.Shape();shape.moveTo(...back[0]);for(const q of back.slice(1))shape.lineTo(...q);shape.closePath();
  const backing=new a.T.ExtrudeGeometry(shape,{depth:.022,bevelEnabled:false});a.mesh(backing,'marotteBack');
  ribbon(a,[...rim,rim[0]],.005,gold,6);
  for(const s of sides){
    const eyeX=s*.075,eyeY=.052+(s===sign?.008:0),eye=Array.from({length:13},(_,i)=>eyeX+(i/6-1)*.054);
    const mid=(u:number)=>eyeY+sign*s*.012*u;
    patchOnFace(a,eye,u=>mid(u)+.021*(1-u*u),u=>mid(u)-.018*(1-u*u),ink,.0065);
    const iris=front(eyeX,eyeY,.008);a.ball(...iris,.013,.013,.007,sign<0?gold:'marotteMoon',10);
    a.ball(iris[0],iris[1],iris[2]+.004,.005,.008,.005,ink,7);
    const brow=Array.from({length:9},(_,i)=>{const u=i/4-1;return front(eyeX+u*.056,eyeY+.042+.018*(1-u*u)+sign*s*.023*u,.005);});
    ribbon(a,brow.map((p,i)=>[p[0],p[1],p[2]+(i>1&&i<7?.002:0)] as XYZ),.007,sign<0?ink:bronze,6);
    const cheek=front(s*.114,-.025,.004);
    a.ball(...cheek,.014,.025,.004,sign<0?'marotteTeardrop':gold,9);
  }
  a.rod(front(0,.046,-.011),front(0,-.027,.014),.010,material,.021,9);
  const xs=Array.from({length:17},(_,i)=>(i/8-1)*.085);
  const curve=(u:number)=>-.082+sign*(u*u-.46)*.044;
  patchOnFace(a,xs,u=>curve(u)+.010*(1-u*u),u=>curve(u)-(sign>0?.037:.014)*(1-u*u),ink,.006);
  ribbon(a,xs.map((x,i)=>{const u=i/8-1;return front(x,curve(u)+.010*(1-u*u),.009);}),.005,lips,6);
  if(sign>0){
    const teeth=xs.slice(3,-3);patchOnFace(a,teeth,u=>curve(.625*u)+.006,u=>curve(.625*u)-.005,'salonGameIvory',.009);
  }else{
    const t=front(.111,-.058,.004);a.ball(...t,.009,.015,.004,'marotteTeardrop',8);
  }
  const crown:XYZ[]=[[-.103,.148,.063],[-.06,.17,.062],[0,.146,.081],[.060,.171,.062],[.103,.149,.063]];
  ribbon(a,crown,.006,bronze,6);a.ball(0,.15,.077,.014,.021,.009,lips,9);
  for(const s of sides) a.rod([s*.113,-.114,-.011],[0,-.205,-.011],.008,bronze,.010,8);
  a.cyl(0,-.218,-.011,.030,.028,.038,bronze,10);
  a.ball(0,-.243,.006,.023,.033,.022,'marotteGlass',10);
}

export function buildMaskRack(k:Craft){
  const a=k.a;
  finish(a,'marotteMoon','#c3ccd1',.19,.47,.23);
  finish(a,'marotteSun','#953b46',.28,.39,.24);
  finish(a,'marotteBack','#5d394c',.34,.51,.05);
  finish(a,'marotteTeardrop','#47465e',.24,.40,.08);
  finish(a,'marotteGlass','#afa4c4',.25,.35,.20);
  finish(a,'marotteWick','#ebd8ed',.08,.40,1.32);
  k.part('torso',()=>{
    a.rod([-.27,2.345,-1.614],[.41,2.345,-1.614],.035,bronze,.035,12);
    for(const side of sides){
      const x=.071+side*.236;
      a.rod([x,2.335,-1.547],[x,2.465,-1.616],.025,bronze,.027,10);
      a.rod([x,2.465,-1.588],[x,2.465,-1.650],.048,gold,.043,12);
    }
  });
  for(const [index,side] of sides.entries()){
    k.part('maskLink'+index,()=>{
      for(const x of [-.016,.016])a.rod([x,0,0],[x,1,0],.011,bronze,.008,8);
      for(const y of [.013,.34,.65,.986])a.cyl(0,y,0,.022,.022,.018,gold,8);
    });
    k.part('maskArm'+index,()=>{
      a.rod([0,0,0],[0,1,0],.017,bronze,.011,8);
      a.rod([0,.43,0],[0,.72,0],.022,gold,.018,8);
    });
    k.part('operaMask'+index,()=>operaMask(a,side));
    if(!index)k.part('marotteFlame',()=>{a.ball(0,-.242,.026,.015,.022,.008,'marotteWick',9);});
  }
}

function rodFrame(p:Pose,id:string,from:Vector3,to:Vector3,body:Matrix4){
  vector.subVectors(to,from);const length=vector.length();
  transform.makeRotationFromQuaternion(turnQuaternion.setFromUnitVectors(up,vector.multiplyScalar(1/Math.max(length,.001))));
  transform.scale(point.set(1,length,1)).setPosition(from);p.matrix(id,local.multiplyMatrices(body,transform));
}

const turnQuaternion=new Quaternion();
export function poseMaskRack(p:Pose,body:Matrix4,t:number,reduced:boolean){
  const frame=maskFrames.get(p);
  if(frame){
    if(!p.reset&&frame.time===t&&frame.reduced===reduced&&frame.body.equals(body))return;
    frame.time=t;frame.reduced=reduced;frame.body.copy(body);
  }else maskFrames.set(p,{time:t,body:body.clone(),reduced});
  const left=step(t,1.05,1.90),right=step(t,1.45,2.34);
  for(const [i,side] of sides.entries()){
    const opening=i?right:left,settle=step(t,2.40,2.78);
    const sweep=.39+opening*1.79;
    base.set(.071+side*.236,2.465,-1.614);
    elbow.set(base.x+side*.322*Math.sin(sweep),base.y-.322*Math.cos(sweep),base.z-.010);
    const fore=sweep-.05+.21*opening;
    tip.set(elbow.x+side*.273*Math.sin(fore),elbow.y-.273*Math.cos(fore),elbow.z+.045+.19*opening);
    rodFrame(p,'maskLink'+i,base,elbow,body);
    rodFrame(p,'maskArm'+i,elbow,tip,body);
    const glance=(reduced?.20:.44)*opening*(1-settle);
    const yaw=side*(Math.PI*.87*(1-opening)-.18*opening+glance);
    const roll=side*(-.20+.38*opening)-side*.14*settle;
    transform.makeRotationFromEuler(turn.set(.08+.12*(1-settle)*opening,yaw,roll,'YXZ')).setPosition(tip);
    local.multiplyMatrices(body,transform);p.matrix('operaMask'+i,local);
    if(!i){
      p.matrix('marotteFlame',local);p.visible('marotteFlame',opening>.62&&!!p.parlour);
      let light=cueLights.get(p);
      if(!light){light={point:[0,0,0],color:lampColour,power:0};cueLights.set(p,light);}
      lampPoint.set(0,-.242,.070).applyMatrix4(local);lampPoint.toArray(light.point);
      light.power=(reduced?.39:.68)*step(t,1.54,2.4)*(.86+.14*settle);
    }
  }
}
export const maskFootlight=(p:Pose)=>p.parlour?cueLights.get(p):undefined;
