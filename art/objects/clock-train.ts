import {Matrix4} from 'three';
import type {Builder} from '../../src/geometry';
import type {Craft,DiagnosticRun,HouseObject,Pose,ReadControl,Words,XYZ} from '../../src/objects/types';
import {circle,panel,solid,tau,type Brush,type Point2} from '../era-craft';
import {clockParts,towerStandingY} from '../clock-tower';
import {buildClockLift,clockKeyArrival,clockKeyPickup,poseClockLift} from './clock-key-basket';
import {alignedAngle,axisZ,bodyTeeth,canOccupy,cog,controls,endOfDrive,fixedNames,fixedPoints,gearModule,gearZ,outputRate,readClock,rim,seats,shiftHint,transmission,wheels,workingSeats} from './turret-gearing';

const iron='towerFrame',bronze='towerCopper',gold='trainBrass',edge='trainEdge',silver='trainSilver';
const drive=fixedPoints[0],clock=fixedPoints[1],bell=fixedPoints[2];
const workingDepth=-2.60;
const sourceDrumZ=-4.58;
const calendarBeat=.96;
const barrelRadius=.291,testStep=tau/10,releaseStart=.40,releaseEnd=1.70;
const weightCentre:XYZ=[-4.70,-4.49,sourceDrumZ];

