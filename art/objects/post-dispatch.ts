import {BufferGeometry,Float32BufferAttribute,Matrix4,Quaternion,RingGeometry,TorusGeometry,Vector3} from 'three';
import type {Builder} from '../../src/geometry';
import type {Control,Craft,DiagnosticRun,HouseObject,Pose,Words,XYZ} from '../../src/objects/types';
import {finish,place,solid,tau} from '../era-craft';
import {capsuleVisible,dispatchConnected,dispatchHint,dispatchTrace,distanceFraction,incomingMail,inletSightEnd,inletSightStart,mainPipes,openings,postalJoints,postChecks,relayCheck,postDelivery,postGaugeOffset,postReceiver,postSender,postWorkingLength,sampleCapsule,sampleDispatchDistance,senderDistance,type DispatchTrace,type MainPipe,type PipePath,type PostalJoint,type PostRead} from '../post-route';
import {chapterKeyLength,drawWardKey} from './ward-key';
import {keyContact} from './key-stand';

const copper='mainTube',brass='mainBrass',lip='mainLip',bore='mainBore',throat='mainThroat',rouge='mailEnamel',ivory='mailIvory',witness='mailGlass';
const iron='post-iron',worn='post-worn',steel='post-rail';
const mistLight='post-condensate',mistShade='post-condensate-shadow';
const up=new Vector3(0,1,0),axle=new Vector3(0,0,1),one=new Vector3(1,1,1),quarter=Math.PI/2;
function surfaces(a:Builder){
  for(const [id,color,metal,glow] of [
    [copper,'#a86243',.54,.045],[brass,'#e2af65',.75,.10],[lip,'#f0bd78',.70,.13],[bore,'#5a4244',.20,.015],[throat,'#312832',.12,.008],
    [rouge,'#a34037',.35,.12],[ivory,'#f3ddab',.25,.31],[witness,'#c5c4c7',.52,.18],
    ['post-rail-enamel','#42527b',.32,.17],['mail-case-enamel','#243047',.15,.060],['mail-case-welt','#655343',.36,.07],
    ['mail-opal','#ffc785',.16,.82],[mistLight,'#d4e0ed',.02,.68],[mistShade,'#a5b4c7',.02,.31]
  ] as const)finish(a,id,color,metal,.48,glow).userData.spec=metal;
}
function vector(p:XYZ){return new Vector3(...p);}
function torus(a:Builder,at:Vector3,direction:Vector3,r:number,tube:number,mat:string,segments=20){
  a.add(new TorusGeometry(r,tube,5,segments),mat,new Matrix4().compose(at,new Quaternion().setFromUnitVectors(axle,direction),one));
}
type CrossSection={center:Vector3;front:Vector3;side:Vector3};
function section(path:PipePath,u:number,front?:XYZ):CrossSection{
  const center=path.getPointAt(u),tangent=path.getTangentAt(u).normalize();
  const facing=front?vector(front):new Vector3(0,-.4,0).sub(center);
  facing.addScaledVector(tangent,-facing.dot(tangent)).normalize();
  return {center,front:facing,side:tangent.clone().cross(facing)};
}
function skin(a:Builder,rows:CrossSection[],radius:number,t0:number,t1:number,n:number,material:string,inside=false){
  const positions:number[]=[],normals:number[]=[],uv:number[]=[],indices:number[]=[];
  const radial=new Vector3();
  for(const [i,frame] of rows.entries())for(let j=0;j<=n;j++){
    const t=t0+(t1-t0)*j/n;
    radial.copy(frame.front).multiplyScalar(Math.cos(t)).addScaledVector(frame.side,Math.sin(t));
    positions.push(frame.center.x+radius*radial.x,frame.center.y+radius*radial.y,frame.center.z+radius*radial.z);
    const sign=inside?-1:1;normals.push(radial.x*sign,radial.y*sign,radial.z*sign);uv.push(j/n,i/(rows.length-1));
    if(i===rows.length-1||j===n)continue;const ia=i*(n+1)+j,ib=ia+n+1;
    if(inside)indices.push(ia,ib,ia+1,ia+1,ib,ib+1);else indices.push(ia,ia+1,ib,ia+1,ib+1,ib);
  }
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(positions,3));
  g.setAttribute('normal',new Float32BufferAttribute(normals,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(indices);
  a.add(g,material,new Matrix4());
}
function slotRail(a:Builder,rows:CrossSection[],theta:number,inner:number,outer:number){
  const positions:number[]=[],normals:number[]=[],indices:number[]=[];
  const around=new Vector3(),radial=new Vector3(),tip=new Vector3(),normal=new Vector3(),sides=6;
  for(const [i,row] of rows.entries()){
    radial.copy(row.front).multiplyScalar(Math.cos(theta)).addScaledVector(row.side,Math.sin(theta));
    around.copy(row.side).multiplyScalar(Math.cos(theta)).addScaledVector(row.front,-Math.sin(theta));
    for(let j=0;j<=sides;j++){
      const t=j*tau/sides,depth=.5*(outer+inner)+.009+(.5*(outer-inner)+.007)*Math.cos(t);
      tip.copy(row.center).addScaledVector(radial,depth).addScaledVector(around,.016*Math.sin(t));
      normal.copy(radial).multiplyScalar(Math.cos(t)).addScaledVector(around,Math.sin(t)).normalize();
      positions.push(tip.x,tip.y,tip.z);normals.push(normal.x,normal.y,normal.z);
      if(i+1<rows.length&&j<sides){const k=i*(sides+1)+j,m=k+sides+1;indices.push(k,k+1,m,k+1,m+1,m);}
    }
  }
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(positions,3));
  g.setAttribute('normal',new Float32BufferAttribute(normals,3));g.setIndex(indices);a.add(g,lip,new Matrix4());
}
function pipeEnd(a:Builder,row:CrossSection,tangent:Vector3,inner:number,outer:number,metal:string){
  a.add(new RingGeometry(inner,outer,22),metal,new Matrix4().compose(row.center,new Quaternion().setFromUnitVectors(axle,tangent),one));
}
function conduit(a:Builder,path:PipePath,spindle?:PostalJoint,start=.01,end=path.getLength()-.01,covered=false,bands?:1|2){
  const length=end-start;if(length<.004)return;
  const n=Math.max(2,Math.ceil(length/(spindle?.094:.145)));
  const sample=(u:number)=>section(path,(start+u*length)/path.getLength(),spindle?.normal);
  const rows=Array.from({length:n+1},(_,i)=>sample(i/n));
  const outer=spindle?.201:.189,inner=spindle?.177:.171,window=spindle?.66:.78;
  const material=spindle?brass:covered?worn:copper;
  if(covered)skin(a,rows,outer,-Math.PI,Math.PI,19,material);
  else{
    skin(a,rows,outer,window,tau-window,14,material);
    skin(a,rows,inner,window,tau-window,14,bore,true);
    for(const sign of [-1,1])slotRail(a,rows,sign*window,inner,outer);
  }
  const angleAt=(u:number)=>path.getTangentAt((start+u*length)/path.getLength()).normalize();
  for(const tip of [0,1]){
    const width=Math.min(.36,.130/length),a0=tip?1-width:0,b0=tip?1:width;
    const ring=[sample(a0),sample(b0)];
    if(!covered)skin(a,ring,outer+.003,-Math.PI,Math.PI,20,material);
    skin(a,ring,inner-.003,-Math.PI,Math.PI,22,throat,true);
    const frame=tip?rows[n]:rows[0],direction=angleAt(tip);
    pipeEnd(a,frame,direction.clone().multiplyScalar(tip?1:-1),inner,outer+.003,lip);
    const inset=tip?1-width*.33:width*.33;
    torus(a,sample(inset).center,angleAt(inset),outer+.004,spindle?.018:.020,spindle?lip:worn,19);
  }
  if(!spindle){
    const count=Math.floor(length/1.15);
    for(let i=1;i<=count;i++){
      const u=i/(count+1);
      if(!bands||i%3===0){torus(a,sample(u).center,angleAt(u),outer+.005,.015,covered?steel:brass,18);continue;}
      const mark=[0,.10,-.10,.20,-.20].map(offset=>u+offset/length).find(t=>{
        if(t<=.04||t>=.96)return false;
        const center=sample(t).center,axis=angleAt(t);
        return (['x','y','z'] as const).every(k=>!a.grid.onCut(center[k],.22*Math.sqrt(Math.max(0,1-axis[k]*axis[k]))+.061*Math.abs(axis[k])));
      });
      if(mark===undefined)continue;
      const axis=angleAt(mark),at=sample(mark).center;
      if(bands===1)torus(a,at,axis,outer+.007,.025,ivory,20);
      else{
        torus(a,at,axis,outer+.006,.030,'post-rail-enamel',20);
        for(const sign of [-1,1])torus(a,at.clone().addScaledVector(axis,.045*sign),axis,outer+.007,.012,witness,19);
      }
    }
  }
}
function mainConduit(a:Builder,p:MainPipe){
  const path=p.curve,length=path.getLength();
  if(p.id==='inlet'){
    conduit(a,path,undefined,incomingMail[0]-4.72,inletSightStart,true);
    conduit(a,path,undefined,inletSightEnd,length-.009);
    return;
  }
  if(p.id==='exchange'&&p.b){
    const top=postalJoints[p.b[0]].ports[p.b[1]][1],upper=length-top+postReceiver[1]+.364;
    const bottom=upper-.637;
    conduit(a,path,undefined,.009,bottom);
    conduit(a,path,undefined,upper,relayCheck.distance-.235);
    conduit(a,path,undefined,relayCheck.distance+.231,length-.009);
    return;
  }
  const check=postChecks.find(c=>c.pipeId===p.id);
  if(check){
    conduit(a,path,undefined,.009,check.distance-.235);
    conduit(a,path,undefined,check.distance+.231,length-.009);
    return;
  }
  const finish=p.id==='delivery'?length-.365:length-.009;
  conduit(a,path,undefined,.009,finish,false,p.bands);
}
const reliefValves=postChecks.map(check=>{
  const port=check.exhaust.getPointAt(1),normal=check.exhaust.getTangentAt(1).normalize();
  return {check,port,normal,pivot:port.clone().addScaledVector(up,.119).addScaledVector(normal,.016).toArray(),axle:normal.clone().cross(up).normalize().toArray()};
});
function reliefValve(kit:Craft,valve:typeof reliefValves[number]){
  const {check,port:reliefPort,normal:reliefNormal,pivot:reliefPivot,axle:reliefAxle}=valve;
  const a=kit.a,position=vector(check.center),front=vector(check.normal);
  const outward=position.clone().addScaledVector(front,.237),side=new Vector3().crossVectors(up,front).normalize();
  const mark=(x:number,y:number,depth=0)=>outward.clone().addScaledVector(side,x).addScaledVector(up,y).addScaledVector(front,depth).toArray() as XYZ;
  kit.part('hangers',()=>{
    const [x,y,z]=check.center,path=check.exhaust;
    a.lathe(x,y-.245,z,[[.197,0],[.209,.018],[.208,.055],[.231,.081],[.244,.15],[.244,.378],[.226,.424],[.209,.446],[.205,.488]],worn,22);
    let start=0;
    while(start<.87&&path.getPointAt(start).distanceToSquared(position)<.246*.246)start+=.025;
    const outletFace=side.toArray();
    const rows=Array.from({length:12},(_,i)=>section(path,start+(1-start)*i/11,outletFace));
    skin(a,rows,.103,0,tau,15,brass);skin(a,rows,.077,0,tau,15,throat,true);
    pipeEnd(a,rows[11],reliefNormal,.077,.107,lip);
    torus(a,reliefPort,reliefNormal,.107,.013,lip,18);
    const collar=path.getPointAt(.83);torus(a,collar,path.getTangentAt(.83),.105,.012,worn,15);
    for(const y of [-.218,.218])torus(a,position.clone().addScaledVector(up,y),up,.205,.022,worn,18);
    a.rod(mark(0,0,-.09),mark(0,0,-.001),.215,iron,.195,16);
    torus(a,outward,front,.175,.017,brass,17);
    for(const y of [.047,-.044]){
      a.rod(mark(-.095,y+.039,.010),mark(0,y-.027,.014),.013,ivory,.017,6);
      a.rod(mark(0,y-.027,.014),mark(.095,y+.039,.010),.017,ivory,.013,6);
    }
  });
  kit.part(check.cover,()=>{
    const plug=reliefPort.clone().addScaledVector(reliefNormal,.017);
    a.rod(plug.toArray(),plug.clone().addScaledVector(reliefNormal,.016).toArray(),.096,rouge,.090,16);
    a.rod(reliefPivot,plug.toArray(),.014,brass,.016,8);
    const pivot=vector(reliefPivot),axis=vector(reliefAxle);
    a.rod(pivot.clone().addScaledVector(axis,-.050).toArray(),pivot.addScaledVector(axis,.050).toArray(),.021,lip,undefined,9);
  });
}
function mounted(a:Builder,j:PostalJoint,build:()=>void){
  const first=a.parts.length;build();
  const transform=new Matrix4().makeBasis(vector(j.horizontal),up,vector(j.normal)).setPosition(...j.center);
  for(let k=first;k<a.parts.length;k++)a.parts[k].m.premultiply(transform);
}
function rearDepth(j:PostalJoint){return 4.68-Math.max(Math.abs(j.center[0]),Math.abs(j.center[2]));}
function hanger(kit:Craft,j:PostalJoint){
  const a=kit.a,depth=rearDepth(j);
  kit.part('hangers',()=>mounted(a,j,()=>{
    a.box(0,-.035,-depth,.46,.47,.095,iron);a.box(0,-.025,-depth+.055,.35,.35,.065,worn);
    for(const x of [-.165,.165])for(const y of [-.19,.13]){
      const seat=a.grid.onCut(j.center[1]+y,.041)?y-Math.sign(y)*.080:y;
      a.cyl(x,seat,-depth+.064,.033,.033,.04,lip,6,Math.PI/2);
    }
    a.rod([0,.02,-depth+.05],[0,.02,-.345],.078,steel,undefined,10);
    a.rod([0,-.21,-depth+.05],[0,-.017,-.341],.047,worn,undefined,8);
    a.cyl(0,0,-.322,.20,.23,.11,iron,16,Math.PI/2);
    a.cyl(0,0,-.277,.155,.180,.056,brass,18,Math.PI/2);
    a.torus(0,0,-.273,.261,.020,worn);
    const axis=j.horizontal[0]?0:2;
    const blocked=(t:number,spoke:boolean)=>{
      const radius=spoke?.20:.225,extent=spoke?.064:.036,c=Math.cos(t),s=Math.sin(t);
      return a.grid.onCut(j.center[axis]+j.horizontal[axis]*radius*c,extent*Math.abs(c)+.017)||
        a.grid.onCut(j.center[1]+radius*s,extent*Math.abs(s)+.017);
    };
    let phase=0,fewest=Infinity;
    for(let n=0;n<16;n++){
      const angle=n*Math.PI/32;
      let overlap=0;
      for(let i=0;i<8;i++)overlap+=Number(blocked(angle+i*Math.PI/4,false));
      for(let i=0;i<4;i++)overlap+=Number(blocked(angle+i*quarter,true));
      if(overlap<fewest){phase=angle;fewest=overlap;}
      if(!overlap)break;
    }
    const fitted=(t:number,spoke:boolean)=>[0,.060,-.060,.12,-.12,.19,-.19]
      .map(offset=>t+offset).find(angle=>!blocked(angle,spoke));
    for(let i=0;i<8;i++){
      const t=fitted(phase+i*Math.PI/4,false),r=.225;
      if(t===undefined)continue;
      a.box(r*Math.cos(t),r*Math.sin(t),-.250,.070,.029,.027,i%2===0?brass:worn,0,0,t);
    }
    for(let i=0;i<4;i++){
      const t=fitted(phase+i*quarter,true);
      if(t===undefined)continue;
      a.rod([.14*Math.cos(t),.14*Math.sin(t),-.283],[.26*Math.cos(t),.26*Math.sin(t),-.273],.018,brass,undefined,6);
    }
  }));
}
function handle(j:PostalJoint){
  const [inlet,outlet]=openings(j,j.start);
  const radial=j.straight?j.vectors[(inlet+1)&3].clone():j.vectors[inlet].clone().add(j.vectors[outlet]).normalize();
  return vector(j.center).addScaledVector(radial,j.straight?.42:.53).addScaledVector(vector(j.normal),.185);
}
function fitting(kit:Craft,j:PostalJoint){
  const a=kit.a;
  hanger(kit,j);
  kit.part(j.id,()=>{
    conduit(a,j.paths[j.start],j);
    if(j.paired){
      conduit(a,j.paths[(j.start+2)&3],j);
      const first=j.paths[j.start].getPointAt(.5),second=j.paths[(j.start+2)&3].getPointAt(.5),normal=vector(j.normal);
      first.addScaledVector(normal,-.199);second.addScaledVector(normal,-.199);
      a.rod(first.toArray(),second.toArray(),.047,worn,.047,8);
      for(const point of [first,second])torus(a,point,normal,.068,.014,brass,12);
    }
    const knob=handle(j),normal=vector(j.normal),tip=knob.clone().addScaledVector(normal,-.102);
    const drive=vector(j.center).addScaledVector(normal,-.237),elbow=knob.clone().addScaledVector(normal,-.422);
    a.rod(drive.clone().addScaledVector(normal,-.05).toArray(),drive.toArray(),.082,worn,undefined,11);
    a.rod(drive.toArray(),elbow.toArray(),.030,brass,.026,9);
    a.rod(elbow.toArray(),tip.toArray(),.031,brass,.038,9);
    a.rod(tip.toArray(),knob.toArray(),.050,lip,undefined,12);
    a.ball(knob.x,knob.y,knob.z,.101,.101,.101,rouge,11);
    for(const h of [-.046,.042])torus(a,knob.clone().addScaledVector(normal,h),normal,.088,.007,lip,14);
    torus(a,knob.clone().addScaledVector(normal,-.045),normal,.076,.009,lip,12);
  });
  const axis=j.horizontal[0]?0:2;
  const markX=[-.48,-.595,-.365].find(x=>!a.grid.onCut(j.center[axis]+j.horizontal[axis]*x,.065))??-.48;
  const markY=[0,-.12,.12,-.18,.18].find(y=>
    [-.606,-.272,-.56,-.361].every(offset=>!a.grid.onCut(j.center[1]+y+offset,.062)))??0;
  kit.part('hangers',()=>mounted(a,j,()=>{
    a.rod([-.10,-.15,-.31],[markX,markY-.49,-.24],.027,steel,undefined,7);
    a.box(markX,markY-.44,-.218,.148,.329,.070,iron);
    for(const y of [-.606,-.272])a.cyl(markX,markY+y,-.17,.056,.056,.041,brass,9);
    for(const x of [markX-.052,markX+.052])a.rod([x,markY-.602,-.155],[x,markY-.277,-.155],.009,lip,undefined,5);
    a.rod([markX-.039,markY-.58,-.148],[markX-.039,markY-.298,-.148],.006,witness,undefined,5);
  }));
  kit.part(j.id+'flag',()=>mounted(a,j,()=>{
    a.ball(markX,markY-.551,-.162,.046,.047,.032,ivory,9);
    a.cyl(markX,markY-.570,-.162,.043,.043,.027,rouge,9);
  }));
}
const receiverYaw=.47*Math.PI;
const receiverRight:XYZ=[Math.cos(receiverYaw),0,-Math.sin(receiverYaw)];
const receiverFront:XYZ=[Math.sin(receiverYaw),0,Math.cos(receiverYaw)];
function receiverPoint(x:number,y:number,z:number):XYZ{
  return [postDelivery[0]+receiverRight[0]*x+receiverFront[0]*z,postDelivery[1]+y,postDelivery[2]+receiverRight[2]*x+receiverFront[2]*z];
}
const hammerPivot=receiverPoint(.32,-.214,.135),gongFoot=receiverPoint(.672,-.27,.112),signalPivot=receiverPoint(.361,.074,-.041);
const keyInCapsule:XYZ=[0,.004,.036],keyRoll=-1.41,presentationRoll=1.19,drawerTravel=.341;
const offered=vector(keyInCapsule).applyAxisAngle(axle,presentationRoll);
const deliveredKey=receiverPoint(offered.x,offered.y,offered.z+drawerTravel);
const receivingShot={eye:receiverPoint(.24,.211,1.235),look:receiverPoint(.091,-.024,.236),fov:53};
const lampLens:XYZ=[-.208,.160,.478];
const lampTarget:XYZ=[0,0,keyInCapsule[2]+drawerTravel];
const caseLight={point:receiverPoint(...lampLens),color:[1,.79,.56] as XYZ,power:0};
const carrierBasis=new Matrix4().makeRotationZ(Math.PI).multiply(new Matrix4().makeRotationY(receiverYaw));
const carrierHome=carrierBasis.clone().setPosition(...postSender),inverseCarrierHome=carrierHome.clone().invert();
const shellHinge:XYZ=[0,.185,.004];
const drawerSleeves=Array.from({length:6},(_,index)=>'receiptSleeve'+index);

