import type {Builder} from '../src/geometry';
import {random} from '../src/materials';
import {circle,finish,place,ribbon,roomPaint,solid,tau,type Brush,type Point2} from './era-craft';

const iron='shop-indigo-iron',gold='shop-bronze',bright='shop-rolled-brass',timber='shop-burred-mahogany',dark='shop-ebonised',cloth='shop-oxblood',nickel='shop-pewter',porcelain='shop-opal';
const floor=-3.590;

function silk(c:Brush,w:number,h:number){
  const rng=random(38349);
  c.fillStyle='#866367';c.fillRect(0,0,w,h);
  for(let i=0;i<10;i++){
    const x=w*(i+.5)/10;
    c.fillStyle='rgba(214,165,132,.18)';c.fillRect(x-5,0,1.8,h);c.fillRect(x+4,0,1.8,h);
    c.fillStyle='rgba(65,49,63,.16)';c.fillRect(x-3.4,0,6,h);
    for(let j=-1;j<10;j++){
      const y=h*(j+.5*(i%2))/8;
      c.strokeStyle='#aa807a';c.beginPath();c.moveTo(x,y-9);c.quadraticCurveTo(x+1,y-3,x+5,y);
      c.quadraticCurveTo(x+1,y+3,x,y+9);c.quadraticCurveTo(x-1,y+3,x-5,y);c.quadraticCurveTo(x-1,y-3,x,y-9);c.stroke();
      c.fillStyle='#715867';c.fillRect(x-.9,y-1,1.8,2);
    }
  }
  for(let i=0;i<1450;i++){
    c.fillStyle=i%4?'rgba(42,34,50,.10)':'rgba(223,191,157,.16)';
    c.fillRect(rng()*w,rng()*h,1+rng()*3,1);
  }
}
function walnut(c:Brush,w:number,h:number){
  const rng=random(88313),gradient=c.createLinearGradient(0,0,0,h);
  gradient.addColorStop(0,'#784c3c');gradient.addColorStop(.42,'#86513f');gradient.addColorStop(1,'#51373d');
  c.fillStyle=gradient;c.fillRect(0,0,w,h);
  for(let i=0;i<170;i++){
    const y=rng()*h,k=rng()*12+1;
    c.beginPath();c.moveTo(-2,y);c.bezierCurveTo(w*.28,y-k*.3,w*.36,y+k,w*.60,y-.5*k);c.bezierCurveTo(w*.74,y-.8*k,w*.91,y+k*.2,w+2,y+.2*k);
    c.strokeStyle=i%4===0?'rgba(44,31,37,.30)':'rgba(200,132,87,.19)';c.lineWidth=.4+rng()*.7;c.stroke();
  }
}
function clayTiles(c:Brush,w:number,h:number){
  const rng=random(83115),size=w/12,tones=['#94827a','#ac9482','#a38a79','#998076'];
  c.fillStyle='#64545b';c.fillRect(0,0,w,h);
  for(let row=0;row<12;row++)for(let col=0;col<12;col++){
    const x=col*size+1,y=row*h/12+1,s=size-2,b=s*.156;
    c.beginPath();c.moveTo(x+b,y);c.lineTo(x+s-b,y);c.lineTo(x+s,y+b);c.lineTo(x+s,y+s-b);c.lineTo(x+s-b,y+s);c.lineTo(x+b,y+s);c.lineTo(x,y+s-b);c.lineTo(x,y+b);c.closePath();
    c.fillStyle=tones[Math.floor(rng()*tones.length)];c.fill();
    c.lineWidth=.7;c.strokeStyle='#c2a68b';c.stroke();
    c.save();c.translate(x-1,y-1);c.rotate(Math.PI/4);c.fillStyle='#5a4d59';c.fillRect(-b*.65,-b*.65,b*1.3,b*1.3);c.restore();
    for(let k=0;k<25;k++){c.fillStyle=k%4?'rgba(57,42,48,.14)':'rgba(232,204,170,.28)';c.fillRect(x+3+rng()*(s-6),y+3+rng()*(s-6),1+rng()*1.5,.8);}
  }
}
export function locksmithSurfaces(a:Builder){
  finish(a,iron,'#555a6c',.42,.54,.045);finish(a,gold,'#ae804c',.54,.44,.075);
  finish(a,bright,'#dcab70',.58,.37,.09);finish(a,dark,'#49343d',.12,.59,.025);
  finish(a,cloth,'#783d50',.045,.90,.055);finish(a,nickel,'#b1adac',.54,.43,.08);
  finish(a,porcelain,'#ffdaab',.13,.39,.62);
  a.canvasMat('shop-striped-damask',384,384,silk,{roughness:.88});
  a.canvasMat(timber,256,128,walnut,{roughness:.53});
  a.canvasMat('shop-quarry-tiles',384,384,clayTiles,{roughness:.78});
  roomPaint(a,'silk','shop-striped-damask');roomPaint(a,'panelwood',timber);roomPaint(a,'parquet','shop-quarry-tiles');
}

