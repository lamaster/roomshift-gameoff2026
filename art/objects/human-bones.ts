import * as T from 'three';
import type {Builder} from '../../src/geometry';
import {finish} from '../era-craft';

type Section=[number,number,number,number,number?];
type Outline=[number,number][];
const ivory='osteology-cortical',warm='osteology-trabecular',enamel='osteology-enamel',cartilage='osteology-cartilage',cavity='osteology-shadow';
export function boneMaterials(a:Builder){
  finish(a,ivory,'#e9d2aa',.045,.74,.059);
  finish(a,warm,'#c5aa85',.045,.82,.04);
  finish(a,enamel,'#f4e4c5',.06,.46,.057);
  finish(a,cartilage,'#c2b9a7',.035,.73,.04);
  finish(a,cavity,'#5d514a',.03,.86);
}
function sweep(a:Builder,rings:Section[],material=ivory,sides=8){
  const p:number[]=[],colors:number[]=[],index:number[]=[];
  const tangent=new T.Vector3(),right=new T.Vector3(),depth=new T.Vector3(),pole=new T.Vector3(0,0,1),backup=new T.Vector3(0,1,0);
  for(let i=0;i<rings.length;i++){
    const [x,y,z,r,rz=r]=rings[i],prev=rings[Math.max(i-1,0)],next=rings[Math.min(i+1,rings.length-1)];
    tangent.set(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize();
    right.crossVectors(tangent,Math.abs(tangent.z)<.93?pole:backup).normalize();
    depth.crossVectors(right,tangent).normalize();
    for(let j=0;j<sides;j++){
      const t=j*Math.PI*2/sides,u=Math.cos(t)*r,v=Math.sin(t)*rz,relief=1+.035*Math.sin(3*t+i*.53);
      p.push(x+relief*(right.x*u+depth.x*v),y+relief*(right.y*u+depth.y*v),z+relief*(right.z*u+depth.z*v));
      const fleck=.925+.05*Math.sin(t*3+i*1.41)+.022*Math.sin(i*2.16-j*.72);
      colors.push(fleck,Math.min(1,fleck+.006),Math.min(1,fleck+.013));
    }
  }
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<sides;j++){
    const k=(j+1)%sides,lo=i*sides,hi=lo+sides;
    index.push(lo+j,hi+j,lo+k,lo+k,hi+j,hi+k);
  }
  const end=(rings.length-1)*sides;
  for(let j=1;j<sides-1;j++)index.push(0,j,j+1,end,end+j+1,end+j);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(index);g.computeVertexNormals();a.add(g,material,new T.Matrix4());
}
function plaque(a:Builder,outline:Outline,holes:Outline[],z:number,depth:number,bevel:number,material=ivory,warp?:(x:number,y:number)=>number){
  const path=(p:T.Path,pts:Outline)=>{p.moveTo(...pts[0]);for(const pt of pts.slice(1))p.lineTo(...pt);p.closePath();};
  const shape=new T.Shape();path(shape,outline);
  for(const points of holes){const hole=new T.Path();path(hole,points);shape.holes.push(hole);}
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:4});
  const pos=g.getAttribute('position');
  if(warp){for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)+warp(pos.getX(i),pos.getY(i)));g.computeVertexNormals();}
  a.add(g,material,new T.Matrix4().makeTranslation(0,0,z));
}
function oval(x:number,y:number,rx:number,ry:number,angle=0,n=12):Outline{
  return Array.from({length:n},(_,i)=>{const t=i*2*Math.PI/n,u=rx*Math.cos(t),v=ry*Math.sin(t);return [x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle)];});
}
function sideOutline(points:Outline,k:number,x:number,y:number):Outline{return points.map(([u,v])=>[x+k*u,y+v]);}
function mirror(points:Section[],k:number):Section[]{return points.map(([x,y,z,r,rz])=>[x*k,y,z,r,rz??r]);}
function skull(a:Builder){
  a.ball(0,3.092,.112,.136,.145,.126,ivory,15);
  a.ball(0,3.049,.092,.122,.11,.114,warm,12);
  a.ball(0,2.961,.107,.066,.061,.066,ivory,10);
  const face=sideOutline([[-.108,.072],[-.12,.039],[-.116,-.012],[-.100,-.041],[-.080,-.050],[-.066,-.082],[-.052,-.1],[-.025,-.104],[0,-.101],[.025,-.104],[.052,-.1],[.066,-.082],[.080,-.05],[.100,-.041],[.116,-.012],[.12,.039],[.108,.072],[.077,.091],[.027,.102],[-.027,.102],[-.077,.091]],1,0,3.044);
  const nasal:Outline=[[0,3.035],[-.016,2.994],[-.018,2.982],[-.008,2.977],[0,2.983],[.009,2.977],[.019,2.983],[.014,3.001]];
  plaque(a,face,[oval(-.057,3.053,.041,.032,-.19),oval(.057,3.053,.041,.032,.19),nasal],.216,.042,.0045,ivory,x=>-.92*x*x);
  for(const k of [-1,1]){
    a.ball(k*.024,2.905,.118,.018,.014,.024,ivory,8);
    a.ball(k*.057,3.054,.217,.041,.031,.014,cavity,9);
    sweep(a,mirror([[.030,3.090,.256,.012],[.062,3.097,.254,.013],[.094,3.083,.241,.010],[.112,3.061,.224,.008]],k),ivory,6);
    sweep(a,mirror([[.101,3.029,.218,.011],[.125,3.030,.166,.012],[.122,3.015,.124,.010],[.107,3.008,.109,.008]],k),warm,6);
    sweep(a,mirror([[.104,3.016,.157,.017],[.103,2.977,.163,.014],[.088,2.924,.196,.021],[.052,2.904,.25,.018],[.015,2.905,.273,.014]],k),ivory,7);
  }
  sweep(a,[[-.049,2.915,.254,.015],[0,2.903,.277,.016],[.049,2.915,.254,.015]],ivory,7);
  for(let i=-4;i<=4;i++){
    const x=i*.0113,bow=Math.abs(i)/4;
    a.ball(x,2.938+.004*bow,.271-.023*bow*bow,.0057,.009,.006,enamel,6);
    a.ball(x*.965,2.925+.004*bow,.268-.022*bow*bow,.0056,.006,.005,enamel,6);
  }
  sweep(a,[[0,3.075,.26,.008],[0,3.036,.273,.008],[.002,3.009,.274,.005]],ivory,6);
}
function spine(a:Builder){
  sweep(a,[[0,2.029,.123,.026],[0,2.192,.107,.026],[0,2.382,.078,.021],[0,2.563,.090,.020],[0,2.704,.118,.016],[0,2.895,.116,.014]],cartilage,8);
  for(let i=0;i<24;i++){
    const lumbar=i<5,cervical=i>=17,y=lumbar?2.04+i*.039:cervical?2.679+(i-17)*.0345:2.231+(i-5)*.0379;
    const r=lumbar?.045-i*.0011:cervical?.025-(i-17)*.00085:.037-(i-5)*.00068;
    const z=.101+.023*Math.cos((y-2.04)*8.2),h=lumbar?.034:cervical?.025:.030;
    a.ball(0,y,z,r*1.12,h*.66,r*.88,ivory,8);
    a.ball(0,y-h*.65,z,r*.91,.0047,r*.76,cartilage,7);
    for(const k of [-1,1])a.rod([k*r*.58,y+.001,z-.01],[k*r*1.59,y+.009,z-.029],r*.25,warm,r*.17,5);
    a.rod([0,y+.002,z-.013],[0,y-.012,z-.052],r*.31,warm,r*.1,5);
  }
  a.torus(0,2.897,.118,.026,.007,ivory,Math.PI/2);
}
function ribcage(a:Builder){
  for(const k of [-1,1]){
    const blade=sideOutline([[.23,.105],[.299,.073],[.274,.008],[.197,-.106],[.162,-.117],[.143,-.071],[.173,.036]],k,0,2.575);
    plaque(a,blade,[],.047,.016,.005,warm);
    sweep(a,mirror([[.023,2.648,.202,.014],[.087,2.674,.195,.014],[.156,2.69,.153,.012],[.24,2.696,.127,.011],[.291,2.682,.119,.014],[.309,2.672,.122,.012]],k),ivory,8);
    for(let i=0;i<12;i++){
      const t=i/11,y=2.649-i*.0350,width=.135+.158*Math.sin(Math.PI*(.085+t*.82)),r=.0109-.0033*t;
      const start:Section[]=[[.031,y,.102,r*.75],[width*.35,y+.009,.073,r],[width*.73,y-.006,.066,r],[width*.95,y-.039,.090,r],[width,y-.074,.136,r],[width*.91,y-.101,.190,r],[width*(i>9?.64:.68),y-.116,.219,r*.83]];
      if(i<10)start.push([width*.44,y-.131,.239,r*.81]);else start.push([width*.53,y-.127,.219,r*.41]);
      sweep(a,mirror(start,k),ivory,6);
      if(i<10){
        const endY=i<7?2.621-i*.049:2.332-(i-7)*.011;
        sweep(a,mirror([[width*.44,y-.131,.239,r*.8],[width*.30,y-.128,.250,r*.81],[.057+(i<7?0:(i-6)*.020),endY-.025,.263,r*.78],[.022+(i<7?0:(i-6)*.021),endY,.265,r*.59]],k),cartilage,6);
      }
    }
  }
  plaque(a,[[-.037,2.661],[-.018,2.655],[0,2.645],[.018,2.655],[.037,2.661],[.045,2.625],[.021,2.594],[.021,2.437],[.028,2.392],[.014,2.337],[0,2.294],[-.009,2.32],[-.02,2.385],[-.017,2.467],[-.022,2.594],[-.045,2.625]],[],.246,.021,.004);
  for(let i=0;i<3;i++)a.rod([-.017,2.53-i*.057,.271],[.017,2.53-i*.057,.271],.0021,warm,undefined,5);
}
function pelvis(a:Builder){
  for(const k of [-1,1]){
    const wing=sideOutline([[.013,.062],[.055,.108],[.124,.150],[.181,.155],[.220,.133],[.235,.102],[.221,.066],[.199,.031],[.192,.005],[.174,-.023],[.158,-.067],[.138,-.111],[.095,-.128],[.049,-.103],[.010,-.078],[.007,-.048],[.042,-.018],[.061,.005],[.039,.035]],k,0,1.983);
    plaque(a,wing,[oval(k*.097,1.918,.049,.028,k*.47)],.119,.056,.009,ivory,(x,y)=>-.2*Math.abs(x)+.16*(2-y));
    sweep(a,mirror([[.062,2.091,.130,.011],[.135,2.135,.125,.014],[.181,2.134,.115,.015],[.214,2.114,.112,.010]],k),ivory,7);
    a.ball(k*.166,1.952,.162,.043,.039,.021,warm,9);
  }
  plaque(a,[[-.045,2.06],[.045,2.06],[.060,2.009],[.043,1.975],[.020,1.946],[.001,1.923],[-.030,1.959],[-.05,2.005]],[],.091,.051,.007,warm);
  for(const k of [-1,1])for(let i=0;i<3;i++)a.ball(k*(.028-i*.006),2.027-i*.03,.15,.0053,.0068,.0037,cavity,6);
  a.rod([-.018,1.914,.197],[.018,1.914,.197],.0085,cartilage,undefined,6);
}
function humerus(a:Builder,k:number){
  sweep(a,mirror([[.326,2.675,.137,.031,.030],[.343,2.663,.139,.053,.045],[.359,2.626,.140,.040],[.370,2.555,.146,.027],[.387,2.438,.153,.022,.021],[.400,2.350,.156,.022],[.412,2.267,.148,.027],[.416,2.224,.153,.044,.030],[.415,2.203,.157,.035,.024]],k),ivory,9);
  a.ball(k*.328,2.662,.131,.043,.043,.041,ivory,10);
  a.ball(k*.371,2.642,.156,.022,.032,.021,warm,8);
  a.ball(k*.394,2.209,.156,.028,.025,.025,ivory,9);
  a.ball(k*.435,2.208,.155,.020,.023,.022,ivory,8);
}
function forearm(a:Builder,k:number){
  sweep(a,mirror([[.398,2.221,.127,.019],[.405,2.198,.138,.026],[.405,2.172,.158,.024],[.413,2.126,.157,.017],[.434,2.008,.161,.011],[.450,1.897,.167,.010],[.466,1.793,.175,.015],[.471,1.776,.177,.010]],k),ivory,8);
  sweep(a,mirror([[.438,2.194,.169,.019,.016],[.438,2.179,.17,.019,.018],[.439,2.163,.169,.011],[.443,2.133,.164,.016],[.461,2.055,.156,.014],[.474,1.977,.164,.012],[.486,1.899,.172,.014],[.504,1.797,.175,.025,.018],[.510,1.772,.173,.019,.016],[.517,1.763,.176,.008]],k),ivory,8);
}
function femur(a:Builder,k:number){
  sweep(a,mirror([[.155,1.951,.167,.034],[.159,1.937,.177,.044],[.182,1.913,.176,.026],[.205,1.888,.168,.034],[.202,1.84,.167,.039],[.187,1.756,.162,.031],[.162,1.605,.184,.026],[.143,1.452,.176,.028],[.137,1.359,.159,.036],[.135,1.316,.151,.055,.043],[.135,1.291,.155,.043,.038]],k),ivory,10);
  a.ball(k*.213,1.889,.153,.035,.046,.032,warm,9);
  for(const o of [-1,1])a.ball(k*.135+o*.029,1.301,.144,.029,.035,.038,ivory,9);
  a.ball(k*.135,1.311,.195,.028,.032,.013,enamel,8);
}
function shin(a:Builder,k:number){
  sweep(a,mirror([[.136,1.272,.155,.048,.037],[.139,1.245,.165,.042],[.141,1.207,.173,.030],[.146,1.133,.177,.029,.024],[.152,1.030,.168,.022],[.161,.871,.152,.018],[.168,.725,.15,.021],[.169,.665,.156,.030,.025],[.153,.641,.16,.019],[.143,.635,.164,.010]],k),ivory,9);
  sweep(a,mirror([[.184,1.239,.132,.017],[.185,1.222,.136,.017],[.180,1.189,.141,.010],[.181,1.061,.147,.008],[.194,.87,.144,.008],[.203,.722,.150,.010],[.207,.652,.152,.017],[.202,.628,.156,.010]],k),warm,7);
  sweep(a,mirror([[.137,1.232,.196,.010],[.146,1.190,.199,.012],[.150,1.079,.192,.006],[.158,.938,.175,.003]],k),ivory,6);
}
function handsAndFeet(a:Builder){
  for(const k of [-1,1]){
    for(let i=0;i<7;i++){
      const col=i%4,row=Math.floor(i/4);
      a.ball(k*(.464+col*.014),1.746-row*.017,.174+(col%2)*.005,.012,.011,.010,ivory,6);
    }
    for(let i=0;i<5;i++){
      const thumb=i===4,x=.464+i*.015,startY=1.724+(thumb?.014:0),len=[.175,.198,.21,.194,.115][i];
      const dx=[-.019,-.008,.008,.025,.070][i],dy=len*(thumb?.66:1),f=thumb?.47:.39;
      sweep(a,mirror([[x,startY,.182,.0078],[x+dx*.38,startY-dy*f*.48,.188,.006],[x+dx*.60,startY-dy*f,.194,.009]],k),ivory,6);
      for(let j=0;j<(thumb?2:3);j++){
        const t=j/(thumb?2:3),u=(j+1)/(thumb?2:3),off=.004;
        const point=(v:number,h:number):Section=>[x+dx*(.6+.4*v),startY-dy*(f+(1-f)*v)-h,.194+.017*v,.0067-v*.0027];
        sweep(a,mirror([point(t,off),point((t+u)/2,0),point(u,-.001)],k),ivory,5);
      }
    }
    a.ball(k*.173,.6,.147,.044,.047,.048,ivory,8);a.ball(k*.179,.566,.115,.047,.034,.063,warm,8);
    for(let t=0;t<5;t++){
      const x=.15+t*.017,dx=.025+(t-2)*.009,toeZ=.368-t*.014;
      sweep(a,mirror([[x,.574,.162,.015],[x+dx*.3,.560,.207,.013],[x+dx*.64,.533,.254,.009],[x+dx,.529,toeZ-.065,.014]],k),ivory,6);
      sweep(a,mirror([[x+dx,.527,toeZ-.058,.011],[x+dx+.008,.522,toeZ-.031,.010],[x+dx+.013,.519,toeZ,.007]],k),ivory,6);
    }
  }
}
export type Bones='spine'|'pelvis'|'ribcage'|'skull'|'rightHumerus'|'leftHumerus'|'rightForearm'|'leftForearm'|'rightFemur'|'leftFemur'|'rightShin'|'leftShin';
const models:Record<Bones,(a:Builder)=>void>={spine,pelvis,ribcage,skull,rightHumerus:a=>humerus(a,-1),leftHumerus:a=>humerus(a,1),rightForearm:a=>forearm(a,-1),leftForearm:a=>forearm(a,1),rightFemur:a=>femur(a,-1),leftFemur:a=>femur(a,1),rightShin:a=>shin(a,-1),leftShin:a=>shin(a,1)};
export function drawBones(a:Builder,which:Bones|'fixed'){if(which==='fixed')handsAndFeet(a);else models[which](a);}
