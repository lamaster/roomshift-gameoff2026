import type {Builder} from '../../src/geometry';
import type {Control,HouseObject,ReadControl,Words,XYZ} from '../../src/objects/types';
import {panel,place,ribbon,solid,type Point2} from '../era-craft';
import {alongWall,cabinetTimber as t,corner,joineryPalette,type WallSide} from '../joinery-finish';
import {drawWardKey} from './ward-key';

const keyLength=.60;
const names=['mantel','cornerPin','reed','keeper','frieze'] as const;
const labels:Words[]=[['Перо над камином','Mantel feather'],['Угловой штифт','Corner stile'],
  ['Боковая створка','Side shutter'],['Вставка фриза','Cornice keeper'],['Потайной ящик','Frieze drawer']];
const limits=[2,1,2,1,1];
const final=[0,1,1,1,1];
const anchors:XYZ[]=[[-1.81,-2.124,-4.178],[-3.765,-1.721,-4.232],[-4.213,-2.202,-3.254],
  [-4.211,-1.622,-2.645],[-4.120,-1.191,-3.133]];
const axes:XYZ[]=[[-1,0,0],[0,1,0],[0,0,1],[0,1,0],[1,0,0]];
const travel=[.385,.394,.321,.292,.648];
const controls:Control[]=names.map((id,i)=>({
  id,label:labels[i],point:anchors[i],min:0,max:limits[i],start:0,goal:final[i],axis:axes[i],step:travel[i],
  voice:i===1?'metal':'wood'
}));
const keyCenter:XYZ=[corner+.180,-1.021,-3.114];
const keyOut:XYZ=[keyCenter[0]+travel[4],keyCenter[1],keyCenter[2]];
const valuesFrom=(read:ReadControl)=>names.map(id=>read(id));
const code=(v:number[])=>v[0]+3*(v[1]+2*(v[2]+3*(v[3]+2*v[4])));

function fits(v:number[],index:number,to:number){
  if(!Number.isInteger(to)||to<0||to>limits[index]||to===v[index])return false;
  const [feather,pin,shutter,keeper,drawer]=v;
  switch(index){
    case 0:return shutter===0&&keeper===0&&drawer===0;
    case 1:return feather===2&&shutter===0&&keeper===0&&drawer===0;
    case 2:return feather===0&&pin===1&&drawer===0&&(keeper===0||Math.min(shutter,to)>=1);
    case 3:return feather===0&&pin===1&&shutter===2&&drawer===0;
    case 4:return feather===0&&pin===1&&shutter===1&&keeper===1;
    default:return false;
  }
}

type Route={id:string;target:number};
const towardOpen=new Map<number,Route|null>([[code(final),null]]);
const pending=[final];
for(let row=0;row<pending.length;row++){
  const pose=pending[row];
  for(let index=0;index<names.length;index++)for(const direction of [-1,1]){
    const to=pose[index]+direction;
    if(!fits(pose,index,to))continue;
    const other=pose.slice();other[index]=to;
    if(towardOpen.has(code(other)))continue;
    towardOpen.set(code(other),{id:names[index],target:pose[index]});pending.push(other);
  }
}

