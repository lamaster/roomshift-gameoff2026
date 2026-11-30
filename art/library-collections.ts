import type {Builder} from '../src/geometry';
import {random} from '../src/materials';
import {ellipse,finish,patch,panel,solid,stroke,tau,type Brush,type Point2} from './era-craft';
import {wing} from './wing-furnishings';

const paper='library-folio-edge',chart='library-estuary',rollEnd='library-scroll-end',cloth='library-indigo-cloth';
const floor=-4.787;

function estuary(c:Brush,w:number,h:number){
  const r=random(3411);
  c.fillStyle='#9da8a7';c.fillRect(0,0,w,h);
  c.save();c.scale(w/288,h/208);
  for(let i=0;i<9;i++)stroke(c,[[0,i*34-62],[288,i*34+29]],'#8e9799',.85);
  for(let i=0;i<15;i++)stroke(c,[[i*30-90,0],[i*30+43,208]],'#87939a',.65);
  const north=(x:number)=>46+23*Math.sin(x*.019+.4)+15*Math.sin(x*.041)-.055*x+6*Math.sin(x*.11);
  const south=(x:number)=>152+23*Math.sin(x*.023-.38)+9*Math.cos(x*.079)-.09*x;
  const coast=(edge:(x:number)=>number,top:boolean)=>{
    const pts:Point2[]=[];for(let x=-3;x<294;x+=3)pts.push([x,edge(x)]);
    const land:Point2[]=[...pts,[293,top?-3:211],[-3,top?-3:211]];
    patch(c,land,'#d1b682');stroke(c,pts,'#665b53',1.75);
    for(const d of [3.4,6.9,10.5])stroke(c,pts.map(([x,y])=>[x,y+(top?d:-d)]),'#75878d',.64);
    for(let j=0;j<145;j++){
      const x=11+r()*264,coastY=edge(x),y=top?7+r()*(coastY-15):coastY+8+r()*(194-coastY);
      if(y<6||y>202)continue;
      stroke(c,[[x-2.3,y+1.8],[x,y-1.6],[x+1.5,y-.45]],'#9d865e',.8);
    }
  };
  coast(north,true);coast(south,false);
  patch(c,[[78,102],[87,93],[104,85],[124,85],[117,91],[102,95],[93,104],[83,107]],'#c6ab7d');
  for(const x of [46,177,205,239]){
    const y=north(x);
    for(let i=0;i<8;i++){c.fillStyle=i%2?'#8f6153':'#82644f';c.fillRect(x-6+r()*12,y-7-r()*7,1.7+r()*1.9,2.6);}
    stroke(c,[[x-3,y-4],[x+1,y],[x+4,y+4],[x+10,y+5]],'#725a48',1.7);
  }
  const cx=226,cy=148;
  c.save();c.translate(cx,cy);c.strokeStyle='#775e4c';c.lineWidth=.8;
  for(const radius of [14,17,22]){c.beginPath();c.arc(0,0,radius,0,tau);c.stroke();}
  for(let i=0;i<8;i++){
    c.save();c.rotate(i*Math.PI/4);
    const len=i%2?14:26;
    patch(c,[[0,-len],[-3.8,-4],[0,0]],'#756151');patch(c,[[0,-len],[0,0],[3.8,-4]],'#e3cca0');c.restore();
  }
  c.restore();
  for(let y=9;y<207;y+=17){c.fillStyle='#74624f';c.fillRect(5,y,3.8,1);c.fillRect(280,y,3,1);}
  const border=(n:number,col:string)=>{c.strokeStyle=col;c.lineWidth=1.0;c.strokeRect(n,n,288-2*n,208-2*n);};
  border(4,'#766554');border(8,'#977e61');
  for(let i=0;i<1800;i++){c.fillStyle=i%2?'rgba(78,59,50,.082)':'rgba(255,234,185,.15)';c.fillRect(r()*288,r()*208,.55+r()*1.6,.65);}
  c.restore();
}