function carrierPart(kit:Craft,name:string,draw:(a:Builder)=>void){
  kit.part(name,()=>{
    const a=kit.a,first=a.parts.length;draw(a);
    for(let i=first;i<a.parts.length;i++)a.parts[i].m.premultiply(carrierHome);
  });
}

function capsuleShell(a:Builder,front:boolean){
  const arc=Math.PI-.022,start=front?-Math.PI/2+.011:Math.PI/2+.011;
  const sweep=(profile:number[][],material:string)=>{
    const points=profile.map(([radius,y])=>new a.T.Vector2(radius,y));
    a.add(new a.T.LatheGeometry(points,14,start,arc),material,new Matrix4());
  };
  const outside=[[.027,-.181],[.084,-.174],[.109,-.159],[.117,-.146],[.117,-.123],[.110,-.103],[.110,.103],[.117,.123],[.117,.146],[.107,.160],[.081,.174],[.027,.180]];
  const inside=[[0,.177],[0,.171],[.076,.164],[.100,.148],[.103,.125],[.097,.102],[.097,-.102],[.104,-.124],[.102,-.145],[.078,-.163],[0,-.169],[0,-.176]];
  sweep(outside,rouge);sweep([outside[outside.length-1],...inside,outside[0]],throat);
  sweep([[.110,-.082],[.112,-.078],[.112,.078],[.110,.082]],ivory);
  for(const sign of [-1,1]){
    const band=sign===1?[[.116,.12],[.12,.122],[.12,.139],[.117,.142]]:[[.117,-.142],[.12,-.139],[.12,-.122],[.116,-.12]];
    sweep(band,brass);
    sweep([[.111,.077*sign-.003],[.114,.077*sign-.002],[.114,.077*sign+.002],[.111,.077*sign+.003]],worn);
  }
  for(const side of [-1,1]){
    const profile=[...outside,...inside].map(([radius,y]):[number,number]=>[side*radius,y]);
    solid(a,profile,front?.0014:-.0037,.0023,brass);
  }
  if(front){
    const frontAt=(x:number,y:number):XYZ=>[x,y,Math.sqrt(.113*.113-x*x)+.0017];
    const corners=[frontAt(-.039,.021),frontAt(.039,.021),frontAt(.039,-.024),frontAt(-.039,-.024)];
    for(let i=0;i<4;i++)a.rod(corners[i],corners[(i+1)%4],.0035,worn,undefined,6);
    a.rod(corners[0],frontAt(0,-.004),.0039,worn,undefined,6);
    a.rod(frontAt(0,-.004),corners[1],.0039,worn,undefined,6);
    for(const x of [-.023,.023]){
      a.rod([x,.171,.023],[x,shellHinge[1],shellHinge[2]],.0062,brass,undefined,8);
      a.rod([x-.009,shellHinge[1],shellHinge[2]],[x+.009,shellHinge[1],shellHinge[2]],.008,brass,undefined,10);
    }
  }else{
    a.rod([-.035,shellHinge[1],shellHinge[2]],[.035,shellHinge[1],shellHinge[2]],.0048,steel,undefined,10);
    a.rod([0,.172,-.026],shellHinge,.008,worn,.007,8);
    a.rod([-.012,shellHinge[1],shellHinge[2]],[.012,shellHinge[1],shellHinge[2]],.008,worn,undefined,10);
  }
}

