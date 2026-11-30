import {Matrix4,Vector3} from 'three';
import type {Builder} from '../../src/geometry';
import type {Control,HouseObject,InstrumentMove,Words,XYZ} from '../../src/objects/types';
import {finish,place,ribbon,solid,type Point2} from '../era-craft';
import {promptOrigin,theatreWalk} from '../theatre-walk';
import {pin} from './optician';
import {dressFly,dressHem,hangDrop,rigFly,sewTier} from './theatre-drapes';
import {chapterKeyLength,drawWardKey} from './ward-key';
import {keyContact,keyHooks} from './key-stand';

const bronze='lanternGunmetal',brass='lanternBrass',copper='lanternCopper',gold='lanternEdge';
const iron='lanternIron',black='lanternVitreous',ivory='lanternIvory';
const trayFelt='lanternVelvet',hemp='theatreLiftRope';
const pitch=.295,tilt=.48,co=Math.cos(tilt),si=Math.sin(tilt);
const deskX=-.19,deskY=1.62,deskZ=.24;
const origin=promptOrigin;
const normal:XYZ=[0,si,co];
const faceFrame=new Matrix4().makeRotationX(-tilt).setPosition(deskX,deskY,deskZ);
const facePoint=(x:number,y:number,depth:number):XYZ=>[deskX+x,deskY+y*co+depth*si,deskZ-y*si+depth*co];
const flyFoot:XYZ=[.554,2.66,-1.52],roll=-1.46;
const keyPin:XYZ=[0,.004,.069];
const prizeAt:XYZ=[flyFoot[0]+keyPin[0],flyFoot[1]+keyPin[1],flyFoot[2]+keyPin[2]];
const flyHead=8.008,bridle=.603,flyTravel=4.48;
const even=(value:number,from:number,to:number)=>{const t=Math.max(0,Math.min(1,(value-from)/(to-from)));return t*t*(3-2*t);};
const label=(english:string):Words=>[english,english];
const start='1100101010111110';
const lines=Array.from({length:16},(_,index)=>{
  const row=index>>2,column=index&3,x=(column-1.5)*pitch,y=(1.5-row)*pitch;
  const id='line'+(row+1)+(column+1);
  return {id,index,row,column,x,y,point:facePoint(x,y,.101),mask:(15<<(row*4))|(0x1111<<column)};
});
const address=new Map(lines.map(s=>[s.id,s]));
const controls:Control[]=lines.map(s=>({id:s.id,label:label('Lift line '+(s.row+1)+', curtain '+(s.column+1)),
  point:s.point,min:0,max:1,start:Number(start[s.index]),goal:0,axis:normal,step:0}));
function operate(values:number[],move:InstrumentMove){
  const spindle=address.get(move.id);
  if(!spindle||move.target!==undefined||values.length!==16)return null;
  return values.map((value,index)=>value^((spindle.mask>>index)&1));
}
function next(values:number[]):InstrumentMove|null{
  let presses=0;
  for(const cell of lines)if(values[cell.index])presses^=cell.mask;
  const first=lines.find(s=>presses&(1<<s.index));
  return first?{id:first.id}:null;
}
function onDesk(a:Builder,draw:()=>void){
  const from=a.parts.length;draw();
  for(let i=from;i<a.parts.length;i++)a.parts[i].m.premultiply(faceFrame);
}

