import {BufferGeometry,Color,Float32BufferAttribute,MathUtils,Matrix4,Vector3} from 'three';
import type {Builder} from '../../src/geometry';
import type {HouseObject,InstrumentHandle,InstrumentMove,XYZ,Words} from '../../src/objects/types';
import {finish,ribbon,tau} from '../era-craft';
import {chapterKeyLength,drawWardKey} from './ward-key';

type PianoNote={id:string;x:number;tone:number;name:Words;enamel:string;hue:string};
const notes:PianoNote[]=[
  {id:'noteC',x:-.60,tone:261.63,name:['До, низкая клавиша','C, lowest key'],enamel:'birdRuby',hue:'#9e4755'},
  {id:'noteD',x:-.30,tone:293.66,name:['Ре','D'],enamel:'birdAmber',hue:'#d18e54'},
  {id:'noteE',x:0,tone:329.63,name:['Ми','E'],enamel:'birdCream',hue:'#e4cc8c'},
  {id:'noteG',x:.30,tone:392,name:['Соль','G'],enamel:'birdBlue',hue:'#728da6'},
  {id:'noteA',x:.60,tone:440,name:['Ля, высокая клавиша','A, highest key'],enamel:'birdViolet',hue:'#aa82ae'}
];
const phrase=['noteC','noteE','noteD','noteG','noteE','noteA'];
const noteIds=new Set(notes.map(note=>note.id));
const cabinet='salonCase',brass='salonGilt',gold='salonFoil',ebony='salonNight',copper='salonCopper',ivory='salonIvory',plum='songBurgundy';
const beak='songBeak',black='songEye',blue='songCobalt',lightBlue='songSapphire';
const nestZ=-.348,nestY=1.716;
const takeAt:XYZ=[0,nestY+.018,nestZ+.013];
const replayPoint:XYZ=[.898,1.40,.28],axisX:XYZ=[1,0,0];
const pulseAt=(t:number)=>t<0||t>=.46?0:t<.075?Math.sin(t/.075*Math.PI/2):Math.pow(1-(t-.075)/.385,2);
const notePoint=(note:PianoNote):XYZ=>[note.x,1.34,.400];
const handles:InstrumentHandle[]=[
  ...notes.map(note=>({id:note.id,label:note.name,kind:'tap' as const,point:()=>notePoint(note),tone:note.tone})),
  {id:'listen',label:['Завести шкатулку и послушать фразу','Wind the box and hear the phrase'],kind:'tap',point:()=>replayPoint}
];

function keyStroke(values:number[],action:InstrumentMove){
  const played=values[0];
  if(!noteIds.has(action.id)||!Number.isInteger(played)||played<0||played>=phrase.length)return null;
  if(action.id===phrase[played])return [played+1];
  return [action.id===phrase[0]?1:0];
}

function musicStand(a:Builder){
  for(const side of [-1,1])for(const sideZ of [-1,1]){
    const x=.756*side,z=.415*sideZ;
    a.lathe(x,0,z,[[0,0],[.072,0],[.085,.028],[.055,.074],[.041,.177],[.024,.259],[.050,.43],[.056,.57],[.044,.655],[.064,.731],[.075,.754]],cabinet,12);
    a.cyl(x,.069,z,.054,.065,.026,brass,12);a.cyl(x,.702,z,.069,.053,.026,brass,12);
  }
  a.box(0,.825,0,1.81,.196,1.063,cabinet);
  a.box(0,.916,0,1.87,.038,1.091,gold);
  a.box(0,.969,0,1.85,.080,1.073,'salonBole');
  a.box(0,1.082,0,1.76,.194,1.005,cabinet);
  a.box(0,1.092,.506,1.59,.133,.022,ebony);
  a.box(0,1.095,.521,1.48,.099,.016,plum);
  a.box(0,1.198,0,1.83,.041,1.05,gold);
  a.box(0,1.222,0,1.79,.028,1.027,ebony);
  for(const side of [-1,1]){
    a.box(side*.861,1.089,0,.047,.190,1.02,'salonBole');
    a.box(side*.864,1.10,0,.052,.116,.85,gold);
    a.box(side*.868,1.10,0,.058,.089,.78,plum);
    const x=side*.690;
    a.rod([x-side*.130,1.092,.539],[x,1.119,.538],.006,gold,.007,6);
    a.rod([x,1.119,.538],[x+side*.050,1.085,.54],.006,gold,.006,6);
    a.ball(x+side*.059,1.083,.544,.013,.011,.009,gold,8);
  }
  a.box(0,1.253,.258,1.535,.042,.471,plum);
  for(const x of [-.793,.793]){
    a.box(x,1.297,.248,.072,.132,.535,cabinet);
    a.box(x,1.365,.248,.071,.010,.525,gold);
  }
  a.box(0,1.271,-.119,1.62,.096,.275,ebony);
  a.rod([-.752,1.349,.053],[.752,1.349,.053],.023,copper,.023,12);
  for(const x of [-.75,.75])a.cyl(x,1.345,.053,.043,.041,.061,gold,12,0,0,Math.PI/2);
}

