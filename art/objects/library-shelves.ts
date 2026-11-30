import type {Builder} from '../../src/geometry';
import type {Control,HouseObject,InstrumentHandle,Pose,ReadControl,Words,XYZ} from '../../src/objects/types';
import {finish,ribbon,solid} from '../era-craft';
import {bookFront,bookHeight,bookWidth,folio,prepareBindings,specimen} from './library-bindings';
import {canRemove,familyCount,folioIds,initialSeats,nextShelving,rowDepth,shelfCount,transferBook,validShelving,volumesPerSet} from './shelf-order';
import {buildKeepsake,keepsakeLift,liftX,loadingY,presentedKey,readingLamp} from './library-keepsake';

const bronze='libraryBronze',gold='libraryGold',steel='librarySteel',shadow='libraryShadow';
const front=bookFront+.028,weightX=.627,pulleyX=(liftX+weightX)/2,pulleyY=3.159,wheelRadius=(liftX-weightX)/2;
const slotX=(column:number)=>-.626+column*(bookWidth+.006);
const shelfPitch=.558;
const rowY=(row:number)=>loadingY+(shelfCount-row-1)*shelfPitch;
const seatX=(seat:number)=>slotX(seat%3),seatY=(seat:number)=>rowY(Math.floor(seat/3));
const seatPoint=(seat:number):XYZ=>[seatX(seat),seatY(seat),front];
const restY=loadingY;
const bookLabels:Words[]=[
  ['Цапля','Heron'],['Гербарий','Herbarium'],['Корабль','Ship'],['Лунная моль','Luna moth']
];
const readSeats=(read:ReadControl)=>folioIds.map(read);
const volumes:Control[]=folioIds.map((id,book)=>{
  const series=bookLabels[Math.floor(book/3)];
  return {id,label:[series[0]+' · том '+(book%3+1),series[1]+' · volume '+(book%3+1)],point:seatPoint(book),
    min:0,max:shelfCount*volumesPerSet-1,start:initialSeats[book],goal:book,axis:[1,0,0],step:0,voice:'wood'};
});
const handles:InstrumentHandle[]=volumes.map((book,index)=>({
  id:book.id,label:book.label,kind:'drop',planeNormal:[0,0,1],
  point:read=>seatPoint(read(book.id)),
  available:read=>canRemove(readSeats(read),index),
  acceptsDrop:([x,y],[firstSlot,shelfY])=>Math.abs(y-shelfY)<shelfPitch/2
    &&x>=firstSlot-bookWidth/2&&x<=slotX(volumesPerSet-1)+bookWidth/2,
  targets:read=>{
    const seats=readSeats(read);
    if(!canRemove(seats,index))return [];
    const from=Math.floor(seats[index]/3);
    return Array.from({length:shelfCount},(_,row)=>row).flatMap(row=>{
      const depth=rowDepth(seats,row);
      return row===from||depth===3?[]:[{value:row,point:seatPoint(row*3+depth)}];
    });
  }
}));

function surfaces(a:Builder){
  finish(a,bronze,'#97704e',.54,.51,.07);
  finish(a,gold,'#dfb77b',.60,.37,.16);
  finish(a,steel,'#637189',.41,.51,.06);
  finish(a,shadow,'#302738',.09,.77,.035);
  finish(a,'libraryBack','#3c363f',.12,.71,.065);
  finish(a,'libraryThread','#cdab7e',.17,.58,.06);
  finish(a,'librarySignal','#f6d69a',.34,.44,.40);
  const v=a.canvasMat('libraryPageEdges',130,112,(c,w,h)=>{
    c.fillStyle='#c9ad83';c.fillRect(0,0,w,h);
    for(let i=1;i<h;i+=2){
      c.fillStyle=i%5===0?'#866a53':'#a98e73';c.fillRect(0,i,w,.7);
    }
    c.fillStyle='#dec9a4';c.fillRect(0,0,w,3);
  },{roughness:.91});
  v.userData.glow=.064;
  prepareBindings(a);
}

function pillar(a:Builder,x:number){
  a.box(x,1.70,.048,.143,3.18,.53,'woodgrain');
  a.box(x,1.75,.336,.110,2.70,.077,'walnut');
  for(const dx of [-.034,.034])a.box(x+dx,1.76,.379,.014,2.54,.020,bronze);
  for(const [y,w,h] of [[.14,.240,.16],[.247,.200,.061],[.321,.164,.072],[3.044,.173,.081],[3.110,.221,.053],[3.187,.256,.081]]){
    a.box(x,y,.137,w,h,.46+w*.50,'woodgrain');
  }
}

