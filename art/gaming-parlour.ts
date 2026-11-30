import type {Builder} from '../src/geometry';
import {random} from '../src/materials';
import {paintedArcade,pavilionSurfaces,roofSilk,stageDressing} from './harlequin-pavilion';
import {ellipse,finish,patch,place,ribbon,roomPaint,solid,stroke,tau,type Brush,type Point2,type Point3} from './era-craft';
import {overhead,upholsteredSeat,wallLamp,wing,wingPalette} from './wing-furnishings';

const floor=-4.8;

function damask(c:Brush,w:number,h:number){
  c.fillStyle='#463344';c.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=3){c.fillStyle=x%2?'rgba(203,141,142,.055)':'rgba(26,21,35,.15)';c.fillRect(x,0,1,h);}
  for(let row=-1;row<8;row++)for(let col=-1;col<8;col++){
    const x=col*48+(row%2)*24,y=row*34;
    const diamond:Point2[]=[[x,y-33],[x+23,y],[x,y+33],[x-23,y]];
    if(row%2===0)patch(c,diamond,'rgba(126,58,69,.35)');
    c.beginPath();c.moveTo(...diamond[0]);for(const p of diamond.slice(1))c.lineTo(...p);c.closePath();c.strokeStyle='#795362';c.lineWidth=.8;c.stroke();
    if(row%2)continue;
    for(const sign of [-1,1]){c.save();c.translate(x,y+4);c.scale(sign,1);c.beginPath();c.moveTo(0,2);c.bezierCurveTo(-1,-5,3,-9,5,-6);c.bezierCurveTo(6,-4,3,-4,3,-5);c.moveTo(0,1);c.bezierCurveTo(0,-8,-3,-12,0,-15);c.strokeStyle='#97666b';c.stroke();c.restore();}
  }
}

