import {Matrix4} from 'three';
import type {Builder} from '../../src/geometry';
import type {Control,HouseObject,InstrumentMove,XYZ} from '../../src/objects/types';
import {ellipse,finish,panel,patch,stroke,type Brush} from '../era-craft';
import {chapterKeyLength,drawWardKey} from './ward-key';

const rows=4,columns=4,pitch=.430;
const axis:XYZ=[0,0,1];
const startPattern=['1011','0100','0101','0100'].join('');
const faceY=1.96,faceZ=.157;
const keyRest:XYZ=[-.25,.868,.150],drawerTravel=.441;
const deliveredKey:XYZ=[keyRest[0],keyRest[1],keyRest[2]+drawerTravel];
const slots=Array.from({length:rows*columns},(_,index)=>{
  const row=Math.floor(index/columns),col=index%columns;
  const id='lever'+(row+1)+(col+1),x=(col-1.5)*pitch,y=faceY+(1.5-row)*pitch;
  const maskX=0xf<<(row*columns),maskY=0x1111<<col;
  return {id,index,row,col,x,y,mask:maskX|maskY,point:[x,y,faceZ+.107] as XYZ};
});
const byId=new Map(slots.map(slot=>[slot.id,slot]));
const controls:Control[]=slots.map(slot=>({
  id:slot.id,label:['Ручка · ряд '+(slot.row+1)+', столбец '+(slot.col+1),'Handle · row '+(slot.row+1)+', column '+(slot.col+1)],
  point:slot.point,min:0,max:1,start:Number(startPattern[slot.index]),goal:0,axis,step:0
}));

function click(values:number[],move:InstrumentMove){
  const cell=byId.get(move.id);
  if(!cell||move.target!==undefined||values.length!==slots.length)return null;
  return values.map((value,index)=>value^((cell.mask>>>index)&1));
}

function nextPress(values:number[]):InstrumentMove|null{
  let required=0;
  for(const cell of slots)if(values[cell.index]===1)required^=cell.mask;
  if(!required)return null;
  const cell=slots.find(cell=>(required&(1<<cell.index))!==0)!;
  return {id:cell.id};
}

const smooth=(v:number,from:number,to:number)=>{const t=Math.max(0,Math.min(1,(v-from)/(to-from)));return t*t*(3-2*t);};
const evenEase=(t:number)=>Math.sin(Math.PI*Math.max(0,Math.min(1,t)));
const plunge=new Matrix4(),rotation=new Matrix4(),backToSpindle=new Matrix4();
const iron='plateOxide',nickel='plateNickel',brass='plateMount',highlight='plateAmber',dark='plateMortise',ivory='plateTick',slate='plateSlate',panelMat='platePanel',felt='plateVelvet';

function palette(a:Builder){
  finish(a,iron,'#454250',.44,.55,.04);
  finish(a,nickel,'#9da6b1',.53,.41,.11);
  finish(a,brass,'#b69161',.54,.42,.12);
  finish(a,highlight,'#f2cf8f',.36,.38,.38);
  finish(a,dark,'#302636',.24,.63,.047);
  finish(a,ivory,'#f3dfba',.18,.58,.30);
  finish(a,slate,'#414859',.2,.63,.10);
  finish(a,panelMat,'#334452',.23,.62,.095);
  finish(a,felt,'#782f4a',.04,.89,.09);
  finish(a,'plateCeramic','#c2afac',.10,.42,.13);
  finish(a,'plateGlass','#564c66',.24,.31,.14);
  const picture=a.canvasMat('plateContactImage',208,148,(c,w,h)=>exposedPlate(c,w,h),{roughness:.45});
  picture.userData.glow=.21;picture.userData.spec=.17;
}