function bayBoard(a:Builder,row:number){
  const y=rowY(row),floor=y-bookHeight/2-.031;
  a.box(-.444,y,-.067,2.14,.535,.047,'libraryBack');
  a.box(-.481,floor,.199,2.17,.056,.594,'woodgrain');
  a.box(-.488,floor+.003,.508,2.156,.036,.034,bronze);
  a.box(-1.151,y,.121,.608,.489,.438,'woodgrain');
  if(row<familyCount)specimen(a,row,-1.155,y);
  else{
    a.box(-1.155,y,.390,.47,.289,.039,shadow);
    for(const dx of [-.145,0,.145]){
      a.box(-1.155+dx,y-.018,.419,.082,.104,.015,bronze);
      a.box(-1.155+dx,y-.009,.429,.061,.082,.009,shadow);
    }
    a.box(-1.155,y-.098,.431,.373,.013,.019,gold);
  }
  for(let slot=0;slot<3;slot++){
    const x=slotX(slot);
    a.box(x,floor+.035,.180,bookWidth-.038,.015,.44,'libraryBack');
    for(const s of [-1,1])a.box(x+s*(bookWidth/2-.048),y+.007,-.030,.013,.433,.019,bronze);
    a.box(x,y-.189,-.029,bookWidth-.080,.012,.020,bronze);
  }
  for(const z of [.105,.372]){
    a.rod([.413,floor+.020,z],[.943,floor+.020,z],.018,bronze,.018,8);
  }
  for(const x of [.493,.611,.730,.849])a.rod([x,floor+.039,.09],[x,floor+.039,.391],.021,steel,.021,10);
  a.box(.700,floor-.018,.254,.527,.028,.338,'walnut');
}

function crown(a:Builder){
  const shape:[number,number][]=[[-1.607,3.103],[-1.607,3.235],[-1.35,3.275],[-1.03,3.269],[-.75,3.326],[-.52,3.380],[-.33,3.415],[-.098,3.40],[.155,3.338],[.439,3.270],[.623,3.254],[.632,3.103]];
  solid(a,shape,-.135,.492,'woodgrain');
  ribbon(a,shape.slice(1,-1).map(([x,y]):XYZ=>[x,y+.007,.374]),.021,bronze,8);
  a.box(-.47,3.100,.187,2.30,.078,.543,'walnut');
  a.box(-.47,3.075,.458,2.32,.026,.027,gold);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const x=-.37+side*(.143+.139*i),y=3.238-.017*i;
      a.ball(x,y,.373,.079,.015,.015,bronze,8);
      a.rod([x,y,.371],[x+.083*side,y+.031,.372],.009,gold,.006,6);
    }
  }
  a.torus(-.37,3.252,.377,.062,.011,gold);
  a.ball(-.37,3.252,.388,.034,.042,.016,bronze,9);
}

function mainCabinet(a:Builder){
  a.box(0,1.671,-.170,3.34,3.285,.150,'woodgrain');
  for(const x of [-1.620,1.620])pillar(a,x);
  for(const [y,h,d,w] of [[.047,.09,.731,3.43],[.103,.032,.691,3.377],[.261,.047,.624,3.35]]){
    a.box(0,y,.151,w,h,d,'woodgrain');
  }
  a.box(0,.179,.115,3.18,.125,.416,'walnut');
  for(let row=0;row<shelfCount;row++)bayBoard(a,row);
  crown(a);
  for(const x of [.887,1.476]){
    a.rod([x,.381,.042],[x,3.018,.042],.028,steel,.028,10);
    for(const y of [.447,2.973]){
      a.box(x,y,.016,.110,.103,.133,bronze);
      a.cyl(x,y,.087,.025,.025,.015,gold,8,Math.PI/2);
    }
  }
  a.box(1.193,3.119,-.010,.847,.316,.124,shadow);
  a.box(1.199,3.239,.007,.882,.051,.175,'woodgrain');
  a.rod([.851,3.090,.087],[1.474,3.090,.087],.035,bronze,.035);
  a.cyl(pulleyX,pulleyY,.104,wheelRadius+.004,wheelRadius+.004,.064,bronze,18,Math.PI/2);
  a.cyl(pulleyX,pulleyY,.144,wheelRadius-.032,wheelRadius-.032,.026,shadow,20,Math.PI/2);
  a.rod([weightX,.447,-.052],[weightX,pulleyY-.097,-.052],.015,steel,.015,7);
  a.rod([weightX,pulleyY-.13,.005],[weightX,pulleyY,.147],.010,steel,.010,7);
  a.rod([.674,3.025,.240],[.674,3.210,.240],.026,bronze,.026,8);
  a.lathe(.674,3.108,.240,[[.024,0],[.032,.033],[.071,.046],[.096,.104],[.073,.119],[.029,.124]],'lampglass',11);
  a.cyl(.674,3.239,.240,.069,.083,.033,bronze,11);
}