function portrait(c:Brush,w:number,h:number,sun:boolean){
  const rng=random(sun?1199:5191);c.fillStyle='#312432';c.fillRect(0,0,w,h);c.save();c.scale(w/180,h/224);
  c.beginPath();c.ellipse(90,111,76,99,0,0,tau);c.clip();
  const sky=c.createLinearGradient(0,0,0,224);sky.addColorStop(0,sun?'#712e3d':'#363246');sky.addColorStop(.64,sun?'#b07563':'#726477');sky.addColorStop(1,sun?'#4c3540':'#40394d');c.fillStyle=sky;c.fillRect(0,0,180,224);
  for(let i=0;i<55;i++){
    const x=rng()*180,y=rng()*213,r=.6+rng()*1.15;
    patch(c,[[x-r*1.6,y],[x,y-r*2.4],[x+r*1.6,y],[x,y+r*2.4]],i%4?'#c49d84':'#dfc29f');
  }
  const x=90,y=105;
  c.save();c.translate(x,y);
  if(sun){
    for(let n=0;n<26;n++){
      const ang=n*tau/26,rr=n%2?48:63;c.save();c.rotate(ang);
      c.beginPath();c.moveTo(-3,-29);c.quadraticCurveTo(-5,-41,0,-rr);c.quadraticCurveTo(1,-44,6,-30);c.fillStyle=n%3?'#c99a72':'#dcaf80';c.fill();c.strokeStyle='#795646';c.lineWidth=.7;c.stroke();c.restore();
    }
    ellipse(c,0,0,32,36,'#d7ab80');c.save();c.beginPath();c.ellipse(0,0,31,36,0,0,tau);c.clip();
    for(let i=-20;i<30;i++){c.strokeStyle='rgba(103,57,59,.32)';c.lineWidth=.7;c.beginPath();c.moveTo(-38,i*3-13);c.quadraticCurveTo(-12,i*3-7,-3,i*3+16);c.stroke();}c.restore();
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);c.strokeStyle='#75434b';c.lineWidth=2;c.beginPath();c.moveTo(4,-8);c.quadraticCurveTo(9,-19,23,-11);c.stroke();
      c.beginPath();c.moveTo(6,-4);c.quadraticCurveTo(13,-13,21,-6);c.quadraticCurveTo(16,-1,6,-4);c.fillStyle='#62404b';c.fill();ellipse(c,13.4,-6.3,2.1,2.3,'#e2bc8e');
      stroke(c,[[23,-2],[27,1],[24,7]],'#b07963',.7);c.restore();
    }
    stroke(c,[[1,-9],[-4,7],[0,9],[5,7]],'#835549',1.5);
    c.beginPath();c.moveTo(-16,12);c.quadraticCurveTo(0,18,16,10);c.quadraticCurveTo(7,29,-10,21);c.closePath();c.fillStyle='#673948';c.fill();
    c.beginPath();c.moveTo(-11,14);c.quadraticCurveTo(3,19,11,13);c.quadraticCurveTo(3,22,-9,18);c.fillStyle='#e9c4a3';c.fill();
  }else{
    c.beginPath();c.moveTo(15,-57);c.bezierCurveTo(-10,-36,-10,-19,-3,-10);c.quadraticCurveTo(-8,0,5,4);c.lineTo(13,8);c.quadraticCurveTo(11,12,5,12);c.lineTo(8,18);c.lineTo(5,22);c.quadraticCurveTo(5,31,14,33);c.quadraticCurveTo(31,39,41,31);c.bezierCurveTo(14,66,-32,44,-41,15);c.bezierCurveTo(-55,-17,-27,-52,15,-57);c.closePath();c.fillStyle='#d7b79a';c.fill();
    c.save();c.clip();for(let i=0;i<22;i++){c.strokeStyle='rgba(97,67,79,.44)';c.lineWidth=.8;c.beginPath();c.arc(22,-3,59-i*1.45,1.05,4.28);c.stroke();}c.restore();
    c.strokeStyle='#5a4050';c.lineWidth=1.8;c.beginPath();c.moveTo(-18,-12);c.quadraticCurveTo(-14,-17,-6,-11);c.stroke();
    c.beginPath();c.moveTo(-17,-7);c.quadraticCurveTo(-12,-2,-6,-8);c.stroke();
    patch(c,[[-12,-2],[-14,5],[-11,8],[-10,6]],'#775563');stroke(c,[[4,16],[7,17],[10,16]],'#884a59',.9);
  }
  c.restore();
  for(const sign of [-1,1]){
    c.save();c.translate(90,163);c.scale(sign,1);c.strokeStyle='#c19a76';c.lineWidth=1.25;c.beginPath();c.moveTo(0,19);c.bezierCurveTo(14,16,38,1,45,-19);c.stroke();
    for(let i=0;i<8;i++){const t=i/8,x=7+t*37,y=16-t*t*29;patch(c,[[x,y],[x+1,y-9],[x+4,y-10],[x+3,y-3]],'#b78e72');}c.restore();
  }
  for(let i=0;i<1250;i++){c.fillStyle=i%2?'rgba(39,21,33,.12)':'rgba(244,210,168,.13)';c.fillRect(rng()*180,rng()*224,.5+rng()*1.2,.5+rng()*.8);}
  c.restore();
}

