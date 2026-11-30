import {TorusGeometry} from 'three';
import type {Builder} from '../../src/geometry';
import type {HouseObject,InstrumentMove,ReadControl,Words,XYZ} from '../../src/objects/types';
import {finish,ribbon,solid,tau,type Point2} from '../era-craft';
import {screw} from './cabinet-craft';
import {makeChainRig} from './chain-rig';
import {chapterKeyLength,drawWardKey} from './ward-key';

const columns=6,rows=5;
const cell=(x:number,y:number)=>columns*y+x;
const start=cell(0,1),outlet=cell(5,1);
const branches:Point2[][]=[
  [[0,1],[1,1],[1,2],[2,2],[2,3],[3,3],[3,2],[4,2],[4,1],[5,1]],
  [[1,1],[1,0],[2,0],[2,1]],
  [[1,2],[0,2],[0,3],[1,3]],
  [[2,3],[2,4],[3,4],[4,4],[4,3]],
  [[3,2],[3,1],[3,0],[4,0],[5,0]],
  [[4,2],[5,2],[5,3],[5,4]]
];
const neighbors=Array.from({length:columns*rows},()=>[] as number[]);
for(const branch of branches){
  for(let i=1;i<branch.length;i++){
    const from=cell(...branch[i-1]),to=cell(...branch[i]);
    neighbors[from].push(to);neighbors[to].push(from);
  }
}
const grooveRoutes=neighbors.map((_,destination)=>{
  const directions=new Map<number,number>([[destination,destination]]),frontier=[destination];
  for(let i=0;i<frontier.length;i++){
    const node=frontier[i];
    for(const previous of neighbors[node]){
      if(directions.has(previous))continue;
      directions.set(previous,node);
      frontier.push(previous);
    }
  }
  return directions;
});
const homeward=grooveRoutes[outlet];

const spacingX=.251,spacingY=.218,centerY=1.51,plateZ=.168,handleZ=.291;
const point=(x:number,y:number,z=handleZ):XYZ=>[(x-2.5)*spacingX,centerY+(y-2)*spacingY,z];
const nodePoint=(node:number,z=handleZ)=>point(node%columns,Math.floor(node/columns),z);
const readNode=(r:ReadControl)=>cell(r('column'),r('row'));
const pull:XYZ=[-.475,.705,.257];
const pivot:XYZ=[.854,0,.044];
const keyAt:XYZ=[-.11,1.47,-.264];
const anchor:XYZ=[-.953,1.994,.306];
const restingStud:XYZ=[-.881,.157,.360];
const releaseRadius=.096,channelRadius=.036;
const linkCount=22,chainLength=1.955;
const body='propCabinetLacquer',mahogany='propCabinetCherry',shadow='propCabinetShade',brass='propCabinetBrass',burnish='propCabinetBevel';
const blued='propCabinetSteel',silver='propCabinetSilver',garnet='propCabinetGarnet',ivory='propCabinetIvory';
const stateNames=['column','row','released','opened'] as const;

function valid(read:ReadControl){
  const x=read('column'),y=read('row'),released=read('released'),opened=read('opened');
  const node=cell(x,y);
  return Number.isInteger(x)&&x>=0&&x<columns&&Number.isInteger(y)&&y>=0&&y<rows&&homeward.has(node)
    &&released===Number(node===outlet)&&(opened===0||opened===1&&released===1);
}
function next(values:number[]):InstrumentMove|null{
  const [x,y,released,opened]=values;
  if(opened)return null;
  if(released)return {id:'grip',target:1};
  const target=homeward.get(cell(x,y));
  return target===undefined?null:{id:'stud',target};
}
function operate(values:number[],move:InstrumentMove){
  const [x,y,released,opened]=values;
  if(opened)return null;
  if(move.id==='grip')return released&&(move.target===undefined||move.target===1)?[x,y,1,1]:null;
  if(move.id!=='stud'||released||!neighbors[cell(x,y)]?.includes(move.target))return null;
  return [move.target%columns,Math.floor(move.target/columns),Number(move.target===outlet),0];
}