function plate(c:Brush,w:number,h:number,right:boolean){
  c.fillStyle='#cfbc99';c.fillRect(0,0,w,h);
  c.save();c.scale(w/128,h/144);
  c.strokeStyle='#9a8566';c.lineWidth=1.1;c.strokeRect(6,6,116,132);
  c.strokeStyle='#ada183';c.lineWidth=.6;c.strokeRect(9,9,110,126);
  if(right){
    const stem:Point2[]=[];
    for(let i=0;i<=20;i++){const t=i/20;stem.push([47+17*t+17*t*t,123-101*t]);}
    stroke(c,stem,'#74614c',1.7);
    for(let i=1;i<18;i++){
      const t=i/18,x=47+17*t+17*t*t,y=123-101*t,length=Math.sin(t*Math.PI)*22+1.5;
      for(const s of [-1,1]){
        const tip:Point2=[x+s*length,y-length*.76];
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+s*length*.74,y-length*.12,...tip);
        c.quadraticCurveTo(x+s*length*.29,y-length*.73,x,y);c.fillStyle=i%2?'#787860':'#7c7058';c.fill();
        stroke(c,[[x,y],tip],'#b29c72',.7);
      }
    }
  }else{
    for(const s of [-1,1]){
      c.save();c.translate(64,70);c.scale(s,1);c.fillStyle='#987460';c.strokeStyle='#645a50';c.lineWidth=1.4;
      c.beginPath();c.moveTo(0,-2);c.bezierCurveTo(11,-13,27,-29,40,-28);c.quadraticCurveTo(45,-5,14,4);
      c.bezierCurveTo(42,3,30,26,16,25);c.quadraticCurveTo(6,20,0,4);c.closePath();c.fill();c.stroke();
      ellipse(c,23,-13,6,4.5,'#625851');ellipse(c,23,-13,2.9,2.1,'#c4ac82');
      for(let k=0;k<4;k++)stroke(c,[[2,2],[14+3*k,-7-4*k],[26+3*k,-17-2*k]],'#6e6255',.8);
      c.restore();
    }
    stroke(c,[[61,57],[64,65],[64,86]],'#645548',2.7);
    for(const s of [-1,1])stroke(c,[[64,64],[64+4*s,53],[64+9*s,49]],'#62564b',.8);
  }
  c.restore();
}

export function collectionMaterials(a:Builder){
  a.canvasMat(chart,288,208,estuary,{roughness:.93});
  a.canvasMat('library-moth-plate',128,144,(c,w,h)=>plate(c,w,h,false),{roughness:.92});
  a.canvasMat('library-fern-plate',128,144,(c,w,h)=>plate(c,w,h,true),{roughness:.92});
  a.canvasMat(rollEnd,64,64,(c,w,h)=>{
    c.fillStyle='#caaf80';c.fillRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.strokeStyle='#8c7055';c.lineWidth=1.4;
    c.beginPath();for(let i=0;i<=138;i++){const t=i/138,rad=3+t*28.5,ang=t*13.2;c.lineTo(rad*Math.cos(ang),rad*Math.sin(ang));}c.stroke();
    ellipse(c,0,0,3.2,3.4,'#6e584c');c.restore();
  },{roughness:.89});
  a.canvasMat(paper,120,88,(c,w,h)=>{
    const rand=random(934);c.fillStyle='#caad87';c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=1.5){c.strokeStyle=y%3?'rgba(226,208,163,.6)':'rgba(109,80,69,.45)';c.lineWidth=.7;
      c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(w*.55,y+rand()*2,w,y+rand()*1.8);c.stroke();}
  },{roughness:.94});
  const spines=[['#5a4256','#b89775'],['#454d65','#a6a5aa'],['#794334','#cba07d']];
  for(const [i,[field,line]] of spines.entries())a.canvasMat('library-atlas-spine-'+i,128,32,(c,w,h)=>{
    c.fillStyle=field;c.fillRect(0,0,w,h);
    for(const x of [5,10,28,96,118,124]){
      c.fillStyle='#322b34';c.fillRect(x,0,3.4,h);
      c.fillStyle=line;c.fillRect(x+.5,2,1.35,h-4);
    }
    c.strokeStyle=line;c.lineWidth=1.15;c.strokeRect(38,5,51,22);
    for(const x of [52,64,76]){c.save();c.translate(x,16);c.rotate(Math.PI/4);c.strokeRect(-2.6,-2.6,5.2,5.2);c.restore();}
  },{roughness:.65});
  finish(a,cloth,'#454862',.06,.85);
}