function parlourCarpet(c:Brush,w:number,h:number){
  const r=random(359);
  c.fillStyle='#653842';c.fillRect(0,0,w,h);
  for(const [i,line,color] of [[3,6,'#3b3144'],[9,3,'#bb976f'],[15,6,'#945f5d'],[27,15,'#45394d'],[39,3,'#b69a79'],[45,4,'#754b59']] as const){
    c.strokeStyle=color;c.lineWidth=line;c.strokeRect(i,i,w-2*i,h-2*i);
  }
  const blossom=(x:number,y:number,rad:number,colour:string)=>{
    c.save();c.translate(x,y);
    for(let i=0;i<4;i++){
      c.rotate(Math.PI*.5);c.fillStyle=colour;c.beginPath();c.moveTo(0,-rad*.82);
      c.bezierCurveTo(rad*.38,-rad*.92,rad*.45,-rad*.58,0,-rad*.17);c.bezierCurveTo(-rad*.45,-rad*.58,-rad*.38,-rad*.92,0,-rad*.82);c.fill();
    }
    ellipse(c,0,0,rad*.14,rad*.14,'#bc9875');c.restore();
  };
  for(let x=27;x<w-26;x+=21){blossom(x,27,8,'#aa8269');blossom(x,h-27,8,'#aa8269');}
  for(let y=47;y<h-38;y+=21){blossom(27,y,8,'#aa8269');blossom(w-27,y,8,'#aa8269');}
  c.strokeStyle='#795363';c.lineWidth=1.4;c.save();c.beginPath();c.rect(49,49,w-98,h-98);c.clip();
  for(let y=18,row=0;y<h+27;y+=35,row++)for(let x=18+(row%2)*18;x<w+25;x+=36){
    c.beginPath();c.moveTo(x-27,y);c.bezierCurveTo(x-19,y-13,x-13,y-15,x,y-17);c.bezierCurveTo(x+13,y-15,x+19,y-13,x+27,y);c.stroke();
    blossom(x,y+2,5,'#8b6570');
  }
  c.restore();
  for(const x of [60,w-60])for(const y of [60,h-60])blossom(x,y,11,'#c0a183');
  for(let k=0;k<4100;k++){c.fillStyle=k%3?'rgba(20,17,28,.16)':'rgba(232,194,158,.18)';c.fillRect(r()*w,r()*h,2+r()*3,.8);}
}

export function parlourSurfaces(a:Builder){
  wingPalette(a,false);pavilionSurfaces(a);
  a.canvasMat('salon-flocked-wall',240,204,damask,{roughness:.91});
  a.canvasMat('salon-sleeping-moon',220,276,(c,w,h)=>portrait(c,w,h,false),{roughness:.77});
  a.canvasMat('salon-hollow-sun',220,276,(c,w,h)=>portrait(c,w,h,true),{roughness:.77});
  const painting=a.canvasMat('salon-aureole',400,480,paintedArcade,{roughness:.75});painting.userData.glow=.18;
  a.canvasMat('salon-carpet',320,336,parlourCarpet,{roughness:.98});
  const felt=a.canvasMat('salon-satin',120,122,(c,w,h)=>{
    c.fillStyle='#794158';c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=3){c.fillStyle='rgba(227,163,157,.11)';c.fillRect(0,y,w,1);}
    for(let x=0;x<w;x+=5){c.fillStyle='rgba(54,30,49,.19)';c.fillRect(x,0,1,h);}
  });felt.userData.spec=.23;
  finish(a,'salon-ceiling','#6d5261',.04,.79);
  finish(a,'salon-stone','#b6a395',.14,.58);
  finish(a,'salon-decanter','#ae8c83',.37,.37,.082);
  a.canvasMat('salon-card-back',80,105,(c,w,h)=>{
    c.fillStyle='#c6ae88';c.fillRect(0,0,w,h);c.fillStyle='#894555';c.fillRect(4,4,w-8,h-8);
    c.strokeStyle='#ddc391';c.lineWidth=1.3;c.strokeRect(8,8,w-16,h-16);
    for(let j=14;j<h-11;j+=15)for(let i=15;i<w-9;i+=16){
      const x=i+(j%2?2:-2);c.beginPath();c.moveTo(x,j-4);c.lineTo(x+3.7,j);c.lineTo(x,j+4);c.lineTo(x-3.7,j);c.closePath();c.stroke();
    }
  },{roughness:.83});
  roomPaint(a,'silk','salon-flocked-wall');roomPaint(a,'plaster','salon-ceiling');
}

