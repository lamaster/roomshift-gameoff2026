import type {Builder} from '../src/geometry';
import {random} from '../src/materials';
import {glazing} from '../src/window-design';
import {ellipse,finish,patch,place,ribbon,roomPaint,solid,tau,type Brush,type Point2,type Point3} from './era-craft';

const floor=-3.595;
const wood='nursery-maple',cream='nursery-cream',blue='nursery-ink',wine='nursery-claret',gold='nursery-gilt';
const halfPi=Math.PI/2;

function swallow(c:Brush,x:number,y:number,span:number,direction:number){
  c.save();c.translate(x,y);c.scale(span*direction,span);
  c.beginPath();c.moveTo(-1,.10);c.quadraticCurveTo(-.73,-.05,-.51,-.08);
  c.quadraticCurveTo(-.28,-.48,-.03,-.63);c.quadraticCurveTo(-.08,-.25,.05,-.17);
  c.quadraticCurveTo(.46,-.43,.88,-.38);c.quadraticCurveTo(.48,-.12,.23,.04);
  c.quadraticCurveTo(.12,.20,-.38,.12);c.lineTo(-.78,.43);c.lineTo(-.67,.14);c.closePath();
  c.fillStyle='#b58c74';c.fill();c.strokeStyle='#c5a483';c.lineWidth=.028;c.stroke();c.restore();
}

function rug(c:Brush,w:number,h:number){
  const shade='#374664',wine='#783f4b',sand='#c5a57b',honey='#b38966',bluegrey='#758398';
  const noise=random(9067);
  c.fillStyle=wine;c.fillRect(0,0,w,h);
  for(const [pad,width,color] of [[4,7,shade],[10,3,sand],[16,6,honey],[26,14,shade],[34,3,sand],[41,4,honey]] as const){
    c.strokeStyle=color;c.lineWidth=width;c.strokeRect(pad,pad,w-pad*2,h-pad*2);
  }
  const diamond=(x:number,y:number,rx:number,ry:number,color:string)=>patch(c,[[x,y-ry],[x+rx,y],[x,y+ry],[x-rx,y]],color);
  for(let x=29;x<=w-22;x+=16)for(const y of [25,h-25])diamond(x,y,5,4,sand);
  for(let y=46;y<=h-33;y+=16)for(const x of [25,w-25])diamond(x,y,4,5,sand);
  for(let row=0;row<14;row++)for(let col=0;col<9;col++){
    const x=55+col*32+(row%2)*12,y=52+row*25;
    if(x<w-45&&y<h-44){diamond(x,y,4,6,honey);diamond(x,y,1.6,2.8,bluegrey);}
  }
  const x=w*.5,y=h*.5;
  ellipse(c,x,y,w*.318,h*.329,sand);ellipse(c,x,y,w*.307,h*.320,shade);
  ellipse(c,x,y,w*.285,h*.301,bluegrey);ellipse(c,x,y,w*.274,h*.292,shade);
  c.save();c.translate(x,y);
  for(let k=0;k<14;k++){
    const angle=k*tau/14,px=Math.sin(angle)*w*.25,py=Math.cos(angle)*h*.268;
    diamond(px,py,3.2,5.2,sand);
  }
  c.strokeStyle=honey;c.lineWidth=2.2;
  for(const n of [-1,1]){c.beginPath();c.moveTo(-55,n*39);c.bezierCurveTo(-28,n*45,32,n*35,57,n*42);c.stroke();}
  patch(c,[[-57,22],[46,20],[59,12],[45,30],[-41,33]],honey);
  patch(c,[[-40,16],[-5,-40],[-7,15]],sand);
  patch(c,[[1,-41],[34,13],[1,15]],'#cb9d81');
  c.strokeStyle=sand;c.lineWidth=2.8;c.beginPath();c.moveTo(-4,20);c.lineTo(-4,-57);c.stroke();
  patch(c,[[-3,-56],[19,-51],[-3,-47]],honey);c.restore();
  for(let i=0;i<7500;i++){c.fillStyle=i%3?'rgba(231,201,149,.11)':'rgba(20,23,39,.27)';c.fillRect(noise()*w,noise()*h,1.3,1);}
}