export function flatFolios(a:Builder,width:number,y:number,worldU:number,seed:number){
  const r=random(seed),stacks=width>1.56?2:1,span=(width-.19)/stacks;
  for(let j=0;j<stacks;j++){
    const cx=-width*.5+.095+span*(j+.5),count=2+(seed+j)%3;
    let level=y;
    for(let i=0;i<count;i++){
      const w=span*(.68+r()*.19),x=cx+(r()-.5)*.084;
      const height=.078+r()*.034,depth=.348+r()*.051,z=.195+(r()-.5)*.025;
      const cover=[cloth,'cordovan','library-calf-2'][(seed+i+j)%3];
      a.box(x,level+height*.50,z,w-.025,height-.005,depth-.036,paper);
      a.box(x,level+.009,z,w,.018,depth,cover);
      a.box(x,level+height+.002,z,w,.018,depth,cover);
      if((seed+i+j)%3!==0){
        a.box(x,level+height*.50,z+depth*.5-.004,w-.01,height+.012,.027,'library-atlas-spine-'+(i+j+seed)%3);
      }
      const end=x-w*.5+.018;
      if(!a.grid.onCut(worldU+end,.034))a.box(end,level+(height+.011)*.50,z,.037,height-.025,depth-.014,cover);
      level+=height+.018;
    }
  }
}

function chartMount(a:Builder,width:number,bottom:number,height:number){
  const mapWidth=width-.34,mid=bottom+height*.5;
  a.box(0,mid,.193,mapWidth+.085,height+.063,.039,wing.dark);
  panel(a,0,mid,.216,mapWidth,height,chart);
  for(const y of [bottom-.02,bottom+height+.013]){
    a.rod([-mapWidth*.5-.092,y,.23],[mapWidth*.5+.092,y,.23],.049,wing.wood,.049,10);
    for(const s of [-1,1])a.cyl(s*(mapWidth/2+.098),y,.23,.061,.061,.036,wing.metal,10,0,0,Math.PI/2);
  }
}

function chartDrawers(a:Builder,width:number,worldU:number){
  const inner=width-.225,half=inner*.5,faceDepth=.432;
  for(const [i,y] of [.37,.69,1.01,1.33,1.65,1.97].entries()){
    a.box(0,y,.185,inner,.293,.441,i%2?wing.wood:wing.dark);
    a.box(0,y,faceDepth-.015,inner-.071,.236,.045,wing.wood);
    if(a.grid.onCut(floor+y,.07))continue;
    for(const side of [-1,1]){
      const cx=side*half*.51;
      if(a.grid.onCut(worldU+cx,.143))continue;
      a.box(cx,y+.026,faceDepth+.011,.236,.065,.030,wing.metal);
      a.rod([cx-.074,y+.005,faceDepth+.017],[cx-.074,y-.018,faceDepth+.074],.014,wing.edge,.014,6);
      a.rod([cx+.074,y+.005,faceDepth+.017],[cx+.074,y-.018,faceDepth+.074],.014,wing.edge,.014,6);
      a.rod([cx-.074,y-.018,faceDepth+.074],[cx+.074,y-.018,faceDepth+.074],.018,wing.metal,.018,8);
    }
  }
}

