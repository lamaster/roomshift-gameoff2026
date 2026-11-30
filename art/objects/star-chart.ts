import {dipperStars as majorStars,eyeRelief,eyepieceDistance,onOpticalAxis} from '../../src/observing-axis';
import type {Builder} from '../../src/geometry';
import type {Control,DiagnosticRun,HouseObject,ReadControl,XYZ} from '../../src/objects/types';
import {finish,ribbon,solid,tau,type Point2} from '../era-craft';
import {barrel,panelShape,pin} from './optician';
import {chapterKeyLength,drawWardKey} from './ward-key';
import {keyContact,keyHooks,onStand,presentedKey,tiltStand,type HingedStand} from './key-stand';
import {atlasBand,engravePlanisphere,plateRadius} from './planisphere-plate';

const normal:XYZ=[0,0,1],pivot:XYZ=[0,0,0];
const detents=8,step=tau/detents;
type SkyRing={id:string;label:[string,string];inside:number;outside:number;start:number;grip:number};
const chartRings:SkyRing[]=[
  {id:'innerSky',label:['Сердцевина','Heart ring'],inside:.19,outside:.387,start:2,grip:-2.12},
  {id:'middleSky',label:['Внутренний круг','Inner ring'],inside:.387,outside:.583,start:5,grip:-1.10},
  {id:'horizonSky',label:['Горизонт','Horizon ring'],inside:.583,outside:.790,start:2,grip:1.68},
  {id:'outerSky',label:['Внешний круг','Outer ring'],inside:.790,outside:1.004,start:6,grip:-.77}
];
const fromRim=[...chartRings].reverse();
const ringEdges=[chartRings[0].inside,...chartRings.map(r=>r.outside)];
const chartCenter:XYZ=[-.96,.26,-3.23];
const chartSpace=(world:XYZ):XYZ=>[world[0]-chartCenter[0],world[1]-chartCenter[1],world[2]-chartCenter[2]];
const connections=[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]];
const sextantStand:HingedStand={hinge:[0,-1.329,.111],travel:.416,angle:-.26,key:[.003,.184,.067],roll:.14};
const accessKey=presentedKey(sextantStand);
const radius=(p:Point2)=>Math.hypot(...p);
const polar=(r:number,t:number):Point2=>[r*Math.cos(t),r*Math.sin(t)];
const inBand=(r:number,inside:number,outside:number)=>r>=inside-1e-8&&r<outside-1e-8;
const ease=(t:number,from:number,to:number)=>{const a=Math.max(0,Math.min(1,(t-from)/(to-from)));return a*a*(3-2*a);};

function paint(a:Builder){
  engravePlanisphere(a);
  finish(a,'skyBezel','#a67548',.59,.42,.045);
  finish(a,'skyStreak','#f6c881',.51,.32,.5);
  finish(a,'skySirius','#fff0c4',.27,.34,.64);
  finish(a,'skySteel','#69738b',.68,.39,.09);
  finish(a,'skySilver','#c3c2c0',.70,.32,.16);
  finish(a,'skyIvory','#f9ddb4',.36,.35,.40);
  finish(a,'skyTest','#ffe4ae',.28,.29,.94);
  finish(a,'skyRim','#382d36',.49,.55);
  finish(a,'skyVelour','#35415b',.035,.92,.10);
  finish(a,'skyNightFelt','#242b43',.025,.97,.085);
  finish(a,'skyWalnut','#663b33',.09,.65);
}

function foilStar(a:Builder,x:number,y:number,r:number,z:number,material:string,long=true){
  const points:Point2[]=[];
  for(let i=0;i<8;i++){
    const t=Math.PI*.5+i*tau/8,tip=i%2===0,m=tip?1:.30;
    points.push([x+Math.cos(t)*r*m,y+Math.sin(t)*r*m*(long?1.17:1)]);
  }
  panelShape(a,points,z,material);
  if(r>.035)a.ball(x,y,z+.003,r*.27,r*.27,.008,'skySirius',8);
}

function radiusCrossings(first:Point2,last:Point2,radii:readonly number[]){
  const dx=last[0]-first[0],dy=last[1]-first[1],length2=dx*dx+dy*dy;
  const dot=first[0]*dx+first[1]*dy,cuts=[0,1];
  for(const r of radii){
    const disc=dot*dot-length2*(first[0]**2+first[1]**2-r*r);
    if(disc<=0)continue;
    for(const sign of [-1,1]){
      const t=(-dot+sign*Math.sqrt(disc))/length2;
      if(t>0&&t<1)cuts.push(t);
    }
  }
  return cuts.sort((u,v)=>u-v);
}