function finishes(a:Builder){
  finish(a,bronze,'#654f4e',.56,.42,.09);finish(a,brass,'#b78b53',.64,.38,.20);
  finish(a,copper,'#955a43',.57,.43,.14);finish(a,gold,'#ecc984',.59,.35,.26);
  finish(a,iron,'#3e3949',.43,.44,.10);finish(a,black,'#343947',.30,.43,.14);
  finish(a,ivory,'#f3dfaf',.18,.56,.40);
  finish(a,trayFelt,'#732f47',.025,.94,.16);
  finish(a,'theatreRibbonShade','#4c2538',.023,.95,.10);
  dressFly(a);
}
function carriage(a:Builder){
  for(const x of [-.858,.819])for(const z of [-.528,.402]){
    a.lathe(x,.011,z,[[.072,0],[.088,.022],[.083,.049],[.063,.061],[.047,.093],[.063,.127],[.068,.151],[.048,.165],[.045,.25],[.056,.31],[.050,.375],[.066,.468],[.068,.531],[.078,.558],[.079,.615],[.089,.648]],'woodgrain',12);
    a.cyl(x,.160,z,.068,.071,.017,brass,10);
  }
  a.box(-.020,.670,-.066,1.98,.098,1.154,'oak');
  a.box(-.020,.716,-.066,2.02,.043,1.191,brass);
  a.box(-.020,.758,-.066,1.984,.067,1.155,'woodgrain');
  a.box(-.020,.915,-.226,1.900,.265,.647,'woodgrain');
  for(const x of [-.874,.814])a.box(x,.899,.302,.224,.275,.404,'oak');
  a.box(-.019,1.050,-.054,2.006,.062,1.182,'oak');
  a.box(-.019,1.088,-.054,2.028,.028,1.199,brass);
  a.box(-.018,1.111,-.052,2.020,.021,1.171,'woodgrain');
  a.rod([-.852,.27,-.518],[-.852,.27,.393],.034,'oak',.034,8);
  a.rod([.817,.27,-.518],[.817,.27,.393],.034,'oak',.034,8);
  a.rod([-.854,.274,-.432],[.820,.274,-.432],.042,'woodgrain',.042,8);
  for(const s of [-1,1]){
    const x=deskX+s*.652;
    a.rod([x,1.108,-.39],facePoint(s*.63,.53,-.082),.032,copper,.024,8);
    a.box(x,1.143,-.398,.139,.050,.154,bronze);
  }
  onDesk(a,()=>{
    a.box(0,0,-.048,1.406,1.378,.083,'woodgrain');
    a.box(0,0,.001,1.352,1.331,.026,bronze);a.box(0,0,.018,1.312,1.294,.017,black);
    for(const s of [-1,1]){
      a.box(s*.665,0,.032,.038,1.352,.050,brass);a.box(0,s*.659,.031,1.365,.034,.050,brass);
      for(const t of [-1,1])pin(a,s*.65,t*.637,.063,.020,gold,iron,s*t*.39);
    }
    for(const {x,y} of lines){
      a.cyl(x,y,.055,.111,.111,.029,iron,16,Math.PI/2);
      a.cyl(x,y,.074,.103,.103,.021,brass,18,Math.PI/2);
      a.cyl(x,y,.090,.093,.093,.017,black,18,Math.PI/2);
      for(const side of [-1,1])a.rod([x+side*.023,y+.111,.049],[x,y+.131,.049],.0065,gold,.0065,6);
      a.box(x,y-.117,.048,.014,.022,.012,copper);
    }
  });
}
function driveRack(a:Builder,line:number,horizontal:boolean){
  onDesk(a,()=>{
    const q=(line-1.5)*pitch;
    if(horizontal){
      a.rod([-.678,-q,.032],[.692,-q,.032],.009,brass,.009,6);
      a.box(.665,-q,.052,.056,.060,.038,copper);a.box(-.637,-q,.049,.044,.030,.022,gold);
    }else{
      a.rod([q,-.656,.028],[q,.677,.028],.008,copper,.008,6);
      a.box(q,.635,.048,.037,.050,.018,gold);
    }
  });
}
function promptFront(a:Builder){
  a.box(-.022,.906,.492,1.456,.231,.059,'woodgrain');
  a.box(-.022,.906,.524,1.349,.150,.022,bronze);
  a.box(-.022,.907,.538,1.289,.111,.015,black);
  for(const x of [-.146,.128])a.rod([x,.908,.539],[x,.903,.594],.018,brass,.018,7);
  a.rod([-.159,.900,.595],[.141,.900,.595],.025,brass,.025,9);
}
function prizeSilk(a:Builder){
  const tab:Point2[]=[[-.192,.317],[.192,.317],[.171,.211],[.163,-.213],[.112,-.280],[0,-.359],[-.112,-.280],[-.163,-.213],[-.171,.211]];
  solid(a,tab,-.014,.038,trayFelt);
  for(const side of [-1,1]){
    const trim:XYZ[]=[[side*.18,.291,.025],[side*.163,.210,.026],[side*.154,-.209,.026],[side*.103,-.273,.026],[0,-.345,.026]];
    ribbon(a,trim,.0065,brass,6);
    solid(a,[[side*.174,.298],[side*.123,.290],[side*.139,.10],[side*.143,-.055]],.025,.003,'theatreRibbonShade');
    a.rod([0,bridle,0],[side*.207,.337,.001],.010,hemp,.010,7);
    a.torus(side*.207,.335,0,.023,.0065,brass);
  }
  a.rod([-.220,.315,.011],[.220,.315,.011],.021,brass,.021,12);
  for(const side of [-1,1])a.ball(side*.233,.315,.011,.024,.028,.024,gold,10);
  a.rod([0,-.344,.016],[0,-.396,.016],.008,brass,.008,7);
  a.lathe(0,-.445,.016,[[.002,0],[.024,.025],[.020,.043],[.008,.051]],gold,9);
  a.cyl(-.023,.222,.034,.030,.030,.014,bronze,12,Math.PI/2);
  keyHooks(a,keyPin,chapterKeyLength.theatre,roll,gold,true);
}
function crank(a:Builder,x:number,y:number){
  onDesk(a,()=>{
    a.cyl(x,y,.112,.046,.065,.036,brass,14,Math.PI/2);
    a.box(x,y+.032,.148,.033,.143,.021,gold);
    a.ball(x,y-.045,.148,.030,.028,.018,bronze,9);
    a.cyl(x,y+.089,.166,.023,.023,.048,brass,9,Math.PI/2);
    a.ball(x,y+.089,.193,.038,.035,.035,ivory,10);
    a.cyl(x,y,.160,.019,.019,.010,iron,8,Math.PI/2);
  });
}

