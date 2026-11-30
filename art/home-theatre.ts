import {cartouche} from './insignia';
import type {Builder} from '../src/geometry';
import {buildAuditorium} from './theatre-auditorium';
import {theatreFloor as floor} from './theatre-walk';
import {random} from '../src/materials';
import {ellipse,finish,panel,patch,place,ribbon,roomPaint,solid,stroke,type Brush,type Point2} from './era-craft';

const velvet='stageVelvet',gold='stageGold',bronze='stageBronze',ebon='stageDark',rail='stageBraid';
const deck=floor+1.05,stageAxis=.35;

function silk(c:Brush,w:number,h:number){
  const r=random(6041);c.fillStyle='#593847';c.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=3){c.fillStyle=x%2?'#704353':'#61384a';c.globalAlpha=.5;c.fillRect(x,0,1,h)}c.globalAlpha=1;
  for(let j=0;j<8;j++)for(let i=-1;i<10;i++){
    const x=i*w/8+(j%2)*w/16,y=(j+.5)*h/8;
    c.save();c.translate(x,y);c.strokeStyle='#a36d6e';c.lineWidth=1.7;c.globalAlpha=.7;
    for(const s of [-1,1]){
      c.save();c.scale(s,1);c.beginPath();c.moveTo(0,22);c.bezierCurveTo(2,10,19,9,13,-3);c.bezierCurveTo(11,-9,4,-8,5,-3);c.stroke();
      c.beginPath();c.moveTo(0,13);c.bezierCurveTo(0,1,6,-11,1,-20);c.bezierCurveTo(13,-13,12,-3,0,7);c.stroke();c.restore();
    }
    c.fillStyle='#b28878';c.fillRect(-1,-25,2,3);c.restore();
  }
  c.fillStyle='rgba(22,14,27,.10)';for(let i=0;i<1300;i++)c.fillRect(r()*w,r()*h,r()*6+1,1);
}
function london(c:Brush,w:number,h:number){
  const r=random(328207);c.save();c.scale(w/900,h/610);
  const sky=c.createLinearGradient(0,0,0,505);sky.addColorStop(0,'#344769');sky.addColorStop(.35,'#697fa3');sky.addColorStop(.66,'#aa9fa4');sky.addColorStop(.84,'#e6bb98');sky.addColorStop(1,'#a997a0');c.fillStyle=sky;c.fillRect(0,0,900,610);
  for(let band=0;band<12;band++){
    const y=17+band*21+r()*13;
    for(let i=0;i<8;i++){
      const x=-120+r()*1050,len=75+r()*140;const cloud=c.createLinearGradient(x,y,x+len,y);
      cloud.addColorStop(0,'rgba(99,105,134,0)');cloud.addColorStop(.48,band<6?'rgba(78,86,115,.38)':'rgba(216,190,176,.38)');cloud.addColorStop(1,'rgba(119,125,149,0)');c.fillStyle=cloud;
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+len*.25,y-8,x+len*.32,y+6,x+len*.47,y-2);c.bezierCurveTo(x+len*.65,y-13,x+len*.85,y-2,x+len,y+2);c.bezierCurveTo(x+len*.77,y+4,x+len*.19,y+13,x,y);c.fill();
    }
  }
  for(let layer=0;layer<2;layer++){
    const baseline=346+layer*15;let x=-15;
    while(x<915){const ww=13+r()*34,high=18+r()*(layer?62:33),y=baseline-high;
      const col=layer?['#787485','#6c6e82','#84808e']:['#93909b','#9291a1','#a49a9f'];patch(c,[[x,baseline],[x,y+3],[x+ww*.24,y+3],[x+ww*.40,y-4],[x+ww*.83,y-4],[x+ww*.88,y+2],[x+ww,y+2],[x+ww,baseline]],col[Math.floor(r()*3)]);
      for(let chimney=0;chimney<2;chimney++){const a=x+r()*ww;c.fillRect(a,y-3-r()*10,3,11)}
      if(layer)for(let wy=y+9;wy<baseline-2;wy+=11)for(let wx=x+5;wx<x+ww-3;wx+=8){if(r()>.5){c.fillStyle=r()>.6?'#c4a991':'#95929b';c.fillRect(wx,wy,2.5,4)}}
      x+=ww;
    }
  }
  c.fillStyle='#64647c';c.fillRect(373,254,26,95);c.fillRect(370,251,32,6);c.fillRect(372,239,28,12);
  patch(c,[[370,240],[377,229],[386,199],[395,229],[402,240]],'#5a6077');
  for(const dx of [-12,-8,8,12]){c.fillStyle='#777385';c.fillRect(385+dx,262,2,76)}
  for(const dx of [-14,14]){patch(c,[[386+dx-2,241],[386+dx,219],[386+dx+2,241]],'#6f7084');c.fillRect(385+dx,220,1.4,28)}
  ellipse(c,386,244,5,5,'#c9af98');stroke(c,[[384,245],[386,244],[386,240]],'#737082',.9);stroke(c,[[386,202],[386,187]],'#686b80',2);
  patch(c,[[487,314],[487,298],[495,298],[497,290],[503,290],[505,281],[515,281],[517,290],[524,290],[527,298],[533,298],[533,314]],'#727284');
  ellipse(c,510,284,15,12,'#727284');c.fillStyle='#727284';c.fillRect(507,265,6,9);stroke(c,[[510,268],[510,258]],'#707085',2);
  const ground=c.createLinearGradient(0,355,0,610);ground.addColorStop(0,'#b7a39f');ground.addColorStop(.33,'#847f90');ground.addColorStop(1,'#4c5068');c.fillStyle=ground;c.fillRect(0,356,900,254);
  const horizon:Point2=[446,354];
  for(let i=0;i<500;i++){
    const y=365+r()**1.3*250,dist=(y-354)/260,x=r()*900,len=2+r()*(4+dist*19);
    c.fillStyle=r()<.48?'rgba(209,188,177,.33)':'rgba(53,57,78,.32)';c.fillRect(x,y,len,1+r()*dist*2);
  }
  c.fillStyle='#777584';c.fillRect(150,345,600,4);
  for(let i=0;i<17;i++){
    const x=143+i*37;c.beginPath();c.moveTo(x,349);c.lineTo(x+37,349);c.lineTo(x+37,365);c.lineTo(x+31,364);c.bezierCurveTo(x+29,350,x+9,350,x+6,364);c.lineTo(x,365);c.closePath();c.fillStyle='#777586';c.fill();
    c.fillStyle='#b0a0a0';c.fillRect(x+2,346,1,2);c.fillRect(x+18,345,1,3);
  }
  for(let j=0;j<13;j++){
    const y=363+Math.pow(j,1.73)*2.65;stroke(c,[[130-r()*35,y],[404+r()*70,y+.5],[767+r()*30,y]],'rgba(55,61,81,.22)',.45+j*.08);
  }
  for(const side of [-1,1]){
    for(let row=0;row<8;row++){const x=horizon[0]+side*(65+row*42),xx=horizon[0]+side*(row*98+110);stroke(c,[[x,365],[xx,610]],'rgba(68,64,78,.32)',1.4)}
    for(let i=0;i<6;i++){
      const x=horizon[0]+side*(22+i*61),y=364+i*i*3.5,s=.12+i*.15;
      c.fillStyle='#50516a';c.fillRect(x-2*s,y-92*s,4*s,92*s);patch(c,[[x-6*s,y-92*s],[x+6*s,y-92*s],[x+9*s,y-114*s],[x-9*s,y-114*s]],'#e6b77e');stroke(c,[[x-12*s,y-114*s],[x,y-123*s],[x+12*s,y-114*s]],'#4b5063',3*s);
      const glow=c.createRadialGradient(x,y-102*s,.1,x,y-102*s,17*s);glow.addColorStop(0,'rgba(250,209,149,.62)');glow.addColorStop(1,'rgba(247,192,145,0)');c.fillStyle=glow;c.fillRect(x-18*s,y-120*s,36*s,36*s);
      for(let j=0;j<10;j++){c.fillStyle='rgba(246,197,135,.38)';const py=y+5+j*4*s;c.fillRect(x-(5+r()*6)*s,py,(4+r()*16)*s,1.8*s)}
    }
  }
  for(let i=0;i<230;i++){const x=r()*900,y=r()*610;stroke(c,[[x,y],[x-3,y+7+r()*7]],'rgba(224,223,226,.12)',.7)}
  for(let y=0;y<610;y+=4){c.fillStyle='rgba(66,52,66,.04)';c.fillRect(0,y,900,1)}c.restore();
}
function stageStones(c:Brush,w:number,h:number){
  const r=random(507);c.fillStyle='#514653';c.fillRect(0,0,w,h);
  for(let j=0;j<20;j++)for(let i=-1;i<13;i++){
    const bw=w/12,bh=h/19,x=(i+(j%2)*.5)*bw,y=j*bh;
    const v=64+Math.floor(r()*35);c.fillStyle='rgb('+v+','+(v-1)+','+(v+11)+')';c.fillRect(x+1,y+1,bw-2,bh-2);
    stroke(c,[[x+3,y+bh-2],[x+2,y+3],[x+bw-4,y+2]],'rgba(195,187,189,.23)',1);if(r()>.73)stroke(c,[[x+3,y+bh*.5],[x+bw*.7,y+bh*.47]],'rgba(220,185,149,.37)',1.4);
  }
}
function streetFront(c:Brush,w:number,h:number,brick:boolean){
  const r=random(brick?4991:9812);c.save();c.scale(w/150,h/245);
  c.fillStyle=brick?'#815d58':'#8d8290';c.fillRect(0,0,150,245);
  for(let j=0;j<37;j++)for(let i=-1;i<15;i++){
    const x=i*13+(j%2)*6.5,y=j*7,shade=r();c.fillStyle=shade<.4?'rgba(213,190,170,.12)':'rgba(47,42,55,.11)';c.fillRect(x,y,12,5.8);
  }
  for(let row=0;row<3;row++)for(let col=0;col<3;col++){
    const x=13+col*46,y=23+row*54;const warm=(col+row+(brick?1:0))%4===0;
    c.fillStyle=brick?'#382f3d':'#494553';c.fillRect(x-3,y-3,27,40);c.fillStyle=warm?'#d9aa72':brick?'#655969':'#686d83';c.fillRect(x,y,20,32);
    c.fillStyle=warm?'#f1cb91':'#8791a0';c.fillRect(x+2,y+2,7,10);c.fillStyle=brick?'#4d424a':'#5b5663';c.fillRect(x+9,y,2,34);c.fillRect(x,y+13,20,2);
    c.fillStyle=brick?'#bf9585':'#bdb0b1';c.fillRect(x-5,y+32,32,3);c.fillRect(x-4,y-5,29,3);
  }
  for(const y of [10,15,181,188,237]){c.fillStyle='#594d57';c.fillRect(0,y,150,3);c.fillStyle='#b7a29b';c.fillRect(0,y-1,150,1)}
  c.fillStyle='#423d4b';c.fillRect(14,197,45,44);c.fillRect(83,198,55,34);c.fillStyle=brick?'#a77d66':'#a5949a';c.fillRect(19,202,34,27);c.fillRect(88,201,44,22);c.restore();
}
function seatVelvet(c:Brush,w:number,h:number){
  c.fillStyle='#872f49';c.fillRect(0,0,w,h);const r=random(971);
  for(let i=0;i<4000;i++){c.fillStyle=i%3?'rgba(253,163,134,.11)':'rgba(46,19,49,.24)';c.fillRect(r()*w,r()*h,1.7,r()*3+.6)}
  for(let y=0;y<h;y+=3){c.fillStyle='rgba(220,156,130,.07)';c.fillRect(0,y,w,1)}
}
function circleFrieze(c:Brush,w:number,h:number){
  c.save();c.scale(w/440,h/76);
  c.fillStyle='#612e41';c.fillRect(0,0,440,76);
  for(const y of [4,9,66,71]){
    c.fillStyle=y===9||y===66?'#97704f':'#c2a278';c.fillRect(0,y,440,1.7);
  }
  for(let i=-1;i<9;i++){
    const x=i*55+27.5;
    c.strokeStyle='#bc956a';c.lineWidth=1.45;
    for(const direction of [-1,1]){
      c.save();c.translate(x,38);c.scale(direction,1);c.beginPath();
      c.moveTo(0,-16);c.bezierCurveTo(8,-15,6,-4,15,-2);c.bezierCurveTo(27,0,27,-11,21,-11);c.bezierCurveTo(17,-11,17,-6,20,-6);c.stroke();
      c.beginPath();c.moveTo(0,15);c.bezierCurveTo(4,10,9,7,17,7);c.bezierCurveTo(20,7,25,13,27,12);c.stroke();c.restore();
    }
    patch(c,[[x,22],[x+6,35],[x,44],[x-6,35]],'#9a784e');
    ellipse(c,x,35,2,5,'#d3ad75');ellipse(c,x,52,2.3,2,'#c39d70');
  }
  c.restore();
}
function maskCameo(c:Brush,x:number,y:number,size:number){
  c.save();c.translate(x,y);c.scale(size,size);
  const face=()=>{
    c.beginPath();c.moveTo(-.65,-.55);c.bezierCurveTo(-.61,-.89,.39,-1.0,.63,-.58);
    c.bezierCurveTo(.74,-.14,.51,.54,.17,.79);c.quadraticCurveTo(.04,.92,-.13,.80);
    c.bezierCurveTo(-.49,.57,-.76,-.02,-.65,-.55);c.closePath();
  };
  face();c.fillStyle='#e7cda2';c.fill();c.save();c.clip();
  c.fillStyle='#a54f54';c.beginPath();c.moveTo(-.92,-1);c.lineTo(.22,-1);c.quadraticCurveTo(-.19,-.37,.025,-.02);c.quadraticCurveTo(.20,.15,-.07,.27);c.lineTo(.03,.94);c.lineTo(-1,.94);c.closePath();c.fill();
  patch(c,[[-.48,-.26],[-.34,-.61],[-.15,-.23],[-.30,.16]],'#392e41');
  patch(c,[[.19,.13],[.28,-.14],[.44,.09],[.34,.36]],'#5f5261');
  for(const hand of [-1,1]){
    c.save();c.scale(hand,1);c.fillStyle='#2e2634';c.beginPath();c.moveTo(.10,-.17);c.quadraticCurveTo(.28,-.38,.53,-.27);c.quadraticCurveTo(.37,-.10,.10,-.17);c.fill();c.restore();
  }
  c.strokeStyle='#452d37';c.lineWidth=.052;c.lineCap='round';c.beginPath();c.moveTo(-.34,.33);c.quadraticCurveTo(-.12,.58,.10,.42);c.quadraticCurveTo(.21,.32,.33,.39);c.stroke();
  c.restore();face();c.strokeStyle='#76523e';c.lineWidth=.047;c.stroke();c.restore();
}
function playbill(c:Brush,w:number,h:number){
  c.save();c.scale(w/150,h/210);c.fillStyle='#d2b58e';c.fillRect(0,0,150,210);c.strokeStyle='#57404b';c.lineWidth=3;c.strokeRect(7,7,136,196);c.lineWidth=1;c.strokeRect(12,12,126,186);
  c.fillStyle='#673c48';c.font='bold 16px Georgia';cartouche(c,'THE LYRIC',75,38);
  ellipse(c,75,106,47,58,'#655263');ellipse(c,75,106,44,55,'#393445');
  for(let i=-2;i<=2;i++)patch(c,[[75+i*10,134],[80+i*9,142],[75+i*7,152],[70+i*9,142]],i%2?'#aa645f':'#dbbd8b');
  maskCameo(c,75,99,42);
  c.fillStyle='#673c48';c.font='12px Georgia';cartouche(c,'VESPER HOUSE',75,180);c.restore();
}
export function theatreSurfaces(a:Builder){
  finish(a,ebon,'#413442',.1,.63);finish(a,bronze,'#9a684b',.49,.42);finish(a,gold,'#d8a967',.59,.34);finish(a,rail,'#dab77b',.28,.51);
  finish(a,'stageWing','#303044',.05,.95);finish(a,'stageNight','#4e5873',.1,.73);finish(a,'stageStone','#aaa3a7');finish(a,'stageMasonry','#8b7781');finish(a,'stageLamp','#ffe2a2',0,.40,.94);finish(a,'stagePipe','#51434c',.56,.53);
  a.canvasMat(velvet,220,220,seatVelvet,{roughness:.99});a.canvasMat('stageWall',360,352,silk,{roughness:.91});a.canvasMat('stageScenery',800,568,london,{roughness:.94}).userData.glow=.33;
  a.canvasMat('stageTown1',206,300,(c,w,h)=>streetFront(c,w,h,false));a.canvasMat('stageTown2',206,300,(c,w,h)=>streetFront(c,w,h,true));
  a.canvasMat('stageCobbles',220,240,stageStones,{roughness:.78});
  a.canvasMat('circleFascia',440,76,circleFrieze,{roughness:.80});
  a.canvasMat('stageMask',160,160,(c,w,h)=>{c.fillStyle='#52323e';c.fillRect(0,0,w,h);maskCameo(c,w/2,h*.51,h*.51);},{roughness:.50,metalness:.11});
  a.canvasMat('stagePoster',186,260,playbill);roomPaint(a,'silk','stageWall');roomPaint(a,'plaster','stageStone');roomPaint(a,'plasterDark','stageMasonry');
}