function clippedLine(a:Builder,first:Point2,last:Point2,inside:number,outside:number){
  const dx=last[0]-first[0],dy=last[1]-first[1],gap=.004/Math.hypot(dx,dy);
  const cuts=radiusCrossings(first,last,[inside,outside]);
  for(let i=1;i<cuts.length;i++){
    const lower=cuts[i-1],upper=cuts[i],mid=(lower+upper)*.5;
    if(!inBand(Math.hypot(first[0]+dx*mid,first[1]+dy*mid),inside,outside))continue;
    const lo=lower+(lower>0?gap:0),hi=upper-(upper<1?gap:0);
    if(lo>=hi)continue;
    a.rod([first[0]+dx*lo,first[1]+dy*lo,.049],[first[0]+dx*hi,first[1]+dy*hi,.049],.0115,'skyStreak',.0115,8);
  }
}

function constellation(a:Builder,inside:number,outside:number){
  for(const [i,j] of connections)clippedLine(a,majorStars[i],majorStars[j],inside,outside);
  majorStars.forEach((p,i)=>{
    if(!inBand(radius(p),inside,outside))return;
    const anchor=i===0||i===6;
    if(anchor){
      a.cyl(...p,.046,.064,.065,.013,'skyRim',24,Math.PI/2);
      a.torus(...p,.055,.058,.005,'skyBezel');
    }
    foilStar(a,...p,anchor?.051:i===3?.044:.040,.062,anchor?'skySirius':'skyStreak');
  });
}

function engraving(a:Builder,r:number,count:number){
  for(let i=0;i<count;i++){
    const long=i%4===0;
    a.rod([...polar(r-(long?.024:.014),i*tau/count),.041],[...polar(r-.003,i*tau/count),.041],long?.0037:.0027,'skyBezel',long?.0037:.0027,5);
  }
}

function ringAssembly(a:Builder,r:SkyRing){
  const first=a.parts.length;
  atlasBand(a,r.inside,r.outside);
  a.mesh(new a.T.TorusGeometry(r.outside-.004,.005,6,96),'skyBezel',0,0,.030);
  constellation(a,r.inside,r.outside);
  const radius=(r.inside+r.outside)/2;
  const points=[-.137,-.10,0,.10,.137].map((offset,i):XYZ=>{
    const [x,y]=polar(radius,r.grip+offset);return [x,y,i===0||i===4?.050:.101];
  });
  for(const [foot,shoulder] of [[0,1],[4,3]]){
    const p=points[foot];
    a.cyl(p[0],p[1],.049,.031,.035,.025,'skyBezel',12,Math.PI/2);
    a.rod(p,points[shoulder],.015,'skyBezel',.019,8);
    a.rod(points[shoulder],points[2],.017,'skyIvory',.022,10);
    a.ball(...points[shoulder],.021,.021,.021,'skyBezel',8);
  }
  const rotation=new a.T.Matrix4().makeRotationZ(r.start*step);
  for(let i=first;i<a.parts.length;i++)a.parts[i].m.premultiply(rotation);
}

function surround(a:Builder){
  a.cyl(0,0,-.035,1.207,1.207,.111,'skyRim',64,Math.PI/2);
  barrel(a,pivot,normal,[[-.085,1.125],[-.083,1.220],[-.070,1.258],[-.039,1.276],[-.012,1.267],[.008,1.239],[.023,1.235],[.031,1.212],[.028,1.193]],'skyBezel',72);
  a.torus(0,0,.033,1.183,.013,'skyBezel');
  const hub=chartRings[0].inside,rim=chartRings[chartRings.length-1].outside;
  atlasBand(a,rim,plateRadius);constellation(a,rim,plateRadius);
  atlasBand(a,0,hub);constellation(a,0,hub);
  a.torus(0,0,.030,hub-.004,.005,'skyBezel');
  engraving(a,1.165,64);
  for(let i=0;i<12;i++){
    const [x,y]=polar(1.226,(i+.5)*tau/12);
    pin(a,x,y,.040,.016,'skyStreak','skyRim',i+.13);
  }
  for(const sign of [-1,1]){
    a.box(sign*.431,-1.267,-.01,.090,.338,.18,'skyWalnut');
    a.box(sign*.423,-1.339,.065,.046,.174,.061,'skyBezel');
  }
  a.box(0,-1.39,-.09,.86,.071,.55,'skyWalnut');
  a.box(0,-1.424,.026,.91,.030,.271,'skyBezel');
  for(const x of [-.286,.286])a.box(x,-1.353,.046,.028,.023,.54,'skyBezel');
}

