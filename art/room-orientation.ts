import type {RoomKey} from '../src/campaign';
import type {Builder} from '../src/geometry';
import {finish,place,ribbon,solid,tau,type Point2,type Point3} from './era-craft';
import {atlasPlate,postPavement,treadPlate} from './orientation-prints';
import {cloth} from './tailored-surface';
import {wing} from './wing-furnishings';

function wallAtlas(a:Builder){
  a.canvasMat('library-world-plate',414,216,atlasPlate,{roughness:.89});
  place(a,[-a.grid.halfExtent+.035,2.27,-2.56],Math.PI/2,()=>{
    for(const x of [-1.27,1.27]){
      a.box(x,.91,.027,.11,.24,.061,wing.metal);
      a.rod([x,.96,.045],[x,.84,.166],.038,wing.edge,undefined,8);
    }
    cloth(a,10,5,(u,v)=>[(u-.5)*2.98,(v-.5)*1.70,.172+.042*Math.sin(v*Math.PI)*(.66+.34*Math.cos(u*tau))],'library-world-plate');
    for(const y of [-.85,.85]){
      a.cyl(0,y,.155,.059,.059,3.14,wing.wood,14,0,0,Math.PI/2);
      for(const x of [-1.53,1.53]){
        a.cyl(x,y,.155,.073,.073,.074,wing.metal,12,0,0,Math.PI/2);
        a.ball(x*1.056,y,.155,.085,.069,.069,wing.edge,10);
      }
    }
  });
}

function libraryOak(a:Builder){
  const start=a.parts.length;
  finish(a,'library-ochre','#d2ac6d',.18,.72);
  finish(a,'library-leaf','#e8cfa0',.24,.65);
  finish(a,'library-vein','#8a6550',.12,.77);
  const stem=new a.T.Shape();
  stem.moveTo(-1.65,3.01);stem.bezierCurveTo(-.59,3.28,-.25,2.58,.56,2.25);
  stem.bezierCurveTo(1.05,2.03,1.47,1.90,1.91,1.87);stem.bezierCurveTo(1.35,2.00,.94,2.20,.6,2.39);
  stem.bezierCurveTo(-.17,2.78,-.65,3.46,-1.65,3.09);stem.closePath();
  const outline=(shape:InstanceType<Builder['T']['Shape']>):Point2[]=>shape.getPoints(6).map(p=>[p.x,p.y]);
  solid(a,outline(stem),0,.031,'library-ochre');
  const leaf=new a.T.Shape();
  leaf.moveTo(0,0);leaf.quadraticCurveTo(.12,.12,.22,.12);
  leaf.bezierCurveTo(.20,.31,.28,.37,.38,.23);leaf.bezierCurveTo(.41,.45,.54,.40,.55,.26);
  leaf.bezierCurveTo(.65,.42,.78,.35,.73,.20);leaf.bezierCurveTo(.85,.27,.96,.20,.87,.11);
  leaf.quadraticCurveTo(.97,.09,1.13,0);leaf.quadraticCurveTo(.99,-.03,.91,-.12);
  leaf.bezierCurveTo(.93,-.23,.79,-.25,.73,-.17);leaf.bezierCurveTo(.80,-.33,.63,-.38,.56,-.22);
  leaf.bezierCurveTo(.52,-.39,.38,-.32,.37,-.19);leaf.bezierCurveTo(.29,-.29,.20,-.25,.20,-.11);leaf.quadraticCurveTo(.13,-.10,0,0);
  const profile=outline(leaf);
  for(const [x,z,dx,dz] of [[-.03,2.63,.19,-1.59],[.65,2.29,1.09,1.01],[1.28,2.01,1.34,-.59]]){
    const map=([u,v]:Point2):Point2=>[x+u*dx-v*dz,z+u*dz+v*dx];
    solid(a,profile.map(map),.0004,.046,'library-leaf');
    solid(a,([[.06,0],[.44,.037],[.95,.01],[.48,-.018]] as Point2[]).map(map),.043,.013,'library-vein');
  }
  const twig=new a.T.Shape();
  twig.moveTo(-.91,3.06);twig.bezierCurveTo(-.87,2.72,-1.10,2.43,-1.21,2.21);
  twig.lineTo(-1.15,2.19);twig.bezierCurveTo(-.97,2.44,-.78,2.71,-.80,3.03);twig.closePath();
  solid(a,outline(twig),0,.035,'library-ochre');
  const nut=new a.T.Shape();
  nut.moveTo(-1.49,2.04);nut.quadraticCurveTo(-1.69,1.78,-1.59,1.51);
  nut.quadraticCurveTo(-1.33,1.50,-1.11,1.85);nut.quadraticCurveTo(-1.25,2.06,-1.49,2.04);
  solid(a,outline(nut),.001,.053,'library-leaf');
  const cup=new a.T.Shape();
  cup.moveTo(-1.55,2.05);cup.quadraticCurveTo(-1.47,2.37,-1.20,2.25);
  cup.quadraticCurveTo(-.97,2.11,-1.08,1.84);cup.quadraticCurveTo(-1.36,1.90,-1.55,2.05);
  solid(a,outline(cup),.001,.065,'library-ochre');
  const mount=new a.T.Matrix4().makeRotationX(Math.PI/2);mount.setPosition(0,a.grid.halfExtent+.002,0);
  for(let i=start;i<a.parts.length;i++)a.parts[i].m.premultiply(mount);
}

