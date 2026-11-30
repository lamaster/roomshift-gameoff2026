import {Curve,Matrix4,TubeGeometry,Vector3} from 'three';
import type {Builder} from '../../src/geometry';
import type {HouseObject,Pose,Words,XYZ} from '../../src/objects/types';
import {finish,ribbon,solid,tau,type Point2} from '../era-craft';
import {screw} from './cabinet-craft';
import {makeChainRig} from './chain-rig';
import {columns,destinations,gates,grooveNeighbors,initialNode,nextMazeMove,outlet,pinRoute,points,rows,shiftStud,studFlags,studNode,trips,validMaze,type Latch} from './nursery-maze';
import {buildNurseryRobin,poseNurseryRobin,robinKey} from './nursery-robin';

const front='dolls-house-brick',slate='dolls-house-slate',quoin='dolls-house-stone',shadow='dolls-house-channel';
const claret='dolls-house-claret',gold='dolls-house-polish',brass='dolls-house-brass',steel='dolls-house-chain';
const amber='dolls-house-lamppane',blueGlass='dolls-house-evening',paper='dolls-house-wallpaper';
const plaster='dolls-house-plaster',soot='dolls-house-soot',teak='dolls-house-walnut',tile='dolls-house-tile';
const houseWidth=1.33,houseHeight=1.18;
const houseScale=new Matrix4().makeScale(houseWidth,houseHeight,1);
const eyelet:XYZ=[-.953,1.9,.306],hingeX=.854,hingeZ=.044;
const anchor:XYZ=[eyelet[0]*houseWidth,eyelet[1]*houseHeight-.034,eyelet[2]-.014];
const pivot:XYZ=[hingeX*houseWidth,0,hingeZ];
const restingStud:XYZ=[-1.288,.558,.378],pull:XYZ=[-.475*houseWidth,.705*houseHeight,.257];
const faceLeft=-.818*houseWidth,faceRight=.818*houseWidth,faceBottom=.858*houseHeight,faceTop=2.13*houseHeight;
const linkCount=29,chainLength=2.58;
const poseChain=makeChainRig({readNode:studNode,nodePoint:id=>points[id],neighbors:r=>destinations(studNode(r),studFlags(r)),outlet,restingStud,pivot,anchor,linkCount,chainLength,
  cabinet:{hinge:pivot,left:-1.14,right:1.14,bottom:.38,top:2.57,faceDepth:.248,bodyHalfWidth:1.43,bodyDepth:.19}});

function inHouseScale(a:Builder,build:()=>void){
  const start=a.parts.length;build();
  for(let i=start;i<a.parts.length;i++)a.parts[i].m.premultiply(houseScale);
}
const english=(value:string):Words=>[value,value];

function channelEdges(radius:number,outletRadius:number){
  const boundaries:Point2[][]=[];
  const visited=new Set<number>();
  let path:Point2[]=[];
  const arc=(p:XYZ,from:number,sweep:number,r:number)=>{
    const steps=Math.max(4,Math.ceil(Math.abs(sweep)*7));
    for(let i=0;i<=steps;i++){const t=from+sweep*i/steps;path.push([p[0]+Math.cos(t)*r,p[1]+Math.sin(t)*r]);}
  };
  for(let start=0;start<points.length;start++)for(const first of grooveNeighbors[start]){
    let previous=start,at=first;
    if(visited.has(previous*points.length+at))continue;
    path=[];boundaries.push(path);
    do{
      visited.add(previous*points.length+at);
      const p=points[at],back=points[previous],incoming=Math.atan2(p[1]-back[1],p[0]-back[0]);
      let next=previous,smallest=tau;
      for(const candidate of grooveNeighbors[at]){
        if(candidate===previous)continue;
        const q=points[candidate],angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
        const turn=(incoming+Math.PI-angle+2*tau)%tau;
        if(turn<smallest){next=candidate;smallest=turn;}
      }
      if(next===previous){
        const r=at===outlet?outletRadius:radius;
        const cap=at===outlet?Math.PI-Math.asin(radius/r):Math.PI*.5;
        arc(p,incoming+cap,-2*cap,r);
      }else{
        const q=points[next],outgoing=Math.atan2(q[1]-p[1],q[0]-p[0]);
        const turn=Math.atan2(Math.sin(outgoing-incoming),Math.cos(outgoing-incoming));
        if(turn<-.05)arc(p,incoming+Math.PI*.5,turn,radius);
        if(turn>.05)path.push([p[0]-radius*(Math.sin(incoming)+Math.sin(outgoing)),p[1]+radius*(Math.cos(incoming)+Math.cos(outgoing))]);
      }
      previous=at;at=next;
    }while(previous!==start||at!==first);
  }
  const area=(ring:Point2[])=>Math.abs(ring.reduce((sum,p,i)=>{
    const q=ring[(i+1)%ring.length];return sum+p[0]*q[1]-p[1]*q[0];
  },0));
  return boundaries.sort((a,b)=>area(b)-area(a));
}

