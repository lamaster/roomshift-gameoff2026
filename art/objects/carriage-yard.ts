import {LatheGeometry,MathUtils,Matrix4,Vector2,Vector3} from 'three';
import type {Builder} from '../../src/geometry';
import type {Control,HouseObject,Pose,ReadControl,XYZ} from '../../src/objects/types';
import {carriagePalette} from '../carriage-house';
import {place,ribbon,solid,tau,type Point2} from '../era-craft';
import {gardenCanSet,gardenControls,gardenHint,gardenSolved,gardenValidValues,plantCarts,railSize} from './garden-rails';
import {drawWardKey} from './ward-key';

const pitch=1.50,side=railSize*pitch*.5,railTop=.085,dockOverrun=.67;
const iron='coachIron',timber='coachTimber',brass='coachBrass',shine='coachLip',wine='coachWine',steel='coachRail',leather='coachHarness',cushion='coachCushion';
const models=[
  {id:'coupe',label:['Бордовое купе','Claret brougham'],height:1.91,paint:wine},
  {id:'dogcart',label:['Двуколка','Dogcart'],height:1.07,paint:'coachBuff'},
  {id:'brake',label:['Прогулочный брейк','Wagonette'],height:1.25,paint:'coachNavy'},
  {id:'dray',label:['Багажная фура','Luggage dray'],height:1.20,paint:'coachBody'},
  {id:'gig',label:['Кабриолет','Hooded gig'],height:1.43,paint:'coachBuff'},
  {id:'parcelvan',label:['Почтовая фура','Parcels van'],height:1.58,paint:'coachNavy'},
  {id:'landau',label:['Открытое ландо','Landau'],height:1.40,paint:'coachCushion'}
] as const;
type Car=typeof fleet[number];
const fleet=plantCarts.map((track,i)=>({...models[i],track,goal:gardenControls[i].goal}));
const byId=new Map<string,number>(fleet.map((car,i)=>[car.id,i]));
const byTrack=new Map(fleet.map(car=>[car.track.id,car.id]));
const puzzleRead=(read:ReadControl):ReadControl=>track=>read(byTrack.get(track)!);
const centre=(car:Car,at=car.track.start):XYZ=>{
  const across=(car.track.lane-(railSize-1)/2)*pitch;
  const along=(at+car.track.length*.5-railSize*.5)*pitch;
  return car.track.axis==='x'?[along,0,across]:[across,0,along];
};
const direction=(car:Car):XYZ=>car.track.axis==='x'?[1,0,0]:[0,0,1];
const controls:Control[]=fleet.map(car=>{
  const [x,,z]=centre(car);
  return {id:car.id,label:[...car.label],point:[x,car.height,z],min:0,max:railSize-car.track.length,start:car.track.start,goal:car.goal,axis:direction(car),step:pitch,voice:'wheel'};
});

function firstMove(read:ReadControl){
  const move=gardenHint(puzzleRead(read));
  return move?{id:byTrack.get(move.id)!,target:move.target}:null;
}
function railFloor(a:Builder){
  const tracks=new Set<string>();
  for(const car of fleet){
    const index=car.track.axis+'/'+car.track.lane;if(tracks.has(index))continue;tracks.add(index);
    const xAxis=car.track.axis==='x',keyLine=car.id==='coupe';
    const mark=(car.track.lane-(railSize-1)*.5)*pitch,extra=keyLine?1.40:0;
    for(const shoulder of [-1,1]){
      const offset=mark+.536*shoulder,mid=extra*.5,span=side*2+extra,level=xAxis?.003:0;
      const x=xAxis?mid:offset,z=xAxis?offset:mid;
      a.box(x,.020+level,z,xAxis?span:.103,.027,xAxis?.103:span,'coachSlot');
      a.box(x,.042+level,z,xAxis?span:.052,.023,xAxis?.052:span,keyLine?brass:steel);
      a.box(x,.062+level,z,xAxis?span:.025,.022,xAxis?.025:span,keyLine?shine:steel);
      if(!keyLine||shoulder<0){
        const ends=keyLine?[-1]:[-1,1];
        for(const end of ends){
          const along=end*(side+.049);a.box(xAxis?along:offset,.099,xAxis?offset:along,xAxis?.095:.13,.108,xAxis?.13:.095,iron);
        }
      }
    }
  }
  a.box(.50,.026,0,side*2+1.0,.021,.059,iron);
  for(const u of [-1,1])a.box(0,.021,u*(side+.105),side*2+.22,.02,.061,timber);
  a.box(-side-.10,.021,0,.061,.02,side*2+.25,timber);
  for(const x of [-2.82,-1.17,.39,1.99,3.26]){
    a.box(x,.027,side+.22,.23,.032,.062,brass);
    for(const d of [-.079,.079])a.cyl(x+d,.048,side+.22,.012,.012,.009,iron,7);
  }
}

