import * as T from 'three';
import type {Builder} from '../../src/geometry';
import type {Craft,XYZ} from '../../src/objects/types';
import {random} from '../../src/materials';
import {finish,place,ribbon,tau} from '../era-craft';
import {gardenLayouts,pathMasks,pitch,rackNames,walkingDirections} from './trellis-layout';
import {chapterKeyLength,drawWardKey} from './ward-key';

const iron='trellisWrought',bronze='trellisCast',gold='trellisPolish',slate='trellisSlate',cream='trellisLimestone';
const gravel='trellisGravel',clay='trellisClay',soil='trellisSoil',leaves='trellisLeaves';
const enamel='trellisOxblood',lit='trellisSignal',glass='trellisGlass',glassDark='trellisGlassDark';
const yokeHeight=.48,half=pitch/2,curb=.256;
export const archPoint:XYZ=[pitch,.75,0];
export const gatePivot:XYZ=[-pitch-.45,.31,-2.24];
export const keyPoint:XYZ=[-pitch,1.15,-2.45];
export const latchPoint:XYZ=[-pitch+.22,.93,-2.19];
export const winches:XYZ[]=[[-3.35,.74,-pitch-.34],[3.34,.74,pitch-.32],[.71,.74,3.15]];
const gripHomes:XYZ[]=[[-2.64,yokeHeight,-pitch-.52],[1.03,yokeHeight,pitch+.51],[.51,yokeHeight,1.01]];
const rackAxis=(i:number):XYZ=>i===2?[0,0,1]:[1,0,0];
export function gripPoint(i:number,offset:number):XYZ{
  const base=gripHomes[i],axis=rackAxis(i);
  return [base[0]+axis[0]*pitch*offset,base[1],base[2]+axis[2]*pitch*offset];
}

function finishes(a:Builder){
  finish(a,iron,'#534a58',.46,.57,.025);
  finish(a,bronze,'#a47c5e',.48,.44,.055);
  finish(a,gold,'#e6bc76',.66,.36,.14);
  finish(a,slate,'#5c6076',.14,.72,.045);
  finish(a,cream,'#dcc6a8',.06,.78,.08);
  finish(a,clay,'#b77861',.14,.64,.045);
  finish(a,soil,'#594151',.02,.96);
  finish(a,enamel,'#a1495f',.18,.47,.085);
  finish(a,lit,'#ffe09c',.11,.42,.46);
  finish(a,glass,'#f3b36a',.10,.34,.31);
  finish(a,glassDark,'#73657f',.19,.36,.06);
  finish(a,leaves,'#ffffff',.02,.83,.066).side=T.DoubleSide;
  const material=a.canvasMat(gravel,112,112,(c,w,h)=>{
    const rng=random(1861);c.fillStyle='#ccbda7';c.fillRect(0,0,w,h);
    for(let i=0;i<1250;i++){
      const x=rng()*w,y=rng()*h;
      c.fillStyle=['#aa9987','#dfd3bb','#c2ac99','#e5d9bf','#bca998'][i%5];c.fillRect(x,y,.5+rng()*2,.6+rng()*1.2);
    }
  },{roughness:.89});
  material.userData.glow=.075;
}

