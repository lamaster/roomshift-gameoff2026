import type {Builder} from '../../src/geometry';
import {random} from '../../src/materials';
import type {Control,HouseObject,XYZ} from '../../src/objects/types';
import {solid,type Point2} from '../era-craft';
import {screw} from './cabinet-craft';
import {lockColumns,lockRails,lockRows,secretaryCanSlide,secretaryHint,secretaryValid,type LockRail} from './secretary-lock';

const pitch=.200;
const bedX=.07,bedY=1.346,bedZ=.135;
const slope=-.63,cosine=Math.cos(slope),sine=Math.sin(slope);
const halfW=pitch*lockColumns/2,halfH=pitch*lockRows/2;
const xAt=(n:number)=>-halfW+(n+.5)*pitch;
const yAt=(n:number)=>-halfH+(n+.5)*pitch;
const deckFront=.027;
const keeperX=-halfW-.084;
const bodyFace=.080;
const handleZ=.115;
const keeperRow=yAt(lockRails[0].track);
const front=.504;
const drawerTravel=.42;

function bedPoint(x:number,y:number,z:number):XYZ{
  return [bedX+x,bedY+cosine*y-sine*z,bedZ+sine*y+cosine*z];
}
function onBed(a:Builder,draw:()=>void){
  const from=a.parts.length;draw();
  const frame=new a.T.Matrix4().makeRotationX(slope).setPosition(bedX,bedY,bedZ);
  for(let i=from;i<a.parts.length;i++)a.parts[i].m.premultiply(frame);
}
function center(rail:LockRail,position:number):Point2{
  const along=position+(rail.length-1)/2;
  return rail.horizontal?[xAt(along),yAt(rail.track)]:[xAt(rail.track),yAt(along)];
}
function wood(a:Builder,name:string,palette:string[],seed:number){
  const sample=random(seed);
  a.canvasMat(name,192,80,(c,w,h)=>{
    c.fillStyle=palette[0];c.fillRect(0,0,w,h);
    for(let i=0;i<125;i++){
      const y=sample()*h,arch=(sample()-.5)*12,turn=(sample()-.5)*7;
      c.beginPath();c.moveTo(-2,y);c.bezierCurveTo(w*.26,y+arch,w*.57,y+turn,w*.72,y+arch*.38);
      c.quadraticCurveTo(w*.92,y,w+2,y-.25*turn);
      c.lineWidth=.35+sample()*.9;c.strokeStyle=palette[1+(i%2)];c.globalAlpha=.12+sample()*.46;c.stroke();
    }
    c.globalAlpha=1;
  },{roughness:.52});
}
function preparations(a:Builder){
  wood(a,'secretary-cherry',['#aa6843','#653f36','#e1a774'],661);
  wood(a,'secretary-maple',['#bd8e61','#906b4e','#efd0a1'],3307);
  a.material('secretary-bed',{color:0x4a4050,roughness:.72});
  a.material('secretary-channel',{color:0x282935,roughness:.66});
  a.material('secretary-bronze',{color:0xb68752,metalness:.50,roughness:.39}).userData.spec=.68;
  a.material('secretary-bright',{color:0xe7c680,metalness:.63,roughness:.31}).userData.spec=.75;
  a.material('secretary-letter',{color:0xe6d3a4,roughness:.93});
  a.material('secretary-fold',{color:0xcab78f,roughness:.93});
  a.material('secretary-seal',{color:0x973a39,roughness:.38});
}

