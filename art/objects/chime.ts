import * as T from 'three';
import type {Builder} from '../../src/geometry';
import type {Craft,HouseObject,XYZ} from '../../src/objects/types';

const pi=Math.PI,bassX=-.401,trebleX=.376,slide=.345;
const rimY=.531,bellZ=.302,shaftZ=.370,pivotY=.238;
const rightPin=trebleX-.171,leftPin=bassX-.175;
const rightStart=rightPin-slide;

function moulding(a:Builder){
  const crown=new a.T.Shape();
  crown.moveTo(-.784,1.105);crown.quadraticCurveTo(-.708,1.135,-.641,1.153);
  crown.bezierCurveTo(-.470,1.113,-.253,1.183,-.116,1.195);
  crown.quadraticCurveTo(0,1.237,.116,1.195);crown.bezierCurveTo(.253,1.183,.470,1.113,.641,1.153);
  crown.lineTo(.782,1.105);crown.lineTo(.758,1.043);
  crown.bezierCurveTo(.465,1.020,.236,1.098,0,1.107);
  crown.bezierCurveTo(-.236,1.098,-.465,1.020,-.758,1.043);crown.closePath();
  const body=new a.T.ExtrudeGeometry(crown,{depth:.185,bevelEnabled:true,bevelThickness:.009,bevelSize:.010,bevelSegments:1,curveSegments:6});
  a.mesh(body,'salonCase',0,0,.021);
  const lip:XYZ[]=[[-.758,1.064,.210],[-.550,1.061,.21],[-.294,1.086,.21],[0,1.129,.21],[.294,1.086,.21],[.55,1.061,.21],[.758,1.064,.21]];
  for(let j=1;j<lip.length;j++)a.rod(lip[j-1],lip[j],.009,'salonFoil',.009,7);
  a.ball(0,1.166,.220,.072,.032,.017,'salonGilt',14);
  for(const side of [-1,1]){
    a.box(side*.714,.994,.031,.101,.286,.092,'salonBole');
    a.box(side*.714,1.009,.084,.113,.163,.041,'salonCase');
    a.cyl(side*.714,.981,.111,.021,.020,.014,'salonFoil',11,pi/2);
    a.rod([side*.713,.875,.053],[side*.713,1.038,.252],.023,'salonGilt',.037,10);
    a.rod([side*.714,1.06,.086],[side*.714,1.06,.307],.034,'salonCase',.042,12);
    a.rod([side*.77,.126,.014],[side*.73,.156,.366],.033,'salonGilt',.026,10);
    a.rod([side*.75,-.010,.028],[side*.728,.14,.340],.020,'salonCopper',.021);
    a.box(side*.751,.066,.014,.097,.232,.069,'salonCase');
    for(const y of [-.028,.148])a.cyl(side*.751,y,.056,.019,.019,.009,'salonFoil',8,pi/2);
  }
  a.rod([-.74,1.058,.302],[.74,1.058,.302],.036,'salonCase',.036,16);
  a.rod([-.719,.164,shaftZ],[.719,.164,shaftZ],.023,'salonBrassPipe',.023,14);
  a.rod([-.719,.119,.253],[.719,.119,.253],.023,'salonSpottedTin',.023,14);
  for(const s of [-1,1]){
    a.ball(s*.761,1.058,.302,.057,.058,.057,'salonGilt',14);
    a.ball(s*.738,.163,shaftZ,.044,.044,.044,'salonGilt',13);
  }
}

