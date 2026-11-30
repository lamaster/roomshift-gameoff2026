import {Euler,MathUtils,Matrix4,Quaternion,Vector3} from 'three';
import type {Pose,XYZ} from '../../src/objects/types';
import {poseMaskRack} from './harlequin-orchestra';
import {chinHinge,fingerParts,fingerRoots,headPivot,leverLength,otherShoulder,poseHarlequinBells,scissors,shoulder,springFoot,waistPivot} from './parlour-board-craft';

const step=MathUtils.smoothstep,lerp=MathUtils.lerp,clamp=MathUtils.clamp;
const yAxis=new Vector3(0,1,0),liftBase=new Vector3(...springFoot);
const axis=new Vector3(),across=new Vector3(),through=new Vector3(),endA=new Vector3(),endB=new Vector3();
const matrix=new Matrix4(),part=new Matrix4(),local=new Matrix4(),body=new Matrix4(),head=new Matrix4(),hand=new Matrix4();
const rotation=new Quaternion(),handRotation=new Quaternion(),euler=new Euler(),offset=new Vector3(),scale=new Vector3();
const armOrigin=new Vector3(),armLine=new Vector3(),elbowSide=new Vector3(),elbow=new Vector3(),wrist=new Vector3(),cuff=new Vector3(),palm=new Vector3();
const liftTop=new Vector3(),bodyAt=new Vector3(),offsetAt=new Vector3();
const gazeBase=new Vector3(...headPivot);
const stillGaze:XYZ=[.02,2.70,2.20];

type Look={yaw:number;pitch:number;ySpeed:number;pSpeed:number;time:number;film:boolean;entryYaw:number;entryPitch:number};
const looks=new WeakMap<Pose,Look>();
const lastLift=new WeakMap<Pose,Vector3>();

function followEyes(p:Pose,point:XYZ,attention:number,filming:boolean){
  const dx=point[0]-headPivot[0],dz=point[2]-headPivot[2],ahead=Math.max(.18,dz);
  const yaw=clamp(Math.atan2(dx,ahead)*1.42,-.99,.99);
  const pitch=clamp(Math.atan2(gazeBase.y+.20-point[1],Math.hypot(dx,ahead))*.75,-.31,.56);
  let look=looks.get(p);
  if(!look||p.reset||p.time<look.time){
    look={yaw,pitch,ySpeed:0,pSpeed:0,time:p.time,film:false,entryYaw:yaw,entryPitch:pitch};looks.set(p,look);
  }
  const dt=Math.max(0,Math.min(.14,p.time-look.time));look.time=p.time;
  if(filming){
    if(!look.film){look.film=true;look.entryYaw=look.yaw;look.entryPitch=look.pitch;}
  }else{
    look.film=false;
    const rate=attention?14:8.5,k=Math.exp(-rate*dt);
    const yDisp=look.yaw-yaw,pDisp=look.pitch-pitch;
    const yStep=(look.ySpeed+rate*yDisp)*dt,pStep=(look.pSpeed+rate*pDisp)*dt;
    look.yaw=yaw+(yDisp+yStep)*k;look.pitch=pitch+(pDisp+pStep)*k;
    look.ySpeed=(look.ySpeed-rate*yStep)*k;look.pSpeed=(look.pSpeed-rate*pStep)*k;
    if(Math.abs(look.yaw-yaw)+Math.abs(look.ySpeed)<.00012){look.yaw=yaw;look.ySpeed=0;}
    if(Math.abs(look.pitch-pitch)+Math.abs(look.pSpeed)<.00012){look.pitch=pitch;look.pSpeed=0;}
  }
  return look;
}

function about(out:Matrix4,pivot:XYZ,x:number,y:number,z:number){
  rotation.setFromEuler(euler.set(x,y,z,'YXZ'));out.makeRotationFromQuaternion(rotation);
  offsetAt.set(...pivot).applyQuaternion(rotation);
  out.setPosition(pivot[0]-offsetAt.x,pivot[1]-offsetAt.y,pivot[2]-offsetAt.z);return out;
}
function segment(p:Pose,name:string,from:Vector3,to:Vector3){
  offset.subVectors(to,from);const len=offset.length();
  rotation.setFromUnitVectors(yAxis,offset.multiplyScalar(1/Math.max(.00001,len)));
  p.matrix(name,matrix.compose(from,rotation,scale.set(1,len,1)));
}
function poseLift(p:Pose){
  liftTop.set(...waistPivot).applyMatrix4(body);
  const previous=lastLift.get(p);
  if(previous){
    if(!p.reset&&previous.distanceToSquared(liftTop)<1e-18)return;
    previous.copy(liftTop);
  }else lastLift.set(p,liftTop.clone());
  axis.subVectors(liftTop,liftBase);
  const length=axis.length(),rise=length/scissors.length;
  axis.multiplyScalar(1/Math.max(.001,length));
  across.set(1,0,0).addScaledVector(axis,-axis.x).normalize();
  through.crossVectors(across,axis);
  const halfSpan=.5*Math.sqrt(Math.max(.0001,leverLength*leverLength-rise*rise));
  segment(p,'jackSpring',liftBase,liftTop);
  for(let i=0;i<scissors.length;i++)for(let j=0;j<2;j++){
    const sign=j?1:-1,depth=sign*.021;
    endA.copy(liftBase).addScaledVector(axis,rise*i).addScaledVector(across,sign*halfSpan).addScaledVector(through,depth);
    endB.copy(liftBase).addScaledVector(axis,rise*(i+1)).addScaledVector(across,-sign*halfSpan).addScaledVector(through,depth);
    segment(p,scissors[i][j],endA,endB);
  }
}
function poseWorkingArm(p:Pose,contact:XYZ,grip:number,wind:number,strike:number,reduced:boolean){
  palm.set(...contact);
  palm.lerp(endA.set(-.47,2.28,-1.15),wind*.97);
  palm.lerp(reduced?endA.set(-.39,2.25,-.42):endA.set(.012,2.865,1.165),Math.min(strike,1));
  handRotation.setFromEuler(euler.set(-.07*grip-(reduced?.34:1.04)*strike+.25*wind,.06*grip-.14*strike,.08*grip-.39*strike));
  hand.compose(palm,handRotation,scale.set(1,1,1));
  wrist.set(-.020,.145,-.076).applyMatrix4(hand);
  armOrigin.set(...shoulder).applyMatrix4(body);
  armLine.subVectors(wrist,armOrigin);const d=Math.max(.001,armLine.length());armLine.multiplyScalar(1/d);
  const upper=.604,lower=Math.max(.55,d-.455),along=Math.min(upper,(upper*upper-lower*lower+d*d)/(2*d));
  const span=Math.sqrt(Math.max(0,upper*upper-along*along));
  elbowSide.set(-1,.09,-.26).addScaledVector(armLine,-elbowSide.dot(armLine)).normalize();
  elbow.copy(armOrigin).addScaledVector(armLine,along).addScaledVector(elbowSide,span);
  armLine.subVectors(wrist,elbow);const reach=armLine.length();armLine.multiplyScalar(1/Math.max(.001,reach));
  cuff.copy(elbow).addScaledVector(armLine,Math.min(reach*.78,.449));
  segment(p,'upperArm',armOrigin,elbow);p.shift('elbow',elbow.x,elbow.y,elbow.z);
  segment(p,'lowerSleeve',elbow,cuff);segment(p,'armPiston',cuff,wrist);
  p.matrix('hand',hand);
  for(let i=0;i<fingerParts.length;i++){
    about(local,fingerRoots[i],(.18+i*.14)*strike+(.18+i*.024)*grip+.16*wind,(i-1.5)*.33*strike,0);
    p.matrix(fingerParts[i],part.multiplyMatrices(hand,local));
  }
}