function arch(a:Builder){
  const x=side+.63,span=2.10,capHeight=2.20;
  place(a,[x,0,0],-Math.PI/2,()=>{
    for(const sign of [-1,1]){
      const u=sign*span/2;
      a.box(u,.99,0,.13,1.98,.14,iron);
      a.box(u,.11,0,.25,.22,.25,'coachLimestone');
      a.box(u,1.84,0,.205,.08,.20,brass);
      a.box(u,.38,0,.15,.045,.164,brass);
      a.box(u,1.0,sign*.005,.042,1.40,.176,timber);
    }
    const profile:Point2[]=[];
    for(let j=0;j<=20;j++){const t=Math.PI*j/20;profile.push([Math.cos(t)*(span*.5+.079),1.89+Math.sin(t)*.552]);}
    for(let j=20;j>=0;j--){const t=Math.PI*j/20;profile.push([Math.cos(t)*(span*.5-.058),1.89+Math.sin(t)*.422]);}
    solid(a,profile,-.081,.16,iron);
    const trim:XYZ[]=Array.from({length:17},(_,i)=>{const t=Math.PI*i/16;return [Math.cos(t)*(span*.5+.004),1.89+Math.sin(t)*.489,.089];});
    ribbon(a,trim,.017,brass,6);
    a.torus(0,capHeight+.110,.104,.100,.032,shine,0,0,Math.PI*.92,Math.PI*1.70);
    for(const s of [-1,1]){
      a.box(s*.78,.225,-.39,.10,.45,.10,timber);a.box(s*.78,.225,-1.01,.10,.45,.10,timber);
      a.box(s*.78,.439,-.70,.102,.06,.79,brass);
    }
    a.box(0,.048,-.72,1.53,.079,1.02,'woodgrain');
    for(const z of [-.34,-.57,-.80,-1.02])a.box(0,.094,z,1.57,.012,.017,brass);
  });
}

const felloe=new LatheGeometry([[.84,-.51],[.91,-.65],[.983,-.48],[.983,.48],[.91,.65],[.84,.51],[.84,-.51]].map(p=>new Vector2(p[0],p[1])),22);
const tyre=new LatheGeometry([[.977,-.51],[.998,-.49],[1.01,-.24],[1.01,.26],[.998,.49],[.977,.51],[.977,-.51]].map(p=>new Vector2(p[0],p[1])),22);
const dual=(car:Car)=>car.id==='dogcart'||car.id==='gig';
const axles=(car:Car)=>dual(car)?[{offset:-.018,radius:.49}]:[{offset:-.783,radius:.425},{offset:.832,radius:.368}];
function wheelPair(a:Builder,offset:number,r:number,paint:string){
  const y=railTop+r;
  a.rod([offset,y,-.584],[offset,y,.584],.043,iron,.043,8);
  for(const s of [-1,1]){
    const z=s*.537;
    a.mesh(felloe,paint,offset,y,z,Math.PI/2,0,0,r,.12,r);
    a.mesh(tyre,'coachWheel',offset,y,z,Math.PI/2,0,0,r,.12,r);
    for(let i=0;i<6;i++){
      const t=Math.PI*(i+.18)/6,dx=Math.cos(t)*r*.86,dy=Math.sin(t)*r*.86;
      a.rod([offset-dx,y-dy,z],[offset+dx,y+dy,z],.018,timber,.018,6);
    }
    a.cyl(offset,y,z,.085,.085,.164,brass,10,Math.PI/2);
    a.ball(offset,y,z+s*.087,.059,.059,.028,shine,8);
  }
}