const drumPivot:XYZ=[.765,1.539,.042];
function winchBed(a:Builder){
  const [x,y,z]=drumPivot;
  a.box(x,1.15,z,.441,.061,.574,iron);
  for(const side of [-1,1]){
    const bearing=z+side*.229;
    for(const leg of [-1,1]){
      a.rod([x+leg*.168,1.193,bearing],[x+leg*.037,y,bearing],.032,brass,.039,8);
      a.box(x+leg*.168,1.20,bearing,.085,.048,.088,copper);
    }
    a.cyl(x,y,bearing,.062,.065,.048,iron,12,Math.PI/2);
  }
  for(const [lane,depth] of [[.124,-.071],[.151,.029],[.174,.126]]){
    a.rod([x+lane,y-.041,depth],[x+.171,1.20,depth-.076],.009,hemp,.009,6);
    a.torus(x+.171,1.162,depth-.081,.024,.008,brass,Math.PI*.5);
  }
  a.rod([x,1.119,-.29],[x,.078,-.303],.017,hemp,.017,7);
  a.rod([x,.077,-.303],[x,.060,-1.18],.014,hemp,.014,7);
  a.rod([x,.060,-1.18],[3.30,.072,-1.18],.014,hemp,.014,7);
  a.rod([3.30,.072,-1.18],[3.60,1.35,-1.94],.014,hemp,.014,7);
}

function windingDrum(a:Builder){
  const [x,y,z]=drumPivot;
  a.cyl(x,y,z,.138,.139,.342,'woodgrain',20,Math.PI*.5);
  for(let ring=-6;ring<=6;ring++)a.torus(x,y,z+ring*.022,.138,.014,hemp);
  for(const side of [-1,1]){
    a.torus(x,y,z+side*.174,.174,.018,brass);
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3+.12;
      a.rod([x,y,z+side*.174],[x+.173*Math.cos(angle),y+.173*Math.sin(angle),z+side*.174],.013,copper,.016,7);
    }
  }
  a.rod([x,y,z-.26],[x,y,z+.276],.036,bronze,.036,8);
}

