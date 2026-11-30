import {clockHands} from './chapter-clock';
import {emboss} from './insignia';
import type {Builder} from '../src/geometry';
import {random} from '../src/materials';
import {fixedPoints} from './objects/turret-gearing';
import {circle,ellipse,finish,panel,place,ribbon,roomPaint,solid,stroke,tau,type Brush,type Point2,type Point3} from './era-craft';

const iron='towerFrame',steel='towerSteel',copper='towerCopper',gold='towerGold',dark='towerHand',stone='towerStone';
const floor=-6;
const galleryDeckY=-3.82;
export const towerStandingY=galleryDeckY+1.81;
function moving(a:Builder,name:string,build:()=>void){
  const previous=a.kind;a.kind='item/geartrain/'+name;build();a.kind=previous;
}
export const clockParts={
  pendulum:[-.17,-1.71,-2.70] as Point3,north:[-.18,.50,-5.73] as Point3,east:[5.75,.79,.10] as Point3,
  hammer:[2.23,.10,-3.95] as Point3,hammerContact:.12076
};

function brickwork(c:Brush,w:number,h:number){
  const r=random(9971);c.fillStyle='#827373';c.fillRect(0,0,w,h);const rh=22,rw=47;
  const tints=['#947f79','#8b7571','#9a8581','#897c80','#aca097','#807276'];
  for(let j=-1;j<h/rh+1;j++)for(let i=-1;i<w/rw+1;i++){
    const x=i*rw+(j%2)*rw/2,y=j*rh,dx=2+r()*1.3,dy=1+r()*1.6;c.fillStyle=tints[Math.floor(r()*tints.length)];c.fillRect(x+dx,y+dy,rw-dx-1.8,rh-dy-1.7);
    stroke(c,[[x+3,y+rh-3],[x+3,y+3],[x+rw-3,y+3]],'rgba(226,202,175,.23)',1.4);
    for(let k=0;k<24;k++){c.fillStyle=k%3?'rgba(64,51,60,.14)':'rgba(244,224,190,.22)';c.fillRect(x+4+r()*(rw-8),y+4+r()*(rh-7),.7+r()*4,.5+r()*.94)}
    if(r()<.21){const cx=x+4+r()*(rw-15);stroke(c,[[cx,y+2],[cx+.7,y+5],[cx-2.6,y+7],[cx+.3,y+11]],'rgba(61,54,61,.37)',.7)}
  }
}
function opaline(c:Brush,w:number,h:number){
  const r=random(31591);c.save();c.scale(w/464,h/464);
  const g=c.createRadialGradient(173,151,5,241,240,260);g.addColorStop(0,'#fbefd9');g.addColorStop(.45,'#efd6b2');g.addColorStop(.77,'#d6b590');g.addColorStop(1,'#a58a83');c.fillStyle=g;c.fillRect(0,0,464,464);
  const cx=232,cy=232,edge=224;
  for(let i=0;i<12;i++){
    const q=i*tau/12-Math.PI/2,t=(i+1)*tau/12-Math.PI/2;c.beginPath();c.arc(cx,cy,edge,q,t);c.lineTo(cx,cy);c.closePath();c.fillStyle=i%3===1?'rgba(135,133,157,.14)':i%3===0?'rgba(255,241,212,.14)':'rgba(183,127,100,.07)';c.fill();
    stroke(c,[[cx+Math.cos(q)*58,cy+Math.sin(q)*58],[cx+Math.cos(q)*211,cy+Math.sin(q)*211]],'rgba(101,83,84,.34)',1.7);
  }
  for(const [radius,line,ink] of [[38,3,'#a28577'],[52,2,'#a28577'],[75,1,'#b2957e'],[144,2,'#b59b87'],[151,1,'#9b8174'],[208,2,'#725f5b'],[217,3,'#896a60']] as [number,number,string][]){c.beginPath();c.arc(cx,cy,radius,0,tau);c.lineWidth=line;c.strokeStyle=ink;c.stroke()}
  for(let i=0;i<10000;i++){
    c.fillStyle=i%2?'rgba(110,88,90,.065)':'rgba(255,253,219,.17)';c.fillRect(r()*464,r()*464,.7+r()*2.6,.8+r()*2.1);
  }
  c.restore();
}
function mechanismPlate(c:Brush,w:number,h:number){
  c.fillStyle='#533c36';c.fillRect(0,0,w,h);const grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#dfb272');grad.addColorStop(.55,'#a77d58');grad.addColorStop(1,'#c49a63');c.fillStyle=grad;c.fillRect(4,4,w-8,h-8);
  c.strokeStyle='#684b42';c.lineWidth=2;c.strokeRect(10,10,w-20,h-20);
  for(const side of [-1,1]){
    const x=w*.5,y=h*.52;
    stroke(c,[[x+side*36,y],[x+side*56,y],[x+side*63,y-3],[x+side*95,y-3]],'#72513f',1.8);
    stroke(c,[[x+side*59,y+4],[x+side*85,y+4]],'#72513f',1);
  }
  emboss(c,'pendulum',w*.5,h*.52,h*.31,'#62473c',1.65);
  for(const x of [8,w-8])for(const y of [8,h-8])ellipse(c,x,y,2.5,2.5,'#55464d');
}
export function towerSurfaces(a:Builder){
  finish(a,'trainBrass','#dfa653',.65,.39);finish(a,'trainEdge','#edc490',.62,.34);
  finish(a,'trainRed','#c6433d',.32,.36,.07);finish(a,'trainSilver','#a1a7bc',.60,.44);finish(a,'trainIvory','#efe1b9',.16,.49,.18);
  finish(a,iron,'#485164',.47,.54);finish(a,steel,'#9da3ab',.67,.35);finish(a,copper,'#a96947',.54,.47);finish(a,gold,'#deb473',.62,.36);finish(a,dark,'#393442',.28,.52);
  finish(a,stone,'#a39488',.04,.87);finish(a,'towerCasing','#554347',.26,.73);finish(a,'towerLamp','#ffe0a4',.08,.45,1);
  finish(a,'towerWeight','#675d66',.52,.62);finish(a,'towerCardinal','#cebca5',.18,.58);
  a.canvasMat('towerMasonry',384,336,brickwork,{roughness:.91});a.canvasMat('towerGlass',464,464,opaline,{roughness:.55}).userData.glow=.66;
  a.canvasMat('towerMaker',256,105,mechanismPlate);roomPaint(a,'silk','towerMasonry');roomPaint(a,'plaster',stone);roomPaint(a,'plasterDark','towerCasing');
}
function circularBand(a:Builder,x:number,y:number,z:number,r:number,thickness:number,depth:number,material:string,sides=48){
  solid(a,circle(x,y,r,sides),z,depth,material,[circle(x,y,r-thickness,sides).reverse()]);
}
function appliedHour(a:Builder,r:number,theta:number,cardinal:boolean){
  const s=Math.sin(theta),c=Math.cos(theta),halfWidth=cardinal?.046:.029;
  const point=(u:number,v:number):Point2=>[r*(s*v+c*u),r*(c*v-s*u)];
  const lo=cardinal?.700:.733,hi=cardinal?.864:.842;
  solid(a,[point(0,lo),point(halfWidth,.786),point(0,hi),point(-halfWidth,.786)],.09,.033,dark);
  if(cardinal)solid(a,[point(0,lo+.027),point(halfWidth*.40,.785),point(0,hi-.028),point(-halfWidth*.40,.785)],.123,.012,gold);
}
function hand(a:Builder,x:number,y:number,z:number,l:number,angle:number,mat:string,wide:boolean){
  const w=l*(wide?.079:.044),body:Point2[]=[[0,l],[w*.65,l*.79],[w*.69,l*.62],[w*.97,l*.55],[w*.34,l*.37],[w*.33,l*.2],[w*.48,l*.06],[w*.46,-l*.15],[0,-l*.19],[-w*.46,-l*.15],[-w*.48,l*.06],[-w*.33,l*.2],[-w*.34,l*.37],[-w*.97,l*.55],[-w*.69,l*.62],[-w*.65,l*.79]];
  const points=body.map(([u,v])=>[x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle)] as Point2);
  solid(a,points,z,.055,mat);const h=wide?.48:.71,cy=y+l*h*Math.cos(angle),cx=x-l*h*Math.sin(angle);a.cyl(cx,cy,z+.06,w*.26,w*.26,.012,gold,8,Math.PI/2);
}
function dial(a:Builder,r:number,closed:boolean,side:'north'|'east'){
  const z=0;
  if(closed)a.mesh(new a.T.CircleGeometry(r*.971,72),'towerGlass',0,0,z);
  circularBand(a,0,0,-.10,r+.19,.20,.25,'towerCasing',64);circularBand(a,0,0,.14,r+.14,.057,.067,copper,64);circularBand(a,0,0,.120,r-.025,.048,.075,gold,64);
  circularBand(a,0,0,.055,r*.67,.032,.045,iron,48);
  if(closed)circularBand(a,0,0,.055,r*.35,.027,.040,copper,36);
  const minuteOuter=closed?.961:.969;
  for(let i=0;i<60;i++){
    const theta=i*tau/60,s=Math.sin(theta),c=Math.cos(theta),major=i%5===0;
    const inner=major?.895:minuteOuter-.023,outer=major?.961:minuteOuter;
    a.rod([r*inner*s,r*inner*c,.11],[r*outer*s,r*outer*c,.11],major?.027:.012,dark,undefined,5);
    if(!major)continue;
    a.rod([r*.06*s,r*.06*c,.020],[r*.659*s,r*.659*c,.020],closed?.014:.029,closed?copper:iron,undefined,5);
    appliedHour(a,r,theta,i%15===0);
    a.cyl((r+.117)*s,(r+.117)*c,.219,.035,.035,.032,steel,6,Math.PI/2);
  }
  const hands=clockHands('tower');
  moving(a,side+'Hour',()=>hand(a,0,0,.18,r*.53,-hands.short,dark,true));
  moving(a,side+'Minute',()=>hand(a,0,0,.253,r*.85,-hands.long,dark,false));
  moving(a,side+'Seconds',()=>{
    const z=.355;
    solid(a,[[0,r*.951],[.023,r*.88],[.024,-r*.22],[.036,-r*.25],[.026,-r*.30],[0,-r*.32],[-.026,-r*.30],[-.036,-r*.25],[-.024,-r*.22],[-.023,r*.88]],z,.025,'trainRed');
    solid(a,[[0,r*.953],[.035,r*.878],[.010,r*.889],[-.010,r*.889],[-.035,r*.878]],z+.028,.007,'trainIvory');
    a.cyl(0,0,z+.012,.085,.085,.073,gold,16,Math.PI/2);
  });
  if(closed){
    const by=r*.906;
    for(const angle of [.023,.042,.061,.080])a.rod([Math.sin(angle)*by,Math.cos(angle)*by,.13],[Math.sin(angle+.020)*by,Math.cos(angle+.020)*by,.13],.021,'trainRed',undefined,6);
    solid(a,[[r*.114,r*.900],[r*.082,r*.913],[r*.084,r*.888]],.137,.012,'trainRed');
  }
  a.cyl(0,0,.299,r*.091,r*.091,.15,copper,16,Math.PI/2);a.cyl(0,0,.400,r*.041,r*.053,.077,gold,12,Math.PI/2);
}
function clockFaces(a:Builder){
  const north=clockParts.north;
  place(a,north,0,()=>dial(a,2.56,true,'north'));place(a,clockParts.east,-Math.PI/2,()=>dial(a,2.23,false,'east'));
  for(const s of [-1,1]){a.box(north[0]+s*2.83,.14,-5.66,.23,6.66,.21,'woodgrain');a.box(north[0]+s*2.91,.12,-5.54,.052,6.68,.053,copper)}
  for(const s of [-1,1])a.rod([north[0]+s*.36,3.47,-5.54],[north[0]+s*2.82,2.22,-5.54],.108,'woodgrain',undefined,8);
}