function curvedFrame(a:Builder,radius:number,height:number,z:number,material:string,width:number){
  const points:Point3[]=[];
  for(let i=0;i<=26;i++){
    const angle=Math.PI-i*Math.PI/26;
    points.push([radius*Math.cos(angle),height+radius*.65*Math.sin(angle),z]);
  }
  ribbon(a,points,width,material,7);
}

function exhibitionAlcove(a:Builder){
  const span=1.97,h=4.51,mat='salon-aureole';
  const shape:Point2[]=[[-span,.66],[-span,h]];
  for(let i=1;i<=26;i++){const angle=Math.PI-i*Math.PI/26;shape.push([span*Math.cos(angle),h+span*.65*Math.sin(angle)]);}
  shape.push([span,.66]);
  solid(a,shape,.008,.077,mat);stageDressing(a);
  a.box(0,.283,-.015,4.11,.566,.273,wing.wood);
  a.box(0,.053,.023,4.18,.106,.327,wing.dark);
  for(const s of [-1,1]){
    const x=span*s;
    a.box(x,2.27,.112,.256,4.37,.19,wing.wood);
    a.box(x,.297,.158,.385,.47,.246,wing.dark);
    a.box(x,.548,.159,.401,.077,.258,wing.edge);
    a.box(x,.661,.144,.312,.134,.224,wing.wood);
    a.box(x+s*.107,2.57,.216,.029,3.83,.039,wing.metal);
    for(const dx of [-.057,.053])a.rod([x+dx,.782,.210],[x+dx,4.31,.210],.027,wing.dark,.027,7);
    for(const [y,w,d,m] of [[4.303,.31,.26,wing.dark],[4.414,.38,.281,wing.wood],[4.491,.397,.291,wing.edge]] as const)a.box(x,y,.145,w,.077,d,m);
    a.ball(x,4.615,.153,.154,.134,.109,wing.wood,9);
  }
  curvedFrame(a,span+.053,h,.094,wing.wood,.105);
  curvedFrame(a,span-.050,h,.151,wing.metal,.029);
  curvedFrame(a,span+.162,h,.102,wing.edge,.031);
  a.box(0,.618,.173,4.25,.125,.309,wing.wood);
  a.box(0,.704,.178,4.30,.040,.368,wing.edge);
  for(const [i,x] of [-1.45,-.49,.49,1.45].entries()){
    a.box(x,.342,.143,.869,.437,.068,wing.wood);
    a.box(x,.346,.189,.754,.333,.031,wing.dark);
    a.box(x,.346,.210,.646,.251,.020,i%2?'salon-satin':wing.wood);
  }
  const cy=h+span*.65+.19;
  a.ball(0,cy,.119,.226,.143,.069,wing.wood,12);
  for(const s of [-1,1]){
    const crown:Point2[]=[[s*.04,cy+.014],[s*.28,cy+.17],[s*.48,cy+.16],[s*.35,cy+.105],[s*.17,cy+.045],[s*.41,cy-.045],[s*.49,cy-.089],[s*.24,cy-.082]];
    solid(a,crown,.128,.041,wing.metal);
  }
}

function ovalPicture(a:Builder,x:number,y:number,mat:string){
  const segments=48,rx=.685,ry=.852;
  place(a,[x,y,-4.791],0,()=>{
    const profile=(points:Point2[],material:string)=>{
      const rim=new a.T.LatheGeometry(points.map(([r,d])=>new a.T.Vector2(r,d)),segments);
      a.mesh(rim,material,0,0,0,Math.PI/2,0,0,rx,1,ry);
    };
    a.box(0,0,.015,.48,.54,.058,wing.dark);
    const backing=new a.T.CylinderGeometry(1,.94,.047,segments);
    a.mesh(backing,wing.wood,0,0,.050,Math.PI/2,0,0,rx*.94,1,ry*.94);
    profile([[.925,.030],[1,.055],[1,.092],[.967,.121],[.947,.123]],wing.wood);
    profile([[.947,.123],[.934,.142],[.907,.147],[.894,.128]],wing.edge);
    profile([[.894,.128],[.867,.111],[.824,.103],[.812,.116]],wing.dark);
    profile([[.812,.116],[.798,.137],[.780,.134],[.767,.113],[.767,.080]],wing.metal);
    const canvas=new a.T.CircleGeometry(1,segments);
    const uv=canvas.getAttribute('uv');
    for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*.84,113/224+(uv.getY(i)-.5)*.875);
    a.mesh(canvas,mat,0,0,.093,0,0,0,rx*.78,ry*.78,1);
  });
}