function arch(a:Builder,radius:number,rise:number,base:number,band:number,z:number,depth:number,mat:string){
  const outer:Point2[]=[],inner:Point2[]=[];
  for(let i=0;i<=36;i++){const angle=i*Math.PI/36;outer.push([(radius+band)*Math.cos(angle),base+(rise+band)*Math.sin(angle)]);inner.unshift([radius*Math.cos(angle),base+rise*Math.sin(angle)])}
  solid(a,[...outer,...inner],z,depth,mat);
}
function proscenium(a:Builder){
  place(a,[stageAxis,0,0],0,()=>{
    for(const side of [-1,1]){
      const x=side*3.11,outer=side*(4.66-side*stageAxis),wingWidth=Math.abs(outer-x);
      a.box((outer+x)/2,-.94,-2.16,wingWidth,5.58,.27,'stageWall');
      a.box(x,-.95,-1.99,.53,5.70,.28,ebon);
      a.box(x,-1.02,-1.84,.39,5.63,.16,'woodgrain');
      for(const dx of [-.112,0,.112])a.cyl(x+dx,-1.11,-1.737,.033,.044,4.63,gold,8);
      for(const [y,w,h,depth,m] of [[deck+.12,.72,.24,.38,bronze],[deck+.31,.58,.13,.32,gold],[deck+.56,.55,.36,.29,'panelwood'],[deck+.77,.57,.075,.35,gold],[1.31,.60,.10,.31,gold],[1.51,.73,.20,.37,bronze],[1.67,.84,.12,.41,gold]] as [number,number,number,number,string][])a.box(x,y,-1.97,w,h,depth,m);
      for(const dx of [-.17,.17])a.torus(x+dx,1.51,-1.733,.087,.022,gold);
      const wingX=(x+outer)/2;
      for(const y of [-2.86,-1.52,-.33]){
        const width=Math.max(.31,wingWidth-.43);
        a.box(wingX,y,-2.00,width,1.02,.055,bronze);a.box(wingX,y,-1.959,width-.075,.925,.039,'stageWall');
      }
    }
    arch(a,2.92,1.12,.81,.31,-2.15,.29,ebon);
    arch(a,2.88,1.07,.81,.083,-1.86,.11,gold);
    arch(a,3.025,1.19,.83,.091,-1.872,.10,bronze);
    for(let i=0;i<17;i++){
      const t=.08+(Math.PI-.16)*i/16,x=3.055*Math.cos(t),y=.84+1.32*Math.sin(t);
      if(!a.grid.onCut(stageAxis+x,.064)&&!a.grid.onCut(y,.064))a.ball(x,y,-1.749,.048,.041,.032,gold,7);
    }
    for(let i=-2;i<=2;i++){
      const x=i*1.10,r=.629,pts:Point2[]=[];
      for(let j=0;j<=16;j++){
        const u=j/16,xx=x+(u-.5)*r*2;
        pts.push([xx,1.32+.47*(1-(xx/3.1)**2)-.32*Math.sin(Math.PI*u)]);
      }
      const top=1.85+.19*(1-(x/3.1)**2),foldDepth=Math.abs(i)%2*-.026;
      solid(a,[[x-r,top],[x+r,top],...pts.slice().reverse()],-2.09+foldDepth,.083,velvet);
      const hem=new a.T.CatmullRomCurve3(pts.map(([xx,y])=>new a.T.Vector3(xx,y,-1.996+foldDepth)));
      a.add(new a.T.TubeGeometry(hem,16,.027,6,false),rail,new a.T.Matrix4(),true);
      for(const j of [4,8,12]){
        const [px,py]=pts[j];
        if(!a.grid.onCut(stageAxis+px,.037)&&!a.grid.onCut(py-.06,.065))a.lathe(px,py-.099,-1.99+foldDepth,[[.021,0],[.029,.012],[.013,.061],[.012,.092]],bronze,6);
      }
    }
    place(a,[0,.33,0],0,()=>{
      const crest:Point2[]=[[-.50,2.21],[-.62,2.39],[-.37,2.35],[-.43,2.66],[-.17,2.52],[0,2.80],[.17,2.52],[.43,2.66],[.37,2.35],[.62,2.39],[.50,2.21],[0,2.07]];
      solid(a,crest,-1.92,.14,gold);a.ball(0,2.42,-1.727,.229,.266,.083,bronze,14);
      const cameo=new a.T.CircleGeometry(1,32);cameo.scale(.208,.244,1);a.mesh(cameo,'stageMask',0,2.42,-1.640);
      for(const side of [-1,1])ribbon(a,[[side*.24,2.24,-1.78],[side*.60,2.15,-1.77],[side*.91,2.21,-1.78],[side*1.22,2.13,-1.80]],.029,gold);
    });
  });
}
function scenicHouse(a:Builder,x:number,y:number,z:number,w:number,h:number,kind:string){
  a.box(x,y+h/2,z,w,h,.18,'stageNight');panel(a,x,y+h/2,z+.096,w,h,kind);
  solid(a,[[x-w*.55,y+h],[x-w*.45,y+h+.07],[x-w*.21,y+h+.57],[x+w*.35,y+h+.42],[x+w*.53,y+h]],z-.12,.24,'stageNight');
  for(const d of [-.24,.25]){
    a.box(x+w*d,y+h+.49,z,.16,.51,.21,'stageMasonry');a.box(x+w*d,y+h+.75,z,.21,.064,.24,'stageStone');
  }
  a.box(x,y+h+.014,z+.101,w*1.048,.065,.092,'stageStone');
}
function streetLamp(a:Builder,x:number,y:number,z:number,h:number){
  a.lathe(x,y,z,[[.23,0],[.24,.075],[.17,.12],[.15,.25],[.09,.36],[.071,.41],[.059,h*.76],[.10,h*.79],[.09,h*.81],[.14,h*.82]],'stagePipe',10);
  const head=y+h*.82,top=y+h;const g=a.cyl(x,(head+top)/2,z,.173,.110,top-head,'stageLamp',4);g.rotateY(Math.PI/4);
  for(const dx of [-1,1])for(const dz of [-1,1])a.rod([x+dx*.081,head,z+dz*.081],[x+dx*.129,top,z+dz*.129],.019,'stagePipe',.016,5);
  a.cyl(x,top+.031,z,.161,.19,.063,'stagePipe',4,0,Math.PI/4);a.cyl(x,top+.105,z,.045,.19,.126,'stagePipe',4,0,Math.PI/4);a.ball(x,top+.19,z,.029,.073,.029,gold,8);
}
function hansom(a:Builder){
  place(a,[-.29,deck+.021,-3.65],-.17,()=>{
    const body:Point2[]=[[-.83,.43],[-.86,.65],[-.76,.68],[-.80,1.01],[-.85,1.06],[-.83,1.13],[-.28,1.13],[-.23,1.00],[-.30,.97],[-.26,.65],[-.05,.62],[-.02,.71],[.12,.71],[.19,.64],[.11,.44],[-.18,.39],[-.65,.39]];
    solid(a,body,-.11,.22,'stagePipe');solid(a,[[-.72,.72],[-.74,1.00],[-.54,1.00],[-.52,.74]],.113,.012,'stageStone');solid(a,[[-.48,.74],[-.50,1.00],[-.33,.99],[-.32,.75]],.113,.012,'stageNight');
    a.rod([-.85,1.10,.13],[-.27,1.10,.13],.021,bronze);a.rod([-.79,.61,.138],[-.24,.61,.138],.014,bronze);
    for(const x of [-.64,.02])for(const z of [-.14,.14]){
      const r=x<0?.25:.194;a.torus(x,r,z,r,.025,'stagePipe');a.cyl(x,r,z,.045,.045,.05,bronze,8,Math.PI/2);
      for(let i=0;i<5;i++){const t=i*Math.PI/5;a.rod([x+r*Math.cos(t),r+r*Math.sin(t),z],[x-r*Math.cos(t),r-r*Math.sin(t),z],.011,bronze,undefined,5)}
    }
    const horse:Point2[]=[[.48,.55],[.42,.65],[.37,.69],[.34,.48],[.27,.42],[.26,.58],[.30,.79],[.45,.88],[.72,.86],[.84,.90],[.98,1.03],[1.04,1.16],[1.06,1.25],[1.10,1.13],[1.20,1.16],[1.23,1.21],[1.24,1.12],[1.33,1.05],[1.36,.99],[1.32,.96],[1.19,1.00],[1.12,1.02],[1.05,.86],[1.02,.70],[.94,.63],[.92,.47],[1.03,.18],[1.11,.08],[1.10,.04],[1.00,.05],[.91,.17],[.84,.43],[.83,.60],[.76,.58],[.72,.45],[.76,.29],[.72,.09],[.65,.04],[.63,.08],[.68,.29],[.63,.43],[.61,.59],[.51,.60],[.43,.43],[.35,.36],[.30,.13],[.28,.06],[.20,.05],[.20,.10],[.27,.37],[.33,.48]];
    solid(a,horse,-.046,.09,'stageNight');ribbon(a,[[1.32,1.00,.054],[1.15,1.10,.054],[1.06,.99,.054],[.85,.81,.055],[.28,.80,.11],[.10,.75,.14]],.012,bronze,5);
    a.rod([.03,.44,.12],[.81,.68,.12],.022,'stagePipe',undefined,6);
    a.ball(.04,.93,.02,.066,.081,.060,'stagePipe',8);a.cyl(.04,1.009,.02,.073,.066,.051,ebon,8);a.cyl(.04,.987,.02,.088,.088,.020,ebon,8);
    solid(a,[[-.066,.71],[-.045,.87],[.052,.88],[.105,.83],[.17,.81],[.185,.83],[.19,.78],[.10,.76],[.08,.67]],-.035,.086,'stagePipe');
  });
}
function londonSet(a:Builder){
  a.box(.12,-.39,-4.605,7.56,6.69,.12,'stageWing');panel(a,.12,-.39,-4.536,7.50,6.60,'stageScenery');
  a.box(.12,3.58,-4.62,7.60,1.30,.10,'stageWing');
  a.mesh(new a.T.PlaneGeometry(5.55,2.30),'stageCobbles',.21,deck+.028,-3.35,-Math.PI/2);
  for(const x of [-3.70,3.91])a.box(x,-.79,-3.45,.11,5.88,2.45,'stageWing');
  scenicHouse(a,-1.71,deck,-3.98,1.09,2.63,'stageTown1');
  scenicHouse(a,2.12,deck,-4.09,1.14,3.04,'stageTown1');
  scenicHouse(a,-2.81,deck,-3.18,1.24,3.26,'stageTown2');
  scenicHouse(a,3.08,deck,-3.24,1.17,3.48,'stageTown2');
  streetLamp(a,-1.15,deck,-2.77,2.06);streetLamp(a,1.72,deck,-3.31,1.55);hansom(a);
  for(const x of [-2.07,2.80]){
    for(const off of [-.39,-.13,.13,.39])a.lathe(x+off,deck,-2.73,[[.044,0],[.039,.06],[.026,.11],[.024,.41],[.040,.46],[.020,.51]],'stagePipe',7);
    a.rod([x-.43,deck+.39,-2.73],[x+.43,deck+.39,-2.73],.024,'stagePipe');
  }
}
function stageFloor(a:Builder){
  const front=-1.57,back=-4.70,width=9.23;
  a.box(0,(floor+deck)/2,(front+back)/2,width,deck-floor,front-back,'panelwood');
  a.box(0,deck-.042,(front+back)/2,width+.035,.12,front-back+.035,'woodgrain');
  for(let i=-8;i<=8;i++){
    const x=i*.514;
    a.box(x,deck-.54,front+.075,.46,.65,.08,'walnut');
    a.box(x,deck-.54,front+.124,.37,.52,.038,'stageWall');
  }
  a.box(0,deck-.13,front+.14,width+.026,.10,.16,bronze);
  a.box(0,deck-.035,front+.145,width+.04,.045,.19,gold);
  for(const x of [-3.83,4.00])for(let j=0;j<5;j++){
    const top=floor+.175*(j+1),z=front+.14+(4-j)*.265;
    a.box(x,(floor+top)/2,z,1.10,top-floor,.265,'woodgrain');
    a.box(x,top+.005,z+.122,1.12,.022,.049,bronze);
  }
  for(const x of [-2.89,-2.07,-1.29,-.50,.35,1.14,1.96,2.80,3.55]){
    a.cyl(x,deck+.067,-1.64,.110,.136,.13,'stagePipe',10);
    a.cyl(x,deck+.21,-1.64,.139,.083,.23,bronze,10,-.25);
    a.ball(x,deck+.325,-1.674,.104,.056,.100,'stageLamp',9);a.box(x,deck+.15,-1.515,.278,.209,.061,'stagePipe',-.17);
  }
}
function flyGallery(a:Builder){
  const high=3.22;
  for(const z of [-4.23,-3.03,-2.07]){
    a.box(0,high+.24,z,8.91,.14,.14,'stagePipe');
    for(const s of [-1,1]){a.box(s*4.22,high-.29,z,.14,1.02,.14,'woodgrain');a.rod([s*4.22,high-.56,z],[s*3.60,high+.13,z],.057,bronze,undefined,7);}
  }
  for(const x of [-2.79,.35,3.51,3.90,4.22]){
    a.torus(x,high,-2.30,.115,.028,bronze);a.cyl(x,high,-2.30,.091,.091,.072,'stagePipe',10,Math.PI/2);
  }
  for(const y of [high+.059,high+.104])a.rod([-2.80,y,-2.30],[4.0,y,-2.30],.014,rail,undefined,6);
  for(const x of [-2.79,3.51])a.rod([x,high,-2.30],[x,1.80,-2.30],.017,rail,undefined,6);
  for(const x of [3.90,4.22])a.rod([x,deck+.19,-2.73],[x,high,-2.73],.027,'stagePipe',undefined,6);
  a.rod([4.05,deck+.36,-2.72],[4.05,high+.04,-2.72],.025,rail,undefined,7);
  for(let i=0;i<6;i++){a.box(4.05,-2.12+i*.096,-2.72,.42,.079,.30,ebon);a.box(4.05,-2.12+i*.096,-2.56,.30,.015,.023,bronze);}
  for(const x of [3.93,4.17])a.rod([x,-2.25,-2.68],[x,-1.47,-2.68],.021,gold);
  for(const x of [3.78,4.39])a.box(x,.12,-2.96,.071,7.50,.083,'woodgrain');
  for(let i=0;i<18;i++)a.rod([3.78,deck+.10+i*.41,-2.93],[4.39,deck+.10+i*.41,-2.93],.027,bronze,undefined,7);
  a.box(0,3.84,-3.07,8.97,.12,.39,'woodgrain');
}
export function buildTheatre(a:Builder){
  stageFloor(a);londonSet(a);proscenium(a);flyGallery(a);buildAuditorium(a);
}
