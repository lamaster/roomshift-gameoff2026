import type {Builder} from '../src/geometry';
import {litGlass,panel,place,solid,type Point2} from './era-craft';

import {theatreFloor as floor,dressCircle as circle,houseStair as stairs} from './theatre-walk';
const velvet='stageVelvet',gold='stageGold',bronze='stageBronze',ebon='stageDark';

function theatreSeat(a:Builder,x:number,y:number,z:number){
  a.box(x,y+.38,z+.06,.59,.10,.52,'woodgrain');
  a.box(x,y+.46,z,.55,.12,.49,velvet,-.055);
  const crown:Point2[]=[[x-.32,y+.44],[x-.31,y+1.00],[x-.24,y+1.11],[x,y+1.16],[x+.24,y+1.11],[x+.31,y+1.00],[x+.32,y+.44]];
  solid(a,crown,z+.164,.086,'woodgrain');const pad=crown.map(([u,v])=>[x+(u-x)*.84,y+.49+(v-y-.44)*.84] as Point2);solid(a,pad,z+.148,.029,velvet);
  solid(a,pad,z+.249,.017,velvet);
  for(const s of [-1,1]){
    a.rod([x+s*.245,y+.020,z+.23],[x+s*.247,y+.46,z+.20],.036,bronze,undefined,7);
    a.rod([x+s*.246,y+.024,z-.23],[x+s*.247,y+.46,z-.12],.033,bronze,undefined,7);
    a.box(x+s*.294,y+.65,z,.076,.08,.50,'woodgrain');a.rod([x+s*.29,y+.39,z-.16],[x+s*.29,y+.64,z-.16],.023,bronze,undefined,6);
  }
}

function floorDeck(a:Builder,left:number,right:number,front:number,rear:number,top:number){
  const x=(left+right)/2,z=(front+rear)/2;
  a.box(x,top-.17,z,right-left,.21,rear-front,'panelwood');
  a.box(x,top-.034,z,right-left,.068,rear-front,'woodgrain');
}

function circleRail(a:Builder,from:Point2,to:Point2){
  const dx=to[0]-from[0],dz=to[1]-from[1],length=Math.hypot(dx,dz);
  const axis=Math.abs(dx)>Math.abs(dz)?0:1;
  const direction=(to[axis]-from[axis])/length,mid=(to[axis]+from[axis])/2;
  const spindlePosition=(distance:number)=>{
    const position=mid+distance*direction;
    const cut=a.grid.cuts.find(plane=>Math.abs(plane-position)<.074);
    return cut===undefined?distance:distance+(cut-position+(position<cut?-.074:.074))/direction;
  };
  place(a,[(from[0]+to[0])/2,circle,(from[1]+to[1])/2],-Math.atan2(dz,dx),()=>{
    a.box(0,-.205,0,length,.22,.16,ebon);
    a.box(0,-.114,0,length,.04,.21,gold);
    a.box(0,.14,0,length,.42,.135,'circleFascia');
    a.box(0,.35,0,length,.061,.15,bronze);
    a.box(0,.86,0,length,.065,.14,gold);
    a.box(0,.91,0,length,.086,.17,'woodgrain');
    const spans=Math.max(1,Math.round(length/.92));
    for(let bay=0;bay<spans;bay++){
      const start=length*(bay/spans-.5),unit=length/spans;
      const post=spindlePosition(start+.045);
      a.box(post,.47,0,.086,.84,.143,ebon);
      a.box(post,.757,0,.116,.054,.16,bronze);
      for(const fraction of [.36,.73]){
        const x=spindlePosition(start+unit*fraction);
        a.lathe(x,.365,0,[[.054,0],[.052,.053],[.031,.074],[.053,.15],[.037,.22],[.024,.32],[.037,.415],[.05,.44],[.05,.465]],bronze,7);
      }
    }
  });
}

function gallerySupport(a:Builder,x:number,z:number){
  const height=circle-floor-.27;
  a.box(x,floor+.17,z,.40,.34,.40,'panelwood');
  a.box(x,floor+.35,z,.34,.085,.34,bronze);
  a.cyl(x,floor+.39+(height-.75)/2,z,.114,.143,height-.75,'woodgrain',9);
  a.cyl(x,circle-.50,z,.225,.127,.34,bronze,9);
  a.box(x,circle-.32,z,.48,.12,.47,ebon);
}