function exposedPlate(c:Brush,w:number,h:number){
  c.save();c.scale(w/208,h/148);
  c.fillStyle='#d0b9a1';c.fillRect(0,0,208,148);
  const sky=c.createLinearGradient(0,6,0,135);sky.addColorStop(0,'#534b56');sky.addColorStop(.57,'#a3a1a4');sky.addColorStop(1,'#5e5b68');
  c.fillStyle=sky;c.fillRect(6,6,196,136);ellipse(c,63,46,14,14,'#d5c9b6');
  patch(c,[[6,95],[27,72],[41,79],[66,52],[83,73],[96,74],[113,58],[135,83],[158,67],[177,79],[202,61],[202,119],[6,124]],'#686a77');
  patch(c,[[6,108],[31,98],[57,100],[78,91],[103,94],[124,83],[157,90],[180,82],[202,84],[202,113],[6,123]],'#454956');
  c.fillStyle='#a09da2';c.fillRect(6,111,196,31);
  for(let i=0;i<21;i++){
    const y=114+(i*13%25),x=6+(i*37%175);
    stroke(c,[[x,y],[x+5+(i%7),y-.7]],i%2?'#777985':'#c1bab4',1);
  }
  patch(c,[[81,123],[119,122],[115,126],[89,126]],'#424653');
  patch(c,[[104,90],[104,119],[84,120]],'#e4d5bb');
  patch(c,[[106,98],[117,118],[107,118]],'#beb5b7');
  stroke(c,[[104,89],[104,124]],'#5d5a61',1.6);c.restore();
}

function shell(a:Builder){
  for(const x of [-.865,.865])for(const z of [-.35,.134]){
    a.lathe(x,.012,z,[[.08,0],[.09,.025],[.094,.062],[.064,.115],[.079,.152],[.081,.206]],'woodgrain',10);
    a.cyl(x,.065,z,.089,.090,.020,brass,12);
  }
  a.box(0,.253,-.078,2.025,.142,.675,'oak');
  a.box(0,.316,-.085,1.99,.045,.665,brass);
  a.box(0,.514,-.093,1.946,.37,.630,'woodgrain');
  for(const x of [-.45,.45]){
    a.box(x,.520,.232,.838,.246,.041,'ebony');
    a.box(x,.520,.260,.779,.195,.015,'woodgrain');
    a.box(x,.542,.273,.230,.049,.016,brass);
    a.rod([x-.070,.491,.280],[x+.070,.491,.280],.013,iron,.013,8);
  }
  a.box(0,.699,-.088,1.99,.048,.663,'oak');
  for(const x of [-.855,.855])a.box(x,.851,-.067,.232,.286,.633,'woodgrain');
  a.box(0,.824,-.257,1.716,.225,.177,dark);
  a.box(0,.998,-.086,1.965,.072,.667,'oak');
  a.box(0,1.031,-.078,2.00,.037,.667,brass);
  a.box(0,1.973,-.176,1.964,1.847,.418,'woodgrain');
  a.box(0,1.964,.041,1.840,1.788,.048,dark);
  a.box(0,1.964,.068,1.798,1.744,.028,panelMat);
  for(const x of [-.966,.966]){
    a.box(x,1.967,-.015,.097,1.821,.302,'oak');
    a.box(x,1.967,.141,.026,1.675,.015,brass);
  }
  a.box(0,2.920,-.096,2.07,.080,.692,'oak');
  a.box(0,2.883,-.057,2.038,.022,.614,brass);
  a.box(0,2.965,-.112,1.985,.030,.627,'woodgrain');
  for(const x of [-.918,.918])for(const y of [1.123,2.805]){
    a.cyl(x,y,.161,.035,.036,.016,brass,10,Math.PI/2);
    a.box(x,y,.171,.033,.004,.005,dark,0,0,x>.0?.43:-.46);
  }
  for(let line=0;line<4;line++){
    const x=(line-1.5)*pitch,y=faceY+(1.5-line)*pitch;
    a.box(0,y,.091,1.708,.043,.013,dark);
    a.box(x,faceY,.089,.043,1.701,.013,dark);
    for(const s of [-1,1]){
      a.box(s*.871,y,.125,.053,.092,.037,brass);
      a.box(x,faceY+s*.850,.120,.073,.035,.039,brass);
    }
    a.box(x,faceY+.854,.146,.011,.025,.009,ivory);
  }
  for(let i=0;i<4;i++){
    const y=.770+i*.042;
    a.box(.866,y,.259,.145,.021,.014,i%2?slate:'plateGlass');
    a.box(-.866,y,.259,.144,.021,.014,i%2?'plateGlass':iron);
  }
  for(const x of [-.612,.612]){
    a.box(x,.721,.170,.050,.025,.278,nickel);
    a.box(x,.735,.254,.073,.022,.066,brass);
  }
}