export function nurserySurfaces(a:Builder){
  for(const [key,color,metal] of [[wood,'#af7958',.15],[cream,'#d9bea0',.12],[blue,'#394c71',.27],[wine,'#883e4b',.18],
    [gold,'#bc9163',.56],['nursery-mane','#50384a',.18],['nursery-canvas','#d0ae91',.09]] as const)finish(a,key,color,metal,.62);
  a.canvasMat('nursery-paper',512,448,(c,w,h)=>{
    const r=random(807);c.fillStyle='#59617e';c.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=3){c.fillStyle=i%2?'rgba(207,172,151,.075)':'rgba(31,33,56,.15)';c.fillRect(i,0,1,h);}
    for(let row=0;row<12;row++)for(let column=-1;column<=8;column++){
      const x=column*64+(row%2)*32,y=row*40-15;
      c.strokeStyle='rgba(197,173,154,.31)';c.lineWidth=.9;c.beginPath();
      c.moveTo(x-14,y+8);c.bezierCurveTo(x-1,y+5,x+7,y-5,x+15,y-8);c.stroke();
      c.fillStyle='#8d8190';
      for(const [dx,dy] of [[-7,4],[-2,1],[3,-2],[8,-5]]){c.beginPath();c.ellipse(x+dx,y+dy-2,3,.9,-.8,0,tau);c.fill();}
      if((column+row)%3===0)swallow(c,x-.6,y-4.5,6.7,row%2?1:-1);
    }
    for(let i=0;i<4100;i++){c.fillStyle=i%2?'rgba(246,204,155,.08)':'rgba(24,22,45,.15)';c.fillRect(r()*w,r()*h,.8+r()*1.4,1);}
  },{roughness:.94});
  a.canvasMat('nursery-quilt',176,144,(c,w,h)=>{
    const r=random(321);const patches=['#814854','#c09a7f','#6e7891','#9d725e'];
    const size=22;
    for(let i=0;i<8;i++)for(let j=0;j<7;j++){
      const x=i*size,y=j*size;
      c.fillStyle=patches[(i+2*j)%4];c.fillRect(x,y,size,size);
      patch(c,[[x,y+size],[x+size,y],[x+size,y+size]],patches[(2*i+j+1)%4]);
      c.strokeStyle='#d3b697';c.lineWidth=.73;c.setLineDash([2.3,2.7]);c.strokeRect(x+1.8,y+1.8,size-3.6,size-3.6);
    }
    c.setLineDash([]);
    for(let i=0;i<1300;i++){c.fillStyle=i%2?'rgba(226,211,178,.12)':'rgba(62,33,45,.18)';c.fillRect(r()*w,r()*h,.9,1.1);}
  },{roughness:.97});
  a.canvasMat('nursery-dapple',192,144,(c,w,h)=>{
    const r=random(743);c.fillStyle='#c09980';c.fillRect(0,0,w,h);
    for(let k=0;k<470;k++){const px=r()*w,py=r()*h,rad=1+r()*4.6;
      const f=c.createRadialGradient(px,py,0,px,py,rad);
      f.addColorStop(0,k%3?'rgba(239,215,182,.70)':'rgba(106,74,70,.31)');f.addColorStop(1,'rgba(182,146,122,0)');
      c.fillStyle=f;c.fillRect(px-rad,py-rad,rad*2,rad*2);
    }
  },{roughness:.71});
  a.canvasMat('nursery-rug',336,432,rug,{roughness:1});
  roomPaint(a,'silk','nursery-paper');
}