function scrollcase(a:Builder,width:number,y:number,worldU:number,seed:number){
  const r=random(seed),inner=width-.24,span=inner*.5;
  a.box(0,y-.047,.149,inner,.093,.449,wing.wood);
  a.box(0,y+.245,.129,.060,.49,.435,wing.wood);
  for(const s of [-1,1]){
    const center=s*span*.5;
    for(const [j,dy] of [[-1,.116],[0,.110],[1,.113],[-.5,.268],[.5,.278]]){
      const x=center+j*.226,cy=y+dy,rad=.094+r()*.017,z=.167+r()*.066;
      if(a.grid.onCut(worldU+x,rad+.015)||a.grid.onCut(floor+cy,rad+.015))continue;
      a.cyl(x,cy,z,rad,rad,.422,'parchment',10,Math.PI/2);
      a.mesh(new a.T.CircleGeometry(rad*.94,12),rollEnd,x,cy,z+.213);
      a.cyl(x,cy,z+.002,rad+.004,rad+.004,.042,s===1?cloth:'cordovan',10,Math.PI/2);
    }
  }
}

export function chartCabinet(a:Builder,width:number,worldU:number){
  chartDrawers(a,width,worldU);
  for(const [i,y] of [2.238,2.95].entries())scrollcase(a,width,y,worldU,71+i*37);
  a.box(0,3.56,.15,width-.16,.091,.468,wing.wood);
  chartMount(a,width,3.82,1.91);
  const half=width/2-.09;
  for(const s of [-1,1])a.rod([s*(half-.091),5.88,.28],[s*(half-.091),5.79,.237],.022,wing.metal,.022,8);
}

const chainLeather=['library-calf-0','library-calf-2','library-calf-1','library-calf-4'];
function keeperChain(a:Builder,x:number,y:number,height:number,j:number){
  const count=6,link=new a.T.TorusGeometry(.025,.006,4,8);
  const root=y+height*.77,tip=y+.348;
  for(let i=0;i<count;i++){
    const t=i/(count-1),cx=x+(t-.5)*.144,cy=root+(tip-root)*t-.137*Math.sin(Math.PI*t),cz=.42+.095*t;
    a.mesh(link,wing.metal,cx,cy,cz,0,(i+j)%2?.28:-.69,.43*(2*t-1),1,1.29,1);
  }
}

export function chainedFolioRow(a:Builder,width:number,y:number,worldU:number,row:number){
  const count=4,span=(width-.26)/count;
  for(let i=0;i<count;i++){
    let x=(i-(count-1)/2)*span+(i%2?.012:-.012);
    const bookW=.243+(i%2)*.024,h=.58+((i+row)%3)*.062,leather=chainLeather[(i+row)%chainLeather.length];
    const margin=bookW*.5+.034;
    for(const cut of a.grid.cuts){
      const d=worldU+x-cut;
      if(Math.abs(d)<margin)x+=d>=0?margin-d:-margin-d;
    }
    a.box(x,y+h*.50,.196,bookW-.023,h-.027,.402,paper);
    for(const s of [-1,1])a.box(x+s*(bookW*.5-.006),y+h*.50,.202,.026,h,.435,leather);
    a.box(x,y+h*.50,-.001,bookW,h,.024,leather);
    for(const t of [.235,.77]){
      const cy=y+h*t;
      if(!a.grid.onCut(floor+cy,.033))a.box(x+.022,cy,.409,.193,.035,.022,wing.metal);
    }
    if(!a.grid.onCut(floor+y+h*.56,.16))keeperChain(a,x+.003,y,h,i);
  }
  const h=.348;
  for(const s of [-1,1])a.rod([s*(width*.5-.12),y+h,.315],[s*(width*.5-.12),y+h,.514],.026,wing.metal,.023,8);
  a.rod([-width*.5+.105,y+h,.514],[width*.5-.105,y+h,.514],.022,wing.metal,.022,8);
}