function underframe(a:Builder,car:Car){
  const small=dual(car),front=small?.40:1.03;
  for(const side of [-1,1]){
    const z=side*.362;
    a.box((front-.99)/2,.51,z,front+.99,.096,.084,timber);
    for(const axle of axles(car)){
      const springY=railTop+axle.radius+.086;
      for(const layer of [0,.026]){
        const x=axle.offset;
        ribbon(a,[[x-.306,springY+.072,z],[x-.18,springY+.024,z],[x,springY+layer,z],[x+.18,springY+.024,z],[x+.306,springY+.072,z]],.018,iron,6);
      }
      a.box(axle.offset,springY-.023,z,.090,.147,.084,brass);
    }
  }
  for(const x of [-.78,.39])a.box(x,.53,0,.094,.072,.791,iron);
}

const tub:Point2[]=[[-1.12,.72],[-1.02,.59],[-.72,.547],[.08,.547],[.54,.642],[.86,.815],[.99,.98],[.92,1.036],[.49,.886],[.13,.762],[-.74,.776],[-1.077,.875]];
function drivingSeat(a:Builder,x:number,y:number,paint:string){
  a.box(x,y-.061,0,.38,.072,.77,paint);
  a.box(x,y,0,.357,.065,.746,cushion);
  a.box(x-.170,y+.110,0,.066,.161,.729,cushion,0,0,.14);
  for(const s of [-1,1]){
    a.rod([x-.10,y+.020,s*.383],[x-.095,y+.139,s*.383],.019,brass,.019,6);
    a.rod([x-.106,y+.137,s*.383],[x+.108,y+.119,s*.383],.019,brass,.019,6);
  }
}
function sideStep(a:Builder){
  for(const x of [-.50,.10])a.rod([x,.606,.34],[x-.034,.378,.57],.025,iron,.025,6);
  a.box(-.22,.365,.583,.83,.058,.190,iron);
  for(const x of [-.48,-.30,-.12,.06])a.box(x,.399,.584,.026,.009,.154,brass);
}
function coachLamp(a:Builder,x:number,y:number,z:number){
  a.rod([x,y-.16,z*.82],[x,y-.11,z],.022,brass,.022,7);
  a.cyl(x,y-.087,z,.094,.050,.084,iron,6);
  a.cyl(x,y+.012,z,.094,.068,.141,'coachLamp',6);
  a.cyl(x,y+.107,z,.031,.111,.060,iron,6);
}
function coupe(a:Builder){
  solid(a,tub,-.415,.830,wine);
  const waist:Point2[]=[[-1.10,1.10],[-1.12,.80],[-.986,.664],[-.666,.623],[.158,.628],[.367,.777],[.429,1.095]];
  solid(a,waist,-.445,.89,wine);
  a.box(-.345,1.05,0,1.513,.065,.907,brass);
  for(const z of [-.449,.449]){
    for(const [x,y,angle,length] of [[-1.047,1.364,-.14,.636],[.348,1.366,.119,.648]]){
      a.box(x,y,z,.074,length,.071,wine,0,0,angle);
    }
    a.box(-.30,1.625,z,1.38,.061,.071,wine);
    ribbon(a,[[-1.08,.85,z],[-.935,.725,z],[-.62,.689,z],[.075,.698,z],[.208,.752,z]],.012,shine,6);
  }
  a.box(-.328,1.056,-.452,.058,.98,.042,wine);
  a.box(-.822,1.078,0,.297,.11,.771,cushion);
  a.box(-.949,1.243,0,.085,.239,.78,cushion,0,0,.20);
  a.box(.18,1.003,-.396,.11,.194,.062,'coachPaper');
  const cap:Point2[]=[[-1.18,1.594],[-1.174,1.697],[-1.043,1.765],[-.722,1.817],[-.27,1.838],[.088,1.815],[.321,1.762],[.485,1.666],[.467,1.609],[-.19,1.659],[-.72,1.655]];
  solid(a,cap,-.497,.994,'coachWheel');
  for(const z of [-.504,.504])ribbon(a,[[-1.173,1.614,z],[-.72,1.664,z],[-.26,1.672,z],[.459,1.622,z]],.015,brass,7);
  a.box(.848,.826,0,.48,.094,.79,wine);drivingSeat(a,.701,.993,wine);
  for(const z of [-.40,.40]){
    a.rod([.921,.85,z],[1.208,.658,z],.032,iron,.033,7);
    coachLamp(a,.362,1.367,z*1.28);
  }
  a.box(1.14,.668,0,.234,.062,.828,timber);sideStep(a);
}

