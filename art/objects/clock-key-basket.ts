import type {Craft,Pose,ReadControl,XYZ} from '../../src/objects/types';
import {finish,ribbon,solid,tau,type Point2} from '../era-craft';
import {chapterKeyLength,drawWardKey} from './ward-key';
import {axisZ,fixedPoints} from './turret-gearing';

const strike=fixedPoints[2];
const x=2.08,z=-2.94,crownY=1.66,topY=.43,drop=2.26;
const upperKey:XYZ=[x,topY,z+.092];
const dockedKey:XYZ=[x,topY-drop,z+.092];
const ringRadius=.132,drumRadius=.156;
const takeoff:XYZ=[strike[0],strike[1],z];
const inSheave:XYZ=[strike[0]+drumRadius+ringRadius,crownY,z];
const outSheave:XYZ=[x-ringRadius,crownY,z];
const hangerY=topY+.55;
const cableAnchor:XYZ=[x,crownY,z];
const pickupView={eye:[2.45,-1.34,-1.34] as XYZ,look:dockedKey,fov:44};
const rail='towerFrame',copper='towerCopper',brass='trainBrass',trim='trainEdge',steel='trainSilver';

export const clockKeyPickup={point:dockedKey,radius:.29};
const eased=(phase:number,start:number,end:number)=>{
  const t=Math.max(0,Math.min(1,(phase-start)/(end-start)));
  return t*t*(3-2*t);
};
function travel(phase:number){
  const run=eased(phase,.22,.77),seat=eased(phase,.77,.90);
  return drop*run+.026*Math.sin(Math.PI*seat)*(1-seat);
}
const tracked:XYZ=[0,0,0];
export const clockKeyArrival={
  arrivalView:pickupView,
  follow(_read:ReadControl,phase:number):XYZ|null{
    if(phase>.77)return null;
    const blend=eased(phase,.02,.23);
    tracked[0]=strike[0]+(x-strike[0])*blend;
    tracked[1]=strike[1]+(topY-strike[1])*blend-travel(phase);
    tracked[2]=strike[2]+(z-strike[2])*blend;
    return tracked;
  }
};

