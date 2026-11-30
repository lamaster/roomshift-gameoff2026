import type {Builder} from '../../src/geometry';
import type {HouseObject,ReadControl,Words,XYZ} from '../../src/objects/types';
import {finish,solid,tau} from '../era-craft';
import {chapterKeyLength,drawWardKey} from './ward-key';

const waterline=.81,division=.314;
const cast='meterCast',edge='meterEdge',brass='meterBrass',ivory='meterPorcelain',dark='meterRecess',red='meterWheel';
const liquid='meterWater',meniscus='meterSurface',copper='meterCopper',silver='meterSteel';
const sizes=[{id:'Small',x:-.90,capacity:3},{id:'Large',x:.60,capacity:5}] as const;
type Reservoir=typeof sizes[number];
type Valve='fillSmall'|'fillLarge'|'toLarge'|'toSmall'|'drainSmall'|'drainLarge';
type Position=[number,number];
type Move={id:string;target?:number};
const yFull=(tank:Reservoir)=>waterline+tank.capacity*division;
const fittings:{id:Valve;point:XYZ;label:Words;tone:number}[]=[
  {id:'fillSmall',point:[-.90,yFull(sizes[0])+.292,.42],label:['Наполнить малый бак','Fill the small tank'],tone:329.63},
  {id:'fillLarge',point:[.60,yFull(sizes[1])+.292,.42],label:['Наполнить большой бак','Fill the large tank'],tone:261.63},
  {id:'toLarge',point:[-.16,1.49,.45],label:['Перекачать из малого бака в большой','Pump from the small tank to the large tank'],tone:293.66},
  {id:'toSmall',point:[-.16,1.02,.45],label:['Перекачать из большого бака в малый','Pump from the large tank to the small tank'],tone:246.94},
  {id:'drainSmall',point:[-.90,.445,.46],label:['Опорожнить малый бак','Drain the small tank'],tone:174.61},
  {id:'drainLarge',point:[.60,.445,.46],label:['Опорожнить большой бак','Drain the large tank'],tone:146.83}
];
const valveIds=fittings.map(f=>f.id);
const pack=(v:number[])=>v[0]*6+v[1];

function pour(state:number[],valve:Valve):Position|null{
  const [s,l]=state;
  switch(valve){
    case 'fillSmall':return s<3?[3,l]:null;
    case 'fillLarge':return l<5?[s,5]:null;
    case 'drainSmall':return s?[0,l]:null;
    case 'drainLarge':return l?[s,0]:null;
    case 'toSmall':{
      const amount=Math.min(3-s,l);return amount?[s+amount,l-amount]:null;
    }
    case 'toLarge':{
      const amount=Math.min(s,5-l);return amount?[s-amount,l+amount]:null;
    }
  }
}

function measureSolutions(){
  const start:Position=[0,0],queue=[start],incoming=new Map<number,{from:number;valve:Valve}[]>();
  incoming.set(pack(start),[]);
  const winners:number[]=[];
  for(let i=0;i<queue.length;i++){
    const pair=queue[i],from=pack(pair);
    if(pair[1]===4){winners.push(from);continue;}
    for(const valve of valveIds){
      const next=pour(pair,valve);
      if(!next)continue;
      const to=pack(next);
      if(!incoming.has(to)){queue.push(next);incoming.set(to,[]);}
      incoming.get(to)!.push({from,valve});
    }
  }
  const routes=new Map<number,Valve|null>();
  for(const goal of winners)routes.set(goal,null);
  for(let i=0;i<winners.length;i++){
    for(const {from,valve} of incoming.get(winners[i])!){
      if(!routes.has(from)){routes.set(from,valve);winners.push(from);}
    }
  }
  return routes;
}

const routes=measureSolutions();
const readBoth=(read:ReadControl):Position=>[read('small'),read('large')];
function valid(state:number[]){
  return state.length===2&&Number.isInteger(state[0])&&Number.isInteger(state[1])&&state[0]>=0&&state[0]<=3&&state[1]>=0&&state[1]<=5&&routes.has(pack(state));
}
const keyX=1.54;
const targetY=waterline+4*division;
const keyRest:XYZ=[keyX,waterline,.185],keyOffer:XYZ=[keyX,targetY,.305];
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const eased=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};

