import {ExtrudeGeometry,Euler,Matrix4,Path,Quaternion,Shape,Vector3,type Mesh,type PerspectiveCamera} from 'three';
import {chapterKeyLength,drawWardKey} from '../art/objects/ward-key';
import {place} from '../art/era-craft';
import {doorKeyRole,type Builder} from './geometry';

export const doorKeyhole:[number,number,number]=[-3.390,-2.044,1.084];

function piercedPlate(radius:number,halfSlot:number,slotDepth:number){
  const foot=-slotDepth-.035;
  const outline=new Shape();
  outline.moveTo(0,.211);
  outline.quadraticCurveTo(.034,.196,.045,.177);
  outline.quadraticCurveTo(.073,.164,.064,.119);
  outline.bezierCurveTo(.081,.076,.037,.055,.044,.028);
  outline.quadraticCurveTo(.061,.006,.052,-.037);
  outline.lineTo(.044,foot+.036);
  outline.quadraticCurveTo(.022,foot+.021,0,foot);
  outline.quadraticCurveTo(-.022,foot+.021,-.044,foot+.036);
  outline.lineTo(-.052,-.037);
  outline.quadraticCurveTo(-.061,.006,-.044,.028);
  outline.bezierCurveTo(-.037,.055,-.081,.076,-.064,.119);
  outline.quadraticCurveTo(-.073,.164,-.045,.177);
  outline.quadraticCurveTo(-.034,.196,0,.211);
  outline.closePath();

  const aperture=new Path();
  const insetAngle=Math.asin(halfSlot/radius);
  aperture.moveTo(halfSlot,-slotDepth);
  aperture.lineTo(-halfSlot,-slotDepth);
  aperture.absarc(0,0,radius,1.5*Math.PI-insetAngle,-Math.PI/2+insetAngle,true);
  aperture.closePath();
  outline.holes.push(aperture);
  return new ExtrudeGeometry(outline,{depth:.024,bevelEnabled:true,bevelThickness:.0016,bevelSize:.0016,bevelSegments:1,curveSegments:7});
}

export function buildDoorLock(a:Builder,room:keyof typeof chapterKeyLength,keyRole=doorKeyRole){
  const length=chapterKeyLength[room];
  const [x,y,z]=doorKeyhole;
  const bore=.036*length+.0025,slotDepth=.157*length+.004;
  a.box(x-.034,y+(bore-slotDepth)/2,z,.014,bore+slotDepth+.009,2*bore+.006,'void');
  a.mesh(piercedPlate(bore,.020*length+.002,slotDepth),'brass',x-.026,y,z,0,Math.PI/2);
  const screws=[.177,-slotDepth-.010];
  for(const screw of screws){
    a.cyl(x,y+screw,z,.009,.011,.005,'gild',10,0,0,-Math.PI/2);
    a.box(x+.0028,y+screw,z,.0018,.0021,.013,'iron',.54);
  }
  a.cyl(x-.001,y+.104,z,.055,.051,.027,'brass',18,0,0,-Math.PI/2);
  a.torus(x+.012,y+.104,z,.047,.0045,'gild',0,Math.PI/2);
  a.rod([x+.007,y+.104,z],[x+.051,y+.104,z],.021,'brass',.028,12);
  const previous=a.kind;
  a.kind=keyRole;
  place(a,[x+.236*length,y,z],Math.PI,()=>drawWardKey(a,[0,0,0],length));
  a.kind=previous;
}

type KeyWorld={doorKeys:Mesh[];exit:{model:Matrix4;inverseModel:Matrix4}};
const barrel=new Matrix4(),mounted=new Matrix4(),pivot=new Vector3(),offset=new Vector3();
const smooth=(time:number,start:number,end:number)=>{
  const t=Math.max(0,Math.min(1,(time-start)/(end-start)));
  return t*t*(3-2*t);
};