function galleryDoorCasing(a:Builder,x:number,z:number,yaw:number){
  place(a,[x,circle,z],yaw,()=>{
    a.box(0,.395,-.034,2.40,.79,.068,'panelwood');
    for(const end of [-1.19,1.19])a.box(end,.395,-.203,.064,.79,.338,'panelwood');
    a.box(0,.755,.005,2.45,.043,.066,bronze);
    a.box(0,.821,-.173,2.47,.072,.389,'woodgrain');
  });
}

function boxEntrance(a:Builder){
  const front=-.11;
  for(const [left,right] of [[1.51,2.29],[3.47,4.65]]){
    const x=(left+right)/2,width=right-left;
    a.box(x,circle+.48,front,width,.96,.089,'woodgrain');
    a.box(x,circle+.51,front+.012,width-.13,.65,.095,'circleFascia');
    a.box(x,circle+.98,front,width,.082,.13,bronze);
    const spindles=Math.max(2,Math.round(width/.18));
    for(let i=0;i<spindles;i++){
      const u=left+width*(i+.5)/spindles;
      a.rod([u,circle+1.02,front],[u,circle+2.16,front],.017,bronze,undefined,6);
    }
  }
  for(const x of [1.55,2.29,3.47,4.61])a.box(x,circle+1.12,front,.092,2.24,.15,'woodgrain');
  a.box(3.08,circle+2.23,front,3.19,.14,.18,ebon);a.box(3.08,circle+2.32,front,3.22,.042,.19,bronze);
  place(a,[3.43,circle+.05,front+.051],Math.PI*.46,()=>{
    const w=1.02;
    for(const u of [-w+.05,-.05])a.box(u,1.01,0,.10,2.02,.060,'woodgrain');
    for(const y of [.065,.88,1.96])a.box(-w/2,y,0,w-.21,.118,.067,'woodgrain');
    a.box(-w/2,.47,0,w-.204,.70,.047,'circleFascia');
    for(const u of [-.82,-.67,-.52,-.37,-.22])a.rod([u,.94,0],[u,1.90,0],.018,bronze,undefined,6);
    a.ball(-w+.05,1.03,.070,.042,.042,.038,gold,7);
  });
}
function upperWalls(a:Builder){
  for(const side of [-1,1])for(const z of [-.66,1.72,3.83]){
    place(a,[side*4.68,circle,z],-side*Math.PI/2,()=>{
      for(const x of [-.84,.84]){
        a.box(x,1.55,.022,.106,3.08,.101,ebon);
        a.box(x,1.58,.082,.032,2.89,.022,bronze);
        a.box(x,3.04,.04,.179,.10,.126,'woodgrain');
      }
      a.box(0,3.12,.025,1.89,.105,.125,'woodgrain');
      a.box(0,3.03,.077,1.81,.035,.056,gold);
      a.box(0,2.13,.038,.24,.42,.099,ebon);
      for(const s of [-1,1]){
        a.rod([0,2.12,.10],[s*.16,2.04,.25],.023,bronze,undefined,6);
        a.rod([s*.16,2.04,.25],[s*.21,2.16,.28],.023,bronze,undefined,6);
        litGlass(a,s*.21,2.28,.28,.093,'stageLamp',bronze);
      }
    });
  }
}
function lodge(a:Builder){
  const front=-1.23,elbow=stairs.front,back=2.98;
  const westEdge=-4.42,westDoor=.48,jamb=1.22,rearEdge=4.42;
  floorDeck(a,westEdge,-2.83,front,back,circle);
  floorDeck(a,-4.69,westEdge,front,westDoor-jamb,circle);
  floorDeck(a,-4.69,westEdge,westDoor+jamb,back,circle);
  floorDeck(a,1.47,4.69,front,elbow,circle);
  floorDeck(a,1.47,2.36,elbow,back,circle);
  floorDeck(a,-4.69,2.36,back,rearEdge,circle);
  floorDeck(a,-4.69,-jamb,rearEdge,4.69,circle);
  floorDeck(a,jamb,2.36,rearEdge,4.69,circle);
  galleryDoorCasing(a,westEdge,westDoor,Math.PI/2);
  galleryDoorCasing(a,0,rearEdge,Math.PI);
  const railLine:Point2[]=[[-4.67,front],[-2.83,front],[-2.83,back],[1.47,back],[1.47,front],[4.67,front]];
  for(let i=1;i<railLine.length;i++)circleRail(a,railLine[i-1],railLine[i]);
  circleRail(a,[2.275,4.67],[2.275,elbow]);circleRail(a,[3.47,elbow],[4.67,elbow]);
  for(const z of [-1.11,2.92])gallerySupport(a,-3.04,z);
  gallerySupport(a,1.61,-1.11);
  a.box(1.50,circle-.36,3.27,.25,.20,.83,'woodgrain');
  for(const x of [-4.52,4.52])gallerySupport(a,x,-1.11);
  for(const z of [-.60,.57,1.66])place(a,[-3.36,circle,z],-.8,()=>theatreSeat(a,0,0,0));
  for(const x of [1.95,3.27,4.12])place(a,[x,circle,-.70],.75,()=>theatreSeat(a,0,0,0));
  for(const x of [-3.62,-2.84,-1.74,-.84])theatreSeat(a,x,circle,3.43);
}
const stairRear=stairs.front+stairs.steps*stairs.going;
const rise=(circle-floor)/(2*stairs.steps);
function stairFlight(a:Builder,x:number,from:number,base:number,direction:number){
  const end=from+direction*stairs.steps*stairs.going;
  for(let i=0;i<stairs.steps;i++){
    const z=from+direction*(i+.5)*stairs.going,top=base+(i+1)*rise;
    const bottom=Math.max(floor,top-rise-.116);
    a.box(x,(top+bottom)/2,z,stairs.width,top-bottom,stairs.going,'woodgrain');
    a.box(x,top-.012,z-direction*(stairs.going/2-.025),stairs.width+.014,.032,.064,bronze);
  }
  for(const side of [-1,1]){
    const sx=x+side*(stairs.width/2-.05);
    const inset=base===floor?stairs.going:0;
    a.rod([sx,base-.087+rise*inset/stairs.going,from+direction*inset],[sx,base+stairs.steps*rise-.087,end],.094,ebon,undefined,7);
    a.rod([sx,base+.96,from],[sx,base+stairs.steps*rise+.96,end],.040,bronze,undefined,8);
    for(let i=0;i<=stairs.steps;i+=2){
      const z=from+direction*i*stairs.going,y=base+i*rise;
      a.rod([sx,y+.02,z],[sx,y+.96,z],i%stairs.steps?.023:.043,i%stairs.steps?bronze:'woodgrain',undefined,7);
    }
  }
}
function houseStair(a:Builder){
  const mid=(floor+circle)/2,end=stairRear+1.10,left=stairs.upperX-stairs.width/2,right=stairs.lowerX+stairs.width/2;
  stairFlight(a,stairs.lowerX,stairs.front,floor,1);
  stairFlight(a,stairs.upperX,stairRear,mid,-1);
  floorDeck(a,left,right,stairRear,end,mid);
  for(const x of [left+.065,right-.065]){
    a.rod([x,floor,end-.075],[x,mid-.18,end-.075],.077,ebon,undefined,7);
    a.rod([x,mid,end-.075],[x,mid+.96,end-.075],.046,'woodgrain',undefined,7);
    a.rod([x,mid+.96,stairRear],[x,mid+.96,end-.075],.040,bronze,undefined,8);
  }
  a.rod([left+.065,mid+.96,end-.075],[right-.065,mid+.96,end-.075],.040,bronze,undefined,8);
  for(let i=1;i<=6;i++){
    const x=left+.065+(right-left-.13)*i/7;
    a.rod([x,mid+.033,end-.075],[x,mid+.96,end-.075],.022,bronze,undefined,6);
  }
}
function stalls(a:Builder){
  const front=-1.36,rear=4.736;
  a.mesh(new a.T.PlaneGeometry(1.48,rear-front),'rug',0,floor+.017,(rear+front)/2,-Math.PI/2);
  for(const side of [-1,1]){
    a.box(side*.762,floor+.019,(rear+front)/2,.030,.026,rear-front,gold);
    for(let row=0;row<3;row++){
      const z=1.02+row*1.045,top=floor+row*.095;
      const seats=side<0&&row>0?[1.25,2.051,3.52]:[1.25,2.051];
      if(row){
        const inner=.88,outer=seats[seats.length-1]+.345;
        a.box(side*(inner+outer)/2,(floor+top)/2,z+.052,outer-inner,top-floor,1.035,'woodgrain');
      }
      for(let col=0;col<seats.length;col++)theatreSeat(a,side*seats[col],top,z+col*.023);
    }
  }
}
function hallLight(a:Builder,x:number,y:number,z:number){
  const side=Math.sign(x);
  a.ball(x,y+.045,z-.19,.118,.165,.048,ebon,8);
  a.rod([x,y+.01,z-.17],[x-side*.06,y-.12,z],.030,bronze,undefined,7);
  a.rod([x-side*.06,y-.12,z],[x-side*.06,y+.006,z+.087],.031,bronze,undefined,7);
  litGlass(a,x-side*.06,y+.105,z+.087,.117,'stageLamp',bronze);
}