function horseBarrel(a:Builder){
  const slices=[[-.59,.83,.035,.06],[-.49,.845,.173,.19],[-.32,.87,.227,.258],[-.05,.87,.232,.249],[.20,.898,.209,.214],[.36,.965,.15,.17],[.41,.99,.051,.069]];
  const rings=14,positions:number[]=[],uvs:number[]=[],indices:number[]=[];
  for(const [i,[x,y,depth,height]] of slices.entries()){
    for(let j=0;j<=rings;j++){
      const theta=j*tau/rings,point=positions.length/3;
      positions.push(x,y+height*Math.sin(theta),depth*Math.cos(theta));uvs.push(i/(slices.length-1),j/rings);
      if(i<slices.length-1&&j<rings)indices.push(point,point+rings+1,point+1,point+rings+1,point+rings+2,point+1);
    }
  }
  for(const [end,side] of [[0,-1],[slices.length-1,1]]){
    const base=positions.length/3;positions.push(slices[end][0],slices[end][1],0);uvs.push(end/(slices.length-1),.5);
    for(let j=0;j<rings;j++){const a0=end*(rings+1)+j;indices.push(base,side<0?a0:a0+1,side<0?a0+1:a0);}
  }
  const g=new a.T.BufferGeometry();
  g.setAttribute('position',new a.T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new a.T.Float32BufferAttribute(uvs,2));
  g.setIndex(indices);g.computeVertexNormals();a.add(g,'nursery-dapple',new a.T.Matrix4(),true);
}

function rockingHorse(a:Builder){
  const runner:Point2[]=[[-.95,.28],[-.76,.135],[-.44,.069],[-.12,.048],[.23,.053],[.57,.11],[.83,.219],[.94,.315],[.89,.334],[.76,.257],[.57,.20],[.33,.158],[-.08,.133],[-.43,.155],[-.71,.21],[-.90,.326],[-.965,.325]];
  for(const side of [-1,1]){
    const z=side*.239;
    solid(a,runner,z-.033,.066,'woodgrain');
    const splayedLegs=[
      [[-.31,.80],[-.20,.72],[-.31,.52],[-.44,.37],[-.54,.14],[-.65,.15],[-.56,.42],[-.43,.59]],
      [[.19,.85],[.33,.83],[.34,.61],[.42,.39],[.49,.20],[.60,.17],[.59,.28],[.51,.45],[.50,.65],[.41,.81],[.35,.89]]
    ];
    for(const leg of splayedLegs)solid(a,leg as Point2[],side*.142-.036,.072,wood);
    for(const x of [-.592,.547]){
      a.box(x,.174,z*.76,.178,.082,.30,'nursery-mane',0,0,x>0?.15:-.05);
      a.ball(x,.156,z+side*.03,.025,.024,.009,gold,7);
    }
  }
  for(const x of [-.56,.53])a.rod([x,.173,-.242],[x,.173,.242],.032,'walnut',.032,9);
  horseBarrel(a);
  const neck:Point2[]=[[.22,.80],[.34,.87],[.44,1.10],[.51,1.23],[.64,1.22],[.76,1.18],[.82,1.21],[.825,1.30],[.71,1.39],[.58,1.47],[.55,1.52],[.44,1.52],[.32,1.42],[.20,1.22],[.115,1.02]];
  solid(a,neck,-.079,.158,wood);
  solid(a,[[.12,1.026],[.174,1.24],[.248,1.36],[.317,1.468],[.414,1.548],[.513,1.56],[.549,1.504],[.456,1.489],[.409,1.432],[.351,1.421],[.328,1.344],[.279,1.332],[.25,1.236],[.203,1.231],[.198,1.118]],-.095,.19,'nursery-mane');
  const tail:Point2[]=[[-.46,.98],[-.59,1.015],[-.70,.963],[-.75,.84],[-.75,.67],[-.82,.49],[-.945,.39],[-.795,.415],[-.84,.35],[-.668,.426],[-.627,.578],[-.614,.784],[-.546,.87]];
  solid(a,tail,-.065,.13,'nursery-mane');
  for(const side of [-1,1]){
    const z=side*.085;
    solid(a,[[.427,1.496],[.425,1.631],[.475,1.601],[.513,1.50]],z-.022,.044,wood);
    a.ball(.558,1.409,z,.031,.029,.011,'ebony',9);a.ball(.566,1.416,z+side*.009,.009,.010,.006,cream,7);
    a.ball(.78,1.286,z+side*.004,.024,.015,.008,'nursery-mane',8);
    ribbon(a,[[.43,1.49,z*1.13],[.548,1.375,z*1.17],[.65,1.254,z*1.13],[.746,1.235,z]],.014,wine,6);
    ribbon(a,[[.644,1.264,z*1.28],[.495,1.18,side*.164],[.267,1.105,side*.22],[.123,1.085,side*.167]],.011,'walnut',6);
    a.torus(.647,1.264,z*1.25,.028,.007,gold);
    a.rod([-.13,1.035,side*.179],[-.12,.84,side*.228],.014,'walnut',.014,7);
    a.torus(-.117,.832,side*.228,.049,.009,gold);
  }
  a.rod([.413,1.235,-.23],[.413,1.235,.23],.022,'ebony',.022,8);
  a.ball(-.078,1.021,0,.266,.108,.234,wine,12);
  a.ball(-.115,1.091,0,.206,.087,.174,'walnut',12);
}