const frame=new Matrix4(),swing=new Matrix4(),fromPivot=new Matrix4(),axis=new Vector3(...normal);
const lengths=new Float32Array(16);
const eye:XYZ=[.08,2.49,2.65],look:XYZ=[-.065,2.36,-.47];
export const lanternWorkshop:HouseObject={
  id:'lantern',room:'theatre',revision:'festoon-lift-lines-1',latches:true,
  name:label('The Curtain Machine'),
  goal:label('Raise all four curtains. Each crank reverses the lift lines in its row and column. The ivory knob points up when the line is raised.'),
  success:label('The exit key descends on the centre fly line.'),
  working:label('The centre fly takes its cue.'),origin,eye,look,width:2.52,height:4.24,
  rewardView:{eye:[.73,2.73,-.17],look:prizeAt,width:.74,height:.86,reveal:{from:.27,to:.85}},
  practical:{point:[.45,1.364,-.894],power:2.05,color:[1,.76,.50]},
  pickup:{point:prizeAt,radius:.235},
  controls,installation:theatreWalk(eye,look,controls.map(control=>control.id)),voice:'wheel',completionSeconds:2.56,
  instrument:{
    handles:lines.map((line,i)=>({id:line.id,label:controls[i].label,kind:'tap',point:()=>line.point})),
    apply:operate,next,moveSeconds:()=>.48
  },
  validValues:read=>lines.every(line=>read(line.id)===0||read(line.id)===1),
  isSolved:read=>lines.every(line=>read(line.id)===0),
  build({a,part}){
    finishes(a);part('support',()=>{carriage(a);promptFront(a);winchBed(a);rigFly(a);});
    part('drum',()=>windingDrum(a));
    for(let index=0;index<4;index++){
      part('horizontal'+index,()=>driveRack(a,index,true));part('vertical'+index,()=>driveRack(a,index,false));
      part('hem'+index,()=>dressHem(a,index));
    }
    for(const line of lines){
      part(line.id,()=>crank(a,line.x,line.y));
      part('festoon'+line.row+line.column,()=>sewTier(a,line.row,line.column));
    }
    part('prizeLine',()=>a.rod([flyFoot[0],flyHead,flyFoot[2]],[flyFoot[0],flyHead-1,flyFoot[2]],.011,hemp,.011,7));
    part('keyStand',()=>place(a,flyFoot,0,()=>prizeSilk(a)));
    part('keyImpression',()=>place(a,flyFoot,0,()=>keyContact(a,keyPin,chapterKeyLength.theatre,roll,.029,'#371c2b')));
    part('reward-key',()=>place(a,flyFoot,0,()=>drawWardKey(a,keyPin,chapterKeyLength.theatre,roll)));
  },
  pose(p){
    const act=p.act,active=act&&address.get(act.id);
    const fraction=act?.duration?Math.min(1,act.t/act.duration):1;
    const eased=even(fraction,0,1),kick=active?Math.sin(Math.PI*eased):0;
    let drumAngle=0;
    for(const line of lines){
      const value=p.value(line.id),prior=act?.before?.[line.index];
      const closed=prior===undefined?p.shown(line.id):prior+(value-prior)*eased;
      lengths[line.index]=closed;
      const radians=closed*Math.PI;
      if(line===active&&kick>.001){
        const [x,y,z]=line.point,press=-.023*kick;
        frame.makeTranslation(x,y+press*si,z+press*co).multiply(swing.makeRotationAxis(axis,radians)).multiply(fromPivot.makeTranslation(-x,-y,-z));
        p.matrix(line.id,frame);
      }else p.turn(line.id,line.point,normal,radians);
      drumAngle+=closed*(.82+line.column*.31+line.row*.17);
    }
    for(let i=0;i<4;i++){
      hangDrop(p,i,lengths);
      const rack=active?.column===i?.031*kick:0;
      p.shift('horizontal'+i,active?.row===i?.035*kick:0,0,0);p.shift('vertical'+i,0,rack*co,-rack*si);
    }
    const drop=even(p.phase,.13,.78),brake=even(p.phase,.68,.98);
    p.turn('drum',drumPivot,[0,0,1],drumAngle+kick*.39+drop*4.48/.152);
    const [x,y,z]=flyFoot,suspension=y+bridle,remaining=(1-drop)*flyTravel;
    const sway=.045*Math.sin(brake*Math.PI*2)*(1-brake);
    frame.makeRotationZ(sway).setPosition(x,suspension+remaining,z);
    frame.multiply(fromPivot.makeTranslation(-x,-suspension,-z));
    for(const id of ['keyStand','keyImpression','reward-key'])p.matrix(id,frame);
    p.scale('prizeLine',[x,flyHead,z],[1,flyHead-suspension-remaining,1]);
    const issued=p.phase>.13;
    p.visible('prizeLine',issued);p.visible('keyStand',issued);
    p.visible('reward-key',issued&&!p.keyTaken);p.visible('keyImpression',issued&&!p.keyTaken);
  }
};