function keyedCarrier(kit:Craft){
  carrierPart(kit,'mailCartridge',a=>capsuleShell(a,false));
  carrierPart(kit,'mailCartridgeLid',a=>capsuleShell(a,true));
  carrierPart(kit,'receiptRunner',a=>{
    a.rod([0,0,-.101],[0,0,-.070],.043,worn,.038,14);
    a.rod([0,0,-.075],[0,0,-.016],.036,brass,undefined,16);
    torus(a,new Vector3(0,0,-.018),axle,.035,.0023,worn,16);
  });
  for(const [index,name] of drawerSleeves.entries()){
    carrierPart(kit,name,a=>{
      const r=.0315-.0037*index,tip=-.014+.0018*index;
      a.rod([0,0,tip-.072],[0,0,tip],r,index%2===0?steel:brass,undefined,14);
      torus(a,new Vector3(0,0,tip-.0021),axle,r,.0016,worn,16);
      if(index===drawerSleeves.length-1)a.rod([0,0,tip-.003],[0,0,.002],r,worn,.024,12);
    });
  }
  carrierPart(kit,'keyRack',a=>{
    const rim:[number,number][]=[[-.042,-.145],[.042,-.145],[.064,-.131],[.078,-.099],[.078,.097],[.064,.124],[.043,.145],[-.043,.145],[-.064,.124],[-.078,.097],[-.078,-.099],[-.064,-.131]];
    solid(a,rim,-.007,.014,worn);
    solid(a,rim.map(([x,y])=>[x*.979,y*.984]),.007,.0052,brass);
    solid(a,rim.map(([x,y])=>[x*.943,y*.965]),.0122,.006,'mail-case-enamel');
    for(const sign of [-1,1]){
      const y=sign*.116;
      for(const side of [-1,1]){
        a.rod([side*.061,y-sign*.019,.0188],[side*.049,y+.001*sign,.0188],.0017,'mail-case-welt',undefined,5);
        a.rod([side*.049,y+.001*sign,.0188],[side*.038,y+sign*.009,.0188],.0017,'mail-case-welt',undefined,5);
      }
    }
    for(const [x,y] of [[-.026,.085],[.018,-.049]]){
      a.rod([x,y,.018],[x,y,.036],.0058,worn,undefined,8);
      const at:XYZ=[x,y,.036],lipEnd:XYZ=[x+.002,y+.003,.041];
      a.rod(at,lipEnd,.005,brass,.004,8);
    }
  });
  carrierPart(kit,'keyImpression',a=>keyContact(a,keyInCapsule,chapterKeyLength.post,keyRoll,.019,'#161b2b'));
  carrierPart(kit,'reward-key',a=>drawWardKey(a,keyInCapsule,chapterKeyLength.post,keyRoll));
}

