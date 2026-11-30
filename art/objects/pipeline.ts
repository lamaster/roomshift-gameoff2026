import * as T from 'three';
import type {Builder} from '../../src/geometry';
import type {HouseObject,XYZ} from '../../src/objects/types';

const tau=2*Math.PI;
const supply=-.29,receiver=-.073,sleeveStart=-.607,trunkY=.655,tubeZ=-.105;
const plantRoot:XYZ=[.626,.355,.105],flowerCenter:XYZ=[.666,.879,.149];
const spout:XYZ=[.39,.76,.087],dripBase:XYZ=[supply,trunkY-.031,tubeZ];
const petals=6,potX=.589,potZ=.112;
function materialSet(a:Builder){
  a.material('glasshouseCopper',{color:'#ae765a',metalness:.55,roughness:.40}).userData.spec=.57;
  a.material('glasshouseNipple',{color:'#916051',metalness:.46,roughness:.48}).userData.spec=.46;
  a.material('glasshouseCopperRim',{color:'#cdb085',metalness:.61,roughness:.35}).userData.spec=.68;
  a.material('glasshouseFlow',{color:'#abc4d2',roughness:.21,metalness:.27,emissive:'#86abc2',emissiveIntensity:.49}).userData.spec=.65;
  a.material('glasshouseFoam',{color:'#e4e1cd',roughness:.23,emissive:'#c0cfcb',emissiveIntensity:.33}).userData.spec=.61;
  a.material('glasshouseGland',{color:'#924a43',roughness:.42,metalness:.32}).userData.spec=.44;
  a.material('glasshouseWetEarth',{color:'#41332c',roughness:.41}).userData.spec=.27;
  a.material('glasshousePetal',{color:'#fff2df',roughness:.62,side:T.DoubleSide}).userData.spec=.22;
  a.material('glasshouseLeaf',{color:'#d7b5b7',roughness:.58,side:T.DoubleSide}).userData.spec=.21;
  a.material('glasshousePistil',{color:'#e6b34f',roughness:.40}).userData.spec=.31;
  a.material('glasshouseAnther',{color:'#453548',roughness:.69});
}
function pathTube(a:Builder,coords:XYZ[],radius:number,mat:string){
  const p=coords.map(q=>new T.Vector3(...q)),curve=new T.CurvePath<T.Vector3>();
  let last=p[0];
  for(let i=1;i<p.length-1;i++){
    const u=p[i],v=p[i+1],back=last.clone().sub(u),front=v.clone().sub(u);
    const inset=Math.min(back.length()*.38,front.length()*.38,Math.max(radius*2.25,.048));
    const left=u.clone().addScaledVector(back.normalize(),inset),right=u.clone().addScaledVector(front.normalize(),inset);
    curve.add(new T.LineCurve3(last,left));
    curve.add(new T.QuadraticBezierCurve3(left,u,right));last=right;
  }
  curve.add(new T.LineCurve3(last,p[p.length-1]));
  a.add(new T.TubeGeometry(curve,Math.max(12,coords.length*4),radius,10,false),mat,new T.Matrix4());
}
function turned(a:Builder,at:XYZ,to:XYZ,profile:number[][],material:string,count=20){
  const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),count);
  const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...to).normalize());
  const m=new T.Matrix4().compose(new T.Vector3(...at),rotation,new T.Vector3(1,1,1));
  a.add(g,material,m,true);
}
function xPipe(a:Builder,start:number,end:number,r:number){
  const l=end-start,h=.013;
  turned(a,[start,trunkY,tubeZ],[1,0,0],[[r-h,0],[r,0],[r,l],[r-h,l],[r-h,0]],'glasshouseCopper');
  const x=end<0?end:start;
  turned(a,[x-.009,trunkY,tubeZ],[1,0,0],[[r-h,0],[r+.007,0],[r+.009,.013],[r+.002,.021],[r-h,.021]],'glasshouseCopperRim');
}
function circleHardware(a:Builder,x:number,at:number,z:number,r:number){
  a.torus(x,at,z,r,.010,'glasshouseCopperRim',Math.PI/2);
}
function supplyLine(a:Builder){
  pathTube(a,[[-.425,-.944,-2.562],[-.186,-.944,-2.47],[-.130,-1.035,-2.284],[-.130,-1.035,-1.77],[-.841,-1.035,-1.24],[-.841,-1.035,-.105],[-.841,.623,-.105],[-.787,trunkY,tubeZ],[-.757,trunkY,tubeZ]],.052,'glasshouseCopper');
  for(const y of [-.94,-.72,-.23,.29,.47]){
    a.cyl(-.841,y,tubeZ,.074,.072,.035,'glasshouseNipple',13);
    circleHardware(a,-.841,y+.018,tubeZ,.065);
  }
  for(const z of [-1.13,-.39]){
    a.box(-.84,-1.126,z,.214,.068,.106,'gardenIron');
    a.torus(-.841,-1.035,z,.055,.015,'gardenBrass');
  }
}
function flowerPot(a:Builder){
  const x=potX,z=potZ;
  a.lathe(x,-.138,z,[[.23,0],[.269,.009],[.283,.04],[.301,.084],[.312,.105],[.304,.124],[.281,.124],[.263,.076],[.078,.056],[0,.056]],'gardenTerra',28);
  a.lathe(x,-.01,z,[[.127,0],[.157,0],[.170,.025],[.165,.053],[.183,.079],[.228,.253],[.252,.271],[.259,.297],[.258,.345],[.245,.367],[.221,.367],[.213,.326],[.161,.088],[.130,.050],[.127,0]],'gardenTerra',28);
  a.torus(x,.286,z,.255,.011,'gardenPotLip',Math.PI/2);a.torus(x,.340,z,.249,.008,'gardenPotLip',Math.PI/2);
  for(let i=0;i<12;i++){
    const t=i*tau/12;
    a.rod([x+Math.cos(t)*.181,.079,z+Math.sin(t)*.181],[x+Math.cos(t)*.222,.248,z+Math.sin(t)*.222],.005,'gardenPotLip',.008,5);
  }
  a.cyl(x,.313,z,.227,.203,.030,'gardenSoil',26);
}
function planterStand(a:Builder){
  const x=potX,z=potZ;
  a.torus(x,-.118,z,.243,.035,'gardenIron',Math.PI/2);
  for(let i=0;i<3;i++){
    const az=i*tau/3+.42,dx=Math.cos(az),dz=Math.sin(az);
    const around=(r:number,h:number):XYZ=>[x+dx*r,h,z+dz*r];
    pathTube(a,[around(.249,-.123),around(.196,-.190),around(.099,-.324),around(.102,-.548),around(.227,-.847),around(.292,-1.091)],.026,'gardenIron');
    a.ball(...around(.29,-1.115),.058,.046,.059,'gardenBronze',10);
    pathTube(a,[around(.19,-.201),around(.255,-.220),around(.271,-.266),around(.246,-.318),around(.16,-.323)],.015,'gardenBrass');
  }
  a.torus(x,-.342,z,.102,.02,'gardenPatina',Math.PI/2);
  a.torus(x,-.823,z,.205,.015,'gardenPatina',Math.PI/2);
}
function overflowBowl(a:Builder){
  const x=-.163,z=tubeZ;
  a.lathe(x,-.022,z,[[0,0],[.092,0],[.101,.013],[.068,.043],[.115,.066],[.195,.102],[.218,.147],[.215,.164],[.202,.164],[.188,.129],[.105,.086],[.047,.075],[0,.075]],'gardenBronze',24);
  a.torus(x,.142,z,.211,.012,'glasshouseCopperRim',Math.PI/2);
  a.cyl(x,.093,z,.151,.14,.008,'gardenWater',22);
  pathTube(a,[[x,.014,z],[x,-.12,z],[x,-.152,-.31],[-.70,-.152,-.31],[-.841,-.102,-.105]],.020,'gardenBronze');
  for(const s of [-1,1]){
    a.rod([-.827,-.238,tubeZ],[x+s*.092,.021,z+.033*s],.016,'gardenIron',.021,8);
  }
}
function pipeWork(a:Builder){
  xPipe(a,-.775,supply,.057);
  xPipe(a,receiver,.25,.061);
  pathTube(a,[[.246,trunkY,tubeZ],[.299,trunkY,tubeZ],[.355,.716,-.101],[.355,.855,-.085],[.393,.905,-.018],[.391,.899,.047],[.391,.854,.087],[.39,.786,.087]],.045,'glasshouseCopper');
  turned(a,[spout[0],spout[1]+.027,spout[2]],[0,-1,0],[[.032,0],[.059,0],[.055,.029],[.043,.036],[.033,.036],[.032,0]],'glasshouseCopperRim',18);
  for(const x of [-.774,.194]){
    turned(a,[x,trunkY,tubeZ],[1,0,0],[[.059,0],[.079,0],[.080,.023],[.062,.034]],'glasshouseNipple',16);
  }
  pathTube(a,[[.17,trunkY-.064,tubeZ],[.17,.484,tubeZ],[.20,.429,tubeZ],[.49,.273,tubeZ],[.546,.216,-.078]],.015,'gardenIron');
}
function slidingSleeve(a:Builder){
  const x=sleeveStart,r=.108;
  turned(a,[x,trunkY,tubeZ],[1,0,0],[[.065,-.214],[.109,-.214],[.114,-.198],[.109,-.178],[.093,-.165],[.093,-.130],[r,-.111],[r,.102],[.096,.119],[.097,.155],[.113,.171],[.120,.195],[.113,.215],[.066,.215],[.066,-.214]],'glasshouseCopperRim',24);
  turned(a,[x,trunkY,tubeZ],[1,0,0],[[r,-.103],[.111,-.099],[.111,.096],[r,.103]],'glasshouseGland',22);
  for(let j=0;j<14;j++){
    const t=tau*j/14,co=Math.cos(t),si=Math.sin(t);
    a.rod([x-.097,trunkY+.111*co,tubeZ+.111*si],[x+.092,trunkY+.111*co,tubeZ+.111*si],.008,'glasshouseNipple',.008,6);
  }
}
function sheet(a:Builder,rows:number,cols:number,material:string,evaluate:(u:number,v:number)=>[T.Vector3,T.Color]){
  const positions:number[]=[],colors:number[]=[],tex:number[]=[],indices:number[]=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=j/rows,v=2*i/cols-1,[pos,col]=evaluate(u,v);
    positions.push(pos.x,pos.y,pos.z);colors.push(col.r,col.g,col.b);tex.push((v+1)/2,u);
    if(i<cols&&j<rows){
      const at=j*(cols+1)+i,down=at+cols+1;indices.push(at,down,at+1,at+1,down,down+1);
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setIndex(indices);g.computeVertexNormals();a.add(g,material,new T.Matrix4());
}
function lanceLeaf(a:Builder,base:XYZ,tip:XYZ,width:number,vein:string){
  const start=new T.Vector3(...base),delta=new T.Vector3(...tip).sub(start),side=new T.Vector3(delta.z,0,-delta.x).normalize();
  const deep=new T.Color('#574650'),lit=new T.Color('#ab8583');
  sheet(a,7,4,'glasshouseLeaf',(u,v)=>{
    const spread=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.81);
    const lift=spread*.047+.016*Math.sin(u*Math.PI*2);
    const pos=start.clone().addScaledVector(delta,u).addScaledVector(side,width*spread*v);
    pos.y+=lift+spread*.025*(1-Math.abs(v));
    const c=deep.clone().lerp(lit,.46+.29*(1-Math.abs(v))+.14*u);
    return [pos,c];
  });
  const mid=start.clone().lerp(new T.Vector3(...tip),.5);mid.y+=.071;
  pathTube(a,[base,mid.toArray(),tip],.004,vein);
}
function flowerStem(a:Builder){
  const start=plantRoot,head=flowerCenter;
  pathTube(a,[start,[.630,.455,.101],[.593,.578,.086],[.618,.730,.119],head],.012,'gardenStalk');
  pathTube(a,[[.604,.563,.091],[.733,.637,.053],[.793,.748,.025],[.787,.799,.037]],.007,'gardenStalk');
  a.ball(.786,.808,.039,.032,.055,.034,'gardenRachis',10);
  const leaves:[XYZ,XYZ,number][]=[
    [[.627,.410,.10],[.421,.421,.236],.066],[[.608,.468,.093],[.897,.526,.137],.052],
    [[.597,.593,.089],[.452,.665,-.012],.042],[[.621,.717,.112],[.747,.761,.211],.027]
  ];
  for(const [root,tip,r] of leaves)lanceLeaf(a,root,tip,r,'gardenStalk');
  const heart=new T.Vector3(...head);
  const face=new T.Vector3(.04,.56,.83).normalize(),dirX=new T.Vector3(1,0,-.048).normalize(),dirY=face.clone().cross(dirX).normalize();
  const pod=heart.clone().addScaledVector(face,-.012);
  a.ball(...pod.toArray(),.045,.040,.037,'gardenRachis',10);
  const disk=heart.clone().addScaledVector(face,.015);
  a.ball(...disk.toArray(),.050,.041,.044,'glasshouseAnther',12);
  for(let i=0;i<13;i++){
    const ang=tau*i/13,side=dirX.clone().multiplyScalar(Math.cos(ang)).addScaledVector(dirY,Math.sin(ang));
    const root=heart.clone().addScaledVector(side,.032),tip=heart.clone().addScaledVector(side,.061).addScaledVector(face,.048+.007*Math.sin(3*ang));
    a.rod(root.toArray(),tip.toArray(),.0033,'glasshousePistil',.003,6);
    a.ball(...tip.toArray(),.008,.009,.010,'glasshousePistil',7);
  }
}
const head=new T.Vector3(...flowerCenter),axisFace=new T.Vector3(.04,.56,.83).normalize(),petalX=new T.Vector3(1,0,-.048).normalize(),petalY=axisFace.clone().cross(petalX).normalize();
const petalAxes:XYZ[]=[];
for(let i=0;i<petals;i++){const phi=i*tau/petals+.18;petalAxes.push(petalX.clone().multiplyScalar(-Math.sin(phi)).addScaledVector(petalY,Math.cos(phi)).normalize().toArray());}
function flowerPetal(a:Builder,index:number){
  const angle=tau*index/petals+.18,radial=petalX.clone().multiplyScalar(Math.cos(angle)).addScaledVector(petalY,Math.sin(angle)),cross=new T.Vector3(...petalAxes[index]);
  const basal=new T.Color('#672f40'),edge=new T.Color(index%2?'#e47879':'#f29a8a'),main=new T.Color(index%2?'#c85a66':'#d66967');
  const length=index%2?.170:.197;
  sheet(a,9,8,'glasshousePetal',(u,v)=>{
    const envelope=Math.pow(Math.max(.002,Math.sin(Math.PI*Math.pow(u,1.34))),.63);
    const width=.110*envelope*(index%2?.86:1);
    const r=.022+length*u+(Math.cos(v*Math.PI)*.004+.004*Math.cos(v*13+u*2.6))*u*u;
    const arch=.010+.082*u-.064*u*u+.027*envelope*v*v+.008*Math.cos(v*10+u*3.5)*u*u;
    const pos=head.clone().addScaledVector(radial,r).addScaledVector(cross,width*v).addScaledVector(axisFace,arch);
    const pigment=basal.clone().lerp(main,Math.min(1,u*2.65)).lerp(edge,.60*u*u+.15*Math.abs(v));
    pigment.multiplyScalar(.91+.09*Math.sin(v*16+u*.7));return [pos,pigment];
  });
}