function atlasLeaves(a:Builder){
  const half=.352,h=.865,depth=.051;
  for(const [i,s] of [-1,1].entries()){
    const x=s*(half-.011),ang=s*.078,matrix=new a.T.Matrix4().makeRotationY(ang);
    matrix.setPosition(x,.0,.067);
    const start=a.parts.length;
    a.box(0,0,0,half*2+.022,h+.037,.035,cloth);
    a.box(0,0,.031,half*2-.007,h,depth,paper);
    panel(a,0,0,.058,half*2-.014,h-.012,i?'library-fern-plate':'library-moth-plate');
    for(let j=start;j<a.parts.length;j++)a.parts[j].m.premultiply(matrix);
  }
  a.box(.185,-h*.56,.08,.032,.137,.014,'cordovan',0,0,.069);
}

export function lectern(a:Builder,width:number,height:number){
  const start=a.parts.length,leafAngle=-.48,depth=.31;
  a.box(0,0,0,width-.18,.99,.063,wing.wood);
  a.box(0,-.517,.048,width-.1,.091,.162,wing.wood);
  a.box(0,-.489,.128,width-.23,.031,.022,wing.metal);
  atlasLeaves(a);
  const mount=new a.T.Matrix4().makeRotationX(leafAngle);
  mount.setPosition(0,height+.485,depth);
  for(let i=start;i<a.parts.length;i++)a.parts[i].m.premultiply(mount);
  for(const s of [-1,1]){
    const x=s*(width*.5-.22);
    a.rod([x,height-.028,.088],[x,height+.775,.152],.055,wing.wood,.043,8);
    a.rod([x,height-.013,.421],[x,height+.43,.288],.038,wing.metal,.033,8);
  }
}

export function galleryArch(a:Builder,width:number,base:number,rise:number,pointed:boolean,crest?:'sun'|'seal'|'fan'){
  const radius=width*.5-.065,inner=radius-.12;
  const curve=(u:number)=>pointed?(1-Math.pow(Math.abs(u),1.16)):Math.sqrt(Math.max(0,1-u*u));
  const outer:Point2[]=[],inside:Point2[]=[];
  for(let k=0;k<=16;k++){
    const s=k/8-1;
    outer.push([s*radius,base+rise*curve(s)]);
    inside.push([s*inner,base-.005+(rise-.12)*curve(s)]);
  }
  if(crest){
    const back=inside.map(([x,y])=>[x,base+(y-base)*.94] as Point2);
    solid(a,back,.092,.063,crest==='sun'?'cordovan':crest==='fan'?cloth:wing.shadow);
    if(crest==='seal'){
      const cy=base+.214;
      a.cyl(0,cy,.171,.131,.131,.026,wing.metal,12,Math.PI/2);
      a.cyl(0,cy,.19,.104,.104,.018,wing.dark,12,Math.PI/2);
      solid(a,[[-.068,cy],[0,cy+.084],[.068,cy],[0,cy-.084]],.203,.009,wing.edge);
    }else{
      const n=crest==='sun'?7:5;
      for(let i=0;i<n;i++){
        const ang=.31+(Math.PI-.62)*i/(n-1),rx=crest==='sun'?.37:.54;
        a.rod([Math.cos(ang)*.071,base+.046+Math.sin(ang)*.058,.185],
          [Math.cos(ang)*rx,base+.046+Math.sin(ang)*rise*.56,.182],.018,wing.metal,.011,7);
      }
      a.cyl(0,base+.053,.183,.083,.083,.035,wing.edge,12,Math.PI/2);
    }
  }
  for(let i=1;i<outer.length;i++){
    const band=[outer[i-1],outer[i],inside[i],inside[i-1]];
    solid(a,band,.208,.212,wing.wood);
    a.rod([outer[i-1][0],outer[i-1][1],.426],[outer[i][0],outer[i][1],.426],.023,wing.edge,.023,6);
  }
  for(const s of [-1,1]){
    a.box(s*(radius-.056),base-.091,.310,.151,.205,.238,wing.wood);
    a.box(s*(radius-.056),base-.014,.318,.19,.049,.260,wing.edge);
  }
}