function inspectionLamp({a,part}:Craft){
  const lens=vector(lampLens),direction=vector(lampTarget).sub(lens).normalize();
  const point=(distance:number)=>lens.clone().addScaledVector(direction,distance).toArray();
  part('hangers',()=>place(a,postDelivery,receiverYaw,()=>{
    a.rod([-.151,-.251,.087],[-.224,-.248,.128],.019,worn,undefined,9);
    a.rod([-.224,-.248,.128],[-.244,.129,.286],.015,brass,undefined,9);
    a.rod([-.244,.129,.286],point(-.073),.014,brass,.011,9);
    a.rod(point(-.081),point(-.042),.024,worn,.030,14);
    a.rod(point(-.042),point(-.007),.030,worn,.045,16);
    torus(a,lens.clone().addScaledVector(direction,-.005),direction,.041,.0048,brass,18);
    a.rod(point(-.007),point(-.004),.038,throat,undefined,16);
  }));
  part('inspectionLens',()=>place(a,postDelivery,receiverYaw,()=>{
    a.rod(point(-.002),point(.002),.035,'mail-opal',.033,16);
  }));
}

function receiptBell({a,part}:Craft){
  const fixture=(body:string,draw:()=>void)=>part(body,()=>place(a,postDelivery,receiverYaw,draw));
  fixture('hangers',()=>{
    a.box(.397,-.31,.016,.746,.060,.292,iron);
    a.box(.381,-.282,.033,.741,.022,.262,worn);
    a.rod([.143,-.479,.014],[.741,-.338,.014],.033,worn,.023,8);
    a.lathe(.672,-.279,.112,[[.134,0],[.141,.010],[.125,.033],[.063,.052],[.040,.092],[.035,.161]],brass,16);
    a.rod([.33,-.280,-.12],[.361,.074,-.076],.032,worn,undefined,8);
    a.rod([.258,.074,-.041],[.465,.074,-.041],.026,brass,undefined,10);
    a.rod([.32,-.214,.010],[.32,-.214,.166],.042,steel,undefined,10);
  });
  fixture('receiptGong',()=>{
    a.lathe(.672,-.172,.112,[[.166,0],[.177,.009],[.177,.025],[.156,.041],[.144,.077],[.113,.120],[.074,.146],[.037,.161],[.018,.163]],lip,24);
    a.torus(.672,-.151,.112,.169,.007,brass,Math.PI/2);
    a.cyl(.672,.003,.112,.024,.027,.034,worn,8);
  });
  fixture('receiptHammer',()=>{
    a.rod([.147,-.202,-.022],[.162,-.199,.124],.014,steel,undefined,8);
    a.rod([.162,-.199,.124],[.32,-.214,.135],.015,steel,.021,8);
    a.rod([.32,-.214,.135],[.453,-.094,.135],.017,brass,.013,8);
    a.ball(.453,-.094,.135,.039,.033,.034,worn,10);
  });
  fixture('receiptSignal',()=>{
    a.box(.361,.074,.100,.23,.023,.270,brass);
    a.box(.361,.059,.100,.196,.010,.234,rouge);
    const y=.052,A:XYZ=[.285,y,.162],B:XYZ=[.361,y,.091],C:XYZ=[.437,y,.162],D:XYZ=[.285,y,.049],E:XYZ=[.437,y,.049];
    for(const [a0,a1] of [[A,B],[B,C],[A,D],[D,E],[E,C],[C,A]])a.rod(a0,a1,.0055,ivory,undefined,6);
  });
}
const gaugeCenter:XYZ=[postGaugeOffset,-1.82,-3.848];
function workingParts(kit:Craft){
  const {a,part}=kit;
  part('gaugeNeedle',()=>{
    const [x,y,z]=gaugeCenter;
    solid(a,[[x-.025,y-.113],[x+.025,y-.113],[x+.018,y+.329],[x,y+.547],[x-.018,y+.329]],z,.013,'post-drain');
    a.cyl(x,y,z+.017,.044,.047,.025,brass,12,Math.PI/2);
  });
  keyedCarrier(kit);
  part('inletGate',()=>{
    const [x,y,z]=postSender;
    a.cyl(x,y-.265,z,.158,.158,.020,brass,20);
    a.rod([x+.195,y-.265,z-.103],[x+.195,y-.265,z+.103],.018,steel,undefined,8);
    a.rod([x+.137,y-.265,z],[x+.195,y-.265,z],.015,worn,undefined,7);
  });
  part('deliveryPiston',()=>{
    const [x,y,z]=postDelivery;
    a.cyl(x,y-.10,z,.132,.132,.043,brass,16);
    a.torus(x,y-.079,z,.112,.009,rouge,Math.PI/2);
    a.cyl(x,y-.167,z,.048,.052,.098,worn,9);
  });
  receiptBell(kit);
  inspectionLamp(kit);
}
const controls:Control[]=postalJoints.map(j=>({id:j.id,label:j.name,point:handle(j).toArray(),pivot:j.center,
  axis:j.normal,step:quarter,min:0,max:3,start:j.start,goal:j.goal,wrap:true,tapStep:1,voice:'metal'}));