function finishes(a:Builder){
  for(const [name,colour,metal,rough,glow] of [
    [slate,'#39415b',.18,.67,.055],[quoin,'#dcb68a',.12,.61,.14],[shadow,'#252941',.33,.54,.075],
    [claret,'#813844',.13,.44,.065],[gold,'#f6c979',.62,.37,.25],[brass,'#b78b58',.47,.52,.14],
    [steel,'#bbbbc4',.60,.46,.17],[blueGlass,'#506584',.22,.34,.20],[amber,'#f5b466',.11,.42,.55],
    [plaster,'#ddbe94',.03,.73,.14],[soot,'#26293a',.10,.67,.07],[teak,'#785041',.15,.52,.085],
    [tile,'#a5715b',.07,.70,.085]
  ] as const)finish(a,name,colour,metal,rough,glow);
  finish(a,moonMetal,'#65748a',.58,.48,.16);
  finish(a,moonLight,'#d7e7fc',.47,.40,.31);
  const brick=a.canvasMat(front,320,256,(c,w,h)=>{
    c.fillStyle='#b0927c';c.fillRect(0,0,w,h);
    const earth=['#a36656','#a56a58','#996052','#ad715a','#a36a59','#955e52'];
    for(let row=0;row<18;row++)for(let col=-1;col<10;col++){
      const x=(col+(row%2)/2)*w/9,y=row*h/18,k=Math.abs(row*31+col*47);
      c.fillStyle=earth[k%earth.length];c.fillRect(x+.8,y+1.2,w/9-1.65,h/18-2);
      c.fillStyle='rgba(233,178,137,.26)';c.fillRect(x+2,y+2,w/9-4,.9);
    }
  },{roughness:.72,metalness:.035});
  brick.userData.glow=.135;
  const wallpaper=a.canvasMat(paper,144,144,(c,w,h)=>{
    c.fillStyle='#414865';c.fillRect(0,0,w,h);
    for(let j=-1;j<5;j++)for(let i=-1;i<5;i++){
      const x=(i+(j%2)*.5)*36,y=j*36;
      c.strokeStyle='#657088';c.lineWidth=.75;c.beginPath();c.moveTo(x,y-15);c.quadraticCurveTo(x+15,y-4,x,y+15);c.quadraticCurveTo(x-15,y-4,x,y-15);c.stroke();
      c.fillStyle='#bba18c';c.beginPath();c.ellipse(x,y,1.5,4.2,-.45,0,tau);c.fill();
    }
  },{roughness:.84});
  wallpaper.userData.glow=.14;
}

function archedFrame(a:Builder,x:number,y:number,z:number,w:number,h:number,frame:string,glass:string){
  const radius=w/2,shoulder=y+h-radius;
  const outline:Point2[]=[[x-radius,y],[x+radius,y],[x+radius,shoulder]];
  for(let i=1;i<=12;i++){const angle=i*Math.PI/12;outline.push([x+radius*Math.cos(angle),shoulder+radius*Math.sin(angle)]);}
  solid(a,outline,z,.022,frame);
  const inset=w*.115,r=radius-inset;
  const pane:Point2[]=[[x-r,y+inset],[x+r,y+inset],[x+r,shoulder]];
  for(let i=1;i<=12;i++){const angle=i*Math.PI/12;pane.push([x+r*Math.cos(angle),shoulder+r*Math.sin(angle)]);}
  solid(a,pane,z+.023,.009,glass);
  const rail=Math.max(.010,w*.061);
  a.box(x,y+h*.49,z+.039,rail,h*.78,.014,frame);
  a.box(x,y+h*.48,z+.040,w-inset*1.65,rail,.013,frame);
  a.box(x,y+.004,z+.025,w*1.16,rail*1.25,.065,frame);
}

