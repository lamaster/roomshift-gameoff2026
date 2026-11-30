import type {Builder} from '../../src/geometry';
import {random} from '../../src/materials';
import type {HouseObject,XYZ} from '../../src/objects/types';
import {casketStock,coil,eased,screw} from './cabinet-craft';
import {solid} from '../era-craft';
import {enamelIndices} from '../insignia';

const tau=Math.PI*2;
const hinge:XYZ=[0,.226,-.198];
const interior='keepsake-satin';
const brass='keepsake-polished';

function lidInlay(ctx:CanvasRenderingContext2D,w:number,h:number){
  const noise=random(39912);
  ctx.fillStyle='#774436';ctx.fillRect(0,0,w,h);
  for(const side of [-1,1]){
    ctx.save();ctx.translate(w/2,h/2);ctx.scale(side*w/2,h/2);
    for(let i=-95;i<95;i++){
      const z=i*.022;
      ctx.beginPath();ctx.moveTo(0,z);
      ctx.bezierCurveTo(.24,z-.22+.08*Math.sin(i*.27),.62,z+.22,.98,z+.30);
      ctx.strokeStyle=i%3?'rgba(53,29,30,.26)':'rgba(222,152,90,.28)';
      ctx.lineWidth=.006+noise()*.013;ctx.stroke();
    }
    ctx.restore();
  }
  ctx.strokeStyle='#48302f';ctx.lineWidth=6;ctx.strokeRect(11,11,w-22,h-22);
  ctx.strokeStyle='#c7a269';ctx.lineWidth=1.3;ctx.strokeRect(11,11,w-22,h-22);
  ctx.strokeStyle='#b98d59';ctx.strokeRect(16,16,w-32,h-32);
  ctx.save();ctx.translate(w*.5,h*.5);ctx.scale(w/256,h/150);
  for(let n=0;n<8;n++){
    ctx.save();ctx.rotate(n*Math.PI/4);
    ctx.fillStyle=n%2?'#b38d63':'#dfc69a';
    ctx.beginPath();ctx.moveTo(0,-3);ctx.bezierCurveTo(-5,-8,-7,-15,0,n%2?-21:-29);ctx.bezierCurveTo(6,-16,5,-8,0,-3);ctx.fill();
    ctx.strokeStyle='#6e4a3c';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(0,n%2?-17:-24);ctx.stroke();ctx.restore();
  }
  ctx.fillStyle='#bf8c56';ctx.beginPath();ctx.arc(0,0,3.2,0,tau);ctx.fill();
  ctx.restore();
}

function dial(ctx:CanvasRenderingContext2D,w:number,h:number){
  const x=w/2,y=h/2,r=Math.min(w,h)*.475;
  const g=ctx.createRadialGradient(x-r*.2,y-r*.25,.02*r,x,y,r);
  g.addColorStop(0,'#f5ecd1');g.addColorStop(.79,'#e6d5ac');g.addColorStop(1,'#ba9d67');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.translate(x,y);
  ctx.strokeStyle='#5b4b3a';ctx.lineWidth=w*.007;ctx.beginPath();ctx.arc(0,0,r*.945,0,tau);ctx.stroke();
  for(let i=0;i<60;i++){ctx.save();ctx.rotate(i*tau/60);ctx.fillStyle='#5b4a3f';ctx.fillRect(-r*(i%5?.006:.012),-r*.90,r*(i%5?.012:.024),r*(i%5?.035:.071));ctx.restore();}
  enamelIndices(ctx,0,0,r*.72,'#41332f');
  ctx.fillStyle='#49382d';
  for(const [angle,len] of [[-.92,.49],[1.02,.67]]){
    ctx.save();ctx.rotate(angle);ctx.beginPath();ctx.moveTo(-r*.022,r*.12);ctx.lineTo(-r*.028,-len*r*.38);ctx.lineTo(-r*.047,-len*r*.54);ctx.lineTo(0,-len*r);ctx.lineTo(r*.046,-len*r*.54);ctx.lineTo(r*.026,-len*r*.38);ctx.lineTo(r*.022,r*.12);ctx.fill();ctx.restore();
  }
  ctx.fillStyle='#a47d40';ctx.beginPath();ctx.arc(0,0,r*.047,0,tau);ctx.fill();
}