function foyer(a:Builder){
  const z=3.58,opening=1.43;
  for(const side of [-1,1]){
    const x=side*1.43;
    a.box(x,floor+.17,z,.36,.34,.32,'woodgrain');
    const shaftBottom=floor+.31,shaftTop=circle-.22;
    a.box(x,(shaftBottom+shaftTop)/2,z,.243,shaftTop-shaftBottom,.24,ebon);
    for(const offset of [-.056,.056])a.box(x+offset,(shaftBottom+shaftTop)/2,z+.131,.026,shaftTop-shaftBottom-.13,.020,bronze);
    a.box(x,circle-.22,z,.37,.15,.34,'woodgrain');
    const top=circle+.005;
    const spandrel:Point2[]=[[side*opening,top],[side*opening,top-.52],[side*(opening-.08),top-.39],[side*(opening-.17),top-.30],[side*(opening-.31),top-.22],[side*(opening-.49),top-.16],[side*.54,top-.105]];
    solid(a,spandrel,z-.079,.158,'circleFascia');hallLight(a,x,floor+1.90,z+.12);
  }
  a.box(0,circle-.15,z,3.12,.13,.24,'woodgrain');a.box(0,circle-.077,z+.03,3.16,.045,.26,bronze);
  a.lights[2]?.set(-1.37,floor+2.09,z+.30);
  const counterX=-2.97,counterZ=4.15;
  a.box(counterX,floor+.46,counterZ,1.79,.92,.48,'panelwood');
  a.box(counterX,floor+.94,counterZ,1.91,.10,.55,'woodgrain');
  for(const offset of [-.54,0,.54])a.box(counterX+offset,floor+.47,counterZ-.252,.43,.58,.043,'circleFascia');
  a.box(counterX,floor+2.23,4.59,1.94,.128,.10,'woodgrain');
  for(let i=0;i<5;i++){
    const x=counterX+(i-2)*.355;
    a.rod([x,floor+2.19,4.53],[x,floor+2.29,4.40],.028,bronze,undefined,7);
    if(i%2)continue;
    const y=floor+2.25,width=.212+i*.014;
    solid(a,[[x-.055,y],[x+.053,y],[x+width,y-.18],[x+width-.055,y-.37],[x+width+.012,y-.83],[x+.031,y-.97],[x-width,y-.87],[x-width+.02,y-.35],[x-width-.014,y-.21]],4.37,.059,i===2?'stageNight':velvet);
  }
  place(a,[2.08,floor+1.74,4.68],Math.PI,()=>{
    a.box(0,0,0,.61,.86,.095,'woodgrain');panel(a,0,0,.052,.524,.746,'stagePoster');
  });
}
function houseCeiling(a:Builder){
  for(const z of [-.63,1.66,3.92]){
    a.box(0,4.29,z,9.29,.174,.24,'panelwood');
    for(const side of [-1,1])a.rod([side*4.57,3.56,z],[side*3.61,4.31,z],.077,bronze,undefined,7);
  }
  const x=.56,z=1.66;
  a.cyl(x,4.185,z,.17,.13,.076,bronze,12);
  a.rod([x,4.19,z],[x,1.71,z],.020,'stagePipe',undefined,7);
  a.lathe(x,1.27,z,[[.017,0],[.102,.090],[.165,.142],[.16,.20],[.085,.245],[.040,.31],[.065,.37],[.029,.45]],bronze,12);
  for(let i=0;i<6;i++){
    const angle=(i+.12)*Math.PI/3,dx=.47*Math.cos(angle),dz=.47*Math.sin(angle);
    a.rod([x+dx*.2,1.49,z+dz*.2],[x+dx*.67,1.36,z+dz*.67],.023,bronze,undefined,6);
    a.rod([x+dx*.67,1.36,z+dz*.67],[x+dx,1.48,z+dz],.025,bronze,undefined,6);
    litGlass(a,x+dx,1.60,z+dz,.09,'stageLamp',bronze);
  }
}
export function buildAuditorium(a:Builder){
  stalls(a);lodge(a);boxEntrance(a);upperWalls(a);houseStair(a);foyer(a);houseCeiling(a);
}
