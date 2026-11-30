import * as T from 'three';
import type {Builder} from '../../src/geometry';
import type {HouseObject,ReadControl,Words,XYZ} from '../../src/objects/types';
import {sunDirection} from '../../src/window-design';
import {chapterKeyLength,drawWardKey} from './ward-key';

type Point=[number,number];
type ScreenId='wide'|'narrow';
type Grille={
  id:ScreenId; label:Words; z:number; width:number; slope:number; spacing:number; stripWidth:number;
  first:number; step:number; top:number; bottom:number; gripX:number; gripY:number;
};
const yaw=-Math.PI/2, pitch=.72, screenThickness=.018;
const light=sunDirection.clone().applyAxisAngle(new T.Vector3(0,1,0),-yaw);
const rayX=light.x/light.z,rayY=light.y/light.z;
const plate={z:.46,y:1.365,slope:-.26,back:.245,front:.685,halfWidth:1.25};
const plateY=(z:number)=>plate.y+plate.slope*(z-plate.z);
const grilles:Grille[]=[
  {id:'wide',label:['Широкая рама','Wide frame'],z:-.36,width:1.32,slope:-.45,spacing:.16,stripWidth:.041,
    first:-pitch*.5,step:pitch*.5,top:2.53,bottom:1.74,gripX:-.56,gripY:2.00},
  {id:'narrow',label:['Узкая рама','Narrow frame'],z:-.59,width:.675,slope:3.05,spacing:.17,stripWidth:.053,
    first:-pitch,step:pitch,top:2.79,bottom:1.90,gripX:.225,gripY:2.77}
];
const potCenters=[-pitch,0,pitch];
const goalShades=[0,2,1];
const centerAtGlass=(g:Grille)=>g.first-rayX*(plate.z-g.z);
const traceAtGlass=(g:Grille)=>plate.y-rayY*(plate.z-g.z);
const gripAt=(g:Grille):XYZ=>[centerAtGlass(g)+g.gripX,g.gripY,g.z+.115];
function shadeAtPot(x:number,read:ReadControl){
  let count=0;
  for(const g of grilles)if(Math.abs(x-g.first-g.step*read(g.id))<g.width*.5-.034)count++;
  return count;
}
const matching=(read:ReadControl)=>potCenters.reduce((n,x,i)=>n+Number(shadeAtPot(x,read)===goalShades[i]),0);
const feedback:Words[]=[
  ['Сравните тень на белой плитке с биркой над ней.','Compare the shadow on each white tile with the tag above it.'],
  ['Одна тень совпала с биркой.','One shadow matches its tag.'],
  ['Две тени совпали с бирками.','Two shadows match their tags.'],
  ['Узор на всех трёх плитках совпал.','All three shadows match.']
];

function materials(a:Builder){
  for(const [id,color,metal,roughness] of [
    ['shadeWrought','#51495a',.42,.51],['shadeBlackBrass','#735453',.60,.40],
    ['shadeBrightBrass','#d3a369',.62,.32],['shadeEnamel','#e6dbbd',0,.52],
    ['shadeUmbra','#756a77',0,.77],['shadeCobalt','#4b556b',.09,.30],
    ['shadeTerra','#b97656',0,.66],['shadeInk','#343345',.12,.50],
    ['shadePetiole','#785458',.02,.78],['shadeTissue','#ffffff',0,.73],
    ['shadeBaize','#603546',0,.91]
  ] as [string,string,number,number][])a.material(id,{color,metalness:metal,roughness}).userData.spec=metal*.80+.08;
  for(let i=0;i<3;i++)a.canvasMat('shadeTag'+i,176,112,(c,w,h)=>{
    c.fillStyle='#f0e4c6';c.fillRect(0,0,w,h);
    c.translate(w/2,h/2);c.strokeStyle='#40546a';c.fillStyle='#40546a';
    c.lineWidth=2.5;c.strokeRect(-w/2+4,-h/2+4,w-8,h-8);
    for(const x of [-71,71]){c.beginPath();c.arc(x,0,3.6,0,Math.PI*2);c.fill();}
    if(i===0){
      c.beginPath();c.arc(0,0,13,0,Math.PI*2);c.fill();
      c.lineWidth=4.7;c.lineCap='round';for(let j=0;j<8;j++){
        const t=j*Math.PI/4;c.beginPath();c.moveTo(20*Math.cos(t),20*Math.sin(t));c.lineTo(31*Math.cos(t),31*Math.sin(t));c.stroke();
      }
    }else{
      c.beginPath();c.ellipse(0,0,40,30,0,0,Math.PI*2);c.lineWidth=3;c.stroke();c.clip();
      for(let axis=0;axis<i;axis++)for(let x=-72;x<90;x+=17){
        const s=axis?1:-1;c.beginPath();c.moveTo(x-38*s,-38);c.lineTo(x+38*s,38);c.lineWidth=6;c.stroke();
      }
    }
  },{roughness:.55});
}