export function poseHarlequin(p:Pose,point:XYZ|undefined,attention:number,contact:XYZ,bow:number){
  const shot=p.parlour?.beat==='rewind'&&p.parlour.time===0&&p.act?.reverse?undefined:p.parlour;
  const look=followEyes(p,point??stillGaze,attention,!!shot);
  const t=shot?.time??0,reduced=!!shot?.reduceMotion;
  const lock=step(t,.12,.68),strike=step(t,2.63,reduced?3.48:3.34);
  const wind=step(t,2.08,2.60)*(1-strike);
  const spring=reduced?0:.55*Math.sin(Math.PI*step(t,3.34,3.77));
  const lift=reduced?.18*strike:.84*strike+.072*spring;
  const left=step(t,.47,.94)*(1-step(t,1.20,1.64)),right=step(t,1.37,1.70)*(1-step(t,1.94,2.34));
  const listen=(left-right)*(reduced?.28:1);
  const jawBeat=Math.sin(Math.PI*step(t,1.12,1.44))+.7*Math.sin(Math.PI*step(t,1.69,2.05));
  let yaw=look.yaw,pitch=look.pitch,tilt=-yaw*.083,faceThePlayer=0;
  if(shot){
    faceThePlayer=lock;
    yaw=lerp(look.entryYaw,-.032,lock)-.47*listen+wind*.09;
    pitch=lerp(look.entryPitch,.22,lock)-.27*step(t,1.74,2.37)+wind*.09-(reduced?.10:.285)*strike;
    tilt=lerp(-look.entryYaw*.083,-.042,lock)+.21*listen-.16*wind+.19*strike;
  }
  about(body,waistPivot,.48*lift-.20*wind,.095*yaw+.13*wind-.072*lift,-.112*lift+.095*wind+.043*listen);
  bodyAt.setFromMatrixPosition(body);bodyAt.x+=.062*lift-.036*wind;bodyAt.y+=.505*lift-.023*wind;bodyAt.z+=1.38*lift-.108*wind;body.setPosition(bodyAt);
  p.matrix('torso',body);poseMaskRack(p,body,t,reduced);
  about(local,otherShoulder,-.47*lift+.22*wind,.19*lift,.68*lift-.15*wind);
  p.matrix('offArm',part.multiplyMatrices(body,local));
  poseLift(p);
  about(local,headPivot,pitch+.21*bow,yaw*.91,tilt);
  head.multiplyMatrices(body,local);p.matrix('head',head);
  const eyeX=clamp(look.ySpeed*.005,-.017,.017)*(1-faceThePlayer);
  const eyeY=clamp(-look.pSpeed*.0027,-.004,.004)*(1-faceThePlayer);
  p.matrix('irises',part.multiplyMatrices(head,local.makeTranslation(eyeX,eyeY,0)));
  const open=(reduced?.17:.54)*strike-.025*wind+(.21*jawBeat+.035*spring)*(reduced?.31:1);
  about(local,chinHinge,open,0,0);p.matrix('chin',part.multiplyMatrices(head,local));
  const rattle=reduced?0:(.09*wind+.15*Math.abs(listen)+.41*step(t,2.67,3.27)*(1-step(t,3.34,3.74)));
  poseHarlequinBells(p,head,attention,bow,rattle,t);
  const moving=p.act?.id.startsWith('rival')?clamp(p.act.t/Math.max(.001,p.act.duration??.86),0,1):0;
  const turn=p.act?.reverse?1-moving:moving;
  const grip=step(turn,.14,.32)*(1-step(turn,.62,.84));
  poseWorkingArm(p,contact,grip,wind,strike,reduced);
}