function cabinet(a:Builder){
  for(const x of [-.790,.790])for(const z of [-.196,.408]){
    a.lathe(x,0,z,[[.048,0],[.063,.011],[.067,.038],[.051,.059],[.043,.090],[.061,.109],[.087,.115],[.090,.154],[.065,.171],[.050,.250],[.050,.385],[.076,.409],[.085,.442],[.079,.465],[.067,.478],[.087,.493],[.087,.562],[0,.562]],'walnut',12);
    a.cyl(x,.109,z,.064,.065,.013,'brass',12);
  }
  a.box(0,.549,.111,1.770,.094,.761,'walnut');
  a.box(0,.510,.107,1.805,.048,.772,'ebony');
  a.box(0,.573,.106,1.813,.028,.782,'oak');
  a.box(0,.598,.111,1.755,.044,.748,'panelwood');
  a.box(0,1.068,-.238,1.790,1.017,.088,'woodgrain');
  for(const side of [-1,1]){
    const x=.867*side;
    a.box(x,.719,.091,.078,.267,.753,'woodgrain');
    const points:Point2[]=[[-.282,.756],[.498,.756],[.498,.909],[-.126,1.814],[-.282,1.814]];
    const first=a.parts.length;
    solid(a,points,-.036,.072,'panelwood');
    const cheek=new a.T.Matrix4().makeRotationY(-Math.PI/2).setPosition(x,0,0);
    for(let i=first;i<a.parts.length;i++)a.parts[i].m.premultiply(cheek);
    a.box(x,.808,.525,.104,.305,.079,'walnut');
    a.box(x,.873,.551,.109,.039,.043,'oak');
    a.rod([x,.914,.487],[x,1.805,-.132],.023,'oak',.023,9);
    a.rod([x,.906,.487],[x,1.796,-.132],.009,'brass',.009,7);
    a.box(.84*side,.615,.086,.070,.037,.69,'oak');
  }
  a.box(0,.871,.102,1.714,.049,.751,'panelwood');
  const spindleX=bedX+keeperX;
  for(const [left,right] of [[-.895,spindleX-.043],[spindleX+.043,.895]]){
    const x=(left+right)/2,width=right-left;
    a.box(x,.885,.489,width,.032,.081,'walnut');
    a.box(x,.894,.526,width-.006,.010,.013,'brass');
  }
  a.box(0,1.792,-.210,1.815,.077,.151,'walnut');
  a.box(0,1.816,-.205,1.804,.023,.146,'oak');

  const hinge:XYZ=[0,1.813,-.163];
  const angle=.232,length=1.132;
  const start=a.parts.length;
  a.box(0,length*.50,0,1.755,length,.056,'woodgrain');
  a.box(0,length*.50,.031,1.678,length-.080,.015,'walnut');
  a.box(0,length*.50,.042,1.607,length-.153,.012,'cordovan');
  for(const side of [-1,1]){
    a.box(.805*side,length*.50,.052,.008,length-.137,.006,'brass');
    a.box(0,length*.50+side*(length-.141)*.5,.052,1.615,.009,.006,'brass');
    for(const top of [false,true]){
      const x=side*.747,y=top?length-.108:.108,d=top?-1:1;
      a.rod([x,y,.053],[x-side*.114,y,.053],.0036,'gild',.0036,7);
      a.rod([x,y,.053],[x,y+d*.128,.053],.0036,'gild',.0036,7);
      a.rod([x-side*.052,y,.053],[x,y+d*.052,.053],.0033,'gild',.0033,7);
    }
  }
  const upright=new a.T.Matrix4().makeRotationX(angle).setPosition(...hinge);
  for(let i=start;i<a.parts.length;i++)a.parts[i].m.premultiply(upright);
  for(const x of [-.649,0,.649]){
    a.rod([x-.083,hinge[1],hinge[2]+.016],[x+.083,hinge[1],hinge[2]+.016],.022,'brass',.022,12);
    for(const s of [-1,1])a.rod([x+s*.032,hinge[1],hinge[2]+.016],[x+s*.039,hinge[1],hinge[2]+.016],.0227,'ebony',.0227,12);
    a.box(x,1.858,-.124,.092,.060,.011,'brass',angle);
  }
  for(const x of [-.811,.811]){
    const a1:XYZ=[x,1.513,-.006],elbow:XYZ=[x,1.740,.126],a2:XYZ=[x,2.083,-.065];
    a.rod(a1,elbow,.011,'brass',.011,8);a.rod(elbow,a2,.012,'brass',.012,8);
    for(const p of [a1,elbow,a2])a.ball(...p,.019,.019,.017,'gild',9);
  }
}