export function buildClockLift(k:Craft){
  const a=k.a;
  finish(a,'clockLiftLining','#493b58',.06,.89,.025);
  const low=topY-drop-.29;
  k.part('support',()=>{
    for(const side of [-1,1]){
      const railX=x+side*.43;
      a.rod([railX,low,z-.16],[railX,crownY+.13,z-.16],.037,rail,undefined,8);
      for(const y of [low+.09,crownY+.01])a.cyl(railX,y,z-.16,.056,.056,.052,copper,10);
      a.box(railX,low-.025,z-.10,.15,.125,.40,rail);
      a.box(railX,low+.041,z-.073,.13,.038,.21,copper);
    }
    a.box(x,low-.062,z-.15,.99,.105,.15,rail);
    a.rod([.83,-2.11,-3.66],[x+.38,low-.06,z-.15],.066,rail,undefined,8);
    a.rod([.83,-3.43,-3.66],[x+.38,low-.13,z-.18],.047,rail,undefined,8);
    const headerMid=(inSheave[0]+x+.43)/2;
    a.box(headerMid,crownY,z-.16,x+.54-inSheave[0],.155,.106,rail);
    a.box(headerMid,crownY+.099,z-.153,x+.55-inSheave[0],.038,.112,copper);
    for(const p of [inSheave,outSheave]){
      a.rod([p[0],p[1],z-.195],[p[0],p[1],z+.054],.034,steel,undefined,10);
      a.cyl(p[0],p[1],z+.053,.043,.043,.027,copper,6,Math.PI/2);
    }
    const path:XYZ[]=[[strike[0]+drumRadius,strike[1],z]];
    for(let i=0;i<=8;i++){
      const angle=Math.PI-i*Math.PI/16;
      path.push([inSheave[0]+ringRadius*Math.cos(angle),crownY+ringRadius*Math.sin(angle),z]);
    }
    for(let i=0;i<=8;i++){
      const angle=(8-i)*Math.PI/16;
      path.push([outSheave[0]+ringRadius*Math.cos(angle),crownY+ringRadius*Math.sin(angle),z]);
    }
    ribbon(a,path,.017,steel,6);
  });
  for(const [name,p] of [['liftInWheel',inSheave],['liftOutWheel',outSheave]] as const){
    k.part(name,()=>{
      for(const side of [-1,1])a.torus(p[0],crownY,z+side*.026,ringRadius,.017,copper);
      for(let i=0;i<3;i++){
        const angle=tau*i/3;
        a.rod([p[0],crownY,z],[p[0]+ringRadius*Math.cos(angle),crownY+ringRadius*Math.sin(angle),z],.016,brass,undefined,6);
      }
      a.cyl(p[0],crownY,z,.048,.048,.066,rail,12,Math.PI/2);
    });
  }
  k.part('liftDrum',()=>{
    a.cyl(takeoff[0],takeoff[1],z,drumRadius,drumRadius,.22,rail,20,Math.PI/2);
    for(const side of [-1,1])a.cyl(takeoff[0],takeoff[1],z+side*.113,.185,.185,.020,copper,20,Math.PI/2);
    for(let i=0;i<5;i++)a.torus(takeoff[0],takeoff[1],z+.018+i*.018,drumRadius,.009,steel);
    a.rod([takeoff[0],takeoff[1]+.037,z+.128],[takeoff[0],takeoff[1]+.148,z+.128],.012,trim,undefined,6);
  });
  k.part('liftCable',()=>a.rod(cableAnchor,[x,hangerY,z],.017,steel,undefined,7));
  k.part('liftTray',()=>{
    a.box(x,topY-.183,z+.022,.79,.062,.304,copper);
    a.box(x,topY-.204,z+.032,.69,.052,.254,rail);
    const outline:Point2[]=[[-.37,-.15],[.37,-.15],[.37,.124],[.306,.179],[.14,.179],[0,.224],[-.14,.179],[-.306,.179],[-.37,.124]];
    for(const [scale,depth,material] of [[1,.012,brass],[.93,.035,'clockLiftLining']] as const){
      solid(a,outline.map(([u,v])=>[x+u*scale,topY+v*scale]),z+depth,.019,material);
    }
    for(const side of [-1,1]){
      a.rod([x+side*.347,topY+.137,z],[x+side*.246,topY+.35,z],.020,copper,undefined,8);
      a.rod([x+side*.246,topY+.35,z],[x,topY+.496,z],.020,brass,undefined,8);
      a.box(x+side*.40,topY-.094,z-.066,.101,.077,.190,rail);
      a.cyl(x+side*.43,topY-.094,z-.16,.058,.058,.110,copper,10);
      a.cyl(x+side*.317,topY+.088,z+.061,.018,.018,.013,trim,8,Math.PI/2);
    }
    a.torus(x,topY+.515,z,.034,.012,trim);
    for(const offset of [-.105,.105]){
      const y=topY+offset*.11-.024;
      a.rod([x+offset,y,z+.053],[x+offset,y,z+.101],.013,brass,undefined,8);
      a.ball(x+offset,y+.003,z+.103,.016,.016,.012,trim,8);
    }
  });
  k.part('reward-key',()=>drawWardKey(a,upperKey,chapterKeyLength.tower,.11));
}

export function poseClockLift(p:Pose){
  const d=travel(p.phase);
  p.shift('liftTray',0,-d,0);p.shift('reward-key',0,-d,0);
  p.visible('reward-key',!p.keyTaken);
  p.scale('liftCable',cableAnchor,[1,1+d/(crownY-hangerY),1]);
  p.turn('liftInWheel',inSheave,axisZ,-d/ringRadius);
  p.turn('liftOutWheel',outSheave,axisZ,-d/ringRadius);
  p.turn('liftDrum',takeoff,axisZ,d/drumRadius);
}