const incompletePressure:Words=['Давление падает. Соедините магистраль с западным приёмником.','Pressure is falling. Connect the line to the west receiver.'];
const sealedPressure:Words=['Давление в норме.','The line is pressurised.'];
function pressureReport(read:PostRead):Words{return dispatchConnected(read)?sealedPressure:incompletePressure;}

const airChargeTime=.60,ventDuration=1.9;
const pulseParts=['airCrest','airWake'] as const;
const exhaustParts=['ventWisp0','ventWisp1','ventWisp2','ventWisp3','ventWisp4'] as const;

export function pressureTest(read:PostRead):DiagnosticRun{
  const trace=dispatchTrace(read);
  const length=trace.distance-senderDistance;
  const travelTime=Math.max(.68,Math.min(7.5,length/3.5));
  const arrival=airChargeTime+travelTime;
  const position=new Vector3(),direction=new Vector3();
  const vent=trace.complete?0:ventDuration;
  return {
    duration:arrival+vent,
    message:trace.complete?sealedPressure:['Испытание давлением. Проследите за воздухом до места утечки.','Pressure test. Follow the air to the leak.'],
    sample(elapsed){
      const t=Math.max(0,Math.min(1,(elapsed-airChargeTime)/travelTime));
      const distance=t===1?trace.distance:senderDistance+length*t;
      sampleDispatchDistance(trace,distance,position,direction);
      if(vent&&elapsed>=arrival)return {point:position.toArray(),stage:'stop',detail:elapsed-arrival};
      return {point:position.toArray(),stage:'travel',detail:distance};
    }
  };
}