function clip(poly:Point[],distance:(p:Point)=>number):Point[]{
  const result:Point[]=[];if(!poly.length)return result;
  let a=poly[poly.length-1],da=distance(a);
  for(const b of poly){
    const db=distance(b);
    if(da*db<0){const t=da/(da-db);result.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
    if(db>=0)result.push(b);
    a=b;da=db;
  }
  return result;
}
function slats(g:Grille){
  const cx=centerAtGlass(g),cy=traceAtGlass(g),half=g.width*.5-.027;
  const rect:Point[]=[[cx-half,g.bottom+.022],[cx+half,g.bottom+.022],[cx+half,g.top-.022],[cx-half,g.top-.022]];
  const phase=(p:Point)=>p[0]-cx-g.slope*(p[1]-cy);
  const values=rect.map(phase),first=Math.floor(Math.min(...values)/g.spacing),last=Math.ceil(Math.max(...values)/g.spacing);
  const slices:Point[][]=[];
  for(let i=first;i<=last;i++){
    const center=i*g.spacing;
    const strip=clip(clip(rect,p=>phase(p)-center+g.stripWidth*.5),p=>center+g.stripWidth*.5-phase(p));
    if(strip.length>=3)slices.push(strip);
  }
  return slices;
}
function solidSlat(a:Builder,g:Grille,polygon:Point[]){
  const shape=new T.Shape(polygon.map(([x,y])=>new T.Vector2(x,y)));
  const geo=new T.ExtrudeGeometry(shape,{depth:screenThickness,bevelEnabled:false,curveSegments:1});
  a.add(geo,g.id==='wide'?'shadeWrought':'shadeBlackBrass',new T.Matrix4().makeTranslation(0,0,g.z-screenThickness*.5),true);
}
function casework(a:Builder){
  const left=-1.31,right=1.81;
  for(const x of [-1.04,1.045])for(const z of [-.39,.52]){
    const foot=x+Math.sign(x)*.055;
    a.lathe(foot,.001,z,[[0,0],[.088,0],[.094,.028],[.078,.059],[.043,.103],[.039,.174]],'shadeWrought',12);
    a.rod([foot,.148,z],[x,1.26,z],.038,'shadeWrought',.052,10);
    a.cyl(x,1.18,z,.066,.068,.092,'shadeBlackBrass',10);
  }
  for(const x of [-1.045,1.045]){
    a.rod([x,1.09,-.40],[x,1.09,.54],.038,'shadeWrought');
    for(const z of [-.30,.42])a.rod([x,.74,z],[x-Math.sign(x)*.34,1.18,z],.031,'shadeWrought');
  }
  a.box(0,.39,.06,2.13,.06,.065,'woodgrain');
  a.box(0,1.26,.055,2.63,.108,1.29,'woodgrain');
  a.box(0,1.32,.05,2.67,.02,1.30,'shadeBlackBrass');
  a.box(0,1.338,-.153,2.63,.026,.82,'oak');
  for(const x of [left,right]){
    a.rod([Math.min(1.17,Math.max(-1.16,x)),1.30,-.42],[x,1.88,-.53],.036,'shadeWrought',.030,9);
    a.rod([x,1.85,-.53],[x,2.91,-.53],.030,'shadeWrought',.024,9);
    a.ball(x,2.925,-.53,.041,.062,.041,'shadeBrightBrass',10);
    for(const g of grilles){
      a.rod([x,g.bottom-.011,-.53],[x,g.bottom-.011,g.z],.026,'shadeBlackBrass');
      a.rod([x,g.top+.069,-.53],[x,g.top+.069,g.z],.026,'shadeBlackBrass');
    }
  }
  for(const g of grilles){
    a.rod([left-.024,g.top+.067,g.z],[right+.024,g.top+.067,g.z],.021,'shadeBrightBrass',.021,12);
    a.rod([left,g.bottom-.022,g.z],[right,g.bottom-.022,g.z],.012,'shadeWrought',.012,8);
    for(let j=0;j<3;j++){
      const x=centerAtGlass(g)+g.width*.31+j*g.step;
      a.torus(x,g.top+.067,g.z,.0225,.0027,'shadeBlackBrass',0,Math.PI/2);
    }
  }
  for(const z of [plate.back,plate.front])a.box(0,plateY(z)-.014,z,plate.halfWidth*2+.06,.039,.030,'shadeBrightBrass');
  const tilt=Math.atan(-plate.slope),span=plate.front-plate.back,mid=(plate.front+plate.back)*.5;
  a.box(0,plateY(mid)-.024,mid,plate.halfWidth*2,.045,span/Math.cos(tilt),'shadeEnamel',tilt);
  for(const x of [-plate.halfWidth,-pitch/2,pitch/2,plate.halfWidth]){
    a.box(x,plateY(mid)+.003,mid,.010,.005,span/Math.cos(tilt),'shadeBlackBrass',tilt);
  }
}
function slidingScreen(a:Builder,g:Grille,blades:Point[][]){
  const cx=centerAtGlass(g),half=g.width*.5;
  for(const s of [-1,1]){
    a.box(cx+s*(half-.015),(g.top+g.bottom)/2,g.z,.031,g.top-g.bottom,.041,'shadeBlackBrass');
    a.box(cx,(s<0?g.bottom:g.top),g.z,g.width,.034,.044,'shadeBlackBrass');
    const pin=cx+s*g.width*.31;
    a.rod([pin,g.top+.006,g.z],[pin,g.top+.063,g.z],.011,'shadeBrightBrass',.014);
    a.rod([pin-.061,g.top+.067,g.z],[pin+.061,g.top+.067,g.z],.035,'shadeBlackBrass',.035,14);
    for(const end of [-1,1]){
      const collar=pin+end*.048;
      a.rod([collar-.008,g.top+.067,g.z],[collar+.008,g.top+.067,g.z],.039,'shadeBrightBrass',.039,12);
    }
  }
  for(const polygon of blades)solidSlat(a,g,polygon);
  const [x,y,z]=gripAt(g),stile=cx+(g.gripX<0?-1:1)*(half-.015);
  for(const side of [-1,1]){
    const yy=y+side*.072;
    if(g.id==='wide')a.rod([stile,yy,g.z+.012],[x,yy,g.z+.021],.018,'shadeBlackBrass');
    else a.rod([x,g.top,g.z],[x,yy,g.z+.022],.019,'shadeBlackBrass');
    a.rod([x,yy,g.z+.019],[x,yy,z],.015,'shadeBrightBrass',.015,10);
    a.ball(x,yy,z,.026,.025,.026,'shadeBrightBrass',9);
  }
  a.rod([x,y-.072,z],[x,y+.072,z],.020,'shadeBrightBrass',.020,12);
  a.ball(x,y,z,.034,.061,.030,g.id==='wide'?'shadeBrightBrass':'shadeEnamel',12);
}
function projectedGrille(a:Builder,g:Grille,blades:Point[][]){
  const pos:number[]=[],indices:number[]=[],cx=centerAtGlass(g),half=g.width*.5;
  const polygons=blades.slice();
  for(const x of [cx-half,cx+half-.030])polygons.push([[x,g.bottom],[x+.030,g.bottom],[x+.030,g.top],[x,g.top]]);
  for(const poly of polygons){
    const projected=poly.map(([x,y]):Point=>{
      const distance=(y-plateY(g.z))/(plate.slope-rayY);
      return [x+rayX*distance,g.z+distance];
    });
    const trimmed=clip(clip(projected,p=>p[1]-plate.back-.018),p=>plate.front-.018-p[1]);
    if(trimmed.length<3)continue;
    const shift=g.id==='wide'?.003:.0044,first=pos.length/3;
    for(const [x,z] of trimmed)pos.push(x,plateY(z)+shift,z);
    for(let j=1;j<trimmed.length-1;j++)indices.push(first,first+j+1,first+j);
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));mesh.setIndex(indices);mesh.computeVertexNormals();
  const old=a.cast;a.cast=0;a.add(mesh,'shadeUmbra',new T.Matrix4());a.cast=old;
}
type Leaves={p:number[];color:number[];indices:number[]};
const leaves=():Leaves=>({p:[],color:[],indices:[]});
const up=new T.Vector3(0,1,0);
function tissue(s:Leaves,point:(u:number,v:number)=>T.Vector3,basal:string,distal:string,rows=5,columns=4){
  const lo=new T.Color(basal),hi=new T.Color(distal),tint=new T.Color();
  for(let face=0;face<2;face++){
    const offset=s.p.length/3;
    for(let j=0;j<=rows;j++)for(let k=0;k<=columns;k++){
      const u=j/rows,v=k*2/columns-1,p=point(u,v);
      s.p.push(p.x,p.y,p.z);
      tint.copy(lo).lerp(hi,.13+.58*u+.23*(1-Math.abs(v))).multiplyScalar((face?.72:1)*(k===columns/2?1.12:1));
      s.color.push(tint.r,tint.g,tint.b);
      if(k<columns&&j<rows){
        const a=offset+j*(columns+1)+k,b=a+columns+1;
        if(!face)s.indices.push(a,b,a+1,a+1,b,b+1);
        else s.indices.push(a,a+1,b,a+1,b+1,b);
      }
    }
  }
}
function addTissue(a:Builder,s:Leaves){
  if(!s.indices.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(s.p,3));g.setAttribute('color',new T.Float32BufferAttribute(s.color,3));g.setIndex(s.indices);
  g.computeVertexNormals();a.add(g,'shadeTissue',new T.Matrix4());
}
function blade(s:Leaves,base:T.Vector3,tip:T.Vector3,width:number,rise:number,dark:string,light:string,begonia=false){
  const dir=tip.clone().sub(base),side=dir.clone().cross(up).normalize();
  tissue(s,(u,v)=>{
    const envelope=Math.pow(Math.max(.001,Math.sin(Math.PI*u)),begonia?.62:.86);
    const p=base.clone().addScaledVector(dir,u).addScaledVector(side,envelope*v*width*(begonia&&v<0?1.37:1));
    p.y+=envelope*(rise-.14*width*Math.abs(v));
    return p;
  },dark,light,5,4);
}
function plantPot(a:Builder,i:number){
  const x=potCenters[i],z=.014,base=1.353,r=i===1?.167:.177;
  const mat=['shadeCobalt','shadeTerra','shadeBlackBrass'][i],lip=['shadeEnamel','gardenPotLip','shadeBrightBrass'][i];
  a.lathe(x,base,z,[[0,0],[r*.94,0],[r*1.16,.015],[r*1.18,.043],[r*1.13,.053],[r,.033],[0,.023]],mat,20);
  a.lathe(x,base+.030,z,[[.10,0],[r*.73,0],[r*.78,.023],[r*.69,.048],[r*.78,.079],[r,.201],[r*1.055,.211],[r*1.065,.249],[r,.256],[r*.93,.251],[r*.86,.207],[r*.65,.062],[.1,.035]],mat,20);
  for(const h of [.231,.267])a.torus(x,base+h,z,r*1.035,.006,lip,Math.PI/2);
  a.cyl(x,base+.264,z,r*.92,r*.88,.013,'gardenSoil',18);
  const tagZ=z+r*1.08;
  a.rod([x-.113,base+.247,z+.098],[x-.096,base+.214,tagZ+.030],.006,'shadeBrightBrass',.006,7);
  a.rod([x+.113,base+.247,z+.098],[x+.096,base+.214,tagZ+.030],.006,'shadeBrightBrass',.006,7);
  a.box(x,base+.172,tagZ+.029,.245,.151,.023,'shadeBlackBrass');
  a.mesh(new T.PlaneGeometry(.229,.136),'shadeTag'+goalShades[i],x,base+.172,tagZ+.041);
}
const bud:XYZ=[-.731,2.025,.030];
const budPoint=new T.Vector3(...bud),facing=new T.Vector3(.04,.66,.77).normalize();
const petalX=new T.Vector3(1,0,-.04/.77).normalize(),petalY=facing.clone().cross(petalX).normalize();
const petalRays=Array.from({length:8},(_,i)=>petalX.clone().multiplyScalar(Math.cos(i*Math.PI/4)).addScaledVector(petalY,Math.sin(i*Math.PI/4)));
const petalAxes=petalRays.map(radial=>radial.clone().cross(facing).normalize().toArray());
function rose(a:Builder,s:Leaves){
  const foot=new T.Vector3(-pitch,1.626,.014),knee=new T.Vector3(-.760,1.815,.026),end=budPoint;
  a.rod(foot.toArray(),knee.toArray(),.013,'shadePetiole',.011);
  a.rod(knee.toArray(),end.toArray(),.011,'shadePetiole',.007);
  for(let i=0;i<6;i++){
    const side=i%2?-1:1,t=.11+i*.112,start=foot.clone().lerp(end,t);
    const tip=start.clone().add(new T.Vector3(side*(.098+.06*Math.sin(i+1)),.035+.04*Math.sin(i*2),.06*Math.cos(i*2+.5)));
    blade(s,start,tip,.032,.027,'#653f4c','#a46b64');
  }
  a.ball(...bud,.036,.037,.036,'shadePetiole',9);
}
function fern(a:Builder,s:Leaves){
  for(let j=0;j<6;j++){
    const angle=j*2.399+.25,dir=new T.Vector3(Math.cos(angle),0,Math.sin(angle)),side=new T.Vector3(-dir.z,0,dir.x);
    const base=new T.Vector3(0,1.622,.014),h=.18+.114*(.5+.5*Math.cos(j*1.6)),span=.17+.045*Math.sin(j*.9);
    const spine=(u:number)=>base.clone().addScaledVector(dir,span*Math.pow(u,1.56)).addScaledVector(up,h*(1-Math.cos(u*Math.PI*.86))*.5+.08*Math.sin(u*Math.PI));
    for(let k=0;k<4;k++)a.rod(spine(k/4).toArray(),spine((k+1)/4).toArray(),.0058-.0008*k,'gardenRachis',.005-.0008*k,6);
    for(let k=1;k<7;k++){
      const u=k/7,start=spine(u),length=.083*Math.sin(Math.PI*u)*(.94+.1*Math.cos(j+k));
      for(const sign of [-1,1]){
        const tip=start.clone().addScaledVector(side,sign*length).addScaledVector(dir,.035).addScaledVector(up,.029);
        blade(s,start,tip,length*.29+.002,.011,'#704e52','#ba906d');
      }
    }
  }
}
function begonia(a:Builder,s:Leaves){
  const base=new T.Vector3(pitch,1.618,.010);
  for(let j=0;j<7;j++){
    const phi=j*2.399+1.07,dx=Math.cos(phi),dz=Math.sin(phi);
    const stalk=base.clone().add(new T.Vector3(dx*.064,.080+.095*((j%3)/2),dz*.064));
    a.rod(base.toArray(),stalk.toArray(),.0055,'shadePetiole',.0045,6);
    const tip=stalk.clone().add(new T.Vector3(dx*.165,.018+.045*(j%2),dz*.165));
    blade(s,stalk,tip,.064,.050,'#542e47','#c18791',true);
    const mid=stalk.clone().lerp(tip,.52);mid.y+=.050;
    a.rod(stalk.toArray(),mid.toArray(),.0034,'gardenRachis',.0024,5);
  }
}
function petal(a:Builder,i:number){
  const radial=petalRays[i],lateral=new T.Vector3(...petalAxes[i]),s=leaves();
  const form=(length:number,width:number,shift:number)=>tissue(s,(u,v)=>{
    const envelope=Math.pow(Math.max(.0001,Math.sin(u*Math.PI)),.57);
    const p=budPoint.clone().addScaledVector(radial,.014+length*u).addScaledVector(lateral,width*envelope*v);
    return p.addScaledVector(facing,shift+.032*Math.sin(u*Math.PI)+.018*envelope*v*v+.025*u*u);
  },i%2?'#8b364b':'#963849',i%2?'#f49a94':'#efb1a1',7,6);
  form(.147,.060,-.008);
  if(i%2===0)form(.103,.045,.020);
  addTissue(a,s);
}