function surfaces(a:Builder){
  finish(a,cast,'#374052',.50,.52,.035);
  finish(a,edge,'#596077',.48,.40,.055);
  finish(a,brass,'#deb472',.66,.35,.14);
  finish(a,copper,'#ad684e',.53,.40,.065);
  finish(a,red,'#99384c',.38,.40,.08);
  finish(a,dark,'#242535',.28,.62,.025);
  finish(a,ivory,'#f3e4c6',.17,.47,.18);
  finish(a,silver,'#aeb5c1',.58,.35,.11);
  finish(a,liquid,'#346caa',.32,.29,.21);
  finish(a,meniscus,'#91cee9',.44,.23,.34);
  finish(a,'meterTarget','#f3b95e',.65,.32,.29);
  finish(a,'meterStone','#9d8a83',.02,.91,.025);
}

function pipe(a:Builder,points:XYZ[],r:number,material:string){
  for(let i=1;i<points.length;i++){
    a.rod(points[i-1],points[i],r,material,r,10);
    if(i+1<points.length)a.ball(...points[i],r*1.04,r*1.04,r*1.04,material,7);
  }
}
function ironRing(a:Builder,x:number,y:number,z:number,radius:number,thickness:number,material:string,horizontal=false){
  const ring=new a.T.TorusGeometry(radius,thickness,5,radius>.25?24:20);
  a.add(ring,material,new a.T.Matrix4().makeRotationX(horizontal?Math.PI/2:0).setPosition(x,y,z));
}
function wallBadge(a:Builder,x:number,y:number,z:number,r:number,mat:string){
  a.cyl(x,y,z,r,r,.032,mat,18,Math.PI/2);
}
function bolt(a:Builder,x:number,y:number,z:number){
  a.cyl(x,y,z,.022,.022,.025,brass,6,Math.PI/2);
}
function arrow(a:Builder,x:number,y:number,z:number,angle:number,scale:number,material:string){
  const c=Math.cos(angle),s=Math.sin(angle);
  const shape:[number,number][]=([[.98,0],[-.04,.77],[-.04,.31],[-.91,.31],[-.91,-.31],[-.04,-.31],[-.04,-.77]] as const)
    .map(([u,v])=>[x+(u*c-v*s)*scale,y+(u*s+v*c)*scale]);
  solid(a,shape,z,.014,material);
}
function frame(a:Builder){
  a.box(.23,.085,-.05,3.72,.17,1.03,'meterStone');
  a.box(.23,.181,-.05,3.63,.075,.96,cast);
  for(const x of [-1.33,-.50,.18,.99,1.78]){
    a.box(x,.315,-.21,.079,.22,.47,cast);
    a.box(x,.212,-.17,.18,.045,.57,edge);
  }
  for(const z of [-.36,.12])a.box(.18,.413,z,3.44,.077,.072,edge);
  for(const x of [-1.30,.96]){
    a.box(x,1.64,-.39,.079,2.46,.079,cast);
    a.rod([x,.28,-.39],[x,.71,-.15],.031,edge,.031,7);
  }
  a.box(-.17,2.82,-.39,2.36,.075,.095,cast);
  const back:XYZ=[.62,2.91,-.749];
  pipe(a,[back,[.62,2.91,-.36],[-.90,2.91,-.36]],.060,copper);
  a.cyl(.62,2.91,-.748,.091,.090,.076,brass,12);
  for(const x of [-.74,-.28,.29])a.rod([x-.019,2.91,-.36],[x+.019,2.91,-.36],.074,brass,.074,10);
  for(const tank of sizes){
    const x=tank.x,h=yFull(tank);
    pipe(a,[[x,2.91,-.36],[x,h+.292,-.36],[x,h+.292,.055],[x,h+.115,.055]],.053,copper);
    a.cyl(x,h+.107,.055,.075,.078,.064,brass,14);
    a.rod([x,h+.292,-.025],[x,h+.292,.398],.050,brass,.050,10);
    pipe(a,[[x,.696,0],[x,.448,0],[x,.448,.19],[x,.322,.19]],.057,copper);
    a.cyl(x,.327,.19,.079,.082,.057,brass,10);
    a.rod([x,.445,.10],[x,.445,.416],.051,brass,.049,10);
    a.box(x,.227,.225,.45,.029,.30,dark);
    for(let i=-2;i<=2;i++)a.box(x+i*.077,.252,.225,.022,.019,.275,edge);
  }
  for(const y of [1.49,1.02]){
    pipe(a,[[-.53,y,.04],[-.33,y,.04],[-.27,y,.17],[.006,y,.17],[.10,y,.04],[.25,y,.04]],.052,copper);
    a.rod([-.16,y,.14],[-.16,y,.408],.068,edge,.064,10);
  }
  a.box(-.15,1.26,-.022,.23,.67,.27,cast);
  a.cyl(-.15,.93,-.022,.124,.107,.12,brass,12);
}