function shaft(a:Builder,p:XYZ,back:number,front:number,r:number,material:string){
  a.rod([p[0],p[1],back],[p[0],p[1],front],r,material,r,12);
}
function face(a:Builder,p:XYZ,z:number,r:number,depth:number,material:string,facets=16){
  a.cyl(p[0],p[1],z,r,r,depth,material,facets,Math.PI/2);
}
function axleBracket(a:Builder,p:XYZ,z:number,fixed=false){
  const [x,y]=p,r=fixed?.154:.116;
  a.box(x,y-.045,z-.064,r*2.67,r*1.55,.132,iron);
  const clearance=Math.min(...a.grid.cuts.flatMap(cut=>[Math.abs(x-cut),Math.abs(y-cut)]));
  const collarRadius=Math.max(.051,Math.min(r*.75,clearance-.006));
  face(a,p,z,r,.094,bronze);face(a,p,z+.041,collarRadius,.063,iron);
  for(const s of [-1,1])a.cyl(x+s*r,y-.089,z+.011,.021,.021,.035,'towerSteel',6,Math.PI/2);
}
const frameBraces=[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[6,7],[0,11],[4,12],[7,13],[3,11],[1,9],[0,8],[6,10]];
function castFrame(k:Craft){
  const a=k.a,points=seats.map(s=>s.point).concat(fixedPoints);
  k.part('support',()=>{
    for(const [from,to] of frameBraces){
      const p=points[from],q=points[to];
      a.rod([p[0],p[1],workingDepth-.13],[q[0],q[1],workingDepth-.13],.061,iron,undefined,8);
    }
    for(const [i,p] of points.entries()){
      axleBracket(a,p,workingDepth,i>=seats.length);
      if(i>=seats.length)continue;
      face(a,p,workingDepth+.080,.094,.044,bronze);
      shaft(a,p,workingDepth+.081,gearZ+.118,.048,'towerSteel');
      a.cyl(p[0],p[1],gearZ+.131,.035,.048,.026,edge,12,Math.PI/2);
      face(a,p,gearZ+.144,.035,.004,silver);
    }
    const left=seats[workingSeats].point,right=seats[seats.length-1].point;
    const rackMid=(left[0]+right[0])/2,rackWidth=right[0]-left[0]+.54;
    a.box(rackMid,left[1]-.04,workingDepth-.14,rackWidth,.31,.12,'walnut');
    a.box(rackMid,left[1]-.17,workingDepth-.12,rackWidth+.065,.055,.15,bronze);
    for(const p of [left,right]){
      for(const side of [-1,1])a.cyl(p[0]+side*.16,p[1]-.04,workingDepth-.069,.033,.033,.028,'towerSteel',8,Math.PI/2);
    }
    for(const i of [8,10]){
      const p=points[i],x=p[0],footY=-4.21;
      a.rod([x,p[1]-.12,workingDepth-.14],[x,footY,-3.66],.091,iron,undefined,7);
      a.box(x,footY+.014,-3.66,.29,.115,.27,bronze);
    }
    for(const i of [2,4,7,11,13]){
      const p=points[i];a.rod([p[0],p[1],workingDepth-.21],[p[0],-2.10,-3.66],.054,iron,undefined,7);
    }
  });
}
function dialMark(ctx:Brush){
  ctx.beginPath();ctx.arc(32,30,16,0,tau);ctx.stroke();
  ctx.beginPath();ctx.moveTo(32,18);ctx.lineTo(32,30);ctx.lineTo(42,34);ctx.stroke();
}
function bellMark(ctx:Brush){
  ctx.beginPath();ctx.moveTo(15,39);ctx.bezierCurveTo(24,35,20,18,29,17);ctx.bezierCurveTo(31,12,35,12,37,17);
  ctx.bezierCurveTo(46,20,42,34,49,39);ctx.closePath();ctx.stroke();
  ctx.beginPath();ctx.arc(32,39,4,0,Math.PI);ctx.stroke();
}
function weightMark(ctx:Brush){
  ctx.beginPath();ctx.arc(32,19,5,0,tau);ctx.stroke();ctx.beginPath();
  ctx.moveTo(22,26);ctx.lineTo(42,26);ctx.lineTo(46,44);ctx.lineTo(18,44);ctx.closePath();ctx.stroke();
}
function symbols(k:Craft){
  const a=k.a;
  for(const [i,draw] of [weightMark,dialMark,bellMark].entries()){
    const name='trainSymbol'+i;
    a.canvasMat(name,64,58,(ctx,w,h)=>{
      ctx.fillStyle='#312b31';ctx.fillRect(0,0,w,h);
      ctx.strokeStyle='#f5d9a2';ctx.lineWidth=1.3;ctx.strokeRect(3.5,3.5,w-7,h-7);
      ctx.lineWidth=3.3;ctx.lineCap='round';ctx.lineJoin='round';draw(ctx);
    },{roughness:.5}).userData.glow=.12;
    const p=fixedPoints[i],[dx,dy]=[[-.78,-.24],[-.78,.16],[.78,.10]][i];
    k.part('support',()=>{
      a.rod([p[0],p[1],workingDepth-.05],[p[0]+dx,p[1]+dy,workingDepth+.088],.047,iron,undefined,7);
      a.box(p[0]+dx,p[1]+dy,workingDepth+.087,.455,.412,.061,bronze);
      panel(a,p[0]+dx,p[1]+dy,workingDepth+.120,.423,.379,name);
    });
  }
}
function wheelsAndBarrel(k:Craft){
  const a=k.a;
  for(const [i,p] of fixedPoints.entries())k.part(fixedNames[i],()=>{
    cog(a,p,18,gearModule,i===0?'towerCopper':'towerSteel');
    shaft(a,p,i===0?sourceDrumZ-.14:i===1?chainZ-.07:camZ-.10,gearZ+.104,.055,silver);
    face(a,p,gearZ+.11,.097,.046,bronze);
    a.cyl(p[0],p[1],gearZ+.146,.077,.077,.050,iron,6,Math.PI/2);
  });
  for(const wheel of wheels)k.part(wheel.id,()=>cog(a,seats[wheel.start].point,wheel.teeth,gearModule,wheel.teeth===12?'trainCopper':wheel.teeth===18?'trainBrass':'trainPaleBrass',true));
  k.part('windingBarrel',()=>{
    face(a,drive,sourceDrumZ,.274,.40,'towerCasing');
    for(const offset of [-.217,.217])face(a,drive,sourceDrumZ+offset,.325,.051,bronze);
    for(let i=0;i<8;i++)rim(a,drive,sourceDrumZ-.16+i*.046,.291,.259,.020,'towerSteel',26);
    for(let i=0;i<10;i++){
      const angle=i*testStep;
      a.box(drive[0]+.266*Math.cos(angle),drive[1]+.266*Math.sin(angle),sourceDrumZ+.245,.056,.018,.008,'trainIvory',0,0,angle);
    }
  });
  k.part('powerWheel',()=>{
    const ring:Point2[]=[];
    for(let i=0;i<30;i++)for(const [s,r] of [[0,.29],[.07,.29],[.80,.33],[.94,.33]]){
      const t=(i+s)*tau/30;ring.push([drive[0]+r*Math.cos(t),drive[1]+r*Math.sin(t)]);
    }
    solid(a,ring,-3.754,.049,bronze,[circle(drive[0],drive[1],.19,20).reverse()]);
    for(let i=0;i<4;i++){
      const t=i*Math.PI/2;
      a.rod([drive[0]+.03*Math.cos(t),drive[1]+.03*Math.sin(t),-3.729],
        [drive[0]+.25*Math.cos(t),drive[1]+.25*Math.sin(t),-3.729],.028,bronze,undefined,7);
    }
  });
  k.part('support',()=>{axleBracket(a,drive,sourceDrumZ-.30,true);axleBracket(a,bell,camZ-.17,true);});
}