function waterJet(a:Builder){
  const wall:T.Vector3[]=[],color:number[]=[],indices:number[]=[],rings=18,sides=12;
  const moon=new T.Color('#e2ece6'),shadow=new T.Color('#526c7e'),edge=new T.Color('#a6c5cc');
  for(let j=0;j<=rings;j++){
    const u=j/rings,r=(.028-.015*Math.sqrt(u))*(1+.072*Math.sin(u*26));
    const x=spout[0]+.028*u*u,y=spout[1]-.435*u,z=spout[2]+.045*u*u;
    for(let i=0;i<sides;i++){
      const t=i*tau/sides+u*.57,co=Math.cos(t),si=Math.sin(t);
      wall.push(new T.Vector3(x+r*co,y,z+r*si));
      const reflection=Math.pow(.5+.5*Math.cos(t*3.0-u*4.2),2);
      const tint=shadow.clone().lerp(edge,.20+.78*reflection);
      tint.lerp(moon,.51*Math.pow(Math.max(0,si),4));color.push(tint.r,tint.g,tint.b);
      if(j<rings){
        const at=j*sides+i,next=j*sides+(i+1)%sides,down=at+sides;
        indices.push(at,next,down,next,next+sides,down);
      }
    }
  }
  const g=new T.BufferGeometry().setFromPoints(wall);
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(indices);g.computeVertexNormals();
  a.add(g,'glasshouseFlow',new T.Matrix4());
}