function buildPressureTest({a,part}:Craft){
  const [x,y,z]=postSender;
  const cast=a.cast;
  a.cast=0;
  for(const [index,name] of pulseParts.entries()){
    part(name,()=>{
      const radius=index?.089:.119;
      for(let i=0;i<3;i++){
        const angle=i*tau/3+index*.63;
        const material=i===1?mistShade:mistLight;
        a.mesh(new TorusGeometry(radius,i===1?.013:.018,5,9,1.24-i*.13),material,x,y,z,Math.PI/2,0,angle);
        const dx=Math.cos(angle)*radius,dz=Math.sin(angle)*radius;
        a.rod([x+dx*.81,y-.142,z+dz*.86],[x+dx,y-.002,z+dz],.003,material,.014,5);
      }
    });
  }
  part('ventJet',()=>{
    for(let i=0;i<3;i++){
      const side=(i-1)*.032,stagger=.029*i;
      const root:XYZ=[x+side*.52,y+.004,z+.019*i];
      const neck:XYZ=[x+side,y+.085+stagger,z+.027+.017*i];
      const ridge:XYZ=[x+side*1.8+.007*i,y+.18+stagger,z+.063+.025*i];
      const tip:XYZ=[x+side*2.5-.011*i,y+.29+stagger,z+.104+.042*i];
      a.rod(root,neck,.016,mistLight,.023,7);
      a.rod(neck,ridge,.023,i===2?mistShade:mistLight,.018,7);
      a.rod(ridge,tip,.018,mistShade,.002,6);
    }
  });
  for(const [index,name] of exhaustParts.entries()){
    part(name,()=>{
      const curl=index%2===0?1:-1;
      const a0:XYZ=[x-.046*curl,y-.034,z-.014],a1:XYZ=[x-.016*curl,y+.001,z+.009];
      const a2:XYZ=[x+.024*curl,y+.013,z+.027],a3:XYZ=[x+.059*curl,y+.047,z+.033];
      a.rod(a0,a1,.005,mistShade,.024,6);
      a.rod(a1,a2,.024,mistLight,.021,6);
      a.rod(a2,a3,.021,mistLight,.004,6);
      a.ball(x-.039*curl,y+.039,z-.030,.017,.025,.014,mistShade,6);
    });
  }
  a.cast=cast;
}
const invertedOrigin=new Matrix4().makeTranslation(-postSender[0],-postSender[1],-postSender[2]);
const trackingPosition=new Vector3(),trackingTangent=new Vector3();
const bodyFrames=postalJoints.map(j=>({j,pivot:vector(j.center),axis:vector(j.normal),flag:j.id+'flag'}));
const limit01=(value:number)=>Math.max(0,Math.min(1,value));
const easeStroke=(phase:number,start:number,end:number)=>{const t=limit01((phase-start)/(end-start));return t*t*(3-2*t);};
const hingeOffset=new Matrix4().makeTranslation(...shellHinge),unhinge=new Matrix4().makeTranslation(-shellHinge[0],-shellHinge[1],-shellHinge[2]);
class Instruments{
  readonly matrix=new Matrix4();
  readonly carrierFrame=new Matrix4();
  readonly drawerMatrix=new Matrix4();
  readonly q=new Quaternion();
  readonly point=new Vector3();
  readonly dir=new Vector3();
  readonly side=new Vector3();
  readonly front=new Vector3();
  readonly scale=new Vector3();
  readonly nozzle=new Vector3();
  readonly values=Int8Array.from(postalJoints.map(j=>j.start));
  readonly recoil=new Float64Array(postalJoints.length).fill(-100);
  readonly direction=new Int8Array(postalJoints.length);
  readonly flags=new Float32Array(postalJoints.length);
  readonly flagVelocity=new Float32Array(postalJoints.length);
  readonly pulls=new Float32Array(postalJoints.length);
  readonly reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  readonly read:PostRead;
  route:DispatchTrace;
  time=-1;
  visible:boolean|null=null;
  rackVisible:boolean|null=null;
  keyVisible:boolean|null=null;
  airMode=-1;
  lastSeat=-1;
  event:'none'|'fill'|'vent'='none';
  eventStart=-1;
  eventAt=0;
  gauge=0;
  gaugeVelocity=0;
  readonly relief=new Float64Array(reliefValves.length);
  constructor(p:Pose){
    this.read=id=>{const n=p.shown(id),detent=Math.round(n);return Math.abs(n-detent)<.066?detent&3:4;};
    this.route=dispatchTrace(p.value);
  }
}
const instruments=new WeakMap<Pose,Instruments>();