const bodies=[
  ...fixedPoints.map((point,i)=>({name:fixedNames[i] as string,point,loose:false})),
  ...wheels.map(w=>({name:w.id,point:seats[w.start].point,loose:true}))
].map((body,i)=>({...body,pointer:body.name+':index',radius:bodyTeeth[i]*gearModule/2}));

function testIndices(k:Craft){
  const a=k.a;
  for(const {name,pointer,point:[x,y,z],radius:r,loose} of bodies){
    k.part(name,()=>{
      const surface=z+(loose?.040:.049);
      solid(a,[[x+r*.28,y-.007],[x+r*.77,y-r*.047],[x+r*.85,y],[x+r*.77,y+r*.047],[x+r*.28,y+.007]],surface,.004,'trainIvory');
    });
    k.part(pointer,()=>{
      const front=z+(loose?.100:.134),ringRadius=loose?.078:.088,bore=loose?.050:.060;
      rim(a,[x,y,z],front,ringRadius,bore,loose?.039:.018,silver,14);
      solid(a,[[x+ringRadius*.86,y-.015],[x+r*.48,y-.024],[x+r*.71,y],[x+r*.48,y+.024],[x+ringRadius*.86,y+.015]],front-.006,.012,'trainRed');
    });
  }
  const [x,y,z]=weightCentre,scaleX=x+.39;
  k.part('support',()=>{
    a.box(scaleX,y-.26,z+.16,.145,1.14,.038,'towerCasing');
    for(let i=-1;i<5;i++){
      const yy=y-i*barrelRadius*testStep;
      a.box(scaleX-.01,yy,z+.184,.093,.018,.009,'trainIvory');
    }
    for(const dy of [-.76,.24])a.rod([-3.82,y+dy,-4.87],[scaleX,y+dy,z+.14],.034,iron,undefined,7);
  });
  k.part('trainWeight',()=>{
    a.rod([x+.20,y,z+.090],[x+.275,y,z+.207],.026,bronze,undefined,7);
    solid(a,[[x+.268,y-.031],[scaleX-.040,y],[x+.268,y+.031]],z+.202,.014,'trainRed');
  });
}
const pallet:XYZ=[drive[0]-.18,drive[1]+.41,-3.70];
function escapement(k:Craft){
  const a=k.a;
  k.part('support',()=>{shaft(a,pallet,-3.97,-3.62,.052,silver);axleBracket(a,pallet,-3.91,true);});
  k.part('pallet',()=>{
    a.rod(pallet,[drive[0]+.02,drive[1]+.30,pallet[2]],.042,silver,undefined,7);
    a.rod(pallet,[drive[0]-.27,drive[1]+.20,pallet[2]],.036,bronze,undefined,7);
    const end:XYZ=[pallet[0]+.22,pallet[1]+.105,pallet[2]];
    a.rod(pallet,end,.032,bronze,undefined,7);face(a,pallet,pallet[2]+.02,.061,.055,'towerSteel');
  });
  k.part('support',()=>{
    const p=clockParts.pendulum;
    a.rod([p[0],p[1],-3.92],[p[0],p[1],p[2]-.09],.034,silver,undefined,8);
    a.rod([drive[0],drive[1]+.52,-3.83],[p[0],p[1]+.10,-3.83],.030,bronze,undefined,8);
  });
}