function corridorOutline(radius:number,socket:number){
  const points:Point2[]=[];
  const polar=(p:XYZ,angle:number,r:number):Point2=>[p[0]+r*Math.cos(angle),p[1]+r*Math.sin(angle)];
  function arc(p:XYZ,begin:number,sweep:number,r:number){
    const steps=Math.max(3,Math.ceil(Math.abs(sweep)*6));
    for(let j=0;j<=steps;j++)points.push(polar(p,begin+sweep*j/steps,r));
  }
  const first=neighbors[start][0];
  let from=start,node=first;
  do{
    const p=nodePoint(node),previous=nodePoint(from);
    const inAngle=Math.atan2(p[1]-previous[1],p[0]-previous[0]);
    const reverse=inAngle+Math.PI;
    let next=from,best=Infinity;
    for(const candidate of neighbors[node]){
      if(candidate===from)continue;
      const q=nodePoint(candidate),angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
      const clockwise=(reverse-angle+2*tau)%tau;
      if(clockwise<best){best=clockwise;next=candidate;}
    }
    if(next===from){
      if(node===outlet){
        const angle=Math.PI-Math.asin(radius/socket);
        arc(p,inAngle+angle,-2*angle,socket);
      }else arc(p,inAngle+Math.PI/2,-Math.PI,radius);
    }else{
      const q=nodePoint(next),outAngle=Math.atan2(q[1]-p[1],q[0]-p[0]);
      const turn=Math.atan2(Math.sin(outAngle-inAngle),Math.cos(outAngle-inAngle));
      if(turn<-.1)arc(p,inAngle+Math.PI/2,turn,radius);
      else if(turn>.1){
        points.push([p[0]-radius*(Math.sin(inAngle)+Math.sin(outAngle)),p[1]+radius*(Math.cos(inAngle)+Math.cos(outAngle))]);
      }
    }
    from=node;node=next;
  }while(from!==start||node!==first);
  return points;
}
function cartouche(x:number,y:number,w:number,h:number,r:number,n=4):Point2[]{
  const points:Point2[]=[];
  for(let q=0;q<4;q++){
    const a=q*Math.PI/2;
    const cx=x+(q===0||q===3?1:-1)*(w*.5-r),cy=y+(q<2?1:-1)*(h*.5-r);
    for(let i=0;i<=n;i++){const t=a+i*Math.PI/(2*n);points.push([cx+r*Math.cos(t),cy+r*Math.sin(t)]);}
  }
  return points;
}
function hardware(a:Builder){
  finish(a,body,'#67404a',.08,.56);
  finish(a,mahogany,'#805655',.09,.53);
  finish(a,shadow,'#362b39',.10,.70);
  finish(a,brass,'#bd945e',.52,.56,.055);
  finish(a,burnish,'#ebc58a',.64,.35,.14);
  finish(a,blued,'#303648',.29,.66,.032);
  finish(a,silver,'#b8b1a8',.65,.42,.08);
  finish(a,garnet,'#9f404c',.29,.36,.10);
  finish(a,ivory,'#e2ccac',.14,.51,.13);
}
function mask(a:Builder,x:number,y:number,z:number,s:number,smile:boolean){
  const points:Point2[]=[[-.45,.23],[-.42,.44],[-.24,.48],[0,.39],[.24,.48],[.42,.44],[.45,.23],[.36,-.12],[.19,-.38],[0,-.47],[-.19,-.38],[-.36,-.12]];
  const ring=(pts:Point2[])=>pts.map(([u,v])=>[x+u*s,y+v*s] as Point2);
  const eyes=[-.21,.21].map(u=>ring([[u-.11,.17],[u-.06,.24],[u+.05,.25],[u+.10,.18],[u+.03,.135],[u-.05,.134]]));
  const mouth=smile?[[-.21,-.11],[0,-.17],[.21,-.11],[.12,-.245],[0,-.28],[-.12,-.245]]:[[-.20,-.22],[-.08,-.105],[.06,-.10],[.20,-.20],[.06,-.17],[-.08,-.18]];
  solid(a,ring(points),z,.023,brass,[...eyes,ring(mouth as Point2[])]);
  a.ball(x,y+.044*s,z+.021,.045*s,.117*s,.040*s,burnish,8);
}
function wardrobe(a:Builder){
  for(const x of [-.85,.85])for(const z of [-.43,.02]){
    a.lathe(x,0,z,[[.085,.025],[.096,.039],[.09,.062],[.051,.085],[.082,.125],[.071,.190]],body,12);
  }
  for(const [y,w,h,d,mat] of [[.185,2.04,.12,.66,body],[.262,2.015,.047,.638,brass],[.312,1.944,.068,.605,mahogany],
      [2.533,1.992,.099,.63,mahogany],[2.600,2.055,.035,.668,brass],[2.660,2.13,.091,.72,body]] as const)a.box(0,y,-.195,w,h,d,mat);
  for(const x of [-.913,.913]){
    a.box(x,1.417,-.201,.164,2.17,.57,'woodgrain');
    a.box(x,1.415,.091,.146,2.18,.058,mahogany);
    a.lathe(x,.374,.13,[[.072,0],[.08,.035],[.060,.078],[.046,.131],[.051,.23],[.050,1.79],[.039,1.87],[.072,1.94],[.079,2.03]],body,10);
    for(const y of [.452,.58,2.235,2.334])a.cyl(x,y,.133,.063,.064,.023,brass,12);
  }
  a.box(0,1.417,-.482,1.86,2.22,.093,'woodgrain');
  a.box(0,1.419,-.419,1.68,2.04,.048,shadow);
  solid(a,cartouche(0,1.47,1.35,1.19,.18),-.387,.036,brass);
  solid(a,cartouche(0,1.47,1.30,1.14,.16),-.349,.016,'stageVelvet');
  const bowX=keyAt[0]-.331*chapterKeyLength.theatre*Math.cos(1.15),bowY=keyAt[1]+.331*chapterKeyLength.theatre*Math.sin(1.15);
  a.cyl(bowX,bowY+.039,-.325,.050,.045,.021,brass,16,Math.PI/2);
  ribbon(a,[[bowX,bowY+.039,-.321],[bowX,bowY+.010,-.273],[bowX,bowY+.021,-.235],[bowX,bowY+.041,-.234]],.0095,burnish,8);
  for(const y of [.812,2.17])a.box(0,y,-.198,1.669,.043,.436,mahogany);
  for(const [x,y,z,w] of [[-.45,.863,-.215,.42],[-.38,.922,-.196,.37],[.390,2.221,-.220,.37]]){
    a.cyl(x,y,z,.030,.030,w,ivory,10,0,0,Math.PI/2);
    a.cyl(x+.045,y,z,.033,.033,.032,garnet,10,0,0,Math.PI/2);
  }
  for(const y of [.59,2.18]){
    for(const d of [-.073,.073])a.cyl(pivot[0],y+d,pivot[2],.032,.032,.078,brass,16);
  }
  for(const y of [-.058,.058])screw(a,[anchor[0],anchor[1]+y,.200],.015,silver,.23);
  solid(a,cartouche(anchor[0],anchor[1],.15,.217,.043),.131,.043,brass);
  a.rod([anchor[0],anchor[1],.169],[anchor[0],anchor[1],anchor[2]-.026],.037,brass,.026,12);
  a.torus(anchor[0],anchor[1],anchor[2]-.017,.040,.012,silver);
  for(const s of [-1,1]){
    ribbon(a,[[s*.19,2.57,.193],[s*.27,2.60,.193],[s*.38,2.652,.193],[s*.65,2.64,.193],[s*.76,2.613,.193]],.013,brass,7);
    mask(a,s*.105,2.645,.167,.245,s>0);
  }
}
function mazeDoor(a:Builder){
  const doorCenter=.002;
  a.box(doorCenter,1.422,.024,1.71,2.122,.080,'woodgrain');
  a.box(0,1.51,.079,1.68,1.422,.052,shadow);
  solid(a,cartouche(0,centerY,1.604,1.315,.078),.108,.028,blued);
  solid(a,cartouche(0,centerY,1.589,1.302,.075),.138,.021,burnish,[corridorOutline(channelRadius,releaseRadius)]);
  solid(a,cartouche(0,centerY,1.568,1.283,.070),.159,.014,brass,[corridorOutline(channelRadius+.008,releaseRadius+.009)]);
  const goal=nodePoint(outlet),gap=.72;
  a.torus(goal[0],goal[1],plateZ+.009,releaseRadius+.010,.008,burnish,0,0,Math.PI+gap/2,tau-gap);
  for(const y of [centerY-.569,centerY+.569])for(const x of [-.731,.731])screw(a,[x,y,.182],.023,silver,x+y);
  for(const x of [-.84,.84])a.box(x,1.43,.077,.021,2.084,.041,brass);
  for(const y of [.400,.824,2.208,2.439])a.box(0,y,.081,1.645,.029,.037,mahogany);
  for(const s of [-1,1]){
    const x=s*.42;
    solid(a,cartouche(x,2.318,.677,.160,.042),.076,.031,mahogany);
    a.box(x,2.32,.109,.50,.014,.013,brass);
  }
  solid(a,cartouche(.20,.589,.826,.275,.065),.074,.032,mahogany);
  for(const s of [-1,1])ribbon(a,[[.20+s*.13,.64,.115],[.20+s*.18,.60,.115],[.20+s*.265,.60,.115],[.20+s*.30,.627,.115]],.010,brass,7);
  for(const y of [.59,2.18]){
    a.cyl(pivot[0],y,pivot[2],.034,.035,.073,burnish,16);
    solid(a,[[.84,y-.033],[.839,y+.033],[.75,y+.025],[.7,y],[.75,y-.025]],.075,.012,brass);
    screw(a,[.763,y,.091],.010,blued,.37);
  }
}
function doorGrip(a:Builder){
  solid(a,cartouche(pull[0],pull[1]-.010,.277,.139,.055),.082,.033,brass);
  for(const s of [-1,1]){
    const x=pull[0]+s*.081;
    a.rod([x,pull[1],.11],[x,pull[1],.197],.023,burnish,.020,12);
  }
  a.rod([pull[0]-.106,pull[1],.201],[pull[0]+.106,pull[1],.201],.028,brass,.028,12);
  a.torus(pull[0],pull[1]-.026,pull[2]-.047,.062,.012,burnish,.38);
}
function button(a:Builder){
  a.cyl(0,0,-.131,.065,.065,.042,blued,18,Math.PI/2);
  a.cyl(0,0,-.080,.022,.025,.095,silver,12,Math.PI/2);
  a.cyl(0,0,-.024,.080,.071,.024,burnish,22,Math.PI/2);
  a.ball(0,0,-.003,.065,.065,.036,garnet,12);
  a.cyl(0,0,.025,.026,.022,.012,ivory,14,Math.PI/2);
  a.torus(0,-.052,.012,.024,.008,silver,0,.16);
}