function drawLinks(a:Builder,axisName:'row'|'col',line:number){
  const horizontal=axisName==='row',across=horizontal?faceY+(1.5-line)*pitch:(line-1.5)*pitch;
  if(horizontal)a.rod([-.869,across,.109],[.869,across,.109],.012,brass,.012,7);
  else a.rod([across,faceY-.869,.099],[across,faceY+.869,.099],.010,nickel,.010,7);
  if(horizontal)a.box(-.817,across,.131,.068,.044,.023,highlight);
  else a.box(across,faceY-.800,.127,.036,.063,.022,nickel);
}

function bed(a:Builder,x:number,y:number){
  a.cyl(x,y,faceZ-.035,.151,.156,.041,iron,20,Math.PI/2);
  a.cyl(x,y,faceZ-.009,.143,.143,.016,brass,24,Math.PI/2);
  a.cyl(x,y,faceZ+.005,.129,.129,.015,slate,24,Math.PI/2);
  for(const sign of [-1,1]){
    const at=y+sign*.167;
    a.box(x,at,faceZ+.008,.035,.059,.018,dark);
    a.box(x,at,faceZ+.022,.018,.056,.007,ivory);
  }
}

function grip(a:Builder,x:number,y:number){
  a.cyl(x,y,faceZ+.024,.102,.107,.035,iron,20,Math.PI/2);
  a.cyl(x,y,faceZ+.046,.087,.090,.016,brass,16,Math.PI/2);
  a.box(x,y,faceZ+.062,.084,.190,.035,dark);
  a.box(x,y,faceZ+.083,.082,.172,.033,brass);
  a.box(x,y,faceZ+.101,.031,.186,.009,highlight);
  for(const s of [-1,1]){
    a.cyl(x,y+s*.092,faceZ+.084,.040,.042,.028,brass,12,Math.PI/2);
    a.box(x,y+s*.093,faceZ+.104,.031,.032,.011,highlight);
  }
}

function safelight(a:Builder){
  const x=.963,y=2.528,z=.095;
  a.box(x+.06,y,z-.05,.159,.587,.141,iron);
  a.box(x+.082,y,z+.01,.149,.548,.090,brass);
  a.box(x+.082,y,z+.063,.103,.422,.038,felt);
  for(const sign of [-1,1])a.box(x+.082,y+sign*.225,z+.077,.152,.034,.064,iron);
  a.rod([x+.028,y+.17,z+.11],[x+.028,y-.17,z+.11],.007,brass,.007,7);
  a.rod([x+.135,y+.17,z+.11],[x+.135,y-.17,z+.11],.007,brass,.007,7);
}

function drawer(a:Builder){
  a.box(0,.776,.004,1.455,.047,.492,'woodgrain');
  a.box(0,.795,-.103,1.370,.012,.254,felt);
  a.box(0,.868,.040,1.357,.160,.027,felt);
  for(const x of [-.713,.713])a.box(x,.828,-.003,.033,.115,.495,'oak');
  a.box(0,.837,-.212,1.426,.124,.036,'woodgrain');
  for(let card=0;card<3;card++){
    const x=.286+card*.045,y=.848+card*.009,z=.114-card*.032;
    a.box(x,y,z,.378,.171,.016,'plateCeramic',-.08,0,-.026+card*.040);
    if(card===0)panel(a,x,y+.002,z+.014,.347,.148,'plateContactImage');
  }
  const printsX=[-.383,-.125];
  for(const x of printsX)a.rod([x,.850,.048],[x,.845,.152],.011,brass,.010,7);
}