const hinge=[-.71,0,.468] as XYZ;
function coupeDoor(a:Builder){
  const lower:Point2[]=[[-.71,.962],[-.65,.762],[-.09,.755],[.004,.851],[.016,1.18],[-.704,1.18]];
  solid(a,lower,.453,.042,wine);
  a.box(-.354,1.171,.481,.768,.047,.049,brass);
  for(const x of [-.692,-.004])a.box(x,1.392,.472,.038,.436,.048,wine);
  a.box(-.349,1.591,.474,.718,.044,.046,wine);
  a.box(-.345,.949,.504,.575,.183,.016,'coachCushion');
  a.rod([-.140,1.110,.519],[-.040,1.110,.519],.019,shine,.019,8);
  for(const y of [.835,1.095])a.cyl(hinge[0],y,.481,.034,.034,.082,brass,8);
}
function baggage(a:Builder,x:number,y:number,z:number,w:number,h:number,d:number,material:string){
  a.box(x,y+h*.47,z,w,h*.89,d,material);
  const cap:Point2[]=[[x-w*.51,y+h*.869],[x-w*.51,y+h*.942],[x-w*.40,y+h*1.014],[x+w*.40,y+h*1.014],[x+w*.51,y+h*.942],[x+w*.51,y+h*.869]];
  solid(a,cap,z-d*.51,d*1.02,material);
  for(const s of [-1,1]){
    const strap=x+s*w*.321;
    a.box(strap,y+h*.505,z,.034,h*1.013,d*1.021,leather);
    a.box(strap,y+h*.55,z+d*.526,.065,.067,.016,brass);
  }
  a.box(x,y+h*.542,z+d*.512,w*.22,.027,.034,iron);
}
function parcelVan(a:Builder){
  a.box(-.25,.671,0,1.90,.135,.91,'coachBody');
  for(const z of [-.433,.433]){
    a.box(-.295,1.081,z,1.60,.777,.05,'coachNavy');
    for(const x of [-1.04,-.55,.00,.46])a.box(x,1.072,z*1.073,.044,.732,.029,brass);
    a.box(-.29,1.392,z*1.071,1.49,.042,.025,'coachPaper');
  }
  for(const x of [-1.064,.470])a.box(x,1.062,0,.065,.747,.874,'coachBody');
  const roof:Point2[]=[[-1.16,1.451],[-1.145,1.525],[-.911,1.592],[.324,1.599],[.563,1.525],[.571,1.456]];
  solid(a,roof,-.48,.96,'coachWheel');
  drivingSeat(a,.835,.97,'coachBuff');
}
function openCart(a:Builder,car:Car){
  const style=car.id,body=car.paint,small=dual(car);
  if(style==='parcelvan'){parcelVan(a);return;}
  if(small){
    const profile:Point2[]=[[-.79,.636],[-.665,.552],[.307,.539],[.65,.714],[.595,.901],[-.681,.971],[-.781,.853]];
    solid(a,profile,-.402,.804,body);
    for(const s of [-1,1]){
      const z=s*.421;
      ribbon(a,[[-.75,.876,z],[-.658,.924,z],[.559,.86,z]],.020,brass,6);
      ribbon(a,[[.36,.605,s*.35],[.72,.508,s*.33],[1.17,.426,s*.30],[1.374,.471,s*.293]],.030,timber,7);
      a.rod([1.18,.431,s*.30],[1.377,.472,s*.293],.034,leather,.029,7);
      a.rod([.69,.51,s*.29],[.93,.26,s*.29],.019,iron,.021,6);
    }
    a.rod([.922,.256,-.31],[.922,.256,.31],.029,iron,.029,8);
    drivingSeat(a,-.014,.987,body);
    if(style==='gig'){
      const cover:Point2[]=[[-.672,.94],[-.726,1.14],[-.695,1.306],[-.614,1.415],[-.467,1.483],[-.258,1.50],[-.132,1.461],[-.163,1.404],[-.399,1.409],[-.52,1.279],[-.527,1.042]];
      solid(a,cover,-.425,.85,'coachWheel');
      for(const z of [-.432,.432])for(const x of [-.628,-.46,-.294])a.rod([-.427,1.015,z],[x,1.403,z],.015,brass,.016,6);
    }else baggage(a,-.511,.87,0,.444,.302,.683,'coachBody');
    return;
  }
  a.box(-.016,.639,0,2.32,.109,.883,'woodgrain');
  for(const z of [-.460,.460]){
    const sill:Point2[]=[[-1.18,.608],[-.918,.552],[.811,.55],[1.143,.663],[1.159,.773],[.91,.738],[-1.15,.745]];
    solid(a,sill,z-.024,.048,body);
    a.box(.01,.735,z,2.29,.025,.065,brass);
  }
  if(style==='dray'){
    baggage(a,-.74,.704,-.003,.697,.508,.733,'coachBuff');
    baggage(a,.021,.704,.001,.705,.362,.735,'coachBody');
    baggage(a,.037,1.072,-.084,.535,.216,.488,'coachPaper');
    drivingSeat(a,.856,.850,body);
    for(const x of [-1.09,-.39,.49])for(const z of [-.447,.447])a.box(x,.895,z,.047,.428,.046,iron);
  }else if(style==='brake'){
    for(const z of [-.323,.323]){
      a.box(-.264,.941,z,1.50,.088,.245,'coachCushion');
      a.box(-.264,1.081,z*1.33,1.50,.213,.058,body,Math.sign(z)*.11);
      for(const x of [-.875,.344])a.box(x,.818,z,.068,.183,.122,timber);
      a.rod([-.991,1.231,z*1.34],[.435,1.231,z*1.34],.021,brass,.021,7);
    }
    drivingSeat(a,.836,1.028,body);
  }else{
    const silhouette:Point2[]=[[-1.19,.762],[-1.012,.619],[-.787,.598],[-.38,.642],[.22,.681],[.73,.642],[1.124,.795],[1.143,1.029],[.844,1.079],[.524,.912],[.213,.832],[-.287,.831],[-.637,.927],[-.919,1.115],[-1.139,1.04]];
    solid(a,silhouette,-.44,.88,body);
    for(const x of [-.692,.631])drivingSeat(a,x,.997,body);
    for(const s of [-1,1]){
      const z=s*.446;
      for(let j=0;j<3;j++)a.rod([-.74,1.113,z],[-1.00+j*.105,1.317-j*.049,z],.016,brass,.016,6);
    }
    baggage(a,-.995,1.063,0,.374,.217,.834,'coachWheel');
  }
}