export function poseDoorKey(world:KeyWorld,time:number,doorMatrix:Matrix4){
  if(!world.doorKeys.length)return;
  if(!(time>=0)){
    for(const key of world.doorKeys)key.visible=false;
    return;
  }
  const mounted=lockMount(world,time,doorMatrix);
  for(const key of world.doorKeys){
    key.visible=true;
    if(!key.matrix.equals(mounted)){key.matrix.copy(mounted);key.matrixWorldNeedsUpdate=true;}
  }
}
function lockMount(world:Pick<KeyWorld,'exit'>,time:number,doorMatrix:Matrix4){
  const raised=smooth(time,0,.22),inserted=smooth(time,.20,.47);
  const turned=smooth(time,.48,.82),settled=smooth(time,.82,.88);
  const angle=-.21*(1-raised)-1.54*turned+.048*settled;
  barrel.makeRotationX(angle);
  pivot.set(...doorKeyhole);
  offset.copy(pivot).applyMatrix4(barrel);offset.subVectors(pivot,offset);
  offset.x+=.225*(1-inserted)+.068*(1-raised);
  offset.y-=.14*(1-raised);
  offset.z+=.04*(1-raised);
  barrel.setPosition(offset);
  return mounted.multiplyMatrices(doorMatrix,world.exit.model).multiply(barrel).multiply(world.exit.inverseModel);
}

export function seatedDoorKey(model:Matrix4){
  return lockMount({exit:{model,inverseModel:model.clone().invert()}},1,new Matrix4()).clone();
}

export class CarriedKey{
  private source=new Matrix4();
  private hand=new Matrix4();
  private preinsert=new Matrix4();
  private inverseBind=new Matrix4();
  private parentInverse=new Matrix4();
  private frame=new Matrix4();
  private start=new Vector3();
  private end=new Vector3();
  private size=new Vector3();
  private endSize=new Vector3();
  private from=new Quaternion();
  private to=new Quaternion();
  private grip=new Quaternion();
  private tilt=new Euler(-.20,.11,0,'YXZ');
  private held=false;
  take(world:KeyWorld,reward:Mesh|undefined,doorMatrix:Matrix4){
    this.held=false;
    const key=world.doorKeys[0];
    if(!reward?.userData.keyFrame||!key?.userData.keyFrame||!key.parent)return;
    this.source.multiplyMatrices(reward.matrixWorld,reward.userData.keyFrame);
    this.inverseBind.copy(key.userData.keyFrame).invert();
    this.parentInverse.copy(key.parent.matrixWorld).invert();
    this.preinsert.multiplyMatrices(key.parent.matrixWorld,lockMount(world,0,doorMatrix)).multiply(key.userData.keyFrame);
    this.held=true;
  }
  pose(world:KeyWorld,camera:PerspectiveCamera,progress:number){
    if(!this.held)return;
    this.source.decompose(this.start,this.from,this.size);
    const lens=Math.tan(camera.fov*Math.PI/360),aspect=camera.aspect;
    this.tilt.z=1.23-.82*smooth(aspect,.70,1.44);
    this.grip.setFromEuler(this.tilt);
    const halfKeyWidth=this.size.x*(.50*Math.cos(this.tilt.z)+.16*Math.sin(this.tilt.z));
    const halfKeyHeight=this.size.x*(.50*Math.sin(this.tilt.z)+.16*Math.cos(this.tilt.z));
    const clearance=Math.max(.14,halfKeyWidth/(.84*aspect),halfKeyHeight/.72);
    const depth=Math.max(.25,clearance/lens+this.size.x*.07);
    const halfHeight=depth*lens,halfWidth=halfHeight*aspect;
    this.end.set(Math.min(.40*halfWidth,.94*halfWidth-halfKeyWidth),-Math.min(.43*halfHeight,.94*halfHeight-halfKeyHeight),-depth);
    this.hand.compose(this.end,this.grip,this.size).premultiply(camera.matrixWorld);
    this.hand.decompose(this.end,this.to,this.endSize);
    const lifted=smooth(progress,0,.27);
    this.start.lerp(this.end,lifted);this.from.slerp(this.to,lifted);
    this.preinsert.decompose(this.end,this.to,this.endSize);
    const offered=smooth(progress,.61,1);
    this.start.lerp(this.end,offered);this.from.slerp(this.to,offered);
    this.frame.compose(this.start,this.from,this.size).premultiply(this.parentInverse).multiply(this.inverseBind);
    for(const mesh of world.doorKeys){mesh.visible=true;mesh.matrix.copy(this.frame);mesh.matrixWorldNeedsUpdate=true;}
  }
}