function frontLip(a:Builder){
  a.box(0,.855,.282,1.492,.260,.066,'woodgrain');
  a.box(0,.856,.318,1.409,.196,.021,brass);
  a.box(0,.856,.335,1.357,.149,.017,slate);
  for(const x of [-.618,.618])a.cyl(x,.857,.353,.023,.023,.009,'plateCeramic',10,Math.PI/2);
  for(const x of [-.181,.181])a.rod([x,.861,.342],[x,.848,.390],.024,brass,.023,8);
  a.rod([-.184,.846,.391],[.184,.846,.391],.023,'ebony',.023,10);
}

export const plateLock:HouseObject={
  id:'platelock',room:'studio',revision:'linked-levers-1',latches:true,
  name:['Ящик фотопластин','Plate drawer'],
  goal:['Поставьте все ручки вертикально по белым рискам. Одна ручка поворачивает весь свой ряд и столбец.','Set all the handles upright between the ivory marks. Each handle turns its whole row and column.'],
  success:['Тяги отпустили ящик. Ключ лежит рядом с фотопластинами.','The linkages released the drawer. The key is tucked beside the glass plates.'],
  working:['Отходят запорные полосы.','The retaining bars slide clear.'],
  origin:[2.40,-3.593,3.15],yaw:Math.PI,eye:[-.08,1.90,2.12],look:[.012,1.674,.150],width:2.29,height:3.10,
  voice:'wheel',controls,completionSeconds:1.55,pickup:{point:deliveredKey,radius:.21},
  practical:{point:[.99,2.50,.305],power:.24,color:[1,.57,.46]},
  instrument:{
    handles:controls.map((control,i)=>({id:control.id,label:control.label,kind:'tap',point:()=>slots[i].point})),
    apply:click,next:nextPress
  },
  validValues:read=>slots.every(slot=>read(slot.id)===0||read(slot.id)===1),
  isSolved:read=>slots.every(slot=>read(slot.id)===0),
  build(k){
    const a=k.a;palette(a);
    k.part('support',()=>{shell(a);safelight(a);for(const {x,y} of slots)bed(a,x,y);});
    for(let n=0;n<4;n++){
      k.part('rackH'+n,()=>drawLinks(a,'row',n));
      k.part('rackV'+n,()=>drawLinks(a,'col',n));
    }
    for(const s of [-1,1])k.part('keeper'+(s+1),()=>{
      a.box(s*.740,.961,.294,.181,.055,.053,iron);
      a.box(s*.717,.967,.326,.091,.026,.020,nickel);
    });
    for(const {id,x,y} of slots)k.part(id,()=>grip(a,x,y));
    k.part('plateTray',()=>drawer(a));k.part('trayFront',()=>frontLip(a));
    k.part('reward-key',()=>drawWardKey(a,keyRest,chapterKeyLength.studio,-.065));
  },
  pose(p){
    const pressed=p.act&&byId.get(p.act.id),tap=p.act?evenEase(p.act.t/.265):0;
    for(const cell of slots){
      const angle=p.shown(cell.id)*Math.PI*.5;
      if(cell===pressed&&tap>.001){
        plunge.makeTranslation(cell.x,cell.y,-.025*tap)
          .multiply(rotation.makeRotationZ(angle))
          .multiply(backToSpindle.makeTranslation(-cell.x,-cell.y,0));
        p.matrix(cell.id,plunge);
      }else p.turn(cell.id,cell.point,axis,angle);
    }
    for(let n=0;n<4;n++){
      p.shift('rackH'+n,pressed?.row===n?.034*tap:0,0,0);
      p.shift('rackV'+n,0,pressed?.col===n?.031*tap:0,0);
    }
    const free=smooth(p.phase,.02,.26),travel=smooth(p.phase,.20,.92)*drawerTravel;
    for(const s of [-1,1])p.shift('keeper'+(s+1),s*free*.100,0,0);
    p.shift('plateTray',0,0,travel);p.shift('reward-key',0,0,travel);
    p.shift('trayFront',0,-smooth(p.phase,.39,.91)*.219,travel);
    p.visible('reward-key',!p.keyTaken&&p.phase>.27);
  }
};