function plaque(w:number,h:number,c:number):Point2[]{
  const x=w/2,y=h/2;
  return [[-x+c,-y],[x-c,-y],[x,-y+c],[x,y-c],[x-c,y],[-x+c,y],[-x,y-c],[-x,-y+c]];
}
function inset(a:Builder,x:number,y:number,w:number,h:number,depth:number,material:string,cornerCut=.04){
  solid(a,plaque(w,h,Math.min(cornerCut,h*.28,w*.22)).map(([u,v])=>[x+u,y+v]),depth,.018,material);
}
function scrollGrip(a:Builder,x:number,y:number,depth:number,length:number,vertical=false){
  const from:[number,number]=[x-(vertical?0:length*.5),y-(vertical?length*.5:0)];
  const to:[number,number]=[x+(vertical?0:length*.5),y+(vertical?length*.5:0)];
  for(const [px,py] of [from,to]){
    a.cyl(px,py,depth,.047,.053,.021,t.brass,12,Math.PI/2);
    a.rod([px,py,depth+.009],[px,py,depth+.072],.028,t.iron,.027,9);
  }
  a.rod([from[0],from[1],depth+.081],[to[0],to[1],depth+.081],.040,t.oak,.040,10);
  for(const [px,py] of [from,to])a.ball(px,py,depth+.081,.047,.047,.048,t.light,9);
}
function leafInlay(a:Builder,x:number,y:number,z:number,scale:number,reverse=false){
  const s=reverse?-1:1;
  const points:Point2[]=[[-.54,-.055],[-.27,.10],[.05,.129],[.32,.075],[.52,-.091],[.16,-.104],[-.16,-.143]];
  solid(a,points.map(([u,v])=>[x+s*u*scale,y+v*scale]),z,.009,t.oak);
  ribbon(a,[[-.452,.003],[-.15,.010],[.17,.007],[.46,-.073]].map(([u,v])=>[x+s*u*scale,y+v*scale,z+.011]),.009*scale,t.dark,6);
  for(const j of [-.21,0,.18])ribbon(a,[[x+s*j*scale,y+.01*scale,z+.011],[x+s*(j-.12)*scale,y+.073*scale,z+.011]],.0065*scale,t.rose,6);
}
function slideBed(a:Builder,side:WallSide,u:number,y:number,w:number,h:number,vertical=false){
  alongWall(a,side,u,y,.153,()=>{
    inset(a,0,0,w+.12,h+.12,-.03,t.oak,.055);
    inset(a,0,0,w+.056,h+.056,-.009,t.dark,.046);
    inset(a,0,0,w,h,.012,t.shadow,.028);
    for(const s of [-1,1]){
      if(vertical)a.box(s*(w*.5-.014),0,.029,.019,h-.09,.023,t.brass);
      else a.box(0,s*(h*.5-.014),.029,w-.09,.020,.023,t.brass);
    }
  });
}
function support(a:Builder){
  slideBed(a,'north',2.27,-2.124,2.52,.348);
  slideBed(a,'north',.795,-1.595,.358,1.24,true);
  slideBed(a,'west',1.580,-2.202,1.89,.664);
  slideBed(a,'west',1.917,-1.584,.322,.855,true);
  const borders:[WallSide,number,number][]=[['north',.405,.80],['west',.715,1.41]];
  for(const [side,u,w] of borders)alongWall(a,side,u,-2.124,.149,()=>{
    a.box(0,0,-.024,w,.181,.095,t.rose);a.box(0,.068,.030,w,.021,.024,t.oak);
    a.box(0,-.061,.03,w,.019,.024,t.brass);
  });
  alongWall(a,'west',1.427,-1.148,.155,()=>{
    a.box(0,0,-.117,1.79,.389,.099,t.dark);
    for(const x of [-.863,.863]){a.box(x,0,.039,.105,.38,.212,t.burr);a.box(x,0,.153,.069,.42,.025,t.oak);}
    for(const y of [-.221,.215]){
      a.box(0,y,.014,1.841,.066,.265,t.walnut);
      a.box(0,y,.158,1.899,.043,.032,t.oak);
    }
  });
  for(const [u,w] of [[.411,.524],[2.477,.617]])alongWall(a,'west',u,-2.26,.115,()=>{
    a.box(0,0,0,w,.993,.077,t.rose);panel(a,0,0,.044,w-.049,.935,t.sprig);
  });
  alongWall(a,'west',1.55,-.385,.109,()=>{
    a.box(0,0,0,2.36,.712,.1,t.dark);a.box(0,0,.056,2.30,.655,.025,t.oak);
    a.box(0,0,.078,2.26,.616,.026,t.burr);
    panel(a,0,0,.094,2.22,.576,t.sprig);
  });
}
function feather(a:Builder){
  alongWall(a,'north',2.66,-2.124,.212,()=>{
    inset(a,0,0,1.611,.290,-.024,t.walnut,.06);
    inset(a,0,0,1.558,.235,0,t.burr,.053);
    leafInlay(a,-.295,0,.029,.71,true);
    scrollGrip(a,.090,0,.071,.281);
    a.box(-.735,.002,.035,.044,.943*.22,.036,t.light);
  });
}
function cornerPin(a:Builder){
  alongWall(a,'north',.795,-1.722,.219,()=>{
    inset(a,0,.052,.272,.733,-.03,t.walnut,.06);
    inset(a,0,.052,.206,.612,0,t.rose,.04);
    a.box(0,-.275,.010,.082,.194,.097,t.brass);
    for(const s of [-1,1])a.rod([s*.063,.05,.017],[0,.249,.019],.011,t.oak,.012,6);
  });
}
function shutter(a:Builder){
  alongWall(a,'west',1.306,-2.202,.219,()=>{
    inset(a,0,0,1.031,.586,-.027,t.walnut,.059);
    inset(a,0,0,.976,.532,0,t.oak,.046);
    inset(a,0,0,.938,.487,.023,t.burr,.038);
    panel(a,0,0,.044,.895,.453,t.sprig);
  });
}
function keeper(a:Builder){
  alongWall(a,'west',1.915,-1.626,.212,()=>{
    inset(a,0,.037,.239,.462,-.022,t.burr,.045);
    inset(a,0,.037,.182,.399,.001,t.oak,.038);
    a.box(0,-.211,.028,.077,.135,.069,t.brass);
  });
}
function drawer(a:Builder){
  alongWall(a,'west',1.427,-1.199,.310,()=>{
    const w=1.59;
    a.box(0,-.111,-.285,w,.048,.64,t.walnut);
    a.box(0,-.079,-.277,w-.040,.018,.567,t.velvet);
    for(const x of [-.772,.772])a.box(x,-.051,-.273,.052,.184,.586,t.burr);
    a.box(0,-.014,-.568,w-.07,.259,.049,t.walnut);
    inset(a,0,0,1.696,.289,-.016,t.walnut,.052);
    inset(a,0,0,1.648,.224,.006,t.oak,.045);
    inset(a,0,0,1.605,.192,.027,t.burr,.035);
    leafInlay(a,-.552,0,.051,.379);leafInlay(a,.552,0,.051,.379,true);
  });
}
function keyCradle(a:Builder){
  alongWall(a,'west',1.446,-1.046,.092,()=>{
    inset(a,0,0,.873,.347,0,t.dark,.051);
    inset(a,0,0,.824,.306,.022,t.velvet,.037);
    for(const x of [-.203,.190])a.rod([x,-.053,.043],[x,-.022,.084],.013,t.brass,.012,7);
  });
}