function fireplace(a:Builder){
  a.box(-.13,1.021,-.222,.58,.038,.35,quoin);
  a.box(-.13,1.168,-.397,.545,.260,.090,claret);
  solid(a,[[-.291,1.04],[.03,1.04],[.03,1.191],[-.012,1.234],[-.069,1.260],[-.178,1.260],[-.246,1.240],[-.291,1.193]],-.347,.022,soot);
  for(const x of [-.385,.125]){
    a.box(x,1.177,-.301,.077,.270,.121,quoin);
    a.box(x,1.075,-.274,.100,.043,.13,teak);
    a.box(x,1.274,-.277,.105,.052,.13,quoin);
  }
  a.box(-.13,1.327,-.278,.674,.061,.216,teak);
  a.box(-.13,1.362,-.271,.702,.018,.235,brass);
  a.rod([-.253,1.068,-.285],[-.004,1.094,-.278],.023,teak,.019,7);
}

function seat(a:Builder,x:number,y:number,z:number){
  for(const dx of [-.121,.121])for(const dz of [-.066,.066])
    a.rod([x+dx*1.14,y,z+dz*1.1],[x+dx,y+.113,z+dz],.014,teak,.018,7);
  a.box(x,y+.130,z,.307,.051,.197,teak);
  a.ball(x,y+.161,z,.159,.032,.099,claret,10);
  a.ball(x,y+.235,z-.080,.158,.093,.031,claret,10);
  for(const dx of [-.155,.155]){
    a.box(x+dx,y+.184,z,.026,.073,.153,teak);
    a.rod([x+dx,y+.213,z-.067],[x+dx,y+.213,z+.077],.025,claret,.025,8);
  }
}

function miniatureRooms(a:Builder){
  a.box(0,1.340,-.486,1.86,1.902,.071,teak);
  a.box(0,1.577,-.437,1.706,1.18,.024,paper);
  a.box(0,.697,-.436,1.706,.532,.025,plaster);
  for(const x of [-.877,.877])a.box(x,1.31,-.239,.069,1.93,.462,quoin);
  for(const y of [.390,.969,2.186]){
    a.box(0,y,-.228,1.741,.055,.504,teak);
    a.box(0,y-.007,.025,1.767,.049,.030,brass);
  }
  a.box(-.525,1.57,-.25,.026,1.141,.330,quoin);
  a.box(.524,1.57,-.24,.026,1.141,.341,quoin);
  fireplace(a);
  seat(a,-.44,.420,-.139);
  a.cyl(.005,.580,-.175,.127,.122,.024,teak,14);
  a.lathe(.005,.418,-.175,[[.060,.005],[.071,.016],[.038,.028],[.018,.062],[.021,.124],[.061,.146]],brass,9);
  for(let i=0;i<7;i++){
    const h=.076*(i+1);
    a.box(.227+i*.083,.419+h/2,-.258,.082,h,.223,teak);
    a.box(.220+i*.083,.418+h,-.255,.096,.021,.246,quoin);
  }
  for(const x of [-.701,.710])archedFrame(a,x,1.629,-.414,.192,.356,quoin,blueGlass);
}