function reservoir(a:Builder,tank:Reservoir){
  const x=tank.x,h=tank.capacity*division,top=waterline+h,r=.389;
  a.lathe(x,.391,0,[[0,0],[.22,0],[.245,.037],[.191,.071],[.123,.117],[.132,.168],[.339,.239],[.382,.264],[.368,.309],[0,.309]],cast,20);
  a.cyl(x,waterline-.064,0,r,.371,.137,copper,22);
  const opening=1.03;
  const shell=new a.T.CylinderGeometry(r,r,h,24,1,true,opening,tau-2*opening);
  a.add(shell,cast,new a.T.Matrix4().makeTranslation(x,waterline+h*.5,0));
  const interior=new a.T.CylinderGeometry(r-.019,r-.019,h-.006,24,1,true,opening,tau-2*opening);
  const metal=finish(a,'meterInner','#626a7c',.42,.51,.065);metal.side=a.T.DoubleSide;
  a.add(interior,metal,new a.T.Matrix4().makeTranslation(x,waterline+h*.5,0));
  for(const level of [waterline-.015,top+.013]){
    ironRing(a,x,level,0,r,.029,brass,true);
    ironRing(a,x,level+(level>waterline?.045:-.041),0,r-.006,.026,edge,true);
  }
  for(const sign of [-1,1]){
    const railX=x+sign*Math.sin(opening)*r,railZ=Math.cos(opening)*r;
    a.rod([railX,waterline-.008,railZ],[railX,top+.015,railZ],.023,brass,.023,8);
    const glintX=x+sign*(.287),glintZ=.254;
    a.rod([glintX,waterline+.025,glintZ],[glintX,top-.025,glintZ],.007,silver,.007,6);
    for(let j=1;j<tank.capacity;j++)bolt(a,railX+sign*.032,waterline+j*division,railZ-.016);
  }
  const scaleX=x-.205;
  a.box(scaleX,waterline+h*.5,.331,.073,h+.026,.023,dark);
  for(let n=0;n<=tank.capacity;n++){
    const y=waterline+n*division,marked=tank.id==='Large'&&n===4;
    a.box(scaleX+.020,y,.354,marked?.17:.105,marked?.034:.024,.018,marked?brass:ivory);
    if(n<tank.capacity)a.box(scaleX-.006,y+division*.5,.353,.050,.013,.016,silver);
  }
  if(tank.id==='Large'){
    a.box(x+.075,targetY,.380,.338,.010,.012,'meterTarget');
    arrow(a,x-.161,targetY,.372,0,.078,'meterTarget');
    arrow(a,x+.287,targetY,.256,Math.PI,.078,'meterTarget');
    a.box(x+.517,targetY,.086,.37,.035,.040,brass);
    ironRing(a,x,top-.052,0,r+.006,.010,copper,true);
  }
}
function wetBody(a:Builder,tank:Reservoir){
  const h=tank.capacity*division;
  a.cyl(tank.x,waterline+h*.5,0,.359,.359,h,liquid,23);
}
function wetSurface(a:Builder,tank:Reservoir){
  const x=tank.x;
  a.cyl(x,waterline+.005,0,.36,.359,.014,meniscus,23);
  ironRing(a,x,waterline+.011,0,.332,.007,liquid,true);
}
function gate(a:Builder){
  a.box(keyX,1.50,-.16,.69,2.19,.137,cast);
  for(const sign of [-1,1]){
    a.box(keyX+sign*.338,1.50,.028,.049,2.19,.44,edge);
    a.rod([keyX+sign*.24,.478,.05],[keyX+sign*.24,2.54,.05],.017,brass,.017,8);
  }
  a.box(keyX,.407,.03,.73,.084,.49,edge);
  a.box(keyX,2.60,.03,.75,.086,.49,cast);
  const portHalf=.142,bottom=targetY-portHalf,upper=targetY+portHalf;
  a.box(keyX,(.449+bottom)*.5,.267,.679,bottom-.449,.078,edge);
  a.box(keyX,(upper+2.565)*.5,.267,.679,2.565-upper,.078,edge);
  for(const y of [bottom-.023,upper+.024])a.box(keyX,y,.314,.707,.040,.048,brass);
  for(const sign of [-1,1]){
    a.box(keyX+sign*.341,targetY,.312,.039,.338,.051,brass);
    for(const y of [.545,1.38,2.47])bolt(a,keyX+sign*.28,y,.320);
  }
  const escutcheon=bottom-.20;
  wallBadge(a,keyX,escutcheon,.318,.102,brass);
  wallBadge(a,keyX,escutcheon+.016,.338,.029,dark);
  solid(a,[[keyX-.012,escutcheon],[keyX+.012,escutcheon],[keyX+.026,escutcheon-.043],[keyX-.025,escutcheon-.043]],.352,.009,dark);
  const x=.974;
  a.rod([x,.49,-.19],[x,2.76,-.19],.036,brass,.036,10);
  a.rod([x-.076,.54,-.19],[x+.072,.54,-.19],.049,edge,.049,9);
}
function floatAndRack(a:Builder){
  a.ball(.60,waterline+.012,.008,.123,.063,.115,copper,12);
  a.rod([.60,waterline+.032,.008],[.60,waterline+.13,.008],.017,silver,.017,8);
  pipe(a,[[.60,waterline+.13,.008],[.60,waterline+.13,-.19],[1.08,waterline+.13,-.19],[1.08,waterline+.13,.054],[keyX,waterline+.13,.054]],.018,brass);
  a.cyl(.974,waterline+.13,-.19,.062,.062,.090,copper,12);
  a.box(keyX,waterline-.09,.105,.58,.038,.241,red);
  a.box(keyX-.148,waterline-.063,.165,.041,.071,.053,brass);
  a.box(keyX+.135,waterline-.063,.165,.041,.071,.053,brass);
}
function valveFace(a:Builder,id:Valve,point:XYZ){
  const [x,y,z]=point,transfer=id.startsWith('to'),fill=id.startsWith('fill');
  const r=transfer?.156:.148;
  a.cyl(x,y,z-.052,r*.68,r*.76,.069,brass,12,Math.PI/2);
  ironRing(a,x,y,z,r,.024,transfer?red:fill?brass:edge);
  for(let n=0;n<4;n++){
    const u=tau*(n+.5)/4,dx=Math.cos(u),dy=Math.sin(u);
    a.rod([x+.064*dx,y+.064*dy,z+.016],[x+(r-.011)*dx,y+(r-.011)*dy,z],.013,silver,.016,7);
  }
  wallBadge(a,x,y,z+.019,.090,transfer?red:fill?cast:dark);
  const front=z+.039;
  if(transfer){arrow(a,x,y,front,id==='toLarge'?0:Math.PI,.066,ivory);return;}
  if(fill){
    const pts:[number,number][]=[[0,.069],[.018,.037],[.040,.007],[.043,-.015],[.034,-.039],[.015,-.052],[-.011,-.054],[-.033,-.043],[-.043,-.020],[-.040,-.001],[-.017,.036]];
    solid(a,pts.map(([u,v])=>[x+u,y+v]),front,.014,meniscus);
  }else{
    arrow(a,x,y+.008,front,-Math.PI/2,.047,ivory);
    pipe(a,[[x-.054,y-.034,front+.008],[x-.054,y-.058,front+.008],[x+.054,y-.058,front+.008],[x+.054,y-.034,front+.008]],.006,ivory);
  }
}

