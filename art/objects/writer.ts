import * as T from 'three';
import type {Craft,HouseObject,XYZ} from '../../src/objects/types';
import {random} from '../../src/materials';

type Brush=CanvasRenderingContext2D;
const half=.334,plateDepth=.464,wingGap=.317,bedZ=.085;
const hinge:XYZ=[0,.198,-.223];
const raised=-1.80,pi=Math.PI;

function wing(c:Brush){
  c.beginPath();c.moveTo(6,-17);
  c.bezierCurveTo(24,-42,64,-65,110,-66);
  c.bezierCurveTo(116,-64,100,-34,92,-26);
  c.bezierCurveTo(100,-25,65,7,53,10);
  c.bezierCurveTo(81,16,80,36,66,51);
  c.quadraticCurveTo(62,45,56,51);c.quadraticCurveTo(48,44,43,49);
  c.bezierCurveTo(21,44,14,30,5,15);c.lineTo(3,0);c.closePath();
}

function inkDrawing(c:Brush,plate:boolean){
  const outline=plate?'#25202b':'#412b39',light=plate?'#c18b59':'#ecdabb';
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);wing(c);c.fillStyle=outline;c.fill();c.save();c.clip();
    c.strokeStyle=light;c.fillStyle=light;c.lineWidth=2.5;
    for(const [x,y] of [[109,-65],[94,-46],[87,-30],[70,-16],[56,0],[72,31],[60,47],[43,45],[28,39]]){
      c.beginPath();c.moveTo(6,-7);c.quadraticCurveTo(x*.52,y*.19,x,y);c.stroke();
    }
    c.lineWidth=.8;
    for(let j=0;j<28;j++){
      const y=-65+4.5*j;
      c.beginPath();c.moveTo(29,y+23);c.bezierCurveTo(44,y+10,79,y-5,115,y-7);c.stroke();
    }
    c.lineWidth=5;c.strokeStyle=outline;
    c.beginPath();c.moveTo(38,-50);c.quadraticCurveTo(72,-27,116,-54);c.stroke();
    c.fillStyle=outline;
    for(const [x,y,s] of [[68,-34,13],[39,21,8.5]]){
      c.beginPath();c.ellipse(x,y,s,s*.85,-.35,0,2*pi);c.fill();
      c.fillStyle=light;c.beginPath();c.ellipse(x,y,s*.65,s*.54,-.35,0,2*pi);c.fill();
      c.fillStyle=outline;c.beginPath();c.ellipse(x+1,y,s*.36,s*.32,-.35,0,2*pi);c.fill();
    }
    for(let j=0;j<7;j++){
      const x=55+j*7.3,y=-1-j*7.15;
      c.fillStyle=light;c.beginPath();c.ellipse(x,y,2.4,3.3,.75,0,2*pi);c.fill();
    }
    c.restore();wing(c);c.strokeStyle=outline;c.lineWidth=2.5;c.stroke();c.restore();
  }
  c.fillStyle=outline;
  c.beginPath();c.ellipse(0,0,5.3,29,.01,0,2*pi);c.fill();
  c.beginPath();c.ellipse(0,-23,5.8,6.4,.01,0,2*pi);c.fill();
  for(const s of [-1,1]){
    c.strokeStyle=outline;c.lineWidth=1.7;c.beginPath();c.moveTo(s*2,-25);
    c.bezierCurveTo(s*7,-39,s*21,-42,s*24,-47);c.stroke();
    c.fillStyle=outline;c.beginPath();c.ellipse(s*23,-47,4.3,1.6,-s*.59,0,pi*2);c.fill();
  }
}