function houseShell(a:Builder){
  for(const x of [-.855,.855])for(const z of [-.434,.031]){
    a.lathe(x,0,z,[[.063,.002],[.087,.021],[.085,.060],[.057,.072],[.049,.121],[.064,.155],[.072,.185]],teak,10);
  }
  for(const [y,w,h,d,mat] of [[.185,2.187,.106,.75,teak],[.254,2.127,.039,.716,brass],[.313,2.046,.073,.658,claret]] as const)a.box(0,y,-.181,w,h,d,mat);
  miniatureRooms(a);
  for(const x of [-.94,.94]){
    a.box(x,1.298,-.203,.188,1.919,.58,front);
    a.box(x,1.293,.104,.166,1.881,.040,quoin);
    a.box(x,1.285,.134,.110,1.874,.035,front);
    for(const y of [.443,.868,1.443,2.114]){
      a.box(x,y,.14,.174,.044,.067,quoin);
    }
    a.box(x,.567,.153,.09,.13,.030,blueGlass);
  }
  for(const y of [.609,1.935])for(const sign of [-1,1]){
    a.cyl(hingeX,y+sign*.047,hingeZ,.026,.026,.049,brass,12);
  }
  a.box(eyelet[0],eyelet[1],.164,.154,.176,.051,brass);
  for(const dy of [-.059,.059])screw(a,[eyelet[0],eyelet[1]+dy,.197],.012,steel,.27);
  a.rod([eyelet[0],eyelet[1],.188],[eyelet[0],eyelet[1],.281],.027,brass,.019,10);
  a.torus(eyelet[0],eyelet[1],eyelet[2]-.014,.035,.010,steel);
  const peak=2.780,eave=2.207,half=1.091;
  solid(a,[[-half,eave],[half,eave],[0,peak]],-.500,.593,front);
  const slope=Math.atan((peak-eave)/half),cosine=Math.cos(slope),sine=Math.sin(slope);
  const roofBand=(x:number,y:number,z:number,length:number,height:number,depth:number,material:string)=>{
    const ridge=y+x*Math.tan(slope),tipX=x+length/2*cosine,tipY=y-length/2*sine;
    const dx=height/2*sine,dy=height/2*cosine,rise=height/(2*cosine);
    const outer=tipX+dx,inner=tipX-dx;
    solid(a,[[-outer,tipY+dy],[0,ridge+rise],[outer,tipY+dy],[inner,tipY-dy],[0,ridge-rise],[-inner,tipY-dy]],z-depth/2,depth,material);
  };
  roofBand(.554,2.512,-.177,1.297,.073,.755,slate);
  roofBand(.556,2.503,.203,1.298,.045,.028,quoin);
  roofBand(.553,2.546,.208,1.283,.022,.024,slate);
  for(const s of [-1,1]){
    for(const h of [.21,.45,.71,.89]){
      const x=s*half*h,y=peak+(eave-peak)*h+.055;
      a.box(x,y,-.177,.026,.016,.728,slate,0,0,-s*slope);
    }
    const cx=s*.791;
    a.box(cx,2.589,-.262,.186,.332,.197,front);
    a.box(cx,2.731,-.262,.207,.031,.220,quoin);
    for(const dx of [-.043,.043]){
      a.lathe(cx+dx,2.754,-.262,[[.039,0],[.040,.015],[.029,.022],[.030,.085],[.037,.092],[.039,.114],[.026,.114],[.024,.086]],tile,9);
      a.cyl(cx+dx,2.845,-.262,.024,.024,.009,soot,9);
    }
  }
  a.box(0,2.216,.117,2.182,.087,.102,quoin);
  a.box(0,2.175,.158,2.124,.034,.057,brass);
  a.rod([0,peak+.052,-.558],[0,peak+.052,.195],.034,slate,.034,10);
  a.cyl(0,2.524,.111,.110,.110,.034,quoin,24,Math.PI/2);
  a.cyl(0,2.524,.132,.082,.082,.023,blueGlass,24,Math.PI/2);
  a.box(0,2.524,.149,.014,.154,.012,quoin);
  a.box(0,2.524,.149,.158,.014,.012,quoin);
}

function facade(a:Builder){
  inHouseScale(a,()=>a.box(0,1.278,.015,1.699,1.793,.080,teak));
  solid(a,[[faceLeft,faceBottom],[faceRight,faceBottom],[faceRight,faceTop],[faceLeft,faceTop]],.057,.065,shadow);
  const face:Point2[]=[[faceLeft,faceBottom],[faceRight,faceBottom],[faceRight,faceTop],[faceLeft,faceTop]];
  for(const [z,depth,material,radius,endRadius] of [[.123,.034,gold,.036,.095],[.158,.016,front,.045,.105]] as const){
    const [outside,...islands]=channelEdges(radius,endRadius);
    solid(a,face,z,depth,material,[outside]);
    for(const island of islands){
      solid(a,island,z,depth,material);
      if(material!==front)continue;
      const g=a.parts[a.parts.length-1].g,pos=g.getAttribute('position'),normal=g.getAttribute('normal'),uv=g.getAttribute('uv');
      for(let i=0;i<pos.count;i++)if(Math.abs(normal.getZ(i))>.9)uv.setXY(i,(pos.getX(i)-faceLeft)/(faceRight-faceLeft),(pos.getY(i)-faceBottom)/(faceTop-faceBottom));
    }
  }
  const exit=points[outlet];
  a.torus(exit[0],exit[1],.182,.107,.010,gold,0,0,Math.PI+.32,tau-.64);
  const bottom=faceBottom+.069,top=faceTop-.044,edge=faceRight-.044;
  for(const x of [-edge,edge])for(const y of [bottom,top])screw(a,[x,y,.183],.015,brass,x-y);
  for(const x of [-.775,-.39,0,.39,.775]){
    archedFrame(a,x,2.435,.175,.098,.055,quoin,blueGlass);
  }
  inHouseScale(a,()=>groundFloor(a));
}