const chainZ=-4.79;
const chainLower:XYZ=[clock[0],clock[1],chainZ];
const chainUpper:XYZ=[clockParts.north[0],clockParts.north[1],chainZ];
const chainLength=Math.hypot(chainUpper[0]-chainLower[0],chainUpper[1]-chainLower[1]);
const along=[(chainUpper[0]-chainLower[0])/chainLength,(chainUpper[1]-chainLower[1])/chainLength];
const across=[along[1],-along[0]];
const straightLinks=8,chainStep=chainLength/straightLinks,sprocketTeeth=12,sprocketRadius=chainStep/(2*Math.sin(Math.PI/sprocketTeeth));
const north=clockParts.north,east=clockParts.east;
function rollerChain(k:Craft){
  const a=k.a,normalAngle=Math.atan2(across[1],across[0]),runAngle=Math.atan2(along[1],along[0]);
  function link(x:number,y:number,angle:number){
    for(const side of [-1,1])a.box(x,y,chainZ+side*.046,chainStep*.99,.049,.021,bronze,0,0,angle);
    const p:XYZ=[x+Math.cos(angle)*chainStep*.5,y+Math.sin(angle)*chainStep*.5,chainZ];
    face(a,p,chainZ,.025,.127,silver,9);
  }
  for(const side of [-1,1]){
    k.part(side>0?'chainRise':'chainFall',()=>{
      for(let i=0;i<straightLinks;i++){
        const t=(i+.5)/straightLinks;
        link(chainLower[0]+along[0]*chainLength*t+across[0]*sprocketRadius*side,
          chainLower[1]+along[1]*chainLength*t+across[1]*sprocketRadius*side,runAngle+(side>0?0:Math.PI));
      }
    });
    const center=side>0?chainUpper:chainLower,first=normalAngle+(side>0?0:Math.PI);
    k.part(side>0?'chainOver':'chainUnder',()=>{
      for(let i=0;i<sprocketTeeth/2;i++){
        const t=first+(i+.5)*tau/sprocketTeeth,r=sprocketRadius*Math.cos(Math.PI/sprocketTeeth);
        link(center[0]+r*Math.cos(t),center[1]+r*Math.sin(t),t+Math.PI/2);
      }
    });
  }
}
function sprocket(a:Builder,p:XYZ){
  const outline:Point2[]=[],n=sprocketTeeth;
  const start=Math.atan2(across[1],across[0]);
  for(let i=0;i<n;i++)for(const [f,r] of [[0,-.037],[.10,-.033],[.29,.026],[.43,.041],[.57,.041],[.71,.026],[.90,-.033]]){
    const t=start+(i+f)*tau/n;outline.push([p[0]+(sprocketRadius+r)*Math.cos(t),p[1]+(sprocketRadius+r)*Math.sin(t)]);
  }
  solid(a,outline,chainZ-.028,.056,bronze,[circle(p[0],p[1],sprocketRadius-.104,32).reverse()]);
  for(let i=0;i<6;i++){
    const t=i*tau/6;
    a.rod([p[0],p[1],chainZ],[p[0]+(sprocketRadius-.05)*Math.cos(t),p[1]+(sprocketRadius-.05)*Math.sin(t),chainZ],.047,gold,undefined,7);
  }
  face(a,p,chainZ,.113,.121,bronze);
}
const bevelBox:XYZ=[north[0],north[1],east[2]];
const eastJoint:XYZ=[east[0]-.54,east[1],east[2]];
function dialDrive(k:Craft){
  const a=k.a;
  k.part('clockWheel',()=>sprocket(a,chainLower));
  k.part('dialHub',()=>{
    sprocket(a,chainUpper);shaft(a,north,-5.59,-4.55,.059,silver);
    shaft(a,north,-4.55,bevelBox[2]-.08,.032,'towerWeight');
    const p:XYZ=[bevelBox[0],bevelBox[1],bevelBox[2]-.137];face(a,p,p[2],.139,.113,bronze);
    for(let i=0;i<10;i++){
      const t=tau*i/10,x=p[0]+.116*Math.cos(t),y=p[1]+.116*Math.sin(t);
      a.box(x,y,p[2]+.048,.046,.042,.052,gold,0,0,t);
    }
  });
  k.part('eastBevel',()=>{
    const [x,y,z]=bevelBox;
    a.cyl(x+.112,y,z,.080,.147,.126,bronze,15,0,0,-Math.PI/2);
    for(let i=0;i<10;i++){
      const t=tau*i/10;
      a.box(x+.068,y+.115*Math.cos(t),z+.115*Math.sin(t),.062,.043,.042,gold,t,0,0);
    }
  });
  k.part('support',()=>{
    for(const p of [chainLower,chainUpper]){
      axleBracket(a,p,-5.01,true);
      a.rod([p[0]-.075,p[1]-.15,-5.03],[p[0]-.075,p[1]-.15,-5.58],.062,iron,undefined,8);
    }
    for(const zz of [-3.62,-.18]){
      a.box(north[0],north[1]+.062,zz,.17,.18,.139,bronze);
      a.rod([north[0],north[1]+.14,zz],[north[0],4.12,zz],.036,iron,undefined,7);
    }
    a.rod([bevelBox[0]+.12,bevelBox[1],bevelBox[2]],eastJoint,.048,silver,undefined,10);
    a.rod(eastJoint,[east[0]-.03,east[1],east[2]],.052,silver,undefined,10);
    for(const p of [[bevelBox[0]+.205,bevelBox[1]+.005,bevelBox[2]],eastJoint])a.ball(p[0],p[1],p[2],.084,.084,.085,bronze,10);
    a.box(bevelBox[0]+.035,bevelBox[1]+.146,bevelBox[2]+.045,.34,.057,.23,iron);
  });
  rollerChain(k);
}