const root=new T.Vector3(...plantRoot),matrix=new T.Matrix4(),plant=new T.Matrix4(),twist=new T.Matrix4(),translate=new T.Matrix4(),axisX=new T.Vector3(1,0,0),axis=new T.Vector3();
function pivot(m:T.Matrix4,where:T.Vector3,direction:T.Vector3,angle:number){
  m.makeTranslation(where.x,where.y,where.z).multiply(twist.makeRotationAxis(direction,angle)).multiply(translate.makeTranslation(-where.x,-where.y,-where.z));return m;
}
export const pipeline:HouseObject={
  id:'pipeline',room:'garden',
  name:['Полив цветка','Water the bloom'],
  goal:['Сдвиньте широкую муфту на щель в трубе, чтобы полить цветок.','Slide the brass sleeve over the gap to water the flower.'],
  success:['Вода дошла до горшка. Цветок поднялся.','Water reaches the pot. The bloom lifts its head.'],
  origin:[1.20,-3.64,1.20],eye:[.14,1.10,2.05],look:[.014,.435,0],width:2.38,height:1.56,voice:'water',
  controls:[{id:'sleeve',label:['Муфта на трубе','Pipe sleeve'],point:[sleeveStart,trunkY+.030,tubeZ+.089],min:0,max:2,start:0,goal:2,step:.19,axis:[1,0,0],voice:'metal',radius:.159}],
  build({a,part}){
    materialSet(a);
    part('support',()=>{supplyLine(a);planterStand(a);});
    part('base',()=>{pipeWork(a);overflowBowl(a);flowerPot(a);});
    part('sleeve',()=>slidingSleeve(a));
    part('plant',()=>flowerStem(a));
    for(let i=0;i<petals;i++)part('petal'+i,()=>flowerPetal(a,i));
    part('leak',()=>{
      pathTube(a,[dripBase,[-.265,.613,tubeZ],[-.225,.556,tubeZ],[-.193,.434,tubeZ],[-.165,.266,tubeZ],[-.144,.105,tubeZ]],.012,'glasshouseFlow');
      pathTube(a,[[-.282,.627,tubeZ+.006],[-.238,.565,tubeZ+.007],[-.208,.456,tubeZ+.008]],.0037,'glasshouseFoam');
    });
    part('inlet',()=>{
      waterJet(a);
      pathTube(a,[[.408,.746,.100],[.405,.708,.101],[.407,.665,.101],[.405,.631,.105]],.0031,'glasshouseFoam');
    });
    part('wet',()=>a.ball(.442,.329,.134,.069,.006,.057,'glasshouseWetEarth',12));
    for(let i=0;i<2;i++){
      part('drip'+i,()=>a.ball(.405,.512,.102,.008,.016,.008,'glasshouseFoam',8));
      part('ripple'+i,()=>a.torus(-.144,.100,tubeZ,.090,.004,'glasshouseFlow',Math.PI/2));
    }
  },
  pose(p){
    const flow=p.done,opened=Math.max(0,Math.min(1,(flow-.24)/.76));
    const outfall=Math.max(0,Math.min(.076,sleeveStart+.215+.19*p.shown('sleeve')-supply));
    p.visible('leak',flow<.27);p.shift('leak',outfall,0,0);
    p.visible('inlet',flow>.015);p.scale('inlet',spout,[1,Math.min(1,flow/.30),1]);
    p.visible('wet',flow>.21);p.scale('wet',[.442,.329,.134],[.18+.84*opened,1,.18+.84*opened]);
    for(let i=0;i<2;i++){
      const t=(p.time*2.18+i*.48)%1;
      p.visible('drip'+i,flow>.33);p.shift('drip'+i,-.010+.014*t,.190-.374*t,.021*t);
      const r=(p.time*.85+i*.5)%1;
      const spread=.34+.94*r;
      matrix.makeScale(spread,1,spread).setPosition(-.144*(1-spread)+outfall,0,tubeZ*(1-spread));
      p.visible('ripple'+i,flow<.23&&r<.92);p.matrix('ripple'+i,matrix);
    }
    const droop=(1-opened)*.88;
    pivot(plant,root,axisX,droop);p.matrix('plant',plant);
    for(let i=0;i<petals;i++){
      pivot(matrix,head,axis.fromArray(petalAxes[i]),-(1-opened)*.98);
      matrix.premultiply(plant);p.matrix('petal'+i,matrix);
    }
  }
};