export function pressureChange(before:DispatchTrace,after:DispatchTrace){
  if(after.complete!==before.complete)return after.complete?1:-1;
  const gained=after.pipes&~before.pipes,lost=before.pipes&~after.pipes;
  if(!gained)return lost?-1:0;
  return lost?Math.sign(after.distance-before.distance):1;
}
function actuate(p:Pose,rig:Instruments,dt:number,reset:boolean){
  for(let i=0;i<bodyFrames.length;i++){
    const {j,axis,pivot}=bodyFrames[i],value=p.value(j.id),old=rig.values[i];
    const shown=p.shown(j.id);
    if(reset){rig.values[i]=value;rig.recoil[i]=-100;rig.pulls[i]=0;}
    else if(old!==value){
      rig.values[i]=value;rig.recoil[i]=p.time;rig.direction[i]=((value-old+6)&3)-2;
      const oldRoute=rig.route,nextRoute=dispatchTrace(p.value);
      rig.route=nextRoute;rig.lastSeat=i;rig.event='none';rig.eventStart=-1;
      if(!nextRoute.complete){
        const change=pressureChange(oldRoute,nextRoute);
        if(change>0&&(nextRoute.joints&(1<<i))){
          const outgoing=nextRoute.segments.find(piece=>(piece.pressureMask&(1<<i))!==0);
          if(outgoing){rig.event='fill';rig.eventAt=outgoing.end-outgoing.length;}
        }else if(nextRoute.stop===j.id&&change<0){
          rig.event='vent';
        }
      }
    }
    const held=p.held===j.id,age=p.time-rig.recoil[i];
    const pull=rig.pulls[i]+((held?1:0)-rig.pulls[i])*(1-Math.exp(-dt*22));
    rig.pulls[i]=pull<.001?0:pull;
    if(age>.57&&rig.pulls[i]===0)continue;
    const seatTime=Math.max(0,age-.066);
    const kick=Math.sin(seatTime*34)*Math.exp(-seatTime*12)*.116*rig.direction[i]*(rig.reduced?.34:1);
    const lift=rig.pulls[i]*.066+Math.exp(-18*age)*.056;
    rig.matrix.makeRotationAxis(axis,(shown-j.start)*quarter+kick);
    rig.dir.copy(pivot).applyMatrix4(rig.matrix);
    rig.point.copy(pivot).sub(rig.dir).addScaledVector(axis,lift);
    p.matrix(j.id,rig.matrix.setPosition(rig.point));
  }
  if(reset){rig.route=dispatchTrace(p.value);rig.event='none';rig.eventStart=-1;rig.lastSeat=-1;}
}
function airPresentation(p:Pose,r:Instruments,trace:DispatchTrace,carriage:boolean,travel:number){
  const test=p.diagnostic;
  let mode=0,distance=0,ventAge=0,ventLength=ventDuration,small=false,flags=trace.joints;
  if(test){
    r.event='none';
    if(test.stage==='travel'){mode=1;distance=test.detail??senderDistance;}
    else{mode=2;ventAge=test.detail??0;}
  }else if(carriage&&p.phase<.923){
    mode=1;distance=Math.max(senderDistance,travel-.31);small=true;
  }else if(r.event!=='none'&&r.lastSeat>=0){
    const joint=postalJoints[r.lastSeat],shown=p.shown(joint.id);
    if(r.eventStart<0&&Math.abs(shown-Math.round(shown))<.066&&(Math.round(shown)&3)===p.value(joint.id))r.eventStart=p.time;
    if(r.eventStart>=0){
      const age=p.time-r.eventStart;
      if(r.event==='fill'&&age<.46){
        mode=1;distance=Math.min(trace.distance,r.eventAt+(.13+age*4));small=true;
      }else if(r.event==='vent'&&age<.50){
        mode=2;ventAge=age;ventLength=.50;small=true;
      }else r.event='none';
    }
  }
  if(mode!==r.airMode){
    for(const name of pulseParts)p.visible(name,mode===1);
    p.visible('ventJet',mode===2);
    for(const [i,name] of exhaustParts.entries())p.visible(name,mode===2&&(!r.reduced||i<3));
    r.airMode=mode;
  }
  if(mode===1){
    for(let i=0;i<pulseParts.length;i++){
      const mask=sampleDispatchDistance(trace,Math.max(0,distance-i*.24),r.point,r.dir);
      if(test&&!i)flags=mask;
      r.q.setFromUnitVectors(up,r.dir);
      const swell=(small?.81:1)*(i?.84:1)*(.94+.06*Math.sin(8*p.time+i));
      r.scale.set(swell,small?.73:1,swell);
      p.matrix(pulseParts[i],r.matrix.compose(r.point,r.q,r.scale).multiply(invertedOrigin));
    }
  }else if(mode===2){
    sampleDispatchDistance(trace,trace.distance,r.nozzle,r.dir);
    const joint=trace.stop?bodyFrames.find(frame=>frame.j.id===trace.stop):undefined;
    if(joint)r.front.copy(joint.axis);else r.front.set(1,0,0);
    if(Math.abs(r.front.dot(r.dir))>.93)r.front.set(0,Math.abs(r.dir.y)>.8?0:1,Math.abs(r.dir.y)>.8?1:0);
    r.side.crossVectors(r.dir,r.front).normalize();r.front.crossVectors(r.side,r.dir).normalize();
    r.q.setFromRotationMatrix(r.matrix.makeBasis(r.side,r.dir,r.front));
    const fade=limit01((ventLength-ventAge)/(small?.15:.27)),body=small?.7:1;
    const opening=Math.max(.001,limit01(ventAge/.065)*fade)*body;
    const surge=.89+.11*Math.sin(23*ventAge);
    r.scale.set(surge*opening,opening,(1.1-.15*surge)*opening);
    p.matrix('ventJet',r.matrix.compose(r.nozzle,r.q,r.scale).multiply(invertedOrigin));
    const count=r.reduced?3:exhaustParts.length;
    for(let i=0;i<count;i++){
      const cycle=.46+.047*i,age=ventAge-i*.045;
      const t=Math.max(0,age%cycle/cycle);
      const size=(1.05+i*.17)*Math.sin(Math.PI*t)*fade*body;
      const spread=Math.sin(i*2.4+t*2.9)*(.026+.16*t*t);
      r.point.copy(r.nozzle).addScaledVector(r.dir,.078+t*(.49+.03*i)*body)
        .addScaledVector(r.side,spread*body).addScaledVector(r.front,(.028+t*t*(.30+.035*i))*body);
      r.point.y+=t*t*.094;r.scale.setScalar(Math.max(.001,size));
      p.matrix(exhaustParts[i],r.matrix.compose(r.point,r.q,r.scale).multiply(invertedOrigin));
    }
  }
  return flags;
}
function indicators(p:Pose,r:Instruments,trace:DispatchTrace,flags:number,dt:number,reset:boolean){
  const rate=r.reduced?22:17,decay=Math.exp(-rate*dt);
  for(let i=0;i<bodyFrames.length;i++){
    const goal=(flags&(1<<i))?.199:0;
    const prev=r.flags[i],velocity=r.flagVelocity[i];
    if(!reset&&Math.abs(goal-prev)<.00003&&Math.abs(velocity)<.0002)continue;
    const d=prev-goal,change=velocity+rate*d;
    const height=reset?goal:goal+(d+change*dt)*decay;
    r.flags[i]=height;r.flagVelocity[i]=reset?0:(velocity-rate*change*dt)*decay;
    p.shift(bodyFrames[i].flag,0,height,0);
  }
  const charge=p.diagnostic?.stage==='travel'?.36*limit01(p.diagnostic.elapsed/.36):0;
  const length=p.diagnostic?.stage==='travel'?(p.diagnostic.detail??senderDistance):trace.distance;
  const fill=trace.complete?1:.88*limit01((length-senderDistance)/(postWorkingLength-senderDistance));
  const flutter=p.phase>.06&&p.phase<.95?(Math.sin(p.phase*77)*.075+Math.sin(p.phase*27)*.039):0;
  const goal=2.27-fill*4.40-charge-flutter;
  if(reset) {r.gauge=goal;r.gaugeVelocity=0;}
  else{
    const w=15,zeta=r.reduced?.94:.64,k=w*Math.sqrt(1-zeta*zeta),a=dt*k,e=Math.exp(-zeta*w*dt);
    const d=r.gauge-goal,b=(r.gaugeVelocity+zeta*w*d)/k;
    r.gauge=goal+e*(d*Math.cos(a)+b*Math.sin(a));
    r.gaugeVelocity=e*((-zeta*w*d+k*b)*Math.cos(a)+(-zeta*w*b-k*d)*Math.sin(a));
  }
  p.turn('gaugeNeedle',gaugeCenter,[0,0,1],r.gauge);
}

function deliverCartridge(p:Pose,r:Instruments,trace:DispatchTrace,visible:boolean){
  const rackVisible=visible&&p.phase>.9501,keyVisible=rackVisible&&!p.keyTaken;
  if(visible!==r.visible){p.visible('mailCartridge',visible);p.visible('mailCartridgeLid',visible);r.visible=visible;}
  if(rackVisible!==r.rackVisible){
    for(const name of ['keyRack','receiptRunner','inspectionLens',...drawerSleeves])p.visible(name,rackVisible);
    r.rackVisible=rackVisible;
  }
  if(keyVisible!==r.keyVisible){p.visible('reward-key',keyVisible);p.visible('keyImpression',keyVisible);r.keyVisible=keyVisible;}
  if(!visible)return;
  sampleCapsule(trace,p.phase,r.point,r.dir);
  r.q.setFromUnitVectors(up,r.dir);
  r.carrierFrame.compose(r.point,r.q,one).multiply(carrierBasis);
  p.matrix('mailCartridge',r.matrix.multiplyMatrices(r.carrierFrame,inverseCarrierHome));
  const opening=easeStroke(p.phase,.950,.973)*1.48;
  r.drawerMatrix.makeRotationX(-opening);
  p.matrix('mailCartridgeLid',r.matrix.copy(r.carrierFrame).multiply(hingeOffset).multiply(r.drawerMatrix).multiply(unhinge).multiply(inverseCarrierHome));
  if(!rackVisible)return;
  const slide=easeStroke(p.phase,.969,.988);
  const turn=easeStroke(p.phase,.980,.997);
  const settle=r.reduced?0:.025*(easeStroke(p.phase,.988,.994)-easeStroke(p.phase,.994,1));
  p.matrix('receiptRunner',r.matrix.multiplyMatrices(r.carrierFrame,inverseCarrierHome));
  for(let i=0;i<drawerSleeves.length;i++){
    r.drawerMatrix.makeTranslation(0,0,slide*drawerTravel*(i+1)/drawerSleeves.length);
    p.matrix(drawerSleeves[i],r.matrix.copy(r.carrierFrame).multiply(r.drawerMatrix).multiply(inverseCarrierHome));
  }
  r.drawerMatrix.makeRotationZ(turn*presentationRoll+settle).setPosition(0,0,slide*drawerTravel);
  r.matrix.copy(r.carrierFrame).multiply(r.drawerMatrix).multiply(inverseCarrierHome);
  p.matrix('keyRack',r.matrix);
  if(keyVisible){
    p.matrix('keyImpression',r.matrix);
    p.matrix('reward-key',r.matrix);
  }
}