export const measuringTanks:HouseObject={
  id:'measuringtanks',room:'engine',revision:'feedwater-measures-1',latches:true,
  name:['Мерные баки','Measuring tanks'],
  goal:['Наберите четыре деления в большом баке. Капля наполняет бак, нижний вентиль сливает его, стрелки перекачивают воду между баками.','Bring the large tank to the brass fourth mark. The upper wheels fill, the lower wheels drain and the arrows pump between tanks.'],
  success:['Ключ доступен в боковом лючке.','Take the key through the service hatch.'],
  working:['Поплавок поднял ключ к защёлке.','The float has brought the key to the hatch.'],
  origin:[-1.72,-5.988,4.87],yaw:Math.PI,eye:[.14,1.88,4.16],look:[.20,1.51,.09],width:3.93,height:3.13,
  voice:'water',completionSeconds:1.38,pickup:{point:keyOffer,radius:.235},
  practical:{point:[.36,2.84,.85],color:[1,.81,.61],power:.38},
  controls:sizes.map(t=>({id:t.id.toLowerCase(),label:t.id==='Small'?['Малый уровень','Small tank level']:['Большой уровень','Large tank level'],point:[t.x,waterline,.30],min:0,max:t.capacity,start:0,goal:t.id==='Small'?3:4,axis:[0,1,0],step:0})),
  isSolved:read=>read('large')===4,
  validValues:read=>valid(readBoth(read)),
  instrument:{
    handles:fittings.map(f=>({id:f.id,kind:'tap',part:f.id,label:f.label,point:()=>f.point,tone:f.tone})),
    apply(values,move:Move){
      const fitting=fittings.find(f=>f.id===move.id);
      if(!fitting||!valid(values)||values[1]===4)return null;
      return pour(values,fitting.id);
    },
    next(values){
      const valve=valid(values)?routes.get(pack(values)):null;
      return valve?{id:valve}:null;
    }
  },
  build({a,part}){
    surfaces(a);
    part('support',()=>{frame(a);for(const tank of sizes)reservoir(a,tank);gate(a);});
    for(const tank of sizes){
      part('water'+tank.id,()=>wetBody(a,tank));
      part('surface'+tank.id,()=>wetSurface(a,tank));
      const spout=yFull(tank)+.09;
      part('inlet'+tank.id,()=>a.rod([tank.x,spout-1,.055],[tank.x,spout,.055],.017,meniscus,.025,8));
      part('outlet'+tank.id,()=>a.rod([tank.x,.249,.19],[tank.x,.306,.19],.017,meniscus,.023,8));
    }
    for(const f of fittings)part(f.id,()=>valveFace(a,f.id,f.point));
    for(const [id,y] of [['toLarge',1.49],['toSmall',1.02]] as const){
      part('pulse'+id,()=>a.ball(-.16,y-.108,.253,.024,.016,.018,meniscus,7));
    }
    part('rack',()=>floatAndRack(a));
    part('shutter',()=>{
      a.box(keyX,targetY,.238,.657,.29,.041,cast);
      for(const dy of [-.076,0,.076])a.box(keyX,targetY+dy,.265,.39,.016,.021,silver);
    });
    part('reward-key',()=>drawWardKey(a,keyRest,chapterKeyLength.engine,-.11));
  },
  pose(p){
    const stroke=p.act,fall=stroke?clamp(stroke.t/.55):1,active=!!stroke&&fall<1;
    for(const tank of sizes){
      const level=p.shown(tank.id.toLowerCase()),fraction=clamp(level/tank.capacity),rise=fraction*tank.capacity*division;
      p.scale('water'+tank.id,[tank.x,waterline,0],[1,Math.max(.001,fraction),1]);
      p.visible('water'+tank.id,fraction>.004);
      p.shift('surface'+tank.id,0,rise,0);p.visible('surface'+tank.id,fraction>.004);
      const spout=yFull(tank)+.09;
      p.scale('inlet'+tank.id,[tank.x,spout,.055],[1,Math.max(.015,spout-waterline-rise),1]);
      p.visible('inlet'+tank.id,active&&stroke?.id==='fill'+tank.id);
      p.visible('outlet'+tank.id,active&&stroke?.id==='drain'+tank.id);
    }
    for(const valve of fittings){
      const spin=active&&stroke?.id===valve.id?Math.sin(Math.PI*fall)*.60:0;
      p.turn(valve.id,valve.point,[0,0,1],spin*(valve.id==='toSmall'?-1:1));
    }
    for(const id of ['toSmall','toLarge']){
      const sign=id==='toLarge'?1:-1;
      p.visible('pulse'+id,active&&stroke?.id===id);
      p.shift('pulse'+id,(fall-.5)*.51*sign,0,0);
    }
    const height=p.shown('large')*division,open=eased((p.phase-.15)/.62);
    p.shift('rack',0,height,0);p.shift('shutter',0,.341*open,0);
    p.shift('reward-key',0,height,.120*open);p.visible('reward-key',!p.keyTaken);
  }
};