function ceilingRibs(a:Builder){
  const band=4.565,roseX=.68,roseZ=.76;
  for(const [radius,material] of [[.77,wing.dark],[.69,wing.edge],[.44,wing.wood],[.37,wing.edge]] as const){
    a.torus(roseX,band-.031,roseZ,radius,.032,material,Math.PI/2);
  }
  for(let i=0;i<8;i++){
    const angle=i*tau/8,dx=Math.cos(angle),dz=Math.sin(angle),x=roseX+dx*.58,z=roseZ+dz*.58;
    a.box(x,band-.018,z,.19,.042,.051,wing.wood,0,-angle);
  }
  for(const s of [-1,1]){
    a.box(0,band,s*3.68,8.23,.108,.128,wing.wood);
    a.box(s*4.10,band,0,.126,.108,7.232,wing.wood);
    a.box(0,band-.026,s*3.615,8.059,.03,.021,wing.edge);
    a.box(s*4.04,band-.026,0,.021,.03,7.27,wing.edge);
  }
  overhead(a,[.68,1.08,.76],4);
}

function drinksStand(a:Builder,cards:boolean){
  a.lathe(0,0,0,[[.198,0],[.224,.017],[.248,.062],[.181,.124],[.098,.197],[.065,.248],[.059,.666],[.120,.751],[.212,.800]],wing.wood,14);
  a.cyl(0,.819,0,.43,.405,.070,wing.wood,20);
  a.cyl(0,.856,0,.423,.421,.018,wing.edge,20);
  a.cyl(0,.876,0,.403,.404,.022,wing.dark,20);
  if(cards){
    a.box(.159,.926,-.075,.167,.070,.234,'parchment',0,-.14);
    for(let i=0;i<4;i++)place(a,[-.208+i*.051,.893+i*.004,.061],-.37+i*.145,()=>{
      a.box(0,0,0,.143,.009,.209,'parchment');
      a.mesh(new a.T.PlaneGeometry(.131,.197),'salon-card-back',0,.006,0,-Math.PI/2);
    });
    return;
  }
  a.lathe(-.108,.89,-.086,[[.095,0],[.109,.028],[.126,.074],[.112,.20],[.047,.248],[.044,.293],[.057,.313],[.052,.335]],'salon-decanter',12);
  a.cyl(-.108,1.229,-.086,.037,.036,.055,wing.metal,9);a.ball(-.108,1.277,-.086,.054,.064,.054,'salon-stone',8);
  for(const [x,z] of [[.157,-.058],[.076,.184]]){
    a.lathe(x,.891,z,[[.069,0],[.068,.014],[.024,.031],[.016,.094],[.038,.117],[.068,.142],[.071,.175],[.065,.203]],'salon-decanter',12);
  }
}