function carrier(a:Builder){
  const y=restY,bed=y-bookHeight/2-.027;
  a.box(liftX,bed,.240,.570,.045,.517,bronze);
  a.box(liftX,bed+.025,.246,.483,.014,.468,'libraryBack');
  for(const x of [liftX-.252,liftX+.251]){
    a.box(x,y+.022,.067,.029,.526,.034,bronze);
    a.box(x,bed-.040,.220,.030,.049,.386,steel);
  }
  a.box(liftX,y+.290,.070,.58,.040,.060,gold);
  a.box(liftX,bed-.050,.473,.528,.060,.040,steel);
  a.rod([liftX,bed-.065,.453],[liftX+.243,y-.053,.092],.021,bronze,.021,8);
  for(const x of [.887,1.476])for(const dy of [-.19,.20])a.cyl(x,y+dy,.087,.049,.049,.048,steel,9,Math.PI/2);
  a.torus(liftX,y+.329,.075,.037,.010,bronze);
}

function pulley(a:Builder){
  a.torus(pulleyX,pulleyY,.179,wheelRadius-.018,.019,gold);
  a.torus(pulleyX,pulleyY,.163,wheelRadius-.077,.009,bronze);
  for(let i=0;i<7;i++){
    const theta=Math.PI*2*i/7;
    a.rod([pulleyX,pulleyY,.174],[pulleyX+(wheelRadius-.024)*Math.cos(theta),pulleyY+(wheelRadius-.024)*Math.sin(theta),.174],.011,gold,.016,7);
  }
  a.cyl(pulleyX,pulleyY,.192,.050,.050,.052,gold,12,Math.PI/2);
}

function socket(a:Builder){
  const x=slotX(0),y=rowY(0);
  for(const sx of [-1,1])for(const sy of [-1,1]){
    const u=x+sx*.132,v=y+sy*.181;
    a.rod([u-sx*.055,v,.267],[u,v,.267],.009,'librarySignal',.009,6);
    a.rod([u,v,.267],[u,v-sy*.05,.267],.009,'librarySignal',.009,6);
  }
}

function smooth(from:number,to:number,time:number){
  const v=Math.max(0,Math.min(1,(time-from)/(to-from)));
  return v*v*(3-2*v);
}
function lerp(from:number,to:number,time:number){return from+(to-from)*time;}
type LiftMemory={action:Pose['act'];start:number;height:number};
const lifts=new WeakMap<Pose,LiftMemory>();
const transferDuration=.84;