function pocketWatch(a:Builder){
  const x=.038,z=-.014,y=.132,r=.126;
  a.ball(x,y-.014,z,r*.99,.021,r*1.04,brass,22);
  a.cyl(x,y+.006,z,r,r*.99,.023,brass,30);
  const face=new a.T.CircleGeometry(r*.9,40);
  a.mesh(face,'keepsake-watch',x,y+.020,z,-Math.PI/2);
  a.torus(x,y+.020,z,r*.927,.0055,'gild',-Math.PI/2);
  a.rod([x,y,z-r*.91],[x,y,z-r-.028],.012,brass,.012,12);
  a.rod([x,y,z-r-.013],[x,y,z-r-.035],.024,'gild',.022,14);
  for(let i=-1;i<=1;i++)a.rod([x,y,z-r-.022+i*.005],[x,y,z-r-.020+i*.005],.025,brass,.025,14);
  a.torus(x,y+.003,z-r-.040,.030,.0044,brass,-Math.PI/2);
  const link=new a.T.TorusGeometry(.011,.0024,4,14);
  for(let i=0;i<12;i++){
    const t=i/11,px=x-.027-.180*t,pz=z-r-.036+.058*Math.sin(t*Math.PI*.96);
    a.mesh(link,'gild',px,y-.004-.022*t,pz,-Math.PI/2+i%2*.85,0,-.15);
  }
}
function quilt(c:CanvasRenderingContext2D,w:number,h:number){
  const dye=c.createLinearGradient(0,0,w,h);dye.addColorStop(0,'#713849');dye.addColorStop(.46,'#753346');dye.addColorStop(1,'#492536');c.fillStyle=dye;c.fillRect(0,0,w,h);
  const dx=w/4,dy=h/3;
  c.lineJoin='round';
  for(let j=-1;j<=4;j++)for(let i=-1;i<=4;i++){
    const x=(i+(j%2)*.5)*dx,y=dy*j;
    for(const side of [-1,1]){
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+side*dx*.22,y+dy*.24,x+side*dx*.36,y+dy*.71,x+side*dx*.5,y+dy);
      c.strokeStyle='rgba(31,14,27,.62)';c.lineWidth=2.5;c.stroke();
      c.save();c.translate(side*2.1,-1.6);c.beginPath();c.moveTo(x,y+2);c.quadraticCurveTo(x+side*dx*.24,y+dy*.40,x+side*dx*.47,y+dy*.91);c.strokeStyle='rgba(208,130,133,.38)';c.lineWidth=1.5;c.stroke();c.restore();
    }
    c.fillStyle='#421d30';c.beginPath();c.ellipse(x,y,3.3,2.5,.2,0,tau);c.fill();
    c.fillStyle='#ad6973';c.fillRect(x-.9,y-1.2,1.5,.9);
  }
  c.strokeStyle='#b07876';c.lineWidth=2;c.strokeRect(3,3,w-6,h-6);
}
export const box:HouseObject={
  id:'box',room:'study',name:['Шкатулка Веспера','Vesper’s Keepsake Box'],
  goal:['Сдвиньте латунную защёлку вправо, чтобы открыть шкатулку.','Slide the brass catch to the right to open the box.'],
  success:['На бархате лежат карманные часы.','A pocket watch rests on the velvet.'],
  origin:[-1.65,-2.314,-.865],yaw:.025,eye:[.185,1.01,1.00],look:[0,.255,-.024],width:1.17,height:.85,
  voice:'wood',latches:true,
  controls:[{id:'catch',label:['Латунная защёлка','Brass catch'],point:[-.027,.170,.252],axis:[1,0,0],step:.158,min:0,max:1,start:0,goal:1,voice:'metal'}],
  build({a,part,face}){
    a.material(brass,{color:0xd0a45d,metalness:.73,roughness:.29}).userData.spec=.85;
    a.canvasMat('keepsake-lid',384,224,lidInlay,{roughness:.44});
    a.canvasMat('keepsake-watch',192,192,dial,{roughness:.28});
    a.canvasMat('keepsake-quilt',256,144,quilt,{roughness:.94});
    a.canvasMat(interior,160,128,(c,w,h)=>{
      const rand=random(3742);const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#452939');g.addColorStop(.28,'#783849');g.addColorStop(.58,'#633146');g.addColorStop(1,'#492534');c.fillStyle=g;c.fillRect(0,0,w,h);
      for(let i=0;i<540;i++){c.fillStyle=i%2?'rgba(218,158,143,.14)':'rgba(40,19,36,.20)';c.fillRect(rand()*w,rand()*h,.6+rand()*2.5,.65);}
    },{roughness:.93});
    part('base',()=>{
      for(const x of [-.259,.259])for(const z of [-.128,.128]){
        a.lathe(x,.001,z,[[0,0],[.035,0],[.039,.007],[.033,.020],[.021,.029],[.036,.037],[.039,.047],[0,.047]],'ebony',12);
      }
      casketStock(a,[[.038,.644,.36,.038],[.046,.689,.404,.043],[.062,.695,.409,.046],[.075,.654,.380,.038]],'walnut',true,false);
      casketStock(a,[[.062,.694,.407,.045],[.065,.694,.407,.045],[.069,.681,.396,.043]],'gild');
      casketStock(a,[[.074,.655,.381,.039],[.100,.644,.366,.043],[.175,.665,.393,.05],[.206,.691,.407,.047],[.219,.687,.404,.041],[.221,.639,.356,.032],[.113,.612,.333,.037],[.088,.58,.31,.036]],'woodgrain',false,true);
      casketStock(a,[[.112,.611,.331,.039],[.217,.639,.355,.031]],interior);
      a.mesh(new a.T.SphereGeometry(1,28,13),interior,0,.080,0,0,0,0,.314,.037,.165);
      pocketWatch(a);
      for(const x of [-.252,.252]){
        a.rod([x-.045,.226,-.202],[x+.045,.226,-.202],.013,brass,.013,12);
        a.box(x,.204,-.201,.061,.037,.008,'brass');
        const side=Math.sign(x),start=x-side*.071,links:XYZ[]=[];
        for(let i=0;i<=30;i++){
          const t=i/30,angle=t*4*tau;
          links.push([start+side*.042*t,.226+Math.cos(angle)*.014,-.202+Math.sin(angle)*.014]);
        }
        coil(a,links,.0031,'brass');
        a.rod([start,.240,-.202],[start,.213,-.184],.0028,'brass');
      }
      const escut:[number,number][]=[[-.212,.163],[-.185,.133],[-.113,.121],[.009,.133],[.177,.125],[.247,.143],[.267,.169],[.242,.193],[.173,.203],[.041,.191],[-.118,.202],[-.186,.196]];
      solid(a,escut,.195,.010,'brass');
      for(const [x,y] of [[-.180,.166],[.231,.164]])screw(a,[x,y,.210],.009,'gild',x);
      a.box(.083,.162,.210,.26,.038,.011,'ebony');
      for(const x of [.047,.197]){
        a.box(x,.158,.220,.032,.058,.028,'gild');
        a.torus(x,.168,.229,.017,.0047,brass,0,Math.PI/2);
      }
    });
    part('lid',()=>{
      casketStock(a,[[.221,.693,.407,.045],[.226,.700,.410,.045],[.242,.686,.397,.041],[.260,.658,.376,.037],[.281,.590,.313,.033],[.287,.568,.287,.030]],'panelwood',true,true);
      casketStock(a,[[.226,.701,.411,.045],[.231,.700,.410,.045]],'gild');
      face([0,.2877,0],.530,.257,'keepsake-lid',[-Math.PI/2,0,0]);
      a.box(0,.218,0,.59,.005,.320,interior);
      face([0,.214,0],.573,.298,'keepsake-quilt',[Math.PI/2,0,0]);
      for(const x of [-.252,.252]){
        a.rod([x-.019,.226,-.200],[x+.019,.226,-.200],.015,'gild',.015,12);
        const pin=x-Math.sign(x)*.029;
        a.rod([pin,.240,-.202],[pin,.219,-.172],.0028,'brass');
      }
      solid(a,[[-.159,.249],[-.072,.249],[-.088,.225],[-.091,.181],[-.102,.154],[-.133,.154],[-.143,.181],[-.145,.223]],.206,.020,brass);
      a.torus(-.117,.168,.232,.018,.005,brass,0,Math.PI/2);
      screw(a,[-.115,.235,.230],.007,'gild',.8);
    });
    part('catch',()=>{
      a.rod([-.198,.168,.232],[.180,.168,.232],.0115,brass,.0115,14);
      a.rod([-.212,.168,.232],[-.198,.168,.232],.007,brass,.012,12);
      a.rod([-.027,.171,.232],[-.027,.175,.264],.021,brass,.023,12);
      a.ball(-.027,.175,.273,.055,.045,.021,'gild',18);
      a.ball(-.027,.175,.286,.040,.031,.013,brass,18);
      for(let i=-2;i<=2;i++)a.box(-.027+i*.010,.175,.297,.0023,.035-.002*Math.abs(i),.002,'brass');
    });
  },
  pose(p){p.turn('lid',hinge,[1,0,0],-1.63*eased(p.done));}
};