function dispatchHall(a:Builder){
  const edge=a.grid.halfExtent;
  a.canvasMat('post-messenger-mosaic',296,384,postPavement,{roughness:.74});
  a.mesh(new a.T.PlaneGeometry(3.85,5.13),'post-messenger-mosaic',-.22,-edge+.012,-.31,-Math.PI/2);
  const x=2.66,z=-2.06;
  a.box(3.69,edge-.16,z,2.22,.28,.69,'post-painted');
  for(const u of [3.42,4.31])a.box(u,edge-.16,z,.11,.327,.747,'post-worn');
  a.cyl(x,edge-.245,z,.47,.64,.58,'post-painted',20);
  a.cyl(x,edge-.484,z,.68,.68,.11,'post-worn',20);
  a.cyl(x,edge-.553,z,.594,.594,.035,'post-iron',20);
  for(let i=0;i<7;i++){
    const turn=(i+.19)*tau/7;
    place(a,[x,edge-.585,z],turn,()=>{
      a.box(.32,0,-.043,.43,.055,.16,'post-rail',-.22,.15,.040);
    });
  }
  a.cyl(x,edge-.601,z,.15,.111,.102,'post-bright',12);a.torus(x,edge-.574,z,.63,.044,'post-copper',Math.PI/2);
}

function hoistBlock(a:Builder,x:number,y:number,z:number,r:number){
  a.cyl(x,y,z,r*.95,r*.95,.117,'towerWeight',16,Math.PI/2);
  a.torus(x,y,z,r*.91,.041,'towerCopper');
  for(const s of [-1,1]){
    const face=z+s*.102;
    const plate:Point2[]=[[-.63,.78],[-.32,1.14],[.25,1.15],[.63,.76],[.68,-.38],[.52,-.87],[.10,-1.19],[-.38,-1.09],[-.65,-.66]];
    solid(a,plate.map(([u,v])=>[x+u*r,y+v*r]),face-.031,.063,'towerFrame');
    a.cyl(x,y,face+s*.041,r*.28,r*.28,.04,'towerGold',8,Math.PI/2);
  }
}

function curvedBar(a:Builder,path:Point3[],radius:number,material:string,n=17){
  const curve=new a.T.CatmullRomCurve3(path.map(p=>new a.T.Vector3(...p)));
  a.mesh(new a.T.TubeGeometry(curve,n,radius,7,false),material);
}

function bellHoist(a:Builder){
  const beam=3.27,z=3.96;
  const ux=-2.46,uy=3.37,ur=.395,lx=-3.13,ly=-3.35,lr=.285;
  finish(a,'tower-hemp','#d1ae7c',.02,.93);
  a.box((ux+lx-lr)*.5,4.105,z,ux-lx+lr+.35,.16,.225,'towerFrame');
  for(const x of [ux,lx-lr]){
    a.box(x,4.115,(beam+z)*.5,.145,.166,z-beam+.21,'towerFrame');
    a.box(x,4.211,beam,.19,.30,.34,'towerWeight');
  }
  a.box(ux,4.058,z,.55,.31,.355,'towerFrame');
  for(const u of [ux-.19,ux+.19])a.cyl(u,4.054,z+.189,.052,.052,.049,'towerGold',7,Math.PI/2);
  a.torus(ux,3.858,z,.153,.059,'towerSteel');
  hoistBlock(a,ux,uy,z,ur);hoistBlock(a,lx,ly,z,lr);
  const fall:Point3[]=[[lx-lr,3.985,z],[lx-lr,ly,z]];
  for(let i=1;i<=12;i++){const t=Math.PI+i*Math.PI/12;fall.push([lx+lr*Math.cos(t),ly+lr*Math.sin(t),z]);}
  fall.push([ux-ur,uy,z]);
  for(let i=1;i<=12;i++){const t=Math.PI-i*Math.PI/12;fall.push([ux+ur*Math.cos(t),uy+ur*Math.sin(t),z]);}
  fall.push([ux+ur,-4.73,z],[ux+ur-.10,-5.50,z+.14],[ux+ur+.02,-5.87,z+.38]);
  ribbon(a,fall,.042,'tower-hemp',7);
  a.box(lx-lr,4.03,z,.149,.115,.36,'towerCopper');
  const floor=-a.grid.halfExtent;
  const coil:Point3[]=[[ux+ur+.02,-5.87,z+.38]];
  for(let i=0;i<=46;i++){const t=i*tau/15,r=.44+.029*t/tau;coil.push([-2.50+r*Math.cos(t),floor+.049+.021*t/tau,z+.43+r*.78*Math.sin(t)]);}
  ribbon(a,coil,.037,'tower-hemp',6);
  a.torus(lx,ly-.43,z,.114,.051,'towerSteel');
  curvedBar(a,[[lx,ly-.54,z],[lx+.04,ly-.73,z],[lx-.13,ly-.91,z],[lx-.19,ly-1.04,z],[lx-.13,ly-1.18,z],[lx+.055,ly-1.20,z],[lx+.19,ly-1.08,z],[lx+.19,ly-.96,z]],.072,'towerSteel',14);
  a.rod([lx+.19,ly-.98,z],[lx+.14,ly-.88,z],.071,'towerSteel',.015,8);
}