function illustration(c:Brush,w:number,h:number,variant:'clean'|'print'|'left'|'right'){
  const plate=variant==='left'||variant==='right',fullWidth=plate?2*w:w;
  c.save();if(variant==='right')c.translate(-w,0);
  const grain=random(plate?381:279);
  const g=c.createLinearGradient(0,0,fullWidth,h);
  if(plate){g.addColorStop(0,'#d7a16b');g.addColorStop(.54,'#ad7858');g.addColorStop(1,'#bf8a67');}
  else {g.addColorStop(0,'#e7d7b7');g.addColorStop(.48,'#f0dfbf');g.addColorStop(1,'#d5be96');}
  c.fillStyle=g;c.fillRect(0,0,fullWidth,h);
  for(let i=0;i<2200;i++){
    const x=grain()*fullWidth,y=grain()*h;
    c.fillStyle=grain()<.5?'rgba(63,43,38,.11)':'rgba(255,242,206,.21)';
    c.fillRect(x,y,.4+grain()*(plate?5:2),.45+grain());
  }
  if(variant!=='clean'){
    c.save();c.translate(fullWidth/2,h*(plate?.52:.5-(bedZ-.077+.02*plateDepth)/.543));
    c.scale(fullWidth*.0042*(plate?1:2*half/.74),h*.00748*(plate?-1:plateDepth/.543));inkDrawing(c,plate);c.restore();
  }
  c.restore();
}

const openMatrix=new T.Matrix4().makeTranslation(...hinge)
  .multiply(new T.Matrix4().makeRotationX(raised))
  .multiply(new T.Matrix4().makeTranslation(-hinge[0],-hinge[1],-hinge[2]));

function opened(k:Craft,name:string,assemble:()=>void){
  k.part(name,()=>{
    const start=k.a.parts.length;assemble();
    for(let j=start;j<k.a.parts.length;j++)k.a.parts[j].m.premultiply(openMatrix);
  });
}

function castBase(k:Craft){
  const a=k.a,oak='printBenchWood',iron='printBlack',edge='printIronEdge',steel='printSteel',brass='printBrass';
  k.part('support',()=>{
    for(const x of [-.57,.54]){
      a.box(x,-.164,.002,.091,.164,.84,'printWalnut');
      a.rod([x,-.595,-.44],[x,-.161,.326],.038,iron,.032,7);
      a.box(x,-.285,-.46,.155,.58,.07,'printIron');
      for(const y of [-.525,-.164])a.cyl(x,y,-.417,.028,.028,.018,brass,7,pi/2);
    }
    a.box(0,-.064,-.008,1.70,.110,.907,oak);
    a.box(0,-.013,-.003,1.702,.018,.912,'printBeech');
  });
  k.part('base',()=>{
    a.box(.059,.015,-.012,1.431,.035,.652,'printBlack');
    a.box(.059,.047,-.008,1.397,.035,.615,'printIron');
    for(const z of [-.174,.343]){
      a.box(.071,.068,z,1.326,.046,.049,edge);
      a.box(.069,.094,z,1.316,.010,.025,steel);
      for(const x of [-.586,.722])a.cyl(x,.094,z,.021,.022,.009,brass,8);
    }
    a.box(-half*.5,.105,bedZ,half+.014,.087,plateDepth+.017,'printWalnut');
    a.box(-half*.5,.154,bedZ,half,.017,plateDepth,'printLead');
    k.face([-half*.5,.1633,bedZ],half,plateDepth,'proof-left',[-pi/2,0,0]);
    for(const x of [-.526,.525]){
      a.box(x,.091,-.24,.094,.087,.127,iron);
      a.rod([x,.103,-.284],[x,.197,-.222],.043,'printIronEdge',.036);
      a.cyl(x,hinge[1],hinge[2],.046,.046,.097,'printIron',14,0,0,pi/2);
      a.cyl(x+Math.sign(x)*.053,hinge[1],hinge[2],.032,.034,.019,'printGold',12,0,0,pi/2);
    }
    a.cyl(0,hinge[1],hinge[2],.018,.018,1.154,steel,12,0,0,pi/2);
    for(let i=0;i<5;i++)a.torus(-.497+i*.018,hinge[1],hinge[2],.033,.0065,brass,0,pi/2);
    a.rod([-.497,.197,-.254],[-.51,.105,-.29],.007,brass,.007,6);
    a.box(-.366,.11,.346,.056,.079,.069,brass);
  });
}