const drawerTravel=.695,baizePitch=-1.34;
const keyRest:XYZ=[0,1.095,.365];
const offeredKey:XYZ=[keyRest[0],keyRest[1],keyRest[2]+drawerTravel];

function drawerHousing(a:Builder){
  a.box(0,.963,.228,1.12,.050,.93,'woodgrain');
  a.box(0,1.095,-.219,1.12,.236,.042,'oak');
  for(const s of [-1,1]){
    a.box(s*.538,1.095,.23,.044,.236,.924,'oak');
    a.box(s*.487,1.014,.227,.051,.021,.885,'shadeBlackBrass');
    a.box(s*.546,1.093,.699,.038,.224,.019,'shadeBlackBrass');
  }
  a.box(.395,1.180,.664,.102,.046,.067,'shadeBlackBrass');
}

function seedDrawer(a:Builder){
  a.box(0,1.029,.235,.973,.036,.847,'woodgrain');
  for(const s of [-1,1]){
    a.box(s*.471,1.077,.244,.029,.080,.833,'oak');
    a.box(s*.470,1.120,.245,.035,.009,.834,'shadeBlackBrass');
  }
  a.box(0,1.072,-.175,.951,.082,.022,'oak');
  a.box(0,1.085,.679,1.016,.212,.057,'woodgrain');
  a.box(0,1.084,.710,.924,.156,.014,'oak');
  for(const s of [-1,1]){
    a.box(0,1.085+s*.077,.720,.922,.008,.006,'shadeBlackBrass');
    a.box(s*.46,1.085,.720,.008,.152,.006,'shadeBlackBrass');
    a.cyl(s*.268,1.084,.722,.035,.035,.015,'shadeBlackBrass',12,Math.PI/2);
    a.ball(s*.268,1.084,.742,.019,.019,.026,'shadeBrightBrass',8);
    a.rod([s*.268,1.084,.743],[s*.217,1.065,.769],.011,'shadeBrightBrass');
  }
  a.rod([-.218,1.065,.769],[.218,1.065,.769],.014,'shadeBrightBrass',.014,12);
  a.box(0,1.060,.359,.89,.276,.028,'shadeBlackBrass',baizePitch);
  a.box(0,1.070,.362,.864,.252,.024,'shadeBaize',baizePitch);
}