type Channel={left:number;right:number;bottom:number;top:number};
function trackCut(rail:LockRail):Channel{
  const low=(rail.horizontal?xAt:yAt)(rail.min)-pitch*.28;
  const high=(rail.horizontal?xAt:yAt)(rail.max+rail.length-1)+pitch*.28;
  const fixed=(rail.horizontal?yAt:xAt)(rail.track),half=.024;
  return rail.horizontal?{left:low,right:high,bottom:fixed-half,top:fixed+half}:
    {left:fixed-half,right:fixed+half,bottom:low,top:high};
}
function lockBed(a:Builder){
  const width=2*halfW+.052,height=2*halfH+.048;
  a.box(0,0,-.012,width+.052,height+.048,.037,'walnut');
  a.box(0,0,.007,width,height,.012,'secretary-channel');
  const cuts=lockRails.map(trackCut);
  const sorted=(values:number[])=>Array.from(new Set(values)).sort((left,right)=>left-right);
  const xs=sorted([-width/2,width/2,...cuts.flatMap(c=>[c.left,c.right])]);
  const ys=sorted([-height/2,height/2,...cuts.flatMap(c=>[c.bottom,c.top])]);
  for(let yi=1;yi<ys.length;yi++){
    const y=(ys[yi-1]+ys[yi])*.5;
    let begin:number|null=null;
    for(let i=1;i<xs.length;i++){
      const x=(xs[i-1]+xs[i])*.5;
      const recessed=cuts.some(s=>x>s.left&&x<s.right&&y>s.bottom&&y<s.top);
      if(!recessed&&begin===null)begin=xs[i-1];
      if(begin!==null&&(recessed||i===xs.length-1)){
        const end=recessed?xs[i-1]:xs[i];
        a.box((begin+end)*.5,y,.020,end-begin,ys[yi]-ys[yi-1],.014,'secretary-bed');begin=null;
      }
    }
  }
  for(const side of [-1,1]){
    const x=side*(halfW+.049),y=side*(halfH+.044);
    a.box(0,y,.016,width+.124,.041,.043,'walnut');
    a.box(0,side*(halfH+.026),.031,width+.096,.008,.012,'secretary-bronze');
    if(side===1)a.box(x,0,.016,.042,height+.048,.043,'walnut');
    else{
      const gap=.088;
      for(const [lo,hi] of [[-halfH-.045,keeperRow-gap],[keeperRow+gap,halfH+.045]])
        a.box(x,(lo+hi)*.5,.016,.042,hi-lo,.043,'walnut');
    }
    for(const x of [-halfW-.046,halfW+.046])screw(a,[x,y,.041],.014,'secretary-bronze',x*2-y);
  }
  for(const rail of lockRails){
    const inset=.056;
    for(let n=rail.min;n<=rail.max;n++){
      const [x,y]=center(rail,n);
      if(rail.horizontal)a.box(x,y-inset,.028,.006,.014,.002,'secretary-bronze');
      else a.box(x+inset,y,.028,.014,.006,.002,'secretary-bronze');
    }
  }
}
function makeSlider(a:Builder,rail:LockRail){
  const [x,y]=center(rail,rail.start),along=rail.length*pitch-.018,across=pitch-.018;
  const start=a.parts.length,long=along*.5,short=across*.5,b=.019;
  const outline=(l:number,s:number,corner:number):Point2[]=>[
    [-l+corner,-s],[l-corner,-s],[l,-s+corner],[l,s-corner],[l-corner,s],[-l+corner,s],[-l,s-corner],[-l,-s+corner]
  ];
  solid(a,outline(long-.004,short-.004,b),deckFront+.001,.018,rail.id==='bolt'?'secretary-bronze':'walnut');
  solid(a,outline(long,short,b),deckFront+.019,.027,rail.wood);
  solid(a,outline(long-.009,short-.009,b),deckFront+.046,.007,rail.id==='bolt'?'secretary-bright':rail.wood);
  if(rail.id==='bolt'){
    a.box(0,0,bodyFace+.004,along-.070,across-.050,.009,'secretary-bronze');
    for(const side of [-1,1]){
      a.box(side*.103,0,bodyFace+.017,.041,.076,.022,'secretary-bright');
      a.rod([side*.103,0,.108],[side*.103,0,.129],.023,'brass',.022,12);
    }
    a.rod([-.104,0,.131],[.104,0,.131],.023,'secretary-bright',.023,12);
    for(let i=-2;i<=2;i++)a.rod([i*.021-.004,0,.131],[i*.021+.004,0,.131],.0245,'brass',.0245,10);
    for(const dy of [-.014,.014])a.rod([.129,dy,bodyFace+.010],[.148,0,bodyFace+.010],.0038,'ebony',.0038,6);
    a.box(-long-.089,0,.054,.196,.047,.026,'secretary-bright');
  }else{
    for(const sy of [-1,1])a.box(0,sy*(short-.025),bodyFace+.001,along-.066,.005,.003,'walnut');
    const escutcheon:Point2[]=[[-.068,-.008],[-.038,-.027],[0,-.033],[.038,-.027],[.068,-.008],[.068,.008],[.038,.027],[0,.033],[-.038,.027],[-.068,.008]];
    solid(a,escutcheon,bodyFace+.002,.006,'secretary-bronze');
    a.cyl(0,0,.098,.020,.027,.024,'brass',14,Math.PI/2);
    a.ball(0,0,.115,.043,.035,.014,'secretary-bright',12);
    for(const side of [-1,1])screw(a,[side*.051,0,.090],.005,'secretary-bright',.71);
  }
  const move=new a.T.Matrix4().makeRotationZ(rail.horizontal?0:Math.PI/2).setPosition(x,y,0);
  for(let i=start;i<a.parts.length;i++)a.parts[i].m.premultiply(move);
}
function drawer(a:Builder){
  const width=1.60;
  a.box(0,.669,.155,width,.029,.643,'oak');
  for(const x of [-.785,.785])a.box(x,.717,.155,.030,.104,.638,'panelwood');
  a.box(0,.717,-.150,width,.104,.032,'panelwood');
  a.box(0,.682,.168,width-.070,.009,.592,'burgundy');
  a.box(0,.739,front,width+.073,.211,.060,'woodgrain');
  a.box(0,.739,front+.035,width-.047,.175,.022,'walnut');
  a.box(0,.739,front+.049,width-.111,.137,.012,'panelwood');
  for(const x of [-.501,.501]){
    a.ball(x,.739,front+.06,.034,.035,.015,'brass',12);
    a.rod([x,.739,front+.065],[x,.741,front+.101],.015,'brass',.013,10);
    a.ball(x,.741,front+.108,.032,.029,.020,'gild',12);
  }

  const start=a.parts.length;
  a.box(0,.697,.270,.511,.009,.324,'secretary-letter');
  const patch=new a.T.BufferGeometry();
  patch.setAttribute('position',new a.T.Float32BufferAttribute([-.253,.702,.111,0,.704,.296,.253,.702,.111],3));
  patch.setAttribute('uv',new a.T.Float32BufferAttribute([0,0,.5,1,1,0],2));patch.computeVertexNormals();a.mesh(patch,'secretary-fold');
  for(const s of [-1,1]){
    a.rod([s*.252,.704,.111],[0,.706,.296],.0025,'oak',.0025,6);
    a.rod([s*.252,.703,.430],[s*.073,.703,.249],.0016,'oak',.0016,6);
  }
  a.cyl(0,.708,.289,.047,.049,.008,'secretary-seal',13);
  a.torus(0,.714,.289,.033,.0038,'secretary-seal',-Math.PI/2);
  const sealCentre=.289;
  for(let i=0;i<4;i++){
    const t=i*Math.PI/2,dx=Math.cos(t),dz=Math.sin(t);
    a.rod([dx*.005,.716,sealCentre+dz*.005],[dx*.024,.716,sealCentre+dz*.024],.0037,'secretary-seal',.0006,5);
  }
  const mat=new a.T.Matrix4().makeRotationY(-.09).setPosition(.048,0,0);
  for(let i=start;i<a.parts.length;i++)a.parts[i].m.premultiply(mat);
  const ring=bedPoint(keeperX,keeperRow,.054);
  const hook:XYZ=[ring[0],ring[1]-.075,ring[2]+.025];
  a.rod([ring[0],.836,front-.005],[ring[0],.933,front-.003],.022,'secretary-bronze',.021,9);
  a.rod([ring[0],.931,front-.003],hook,.021,'secretary-bronze',.018,9);
  a.rod(hook,[ring[0],ring[1]-.045,ring[2]+.015],.018,'secretary-bronze',.018,9);
  onBed(a,()=>{
    const z=.054,y=keeperRow,x=keeperX;
    for(const sy of [-1,1])a.box(x,y+sy*.044,z,.045,.019,.084,'secretary-bronze');
    for(const sz of [-1,1])a.box(x,y,z+sz*.035,.045,.068,.014,'secretary-bright');
  });
}
const controls:Control[]=lockRails.map(rail=>{
  const [x,y]=center(rail,rail.start);
  return {id:rail.id,label:rail.label,point:bedPoint(x,y,rail.id==='bolt'?.133:handleZ),
    axis:rail.horizontal?[1,0,0]:[0,cosine,sine],step:pitch,min:rail.min,max:rail.max,start:rail.start,
    goal:rail.id==='bolt'?rail.max:rail.start,voice:rail.id==='bolt'?'metal':'wood'};
});