function planterFoliage(a:Builder,tile:number){
  const rng=random(1883+tile*17),verts:number[]=[],cols:number[]=[],indices:number[]=[];
  const palette=[['#64465d','#aa6875','#ecb3a8'],['#61546f','#ad899d','#dbafdb'],['#76564d','#b67e69','#efd0a1'],['#695468','#a97785','#e6b6c5']];
  const [base,tip,flower]=palette[tile%4].map(c=>new T.Color(c));
  const high=tip.clone().lerp(new T.Color('#e9cbac'),.35),flame=new T.Color('#edbc75');
  const vertex=(x:number,y:number,z:number,color:T.Color)=>{verts.push(x,y,z);cols.push(color.r,color.g,color.b);return verts.length/3-1;};
  function blade(x:number,y:number,z:number,angle:number,span:number,rise:number,width:number,stem:T.Color,light:T.Color){
    const dx=Math.cos(angle),dz=Math.sin(angle),mx=x+dx*span*.51,mz=z+dz*span*.51,my=y+.64*rise;
    const index=vertex(x,y,z,stem);
    vertex(mx-dz*width,my,mz+dx*width,stem);vertex(mx,my+width*.38,mz,light);
    vertex(mx+dz*width,my,mz-dx*width,stem);vertex(x+dx*span,y+rise,z+dz*span,light);
    indices.push(index,index+1,index+2,index,index+2,index+3,index+1,index+4,index+2,index+2,index+4,index+3);
  }
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const cx=sx*.463,cz=sz*.463,seed=tile+Number(sx>0)*2+Number(sz>0);
    a.box(cx,.202,cz,.342,.129,.342,clay);
    a.box(cx,.268,cz,.369,.036,.369,bronze);
    a.box(cx,.287,cz,.334,.009,.334,soil);
    for(let stem=0;stem<5;stem++){
      const t=stem*2.40+seed*.29,rad=stem===0?0:.09;
      const x=cx+Math.cos(t)*rad,z=cz+Math.sin(t)*rad,h=.37+.072*rng();
      for(let k=0;k<6;k++){
        const angle=t+k*tau/6;
        blade(x,.285,z,angle,.08+.072*rng(),h-.283+rng()*.05,.040,base,tip);
        blade(x,h-.07,z,angle+.4,.044+.038*rng(),.075,.027,tip,high);
      }
      if((stem+seed)%3!==1)continue;
      const y=h+.037+.027*rng();
      for(let petal=0;petal<5;petal++)blade(x,y-.014,z,petal*tau/5+seed,.037,.023,.020,tip,flower);
      const i=vertex(x-.010,y+.006,z-.010,flame);
      vertex(x+.014,y+.013,z-.003,flame);vertex(x-.002,y+.012,z+.014,flame);indices.push(i,i+2,i+1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  g.setIndex(indices);g.computeVertexNormals();a.add(g,leaves,new T.Matrix4());
}

function tileBed(a:Builder,id:number){
  const mask=pathMasks[id];
  a.box(0,.078,0,pitch-.030,.094,pitch-.030,iron);
  a.box(0,.122,0,pitch-.043,.041,pitch-.043,slate);
  a.box(0,.147,0,curb*2,.034,curb*2,gravel);
  for(const [i,dir] of walkingDirections.entries()){
    const open=(dir.out&mask)!==0;
    place(a,[0,0,0],-i*Math.PI/2,()=>{
      if(open){
        const span=half-curb-.012;
        a.box(0,.147,-curb-span/2,curb*2,.034,span,gravel);
        for(const side of [-1,1])a.box(side*(curb+.020),.162,-curb-span/2,.036,.058,span,cream);
      }else{
        a.box(0,.188,-.49,.612,.12,.238,clay);
        a.box(0,.250,-.49,.628,.037,.257,bronze);
        a.box(0,.267,-.49,.529,.015,.166,soil);
        for(const side of [-1,1]){
          a.rod([side*.292,.22,-.51],[side*.292,.552,-.51],.020,iron,undefined,7);
          a.ball(side*.292,.573,-.51,.037,.050,.037,gold,7);
        }
        for(const h of [.344,.509])a.rod([-.292,h,-.51],[.292,h,-.51],.014,iron,undefined,6);
        for(let k=0;k<3;k++){
          const end=-.292+(k+1)*.195,start=end-.195;
          a.rod([start,.339,-.51],[end,.508,-.51],.010,bronze,undefined,5);
          a.rod([start,.508,-.51],[end,.339,-.51],.010,bronze,undefined,5);
        }
      }
    });
  }
  planterFoliage(a,id);
}

function wheel(a:Builder,x:number,y:number,z:number,r:number,mat:string){
  a.torus(x,y,z,r,r*.095,mat,-Math.PI/2);
  for(let k=0;k<5;k++){
    const t=k*tau/5;
    a.rod([x,y,z],[x+r*Math.sin(t),y,z+r*Math.cos(t)],r*.055,mat,r*.069,7);
  }
  a.cyl(x,y,z,r*.19,r*.21,r*.25,bronze,9);
}
function rails(a:Builder){
  for(let rack=0;rack<3;rack++){
    const offset=rack===2?0:(rack===0?-pitch:pitch);
    const origin:XYZ=rack===2?[0,0,0]:[0,0,offset];
    place(a,origin,rack===2?-Math.PI/2:0,()=>{
      for(let i=-7;i<=7;i++)a.box(i*.43,.021,0,.115,.040,.99,slate);
      for(const side of [-1,1]){
        a.box(0,.045,side*.366,6.68,.044,.068,iron);
        a.box(0,.069,side*.366,6.70,.014,.047,bronze);
      }
      for(const side of [-1,1])a.box(side*3.30,.114,0,.104,.139,.91,bronze);
    });
  }
}
function latchWheel(a:Builder,rack:number){
  const [x,y,z]=winches[rack],orientation=rack===2?Math.PI/2:0;
  place(a,[x,0,z],orientation,()=>{
    a.lathe(0,.008,0,[[0,0],[.16,0],[.17,.032],[.143,.055],[.09,.074],[.067,.15],[.065,.45],[.095,.50],[.09,.54]],iron,12);
    a.cyl(0,.506,0,.093,.079,.045,bronze,12);
    a.rod([0,.504,0],[0,y-.026,0],.046,gold,.043,8);
    wheel(a,0,y,0,.184,gold);
    a.ball(.135,y+.035,.10,.049,.057,.049,enamel,8);
    for(const sign of [-1,1]){
      a.rod([sign*.134,.057,0],[sign*.067,.314,0],.019,bronze,undefined,7);
      a.ball(sign*.107,.082,0,.023,.025,.023,gold,6);
    }
  });
}
function grip(a:Builder,rack:number){
  const p=gripPoint(rack,0);
  place(a,[p[0],0,p[2]],rack===2?-Math.PI/2:0,()=>{
    for(const s of [-1,1]){
      a.box(s*.169,.17,0,.082,.058,.108,bronze);
      ribbon(a,[[s*.169,.162,0],[s*.184,.255,0],[s*.158,.407,0],[s*.12,yokeHeight,0]],.025,gold);
    }
    a.rod([-.117,yokeHeight,0],[.117,yokeHeight,0],.044,enamel,undefined,9);
    a.rod([-.143,yokeHeight,0],[-.105,yokeHeight,0],.046,gold,undefined,9);
    a.rod([.105,yokeHeight,0],[.143,yokeHeight,0],.046,gold,undefined,9);
  });
}

function lampCart(a:Builder){
  place(a,[-pitch,0,0],0,()=>{
    for(const sx of [-1,1])for(const sz of [-1,1]){
      a.cyl(sx*.152,.231,sz*.12,.071,.071,.048,iron,10,0,0,Math.PI/2);
      a.cyl(sx*.178,.231,sz*.12,.025,.025,.012,gold,8,0,0,Math.PI/2);
    }
    a.box(0,.281,0,.284,.072,.369,enamel);
    a.box(0,.317,0,.302,.026,.377,bronze);
    a.lathe(0,.325,0,[[0,0],[.107,0],[.116,.03],[.091,.054],[.061,.064],[.053,.111],[.115,.125],[.113,.152],[.082,.16]],gold,10);
    a.lathe(0,.478,0,[[.069,0],[.095,.063],[.10,.153],[.076,.202]],glass,8);
    for(let k=0;k<4;k++){
      const t=(k+.5)*tau/4;
      a.rod([.073*Math.cos(t),.466,.073*Math.sin(t)],[.093*Math.cos(t),.689,.093*Math.sin(t)],.012,bronze,undefined,6);
    }
    a.lathe(0,.673,0,[[.081,0],[.113,.012],[.11,.034],[.078,.053],[.039,.086],[.028,.124],[.041,.13]],bronze,10);
    a.torus(0,.827,0,.061,.011,gold);
    for(const side of [-1,1])ribbon(a,[[side*.106,.309,.153],[side*.124,.363,.217],[side*.09,.443,.224]],.012,bronze,6);
    a.rod([-.09,.443,.224],[.09,.443,.224],.019,'gardenWoodCut',undefined,7);
  });
}

function milestoneArch(a:Builder){
  const x=pitch+.03;
  for(const sign of [-1,1]){
    const z=sign*.37;
    a.lathe(x,0,z,[[0,0],[.100,0],[.10,.04],[.069,.081],[.047,.13],[.043,.75],[.062,.80]],iron,8);
    a.cyl(x,.733,z,.062,.056,.075,gold,9);
  }
  const curve:XYZ[]=Array.from({length:13},(_,i)=>{const t=i*Math.PI/12;return [x,.806+.365*Math.sin(t),.371*Math.cos(t)];});
  ribbon(a,curve,.037,bronze,8);
  a.rod([x,1.034,0],[x,1.182,0],.020,gold,undefined,7);
  for(const z of [-.322,.322])a.ball(x,.948,z,.049,.061,.05,enamel,7);
  a.box(x,.173,0,.311,.018,.362,bronze);
  a.box(x,.186,0,.26,.009,.311,clay);
}
function handBell(a:Builder){
  a.lathe(pitch+.03,.814,.002,[[.135,0],[.134,.019],[.106,.037],[.075,.086],[.058,.145],[.033,.167],[.022,.175]],gold,14);
  a.ball(pitch+.03,.809,.002,.027,.034,.027,bronze,7);
}
function gate(a:Builder){
  const [x,,z]=gatePivot,middle=x+.45;
  a.box(middle,.073,z-.064,1.13,.11,.59,slate);
  a.box(middle,.143,z-.084,1.07,.046,.50,cream);
  a.box(middle,.76,z-.331,.85,1.07,.074,enamel);
  a.box(middle,.79,z-.285,.69,.84,.022,iron);
  for(const side of [-1,1]){
    const px=middle+side*.463;
    a.lathe(px,.132,z,[[.111,0],[.116,.038],[.085,.082],[.053,.121],[.046,.935],[.072,.975],[.067,1.027],[.044,1.063]],iron,10);
    a.cyl(px,.987,z,.064,.060,.045,gold,10);
    a.ball(px,1.25,z,.059,.096,.059,gold,8);
    a.rod([px,.24,z-.025],[px,1.04,z-.284],.029,bronze,undefined,7);
  }
  const crown:XYZ[]=Array.from({length:15},(_,i)=>{const t=i*Math.PI/14;return [middle+.46*Math.cos(t),1.157+.447*Math.sin(t),z-.068];});
  ribbon(a,crown,.043,bronze,8);
  a.rod([middle,1.365,z-.296],[middle,1.388,z-.165],.022,gold,undefined,8);
  a.rod([middle,1.388,z-.165],[middle,1.426,z-.165],.014,gold,undefined,7);
  for(const y of [.38,.97])a.cyl(x,y,z,.070,.070,.077,bronze,9);
}
function gateLeaf(a:Builder){
  const [x,,z]=gatePivot,w=.86;
  for(const y of [.293,1.075])a.rod([x,y,z],[x+w,y,z],.028,bronze,undefined,8);
  for(const offset of [.026,.216,.43,.644,.834]){
    const cap=1.14+.104*Math.sin(Math.PI*offset/w);
    a.rod([x+offset,.281,z],[x+offset,cap,z],.019,iron,undefined,7);
    a.ball(x+offset,cap+.025,z,.034,.049,.034,gold,7);
  }
  for(const offset of [.11,.32,.53,.74]){
    ribbon(a,[[x+offset-.088,.616,z],[x+offset,.818,z],[x+offset+.088,.616,z],[x+offset,.415,z],[x+offset-.088,.616,z]],.010,bronze,6);
  }
}
function thumbLatch(a:Builder){
  const [x,y,z]=latchPoint;
  a.box(x,y,z-.029,.225,.097,.059,iron);
  a.rod([x-.13,y,z+.013],[x+.146,y,z+.013],.024,bronze,undefined,8);
  a.rod([x,y,z+.011],[x,y+.074,z+.057],.022,gold,undefined,8);
  a.ball(x,y+.096,z+.06,.037,.042,.038,gold,8);
}

export function buildTrellis({a,part}:Craft){
  finishes(a);
  part('support',()=>{rails(a);milestoneArch(a);gate(a);});
  for(const [tile,[x,z]] of gardenLayouts[0].places.entries()){
    part('bed'+tile,()=>place(a,[x*pitch,0,z*pitch],0,()=>tileBed(a,tile)));
  }
  rackNames.forEach((id,i)=>{
    part(id,()=>latchWheel(a,i));
    part(id+'Grip',()=>grip(a,i));
  });
  part('lampCart',()=>lampCart(a));
  part('garden-bell',()=>handBell(a));
  part('arch-light',()=>a.ball(pitch+.03,1.24,0,.087,.112,.079,lit,9));
  part('arch-shade',()=>a.ball(pitch+.03,1.24,0,.087,.112,.079,glassDark,9));
  part('gate-light',()=>a.ball(-pitch,1.664,gatePivot[2]-.074,.076,.092,.067,lit,9));
  part('gate-shade',()=>a.ball(-pitch,1.664,gatePivot[2]-.074,.076,.092,.067,glassDark,9));
  part('gateLeaf',()=>gateLeaf(a));
  part('gateLatch',()=>thumbLatch(a));
  for(const [i,d] of walkingDirections.entries()){
    part(d.id,()=>place(a,[0,.169,0],-Math.PI/2*i,()=>{
      a.cyl(0,.012,0,.113,.112,.019,bronze,8);
      for(const side of [-1,1])a.rod([side*.059,.031,.031],[0,.031,-.049],.012,lit,undefined,6);
    }));
  }
  part('reward-key',()=>drawWardKey(a,keyPoint,chapterKeyLength.garden,-Math.PI/2));
}