function windowSeat(a:Builder){
  const z=.26,x=3.06;
  for(const zz of [z-2.30,z-.77,z+.75,z+2.27])for(const xx of [x-.39,x+.30]){
    a.lathe(xx,floor+.01,zz,[[.082,0],[.089,.045],[.062,.089],[.045,.19],[.074,.348],[.072,.385]],'walnut',9);
  }
  a.box(x,floor+.426,z,.82,.118,4.78,'woodgrain');a.box(x-.409,floor+.421,z,.034,.044,4.76,gold);
  for(const [zz,cover] of [[z-1.60,blue],[z,wine],[z+1.60,blue]] as const){
    a.box(x,floor+.57,zz,.78,.18,1.554,cover);
    a.box(x-.385,floor+.573,zz,.024,.023,1.54,cream);
    a.box(x-.062,floor+.653,zz,.625,.028,1.495,cover);
  }
  for(const end of [-1,1]){
    const zs=z+end*2.389;
    for(const xx of [x-.379,x+.30]){
      a.lathe(xx,floor+.473,zs,[[.065,0],[.055,.056],[.033,.111],[.039,.292],[.057,.318],[.039,.362]],wood,11);
      a.ball(xx,floor+.872,zs,.062,.066,.062,gold,10);
    }
    a.rod([x-.377,floor+.811,zs],[x+.30,floor+.811,zs],.044,'woodgrain',.044,9);
  }
}

function modelBoat(a:Builder){
  const outline:Point2[]=[[-.50,.135],[-.37,.095],[-.24,.036],[.29,.040],[.416,.13],[.53,.242],[.22,.198],[-.32,.208],[-.54,.236]];
  solid(a,outline,-.078,.156,blue);
  solid(a,[[-.50,.207],[-.19,.177],[.19,.176],[.498,.217],[.53,.24],[.18,.197],[-.32,.209],[-.54,.237]],-.085,.17,cream);
  a.box(0,.042,0,.56,.058,.274,'walnut');a.box(0,.073,0,.26,.03,.122,wood);
  a.rod([-.035,.169,0],[-.065,1.012,0],.016,wood,.01,8);
  a.rod([-.40,.29,0],[.396,.264,0],.013,wood,.012,8);
  solid(a,[[-.079,.333],[-.085,.902],[-.359,.31]],-.008,.016,'nursery-canvas');
  solid(a,[[-.026,.37],[-.047,.875],[.371,.291]],-.008,.016,cream);
  solid(a,[[-.063,.99],[.12,.94],[-.064,.915]],-.008,.016,wine);
  a.rod([-.478,.219,0],[-.063,.987,0],.006,'walnut',.006,5);
  a.rod([.489,.221,0],[-.063,.987,0],.006,'walnut',.006,5);
}