function barrelOrgan(a:Builder){
  a.box(0,.805,0,1.70,1.125,.57,wing.wood);a.box(0,.260,0,1.82,.141,.659,wing.dark);
  a.box(0,1.385,.012,1.85,.102,.69,wing.wood);a.box(0,1.449,.022,1.79,.030,.636,wing.edge);
  for(const s of [-1,1]){
    const x=s*.402;a.box(x,.80,.308,.733,.845,.065,wing.dark);a.box(x,.80,.349,.640,.728,.027,wing.metal);
    a.box(x,.80,.374,.584,.677,.027,wing.shadow);
    for(let i=0;i<6;i++)for(const slope of [-1,1]){
      const cx=x+(i-2.5)*.089;
      a.rod([cx-slope*.023,.493,.392],[cx+slope*.023,1.108,.392],.008,slope<0?wing.wood:wing.metal,.008,6);
    }
    for(const z of [-.18,.19])a.lathe(s*.694,.012,z,[[.075,0],[.088,.064],[.054,.11],[.068,.149],[.087,.203]],wing.wood,9);
  }
  a.box(0,1.60,-.113,1.61,.369,.286,wing.wood);a.box(0,1.765,.043,1.67,.087,.072,wing.edge);
  for(let i=0;i<11;i++){
    const x=(i-5)*.136,height=1.24-.056*Math.abs(i-5)**1.37;
    a.cyl(x,1.79,.094,.043,.021,.32,wing.metal,10);
    a.cyl(x,1.82+height*.5,.085,.060,.057,height,'salon-decanter',12);
    a.box(x,1.982,.141,.065,.101,.012,wing.shadow);a.box(x,2.029,.153,.073,.018,.018,wing.edge,-.18);
    a.cyl(x,1.843+height,.085,.062,.063,.028,wing.metal,12);
    a.mesh(new a.T.CircleGeometry(.049,12),wing.shadow,x,1.858+height,.085,-Math.PI/2);
  }
  for(const s of [-1,1]){
    const x=s*.811;a.box(x,2.055,-.064,.118,1.42,.176,wing.wood);
    a.ball(x,2.809,-.055,.082,.153,.081,wing.edge,10);
    ribbon(a,[[x,2.71,-.06],[s*.61,2.82,-.06],[s*.37,3.00,-.06],[0,3.12,-.06]],.046,wing.wood,8);
  }
  a.ball(0,3.155,-.058,.101,.119,.055,wing.metal,10);
  a.rod([.825,1.18,.044],[.976,1.18,.044],.037,wing.metal,.038,10);
  a.rod([.978,1.18,.044],[.977,1.033,.130],.027,wing.edge,.032,8);a.rod([.977,1.033,.130],[1.129,1.033,.130],.037,wing.dark,.042,9);
}

export function buildParlour(a:Builder){
  place(a,[-.43,floor,-4.67],0,()=>exhibitionAlcove(a));
  ovalPicture(a,-3.56,-.273,'salon-sleeping-moon');
  ovalPicture(a,3.15,-.273,'salon-hollow-sun');
  const sconce=(x:number)=>{
    a.box(x,-2.04,-4.708,.223,.322,.183,wing.wood);
    wallLamp(a,[x,-1.68,-4.20]);
  };
  place(a,[0,0,0],Math.PI*.5,()=>sconce(2.75));
  sconce(2.94);
  const seatFloor=floor-.018;
  place(a,[-4.12,seatFloor,-1.76],Math.PI*.5,()=>upholsteredSeat(a,1.91));
  place(a,[3.72,floor-.012,-3.11],-Math.PI*.31,()=>barrelOrgan(a));
  place(a,[4.10,seatFloor,.67],-Math.PI*.53,()=>upholsteredSeat(a,1.32));
  place(a,[-4.07,seatFloor,1.33],Math.PI*.48,()=>upholsteredSeat(a,1.02));
  place(a,[3.90,floor,-.95],-.12,()=>drinksStand(a,true));
  place(a,[-3.76,floor,2.78],.32,()=>drinksStand(a,false));
  place(a,[-2.98,seatFloor,4.13],Math.PI*.96,()=>upholsteredSeat(a,1.69));
  const carpet=new a.T.BoxGeometry(4.54,.034,4.59);
  const normals=carpet.getAttribute('normal'),uv=carpet.getAttribute('uv');
  for(let i=0;i<uv.count;i++)if(normals.getY(i)<.5)uv.setXY(i,.018,.024);
  a.add(carpet,'salon-carpet',new a.T.Matrix4().makeTranslation(-.52,floor+.013,-1.27),true);
  roofSilk(a);ceilingRibs(a);
}