function seedDrawerKey(a:Builder){
  const first=a.parts.length;
  drawWardKey(a,[0,0,0],chapterKeyLength.garden,-.12);
  const mounting=new T.Matrix4().makeRotationX(baizePitch).setPosition(...keyRest);
  for(let i=first;i<a.parts.length;i++)a.parts[i].m.premultiply(mounting);
}

export const shadeFrames:HouseObject={
  id:'shadeframes',room:'garden',revision:'orangery-sashes-1',usesHomeLighting:true,
  name:['Теневые рамы','Shade frames'],
  goal:['Сдвигайте обе рамы. Тень на белой плитке должна совпасть с биркой каждого растения.','Slide both frames. Match the shadow on each white tile to the tag on its pot.'],
  success:['Ключ лежит в семенном ящике.','The key lies in the seed drawer.'],
  working:['Камелия раскрывается, под столом выдвигается ящик.','The camellia opens and the seed drawer slides out.'],
  origin:[3.72,-4.795,1.34],yaw,eye:[.04,2.45,3.10],look:[.09,1.52,-.04],width:3.44,height:2.96,
  voice:'metal',completionSeconds:1.92,latches:true,pickup:{point:offeredKey,radius:.287},
  controls:grilles.map(g=>({id:g.id,label:g.label,point:gripAt(g),min:0,max:2,start:0,goal:g.id==='wide'?2:1,step:g.step,axis:[1,0,0],radius:.095})),
  isSolved:read=>matching(read)===3,feedback:read=>feedback[matching(read)],
  build({a,part}){
    materials(a);
    part('support',()=>{casework(a);drawerHousing(a);});
    part('seed-drawer',()=>seedDrawer(a));
    part('drawer-catch',()=>{
      a.box(.395,1.141,.689,.043,.072,.021,'shadeBrightBrass');
    });
    part('reward-key',()=>seedDrawerKey(a));
    part('planters',()=>{
      const foliage=leaves();
      potCenters.forEach((_,i)=>plantPot(a,i));
      rose(a,foliage);fern(a,foliage);begonia(a,foliage);addTissue(a,foliage);
    });
    part('stamens',()=>{
      a.ball(...budPoint.clone().addScaledVector(facing,.036).toArray(),.030,.028,.031,'gardenPollen',12);
      for(const ray of petalRays){
        const root=budPoint.clone().addScaledVector(ray,.014);
        const tip=root.clone().addScaledVector(ray,.010).addScaledVector(facing,.048);
        a.rod(root.toArray(),tip.toArray(),.0038,'gardenPollen',.003,6);
        a.ball(...tip.toArray(),.008,.006,.007,'shadeBrightBrass',8);
      }
    });
    petalRays.forEach((_,i)=>part('bloom'+i,()=>petal(a,i)));
    for(const g of grilles){
      const blades=slats(g);
      part(g.id,()=>slidingScreen(a,g,blades));
      part(g.id+'-shadow',()=>projectedGrille(a,g,blades));
    }
  },
  pose(p){
    for(const g of grilles){
      const part=g.id+'-shadow';
      p.visible(part,p.homeLighting!==false);
      p.shift(part,p.shown(g.id)*g.step,0,0);
    }
    const bloom=T.MathUtils.smoothstep(p.done,.02,.98);
    for(let i=0;i<petalAxes.length;i++)p.turn('bloom'+i,bud,petalAxes[i],(1-bloom)*(1.43+(i%2)*.055));
    p.visible('stamens',bloom>.08);
    const lift=T.MathUtils.smoothstep(p.phase,.08,.24);
    const travel=drawerTravel*T.MathUtils.smoothstep(p.phase,.25,.91);
    p.shift('drawer-catch',0,.055*lift,0);
    p.shift('seed-drawer',0,0,travel);
    p.shift('reward-key',0,0,travel);
    p.visible('reward-key',travel>.006&&!p.keyTaken);
  }
};