function crib(a:Builder){
  const hx=.43,hz=.79;
  for(const x of [-hx,hx])for(const z of [-hz,hz]){
    a.lathe(x,0,z,[[.058,0],[.082,.043],[.054,.124],[.046,.19],[.063,.38],[.062,.451],[.048,.51],[.05,.91],[.069,.956],[.055,1.0]],wood,10);
    a.ball(x,1.051,z,.075,.074,.075,cream,9);
  }
  for(const x of [-hx,hx]){
    a.box(x,.936,0,.067,.080,1.59,wood);a.box(x,.469,0,.061,.107,1.59,'woodgrain');
    for(const z of [-.605,-.445,-.284,-.115,.053,.224,.389,.55,.692])
      a.lathe(x,.515,z,[[.019,0],[.018,.067],[.031,.111],[.020,.17],[.026,.241],[.016,.302],[.019,.399]],cream,7);
  }
  for(const z of [-hz,hz]){
    const shoulder:Point2[]=[[-.421,.458],[.421,.458],[.421,.923],[.342,.948],[.287,.99],[.139,1.011],[0,1.111],[-.139,1.011],[-.287,.99],[-.342,.95],[-.421,.923]];
    solid(a,shoulder,z-.029,.058,wood);
    a.box(0,.697,z+Math.sign(z)*.032,.636,.28,.017,blue);
    a.torus(0,.70,z+Math.sign(z)*.047,.092,.014,gold);
  }
  a.box(0,.464,0,.825,.09,1.531,'walnut');a.box(0,.555,0,.801,.128,1.513,cream);
  a.box(.012,.638,.142,.8,.045,1.074,'nursery-quilt');
  a.ball(0,.656,-.525,.31,.101,.196,'nursery-canvas',12);
}

function lanternFixtures(a:Builder){
  for(const {x,y,z} of a.lights.slice(0,2)){
    a.ball(x,y-.300,z-.308,.128,.190,.062,gold,10);
    ribbon(a,[[x,y-.300,z-.295],[x,y-.354,z-.175],[x,y-.327,z-.039],[x,y-.196,z]],.027,'brass',8);
    a.lathe(x,y-.208,z,[[.044,0],[.092,.018],[.107,.043],[.081,.077],[.061,.104]],gold,12);
    a.lathe(x,y-.107,z,[[.05,0],[.106,.021],[.147,.099],[.133,.173],[.088,.218],[.043,.230]],'lampglass',14);
  }
  const x=.49,y=1.94,z=.51;
  a.lathe(x,3.474,z,[[.062,0],[.078,.036],[.156,.073],[.189,.089]],gold,16);
  a.rod([x,3.5,z],[x,2.38,z],.014,'brass',.017,8);
  a.lathe(x,y-.27,z,[[.059,0],[.09,.033],[.196,.113],[.3,.241],[.331,.379],[.292,.50],[.208,.592],[.068,.638],[.018,.640]],'lampglass',18);
  for(let j=0;j<8;j++){
    const co=Math.cos(j*tau/8),si=Math.sin(j*tau/8);
    const balloon:Point3[]=[[.060,-.269],[.202,-.155],[.304,-.024],[.334,.108],[.296,.229],[.211,.323],[.068,.37]].map(([r,dy])=>[x+r*co,y+dy,z+r*si]);
    ribbon(a,balloon,.009,gold,5);
    a.rod([x+.067*co,y-.263,z+.067*si],[x+.066*co,y-.393,z+.066*si],.006,'brass',.006,5);
  }
  a.lathe(x,y-.485,z,[[.059,0],[.068,.016],[.078,.084],[.083,.093]],wood,8);
}

function lightsInTransom(a:Builder){
  const {center,halfW,halfH,columns}=glazing('nursery')[0].opening;
  const bay=halfW*2/columns,face=center.x-.10,top=center.y+halfH-.08;
  for(let j=0;j<columns;j++){
    const z=center.z-halfW+(j+.5)*bay;
    const left=z-bay*.45,right=z+bay*.45;
    const rise=.29;
    const arch:Point3[]=Array.from({length:13},(_,i)=>{
      const angle=Math.PI*(1-i/12);
      return [face,top-.365+Math.sin(angle)*rise,z+Math.cos(angle)*(right-left)*.5];
    });
    ribbon(a,arch,.014,gold,7);
    for(const s of [-1,1])a.rod([face,top-.365,z],[face,top-.365+rise*.79,z+s*bay*.24],.008,gold,.008,5);
  }
}

export function buildNursery(a:Builder){
  place(a,[-2.17,floor,-2.10],-.18,()=>rockingHorse(a));
  place(a,[-2.55,floor,2.63],-.12,()=>crib(a));
  windowSeat(a);lightsInTransom(a);lanternFixtures(a);
  place(a,[3.04,floor+.654,-1.46],-.98,()=>modelBoat(a));
  a.mesh(new a.T.PlaneGeometry(2.64,3.64),'nursery-rug',-.14,floor+.014,-.03,-halfPi);
}