function slidingDie(k:Craft){
  const a=k.a,x0=half*.5+wingGap;
  k.part('wing',()=>{
    a.box(x0,.102,bedZ,half+.014,.088,plateDepth+.019,'printWalnut');
    a.box(x0,.154,bedZ,half,.017,plateDepth,'printLead');
    k.face([x0,.1633,bedZ],half,plateDepth,'proof-right',[-pi/2,0,0]);
    for(const x of [x0-.118,x0+.118]){
      a.box(x,.094,.342,.049,.051,.077,'printBrass');
      a.rod([x,.10,.342],[x,.113,.408],.014,'printGold',.014,7);
    }
    a.rod([x0-.118,.113,.408],[x0+.118,.113,.408],.016,'printSteel',.016,9);
    a.rod([x0-.094,.113,.408],[x0+.094,.113,.408],.033,'printOxblood',.033,12);
    for(const x of [x0-.089,x0+.089])a.cyl(x,.113,.408,.034,.034,.013,'printBrass',10,0,0,pi/2);
  });
}

function platen(k:Craft){
  const a=k.a;
  opened(k,'platen',()=>{
    a.box(0,.229,.078,.868,.084,.665,'printBeech');
    a.box(0,.179,.078,.822,.013,.619,'printCalf');
    for(const x of [-.394,.394]){
      a.box(x,.232,-.040,.055,.093,.356,'printBlack');
      a.rod([x,.226,-.194],[x,.198,-.223],.027,'printSteel');
      a.cyl(x,.198,-.223,.032,.032,.082,'printBrass',12,0,0,pi/2);
      a.box(x,.174,.083,.021,.014,.585,'printBrass');
    }
    a.box(0,.174,-.207,.808,.015,.018,'printGold');
    for(const x of [-.331,.331])a.box(x,.171,-.174,.066,.012,.044,'printBlack');
    a.box(0,.168,.077,.74,.009,.543,'printPaper');
    k.face([0,.1628,.077],.74,.543,'proof-blank',[pi/2,0,0]);
    a.rod([.449,.224,-.187],[.473,.241,.320],.024,'printIronEdge',.022,9);
    a.rod([.473,.241,.318],[.484,.25,.466],.028,'printWalnut',.041,12);
    a.ball(.484,.25,.472,.042,.042,.042,'printOxblood',12);
  });
  opened(k,'impression',()=>k.face([0,.1625,.077],.74,.543,'proof-stamped',[pi/2,0,0]));
}

function ease(x:number){const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);}

export const writer:HouseObject={
  id:'writer',room:'printshop',
  name:['Печатная открытка','Butterfly Postcard'],
  goal:['Сдвиньте правое крыло к левому, чтобы напечатать бабочку.','Slide the right wing against the left to print the butterfly.'],
  success:['На открытке отпечаталась бабочка.','The butterfly is printed on the postcard.'],
  origin:[1.17,-3.442,-1.46],yaw:-Math.PI/2-.17,
  eye:[-.23,1.48,1.22],look:[.06,.34,.014],width:1.72,height:1.37,
  controls:[{id:'wing',label:['Правое крыло','Right wing'],point:[half*.5+wingGap,.14,.363],axis:[1,0,0],step:wingGap/2,min:0,max:2,start:2,goal:0,voice:'metal'}],
  voice:'paper',latches:true,
  build(k){
    for(const [suffix,variant] of [['left','left'],['right','right'],['blank','clean'],['stamped','print']] as const){
      const block=variant==='left'||variant==='right';
      k.a.canvasMat('proof-'+suffix,block?176:352,246,(c,w,h)=>illustration(c,w,h,variant),{roughness:block?.46:.92}).userData.spec=block?.34:.11;
    }
    castBase(k);slidingDie(k);platen(k);
  },
  pose(p){
    const travel=ease(p.done/.43)*(1-ease((p.done-.55)/.45));
    const angle=-raised*travel;
    p.turn('platen',hinge,[1,0,0],angle);p.turn('impression',hinge,[1,0,0],angle);
    p.visible('impression',p.done>.45);
  }
};
