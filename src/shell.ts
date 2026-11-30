import {arrivalKeyRole} from './geometry';
import {glazing} from './window-design';
import {shutterOpening} from './observing-axis';
import {originalRoomWidth} from './grid';
import type {RoomKey} from './campaign';
import type {Builder} from './geometry';
import {buildDoorLock} from './door-key';
import {arrivalLeafRole,arrivalLeafTransform,doorZ,forwardRoom,hingeZ,inboundDoor,lastRoom,outboundDoor,previousRoom,wallThickness} from './thresholds';
import {doorEmblem} from '../art/paired-doors';
import {nightCourtyard} from '../art/night-courtyard';
export {doorZ,hingeZ} from './thresholds';
function tiledPlane(a:Builder,left:number,right:number,bottom:number,top:number,origin:number,period:number,draw:(g:InstanceType<Builder['T']['PlaneGeometry']>,u:number,v:number)=>void){
  const first=Math.floor((left-origin)/period),last=Math.ceil((right-origin)/period);
  const low=Math.floor((bottom-origin)/period),high=Math.ceil((top-origin)/period);
  for(let i=first;i<last;i++)for(let j=low;j<high;j++){
    const x=origin+i*period,y=origin+j*period;
    const x0=Math.max(left,x),x1=Math.min(right,x+period),y0=Math.max(bottom,y),y1=Math.min(top,y+period);
    if(x1-x0<.00001||y1-y0<.00001)continue;
    const g=new a.T.PlaneGeometry(x1-x0,y1-y0),uv=g.getAttribute('uv');
    for(let k=0;k<uv.count;k++)uv.setXY(k,(x0-x+uv.getX(k)*(x1-x0))/period,(y0-y+uv.getY(k)*(y1-y0))/period);
    draw(g,(x0+x1)/2,(y0+y1)/2);
  }
}
export function shell(a:Builder,room:RoomKey='study'){
  const pi=Math.PI,edge=a.grid.halfExtent,extra=a.grid.wallOffset,width=2*edge,floor=-edge;
  a.cast=0;
  tiledPlane(a,-edge-.01,edge+.01,-edge-.01,edge+.01,-edge-.01,originalRoomWidth+.02,
    (g,x,z)=>a.mesh(g,'parquet',x,floor,-z,-pi/2));
  const exit=outboundDoor(room,a.grid),arrival=inboundDoor(room,a.grid),destination=forwardRoom(room);
  const windows=glazing(room),roof=windows.find(w=>w.opening.type==='roof')?.opening;
  a.cast=1;a.box(0,floor-.08,0,width+.30,.15,width+.30,'walnut');
  const slab=(x0:number,x1:number,z0:number,z1:number)=>{
    if(x1>x0&&z1>z0)a.box((x0+x1)/2,edge+.08,(z0+z1)/2,x1-x0,.16,z1-z0,'plaster');
  };
  const outer=edge+.15;
  if(room==='observatory'){
    const {halfWidth,southEdge}=shutterOpening;
    slab(-outer,-halfWidth,-outer,outer);slab(halfWidth,outer,-outer,outer);
    slab(-halfWidth,halfWidth,southEdge,outer);
  }else if(roof){
    const left=room==='garden'?-edge+.14:-roof.halfH-.05,right=room==='garden'?edge-.14:roof.halfH+.05;
    const near=-roof.halfW-.05,far=roof.halfW+.05;
    slab(-outer,left,-outer,outer);slab(right,outer,-outer,outer);
    slab(left,right,-outer,near);slab(left,right,far,outer);
  }else slab(-outer,outer,-outer,outer);
  a.cast=0;
  type Face='north'|'south'|'east'|'west';
  const faces:Face[]=['north','east','south','west'];
  for(const side of faces){
    const wall=(u:number,y:number,inset:number,w:number,h:number,d:number,mat:string)=>{
      if(side==='east'||side==='west'){
        const crossWallFace=edge-inset-d*.5;
        const left=Math.max(-crossWallFace,u-w*.5),right=Math.min(crossWallFace,u+w*.5);
        if(right<=left)return;
        u=(left+right)*.5;w=right-left;
      }
      if(side==='north')a.box(u,y,-edge+inset,w,h,d,mat);
      if(side==='south')a.box(-u,y,edge-inset,w,h,d,mat,0,pi);
      if(side==='west')a.box(-edge+inset,y,-u,w,h,d,mat,0,pi/2);
      if(side==='east')a.box(edge-inset,y,u,w,h,d,mat,0,-pi/2);
    };
    const uvPlane=(left:number,right:number,lo:number,hi:number)=>{
      if(right-left<.001||hi-lo<.001)return;
      tiledPlane(a,left,right,lo,hi,-edge,originalRoomWidth,(g,u,y)=>{
        if(side==='north')a.mesh(g,'silk',u,y,-edge+.002);
        if(side==='south')a.mesh(g,'silk',-u,y,edge-.002,0,pi);
        if(side==='east')a.mesh(g,'silk',edge-.002,y,u,0,-pi/2);
        if(side==='west')a.mesh(g,'silk',-edge+.002,y,-u,0,pi/2);
      });
      a.cast=1;wall((left+right)/2,(lo+hi)/2,-.080,right-left,hi-lo,.15,'walnut');a.cast=0;
    };
    const streetEntrance=room==='study'&&side==='south';
    const doorU=side===exit.wall?exit.u:side===arrival?.wall?arrival.u:streetEntrance?0:undefined;
    const jamb=streetEntrance?1.10:.86;
    const openings:{left:number;right:number;lo:number;hi:number}[]=[];
    const meridian=room==='observatory'&&side==='north';
    if(meridian)openings.push({left:-shutterOpening.halfWidth,right:shutterOpening.halfWidth,lo:shutterOpening.sill,hi:edge});
    if(doorU!==undefined)openings.push({left:doorU-jamb,right:doorU+jamb,lo:floor,hi:floor+(streetEntrance?3.39:3.65)});
    if(side==='east')for(const {opening} of windows){
      if(opening.type!=='east')continue;
      const {center,halfW,halfH}=opening;
      openings.push({left:center.z-halfW,right:center.z+halfW,lo:center.y-halfH,hi:center.y+halfH});
    }
    let edgeU=-edge;
    for(const hole of openings.sort((one,two)=>one.left-two.left)){
      uvPlane(edgeU,hole.left,floor,edge);
      uvPlane(hole.left,hole.right,floor,hole.lo);
      uvPlane(hole.left,hole.right,hole.hi,edge);
      edgeU=hole.right;
    }
    uvPlane(edgeU,edge,floor,edge);
    a.cast=1;
    const segments=doorU===undefined?[[-edge,edge]]:[[-edge,doorU-jamb-.03],[doorU+jamb+.03,edge]];
    for(const [from,to] of segments){
      const u=(from+to)/2,w=to-from;
      wall(u,-2.93-extra,.018,w,1.34,.04,'panelwood');
      for(const [y,h,d,m] of [[-3.49,.20,.12,'ebony'],[-3.39,.085,.10,'woodgrain'],[-3.34,.025,.08,'brass'],[-2.32,.11,.11,'woodgrain'],[-2.235,.07,.15,'oak'],[-2.18,.024,.10,'gild']] as [number,number,number,string][])wall(u,y-extra,d*.33,w+d*.12,h,d,m);
      if(w<.40)continue;
      const count=Math.max(1,Math.round(w/.73));
      for(let j=0;j<count;j++){
        const wu=w/count,x=from+wu*(j+.5);wall(x,-2.825-extra,.050,wu-.083,.81,.035,'ebony');
        wall(x,-2.825-extra,.066,wu-.137,.735,.037,'woodgrain');wall(x,-2.825-extra,.084,wu-.206,.651,.021,'panelwood');
        wall(x-wu/2+.024,-2.83-extra,.068,.048,.96,.051,'oak');
      }
    }
    const crown=meridian?[[-edge-.02,-shutterOpening.halfWidth],[shutterOpening.halfWidth,edge+.02]]:[[-edge-.02,edge+.02]];
    for(const [y,h,d,m] of [[3.24,.10,.09,'plasterDark'],[3.31,.09,.12,'oak'],[3.37,.09,.18,'plaster'],[3.455,.12,.25,'plasterDark'],[3.48,.04,.27,'gild'],[3.545,.10,.34,'plaster']] as [number,number,number,string][]){for(const [from,to] of crown)wall((from+to)/2,y+extra,d*.32,to-from+d*.12,h,d,m);}
    const teeth=Math.floor((edge-.08)/.23);
    for(let i=-teeth;i<=teeth;i++){const u=i*.23;if((!meridian||Math.abs(u)>shutterOpening.halfWidth+.06)&&!a.grid.onCut(u,.073))wall(u,3.405+extra,.105,.12,.088,.15,'plaster');}
    for(const y of [1.91,1.96]){
      const level=y+extra,height=y>1.93?.025:.044,material=y>1.93?'brass':'oak';
      let start=-edge+.01;
      const rail=(end:number)=>{
        if(end>start)wall((start+end)/2,level,.023,end-start,height,.040,material);
      };
      if(meridian){rail(-shutterOpening.halfWidth);start=shutterOpening.halfWidth;}
      if(side==='east')for(const {opening} of windows){
        if(opening.type!=='east'||Math.abs(level-opening.center.y)>opening.halfH+height*.5)continue;
        rail(opening.center.z-opening.halfW-.07);
        start=opening.center.z+opening.halfW+.07;
      }
      rail(edge-.01);
    }
    a.cast=0;
  }
  a.cast=1;
  if(room==='study'||room==='salon')drawCeiling(a);
  if(room==='study'){
    a.mesh(new a.T.PlaneGeometry(3.52,4.32),'rug',.15,-3.591,.13,-pi/2);
    for(let i=0;i<57;i++){const x=-1.56+i*.061;if(a.grid.onCut(x,.018))continue;for(const s of [-1,1])a.box(x,-3.581,.13+s*2.179,.017,.013,.072,'parchment',0,Math.sin(i*2)*.13)}
    clock(a);frontDoor(a);
  }
  const install=(matrix:InstanceType<Builder['T']['Matrix4']>,draw:()=>void)=>{
    const first=a.parts.length;
    draw();
    for(let i=first;i<a.parts.length;i++)a.parts[i].m.premultiply(matrix);
  };
  install(exit.model,()=>{
    const outside=room===lastRoom;
    const emblem=destination??(outside?'escape':room);
    doorFrame(a,emblem,outside);doorLeaf(a,emblem,room);
    if(outside)nightCourtyard(a,doorZ);
  });
  if(arrival){
    install(arrival.model,()=>doorFrame(a,room));
    install(arrivalLeafTransform(arrival),()=>doorLeaf(a,room,previousRoom(room),true));
  }
}
function drawCeiling(a:Builder){
  const pi=Math.PI,railCenter=.96,railWidth=.018;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=i*2.4,z=j*2.4;a.box(x,3.54,z,2.22,.08,2.22,'plasterDark');a.box(x,3.485,z,2.12,.045,2.12,'plaster');a.box(x,3.461,z,1.81,.029,1.81,'plasterDark');a.box(x,3.430,z,1.74,.052,1.74,'plaster');
    for(const s of [-1,1]){
      a.box(x+s*railCenter,3.435,z,railWidth,.035,2*railCenter+railWidth,'brass');
      a.box(x,3.435,z+s*railCenter,2*railCenter-railWidth,.035,railWidth,'brass');
    }
  }
  for(const [r,tube] of [[.66,.043],[.52,.028],[.33,.053],[.24,.022]])a.torus(0,3.407,.10,r,tube,'plasterDark',pi/2);
  a.lathe(0,3.18,.10,[[.06,0],[.11,.03],[.17,.10],[.23,.14],[.43,.20],[.43,.24]],'gild',24);
  for(let j=0;j<6;j++)a.torus(0,3.16-j*.106,.10,.070,.012,'brass',0,j%2*pi/2);
  a.lathe(0,1.67,.10,[[.04,0],[.12,.10],[.10,.16],[.19,.24],[.17,.30],[.09,.38],[.095,.57],[.045,.66],[.055,.82],[.10,.91],[.055,.96]],'brass',18);
  for(let i=0;i<6;i++){
    const ang=i*pi/3+.38,dx=Math.cos(ang),dz=Math.sin(ang);
    const pts=[[.03,2.00],[.20,1.93],[.36,1.84],[.51,1.85],[.66,1.99],[.67,2.12]];
    for(let k=1;k<pts.length;k++)a.rod([dx*pts[k-1][0],pts[k-1][1],.10+dz*pts[k-1][0]],[dx*pts[k][0],pts[k][1],.10+dz*pts[k][0]],k<3?.034:.029,'brass',.026);
    const x=.67*dx,z=.10+.67*dz;a.lathe(x,2.09,z,[[.044,0],[.14,.036],[.14,.055],[.064,.068],[.051,.11]],'gild');
    a.cyl(x,2.31,z,.044,.052,.31,'wax');a.ball(x,2.512,z,.033,.077,.033,'candle',9);
    a.ball(.39*dx,1.78,.10+.39*dz,.044,.09,.044,'coldglass',8);
  }

}
function doorFrame(a:Builder,emblem:string,lining=true){
  const z=doorZ,y0=-3.58,y=(y0+.02)/2;
  const sillTop=-3.575,lintelBottom=.003;
  for(const s of [-1,1]){
    for(const [u,w,x,d,h,m] of [[.875,.17,-3.505,.20,3.66,'woodgrain'],[.98,.075,-3.48,.24,3.648,'ebony'],[1.02,.038,-3.44,.18,3.642,'brass']] as const)a.box(x,y,z+s*u,d,h,w,m);
    a.box(-3.455,y0+.126,z+s*.92,.28,.26,.30,'walnut');
    if(lining)a.box(-3.6-wallThickness*.5,(sillTop+lintelBottom)*.5,z+s*.848,wallThickness+.022,lintelBottom-sillTop,.058,'walnut');
    a.box(-3.465,-.178,z+s*.92,.246,.196,.204,'oak');
  }
  if(lining)a.box(-3.6-wallThickness*.5,lintelBottom+.040,z,wallThickness+.022,.080,1.74,'walnut');
  for(let i=0;i<5;i++)a.box(-3.504+i*.012,.023+i*.055,z,.21+i*.019,.07,1.93+i*.073,i===3?'gild':i%2?'walnut':'woodgrain');
  a.box(-3.43,.375,z,.112,.314,.715,'walnut');
  a.box(-3.364,.378,z,.036,.257,.625,'brass');
  a.mesh(new a.T.PlaneGeometry(.55,.227),doorEmblem(a,emblem),-3.341,.378,z,0,Math.PI/2);
  if(lining)a.box(-3.6-wallThickness*.50,sillTop-.017,z,wallThickness+.115,.034,1.73,'oak');
  a.box(-3.601,-3.567,z,.032,.008,1.65,'brass');
}
function doorLeaf(a:Builder,emblem:string,lockRoom:RoomKey|undefined,incoming=false){
  const old=a.kind,z=doorZ;
  a.kind=incoming?arrivalLeafRole:'leaf';
  a.box(-3.53,-1.78,z,.105,3.57,1.575,'woodgrain');
  for(const front of [-1,1]){
    const face=(depth:number)=>-3.53+depth*front;
    for(const [midY,hh] of [[-2.95,.93],[-1.78,.99],[-.66,.96]])for(const side of [-1,1]){
      a.box(face(.063),midY,z+side*.36,.026,hh,.59,'ebony');
      a.box(face(.080),midY,z+side*.36,.026,hh-.07,.53,'oak');
      a.box(face(.095),midY,z+side*.36,.027,hh-.145,.45,'walnut');
    }
    a.box(face(.103),-1.52,z,.029,.28,.48,'brass');
    a.mesh(new a.T.PlaneGeometry(.434,.238),doorEmblem(a,emblem),face(.119),-1.52,z,0,front*Math.PI/2);
    if(front<0){
      a.box(face(.073),-2.0,z+.604,.036,.20,.12,'brass');
      a.rod([face(.083),-1.94,z+.604],[face(.150),-1.94,z+.604],.022,'brass',.029,9);
    }
    a.ball(face(.182),-1.94,z+.604,.072,.067,.067,'gild');
  }
  for(const h of [-2.94,-.62])a.cyl(-3.467,h,hingeZ,.04,.04,.23,'brass',10);
  if(lockRoom)buildDoorLock(a,lockRoom,incoming?arrivalKeyRole:undefined);
  a.kind=old;
}
function frontDoor(a:Builder){
  const z=3.504;
  for(const x of [-.54,.54]){
    a.box(x,-1.94,z,1.06,3.28,.16,'woodgrain');
    for(const [yy,h] of [[-2.76,1.16],[-1.16,1.63]]){a.box(x,yy,z-.1,.78,h,.052,'ebony');a.box(x,yy,z-.128,.7,h-.08,.036,'oak');a.box(x,yy,z-.15,.60,h-.17,.032,'panelwood')}
    a.ball(x*.24,-2.08,3.31,.064,.065,.071,'gild');
  }
  for(const x of [-1.14,1.14]){a.box(x,-1.94,3.45,.13,3.44,.20,'walnut');a.box(x,-1.94,3.34,.026,3.4,.07,'brass')}
  a.box(-.54,-2.28,z-.15,.42,.096,.04,'brass');a.box(-.54,-2.28,z-.177,.34,.045,.014,'ebony');
  for(let i=0;i<4;i++)a.box(0,-.23+i*.06,3.45,2.425+i*.065,.08,.22+i*.024,i===2?'gild':'woodgrain');
}
function clock(a:Builder){
  const z=-2.15,x=-3.25,pi=Math.PI;
  a.box(x,-3.37,z,.54,.45,.82,'walnut');
  a.box(x,-2.24,z,.42,1.93,.57,'woodgrain');a.box(x+.22,-2.22,z,.035,1.48,.423,'ebony');a.box(x+.25,-2.22,z,.032,1.33,.346,'cordovan');
  a.rod([x+.275,-1.61,z],[x+.29,-2.70,z+.025],.012,'brass');a.ball(x+.293,-2.68,z+.025,.04,.132,.13,'gild');
  for(const h of [-1.32,-.43])a.box(x,h,z,.59,.12,.82,'oak');
  a.box(x,-.87,z,.50,.8,.75,'woodgrain');a.cyl(x+.274,-.87,z,.315,.315,.048,'ebony',36,0,0,-pi/2);
  a.mesh(new a.T.CircleGeometry(.296,48),'clockface',x+.304,-.87,z,0,pi/2);
  a.torus(x+.312,-.87,z,.302,.019,'gild',0,pi/2);
  for(const s of [-1,1]){a.lathe(x+.18,-1.26,z+s*.34,[[.044,0],[.058,.05],[.029,.12],[.032,.58],[.063,.64],[.047,.75]],'brass',10);a.ball(x,-.25,z+s*.26,.065,.12,.065,'brass')}
  a.lathe(x,-.45,z,[[.04,0],[.27,.04],[.30,.12],[.17,.18],[.11,.24],[.045,.28]],'walnut');
}