export const secretary:HouseObject={
  id:'secretary',revision:'writing-slope-1',room:'study',name:['Потайной ящик секретера','The secret drawer'],
  goal:['Освободите путь латунному засову и сдвиньте его вправо.','Clear the path, then slide the brass bolt to the right.'],
  working:['Засов вышел из скобы. Ящик открывается.','The bolt has cleared the keeper. The drawer is opening.'],
  success:['В потайном ящике — письмо с печатью Веспера.','A letter bearing Vesper’s seal lies in the hidden drawer.'],
  blocked:()=>['Планка упёрлась. Освободите её паз.','The rail is blocked. Clear its groove.'],
  origin:[2.37,-3.594,3.15],yaw:Math.PI,eye:[.055,2.43,1.90],look:[.02,1.18,.38],width:1.64,height:1.85,
  controls,latches:true,completionSeconds:1.18,voice:'wood',
  isSolved:read=>read('bolt')===1,canSet:secretaryCanSlide,hint:secretaryHint,validValues:secretaryValid,
  build({a,part}){
    preparations(a);
    part('base',()=>{cabinet(a);onBed(a,()=>lockBed(a));});
    for(const rail of lockRails)part(rail.id,()=>onBed(a,()=>makeSlider(a,rail)));
    part('letterDrawer',()=>drawer(a));
  },
  pose(p){
    const t=Math.max(0,Math.min(1,(p.phase-.045)/.88));
    const travel=t===1?1:1-Math.exp(-7*t)*(Math.cos(10*t)+.7*Math.sin(10*t));
    p.shift('letterDrawer',0,0,drawerTravel*travel);
  }
};