function keyAndTongue(a:Builder,note:PianoNote,index:number){
  const x=note.x;
  a.box(x,1.283,.276,.258,.072,.404,'salonBole');
  a.box(x,1.320,.271,.251,.028,.415,ivory);
  a.box(x,1.309,.478,.249,.050,.018,ivory);
  a.box(x,1.337,.149,.219,.007,.025,gold);
  a.cyl(x,1.338,.387,.083,.086,.008,brass,20);
  a.cyl(x,1.346,.387,.070,.074,.010,note.enamel,20);
  const dots=[[0,0],[-.025,0],[.025,0],[0,-.026],[0,.026]];
  const positions=index===0?[0]:index===1?[1,2]:index===2?[0,1,2]:index===3?[1,2,3,4]:[0,1,2,3,4];
  for(const i of positions)a.cyl(x+dots[i][0],1.353,.387+dots[i][1],.008,.009,.005,ebony,7);
}
function chimeBars(a:Builder){
  for(const [i,note] of notes.entries()){
    const x=note.x,length=.218+(4-i)*.022;
    for(const sign of [-1,1])a.box(x,1.335,-.080+sign*length*.33,.152,.039,.035,plum);
    a.box(x,1.368,-.080,.162,.035,length,'songSilver');
    for(const sign of [-1,1])a.ball(x,1.386,-.080+sign*length*.34,.012,.012,.012,brass,7);
  }
}
function hammer(a:Builder,note:PianoNote){
  const x=note.x;
  a.cyl(x,1.350,.054,.036,.034,.118,brass,12,0,0,Math.PI/2);
  a.rod([x,1.354,.055],[x,1.436,-.109],.013,copper,.012,8);
  a.rod([x-.052,1.446,-.134],[x+.052,1.446,-.134],.034,note.enamel,.034,10);
  for(const sign of [-1,1])a.ball(x+sign*.051,1.446,-.134,.012,.034,.034,gold,10);
  a.box(x,1.409,-.057,.090,.016,.045,gold,-.42);
}
function windingCrank(a:Builder){
  a.cyl(.846,1.292,.191,.061,.060,.092,brass,16,0,0,Math.PI/2);
  a.rod([.873,1.292,.191],[.940,1.292,.191],.024,copper,.024,9);
  a.rod([.94,1.292,.191],[.939,1.40,.281],.017,gold,.024,9);
  a.rod([.869,1.403,.282],[.985,1.403,.282],.044,plum,.039,13);
  a.ball(.986,1.403,.282,.016,.031,.033,beak,9);
}
function crankSign(a:Builder){
  const x=.835,z=.186;
  const pts:XYZ[]=[];
  for(let j=0;j<=14;j++){const angle=-.65+Math.PI*1.60*j/14;pts.push([x+.068*Math.cos(angle),1.374,z+.067*Math.sin(angle)]);}
  ribbon(a,pts,.0055,gold,6);
  const end=pts.at(-1)!;
  a.rod(end,[end[0]+.023,end[1],end[2]-.010],.006,gold,.003,6);
  a.rod(end,[end[0]+.005,end[1],end[2]+.025],.006,gold,.003,6);
}
function nest(a:Builder){
  a.box(0,1.367,nestZ,1.56,.21,.354,cabinet);
  a.box(0,1.483,nestZ,1.51,.038,.335,gold);
  a.box(0,1.521,nestZ,1.43,.054,.314,ebony);
  for(const x of [-.608,.608]){
    a.lathe(x,1.551,nestZ,[[0,0],[.075,0],[.073,.017],[.041,.031],[.037,.096],[.062,.114],[.067,.143],[.039,.154]],brass,13);
    a.ball(x,1.716,nestZ,.068,.065,.057,plum,14);
    a.ball(x,1.794,nestZ,.019,.032,.016,gold,9);
  }
  const first=a.parts.length;
  a.lathe(0,1.541,nestZ,[[.201,0],[.210,.028],[.183,.049],[.214,.066],[.254,.082],[.282,.116],[.304,.142],[.314,.168],[.307,.180],[.267,.181],[.249,.171],[.218,.155],[0,.155]],brass,36);
  a.cyl(0,nestY-.004,nestZ,.278,.257,.031,plum,40);
  a.torus(0,1.715,nestZ,.304,.010,beak,Math.PI/2);
  const stretch=new Matrix4().makeScale(1.21,1,.75);stretch.elements[14]=nestZ*(1-.75);
  for(let i=first;i<a.parts.length;i++)a.parts[i].m.premultiply(stretch);
}
function perchTubes(a:Builder,section:number){
  const radius=[.038,.030,.023,.015][section],z=nestZ-.112;
  for(const x of [-.199,.199]){
    const y=1.713+.009*section;
    const foot:XYZ=[x,y-.162,z+.058],head:XYZ=[x,y,z];
    a.rod(foot,head,radius,section%2?copper:brass,radius,12);
    a.rod([x,y-.019,z+.007],head,radius+.005,gold,radius+.005,12);
  }
}
function wardKey(a:Builder){
  const first=a.parts.length;
  drawWardKey(a,[0,0,0],chapterKeyLength.salon,.057);
  const transform=new Matrix4().makeRotationX(-Math.PI/2).setPosition(...takeAt);
  for(let i=first;i<a.parts.length;i++)a.parts[i].m.premultiply(transform);
}