const fixed=(n:number)=>Math.max(0,Math.min(1,n));
const proximal=(x:number,target:number)=>Math.max(0,1-Math.abs(x-target));
export const marquetryWall:HouseObject={
  id:'marquetrywall',room:'joinery',revision:'interlocking-intarsia-1',name:['Стены краснодеревщика','The cabinetmaker’s walls'],
  goal:['Освободите вставки в обеих стенах и вытяните потайной ящик.','Release the inlays in both walls and draw out the secret drawer.'],
  success:['Потайной ящик открыт.','The hidden drawer is open.'],
  working:['Фриз освобождает бархатный футляр.','The frieze releases its velvet key case.'],
  blocked:()=>['Торец упёрся в поперечную вставку.','The end meets another piece of wood.'],
  origin:[0,0,0],eye:[-.98,-1.32,-.92],look:[-3.07,-1.83,-4.014],width:4.10,height:2.76,
  controls,latches:true,slidingRails:true,voice:'wood',completionSeconds:1.12,
  pickup:{point:keyOut,radius:.276,carrier:'frieze'},
  practical:{point:[-3.14,-1.65,-3.55],color:[1,.74,.49],power:.30},
  installation:{
    stations:[
      {id:'chimney',label:['Каминное зеркало','Overmantel'],eye:[-.76,-1.42,-1.34],look:[-2.95,-1.83,-4.21],fov:63,minHorizontalFov:63,controls:['mantel','cornerPin']},
      {id:'frieze',label:['Угловой фриз','Corner frieze'],eye:[-1.674,-1.174,-1.24],look:[-4.33,-1.692,-3.06],fov:58,minHorizontalFov:57,controls:['reed','keeper','frieze']}
    ],
    arrivalView:{eye:[-2.39,-.647,-2.11],look:keyOut,fov:58},follow:()=>null
  },
  canSet:(id,_from,to,read)=>fits(valuesFrom(read),names.findIndex(name=>name===id),to),
  releaseCue(id,read){
    if(id==='mantel'){
      if(read('mantel')===2)return 'cornerPin';
      if(read('mantel')===0&&read('cornerPin')===1)return 'reed';
    }
    if(id==='reed'){
      if(read('reed')===2)return 'keeper';
      if(read('reed')===1&&read('keeper')===1)return 'frieze';
    }
    return null;
  },
  validValues:read=>towardOpen.has(code(valuesFrom(read))),
  hint:read=>towardOpen.get(code(valuesFrom(read)))??null,
  isSolved:read=>read('frieze')===1,
  build({a,part}){
    joineryPalette(a);part('support',()=>support(a));
    part('mantel',()=>feather(a));part('cornerPin',()=>cornerPin(a));part('reed',()=>shutter(a));
    part('keeper',()=>keeper(a));part('frieze',()=>drawer(a));
    part('cornerPin:edge',()=>alongWall(a,'north',.795,-1.721,.198,()=>scrollGrip(a,0,0,.001,.215,true)));
    part('reed:edge',()=>alongWall(a,'west',1.306,-2.202,.231,()=>scrollGrip(a,0,0,.001,.253)));
    part('keeper:edge',()=>alongWall(a,'west',1.915,-1.622,.201,()=>scrollGrip(a,0,0,.001,.126,true)));
    part('frieze:edge',()=>alongWall(a,'west',1.427,-1.191,.284,()=>scrollGrip(a,0,0,.001,.224)));
    part('cradle',()=>keyCradle(a));
    part('reward-key',()=>place(a,keyCenter,Math.PI/2,()=>drawWardKey(a,[0,0,0],keyLength,-.17)));
  },
  pose(p){
    const feather=p.shown('mantel'),pin=p.shown('cornerPin'),shutter=p.shown('reed'),keeper=p.shown('keeper'),drawer=p.shown('frieze');
    const freePin=fixed((feather-1.55)/.45);
    const freeShutter=pin*proximal(feather,0);
    const freeKeeper=fixed((shutter-1.55)/.45);
    const freeDrawer=keeper*proximal(shutter,1);
    p.shift('cornerPin:edge',0,pin*travel[1],-.095+.181*freePin);
    p.shift('reed:edge',-.098+.194*freeShutter,0,shutter*travel[2]);
    p.shift('keeper:edge',-.106+.191*freeKeeper,keeper*travel[3],0);
    p.shift('frieze:edge',drawer*travel[4]-.091+.170*freeDrawer,0,0);
    const lift=.204*(1-fixed((drawer-.2)/.65));
    p.shift('cradle',drawer*travel[4],-lift,0);
    p.shift('reward-key',drawer*travel[4],-lift,0);
    p.visible('reward-key',p.phase>.13&&!p.keyTaken);
  }
};