function castBell(a:Builder,x:number,rad:number,height:number,warm:boolean){
  const mat=warm?'salonBrassPipe':'salonSpottedTin',rim=warm?'salonFoil':'salonIvory';
  const profile=[
    [0,.90],[.19,.89],[.29,.79],[.37,.60],[.48,.39],[.64,.21],[.84,.094],[.91,.048],
    [.925,.015],[.964,0],[1.017,.008],[1.028,.028],[1.01,.052],[.955,.072],[.884,.095],
    [.70,.20],[.587,.32],[.49,.45],[.415,.62],[.369,.76],[.324,.85],[.265,.903],[.19,.94],[.17,.982],[.105,1],[0,1]
  ].map(([r,h])=>[r*rad,h*height]);
  a.lathe(x,rimY,bellZ,profile,mat,36);
  for(const [radius,h,thick] of [[.974,.073,.0062],[.850,.117,.0045],[.487,.445,.005],[.403,.648,.005],[.281,.882,.005]]){
    a.torus(x,rimY+h*height,bellZ,rad*radius,thick,rim,pi/2);
  }
  const peak=rimY+height;
  a.cyl(x,peak+.011,bellZ,rad*.128,rad*.145,.029,'salonCopper',12);
  a.torus(x,peak+.043,bellZ,.030,.008,'salonGilt');
  a.rod([x,peak+.064,bellZ],[x,1.068,bellZ],.011,'salonPeg',.013,10);
  for(const side of [-1,1]){
    a.rod([x+side*.051,1.075,bellZ-.019],[x+side*.033,peak+.067,bellZ+.007],.012,'salonGilt',.011);
  }
  a.cyl(x,peak+.072,bellZ+.006,.014,.014,.085,'salonFoil',10,0,0,pi/2);
  const badgeY=rimY+height*.53,badgeZ=bellZ+rad*.477;
  a.ball(x,badgeY,badgeZ,.036,.045,.010,rim,14);
  a.ball(x,badgeY,badgeZ+.008,.028,.036,.007,warm?'salonCopper':'salonPeg',14);
  for(const side of [-1,1]){
    a.rod([x,badgeY-.021,badgeZ+.016],[x+side*.016,badgeY-.006,badgeZ+.016],.0027,rim,.0032,7);
    a.rod([x+side*.016,badgeY-.006,badgeZ+.016],[x+side*.012,badgeY+.018,badgeZ+.016],.0032,rim,.0035,7);
  }
  a.rod([x-.013,badgeY+.012,badgeZ+.017],[x+.013,badgeY+.012,badgeZ+.017],.0024,rim,.0024,6);
  for(const dx of [-.005,.001,.007])a.rod([x+dx,badgeY-.014,badgeZ+.016],[x+dx,badgeY+.012,badgeZ+.016],.0014,rim,.0014,6);
}

function carriage(a:Builder,x:number,active:boolean){
  a.box(x,.151,.314,.154,.074,.154,active?'salonCarmine':'salonCase');
  for(const z of [.262,.37])a.cyl(x,.148,z,.036,.038,.173,'salonGilt',12,0,0,pi/2);
  for(const dx of [-.057,.057])a.box(x+dx,.193,.346,.026,.098,.071,'salonCopper');
  a.rod([x-.087,pivotY,shaftZ],[x+.086,pivotY,shaftZ],.029,'salonFoil',.029,12);
  if(active){
    for(const xx of [x-.056,x+.056])a.rod([xx,.147,.361],[xx,.138,.432],.013,'salonFoil',.014,9);
    a.rod([x-.075,.139,.437],[x+.075,.139,.437],.034,'salonCarmine',.034,14);
    for(const xx of [x-.076,x+.076])a.cyl(xx,.139,.437,.031,.031,.014,'salonGilt',12,0,0,pi/2);
  }
}

function striker(a:Builder,x:number,active:boolean){
  const anchor:XYZ=[x,pivotY,shaftZ],target:XYZ=[x+.180,.463,shaftZ];
  a.cyl(x,pivotY,shaftZ,.034,.034,.068,'salonCase',16,pi/2);
  a.rod(anchor,[x+.104,.352,shaftZ],.020,'salonCase',.015,12);
  a.rod([x+.097,.345,shaftZ],target,.014,'salonGilt',.021,11);
  a.rod([x+.149,.427,shaftZ],[x+.177,.467,shaftZ],.027,'salonCopper',.032,12);
  a.ball(...target,.055,.055,.052,active?'salonCarmine':'salonWireBlue',16);
  a.torus(...target,.051,.0037,'salonString',pi/2-.43);
  a.ball(x+.180,.467,shaftZ+.049,.012,.012,.005,'salonPeg',8);
}