function gear(a:Builder,center:Point3,r:number,teeth:number,spokes:number,depth:number,mat:string,ratchet=false){
  const [x,y,z]=center,outline:Point2[]=[],holes:Point2[][]=[];
  const polar=(t:number,q:number):Point2=>[x+Math.cos(t)*q,y+Math.sin(t)*q];
  for(let i=0;i<teeth;i++){
    const tooth=tau/teeth;
    for(const [t,q] of ratchet?[[0,.79],[.04,.80],[.78,1],[.90,1]]:[[.00,.89],[.13,.89],[.25,1],[.54,1],[.67,.89]])outline.push(polar((i+t)*tooth,r*q));
  }
  for(let i=0;i<spokes;i++){
    const begin=i*tau/spokes+.088,end=(i+1)*tau/spokes-.088,slot:Point2[]=[];
    for(let j=0;j<=6;j++)slot.push(polar(begin+(end-begin)*j/6,r*.757));
    for(let j=6;j>=0;j--)slot.push(polar(begin+(end-begin)*j/6,r*.27));holes.push(slot.reverse());
  }
  holes.push(circle(x,y,r*.09,12).reverse());solid(a,outline,z-depth/2,depth,mat,holes);
  a.cyl(x,y,z+.008,r*.195,r*.195,depth*1.85,copper,14,Math.PI/2);
  a.cyl(x,y,z+depth*.97,r*.103,r*.121,.041,steel,8,Math.PI/2);
}
function carriage(a:Builder){
  const feet=[-3.62,.83];
  for(const z of [-4.24,-3.66]){
    for(const x of feet){
      a.box(x,-5.88,z,.65,.20,.49,stone);a.box(x,-5.73,z,.49,.12,.37,'towerCasing');
      a.lathe(x,-5.68,z,[[.17,0],[.20,.072],[.15,.16],[.13,.29],[.106,1.06],[.143,1.18],[.17,1.24]],iron,8);
    }
    a.box(-1.38,-4.38,z,5.03,.22,.25,iron);a.box(-1.38,-4.22,z,4.98,.057,.28,copper);
    for(const x of [-3.62,-2.38,-1.13,.83]){
      a.box(x,-3.05,z,.14,2.33,.16,iron);a.box(x,-2.09,z,.29,.10,.23,copper);
    }
    a.box(-1.39,-2.11,z,4.92,.13,.19,iron);
    for(const x of [-3.62,-2.38,-1.13])a.rod([x,-4.10,z],[x+1.08,-3.17,z],.078,iron,undefined,7);
  }
  for(const x of [-3.62,-2.38,-1.13,.83])a.box(x,-4.39,-3.95,.145,.18,.91,iron);
  a.box(-2.39,-4.35,-3.468,.99,.28,.042,gold);panel(a,-2.39,-4.35,-3.441,.94,.248,'towerMaker');
  for(const x of [-3.53,-2.98,-1.78,-1.10,.26,.77])a.cyl(x,-4.35,-3.497,.042,.042,.030,steel,6,Math.PI/2);
}
function pendulum(a:Builder){
  const [x,y,z]=clockParts.pendulum;
  a.box(x,y+.03,z-.24,.32,.18,.34,iron);a.rod([x,y,z-.36],[x,y,z+.02],.057,copper,undefined,10);a.cyl(x,y,z+.019,.099,.099,.090,gold,12,Math.PI/2);
  moving(a,'pendulum',()=>{
    const bob=-4.32;
    for(const s of [-1,1])a.rod([x+s*.053,y-.024,z],[x+s*.056,bob-.08,z],.026,s<0?gold:steel,undefined,7);
    for(const yy of [y-.18,-2.74,bob+.20])a.box(x,yy,z,.175,.050,.103,copper);
    a.ball(x,bob,z,.427,.494,.144,gold,20);
    a.cyl(x,bob,z+.103,.294,.308,.063,copper,22,Math.PI/2);
    a.cyl(x,bob,z+.139,.250,.274,.060,gold,22,Math.PI/2);
    a.cyl(x,bob,z+.176,.091,.091,.030,'towerWeight',8,Math.PI/2);
    a.rod([x,bob-.45,z],[x,bob-.64,z],.034,steel,undefined,7);a.cyl(x,bob-.59,z,.103,.085,.064,copper,10);
  });
  for(const s of [-1,1]){
    a.rod([x+s*.14,y+.03,z-.24],[x+s*.57,-2.13,-3.68],.071,iron,undefined,7);
    a.rod([x+s*.14,y+.03,z-.24],[x+s*.40,-4.21,-3.66],.049,iron,undefined,7);
  }
}
function bell(a:Builder){
  const x=3.74,z=-4.14;
  for(const sx of [2.89,4.65]){
    for(const zz of [z-.89,z+.71]){
      a.box(sx,-1.69,zz,.18,7.62,.18,'woodgrain');a.box(sx,2.17,zz,.31,.15,.34,iron);
      if(zz<z)a.rod([sx,-.07,zz],[sx===2.89?4.58:2.97,1.66,zz],.088,'woodgrain',undefined,7);
      else a.rod([sx,1.13,zz],[sx+(sx===2.89?.36:-.36),1.89,zz],.067,'woodgrain',undefined,7);
    }
    a.box(sx,2.24,z-.09,.26,.19,1.91,'woodgrain');
  }
  a.box(x,2.05,z+.71,1.92,.19,.154,'woodgrain');
  a.box(x,1.99,z,2.27,.37,.38,'woodgrain');a.box(x,1.76,z,.72,.18,.54,'towerWeight');
  const yy=.18;
  a.lathe(x,yy,z,[[.77,0],[.817,.035],[.856,.11],[.823,.157],[.710,.207],[.59,.40],[.49,.69],[.413,1.04],[.358,1.22],[.267,1.32],[.138,1.338],[.115,1.31],[.157,1.23],[.283,1.17],[.326,1.03],[.43,.65],[.522,.36],[.666,.14],[.744,.017],[.77,0]],copper,32);
  for(const [r,by] of [[.79,.14],[.702,.245],[.417,1.00],[.376,1.15]])a.torus(x,yy+by,z,r,.018,gold,Math.PI/2);
  a.rod([x,yy+1.13,z],[x,yy-.03,z],.049,'towerWeight',undefined,8);a.ball(x,yy-.09,z,.133,.193,.122,iron,10);
  for(const dx of [-.20,0,.20])a.torus(x+dx,1.65,z,.112,.039,copper,0,Math.PI/2);
  const [hx,hy,hz]=clockParts.hammer;
  a.box(hx,hy-.21,hz-.21,.40,.49,.37,iron);a.cyl(hx,hy,hz,.088,.088,.22,copper,10,Math.PI/2);
  moving(a,'hammer',()=>{
    a.rod([hx-.32,hy-.26,hz],[hx+.62,hy+.30,hz],.056,'woodgrain',undefined,8);
    a.rod([hx+.58,hy+.27,hz],[hx+.76,hy+.37,hz],.081,steel,undefined,8);a.ball(hx+.80,hy+.385,hz,.145,.165,.14,'towerWeight',10);
    a.rod([hx-.28,hy-.19,hz],[hx-.40,hy-.52,hz],.027,copper,undefined,7);
  });
}
function weightFall(a:Builder){
  const weights:[string,number,number,number,number,number][]=[['trainWeight',-4.70,-4.58,-5.04,1.15,.26],['bellWeight',-4.26,-4.17,-3.00,.83,.205]];
  for(const [name,x,z,base,height,radius] of weights){
    const px=x+.215,top=2.76;
    a.box(px,3.17,z,.68,.18,.44,'woodgrain');
    a.rod([name==='trainWeight'?-4.88:-3.82,3.22,-4.87],[px,3.15,z-.10],.068,iron,undefined,8);
    for(const s of [-1,1]){
      a.box(px,top+.149,z+s*.102,.078,.43,.046,iron);
      a.cyl(px,top,z+s*.042,.238,.238,.018,copper,20,Math.PI/2);
    }
    a.cyl(px,top,z,.193,.193,.071,'towerWeight',20,Math.PI/2);
    a.cyl(px,top,z,.043,.043,.246,steel,10,Math.PI/2);
    const crown:Point3[]=[];
    for(let i=0;i<=12;i++){
      const angle=Math.PI*i/12;crown.push([px+Math.cos(angle)*.215,top+Math.sin(angle)*.215,z]);
    }
    ribbon(a,crown,.025,steel);
    moving(a,name+'Line',()=>a.rod([x,top,z],[x,base+height+.047,z],.025,steel,undefined,7));
    const drum=name==='trainWeight'?fixedPoints[0]:fixedPoints[2],radius=name==='trainWeight'?.29:.196;
    const tangentY=drum[1]-radius,guideRadius=.086;
    const guideX=px+.215+guideRadius,guideY=tangentY+guideRadius;
    a.rod([px+.215,top,z],[px+.215,guideY,z],.021,steel,undefined,7);
    a.rod([-3.82,guideY-.10,-4.87],[guideX,guideY,z-.056],.041,iron,undefined,8);
    a.cyl(guideX,guideY,z,.066,.066,.060,iron,16,Math.PI/2);
    for(const side of [-1,1])a.cyl(guideX,guideY,z+side*.038,.106,.106,.014,copper,16,Math.PI/2);
    const path:Point3[]=[];
    for(let i=0;i<=5;i++){
      const angle=Math.PI*(1+i/10);
      path.push([guideX+guideRadius*Math.cos(angle),guideY+guideRadius*Math.sin(angle),z]);
    }
    ribbon(a,path,.021,steel);a.rod(path[5],[drum[0],tangentY,z],.021,steel,undefined,7);
    moving(a,name,()=>{
      a.cyl(x,base+height+.018,z,radius*.40,radius*.34,.092,copper,10);
      a.lathe(x,base,z,[[0,0],[radius*.78,0],[radius,.10],[radius,.18],[radius*.93,.21],[radius*.93,height-.20],[radius,height-.16],[radius*.84,height-.05],[.06,height],[0,height]],'towerWeight',14);
      for(const y of [base+.19,base+height-.18])a.cyl(x,y,z,radius*1.04,radius*1.04,.055,copper,14);
    });
  }
  for(const xx of [-4.88,-3.82])a.box(xx,-.89,-4.87,.080,8.64,.10,iron);
}