function animate(p:Pose){
  let rig=instruments.get(p);
  if(!rig){rig=new Instruments(p);instruments.set(p,rig);}
  const reset=rig.time<0||p.time<rig.time||p.time===0;
  const dt=reset?0:Math.max(0,Math.min(.14,p.time-rig.time));rig.time=p.time;
  actuate(p,rig,dt,reset);
  const trace=p.diagnostic?rig.route:dispatchTrace(rig.read),visible=capsuleVisible(trace,p.phase);
  const travel=distanceFraction(p.phase)*trace.distance;
  const flags=airPresentation(p,rig,trace,visible,travel);
  indicators(p,rig,trace,flags,dt,reset);
  for(const [i,valve] of reliefValves.entries()){
    const connected=trace.segments.at(-1)?.path===valve.check.exhaust;
    const test=p.diagnostic,venting=connected&&(test?test.stage==='stop':rig.event==='vent'&&rig.eventStart>=0);
    const goal=connected?(venting?1.19:.34):0;
    if(!reset&&!venting&&!goal&&rig.relief[i]===0)continue;
    let angle=reset?goal:rig.relief[i]+(goal-rig.relief[i])*(1-Math.exp(-23*dt));
    if(!goal&&angle<.0001)angle=0;
    rig.relief[i]=angle;
    const chatter=venting&&!rig.reduced?.065*Math.sin(25*p.time):0;
    p.turn(valve.check.cover,valve.pivot,valve.axle,angle+chatter);
  }
  deliverCartridge(p,rig,trace,visible);
  const open=limit01(Math.min(p.phase/.051,(inletSightEnd+.76-travel)/.44));
  p.turn('inletGate',[postSender[0]+.195,postSender[1]-.265,postSender[2]],[0,0,1],open*open*(3-2*open)*1.55);
  const seat=visible?limit01(1-(trace.distance-travel)/.110):0;
  const ringTime=Math.max(0,p.phase-.95)*17.8;
  const tremor=(rig.reduced?.25:1)*Math.sin(ringTime*39)*Math.exp(-ringTime*10);
  p.shift('deliveryPiston',0,-seat*.115,0);
  p.turn('receiptHammer',hammerPivot,receiverFront,-seat*.50+limit01(ringTime*14)*.38+Math.sin(ringTime*29)*Math.exp(-ringTime*9)*.15);
  p.turn('receiptGong',gongFoot,receiverFront,-tremor*.055);
  const lift=limit01(seat*.38+ringTime*3.7);
  p.turn('receiptSignal',signalPivot,receiverRight,-1.43*lift*lift*(3-2*lift)+tremor*.045);
}

const stations:NonNullable<HouseObject['installation']>['stations']=[
  {id:'east',label:['Отправление','Despatch'],eye:[-1.10,-.55,2.58],look:[3.35,.02,2.64],fov:66,minHorizontalFov:47,controls:['sendSleeve','sendElbow','eastIn']},
  {id:'window',label:['Оконный обвод','Window bypass'],eye:[-1.72,.55,.22],look:[3.35,1.34,.24],fov:66,minHorizontalFov:48,controls:['eastCrown','eastReturn','eastOut','eastFlyover']},
  {id:'north',label:['Шлюз','Glass transfer'],eye:[1.64,-.18,2.12],look:[1.94,1.07,-3.35],fov:67,minHorizontalFov:50,controls:['headerElbow','northStep','branchIn']},
  {id:'gallery',label:['Над компрессором','Compressor gallery'],eye:[-1.11,.15,2.05],look:[-1.36,1.40,-3.35],fov:70,minHorizontalFov:58,controls:['northCrown','northReturn','branchOut','northClimb','cornerCrown','loftElbow','heelElbow']},
  {id:'bridge',label:['Обратная магистраль','Return main'],eye:[.52,1.45,-1.04],look:[-4.08,2.60,-.89],fov:67,minHorizontalFov:55,controls:['westShuttle','corniceUp','corniceTurn','galleryHeel','galleryRise']},
  {id:'west',label:['Приём писем','Receiving bay'],eye:[.68,-.01,.61],look:[-4.22,.12,.69],fov:67,minHorizontalFov:57,controls:['tailHead','tailHeel','westDrop','westSleeve']}
];
export const postDispatch:HouseObject={
  id:'dispatch',revision:'wall-post-v4',room:'post',name:['Пневмопочта','Pneumatic post'],
  goal:['Поверните латунные трубы и проложите путь от отправителя к западной двери.','Turn the brass pipes to connect the despatch tube to the west door.'],
  success:['Капсула раскрылась. Заберите ключ из каретки.','The capsule has opened. Take the key from the carriage.'],
  working:['Капсула идёт по магистрали.','The capsule is travelling through the main.'],
  origin:[0,0,0],eye:stations[0].eye,look:stations[0].look,width:6.4,height:4.8,controls,latches:true,completionSeconds:17.8,
  pickup:{point:deliveredKey,radius:.155},
  rewardView:{eye:receiverPoint(.047,.059,.823),look:deliveredKey,width:.42,height:.305,reveal:{from:.954,to:.996}},
  portraitRewardView:{eye:receiverPoint(.033,.072,.946),look:deliveredKey,width:.37,height:.49},
  practical:{...caseLight,cue(p){
    if(p.phase<=.950)return undefined;
    caseLight.power=.205*easeStroke(p.phase,.950,.979);return caseLight;
  }},
  isSolved:dispatchConnected,hint:dispatchHint,diagnose:pressureTest,feedback:pressureReport,voice:'air',
  installation:{stations,arrivalView:receivingShot,follow(read,phase){
    const state=dispatchTrace(read);if(!state.complete)return null;
    const remaining=(1-distanceFraction(phase))*state.distance;
    if(remaining<1.65)return null;
    if(!capsuleVisible(state,phase))return postSender;
    sampleCapsule(state,phase,trackingPosition,trackingTangent);return trackingPosition.toArray();
  }},
  build(kit){
    surfaces(kit.a);
    kit.part('mains',()=>{for(const pipe of mainPipes)mainConduit(kit.a,pipe);});
    for(const joint of postalJoints)fitting(kit,joint);
    for(const valve of reliefValves)reliefValve(kit,valve);
    workingParts(kit);
    buildPressureTest(kit);
  },
  pose:animate
};