function groundFloor(a:Builder){
  for(const x of [-.808,.808])a.box(x,1.513,.177,.024,1.260,.026,quoin);
  for(const y of [.847,2.145])a.box(0,y,.146,1.681,.043,.115,quoin);
  a.box(0,.599,.075,1.679,.443,.042,front);
  const doorX=.233;
  archedFrame(a,doorX,.397,.103,.308,.411,quoin,amber);
  a.box(doorX,.531,.143,.242,.245,.024,claret);
  for(const x of [doorX-.054,doorX+.054])a.box(x,.545,.161,.083,.130,.016,teak);
  a.ball(doorX+.086,.517,.180,.015,.015,.012,gold,8);
  a.box(doorX,.383,.116,.412,.029,.164,quoin);
  a.box(doorX,.362,.142,.454,.019,.181,teak);
  archedFrame(a,.593,.489,.106,.193,.258,quoin,blueGlass);
  for(const x of [-.775,-.173])a.box(x,.611,.113,.042,.407,.057,quoin);
  a.box(-.472,.517,.111,.477,.124,.033,claret);
  for(const y of [.609,1.935]){
    a.cyl(hingeX,y,hingeZ,.027,.027,.047,gold,12);
    a.box(.849,y,.109,.026,.038,.140,brass);
    solid(a,[[.849,y-.022],[.849,y+.022],[.781,y+.025],[.741,y],[.782,y-.024]],.177,.010,brass);
    screw(a,[.792,y,.19],.009,steel,.18);
  }
}