function drive(a:Builder){
  a.rod([-.689,.091,.248],[.578,.091,.248],.015,'salonGilt',.015,12);
  for(const x of [leftPin,rightPin]){
    a.cyl(x,.098,.25,.052,.052,.026,'salonPeg',12,0,0,pi/2);
    a.box(x,.092,.369,.203,.018,.053,'salonGilt');
    for(const s of [-1,1])a.box(x+s*.095,.119,.369,.015,.066,.049,'salonFoil');
  }
  a.cyl(-.639,.121,.253,.069,.069,.100,'salonCopper',15,0,0,pi/2);
  for(let j=0;j<4;j++)a.torus(-.675+j*.024,.121,.253,.068,.005,'salonFoil',0,pi/2);
  a.rod([-.65,.109,.188],[-.65,-.038,.183],.006,'salonString',.006,6);
  a.lathe(-.65,-.155,.183,[[0,0],[.024,.012],[.037,.041],[.038,.077],[.025,.105],[.009,.119],[0,.12]],'salonGilt',12);
}

const fixedPivot:XYZ=[leftPin,pivotY,shaftZ];
const rightPivot:XYZ=[rightStart,pivotY,shaftZ];
const movingMatrix=new T.Matrix4(),basis=new T.Matrix4(),around=new T.Matrix4(),offset=new T.Matrix4();
const moveOrigin=new T.Vector3(...rightPivot);
function pulse(t:number,start:number,peak:number,end:number){
  if(t<=start||t>=end)return 0;
  if(t<peak){const p=(t-start)/(peak-start);return p*p;}
  const q=(t-peak)/(end-peak);return (1-q)*(1-q)*Math.cos(q*4.6);
}

export const chime:HouseObject={
  id:'chime',room:'salon',
  name:['Салонные колокольчики','Parlour Bells'],
  goal:['Подвиньте красный молоточек под пустой колокол.','Slide the red hammer underneath the empty bell.'],
  success:['Оба колокольчика прозвенели.','The two bells rang together.'],
  origin:[2.17,-2.54,3.548],yaw:pi,
  eye:[.26,.638,1.96],look:[0,.57,.22],width:1.85,height:1.51,
  controls:[{id:'hammer',label:['Молоточек','Bell hammer'],point:[rightStart,.139,.437],axis:[1,0,0],step:slide/2,min:0,max:2,start:0,goal:2,voice:'wood'}],
  voice:'bell',
  build(k){
    const a=k.a;a.material('salonCarmine',{color:'#ac3b37'}).userData.spec=.21;
    k.part('support',()=>moulding(a));
    k.part('base',()=>{drive(a);carriage(a,leftPin,false);});
    k.part('leftBell',()=>castBell(a,bassX,.246,.427,false));
    k.part('rightBell',()=>castBell(a,trebleX,.207,.373,true));
    k.part('hammer',()=>carriage(a,rightStart,true));
    k.part('leftStriker',()=>striker(a,leftPin,false));
    k.part('rightStriker',()=>striker(a,rightStart,true));
  },
  pose(p){
    const left=pulse(p.done,0,.20,.63),right=pulse(p.done,.18,.43,.96);
    p.turn('leftStriker',fixedPivot,[0,0,1],.84*left);
    const dx=p.shown('hammer')*slide*.5;
    movingMatrix.makeTranslation(dx,0,0).multiply(basis.makeTranslation(moveOrigin.x,moveOrigin.y,moveOrigin.z))
      .multiply(around.makeRotationZ(.738*right)).multiply(offset.makeTranslation(-moveOrigin.x,-moveOrigin.y,-moveOrigin.z));
    p.matrix('rightStriker',movingMatrix);
    const tremble=(t:number,at:number)=>t>at?Math.sin((t-at)*62)*(1-t)*Math.exp(-(t-at)*8):0;
    p.turn('leftBell',[bassX,1.06,bellZ],[0,0,1],tremble(p.done,.20)*.021);
    p.turn('rightBell',[trebleX,1.06,bellZ],[0,0,1],tremble(p.done,.43)*.027);
  }
};