function deckPlate(a:Builder){
  const start=a.parts.length;
  a.canvasMat('tower-service-tread',320,232,treadPlate,{metalness:.27,roughness:.72});
  const plate:Point2[]=[[-1.19,-.73],[-1.05,-.87],[.98,-.87],[1.19,-.65],[1.19,.72],[1.04,.87],[-1.04,.87],[-1.19,.72]];
  solid(a,plate,0,.020,'tower-service-tread');
  for(const v of [-.48,.47]){
    solid(a,[[.84,v-.069],[1.22,v-.069],[1.26,v-.042],[1.26,v+.042],[1.22,v+.069],[.84,v+.069],[.80,v]],.014,.018,'towerSteel');
    for(const u of [.89,1.19])a.cyl(u,v,.033,.026,.026,.008,'towerWeight',8,Math.PI/2);
    a.rod([1.11,v-.091,.045],[1.11,v+.091,.045],.028,'towerCopper',undefined,8);
  }
  for(const u of [-1.04,.97])for(const v of [-.70,.71])a.cyl(u,v,.022,.037,.037,.012,'towerSteel',6,Math.PI/2);
  const ringX=-.88,ringV=-.046;
  a.cyl(ringX,ringV,.022,.176,.177,.012,'towerWeight',18,Math.PI/2);
  a.torus(ringX,ringV,.036,.117,.019,'towerSteel');
  a.rod([ringX-.057,ringV+.112,.039],[ringX+.057,ringV+.112,.039],.026,'towerCopper',undefined,8);
  const mount=new a.T.Matrix4().makeRotationX(-Math.PI/2);mount.setPosition(.68,-3.824,.58);
  for(let i=start;i<a.parts.length;i++)a.parts[i].m.premultiply(mount);
}

function galleryCartouche(a:Builder){
  const start=a.parts.length;
  const plaque:Point2[]=[[-1.53,-.30],[-1.28,-.43],[-1.13,-.64],[-.71,-.64],[-.43,-.83],[-.08,-.65],[.41,-.64],[.65,-.48],[1.05,-.42],[1.48,-.09],[1.56,.09],[1.18,.25],[.90,.43],[.47,.43],[.22,.56],[-.12,.58],[-.41,.81],[-.72,.65],[-1.16,.62],[-1.33,.40],[-1.53,.26]];
  solid(a,plaque,0,.045,'stageBronze');
  solid(a,plaque.map(([x,y])=>[x*.972,y*.95]),.043,.031,'stageDark');
  const bridge=-.48;
  const lyre:Point2[]=[[-.46,-.13],[-.36,-.37],[-.20,-.57],[.01,-.65],[.22,-.57],[.38,-.37],[.46,-.13],[.28,-.24],[.10,-.33],[-.10,-.33],[-.29,-.24]];
  solid(a,lyre.map(([x,y])=>[x+bridge,y]),.073,.082,'stageGold');
  for(const s of [-1,1]){
    curvedBar(a,[[bridge+s*.17,-.43,.120],[bridge+s*.37,-.23,.132],[bridge+s*.35,.05,.130],[bridge+s*.29,.31,.141],[bridge+s*.33,.46,.141],[bridge+s*.46,.53,.145],[bridge+s*.48,.46,.139]],.065,'stageGold',13);
  }
  a.rod([bridge-.35,.37,.148],[bridge+.35,.37,.148],.044,'stageBraid',undefined,9);
  for(const x of [-.20,-.10,0,.10,.20])a.rod([bridge+x*.74,-.35,.136],[bridge+x,.37,.149],.017,'stageBraid',undefined,6);
  curvedBar(a,[[.05,-.37,.131],[.38,-.24,.131],[.73,-.07,.127],[1.05,.11,.126],[1.34,.15,.13]],.032,'stageGold',12);
  for(const [x,y,w,h] of [[.28,-.27,.22,.43],[.47,-.19,.31,-.21],[.58,-.14,.23,.44],[.78,-.04,.34,-.18],[.88,.01,.24,.34],[1.08,.10,.32,.09]]){
    solid(a,[[x,y],[x+w*.20,y+h*.63],[x+w,y+h],[x+w*.87,y+h*.40]],.118,.035,'stageGold');
  }
  const mount=new a.T.Matrix4().makeRotationX(Math.PI/2);mount.setPosition(-2.41,a.grid.halfExtent-.039,2.72);
  for(let i=start;i<a.parts.length;i++)a.parts[i].m.premultiply(mount);
}

