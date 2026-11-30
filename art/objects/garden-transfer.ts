import * as T from 'three';
import type {Builder} from '../../src/geometry';
import type {HouseObject,XYZ} from '../../src/objects/types';
import {finish,place,ribbon,tau} from '../era-craft';
import {cartCentre,deckY,gardenCanSet,gardenControls,gardenHint,gardenSolved,gardenValidValues,plantCarts,railPitch,railSize,type PlantCart} from './garden-rails';
import {chapterKeyLength,drawWardKey} from './ward-key';

const edge=railSize*railPitch*.5;
const cartExit=.55;
const cart=plantCarts.find(c=>c.id==='keyCart')!;
const keyHome=cartCentre(cart),keyHeight=deckY+.161;
const keySeatOffset=.068;
const offeredKey:XYZ=[cartCentre(cart,railSize-cart.length)[0]+cartExit+keySeatOffset,keyHeight+.020,keyHome[2]];
const bronze='carriageBronze',brass='carriageBright',iron='carriageIron',enamel='carriageRacing',baize='carriageVelvet';
const deck='carriageSlate',pale='carriageIvory',slot='carriageGroove',steel='carriageRail';
const plants=[
  {paint:'#ab654b',trim:'#d79a75',leaves:'#815564',tips:'#b77f80',flowers:'#f1b2a4',kind:'rose'},
  {paint:'#70526f',trim:'#b38ca6',leaves:'#695b76',tips:'#ad98a8',flowers:'#c6b1eb',kind:'iris'},
  {paint:'#6c7891',trim:'#a8afb9',leaves:'#755d65',tips:'#bba083',flowers:'#f5e1bd',kind:'daisy'},
  {paint:'#9f795f',trim:'#d1ac83',leaves:'#895d53',tips:'#c58b70',flowers:'#df99bc',kind:'aster'},
  {paint:'#885360',trim:'#cf9494',leaves:'#704c66',tips:'#b98299',flowers:'#c6a0da',kind:'violet'},
  {paint:'#807085',trim:'#beadb4',leaves:'#795f72',tips:'#b7a499',flowers:'#f3dbc8',kind:'lily'},
] as const;

function materials(a:Builder){
  finish(a,iron,'#413b46',.40,.61);
  finish(a,bronze,'#94715b',.56,.40,.025);
  finish(a,brass,'#e4bb74',.63,.33,.13);
  finish(a,steel,'#8990a1',.43,.45,.045);
  finish(a,deck,'#617085',.10,.78,.045);
  finish(a,slot,'#354053',.13,.72);
  finish(a,enamel,'#9a3f4f',.15,.45,.065);
  finish(a,baize,'#583344',.02,.93);
  finish(a,pale,'#e8d5ac',.15,.50,.08);
  finish(a,'carriageEarth','#4a393c',.03,.96);
  finish(a,'carriagePetals','#ffffff',.015,.77,.07).side=T.DoubleSide;
  plants.forEach((plant,i)=>{
    finish(a,'planterGlaze'+i,plant.paint,.15,.48,.055);
    finish(a,'planterLip'+i,plant.trim,.23,.38,.08);
  });
}