const birdCentre:XYZ=[0,1.973,nestZ];
function birdShell(a:Builder){
  const curves=[
    [-.282,.005,.014,.043],[-.247,.015,.065,.094],[-.177,.046,.108,.129],[-.08,.045,.151,.157],
    [.018,.044,.164,.155],[.116,.071,.145,.143],[.165,.140,.117,.131],[.216,.185,.118,.117],
    [.268,.196,.096,.097],[.310,.189,.064,.062],[.327,.178,.027,.031]
  ];
  const positions:number[]=[],colours:number[]=[],indices:number[]=[],n=18;
  const enamel=new Color('#48678f'),breast=new Color('#bc6e58'),plumes=new Color('#7f9bb9'),throat=new Color('#e8bb7a');
  for(const [x,y,r,depth] of curves){
    for(let i=0;i<n;i++){
      const ang=tau*i/n,up=Math.cos(ang);
      positions.push(x,y+r*up,depth*Math.sin(ang));
      const underside=MathUtils.smoothstep(-up,-.12,.77);
      const color=x<.105?enamel.clone().lerp(plumes,.25+.22*up).lerp(breast,underside):enamel.clone().lerp(throat,underside*.93);
      colours.push(color.r,color.g,color.b);
    }
  }
  for(let j=1;j<curves.length;j++)for(let s=0;s<n;s++){
    const next=(s+1)%n,l=(j-1)*n+s,r=j*n+s,l2=(j-1)*n+next,r2=j*n+next;
    indices.push(l,l2,r,l2,r2,r);
  }
  for(let i=1;i<n-1;i++)indices.push(0,i+1,i,(curves.length-1)*n,(curves.length-1)*n+i,(curves.length-1)*n+i+1);
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new Float32BufferAttribute(colours,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  a.add(geometry,'songPlumage',new Matrix4().makeTranslation(...birdCentre));
}
function automaton(a:Builder){
  const y=birdCentre[1];
  birdShell(a);
  for(const side of [-1,1]){
    const z=nestZ+side*.094;
    a.ball(.258,y+.213,z,.037,.035,.011,gold,13);
    a.ball(.260,y+.214,z+side*.010,.023,.023,.009,black,12);
    a.ball(.268,y+.222,z+side*.018,.006,.006,.003,ivory,8);
    const legX=side*.087,legZ=nestZ+side*.024;
    a.rod([legX,y-.071,legZ],[legX+.011,y-.155,legZ-.014],.014,brass,.012,7);
    a.rod([legX+.011,y-.155,legZ-.014],[legX-.026,y-.192,legZ+.001],.012,copper,.013,7);
    for(const toe of [-1,1])a.rod([legX-.026,y-.192,legZ+.001],[legX-.064,y-.193,legZ+toe*.024],.008,gold,.003,6);
  }
  a.rod([.304,y+.182,nestZ],[.425,y+.153,nestZ],.044,beak,.002,9);
  for(const side of [-1,0,1]){
    const start:XYZ=[-.206,y+.052,nestZ+side*.029],end:XYZ=[-.478+Math.abs(side)*.034,y+.120,nestZ+side*.084];
    a.rod(start,end,.037,blue,.012,8);
    a.rod([start[0],start[1]+.029,start[2]],[end[0],end[1]+.010,end[2]],.006,gold,.0025,6);
  }
  a.rod([-.175,1.78,nestZ],[.172,1.78,nestZ],.024,gold,.025,12);
  a.ball(0,1.756,nestZ,.356,.030,.206,'songSapphire',20);
  for(const x of [-.17,.17])a.rod([x,1.744,nestZ],[x*.84,1.776,nestZ],.015,brass,.012,8);
}
function wing(a:Builder,side:number){
  const y=birdCentre[1],z=birdCentre[2]+.129*side;
  a.ball(-.052,y+.075,z,.168,.080,.028,lightBlue,14);
  for(let i=0;i<4;i++){
    const from:XYZ=[-.042+i*.012,y+.105-i*.029,z+side*.018];
    const end:XYZ=[-.255+i*.027,y+.078-i*.029,z+side*.031];
    a.rod(from,end,.023,i%2===0?blue:lightBlue,.006,9);
    a.rod([from[0],from[1]+.016,from[2]+side*.010],[end[0],end[1]+.004,end[2]+side*.006],.0039,gold,.0019,6);
  }
  a.ball(.052,y+.096,z+side*.026,.017,.019,.008,beak,9);
}
function progressPins(a:Builder){
  for(let j=0;j<phrase.length;j++){
    const x=(j-(phrase.length-1)/2)*.113;
    a.cyl(x,1.112,.540,.037,.037,.015,gold,12,Math.PI/2);
    a.cyl(x,1.112,.551,.028,.028,.010,ebony,12,Math.PI/2);
  }
}
const partPose=new Matrix4(),bodyRotation=new Matrix4(),beforePivot=new Matrix4();
const birdPivot=new Vector3(...birdCentre);
function carried(pivot:XYZ,angle:number,side:number,lift:number,retreat:number){
  partPose.makeTranslation(pivot[0],pivot[1]+lift,pivot[2]+retreat);
  const hinge=bodyRotation.makeRotationX(angle*side);
  return partPose.multiply(hinge).multiply(beforePivot.makeTranslation(-pivot[0],-pivot[1],-pivot[2]));
}

export const songbird:HouseObject={
  id:'songbird',room:'salon',revision:'salon-nightingale-1',latches:true,
  name:['Шкатулка соловья','The singing nightingale'],
  goal:['Послушайте шкатулку и повторите фразу на клавишах. Заводной рычаг справа повторяет мелодию.','Listen to the music box and echo its phrase on the keys. The winding crank plays it again.'],
  working:['Соловей отвечает и поднимается с гнезда.','The nightingale answers and rises from its nest.'],
  success:['В гнезде лежит ключ.','The nest holds the key.'],
  blocked:()=>['Рычаг справа снова сыграет фразу.','Use the winding crank on the right to hear the phrase again.'],
  origin:[2.210,-3.59,2.83],yaw:Math.PI,
  eye:[.040,3.04,2.47],look:[.04,1.80,-.020],width:2.37,height:2.24,
  controls:[{id:'phrase',label:['Повторённые ноты','Notes echoed'],point:[0,1.326,.38],min:0,max:phrase.length,start:0,goal:phrase.length,axis:[0,0,0],step:0}],
  instrument:{handles,apply:keyStroke,next:values=>values[0]>=0&&values[0]<phrase.length?{id:phrase[values[0]]}:null,cue:{id:'listen',pattern:phrase,gap:.51}},
  isSolved:read=>read('phrase')===phrase.length,
  validValues:read=>Number.isInteger(read('phrase'))&&read('phrase')>=0&&read('phrase')<=phrase.length,
  pickup:{point:takeAt,radius:.20},voice:'bell',completionSeconds:1.70,
  practical:{point:[-.39,2.54,.53],power:.26,color:[1,.73,.48]},
  build({a,part}){
    finish(a,plum,'#733a4c',.15,.55,.055);finish(a,black,'#242835',.26,.21,.01);
    finish(a,blue,'#39516f',.31,.39,.085);finish(a,lightBlue,'#7492b1',.32,.39,.075);
    finish(a,beak,'#edbe75',.65,.32,.13);finish(a,'songSilver','#a8a7b3',.62,.38,.08);
    finish(a,'songPlumage','#ffffff',.27,.43,.06).side=a.T.DoubleSide;
    for(const note of notes)finish(a,note.enamel,note.hue,.22,.38,.105);
    part('support',()=>{musicStand(a);chimeBars(a);nest(a);crankSign(a);progressPins(a);perchTubes(a,0);});
    notes.forEach((note,index)=>{
      part(note.id,()=>keyAndTongue(a,note,index));
      part(note.id+':hammer',()=>hammer(a,note));
    });
    for(let j=0;j<phrase.length;j++)part('pip'+j,()=>{
      const x=(j-(phrase.length-1)/2)*.113;
      a.ball(x,1.112,.557,.024,.024,.008,beak,12);
    });
    part('listen',()=>windingCrank(a));
    for(let section=1;section<=3;section++)part('perchTube'+section,()=>perchTubes(a,section));
    part('bird',()=>automaton(a));
    part('leftWing',()=>wing(a,1));part('rightWing',()=>wing(a,-1));
    part('lowerBeak',()=>{
      a.rod([.31,birdCentre[1]+.163,nestZ],[.414,birdCentre[1]+.149,nestZ],.031,copper,.0015,8);
    });
    part('reward-key',()=>wardKey(a));
  },
  pose(p){
    const lift=.375*MathUtils.smootherstep(p.phase,.17,.86),back=-.36*lift;
    const sing=p.phase>0&&p.phase<.87?Math.sin(Math.PI*MathUtils.smoothstep(p.phase,.08,.87))**2:0;
    const flutter=sing*(.24+.45*Math.sin(p.phase*Math.PI*12));
    const breathe=.007*Math.sin(p.time*2.2)*sing;
    for(let section=1;section<=3;section++)p.shift('perchTube'+section,0,(lift+breathe)*section/3,back*section/3);
    p.shift('bird',0,lift+breathe,back);
    p.matrix('leftWing',carried([.052,birdPivot.y+.096,nestZ+.112],flutter,1,lift+breathe,back));
    p.matrix('rightWing',carried([.052,birdPivot.y+.096,nestZ-.112],flutter,-1,lift+breathe,back));
    const gape=sing*(.5+.5*Math.cos(p.phase*46));
    p.shift('lowerBeak',-.006*gape,lift+breathe-.025*gape,back);
    const elapsed=p.act?.t??1;
    for(const note of notes){
      const impulse=p.act?.id===note.id?pulseAt(elapsed):0;
      p.turn(note.id,[note.x,1.30,.065],axisX,.191*impulse);
      p.turn(note.id+':hammer',[note.x,1.35,.054],axisX,1.09*impulse);
    }
    p.turn('listen',[.846,1.292,.191],axisX,p.act?.id==='listen'?-.48*pulseAt(elapsed):0);
    const played=p.shown('phrase');
    for(let j=0;j<phrase.length;j++)p.visible('pip'+j,played>=j+.55);
    p.visible('reward-key',!p.keyTaken&&p.phase>.18);
  }
};
