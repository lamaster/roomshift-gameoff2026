import type {Builder} from '../../src/geometry';
import type {Craft,HouseObject,XYZ} from '../../src/objects/types';
import {random} from '../../src/materials';
import {barrel,panelShape,pin} from './optician';

const origin:XYZ=[2.37,-2.52,2.36];
const screen={x:.055,y:.672,z:-.525,w:1.32,h:.755};
const paperW=720,paperH=412;
const sx=(u:number)=>screen.x+(u/paperW-.5)*screen.w;
const sy=(v:number)=>screen.y+(.5-v/paperH)*screen.h;
const pictureStart=.306;
type P=[number,number];

function seascape(c:CanvasRenderingContext2D,w:number,h:number) {
  c.save();c.scale(w/paperW,h/paperH);const rng=random(76823);
  const horizon=239;
  const sky=c.createLinearGradient(0,0,0,300);
  sky.addColorStop(0,'#9695a5');sky.addColorStop(.47,'#e8b397');sky.addColorStop(.78,'#edcda3');sky.addColorStop(1,'#c8b69d');
  c.fillStyle=sky;c.fillRect(0,0,paperW,paperH);
  function polygon(points:P[],color:string) {c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
  function line(points:P[],color:string,width=1) {c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
  for(let i=0;i<31;i++){
    const x=rng()*760-30,y=17+rng()*146,width=34+rng()*111;
    c.save();c.translate(x,y);c.scale(1,.21);c.fillStyle=i%2?'rgba(242,215,178,.26)':'rgba(107,101,125,.13)';
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(width*.17,-15,width*.31,-20,width*.47,-14);c.bezierCurveTo(width*.66,-48,width*.76,-20,width,0);c.bezierCurveTo(width*.71,7,width*.29,4,0,0);c.fill();c.restore();
  }
  c.fillStyle='#f5dbac';c.beginPath();c.arc(566,155,26,0,Math.PI*2);c.fill();
  polygon([[0,215],[41,210],[68,211],[97,207],[128,200],[146,201],[171,196],[198,201],[219,193],[249,197],[288,213],[327,219],[354,220],[383,235],[0,246]],'#96909a');
  polygon([[495,236],[521,226],[555,223],[572,211],[588,208],[611,199],[635,185],[668,183],[690,177],[720,180],[720,251]],'#8f8090');
  polygon([[0,234],[25,225],[57,224],[84,218],[98,222],[117,219],[134,224],[172,222],[214,235],[275,242],[0,248]],'#796b74');
  c.fillStyle='#7a6060';c.fillRect(644,162,5,34);polygon([[638,166],[646,157],[653,166]],'#76616c');
  const sea=c.createLinearGradient(0,horizon,0,paperH);sea.addColorStop(0,'#95949d');sea.addColorStop(.24,'#8c8691');sea.addColorStop(1,'#554f64');
  c.fillStyle=sea;c.fillRect(0,horizon,paperW,paperH-horizon);
  for(let i=0;i<650;i++) {
    const x=rng()*paperW,y=horizon+Math.pow(rng(),1.1)*180,length=4+rng()*26*(.28+(y-horizon)/150);
    line([[x,y],[x+length*.48,y-.45-rng()],[x+length,y-.2]],i%3?'rgba(233,200,165,.40)':'rgba(76,63,89,.40)',.5+(y-horizon)*.006);
  }
  for(let i=0;i<45;i++){const x=551+(rng()-.5)*93,y=241+rng()*119;line([[x,y],[x+7+rng()*21,y]],'rgba(246,201,144,.33)',1.8);}
  line([[239,269],[252,248],[268,248],[285,238],[300,239],[315,249],[410,257],[442,249],[456,248],[459,260]],'#332d3a',5.4);
  polygon([[226,263],[249,266],[284,278],[400,278],[454,255],[519,232],[507,249],[479,273],[429,294],[385,304],[291,304],[240,287]],'#51414b');
  polygon([[238,273],[293,289],[382,292],[442,281],[483,261],[465,279],[424,297],[381,309],[292,305],[250,292]],'#333543');
  polygon([[229,267],[278,279],[382,284],[434,275],[488,253],[479,261],[435,282],[385,290],[281,286],[236,274]],'#c69b67');
  for(let i=0;i<11;i++){const x=278+14*i,y=286+(i<6?i*.4:(12-i)*.13);c.fillStyle='#332f39';c.fillRect(x,y,6,3);}
  line([[465,260],[518,228],[551,214]],'#514344',2.7);
  for(const [mx,top,deck,reach] of [[330,77,274,58],[416,114,273,48]]) {
    line([[mx,deck],[mx-4,top]],'#473b42',4.4);
    line([[mx-6,top+1],[mx-1,deck]],'#bc976d',1.25);
    line([[mx-4,top+7],[mx-reach-11,269]],'#705c60',1.4);
    line([[mx-3,top+8],[mx+reach+9,274]],'#7b6867',1.25);
  }
  line([[235,270],[325,86],[415,125],[514,231]],'#6f5b5f',1.35);
  line([[413,124],[546,217]],'#7f6968',1.3);
  for(const [x,y,x2,y2] of [[284,136,367,132],[272,183,382,177],[274,236,390,229],[381,169,442,164],[373,213,459,207],[385,247,461,240]])line([[x,y],[x2,y2]],'#705549',2.8);
  for(let i=0;i<20;i++){const x=257+rng()*172,y=305+rng()*13;line([[x,y],[x+6+rng()*19,y-1]],'#dbc6a4',1.2);}
  for(let i=0;i<2600;i++){const x=rng()*paperW,y=rng()*paperH;c.fillStyle=i%2?'rgba(255,229,183,.13)':'rgba(78,59,67,.08)';c.fillRect(x,y,.75,1.1);}
  const shade=c.createRadialGradient(360,196,90,360,196,403);shade.addColorStop(0,'rgba(129,96,75,0)');shade.addColorStop(.84,'rgba(93,66,65,.08)');shade.addColorStop(1,'rgba(50,40,48,.34)');c.fillStyle=shade;c.fillRect(0,0,paperW,paperH);c.restore();
}

function supports(a:Builder) {
  const floor=-1.075;
  a.box(0,-.055,.01,1.67,.098,1.24,'woodgrain');a.box(0,-.110,.01,1.64,.026,1.204,'atelier-trim');
  a.box(0,-.177,.43,1.44,.147,.091,'atelier-camera');
  for(const x of [-.72,.72]){
    a.box(x,-.176,.006,.09,.154,1.04,'atelier-camera');
    for(const z of [-.47,.47]){
      a.lathe(x,floor,z,[[.035,0],[.053,.019],[.046,.061],[.030,.108],[.037,.182],[.032,.254],[.047,.405],[.053,.592],[.07,.64],[.052,.69],[.076,.73],[.065,.81],[.058,.832],[.071,.87],[.074,.934]],'woodgrain',10);
      a.cyl(x,-.334,z,.071,.062,.037,'atelier-trim',10);
    }
    a.rod([x,-.785,-.46],[x,-.785,.47],.025,'atelier-camera');
  }
  a.box(0,-.802,0,1.46,.047,.75,'walnut');
  for(let i=0;i<3;i++){
    const x=-.36+i*.32;a.box(x,-.744,-.11,.274,.055,.486,i===1?'atelier-wine':'woodgrain',0,(i-1)*.045);
    a.box(x,-.71,-.103,.204,.010,.411,'atelier-paper',0,(i-1)*.045);
  }
}

function projectionScreen(k:Craft) {
  const a=k.a,z=screen.z;
  a.canvasMat('glass-seascape',512,293,seascape).userData.glow=.58;
  k.face([screen.x,screen.y,z],screen.w,screen.h,'glass-seascape');
  const outerW=screen.w+.075,outerH=screen.h+.078;
  for(const sign of [-1,1]){
    const x=screen.x+sign*outerW*.5;
    a.box(x,screen.y,z-.019,.042,outerH,.058,'atelier-camera');
    a.rod([x,.025,z-.01],[x,screen.y+outerH*.5+.006,z-.01],.0255,'atelier-camera',.027,10);
    a.box(screen.x,screen.y+sign*outerH*.5,z-.015,outerW+.048,.048,.060,'woodgrain');
    a.box(screen.x,screen.y+sign*(screen.h*.5+.008),z+.010,screen.w+.025,.011,.014,'atelier-trim');
    a.box(x,.020,z+.030,.125,.040,.186,'brass');
    a.rod([x,.03,z+.095],[x,screen.y-.20,z-.025],.012,'brass',.011,8);
    pin(a,x,screen.y+outerH*.5,z+.024,.013,'atelier-nickel');
  }
  a.box(screen.x,screen.y,z-.036,screen.w+.019,screen.h+.025,.031,'parchment');
}

function lanternBody(a:Builder) {
  const x=-.285,z=.334,cy=.307;
  const corners=[[-.169,-.134],[-.12,-.185],[.12,-.185],[.17,-.135],[.17,.132],[.117,.185],[-.117,.185],[-.169,.133]];
  const shape=new a.T.Shape(corners.map(([xx,zz])=>new a.T.Vector2(xx,zz)));
  const geometry=new a.T.ExtrudeGeometry(shape,{depth:.275,bevelEnabled:true,bevelSize:.013,bevelThickness:.014,bevelSegments:1});
  const frame=new a.T.Matrix4().makeRotationX(-Math.PI/2);frame.setPosition(x,.066,z);a.add(geometry,'atelier-pleat',frame,true);
  for(const px of [-.137,.137])for(const pz of [-.142,.142]) {
    a.lathe(x+px,0,z+pz,[[.022,0],[.025,.011],[.017,.050],[.032,.064]],'atelier-trim',9);
    a.rod([x+px,.077,z+pz],[x+px,.343,z+pz],.007,'atelier-copper',.007,7);
  }
  a.box(x,.076,z,.363,.027,.405,'atelier-camera');
  a.box(x,.35,z,.358,.035,.405,'atelier-copper');
  a.box(x,.372,z,.313,.020,.368,'atelier-pleat');
  a.lathe(x,.379,z+.044,[[.130,0],[.127,.015],[.083,.056],[.071,.061],[.064,.072],[.063,.126],[.083,.138],[.080,.15],[.05,.159],[.026,.170],[.008,.172]],'atelier-camera',20);
  for(let i=0;i<10;i++){const ang=i*Math.PI/5;a.rod([x+.070*Math.cos(ang),.447,z+.044+.070*Math.sin(ang)],[x+.066*Math.cos(ang),.500,z+.044+.066*Math.sin(ang)],.006,'brass',.007,7);}
  a.box(x,.205,z+.199,.256,.212,.023,'atelier-copper');
  a.box(x,.205,z+.213,.220,.176,.012,'ebony');
  a.cyl(x,.206,z+.224,.066,.076,.018,'brass',20,Math.PI/2);
  a.cyl(x,.206,z+.238,.056,.058,.012,'lampglass',18,Math.PI/2);
  for(const s of [-1,1])a.rod([x+s*.029,.162,z+.248],[x+s*.029,.249,z+.248],.004,'atelier-copper',.004,6);
  for(let i=0;i<4;i++)a.box(x+.178,.137+i*.041,z,.012,.013,.138,'brass');
  const axis:XYZ=[.283,.33,-.9],p:XYZ=[x+.008,cy,z-.176];
  barrel(a,p,axis,[[0,.119],[.031,.127],[.046,.128],[.055,.095],[.179,.086],[.185,.097],[.206,.097]],'atelier-trim',26);
  barrel(a,p,axis,[[.211,.087],[.242,.091],[.278,.089],[.292,.116],[.327,.123],[.340,.107],[.343,.083]],'brass',26);
  a.rod([p[0]+.061,p[1]+.114,p[2]-.175],[p[0]+.10,p[1]+.114,p[2]-.175],.015,'atelier-camera',.017,9);
  a.rod([p[0]+.100,p[1]+.114,p[2]-.175],[p[0]+.108,p[1]+.114,p[2]-.175],.031,'atelier-copper',.029,12);
  for(const side of [-1,1]) {
    a.box(-.147,.334+side*.084,.065,.551,.021,.043,'atelier-copper');
    a.box(.137,.333+side*.083,.065,.022,.024,.043,'atelier-camera');
  }
  a.rod([.119,.247,.070],[.119,.091,.076],.021,'atelier-camera');
  a.box(.119,.075,.072,.11,.138,.106,'woodgrain');
  a.box(.318,.231,.059,.644,.026,.054,'atelier-trim');
  a.rod([.026,.242,.084],[.627,.242,.084],.009,'brass',.009,8);
  for(let i=0;i<4;i++)a.box(.322+i*.101,.241,.092,.012,.017,.005,'atelier-nickel');
  a.rod([.581,.209,.065],[.581,.043,.079],.017,'atelier-copper',.023,10);
  a.box(.581,.022,.080,.080,.036,.090,'woodgrain');
}

function sailShapes(a:Builder) {
  for(const [name,color,glow] of [['sail-silk','#f6d298',.56],['sail-shade','#d99c72',.44],['sail-seam','#b07a62',.37],['sail-pennant','#963f48',.44]] as const){
    a.material(name,{color,roughness:.95}).userData.glow=glow;
  }
  const patch=(coords:P[],material:string,depth=0)=>panelShape(a,coords.map(([x,y])=>[sx(x)+pictureStart,sy(y)]),screen.z+.002+depth,material);
  const patchSail=(x:number,y:number,w:number,h:number)=>{
    patch([[x,y],[x+w,y-3],[x+w+1,y+3],[x+w+3,y+h*.44],[x+w+11,y+h*.79],[x+w*.67,y+h*.75],[x+w*.38,y+h*.82],[x-5,y+h]],'sail-seam');
    patch([[x+2,y+2],[x+w-2,y-1],[x+w-1,y+h*.32],[x+w+6,y+h*.73],[x+w*.62,y+h*.68],[x+w*.37,y+h*.76],[x-1,y+h*.91]],'sail-silk',.0007);
    patch([[x+2,y+2],[x+9,y+5],[x+8,y+h*.30],[x+2,y+h*.67],[x+w*.36,y+h*.59],[x+w*.65,y+h*.57],[x+w+5,y+h*.69],[x+w*.64,y+h*.69],[x+w*.36,y+h*.78],[x-1,y+h*.90]],'sail-shade',.0014);
    for(let i=1;i<=3;i++){
      const xx=x+w*i/4;patch([[xx,y+2],[xx+1.4,y+1],[xx+3,y+h*.31],[xx+1.1,y+h*.61],[xx+.3,y+h*.63],[xx+1.5,y+h*.31]],'sail-shade',.0021);
    }
  };
  patchSail(294,93,57,38);patchSail(285,136,76,43);patchSail(275,183,98,48);
  patchSail(390,133,43,30);patchSail(379,168,63,40);patchSail(374,213,78,31);
  patch([[327,78],[327,65],[351,64],[344,69],[353,72],[338,72]],'sail-pennant',.0015);
  patch([[419,130],[513,222],[442,210],[429,179]],'sail-shade',.0008);
  patch([[422,136],[503,216],[445,207],[431,178]],'sail-silk',.0016);
}

export const lantern:HouseObject={
  id:'lantern',room:'studio',name:['Волшебный фонарь','Magic lantern'],
  goal:['Сдвиньте стекло, чтобы паруса легли на мачты.','Slide the glass until the sails meet the masts.'],
  success:['Паруса на месте.','The sails are on the masts.'],
  origin,yaw:-2.49,look:[-.015,.485,-.14],eye:[.60,1.04,1.75],width:1.85,height:1.34,
  controls:[{id:'slide',label:['Расписное стекло','Painted glass slide'],point:[.279,.336,.094],min:0,max:3,start:0,goal:2,axis:[1,0,0],step:.101,voice:'glass'}],voice:'glass',
  build(k){
    const a=k.a;
    k.part('support',()=>supports(a));
    k.part('base',()=>{projectionScreen(k);lanternBody(a);});
    k.part('slide',()=>{
      a.box(.018,.333,.066,.501,.154,.017,'atelier-wine');
      a.box(.033,.332,.078,.450,.117,.007,'atelier-halo');a.box(.033,.332,.083,.437,.103,.005,'atelier-lens');
      for(const side of [-1,1])a.box(.025,.332+side*.069,.080,.51,.014,.016,'brass');
      a.box(.264,.332,.071,.047,.162,.035,'atelier-trim');
      a.rod([.268,.335,.070],[.318,.335,.070],.035,'atelier-copper',.031,12);
      a.ball(.324,.335,.070,.047,.062,.042,'atelier-wine',14);
      a.rod([.311,.335,.070],[.323,.335,.070],.048,'brass',.049,12);
      a.rod([.318,.289,.072],[.322,.253,.084],.010,'atelier-copper',.004,7);
      const mini=(coords:P[])=>panelShape(a,coords,.0885,'atelier-paper');
      mini([[.024,.369],[-.016,.320],[.026,.321]]);mini([[.031,.365],[.068,.319],[.031,.322]]);
      a.box(.028,.335,.090,.003,.078,.002,'atelier-copper');
    });
    k.part('sails',()=>sailShapes(a));
  },
  pose(p){p.shift('sails',-p.shown('slide')*pictureStart/2,0,0);}
};