const hammer=clockParts.hammer,camZ=hammer[2];
const pinPitch=tau/8,initialPinPhase=.75,rollerRadius=.035;
const neutralRadius=.207,hammerRest=.232,hammerLift=.428;
const hammerHeel:Point2=[-.31,-.245];
const followerBase:XYZ=[bell[0]+neutralRadius+rollerRadius,bell[1],camZ+.045];
function heel(angle:number):Point2{
  const c=Math.cos(angle),s=Math.sin(angle);
  return [hammer[0]+c*hammerHeel[0]-s*hammerHeel[1],hammer[1]+s*hammerHeel[0]+c*hammerHeel[1]];
}
const neutralHeel=heel(hammerRest);
const tieLength=Math.hypot(neutralHeel[0]-followerBase[0],neutralHeel[1]-followerBase[1]);
function radiusAtHammer(angle:number){
  const [x,y]=heel(angle),rise=y-followerBase[1];
  return x-Math.sqrt(tieLength*tieLength-rise*rise)-bell[0]-rollerRadius;
}
const lowRadius=radiusAtHammer(clockParts.hammerContact-.00016),highRadius=radiusAtHammer(hammerLift);
function ease(a:number,b:number,t:number){return a+(b-a)*t*t*(3-2*t);}
function camRadius(phase:number){
  const u=phase-Math.floor(phase);
  if(u<.032)return lowRadius;
  if(u<.15)return ease(lowRadius,neutralRadius,(u-.032)/.118);
  if(u<.21)return neutralRadius;
  if(u<.94)return ease(neutralRadius,highRadius,(u-.21)/.73);
  if(u<.966)return highRadius;
  return ease(highRadius,lowRadius,(u-.966)/.034);
}
function strikingWork(k:Craft){
  const a=k.a;
  k.part('strikeWheel',()=>{
    const edge:Point2[]=[];
    for(let i=0;i<8;i++)for(const u of [0,.032,.061,.091,.121,.15,.21,.30,.40,.51,.63,.74,.84,.90,.94,.966,.977,.988]){
      const t=(initialPinPhase-i-u)*pinPitch,r=camRadius(u);
      edge.push([bell[0]+r*Math.cos(t),bell[1]+r*Math.sin(t)]);
    }
    solid(a,edge.reverse(),camZ+.020,.051,bronze,[circle(bell[0],bell[1],.084,16).reverse()]);
    face(a,bell,camZ,.135,.11,'towerCasing');
    for(let i=0;i<8;i++){
      const t=(initialPinPhase-i-.954)*pinPitch;
      a.cyl(bell[0]+(highRadius-.023)*Math.cos(t),bell[1]+(highRadius-.023)*Math.sin(t),camZ+.067,.018,.018,.054,gold,9,Math.PI/2);
    }
    face(a,bell,-4.17,.185,.194,'towerCasing');shaft(a,bell,-4.31,camZ+.055,.053,silver);
    for(const z of [-4.281,-4.059])face(a,bell,z,.218,.036,bronze);
    for(const z of [-4.234,-4.202,-4.170,-4.138,-4.106])rim(a,bell,z,.196,.169,.013,'towerSteel',22);
  });
  k.part('follower',()=>{
    face(a,followerBase,followerBase[2],rollerRadius,.063,silver,14);
    const [x,y,z]=followerBase;
    a.rod([x,y,z+.037],[x+.096,y,z+.037],.021,bronze,undefined,8);
    a.box(x+.111,y,z+.037,.125,.045,.049,bronze);
    face(a,followerBase,z+.041,.018,.029,gold,7);
  });
  k.part('strikeWire',()=>a.rod(followerBase,[neutralHeel[0],neutralHeel[1],hammer[2]],.022,bronze,undefined,8));
  k.part('support',()=>{
    for(const side of [-1,1])a.box(followerBase[0]+.125,followerBase[1]+side*.046,followerBase[2]+.033,.143,.038,.097,iron);
    a.rod([followerBase[0]+.12,followerBase[1]+.049,camZ+.016],[followerBase[0]+.12,followerBase[1]+.049,-4.32],.036,iron,undefined,7);
  });
}
function build(k:Craft){
  const a=k.a;
  a.material('trainPaleBrass',{color:'#dfb278',metalness:.60,roughness:.43});
  a.material('trainCopper',{color:'#c38355',metalness:.57,roughness:.40});
  castFrame(k);symbols(k);wheelsAndBarrel(k);testIndices(k);escapement(k);dialDrive(k);strikingWork(k);buildClockLift(k);
}