function workLamp(a:Builder,x:number,y:number,z:number,stand:number){
  a.rod([x,y-.32,z],[x,y-stand,z],.047,iron,undefined,7);a.cyl(x,y-.29,z,.147,.168,.115,copper,10);
  a.ball(x,y-.008,z,.128,.225,.128,'towerLamp',10);a.cyl(x,y+.21,z,.09,.158,.09,copper,10);
  for(const s of [-1,1])for(const t of [-1,1])a.rod([x+s*.087,y-.23,z+t*.087],[x+s*.096,y+.20,z+t*.096],.012,iron,undefined,5);
}
function serviceGallery(a:Builder){
  const west=-.84,east=3.99,deckY=galleryDeckY;
  for(const x of [west+.10,.59,2.31,east]){
    a.box(x,-4.02,.075,.15,.17,3.39,iron);
    for(const z of [-1.49,1.61])a.rod([x,-4.08,z],[x,-5.64,.06],.082,iron,undefined,7);
    a.box(x,-4.94,.06,.16,1.90,.18,'woodgrain');a.box(x,-5.89,.06,.29,.17,.34,stone);
    if(x<east){
      a.rod([x,deckY,1.70],[x,-2.90,1.70],.036,iron,undefined,7);a.cyl(x,-2.90,1.70,.060,.061,.055,copper,8);
    }
  }
  for(let i=0;i<14;i++)a.box((west+east)/2,-3.90,-1.49+i*.240,east-west,.16,.226,'woodgrain');
  for(const z of [-1.59,1.73])a.box((west+east)/2,-3.88,z,east-west,.068,.052,copper);
  a.rod([west+.10,-2.90,1.70],[4.06,-2.90,1.70],.043,copper);
  a.rod([west+.10,-3.29,1.70],[4.06,-3.29,1.70],.024,iron);

  const risers=11,run=.294,rise=(deckY-floor)/risers,centerZ=0,width=2.20;
  const nose=(i:number)=>west-(risers-i)*run;
  const tread=(i:number)=>floor+(i+1)*rise;
  for(let i=0;i<risers;i++){
    const x=nose(i),y=tread(i);
    a.box(x+run/2,y-.063,centerZ,run+.014,.126,width,'woodgrain');
    a.box(x+.022,y+.007,centerZ,.049,.021,width-.032,copper);
  }
  for(const side of [-1,1]){
    const z=centerZ+side*(width/2-.065),lower=nose(0)+.04,upper=west+.08;
    a.rod([lower,floor+.010,z],[upper,deckY-.113,z],.10,iron,undefined,8);
    a.box(lower,floor+.046,z,.27,.092,.24,stone);
    for(let i=0;i<risers;i+=2){
      const x=nose(i)+.065,y=tread(i);
      a.cyl(x,y+.024,z,.057,.061,.060,copper,8);
      a.rod([x,y+.044,z],[x,y+.88,z],.030,iron,undefined,7);
      a.cyl(x,y+.88,z,.044,.043,.062,copper,8);
    }
    for(const [h,r,m] of [[.88,.041,copper],[.48,.022,iron]] as const){
      const highX=nose(risers-1)+.065,bendX=west+.10;
      a.rod([nose(0)+.065,tread(0)+h,z],[highX,deckY+h,z],r,m,undefined,8);
      a.rod([highX,deckY+h,z],[bendX-r*.60,deckY+h,z],r,m,undefined,8);
      a.ball(bendX,deckY+h,z,r*1.40,r*1.40,r*1.40,m,10);
      a.rod([bendX,deckY+h,z+side*r*.60],[bendX,deckY+h,side<0?-1.53:1.70],r,m,undefined,8);
    }
  }
  a.rod([west+.10,deckY,-1.53],[west+.10,deckY+.88,-1.53],.033,iron,undefined,7);
}
function maintenance(a:Builder){
  for(const z of [-4.62,-.94,3.27]){
    a.box(0,4.21,z,11.26,.24,.28,'woodgrain');a.box(0,4.05,z,11.26,.048,.29,copper);
    for(const s of [-1,1]){
      a.rod([s*5.57,2.77,z],[s*3.69,4.19,z],.129,'woodgrain',undefined,8);
      a.rod([s*4.72,3.41,z+.02],[s*4.72,4.21,z+.02],.063,iron,undefined,7);
    }
  }
  for(const x of [-3.91,.03,3.86])a.box(x,4.46,-.2,.17,.28,10.99,'woodgrain');
  for(const s of [-1,1])for(const z of [-4.70,4.76]){
    a.box(s*5.64,-1.05,z,.21,9.57,.25,'woodgrain');
    for(const y of [-4.64,-2.30,.37,2.76])a.box(s*5.64,y,z,.267,.10,.29,iron);
  }
  a.box(4.79,-3.80,2.05,1.60,.19,4.34,'woodgrain');
  for(const x of [4.06,5.49]){
    const inner=x<5,start=inner?1.71:-.09;
    for(const z of inner?[1.71,2.36,3.15,3.94]:[-.01,.78,1.57,2.36,3.15,3.94]){
      a.rod([x,-3.72,z],[x,-2.84,z],.034,iron,undefined,7);a.cyl(x,-2.84,z,.062,.062,.052,copper,7);
    }
    a.rod([x,-2.83,start],[x,-2.83,4.05],.048,copper,undefined,8);a.rod([x,-3.17,start],[x,-3.17,4.05],.022,iron,undefined,6);
  }
  for(let i=0;i<9;i++){
    const y=floor+(i+1)*.238,z=-3.09+i*.34;
    a.box(4.79,y,z,1.37,.13,.41,'woodgrain');a.box(4.79,y+.055,z-.14,1.39,.037,.063,copper);
    if(i%2===0)a.rod([4.07,y,z],[4.07,y+.78,z],.030,iron,undefined,6);
  }
  a.rod([4.07,-4.96,-3.10],[4.07,-2.84,-.02],.047,copper);a.rod([4.10,-5.97,-3.12],[4.10,-3.83,-.10],.092,iron,undefined,7);a.rod([5.49,-5.97,-3.12],[5.49,-3.83,-.10],.092,iron,undefined,7);
  for(const [x,z] of [[3.98,3.91],[5.57,.07],[5.57,3.91]])a.box(x,-4.88,z,.13,2.14,.15,iron);
  place(a,[-2.88,-4.68,5.48],Math.PI,()=>{
    a.box(0,-.085,0,3.28,.16,.79,'woodgrain');for(const x of [-1.38,1.38])for(const z of [-.26,.26])a.box(x,-.70,z,.14,1.23,.14,'woodgrain');
    a.box(0,.62,-.29,3.08,1.14,.099,'panelwood');
    for(let i=0;i<7;i++){
      const x=(i-3)*.315,h=.34+(i%3)*.075;
      a.rod([x,.82,-.16],[x,.82-h,-.16],.025,steel,undefined,7);a.torus(x,.87,-.16,.048,.020,copper);a.cyl(x,.79-h,-.16,.052,.045,.15,'woodgrain',7);
    }
    a.cyl(-.90,.073,.04,.23,.23,.14,'towerWeight',10);a.cyl(.93,.12,-.04,.141,.18,.22,copper,12);
  });
  gear(a,[-4.82,-5.12,4.81],.59,18,5,.15,'towerWeight');a.rod([-5.13,-5.88,4.70],[-5.13,-4.25,4.70],.085,'woodgrain');
  for(const s of [-1,1]){
    a.box(s*1.46,floor+.015,.21,.054,.03,7.35,iron);
    for(let j=0;j<13;j++)a.cyl(s*1.46,floor+.033,-3.13+j*.52,.044,.044,.034,copper,7);
  }
  serviceGallery(a);
  a.box(-3.75,floor+.072,-1.53,.33,.144,.35,stone);
  a.cyl(-3.75,floor+.175,-1.53,.097,.128,.067,copper,9);
  a.rod([-3.75,floor+.172,-1.53],[-3.75,-.87,-1.97],.073,iron,undefined,7);
  a.rod([-3.75,-.87,-1.97],[-3.36,-.70,-2.36],.061,iron,undefined,7);
  workLamp(a,-3.36,-.54,-2.36,.25);
  a.lights[0]?.set(-3.36,-.54,-2.36);workLamp(a,3.12,-2.91,-4.15,.94);
  a.box(-.18,3.42,-5.65,.36,.45,.19,'woodgrain');
  ribbon(a,[[-.18,3.43,-5.61],[-.18,3.70,-5.52],[-.18,3.78,-5.34],[-.18,3.76,-5.23],[-.18,3.66,-5.23]],.031,copper,7);
  a.cyl(-.18,3.65,-5.23,.084,.153,.08,iron,10);a.ball(-.18,3.52,-5.23,.112,.148,.112,'towerLamp',10);
}
export function buildTower(a:Builder){
  clockFaces(a);carriage(a);pendulum(a);bell(a);weightFall(a);maintenance(a);
}
