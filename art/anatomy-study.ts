import type {Builder} from '../src/geometry';
import {random} from '../src/materials';
import {finish,place,ribbon,roomPaint,solid,tau,type Brush,type Point2,type Point3} from './era-craft';
import {benchCollection,mapChest,readingTable,smallStool,teachingCase} from './anatomy-furnishings';

const floor=-5.985,wood='anWalnut',dark='anEbony',brass='anGold',iron='anIron',edge='anFrame',plaster='anCornice';
const umber='#66483f',paleInk='#a28169',charcoal='#594645';
const plateWidth=256,plateHeight=334;
type Four=readonly [number,number,number,number];
function inkCurve(c:Brush,p:Point2[],ink:string,width=1){
  c.strokeStyle=ink;c.lineWidth=width;c.beginPath();c.moveTo(...p[0]);
  for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.stroke();
}
function oval(c:Brush,x:number,y:number,rx:number,ry:number,a:number,ink:string,fill=false){
  c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);
  if(fill){c.fillStyle=ink;c.fill();}else{c.strokeStyle=ink;c.stroke();}
}
function tiledFloor(c:Brush,w:number,h:number){
  const rng=random(60112),step=w/12,bevel=step*.18,colors=['#b49a8c','#b19586','#baa18e','#b9a293','#ac9287'];
  c.fillStyle='#665459';c.fillRect(0,0,w,h);
  for(let j=0;j<12;j++)for(let i=0;i<12;i++){
    const x=i*step+1,y=j*step+1,s=step-2,b=bevel;
    c.beginPath();c.moveTo(x+b,y);c.lineTo(x+s-b,y);c.lineTo(x+s,y+b);c.lineTo(x+s,y+s-b);c.lineTo(x+s-b,y+s);c.lineTo(x+b,y+s);c.lineTo(x,y+s-b);c.lineTo(x,y+b);c.closePath();
    c.fillStyle=colors[Math.floor(rng()*colors.length)];c.fill();
    c.strokeStyle='rgba(219,193,160,.60)';c.lineWidth=.8;c.stroke();
    const rad=b*.91;c.beginPath();c.moveTo(x-1,y-rad);c.lineTo(x-1+rad,y-1);c.lineTo(x-1,y-1+rad);c.lineTo(x-1-rad,y-1);c.closePath();c.fillStyle=(i+j)%2?'#625364':'#805856';c.fill();
    for(let k=0;k<25;k++){c.fillStyle=k%3?'rgba(77,53,56,.12)':'rgba(245,221,180,.19)';c.fillRect(x+3+rng()*(s-6),y+3+rng()*(s-6),rng()*1.7+.3,.7);}
  }
}
function maroonLinen(c:Brush,w:number,h:number){
  c.fillStyle='#965e5d';c.fillRect(0,0,w,h);
  const rng=random(60632);
  for(let k=0;k<370;k++){const x=rng()*w,y=rng()*h;c.fillStyle=k%3?'rgba(238,196,166,.074)':'rgba(52,36,46,.14)';c.fillRect(x,y,2+rng()*10,1);}
  const pitch=w/13;
  for(let i=0;i<13;i++){
    const x=pitch*(i+.5);c.fillStyle='#9d6965';c.fillRect(x-1.6,0,3,h);
    c.fillStyle='rgba(84,51,57,.32)';c.fillRect(x+2,0,1,h);
    for(let j=-1;j<12;j++){
      const y=(j+(i%2)*.5)*h/10,r=4.2;
      c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.56,y);c.lineTo(x,y+r);c.lineTo(x-r*.56,y);c.closePath();c.fillStyle='#ad7970';c.fill();
      c.fillStyle='#845356';c.fillRect(x-.6,y-.6,1.2,1.2);
    }
  }
}
function backcloth(c:Brush,w:number,h:number){
  c.fillStyle='#68505a';c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=4){c.fillStyle='rgba(232,205,161,.040)';c.fillRect(0,y,w,1);}
  for(let x=0;x<w;x+=5){c.fillStyle='rgba(50,33,50,.095)';c.fillRect(x,0,1,h);}
}
function woodGrain(c:Brush,w:number,h:number){
  const rng=random(75408);c.fillStyle='#5b3833';c.fillRect(0,0,w,h);
  for(let i=0;i<160;i++){
    const y=rng()*h,amp=.6+2.1*rng();
    c.beginPath();c.moveTo(-5,y);c.bezierCurveTo(w*.10,y-amp,w*.35,y+amp,w*.54,y);c.bezierCurveTo(w*.60,y-amp,w*.81,y+amp,w+4,y);
    c.strokeStyle=i%7===0?'rgba(47,35,39,.47)':i%4?'rgba(188,117,82,.19)':'rgba(224,165,106,.22)';c.lineWidth=rng()*.9+.38;c.stroke();
  }
}
function folioPaper(c:Brush,w:number,h:number){
  const tone=c.createLinearGradient(0,0,w,h);tone.addColorStop(0,'#e6d3ac');tone.addColorStop(.52,'#efe0c0');tone.addColorStop(1,'#c7ab87');
  c.fillStyle=tone;c.fillRect(0,0,w,h);
  const rng=random(8023);
  for(let i=0;i<1350;i++){
    c.fillStyle=i%4?'rgba(103,73,60,.11)':'rgba(255,245,221,.32)';
    c.fillRect(rng()*w,rng()*h,.5+rng()*1.5,.6);
  }
  for(const [gap,ink] of [[9,'#ad8e73'],[12,'#bfa78d']] as const){c.strokeStyle=ink;c.lineWidth=.85;c.strokeRect(gap,gap,w-2*gap,h-2*gap);}
  c.lineCap='round';c.lineJoin='round';
}
function drawRibs(c:Brush){
  c.save();c.translate(128,38);
  c.strokeStyle=paleInk;c.lineWidth=1.1;
  for(const s of [-1,1]){
    for(let k=0;k<11;k++){
      const startY=k*11+4,endY=28+k*12,lateral=41+32*Math.sin((k+1)*Math.PI/13);
      c.beginPath();c.moveTo(s*6,startY);c.bezierCurveTo(s*(lateral*.55),startY-7,s*(lateral*.86),startY-1,s*lateral,startY+16);
      c.bezierCurveTo(s*(lateral+11),startY+38,s*(lateral*.83),endY+21,s*(k<7?6:10+(k-7)*13),endY);
      c.strokeStyle=umber;c.lineWidth=3.4-k*.10;c.stroke();
      c.strokeStyle='#d3ad83';c.lineWidth=1.35;c.stroke();
      for(let i=0;i<5;i++){const xx=(lateral-16+i*3.1)*(s),yy=startY+5+i*1.6;inkCurve(c,[[xx,yy],[xx+s*2,yy+3]],paleInk,.7);}
    }
    c.beginPath();c.moveTo(s*4,7);c.bezierCurveTo(s*25,-4,s*37,12,s*56,-4);c.bezierCurveTo(s*75,-17,s*96,-11,s*99,0);c.strokeStyle=umber;c.lineWidth=3;c.stroke();
    c.beginPath();c.moveTo(s*6,105);c.bezierCurveTo(s*24,125,s*42,150,s*65,162);c.strokeStyle='#925f53';c.lineWidth=2;c.stroke();
  }
  for(let k=0;k<19;k++){const yy=3+k*10,rx=3.8+k*.05;oval(c,0,yy,rx,3.15,0,'#b89b7c',true);c.lineWidth=.7;oval(c,0,yy,rx,3.15,0,umber);}
  c.beginPath();c.moveTo(-5,18);c.lineTo(0,13);c.lineTo(6,18);c.lineTo(4,84);c.lineTo(0,92);c.lineTo(-3,84);c.closePath();c.fillStyle='#d5b893';c.fill();c.strokeStyle=umber;c.lineWidth=1;c.stroke();
  for(const side of [-1,1]){
    c.beginPath();c.moveTo(side*7,213);c.bezierCurveTo(side*28,206,side*28,186,side*52,180);c.bezierCurveTo(side*74,178,side*77,205,side*68,226);
    c.bezierCurveTo(side*60,241,side*42,242,side*34,255);c.bezierCurveTo(side*15,258,side*13,241,side*6,237);c.closePath();
    c.fillStyle='#d3b490';c.fill();c.strokeStyle=umber;c.lineWidth=1.7;c.stroke();
    oval(c,side*31,238,10,14,side*.55,umber);
    for(let k=0;k<9;k++)inkCurve(c,[[side*(54+k*1.25),186+k*.6],[side*(34+k*1.75),211+k*.7]],paleInk,.71);
  }
  for(let k=0;k<4;k++){const yy=29+k*44;inkCurve(c,[[k%2?60:-60,yy],[k%2?82:-82,yy-7],[k%2?96:-96,yy-7]],'#8f7569',.63);}
  c.restore();
}
function drawHand(c:Brush){
  const joints:Point2[][]=[
    [[96,244],[67,213],[55,188],[44,167]],
    [[112,238],[87,157],[79,128],[74,94],[72,75]],
    [[127,238],[117,147],[117,107],[115,68],[116,44]],
    [[142,243],[143,155],[153,119],[158,84],[160,61]],
    [[156,247],[170,173],[182,147],[190,120],[194,103]]
  ];
  function longBone(x:number,y:number,u:number,v:number,rad:number){
    const phi=Math.atan2(v-y,u-x),len=Math.hypot(u-x,v-y);
    c.save();c.translate(x,y);c.rotate(phi);
    c.beginPath();c.moveTo(0,-rad*.65);c.bezierCurveTo(rad*1.2,-rad*1.35,rad*2,-rad*.86,rad*3,-rad*.55);
    c.bezierCurveTo(len*.45,-rad*.32,len*.76,-rad*.48,len-rad*2,-rad*.65);
    c.bezierCurveTo(len-rad,-rad*1.18,len,-rad*.88,len,-rad*.35);c.quadraticCurveTo(len+rad*.53,0,len,rad*.60);
    c.bezierCurveTo(len-rad,rad*1.15,len-rad*1.8,rad*.72,len-rad*2.8,rad*.58);
    c.bezierCurveTo(len*.62,rad*.26,len*.26,rad*.45,rad*2.4,rad*.72);c.quadraticCurveTo(-rad*.63,rad*1.22,0,-rad*.65);c.closePath();
    c.fillStyle='#dbc19a';c.fill();c.strokeStyle=umber;c.lineWidth=1.05;c.stroke();
    inkCurve(c,[[rad*1.5,rad*.48],[len*.40,0],[len*.83,rad*.11]],paleInk,.9);
    for(let i=0;i<5;i++){const xx=2+i*.17*len;inkCurve(c,[[xx,-rad*.45],[xx+4,rad*.05]],paleInk,.55);}
    c.restore();
  }
  for(const [i,row] of joints.entries()){
    for(let j=1;j<row.length;j++){
      const [x,y]=row[j-1],[u,v]=row[j];
      const dx=(u-x)/Math.hypot(u-x,v-y),dy=(v-y)/Math.hypot(u-x,v-y);
      longBone(x+dx*3,y+dy*3,u-dx*2,v-dy*2,(j===1?6.2:4.7)-(j>2?.55:0)-(i===4?.65:0));
    }
  }
  for(let i=0;i<8;i++){
    const x=107+(i%4)*11+(i>=4?4:0),y=252+(i>=4?12:0)+3*Math.sin(i);
    oval(c,x,y,7.7,6.4,(i-2)*.31,'#c7ab83',true);c.lineWidth=1;oval(c,x,y,7.7,6.4,(i-2)*.31,umber);
  }
  longBone(103,272,91,316,9);longBone(146,274,147,318,7.2);
  for(const [x,y,u,v] of [[80,127,39,119],[158,84,189,53],[170,174,209,166],[148,256,195,238]] as Four[]){
    inkCurve(c,[[x,y],[u,v],[u+(u>x?14:-14),v]],paleInk,.7);
  }
}
function atlasSheet(c:Brush,w:number,h:number,figure:'ribs'|'hand'){
  c.save();c.scale(w/plateWidth,h/plateHeight);folioPaper(c,plateWidth,plateHeight);
  if(figure==='hand')drawHand(c);else drawRibs(c);
  c.restore();
}
function wovenRunner(c:Brush,w:number,h:number){
  const rng=random(6714);
  c.fillStyle='#854951';c.fillRect(0,0,w,h);
  for(const [gap,t,ink] of [[3,5,'#423a48'],[9,3,'#c29a78'],[14,6,'#633e4c'],[21,2,'#be9a81']] as const){c.strokeStyle=ink;c.lineWidth=t;c.strokeRect(gap,gap,w-gap*2,h-gap*2);}
  c.strokeStyle='#ad7471';c.lineWidth=1.25;
  const d=w/7;
  for(let j=-2;j<h/d+2;j++)for(let i=-2;i<10;i++){
    const x=i*d+(j%2)*.5*d,y=j*d*.70;
    if(x<23||x>w-23||y<25||y>h-25)continue;
    for(const rad of [d*.21,d*.12]){c.beginPath();c.moveTo(x,y-rad);c.lineTo(x+rad*.72,y);c.lineTo(x,y+rad);c.lineTo(x-rad*.72,y);c.closePath();c.stroke();}
  }
  for(let i=0;i<3400;i++){c.fillStyle=i%2?'rgba(224,167,136,.16)':'rgba(45,34,47,.14)';c.fillRect(rng()*w,rng()*h,2,.7);}
}
export function anatomySurfaces(a:Builder){
  const fabrics=[['anWine','#833e4d',.10,.79,.07],['anIndigo','#585368',.09,.76,.065],['anInk','#4e3c3c',.05,.79,.03],['anPage','#d5bf9d',.06,.77,.05],
    ['anLeaves','#c3aa89',.04,.83,.04],['anEbony','#42303a',.19,.55,.036],['anGold','#bb905a',.59,.41,.10],['anFrame','#744b45',.23,.54,.045],
    ['anPlaster','#eadcca',.035,.75,.115],['anWax','#d4b28c',.04,.69,.083],['anCastShade','#b39889',.04,.78,.065],['anIron','#4d4b59',.38,.57,.056],
    ['anCornice','#c8b29f',.11,.73,.066],['anStone','#827078',.035,.85,.056],['anGlassGlint','#d8dce0',.28,.27,.19],['anMilk','#e6dcca',.26,.29,.12],['anLens','#9aadb9',.4,.29,.11]] as const;
  for(const [name,colour,metal,roughness,glow] of fabrics)finish(a,name,colour,metal,roughness,glow);
  a.canvasMat('anWalnut',196,96,woodGrain,{roughness:.64});
  a.canvasMat('anLinen',416,368,maroonLinen,{roughness:.91});
  a.canvasMat('anEncaustic',448,448,tiledFloor,{roughness:.81});
  a.canvasMat('anBackcloth',156,128,backcloth,{roughness:.94});
  a.canvasMat('anRunner',220,436,wovenRunner,{roughness:1});
  for(const [mat,kind] of [['anPlateRibs','ribs'],['anPlateHand','hand']] as const)
    a.canvasMat(mat,plateWidth,plateHeight,(c,w,h)=>atlasSheet(c,w,h,kind),{roughness:.86});
  roomPaint(a,'silk','anLinen');roomPaint(a,'parquet','anEncaustic');roomPaint(a,'panelwood',wood);
  roomPaint(a,'ebony',dark);roomPaint(a,'plaster','anCornice');roomPaint(a,'plasterDark','anStone');
}
function tallArch(a:Builder,x:number){
  const z=-5.78,y=-.61,inner=1.04,outer=1.171;
  const vertices:Point2[]=[];
  for(let i=0;i<=26;i++){const t=Math.PI*i/26;vertices.push([x+Math.cos(t)*outer,y+Math.sin(t)*outer]);}
  for(let i=26;i>=0;i--){const t=Math.PI*i/26;vertices.push([x+Math.cos(t)*inner,y+Math.sin(t)*inner]);}
  solid(a,vertices,z,.089,plaster);
  for(const s of [-1,1]){
    a.box(x+s*(inner+.068),-2.52,z+.038,.137,3.82,.142,plaster);
    a.box(x+s*(inner+.068),-4.37,z+.068,.225,.107,.185,edge);
    a.box(x+s*(inner+.068),y-.046,z+.047,.231,.110,.18,plaster);
  }
  for(let j=0;j<=14;j++){
    const t=j*Math.PI/14;
    a.rod([x+inner*Math.cos(t),y+inner*Math.sin(t),z+.094],[x+outer*Math.cos(t),y+outer*Math.sin(t),z+.094],.008,'anStone',.008,5);
  }
}
function engravedFrame(a:Builder,x:number,y:number,z:number,w:number,h:number,painting:string){
  a.box(x,y,z,w+.12,h+.12,.09,dark);
  a.box(x,y,z+.055,w+.058,h+.061,.040,brass);
  a.box(x,y,z+.080,w+.019,h+.020,.027,edge);
  a.mesh(new a.T.PlaneGeometry(w,h),painting,x,y,z+.095);
}
function armLamp(a:Builder,x:number,y:number,z:number){
  a.cyl(x,y,z,.136,.129,.061,edge,14,Math.PI/2);
  ribbon(a,[[x,y,z+.014],[x,y-.045,z+.114],[x,y-.117,z+.22],[x,y-.086,z+.317],[x,y+.02,z+.388]],.022,brass,8);
  a.lathe(x,y+.00,z+.388,[[.023,0],[.107,.024],[.112,.044],[.077,.062],[.055,.099]],brass,14);
  a.ball(x,y+.167,z+.388,.095,.120,.095,'anMilk',12);
  a.ball(x,y+.228,z+.388,.055,.057,.055,'lampglass',9);
}
function pendant(a:Builder){
  const x=.47,z=1.55,light=.095;
  a.lathe(x,4.103,z,[[.073,0],[.094,.037],[.094,.067],[.183,.112],[.225,.160],[.20,.181]],brass,16);
  a.rod([x,light+.43,z],[x,4.16,z],.019,brass,.019,8);
  a.lathe(x,light+.18,z,[[.048,0],[.118,.042],[.124,.058],[.061,.087],[.046,.193],[.078,.237],[0,.265]],brass,16);
  a.torus(x,light+.147,z,.354,.022,brass,Math.PI/2);
  for(const s of [-1,1])for(const side of [-1,1]){
    const dx=s*.247,dz=side*.247;
    ribbon(a,[[x,light+.358,z],[x+dx*.65,light+.288,z+dz*.65],[x+dx,light+.156,z+dz]],.011,brass,6);
  }
  a.lathe(x,light+.020,z,[[.111,0],[.202,.018],[.278,.044],[.332,.089],[.341,.135],[.320,.154]],'anMilk',18);
  a.ball(x,light+.022,z,.115,.067,.115,'lampglass',9);
  a.lathe(x,light-.124,z,[[0,0],[.026,.041],[.037,.064],[.041,.086],[.064,.108],[.040,.138]],brass,10);
}
function architecture(a:Builder){
  for(const x of [-3.90,3.90]){
    tallArch(a,x);
    engravedFrame(a,x,-1.80,-5.708,.68,.91,x<0?'anPlateRibs':'anPlateHand');
    armLamp(a,x,-1.03,-5.907);
  }
  for(const x of [-4.65,-2.30,0,2.30,4.65]){
    a.box(x,4.31,.005,.169,.218,11.72,edge);
    a.box(x,4.202,.005,.116,.034,11.72,brass);
  }
  for(const z of [-4.58,-2.23,.13,2.49,4.84]){
    a.box(0,4.318,z,11.78,.228,.182,wood);
    a.box(0,4.204,z,11.73,.032,.125,edge);
  }
  for(const x of [-5.70,5.70])for(const z of [-4.58,.13,4.84]){
    a.rod([x,4.34,z],[x,5.78,z],.028,iron,.028,8);
    a.cyl(x,5.84,z,.12,.075,.11,brass,12);
  }
  for(const x of [-4.83,4.83]){
    const base=4.35,h=.66;
    for(const z of [-4.60,-2.23,.13,2.49,4.83])for(const s of [-1,1]){
      a.rod([x,base,z],[x+s*.48,base+h,z],.044,iron,.044,8);
    }
  }
  for(const z of [-3.51,3.83]){
    place(a,[-5.79,-2.58,z],Math.PI/2,()=>{
      engravedFrame(a,0,0,0,.831,1.110,z<0?'anPlateHand':'anPlateRibs');
    });
  }
  for(const x of [-3.48,3.49])place(a,[x,-2.31,5.82],Math.PI,()=>{
    engravedFrame(a,0,0,0,.812,1.092,x<0?'anPlateRibs':'anPlateHand');
  });
  a.mesh(new a.T.PlaneGeometry(2.10,4.41),'anRunner',.052,floor+.010,2.55,-Math.PI/2);
  for(const s of [-1,1])for(let i=0;i<33;i++){
    const x=-.937+i*.061;
    a.box(x,floor+.016,2.55+s*2.225,.013,.008,.065,'anLeaves',0,Math.sin(i*.75)*.23);
  }
}
export function buildAnatomyStudy(a:Builder){
  architecture(a);
  place(a,[-3.90,floor,-5.19],0,()=>teachingCase(a));
  place(a,[3.90,floor,-5.19],0,()=>teachingCase(a,true));
  place(a,[-3.86,floor,-2.34],.33,()=>readingTable(a));
  place(a,[-3.23,floor,-1.23],-.04,()=>smallStool(a));
  place(a,[3.695,floor,-2.12],-.32,()=>benchCollection(a));
  place(a,[4.89,floor,2.48],-Math.PI/2,()=>mapChest(a));
  place(a,[-4.83,floor,3.13],Math.PI/2,()=>mapChest(a));
  place(a,[3.89,floor,3.87],-.65,()=>smallStool(a));
  pendant(a);
}