function drawer(a:Builder){
  a.box(0,-1.344,-.080,.751,.022,.461,'skyWalnut');
  for(const side of [-1,1]){
    a.box(side*.373,-1.310,-.079,.024,.088,.469,'skyWalnut');
    a.box(side*.286,-1.363,-.088,.040,.018,.508,'skySteel');
    a.rod([side*.333,-1.329,.111],[side*.374,-1.329,.111],.032,'skyBezel',.031,12);
  }
}

function sextantLeaf(a:Builder){
  const arch:Point2[]=[[-.333,.022],[.333,.022],[.353,.076],[.337,.178],[.280,.267],[.178,.334],[.074,.361],[0,.367],[-.074,.361],[-.178,.334],[-.280,.267],[-.337,.178],[-.353,.076]];
  solid(a,arch,-.019,.034,'skyBezel');
  const lining:Point2[]=arch.map(([x,y])=>[x*.956,.174+(y-.174)*.899]);
  solid(a,lining,.016,.008,'skyVelour');
  const recess:Point2[]=[[-.282,.071],[.279,.071],[.290,.102],[.279,.227],[.244,.269],[-.232,.269],[-.280,.223],[-.297,.108]];
  solid(a,recess,.0248,.005,'skyNightFelt');
  const arc=(angle:number,r:number):XYZ=>[Math.sin(angle)*r*.915,-.117+Math.cos(angle)*r,.027];
  const sweep=Array.from({length:31},(_,i)=>arc(-.845+i*.0563,.467));
  ribbon(a,sweep,.004,'skySilver',6);
  for(let i=-9;i<=9;i++){
    const angle=i*.089;
    a.rod(arc(angle,.46),arc(angle,i%3===0?.438:.448),i%3===0?.0034:.0022,'skySilver',undefined,5);
  }
  foilStar(a,0,.307,.021,.029,'skySirius',false);
  for(const side of [-1,1])a.rod([side*.251,0,0],[side*.337,0,0],.028,'skySilver',.028,12);
  keyHooks(a,sextantStand.key,chapterKeyLength.observatory,sextantStand.roll,'skySteel');
}

function lip(a:Builder){
  a.box(0,-1.281,.155,.820,.217,.044,'skyWalnut');
  a.box(0,-1.279,.181,.737,.159,.019,'skyBezel');
  a.box(0,-1.279,.194,.704,.128,.010,'skyRim');
  for(const s of [-1,1])pin(a,s*.349,-1.277,.194,.014,'skyBezel','skyRim',.4);
  for(const s of [-1,1])a.rod([s*.12,-1.272,.196],[s*.114,-1.286,.238],.015,'skyBezel',.013,8);
  a.rod([-.116,-1.286,.238],[.116,-1.286,.238],.019,'skyBezel',.019,10);
}

function skyHint(read:ReadControl){
  const ring=fromRim.find(r=>read(r.id)!==0);
  if(!ring)return null;
  const current=read(ring.id);
  return {id:ring.id,target:(current+(current<detents/2?-1:1)+detents)%detents};
}

function testChart(read:ReadControl):DiagnosticRun{
  const path=[6,5,4,3,2,1,0,3];
  const line:XYZ[]=[[majorStars[6][0],majorStars[6][1],.092]];
  trace:for(let i=1;i<path.length;i++){
    const first=majorStars[path[i-1]],last=majorStars[path[i]];
    const dx=last[0]-first[0],dy=last[1]-first[1],stops=radiusCrossings(first,last,ringEdges);
    for(let n=1;n<stops.length;n++){
      const end=stops[n],mid=(stops[n-1]+end)*.5;
      const at=Math.hypot(first[0]+dx*mid,first[1]+dy*mid);
      const ring=chartRings.find(r=>inBand(at,r.inside,r.outside));
      if(ring&&read(ring.id)!==0)break trace;
      line.push([first[0]+end*dx,first[1]+end*dy,.092]);
    }
  }
  const distances=[0];
  for(let i=1;i<line.length;i++)distances.push(distances[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));
  const length=distances[distances.length-1],travel=.88;
  return {duration:1.75,sample:elapsed=>{
    const d=length*ease(elapsed,0,travel);
    let j=1;while(j<line.length-1&&distances[j]<d)j++;
    const a=line[j-1],b=line[j]??a,t=(d-distances[j-1])/Math.max(.00001,(distances[j]??0)-distances[j-1]);
    return {point:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]],stage:elapsed>=travel?'stop':'travel'};
  }};
}