const moonMetal='dolls-house-moon-steel',moonLight='dolls-house-moon-enamel';
function crest(a:Builder,x:number,y:number,z:number,r:number,latch:Latch){
  if(latch==='sun'){
    const outline:Point2[]=[];
    for(let i=0;i<16;i++){
      const angle=i*tau/16,rr=i%2?r*.62:r;
      outline.push([x+Math.cos(angle)*rr,y+Math.sin(angle)*rr]);
    }
    solid(a,outline,z,.006,gold);
    a.cyl(x,y,z+.008,r*.38,r*.38,.008,amber,12,Math.PI*.5);
  }else{
    const outline:Point2[]=[];
    for(let i=0;i<=22;i++){
      const angle=Math.PI*.29+i*Math.PI*1.42/22;
      outline.push([x+Math.cos(angle)*r,y+Math.sin(angle)*r]);
    }
    const edge=Math.cos(Math.PI*.29),height=Math.sin(Math.PI*.29);
    for(let i=1;i<18;i++){
      const angle=i*Math.PI/18;
      outline.push([x+(edge-.94*Math.sin(angle))*r,y-height*Math.cos(angle)*r]);
    }
    solid(a,outline,z,.008,moonLight);
  }
}
const gatesArt=gates.map(gate=>{
  const [x0,y0]=points[gate.from],[x1,y1]=points[gate.to],angle=Math.atan2(y1-y0,x1-x0);
  return {...gate,x:(x0+x1)/2,y:(y0+y1)/2,nx:-Math.sin(angle)*gate.side,ny:Math.cos(angle)*gate.side,angle};
});
function gateWell(a:Builder,g:typeof gatesArt[number]){
  const {x,y,nx,ny,angle,latch}=g;
  const guard=latch==='sun'?brass:moonMetal;
  a.box(x+nx*.107,y+ny*.107,.183,.109,.083,.015,shadow,0,0,angle);
  for(const s of [-1,1]){
    const px=x+s*Math.cos(angle)*.044,py=y+s*Math.sin(angle)*.044;
    a.box(px+nx*.101,py+ny*.101,.202,.014,.097,.030,guard,0,0,angle);
  }
  a.box(x+nx*.129,y+ny*.129,.222,.104,.031,.022,guard,0,0,angle);
  crest(a,x+nx*.126,y+ny*.126,.235,.022,latch);
}
function gateBlade(a:Builder,g:typeof gatesArt[number]){
  const {x,y,angle,latch,nx,ny}=g;
  const metal=latch==='sun'?brass:moonMetal;
  a.box(x+nx*.0295,y+ny*.0295,.194,.067,.133,.031,metal,0,0,angle);
  a.box(x-nx*.035,y-ny*.035,.204,.069,.020,.022,latch==='sun'?gold:moonLight,0,0,angle);
  a.box(x+nx*.063,y+ny*.063,.210,.014,.060,.007,shadow,0,0,angle);
}
const tripPivots=trips.map(({node,side}):XYZ=>[points[node][0]+side*.101,points[node][1],.193]);
function tripPlate(a:Builder,index:number){
  const {latch,side}=trips[index],[x,y,z]=tripPivots[index];
  a.cyl(x,y,z,.075,.070,.027,shadow,20,Math.PI/2);
  a.torus(x,y,z+.017,.063,.007,latch==='sun'?brass:moonMetal);
  for(const s of [-1,1])a.cyl(x+side*.027,y+s*.056,z+.018,.008,.008,.012,gold,8,Math.PI/2);
}
function rocker(a:Builder,index:number){
  const {latch,side}=trips[index],[x,y,z]=tripPivots[index],material=latch==='sun'?brass:moonMetal;
  a.cyl(x,y,z+.036,.046,.041,.023,material,14,Math.PI/2);
  a.box(x-side*.033,y,z+.032,.079,.029,.019,material);
  a.cyl(x-side*.067,y,z+.032,.018,.018,.028,steel,10,Math.PI/2);
  crest(a,x,y,z+.050,.037,latch);
}
const hinge=new Matrix4(),lever=new Matrix4(),spin=new Matrix4(),toOrigin=new Matrix4(),poseMatrix=new Matrix4();
function movingFront(p:Pose){
  const angle=poseChain(p,pinRoute(p.value));
  poseNurseryRobin(p,angle);
  hinge.makeTranslation(...pivot).multiply(spin.makeRotationY(angle)).multiply(toOrigin.makeTranslation(-pivot[0],0,-pivot[2]));
  for(const [i,g] of gatesArt.entries()){
    const clear=g.openAt?p.shown(g.latch):1-p.shown(g.latch);
    lever.makeTranslation(g.nx*.103*clear,g.ny*.103*clear,0);
    p.matrix('blade-'+i,poseMatrix.multiplyMatrices(hinge,lever));
  }
  for(const [i,trip] of trips.entries()){
    const [x,y,z]=tripPivots[i],swing=(p.shown(trip.latch)-.5)*1.18*trip.side;
    lever.makeTranslation(x,y,z).multiply(spin.makeRotationZ(swing)).multiply(toOrigin.makeTranslation(-x,-y,-z));
    p.matrix('trip-'+i,poseMatrix.multiplyMatrices(hinge,lever));
  }
}

function shutterPull(a:Builder){
  const [x,y]=pull;
  a.box(x,y,.123,.327,.126,.041,claret);
  for(const sign of [-1,1]){
    a.cyl(x+sign*.093,y,.157,.035,.035,.028,brass,12,Math.PI/2);
    a.rod([x+sign*.093,y,.168],[x+sign*.092,y-.024,.229],.018,gold,.016,10);
  }
  ribbon(a,[[x-.092,y-.024,.229],[x-.065,y-.041,.250],[x+.065,y-.041,.250],[x+.092,y-.024,.229]],.021,gold,10);
}

function slidingStud(a:Builder){
  a.cyl(0,0,-.129,.061,.061,.039,shadow,16,Math.PI/2);
  a.cyl(0,0,-.076,.023,.023,.091,steel,12,Math.PI/2);
  a.cyl(0,0,-.024,.082,.072,.023,gold,20,Math.PI/2);
  a.ball(0,0,-.003,.068,.068,.037,claret,12);
  a.cyl(0,0,.023,.050,.043,.013,brass,14,Math.PI/2);
  solid(a,[[-.027,.003],[0,.029],[.027,.003],[0,-.023]],.033,.005,amber);
  a.torus(0,-.054,.013,.024,.009,steel);
}

const handleLabels:Record<string,Words>={stud:english('Chain stud'),grip:english('House-front pull')};