const poseChainPanel=makeChainRig({readNode,nodePoint,outlet,restingStud,pivot,anchor,linkCount,chainLength});
const studName:Words=['Ползунок цепочки','Chain stud'];
const gripName:Words=['Ручка реквизиторского шкафа','Prop cupboard handle'];
const knobPoint=(read:ReadControl):XYZ=>read('released')?restingStud:nodePoint(readNode(read));

export const stageChain:HouseObject={
  id:'stagechain',room:'theatre',revision:'brass-chain-maze-1',
  name:['Цепочка реквизитора','The property master’s chain'],
  goal:['Проведите ползунок по прорези в большое круглое отверстие и потяните ручку шкафа.','Guide the stud through the cut groove to the round outlet, then pull the cupboard handle.'],
  success:['Реквизиторский шкаф открыт.','The prop cupboard is open.'],
  working:['Створка шкафа отходит от цепочки.','The cupboard door swings free of its chain.'],
  blocked:()=>['Только по прорези. Дверцу удерживает цепочка.','Follow a cut groove. The chain holds the cupboard closed.'],
  origin:[4.94,-5.992,.563],yaw:-Math.PI/2,eye:[.01,1.74,2.94],look:[-.005,1.48,.08],width:2.39,height:2.18,
  latches:true,voice:'metal',completionSeconds:1.35,pickup:{point:keyAt,radius:.245},
  practical:{point:[-.19,2.19,-.105],color:[1,.71,.49],power:.24},
  controls:stateNames.map((id,i)=>({id,label:i<2?studName:gripName,point:i<2?nodePoint(start):pull,min:0,max:[5,4,1,1][i],
    start:[0,1,0,0][i],goal:[5,1,1,1][i],axis:[0,0,0],step:0})),
  instrument:{
    handles:[
      {id:'stud',part:'stud',kind:'trace',label:studName,point:knobPoint,planeNormal:[0,0,1],targets:read=>
        read('released')?[]:neighbors[readNode(read)].map(value=>({value,point:nodePoint(value)}))},
      {id:'grip',part:'grip',label:gripName,point:()=>pull}
    ],
    next,apply:operate
  },
  validValues:valid,isSolved:r=>r('opened')===1,
  build({a,part}){
    hardware(a);
    part('support',()=>wardrobe(a));
    part('grip:face',()=>mazeDoor(a));
    part('grip',()=>doorGrip(a));
    part('stud',()=>button(a));
    const link=new TorusGeometry(1,.167,5,14);
    for(let i=0;i<linkCount;i++)part('chain-'+i,()=>a.mesh(link,i%2?silver:brass,0,0,0,0,0,0,.032,.060,.040));
    part('reward-key',()=>drawWardKey(a,keyAt,chapterKeyLength.theatre,-1.15));
  },
  pose(p){poseChainPanel(p,grooveRoutes[readNode(p.value)]);}
};