function animateCabinet(p:Pose){
  let lift=lifts.get(p);
  if(!lift){lift={action:undefined,start:restY,height:restY};lifts.set(p,lift);}
  if(!p.act||p.reset){lift.height=restY;lift.start=restY;lift.action=undefined;}
  if(p.act!==lift.action){
    lift.start=lift.height;lift.action=p.act;
  }
  const seats=readSeats(p.value),selected=folioIds.indexOf(p.selected??p.drag?.id??'');
  const moving=p.act?folioIds.indexOf(p.act.id):-1;
  const source=moving<0?undefined:p.act.before?.[moving];
  const time=p.act?Math.min(1,p.act.t/(p.act.duration||transferDuration)):1;
  if(source!==undefined){
    const origin=seatY(source),destination=seatY(seats[moving]);
    lift.height=lerp(lerp(lift.start,origin,smooth(0,.18,time)),destination,smooth(.425,.735,time));
  }
  for(let book=0;book<folioIds.length;book++){
    const id=folioIds[book],seat=seats[book];
    let x=seatX(seat),y=seatY(seat),z=0;
    if(book===moving&&source!==undefined&&time<1){
      const out=smooth(.18,.425,time),inside=smooth(.735,.985,time),up=smooth(.425,.735,time);
      x=lerp(lerp(seatX(source),liftX,out),seatX(seat),inside);
      y=lerp(seatY(source),seatY(seat),up)+.009*Math.sin(Math.PI*out)+.006*Math.sin(Math.PI*inside);
      z=.018*(out-inside);
    }else if(p.drag?.id===id){
      x+=Math.max(-.012,Math.min(.086,p.drag.delta[0]*.29));z=.025;
    }
    p.shift(id,x-seatX(book),y-seatY(book),z);
  }
  const carriageY=keepsakeLift(p,lift.height);
  p.shift('carrier',0,carriageY-restY,0);
  p.shift('counterweight',0,restY-carriageY,0);
  p.scale('cable',[liftX,pulleyY,.077],[1,(pulleyY-carriageY-.339)/(pulleyY-restY-.339),1]);
  const weightRope=pulleyY-.130-rowY(0)-.084;
  p.scale('weightRope',[weightX,pulleyY-.130,.005],[1,(weightRope+carriageY-restY)/weightRope,1]);
  p.turn('pulley',[pulleyX,pulleyY,.181],[0,0,1],(carriageY-restY)/wheelRadius);
  const complete=seats.every((slot,book)=>slot===book),from=selected<0?-1:Math.floor(seats[selected]/3);
  for(let row=0;row<shelfCount;row++){
    const depth=rowDepth(seats,row),active=selected>=0&&row!==from&&depth<3&&!complete;
    p.visible('socket'+row,active);
    if(active)p.shift('socket'+row,slotX(depth)-slotX(0),rowY(row)-rowY(0),0);
  }
}

export const shelfLift:HouseObject={
  id:'shelflift',room:'library',revision:'specimen-folios-2',
  name:['Книжный подъёмник','The folio lift'],
  goal:['Соберите гравюры по образцам слева. Переносите крайние правые тома в свободные места.','Match the four specimens on the left. Move the rightmost volume to a free shelf end.'],
  success:['Четыре гравюры собраны. Ключ ждёт в раскрытом футляре.','The four engravings are complete. The open presentation volume holds the key.'],
  working:['Подъёмник подаёт переплетённый футляр.','The lift is bringing up a leather-bound case.'],
  origin:[-.98,-4.77,-4.46],eye:[.075,1.88,3.52],look:[0,1.71,.23],width:3.62,height:3.65,
  rewardView:{eye:[1.315,1.92,2.52],look:[1.137,1.728,.859],width:1.39,height:.88},
  voice:'wood',latches:true,controls:volumes,completionSeconds:3.20,pickup:{point:presentedKey,radius:.305},
  practical:{point:readingLamp,power:.61,color:[1,.79,.56]},
  instrument:{handles,apply:transferBook,next:nextShelving,moveSeconds:()=>transferDuration},
  isSolved:read=>folioIds.every((id,i)=>read(id)===i),
  validValues:read=>validShelving(readSeats(read)),
  build(k){
    const a=k.a;surfaces(a);
    k.part('support',()=>mainCabinet(a));
    for(let book=0;book<folioIds.length;book++)k.part(folioIds[book],()=>folio(a,book,seatX(book),seatY(book)));
    for(let row=0;row<shelfCount;row++)k.part('socket'+row,()=>socket(a));
    k.part('carrier',()=>carrier(a));
    k.part('pulley',()=>pulley(a));
    k.part('cable',()=>a.rod([liftX,restY+.339,.077],[liftX,pulleyY,.077],.011,steel,.011,6));
    k.part('weightRope',()=>a.rod([weightX,rowY(0)+.084,.005],[weightX,pulleyY-.130,.005],.010,steel,.010,7));
    k.part('counterweight',()=>{
      a.cyl(weightX,rowY(0)-.06,.005,.065,.066,.286,bronze,9);
      for(const dy of [-.17,.05])a.cyl(weightX,rowY(0)+dy,.005,.071,.071,.034,steel,9);
    });
    buildKeepsake(k);
  },
  pose:animateCabinet
};