function bench(a:Builder){
  const end=edge+.035;
  for(const px of [-1.02,1.02])for(const pz of [-.94,.94]){
    const footX=px*1.065,footZ=pz*1.09;
    a.lathe(footX,0,footZ,[[0,0],[.089,0],[.10,.025],[.091,.053],[.062,.068],[.047,.109]],iron,12);
    a.rod([footX,.084,footZ],[px,1.15,pz],.039,iron,.058,10);
    a.cyl(px,1.12,pz,.071,.070,.080,bronze,10);
    a.cyl(footX,.090,footZ,.053,.054,.019,bronze,10);
    for(const along of [true,false]){
      const dx=along?-Math.sign(px):0,dz=along?0:-Math.sign(pz);
      const curve:XYZ[]=[[px,.84,pz],[px+dx*.045,1.01,pz+dz*.045],[px+dx*.19,1.155,pz+dz*.19],[px+dx*.37,1.19,pz+dz*.37]];
      ribbon(a,curve,.025,iron,7);
    }
  }
  for(const pz of [-.94,.94])a.box(0,.38,pz,2.13,.061,.051,iron);
  for(const px of [-1.02,1.02])a.box(px,.38,0,.050,.061,1.92,iron);
  a.box(0,1.187,0,edge*2+.13,.157,edge*2+.12,'oak');
  a.box(0,1.254,0,edge*2+.17,.045,edge*2+.165,bronze);
  a.box(0,1.297,0,edge*2+.146,.070,edge*2+.14,'woodgrain');
  a.box(0,deckY-.051,0,edge*2+.04,.056,edge*2+.04,deck);
  const top=deckY-.023;
  for(let notch=1;notch<railSize;notch++){
    const u=-edge+notch*railPitch;
    a.box(u,top+.0005,0,.011,.004,edge*2,slot);
    a.box(0,top+.0005,u,edge*2,.004,.011,slot);
  }
  for(const axis of ['x','z'] as const){
    const lanes=new Set(plantCarts.filter(c=>c.axis===axis).map(c=>c.lane));
    for(const lane of lanes){
      const centre=-edge+(lane+.5)*railPitch;
      const isExit=axis==='x'&&lane===cart.lane;
      for(const side of [-1,1]){
        const coord=centre+side*.131;
        const [w,d]=axis==='x'?[edge*2,.024]:[.024,edge*2];
        const x=axis==='z'?coord:0,z=axis==='x'?coord:0;
        a.box(x,top+.002,z,w,.007,d,slot);
        a.box(x,top+.005+(axis==='x'?.002:0),z,axis==='x'?w:.011,.005,axis==='x'?.011:d,isExit?brass:steel);
      }
    }
  }
  for(const side of [-1,1]){
    a.box(0,deckY+.005,side*end,edge*2+.135,.066,.065,iron);
    a.box(0,deckY+.040,side*end,edge*2+.13,.013,.040,bronze);
    a.box(end,deckY+.009,side*(end+.26)*.5,.073,.073,end-.26,iron);
    a.box(end,deckY+.050,side*(end+.26)*.5,.040,.010,end-.26,bronze);
    a.box(side*end,deckY+.022,-end,.090,.103,.090,bronze);
    a.box(side*end,deckY+.022,end,.090,.103,.090,bronze);
  }
  a.box(-end,deckY+.005,0,.071,.066,edge*2+.075,iron);
  a.box(-end,deckY+.040,0,.039,.013,edge*2+.075,bronze);
}

function receiveDock(a:Builder){
  const stem=edge+.25,nose=edge+.590;
  for(const side of [-1,1]){
    const z=side*.235;
    a.rod([edge-.10,1.095,z],[nose-.09,1.329,z],.025,iron,.033,8);
    a.box(stem+.018,deckY-.049,z,.64,.115,.054,bronze);
    a.box(stem+.018,deckY+.005,z,.64,.019,.052,brass);
    a.box(edge+.28,deckY-.016,side*.131,.565,.024,.024,brass);
    a.cyl(edge+.012,deckY+.034,side*.277,.046,.050,.12,bronze,10);
    a.ball(edge+.012,deckY+.109,side*.277,.039,.044,.039,brass,9);
  }
  a.box(stem+.015,deckY-.064,0,.65,.070,.465,enamel);
  for(const z of [-.126,.126])a.box(stem,deckY-.027,z,.52,.008,.009,brass);
  for(const u of [edge+.15,edge+.31]){
    for(const side of [-1,1]){
      a.rod([u-.044,deckY-.021,side*.064],[u+.021,deckY-.021,0],.014,pale,.014,6);
    }
  }
  a.box(nose,deckY+.016,0,.050,.120,.49,iron);
  a.box(nose,deckY+.081,0,.065,.023,.49,brass);
  const medallionX=nose+.056;
  a.cyl(medallionX,deckY+.068,0,.126,.114,.054,bronze,16);
  a.cyl(medallionX,deckY+.100,0,.105,.106,.019,pale,16);
  a.cyl(medallionX,deckY+.114,-.029,.029,.029,.011,iron,12);
  a.box(medallionX,deckY+.114,.012,.026,.010,.075,iron);
  a.box(medallionX,deckY+.114,.046,.043,.010,.012,iron);
}