function smoothProgress(value:number){
  const t=Math.max(0,Math.min(1,value));return t*t*(3-2*t);
}
function clockTrial(read:ReadControl):DiagnosticRun{
  const train=transmission(read),last=endOfDrive(train);
  const path:XYZ[]=[];
  for(let i=last;i>=0;i=train.parents[i])path.unshift(i<3?fixedPoints[i]:seats[train.seats[i]].point);
  const route=[weightCentre,...path];
  const message:Words=[
    'Пробный ход. На колёсах под нагрузкой разойдутся красная и белая риски.',
    'Test stroke. The red and white marks separate on wheels that receive the drive.'
  ];
  if(train.clock||train.bell){
    message[0]+=' '+(train.clock?'Стрелки идут.':'Привод колокола работает.');
    message[1]+=' '+(train.clock?'The hands are running.':'The bell drive is engaged.');
  }
  return {
    duration:3.25,message,
    sample(elapsed){
      if(elapsed>=releaseEnd)return {stage:'stop',point:path[path.length-1],detail:last};
      if(elapsed<releaseStart)return {stage:'travel',point:weightCentre,detail:-1};
      const progress=smoothProgress((elapsed-releaseStart)/(releaseEnd-releaseStart))*(route.length-1);
      const index=Math.min(route.length-2,Math.floor(progress)),from=route[index],to=route[index+1],t=progress-index;
      return {stage:'travel',point:[from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t,from[2]+(to[2]-from[2])*t]};
    }
  };
}
interface Movement{
  time:number;angles:number[];last:number[];split:number[];testPhase:number;takeup:number;barrel:number;runningTicks:number;
  hammer:number;strikes:number;liftPhase:number;keyTaken:boolean;matrix:Matrix4;
}
const movements=new WeakMap<Pose,Movement>();
function governor(time:number){
  const beat=time/calendarBeat,phase=Math.min(1,(beat-Math.floor(beat))/.32);
  return Math.floor(beat)+phase*phase*(3-2*phase);
}
function weight(p:Pose,name:string,drop:number,top:number){
  p.shift(name,0,-drop,0);p.scale(name+'Line',[0,2.76,0],[1,1+drop/(2.76-top),1]);
}
function strikePose(p:Pose,m:Movement){
  const radius=camRadius(initialPinPhase+m.angles[2]/pinPitch);
  const ax=bell[0]+radius+rollerRadius,ay=followerBase[1],dx=ax-hammer[0],dy=ay-hammer[1];
  const distance=Math.hypot(dx,dy),heelRadius=Math.hypot(...hammerHeel);
  const cosine=(distance*distance+heelRadius*heelRadius-tieLength*tieLength)/(2*distance*heelRadius);
  const angle=Math.atan2(dy,dx)+Math.acos(Math.max(-1,Math.min(1,cosine)))-Math.atan2(hammerHeel[1],hammerHeel[0]);
  p.turn('hammer',hammer,axisZ,angle);p.shift('follower',ax-followerBase[0],0,0);
  const [bx,by]=heel(angle),oldX=neutralHeel[0]-followerBase[0],oldY=neutralHeel[1]-ay;
  const cos=((bx-ax)*oldX+(by-ay)*oldY)/(tieLength*tieLength),sin=((by-ay)*oldX-(bx-ax)*oldY)/(tieLength*tieLength);
  m.matrix.set(cos,-sin,0,ax-cos*followerBase[0]+sin*ay,sin,cos,0,ay-sin*followerBase[0]-cos*ay,0,0,1,0,0,0,0,1);
  p.matrix('strikeWire',m.matrix);
  const contact=clockParts.hammerContact+.0002;
  if(angle<=contact&&m.hammer>contact)m.strikes++;
  m.hammer=angle;
}
export function poseClock(p:Pose){
  let m=movements.get(p);
  const train=transmission(p.shown);
  if(!m||p.reset||p.time<m.time){
    m={time:0,angles:bodyTeeth.map(()=>0),last:bodyTeeth.map(()=>0),split:bodyTeeth.map(()=>0),testPhase:0,takeup:0,barrel:0,runningTicks:0,hammer:NaN,strikes:0,liftPhase:-1,keyTaken:false,matrix:new Matrix4()};
    movements.set(p,m);
  }
  const dt=p.time-m.time,trial=p.diagnostic;
  const phase=trial?smoothProgress((trial.elapsed-releaseStart)/(releaseEnd-releaseStart)):0;
  const stroke=trial&&!train.jammed?Math.max(0,phase-m.testPhase)*testStep:0;
  const rewind=(!trial||trial.elapsed<releaseStart)?Math.min(m.takeup,dt*2):0;
  const ticks=trial||train.jammed?0:governor(p.time)-governor(m.time);
  const amount=trial?-stroke:-ticks*tau/60;
  m.runningTicks+=ticks;
  m.takeup+=stroke-rewind;m.testPhase=phase;m.time=p.time;
  for(let i=0;i<bodyTeeth.length;i++)m.last[i]=m.angles[i];
  if(!train.jammed)m.angles[0]+=amount;
  m.barrel+=m.angles[0]-m.last[0]+rewind;
  for(const i of train.order){
    const parent=train.parents[i];if(parent<0)continue;
    const driven=m.last[i]-(m.angles[parent]-m.last[parent])*bodyTeeth[parent]/bodyTeeth[i];
    m.angles[i]=alignedAngle(m.angles[parent],bodyTeeth[parent],bodyTeeth[i],train.axisAngle[i],driven);
  }
  const settle=Math.exp(-dt*12);
  for(let i=0;i<bodies.length;i++){
    const body=bodies[i],angle=m.angles[i];
    if(trial&&train.powered[i])m.split[i]-=stroke*train.direction[i]*bodyTeeth[0]/bodyTeeth[i];
    if(!trial||trial.elapsed<releaseStart)m.split[i]=Math.abs(m.split[i])<.0002?0:m.split[i]*settle;
    if(body.loose){
      p.displaceAndTurn(body.name,body.name,body.point,axisZ,angle);
      p.displaceAndTurn(body.pointer,body.name,body.point,axisZ,angle-m.split[i]);
    }else{
      p.turn(body.name,body.point,axisZ,angle);
      p.turn(body.pointer,body.point,axisZ,angle-m.split[i]);
    }
  }
  p.turn('windingBarrel',drive,axisZ,m.barrel);
  const swing=Math.cos(p.time*Math.PI/calendarBeat)*.104;
  p.turn('pendulum',clockParts.pendulum,axisZ,swing);p.turn('pallet',pallet,axisZ,-swing*.77);
  const rotation=m.angles[1];
  p.turn('dialHub',north,axisZ,rotation);p.turn('eastBevel',bevelBox,[-1,0,0],rotation);
  const progression=rotation*sprocketTeeth/tau,step=progression-Math.round(progression);
  p.shift('chainRise',along[0]*step*chainStep,along[1]*step*chainStep,0);
  p.shift('chainFall',-along[0]*step*chainStep,-along[1]*step*chainStep,0);
  p.turn('chainOver',chainUpper,axisZ,step*tau/sprocketTeeth);p.turn('chainUnder',chainLower,axisZ,step*tau/sprocketTeeth);
  for(const side of ['north','east'] as const){
    const axis:XYZ=side==='north'?axisZ:[-1,0,0],center=clockParts[side];
    p.turn(side+'Seconds',center,axis,rotation);p.turn(side+'Minute',center,axis,rotation/60);p.turn(side+'Hour',center,axis,rotation/720);
  }
  strikePose(p,m);
  weight(p,'trainWeight',.42*(1-Math.exp(-m.runningTicks/310))+barrelRadius*m.takeup,-5.04+1.15+.047);
  weight(p,'bellWeight',.25*(1-Math.exp(-m.strikes*.12)),-3+.83+.047);
  if(m.liftPhase!==p.phase||m.keyTaken!==!!p.keyTaken){
    poseClockLift(p);m.liftPhase=p.phase;m.keyTaken=!!p.keyTaken;
  }
}
const eye:XYZ=[-.24,towerStandingY,1.40],look:XYZ=[-1.14,-1.50,-2.42];
export const clockTrain:HouseObject={
  id:'geartrain',room:'tower',revision:'tower-eight-spindle-train-v4',name:['Ход башенных часов','Turret clock train'],
  goal:['Переставьте шестерни на свободные оси. Гиря должна приводить и стрелки, и колокол.','Move the gears onto empty pegs. Drive both the clock hands and the bell from the weight.'],
  working:['Часы отбивают час. Корзинка с ключом опускается.','The clock strikes. The key cradle descends.'],
  success:['Ключ на полке у часового механизма.','The key is on the clockwork service shelf.'],
  origin:[0,0,0],eye,look,width:5.55,height:4.94,
  pickup:clockKeyPickup,installation:{...clockKeyArrival,stations:[
    {id:'movement',label:['У станины','Movement'],eye,look,fov:72,minHorizontalFov:64,controls:wheels.map(w=>w.id)},
    {id:'dial',label:['У циферблата','Clock face'],eye:[1.84,-1.22,1.44],look:[-.58,-.06,-4.69],fov:68,minHorizontalFov:66,controls:[]}
  ]},
  controls,placement:{seats,canOccupy},
  isSolved:read=>outputRate(read)===1,hint:shiftHint,diagnose:clockTrial,operating:outputRate,feedback:readClock,
  blocked:()=>['Для этой шестерни здесь тесно. Попробуйте свободную ось.','The wheel cannot sit here. Try another open peg.'],
  build,pose:poseClock,latches:true,completionSeconds:4.2,voice:'gear'
};