export const dollhouseWorkshop:HouseObject={
  id:'dollhouse',room:'nursery',revision:'townhouse-switchback-3',name:english('The Dolls’ House'),
  goal:english('Guide the chain stud to the round outlet. Touch the sun and moon rockers with the stud to shift their matching gates.'),
  success:english('The dolls’ house is open.'),working:english('The house front swings open.'),
  blocked:()=>english('A blade across the groove stops the stud. Find its matching rocker.'),
  origin:[0,-3.595,-2.81],inertialMount:anchor,eye:[-.026,1.91,3.60],look:[0,1.735,.10],width:2.43,height:2.48,
  portraitView:{eye:[-.151,1.91,3.60],look:[-.125,1.735,.10],width:2.66,height:2.48},
  rewardView:{eye:[.14,2.25,1.73],look:[-.125,2.10,.09],width:1.03,height:.90,reveal:{from:.34,to:.91}},
  portraitRewardView:{eye:[.10,2.23,1.65],look:[-.119,2.09,.085],width:.87,height:.99},
  practical:{point:[-.48,2.47,.44],color:[1,.82,.64],power:.29},
  voice:'metal',latches:true,completionSeconds:2.57,pickup:{point:robinKey,radius:.256},
  controls:[...['column','row','released','opened'].map((id,i)=>({id,label:handleLabels[i<2?'stud':'grip'],
    point:i<2?points[initialNode]:pull,min:0,max:[columns-1,rows-1,1,1][i],step:0,
    start:[initialNode%columns,Math.floor(initialNode/columns),0,0][i],goal:[outlet%columns,Math.floor(outlet/columns),1,1][i],axis:[0,0,0] as XYZ})),
    ...trips.map(trip=>({id:trip.latch,label:english(trip.latch==='sun'?'Sun catch':'Moon catch'),point:points[trip.node],
      min:0,max:1,step:0,start:0,goal:trip.latch==='moon'?1:0,axis:[0,0,0] as XYZ}))],
  instrument:{
    apply:shiftStud,next:nextMazeMove,
    handles:[
      {id:'stud',part:'stud',kind:'trace',label:handleLabels.stud,point:r=>r('released')?restingStud:points[studNode(r)],
        planeNormal:[0,0,1],available:r=>!r('released'),
        targets:r=>destinations(studNode(r),studFlags(r)).map(value=>({value,point:points[value]})),
        tone:r=>{const trip=trips.find(t=>t.node===studNode(r));return trip?.latch==='sun'?388:trip?.latch==='moon'?547:undefined;}},
      {id:'grip',part:'grip',label:handleLabels.grip,point:()=>pull,available:r=>r('released')===1}
    ]
  },
  validValues:validMaze,isSolved:r=>r('opened')===1,pose:movingFront,
  build(kit){
    const {a,part}=kit;finishes(a);
    part('support',()=>{
      inHouseScale(a,()=>houseShell(a));
      const [x,y,z]=restingStud;
      a.box(x,y-.021,.175,.108,.112,.035,brass);
      for(const side of [-1,1]){
        a.rod([x+side*.032,y-.041,.181],[x+side*.043,y-.047,z-.051],.011,brass,.010,8);
        a.rod([x+side*.043,y-.047,z-.051],[x+side*.043,y-.028,z-.041],.010,steel,.009,8);
      }
    });
    part('grip:face',()=>{
      facade(a);
      gatesArt.forEach(g=>gateWell(a,g));
      trips.forEach((_,i)=>tripPlate(a,i));
    });
    gatesArt.forEach((g,i)=>part('blade-'+i,()=>gateBlade(a,g)));
    trips.forEach((_,i)=>part('trip-'+i,()=>rocker(a,i)));
    part('grip',()=>shutterPull(a));
    part('stud',()=>slidingStud(a));
    const wire=.0076,pitch=chainLength/linkCount;
    const outline=new class extends Curve<Vector3>{
      constructor(){super();}
      getPoint(t:number,point=new Vector3()){
        return point.set(.029*Math.cos(t*tau),(pitch*.5+wire)*Math.sin(t*tau),0);
      }
    }();
    const link=new TubeGeometry(outline,20,wire,6,true);
    for(let i=0;i<linkCount;i++)part('chain-'+i,()=>a.mesh(link,i%2?steel:brass,0,0,0));
    buildNurseryRobin(kit);
  }
};