function trayFrame(a:Builder,length:number,target:boolean,index:number){
  const span=length*railPitch-.060,half=span*.5;
  const body=target?enamel:'planterGlaze'+index,edgeMat=target?brass:'planterLip'+index;
  a.box(0,.041,0,span-.048,.058,.345,iron);
  a.box(0,.080,0,span,.064,.401,body);
  a.box(0,.113,0,span-.015,.018,.394,edgeMat);
  for(const s of [-1,1]){
    a.box(0,.083,s*.203,span-.074,.024,.010,edgeMat);
    for(const t of [-1,1]){
      const x=s*(half-.087),z=t*.144;
      a.cyl(x,.021,z,.048,.048,.048,iron,9,Math.PI/2);
    }
    const x=s*(half-.014);
    for(const z of [-.091,.091])a.rod([x-s*.014,.110,z],[x+s*.008,.143,z],.010,edgeMat,undefined,7);
    a.rod([x+s*.008,.143,-.092],[x+s*.008,.143,.092],.014,edgeMat,undefined,8);
  }
  if(target){
    a.box(0,.126,0,span-.105,.018,.333,brass);
    a.box(0,.138,0,span-.137,.014,.307,baize);
  }else{
    a.box(0,.13,0,span-.149,.026,.306,'carriageEarth');
    for(const z of [-.161,.161])a.box(0,.144,z,span-.108,.039,.026,body);
    for(const s of [-1,1]){
      a.box(s*(half-.061),.145,0,.028,.039,.340,body);
      a.box(0,.165,s*.161,span-.105,.009,.018,edgeMat);
    }
  }
}

type Botany={positions:number[];colors:number[];indices:number[]};
const bladeProfile=[[.29,.78],[.63,1],[.83,.65]];
function leaf(mesh:Botany,start:XYZ,angle:number,reach:number,rise:number,width:number,arch:number,base:T.Color,tip:T.Color){
  const dx=Math.cos(angle),dz=Math.sin(angle),first=mesh.positions.length/3;
  const add=(u:number,side:number,w:number)=>{
    const lift=Math.sin(Math.PI*u);
    mesh.positions.push(start[0]+dx*reach*u-dz*w*side,start[1]+rise*u+arch*lift+width*(1-Math.abs(side))*.31*lift,start[2]+dz*reach*u+dx*w*side);
    const t=.15+.70*u+(side===0?.12:0);
    mesh.colors.push(T.MathUtils.lerp(base.r,tip.r,t),T.MathUtils.lerp(base.g,tip.g,t),T.MathUtils.lerp(base.b,tip.b,t));
  };
  add(0,0,0);
  for(const [u,w] of bladeProfile)for(const side of [-1,0,1])add(u,side,width*w);
  add(1,0,0);
  const indices=mesh.indices;
  indices.push(first,first+2,first+1,first,first+3,first+2);
  for(let row=0;row<2;row++)for(let j=0;j<2;j++){
    const a=first+1+row*3+j,b=a+3;
    indices.push(a,a+1,b,b,a+1,b+1);
  }
  indices.push(first+7,first+8,first+10,first+8,first+9,first+10);
}