const gatePivot:XYZ=[side+.63,.84,-.99];
function gateArm(a:Builder){
  const [x,y,z]=gatePivot;
  a.box(x,y,z+.82,.087,.123,2.30,wine);
  for(const band of [.20,.55,1.02,1.43,1.84])a.box(x,y,z+band,.094,.131,.18,'coachPaper');
  a.box(x,y-.014,z-.228,.140,.225,.335,iron);
  a.cyl(x,y,z,.102,.102,.171,brass,10,0,0,Math.PI/2);
}
function trackProbe(a:Builder){
  a.box(0,.134,0,.311,.094,.169,brass);
  for(const x of [-.109,.109])a.cyl(x,.088,0,.063,.063,.183,iron,8,Math.PI/2);
  a.rod([-.045,.154,0],[.075,.47,0],.020,shine,.018,6);
  solid(a,[[.019,.394],[.056,.492],[.246,.45],[.184,.410]],-.018,.036,'coachWine');
}
const hero=fleet[0],heroHome=centre(hero);
const exitCentre=centre(hero,railSize-hero.track.length);
const trayTravel=.64,nearZ=.16;
const keyPoint:XYZ=[exitCentre[0]+dockOverrun-.23,1.123,nearZ+trayTravel];
const hingePoint=new Vector3(heroHome[0]+hinge[0],hinge[1],heroHome[2]+hinge[2]);
const carriageWheels=fleet.flatMap(car=>{
  const home=centre(car);
  return axles(car).map(({offset,radius},i)=>({
    car,name:car.id+':axle'+i,radius,
    pivot:new Vector3(home[0]+(car.track.axis==='x'?offset:0),railTop+radius,home[2]+(car.track.axis==='z'?offset:0))
  }));
});
const m=new Matrix4(),after=new Vector3(),displacement=new Vector3();
function translateAround(p:Pose,part:string,pivot:Vector3,delta:Vector3){
  after.copy(pivot).applyMatrix4(m).negate().add(pivot).add(delta);
  m.setPosition(after);p.matrix(part,m);
}
function animation(p:Pose){
  const rolled=MathUtils.smootherstep(p.phase,.025,.53)*dockOverrun;
  const open=MathUtils.smootherstep(p.phase,.36,.80);
  const drawer=MathUtils.smootherstep(p.phase,.65,.98)*trayTravel;
  const heroTravel=(p.shown(hero.id)-hero.track.start)*pitch+rolled;
  p.turn('gate-arm',gatePivot,[1,0,0],-1.470*MathUtils.smootherstep(p.phase,0,.33));
  const probe=p.diagnostic;
  p.shift('track-probe',probe?probe.point[0]:heroHome[0]+heroTravel+.82,0,0);
  p.shift(hero.id,heroTravel,0,0);
  for(const wheel of carriageWheels){
    const car=wheel.car;
    const travel=(p.shown(car.id)-car.track.start)*pitch+(car===hero?rolled:0);
    if(car.track.axis==='x'){
      m.makeRotationZ(-travel/wheel.radius);
      displacement.set(travel,0,0);
    }else{
      m.makeRotationX(travel/wheel.radius);
      displacement.set(0,0,travel);
    }
    translateAround(p,wheel.name,wheel.pivot,displacement);
  }
  m.makeRotationY(-1.56*open);
  translateAround(p,'coupe:door',hingePoint,displacement.set(heroTravel,0,0));
  p.shift('coupe:tray',heroTravel,0,drawer);
  p.shift('reward-key',heroTravel,0,drawer);
  p.visible('reward-key',!p.keyTaken);
}