const ringControls:Control[]=chartRings.map(r=>{
  const radius=(r.inside+r.outside)/2,[x,y]=polar(radius,r.grip+r.start*step);
  return {id:r.id,label:r.label,point:[x,y,.101],min:0,max:detents-1,start:r.start,goal:0,axis:normal,step,wrap:true,pivot,radius,tapStep:1,continuousDial:true,voice:'wheel'};
});

export const starChart:HouseObject={
  id:'starchart',room:'observatory',revision:'ursa-major-four-rings',
  name:['Звёздная карта','The star chart'],
  goal:['Поворачивайте кольца, чтобы собрать Медведицу и соединить Ковш между неподвижными звёздами.','Turn the rings to piece together the bear and join the Dipper between the fixed stars.'],
  hint:skyHint,diagnose:testChart,
  success:['Большая Медведица сложилась. Штифт отпустил ящик.','The Dipper is whole. The pin has released the drawer.'],
  working:['Штифт опускается в прорезь.','The pin drops into the notch.'],
  origin:chartCenter,eye:[-.12,.23,1.86],look:[0,-.10,.026],width:2.82,height:3.05,
  controls:ringControls,latches:true,completionSeconds:2.28,voice:'wheel',pickup:{point:accessKey,radius:.205},
  rewardView:{eye:[.19,-.93,1.80],look:accessKey,width:.88,height:.68,reveal:{from:.24,to:.84}},
  installation:{
    walkway:[[0,.03,2.21],chartSpace([1.18,-1.22,-.83]),chartSpace([2.85,-1.74,-1.31]),chartSpace(onOpticalAxis(eyepieceDistance-eyeRelief))],
    stations:[
      {id:'planisphere',label:['Карта','Star chart'],eye:[0,.03,2.21],look:[0,-.11,.04],fov:70,minHorizontalFov:63,controls:chartRings.map(r=>r.id)},
      {id:'eyepiece',label:['Окуляр','Telescope eyepiece'],eye:chartSpace(onOpticalAxis(eyepieceDistance-eyeRelief)),look:chartSpace(onOpticalAxis(6)),fov:40,minHorizontalFov:29,controls:[]}
    ]
  },
  practical:{point:[-.235,-.90,.76],power:.27,color:[.84,.85,1]},
  build(k){
    const a=k.a;paint(a);
    k.part('support',()=>surround(a));
    for(const r of chartRings)k.part(r.id,()=>ringAssembly(a,r));
    k.part('sightGlint',()=>{
      foilStar(a,0,0,.042,0,'skyTest',false);
      a.torus(0,0,.001,.058,.004,'skyIvory');
    });
    k.part('dropPin',()=>{
      a.box(0,-1.082,.073,.061,.205,.037,'skyStreak');
      a.cyl(0,-1.103,.079,.046,.036,.042,'skyBezel',12);
      a.cyl(0,-1.012,.074,.049,.048,.015,'skyRim',14);
    });
    k.part('keyTray',()=>drawer(a));k.part('trayLip',()=>lip(a));
    k.part('keyStand',()=>onStand(a,sextantStand,()=>sextantLeaf(a)));
    k.part('keyImpression',()=>onStand(a,sextantStand,()=>keyContact(a,sextantStand.key,chapterKeyLength.observatory,sextantStand.roll,.031,'#15192c')));
    k.part('reward-key',()=>onStand(a,sextantStand,()=>drawWardKey(a,sextantStand.key,chapterKeyLength.observatory,sextantStand.roll)));
  },
  pose(p){
    const sample=p.diagnostic;
    p.visible('sightGlint',!!sample);
    if(sample)p.shift('sightGlint',...sample.point);
    const pull=ease(p.phase,.18,.63),fold=ease(p.phase,.21,.64);
    p.shift('dropPin',0,-.113*ease(p.phase,.02,.24),0);
    p.shift('keyTray',0,0,sextantStand.travel*pull);
    p.shift('trayLip',0,-.136*fold,sextantStand.travel*pull);
    tiltStand(p,sextantStand,pull,ease(p.phase,.44,.88));
    const issued=p.phase>.20;
    p.visible('keyStand',issued);
    p.visible('reward-key',issued&&!p.keyTaken);p.visible('keyImpression',issued&&!p.keyTaken);
  }
};