function plantBed(a:Builder,length:number,index:number){
  const variety=plants[index],leaves=new T.Color(variety.leaves),tips=new T.Color(variety.tips),petal=new T.Color(variety.flowers);
  const inner=petal.clone().lerp(new T.Color('#8c5968'),.44);
  const mesh:Botany={positions:[],colors:[],indices:[]};
  for(let seed=0;seed<length;seed++){
    const x=(seed-(length-1)*.5)*railPitch*.87,z=Math.sin(seed*3.53+index)*.022;
    const base:XYZ=[x,.146,z],phase=seed*2.03+index*.94;
    const upright=variety.kind==='iris'||variety.kind==='lily';
    const count=variety.kind==='aster'?8:upright?5:6;
    for(let i=0;i<count;i++){
      const phi=phase+i*tau/count,span=variety.kind==='violet'?.052:upright?.023:.035;
      leaf(mesh,base,phi,.103+.025*Math.cos(i+seed),upright?.103:.026+.020*((i+seed)%2),span,.037,leaves,tips);
    }
    const centre:XYZ=[x+.013*Math.cos(phase),.265+.013*Math.sin(phase),z+.013*Math.sin(phase)];
    a.rod(base,centre,.009,'gardenRachis',.006,6);
    if(variety.kind==='iris'||variety.kind==='lily'){
      for(let j=0;j<3;j++){
        const phi=phase+j*tau/3;
        leaf(mesh,centre,phi,.079,-.024,.028,.042,inner,petal);
        leaf(mesh,centre,phi+1.05,variety.kind==='iris'?.047:.066,variety.kind==='iris'?.070:.033,.027,.021,inner,petal);
      }
      a.ball(centre[0],centre[1]+.013,centre[2],.020,.026,.020,'gardenPollen',7);
    }else{
      const petals=variety.kind==='rose'?7:variety.kind==='violet'?5:variety.kind==='aster'?11:9;
      const width=variety.kind==='aster'?.014:variety.kind==='daisy'?.019:.031;
      for(let j=0;j<petals;j++){
        const phi=phase+j*tau/petals;
        leaf(mesh,centre,phi,.076,.020,width,.015,inner,petal);
        if(variety.kind==='rose'||variety.kind==='aster')leaf(mesh,centre,phi+.39,.046,.042,width*.71,.010,inner,petal);
      }
      a.ball(centre[0],centre[1]+.024,centre[2],.022,.015,.022,'gardenPollen',8);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(mesh.positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(mesh.colors,3));
  geometry.setIndex(mesh.indices);
  geometry.computeVertexNormals();
  a.add(geometry,'carriagePetals',new T.Matrix4());
}

function carriage(a:Builder,c:PlantCart){
  const target=c.id===cart.id,index=target?0:(c.style-1)%plants.length;
  place(a,cartCentre(c),c.axis==='x'?0:-Math.PI/2,()=>{
    trayFrame(a,c.length,target,index);
    if(!target)plantBed(a,c.length,index);
  });
}

const hingeY=deckY+.151,hingeZ=keyHome[2]-.167;
function hood(a:Builder){
  const [cx,,cz]=keyHome,offset=cart.length*railPitch*.5-.13;
  for(const s of [-1,1]){
    const x=cx+s*offset;
    const arch:XYZ[]=[[x,hingeY,hingeZ],[x,hingeY+.085,cz-.141],[x,hingeY+.123,cz-.086],[x,hingeY+.137,cz],[x,hingeY+.123,cz+.086],[x,hingeY+.085,cz+.141],[x,hingeY,cz+.165]];
    ribbon(a,arch,.010,brass,7);
    a.rod([x-.043,hingeY,hingeZ],[x+.043,hingeY,hingeZ],.019,brass,undefined,8);
  }
  const latchX=cx+.105;
  const retainingBow:XYZ[]=[[latchX,hingeY,hingeZ],[latchX,hingeY+.092,cz-.133],[latchX,hingeY+.134,cz-.035],[latchX,hingeY+.126,cz+.073],[latchX,hingeY+.074,cz+.146],[latchX,hingeY,cz+.165]];
  ribbon(a,retainingBow,.007,bronze,6);
  for(const side of [-1,1])a.rod([cx-offset,hingeY+.121,cz+side*.089],[cx+offset,hingeY+.121,cz+side*.089],.006,bronze,undefined,6);
  a.rod([cx-offset,hingeY+.078,cz-.147],[cx+offset,hingeY+.078,cz-.147],.009,bronze,undefined,7);
  a.rod([cx-offset,hingeY,cz+.164],[cx+offset,hingeY,cz+.164],.010,bronze,undefined,7);
  a.box(cx+.236,hingeY-.004,cz+.171,.065,.018,.029,brass);
}

function cartKey(a:Builder){
  const start=a.parts.length;
  drawWardKey(a,[0,0,0],chapterKeyLength.garden,-.085);
  const mount=new T.Matrix4().makeRotationX(-Math.PI/2).setPosition(keyHome[0]+keySeatOffset,keyHeight,keyHome[2]);
  for(let i=start;i<a.parts.length;i++)a.parts[i].m.premultiply(mount);
}

const lidPose=new T.Matrix4();

export const gardenTransfer:HouseObject={
  id:'plantcarts',room:'garden',revision:'garden-rail-carts-1',slidingRails:true,latches:true,
  name:['Садовые тележки','Potting trolleys'],
  goal:['Сдвигайте тележки вдоль полозьев. Освободите путь для ключа к лотку справа.','Slide each trolley along its rails. Clear a path for the key to the brass dock on the right.'],
  success:['Ключ можно взять из лотка.','Take the key from the dock.'],
  working:['Тележка заезжает в лоток, и защёлка открывается.','The trolley rolls into the dock and the cover unlatches.'],
  blocked:()=>['Тележка упёрлась. Сначала освободите соседнюю клетку.','The trolley is blocked. Clear the space beside it first.'],
  origin:[1.978,-4.795,1.512],yaw:-Math.PI/2,eye:[.23,5.33,1.66],look:[.23,1.46,.10],width:3.64,height:2.91,
  voice:'wheel',completionSeconds:1.60,pickup:{point:offeredKey,radius:.27,carrier:cart.id},
  practical:{point:[offeredKey[0]+.08,offeredKey[1]+.33,keyHome[2]-.18],color:[1,.69,.40],power:.24},
  controls:gardenControls,isSolved:gardenSolved,hint:gardenHint,canSet:gardenCanSet,validValues:gardenValidValues,
  build({a,part}){
    materials(a);
    part('support',()=>{bench(a);receiveDock(a)});
    for(const c of plantCarts)part(c.id,()=>carriage(a,c));
    part('keyCart:lid',()=>hood(a));
    part('reward-key',()=>cartKey(a));
    part('dock-latch',()=>{
      const x=edge+.41,z=keyHome[2]+.225;
      a.box(x,deckY+.089,z,.22,.057,.050,iron);
      a.box(x-.106,deckY+.112,z-.020,.046,.039,.086,brass);
    });
  },
  pose(p){
    const dock=T.MathUtils.smootherstep(p.phase,.06,.67),settle=T.MathUtils.smoothstep(p.phase,.53,.70);
    const travel=(p.shown(cart.id)-cart.start)*railPitch+cartExit*dock+.015*Math.sin(settle*Math.PI);
    const open=T.MathUtils.smootherstep(p.phase,.57,.95);
    p.shift(cart.id,travel,0,0);
    p.shift('reward-key',travel,.020*open,0);
    p.visible('reward-key',!p.keyTaken);
    p.shift('dock-latch',.060*T.MathUtils.smoothstep(p.phase,.48,.68),0,0);
    const angle=-1.78*open,cos=Math.cos(angle),sin=Math.sin(angle);
    lidPose.makeRotationX(angle);
    lidPose.setPosition(travel,hingeY*(1-cos)+hingeZ*sin,hingeZ*(1-cos)-hingeY*sin);
    p.matrix('keyCart:lid',lidPose);
  }
};