function pavilionMoon(a:Builder){
  place(a,[-a.grid.halfExtent+.42,.74,2.11],Math.PI/2,()=>{
    const points:Point2[]=[];
    const curve=new a.T.Shape();curve.moveTo(.49,1.02);
    curve.bezierCurveTo(-.21,1.20,-1.01,.64,-1.02,-.04);curve.bezierCurveTo(-1.08,-.87,-.22,-1.30,.59,-.95);
    curve.bezierCurveTo(.24,-.95,-.05,-.76,-.10,-.60);curve.quadraticCurveTo(.02,-.52,.05,-.43);
    curve.lineTo(-.035,-.38);curve.lineTo(.043,-.33);curve.lineTo(-.072,-.24);curve.quadraticCurveTo(.12,-.205,.22,-.125);
    curve.quadraticCurveTo(.28,-.055,.15,.025);curve.quadraticCurveTo(-.17,.227,-.13,.410);
    curve.quadraticCurveTo(-.24,.76,.49,1.02);
    for(const p of curve.getPoints(7))points.push([p.x,p.y]);
    solid(a,points,0,.095,'pavilionTarnish');
    solid(a,points.map(([x,y])=>[x*.968-.007,y*.969]),.089,.045,'pavilionGilt');
    const eyebrow:Point2[]=[[-.62,.30],[-.49,.42],[-.33,.41],[-.22,.34],[-.37,.35],[-.48,.34]];
    solid(a,eyebrow,.131,.039,'pavilionTarnish');
    curvedBar(a,[[-.55,.241,.152],[-.45,.182,.154],[-.32,.171,.154],[-.22,.228,.153]],.024,'pavilionBlack',9);
    a.cyl(-.49,-.085,.143,.095,.095,.022,'pavilionRouge',15,Math.PI/2);
    a.box(.16,2.13,-.045,2.62,.105,.35,'pavilionTarnish');
    for(const x of [-.94,1.32]){
      a.box(x,2.03,-.385,.16,.29,.069,'pavilionTarnish');
      a.rod([x,1.94,-.36],[x,2.12,.061],.043,'pavilionTarnish',undefined,7);
    }
    for(const x of [-.62,.23,1.15]){
      a.torus(x,2.064,.066,.062,.015,'pavilionGilt');
      const end=x<0?.791:x<.6?.985:.24;
      a.rod([x,2.042,.066],[x,end,.069],.019,x<.6?'pavilionTarnish':'pavilionGilt',undefined,6);
    }
    const star=Array.from({length:10},(_,i):Point2=>{const q=Math.PI/2+i*tau/10,r=i%2?.164:.385;return [1.15+r*Math.cos(q),-.10+r*Math.sin(q)];});
    solid(a,star,.021,.082,'pavilionTarnish');
    solid(a,star.map(([x,y])=>[1.15+(x-1.15)*.90,-.10+(y+.10)*.90]),.10,.036,'pavilionCream');
    for(let i=0;i<10;i+=2)solid(a,[star[i],[1.15,-.10],star[(i+1)%10]],.133,.01,'pavilionGilt');
  });
}

const anchors:Partial<Record<RoomKey,(a:Builder)=>void>>={
  library:a=>{wallAtlas(a);libraryOak(a);},
  post:dispatchHall,
  tower:a=>{bellHoist(a);deckPlate(a);},
  theatre:galleryCartouche,
  gamesroom:pavilionMoon
};
export function furnishOrientation(a:Builder,key:RoomKey){anchors[key]?.(a);}