function archedMoulding(a:Builder){
  const left=-1.517,right=1.517,wall=-3.489,spring=-.46;
  for(const [outerX,outerY,thick,depth,material] of [[1.582,1.440,.141,.068,timber],[1.558,1.414,.031,.079,dark],[1.489,1.348,.022,.083,gold]] as const){
    const outer:Point2[]=[],inner:Point2[]=[];
    for(let i=0;i<=30;i++){
      const t=Math.PI-i*Math.PI/30,cs=Math.cos(t),sn=Math.sin(t);
      outer.push([outerX*cs,spring+outerY*sn]);inner.push([(outerX-thick)*cs,spring+(outerY-thick)*sn]);
    }
    solid(a,[...outer,...inner.reverse()],wall-.033,depth,material);
    for(const side of [-1,1])a.box(side*(outerX-thick*.5),-1.96,wall-.033+depth*.5,thick,3.00,depth,material);
  }
  const plaque:Point2[]=[[-.254,.202],[-.140,.300],[-.096,.430],[0,.485],[.096,.430],[.140,.300],[.254,.202],[.170,.102],[-.170,.102]];
  solid(a,plaque,-3.494,.053,dark);
  a.torus(0,.271,-3.423,.090,.014,bright);a.box(0,.271,-3.405,.056,.056,.017,nickel,0,0,.785);
  for(const x of [left,right]){
    a.box(x,-1.542,wall,.166,1.92,.105,timber);
    a.box(x,-1.494,wall+.061,.034,1.787,.032,gold);
    for(const y of [-2.536,-.550])a.box(x,y,wall+.015,.215,.097,.152,timber);
  }
}
function lamp(a:Builder,x:number){
  place(a,[x,-.30,-3.00],0,()=>{
    a.ball(0,-.30,-.404,.142,.202,.037,gold,11);
    a.ball(0,-.30,-.367,.094,.139,.024,dark,10);
    ribbon(a,[[0,-.322,-.366],[0,-.378,-.228],[0,-.366,-.127],[0,-.249,0],[0,-.161,0]],.025,bright,8);
    a.lathe(0,-.234,0,[[.043,0],[.059,.026],[.061,.060],[.119,.084],[.116,.113],[.072,.140]],gold,12);
    a.lathe(0,-.103,0,[[.052,0],[.102,.031],[.133,.109],[.138,.164],[.093,.243],[.071,.262]],porcelain,12);
    a.torus(0,.162,0,.072,.010,gold,Math.PI/2);
  });
}
function pendant(a:Builder){
  const x=.26,z=.38;
  a.lathe(x,3.38,z,[[.058,0],[.064,.076],[.141,.12],[.172,.151],[.173,.181]],gold,14);
  a.rod([x,3.392,z],[x,2.931,z],.018,iron,.018,8);
  a.lathe(x,2.859,z,[[.109,0],[.111,.029],[.080,.055],[.061,.086]],gold,14);
  a.lathe(x,2.495,z,[[.037,0],[.075,.008],[.190,.062],[.242,.153],[.243,.221],[.198,.281],[.117,.347],[.090,.365]],porcelain,16);
  a.lathe(x,2.475,z,[[.019,0],[.075,.013],[.079,.035],[.047,.057]],gold,12);
  a.torus(x,2.651,z,.244,.012,bright,Math.PI/2);
}
function bench(a:Builder){
  for(const x of [-.672,.672])for(const z of [-.276,.276]){
    a.lathe(x,.016,z,[[.087,0],[.088,.034],[.066,.092],[.053,.147],[.068,.359],[.079,.408],[.078,.722],[.094,.754],[.098,.942]],timber,9);
    a.cyl(x,.054,z,.090,.090,.034,gold,9);
  }
  for(const z of [-.271,.271])a.box(0,.358,z,1.386,.094,.086,timber);
  for(const x of [-.672,.672])a.box(x,.392,0,.091,.101,.599,timber);
  a.box(0,.859,0,1.552,.303,.676,dark);
  a.box(0,1.032,0,1.731,.104,.846,timber);
  a.box(0,1.086,0,1.748,.025,.857,'oak');
  for(const x of [-.376,.376]){
    a.box(x,.858,.346,.714,.227,.045,timber);
    a.box(x,.859,.371,.599,.153,.025,timber);
    a.cyl(x,.852,.395,.035,.038,.037,gold,10,Math.PI/2);
    a.rod([x-.077,.838,.416],[x+.077,.838,.416],.019,bright,.019,8);
  }
}
function flyPress(a:Builder){
  a.box(0,.035,0,.668,.067,.428,iron);
  solid(a,[[-.232,.056],[-.204,.478],[-.103,.665],[.086,.708],[.222,.607],[.189,.524],[.057,.575],[-.043,.541],[-.094,.424],[-.106,.057]],-.088,.173,iron);
  a.box(.062,.110,0,.273,.065,.205,gold);
  a.rod([.114,.257,0],[.114,.712,0],.034,nickel,.034,10);
  a.box(.114,.226,0,.148,.091,.152,iron);
  a.lathe(.114,.633,0,[[.053,0],[.076,.026],[.074,.053],[.049,.075]],gold,12);
  a.torus(.114,.746,0,.208,.023,iron,Math.PI/2);
  for(let i=0;i<3;i++){
    const t=i*tau/3+.23;
    a.rod([.114,.746,0],[.114+Math.cos(t)*.207,.746,Math.sin(t)*.207],.016,gold,.020,7);
  }
  a.ball(.277,.802,.120,.037,.060,.037,dark,9);
}
function cartouche(a:Builder,x:number,y:number,z:number,size:number,form:number){
  const contour:Point2[]=[];
  for(let k=0;k<40;k++){
    const angle=k*tau/40,flower=1+.13*Math.cos((4+form*2)*angle)+.044*Math.cos(2*angle);
    contour.push([x+Math.cos(angle)*size*.76*flower,y+Math.sin(angle)*size*(1.13+.07*form)*flower]);
  }
  const hole=circle(x,y,size*.30,12);
  solid(a,contour,z,.038,form===1?nickel:gold,[hole]);
  for(const side of [-1,1]){
    a.box(x,y+side*size*.71,z+.044,size*.128,size*.128,.016,bright,0,0,Math.PI/4);
  }
}
function displayStand(a:Builder){
  a.box(0,.101,-.039,1.472,.108,.581,dark);
  a.box(0,.661,-.073,1.371,1.023,.467,timber);
  a.box(0,1.206,-.056,1.50,.088,.568,dark);
  a.box(0,1.260,-.058,1.445,.031,.537,gold);
  for(const x of [-.347,.347]){
    a.box(x,.668,.166,.602,.773,.028,dark);
    a.box(x,.668,.187,.541,.714,.020,timber);
    a.ball(x+(x<0?.188:-.188),.833,.224,.033,.033,.022,gold,8);
  }
  const z=-.244;
  a.box(0,1.984,z,1.339,1.475,.077,timber);
  a.box(0,1.987,z+.048,1.231,1.358,.035,gold);
  a.box(0,1.983,z+.069,1.174,1.319,.025,cloth);
  for(const x of [-.638,.638])a.box(x,2.003,z+.059,.082,1.47,.086,dark);
  for(const y of [1.334,2.651])a.box(0,y,z+.059,1.389,.074,.102,dark);
  for(const [x,y,size,f] of [[-.282,2.315,.203,0],[.285,2.296,.207,1],[0,1.729,.245,2]] as const){
    cartouche(a,x,y,z+.100,size,f);
  }
  a.box(0,2.726,z+.021,1.461,.089,.171,timber);
}
function counter(a:Builder){
  for(const x of [-.727,.727])for(const z of [-.261,.261]){
    a.lathe(x,.015,z,[[.086,0],[.099,.041],[.083,.098],[.060,.136],[.056,.526],[.080,.569],[.088,.710]],timber,9);
    a.cyl(x,.048,z,.095,.095,.034,gold,10);
  }
  a.box(0,.725,0,1.615,.252,.667,timber);
  a.box(0,.876,0,1.716,.075,.758,dark);
  a.box(0,.927,0,1.666,.034,.719,gold);
  a.box(0,.953,0,1.641,.031,.699,cloth);
  for(let i=0;i<3;i++){
    const x=(i-1)*.44;
    a.cyl(x,.999,0,.142,.159,.044,timber,12);
    a.rod([x,.998,0],[x,1.171,-.010],.021,gold,.021,8);
    cartouche(a,x,1.281,-.025,.136,i);
  }
  a.box(0,.694,.344,1.40,.125,.024,dark);a.box(0,.694,.360,1.342,.069,.012,timber);
}
export function buildLocksmith(a:Builder){
  archedMoulding(a);
  for(const x of [-2.36,2.35])lamp(a,x);
  pendant(a);
  place(a,[-2.451,floor,-2.977],.115,()=>{
    bench(a);
    place(a,[-.123,1.100,-.047],-.18,()=>flyPress(a));
    for(const [x,z,angle] of [[.533,.127,.16],[.536,-.005,-.28]]){
      place(a,[x,1.113,z],angle,()=>{
        a.rod([-.100,0,0],[.151,0,0],.015,nickel,.020,6);
        a.rod([-.147,0,0],[-.079,0,0],.033,timber,.030,8);
      });
    }
  });
  place(a,[2.376,floor,-3.042],-.133,()=>displayStand(a));
  place(a,[2.586,floor,2.515],-Math.PI*.80,()=>counter(a));
  a.mesh(new a.T.PlaneGeometry(2.06,2.74),'rug',.042,floor+.012,-.479,-Math.PI/2);
}