function obstructionAt(read:ReadControl,position:number){
  for(const car of fleet.slice(1)){
    const start=read(car.id),track=car.track;
    if(track.axis==='z'&&track.lane===position&&start<=hero.track.lane&&start+track.length>hero.track.lane)return car;
    if(track.axis==='x'&&track.lane===hero.track.lane&&start<=position&&start+track.length>position)return car;
  }
}
const cameraEye:XYZ=[.12,7.76,5.17],cameraLook:XYZ=[.18,.56,.25];
export const carriageYard:HouseObject={
  id:'carriageyard',revision:'carriage-yard-01',room:'coachhouse',
  name:['Каретный сарай','The carriage house'],
  goal:['Освободите путь бордовому купе до погрузочных ворот.','Clear a path for the claret carriage to reach the loading gate.'],
  success:['Дверца купе открыта.','The carriage door is open.'],
  origin:[.12,-5.987,-.902],eye:cameraEye,look:cameraLook,width:8.7,height:6.65,
  controls,slidingRails:true,latches:true,voice:'wheel',completionSeconds:1.8,
  installation:{
    stations:[{id:'gallery',label:['Смотровая галерея','Viewing gallery'],eye:cameraEye,look:cameraLook,fov:57,minHorizontalFov:64,controls:controls.map(c=>c.id)}],
    arrivalView:{eye:[3.41,3.1,2.60],look:keyPoint,fov:46}
  },
  pickup:{point:keyPoint,radius:.44,carrier:hero.id},
  canSet(id,from,to,read){
    const index=byId.get(id);
    return index!==undefined&&gardenCanSet(fleet[index].track.id,from,to,puzzleRead(read));
  },
  validValues:read=>gardenValidValues(puzzleRead(read)),
  isSolved:read=>gardenSolved(puzzleRead(read)),
  hint:firstMove,
  diagnose(read){
    const at=read(hero.id),start=centre(hero,at);
    const nose=Math.min(start[0]+1.28,side);
    let stop=side+.37;
    for(let cell=at+hero.track.length;cell<railSize;cell++){
      if(obstructionAt(read,cell)){stop=(cell-railSize*.5)*pitch+.12;break;}
    }
    return {duration:1.35,sample(elapsed){
      const advance=MathUtils.smootherstep(elapsed,0,.66),returning=MathUtils.smootherstep(elapsed,1.02,1.35);
      return {point:[MathUtils.lerp(nose-.46,stop,advance*(1-returning)),.45,0],stage:elapsed<.68?'travel':'stop'};
    }};
  },
  build({a,part}){
    carriagePalette(a);
    part('support',()=>{railFloor(a);arch(a);});
    part('gate-arm',()=>gateArm(a));
    part('track-probe',()=>trackProbe(a));
    for(const car of fleet){
      const home=centre(car),yaw=car.track.axis==='x'?0:-Math.PI/2;
      part(car.id,()=>place(a,home,yaw,()=>{
        underframe(a,car);
        if(car===hero)coupe(a);
        else openCart(a,car);
      }));
      for(const [index,axle] of axles(car).entries()){
        part(car.id+':axle'+index,()=>place(a,home,yaw,()=>wheelPair(a,axle.offset,axle.radius,car.paint)));
      }
    }
    part('coupe:door',()=>place(a,heroHome,0,()=>coupeDoor(a)));
    part('coupe:tray',()=>place(a,heroHome,0,()=>{
      a.box(-.23,1.047,nearZ,.727,.051,.597,brass);
      a.box(-.23,1.079,nearZ,.694,.021,.564,cushion);
      for(const sign of [-1,1])a.box(-.23+sign*.354,1.105,nearZ,.021,.063,.584,brass);
      a.box(-.23,1.100,nearZ+.284,.727,.059,.030,brass);
      a.box(-.23,1.105,nearZ+.304,.327,.029,.022,shine);
    }));
    part('reward-key',()=>{
      const start=a.parts.length;
      drawWardKey(a,[0,0,0],.55,-.11);
      const mount=new Matrix4().makeRotationX(-Math.PI/2+.105).setPosition(heroHome[0]-.23,1.123,nearZ);
      for(let i=start;i<a.parts.length;i++)a.parts[i].m.premultiply(mount);
    });
  },
  pose:animation
};
