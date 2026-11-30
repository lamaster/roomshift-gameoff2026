import type {Builder} from '../src/geometry';
import {random} from '../src/materials';
import {ellipse,finish,patch,ribbon,solid,stroke,tau,type Brush,type Point2,type Point3} from './era-craft';
import {cloth} from './tailored-surface';

const ruby='pavilionOxblood',plum='pavilionMulberry',ink='pavilionBlack',bone='pavilionCream',gold='pavilionGilt',goldShadow='pavilionTarnish',rouge='pavilionRouge';
const clamp=(n:number)=>Math.max(0,Math.min(1,n));

export function pavilionSurfaces(a:Builder){
  finish(a,ruby,'#792338',.04,.80,.09);finish(a,rouge,'#a93c43',.06,.70,.15);
  finish(a,plum,'#50364f',.07,.81,.09);finish(a,ink,'#332635',.08,.68,.07);
  finish(a,bone,'#c4a484',.09,.73,.12);finish(a,gold,'#c99d68',.47,.44,.21);
  finish(a,goldShadow,'#895d4e',.40,.52,.12);
}

export function paintedArcade(c:Brush,w:number,h:number){
  c.save();c.scale(w/360,h/432);const rng=random(2819);
  const sky=c.createLinearGradient(0,0,0,432);sky.addColorStop(0,'#3a293e');sky.addColorStop(.49,'#312537');sky.addColorStop(.72,'#645061');sky.addColorStop(1,'#362731');c.fillStyle=sky;c.fillRect(0,0,360,432);
  const cx=192,cy=185;
  const field=(x:number,y:number,s:number):Point2=>[cx+(x-cx)*s,cy+(y-cy)*s];
  for(let rank=0;rank<12;rank++){
    const far=1/(1+(rank+1)*.39),near=1/(1+rank*.39);
    for(let file=-15;file<15;file++){
      const x=file*61+11;
      patch(c,[field(x,469,near),field(x+61,469,near),field(x+61,469,far),field(x,469,far)],(file+rank)%2===0?'#a18580':'#513e51');
    }
  }
  for(let i=7;i>=0;i--){
    const s=Math.pow(.773,i),skew=(1-s)*18+Math.sin(i*1.1)*3;
    c.save();c.translate(cx,cy);c.rotate((1-s)*.17);c.scale(s,s);c.translate(-cx+skew,-cy);
    const frame=(pad:number,col:string,weight:number)=>{
      c.strokeStyle=col;c.lineWidth=weight;c.beginPath();c.moveTo(29+pad,357);c.lineTo(29+pad,143);c.bezierCurveTo(29+pad,83,78+pad,41,126+pad,30);c.quadraticCurveTo(166,23,182,12+pad*.6);c.bezierCurveTo(212,40,320-pad,49,329-pad,142);c.lineTo(329-pad,356);c.stroke();
    };
    frame(0,'#271c2b',15);frame(0,i%2?'#8b5d66':'#ac826c',7);frame(7,i%2?'#be9d77':'#785564',2);
    for(const x of [29,329]){stroke(c,[[x-8,151],[x+8,151],[x+12,144],[x-11,144]],'#c4a384',3);stroke(c,[[x-9,350],[x+9,350]],'#b18973',4);}
    c.restore();
  }
  const x=201,y=179;
  for(let i=0;i<24;i++){
    const start=i*tau/24,outer=i%2?20:26;patch(c,[[x+12*Math.cos(start-.07),y+12*Math.sin(start-.07)],[x+outer*Math.cos(start),y+outer*Math.sin(start)],[x+12*Math.cos(start+.07),y+12*Math.sin(start+.07)]],i%2?'#ae8069':'#d7b78b');
  }
  ellipse(c,x,y,12,12,'#caa078');ellipse(c,x+4,y-3,11,12,'#51384c');
  for(let i=0;i<3600;i++){c.fillStyle=i%2?'rgba(232,190,146,.11)':'rgba(40,19,33,.17)';c.fillRect(rng()*360,rng()*432,.5+rng()*2,.5+rng()*.8);}
  c.restore();
}

function tassel(a:Builder,p:Point3,size:number){
  const [x,y,z]=p;a.ball(x,y,z,size*.31,size*.43,size*.31,gold,8);
  a.lathe(x,y-size*1.10,z,[[.51*size,0],[.44*size,.24*size],[.26*size,.63*size],[.19*size,.74*size]],goldShadow,9);
  a.cyl(x,y-.32*size,z,.29*size,.25*size,size*.13,gold,9);
}

function scroll(a:Builder,x:number,y:number,z:number,sx:number,sy:number){
  const curve=new a.T.CatmullRomCurve3([[0,0],[.18,.12],[.37,.14],[.52,.09],[.58,-.02],[.55,-.14],[.46,-.175],[.393,-.121],[.404,-.055],[.46,-.057]].map(([u,v])=>new a.T.Vector3(x+sx*u,y+sy*v,z)));
  const path=curve.getPoints(22);for(let i=1;i<path.length;i++){
    const before=1-(i-1)/22,after=1-i/22;
    a.rod(path[i-1].toArray() as Point3,path[i].toArray() as Point3,(.008+.024*before)*Math.abs(sx),gold,(.008+.024*after)*Math.abs(sx),7);
  }
}

export function stageDressing(a:Builder){
  const roof=(x:number)=>4.5+1.26*Math.sqrt(Math.max(0,1-(x/1.99)**2));
  for(const sign of [-1,1]){
    const drape=(u:number,v:number):Point3=>{
      const inward=Math.sin(Math.PI*clamp((v-.31)/.69)*.5),bottom=Math.max(0,(.31-v)/.31);
      const inner=1.70-1.23*inward-.32*bottom,outer=1.93+.025*Math.sin(v*Math.PI);
      const x=sign*(inner+(outer-inner)*u);const fold=Math.sin(u*tau*5.25+v*.49),base=.72+u*.20;
      const y=base*(1-v)+(roof(x)-.02)*v+.062*Math.cos(u*tau*5)*(1-v);
      return [x,y,.188+.125*(.5+.5*fold)*(.56+inward)+.057*(1-u)*Math.sin(v*Math.PI)];
    };
    cloth(a,52,20,drape,ruby);
    for(const edge of [0,1])ribbon(a,Array.from({length:22},(_,i)=>drape(edge,i/21)),edge?.010:.016,gold,6);
    const band=Array.from({length:18},(_,i)=>{const [x,y,z]=drape(i/17,.316);return [x,y-.076*Math.sin(i*Math.PI/17),z+.037] as Point3;});ribbon(a,band,.024,gold,8);
    const [x,y,z]=band[6];ribbon(a,[[x,y,z],[x-sign*.103,y-.132,z+.078],[x-sign*.078,y-.251,z+.071]],.015,gold,7);tassel(a,[x-sign*.078,y-.265,z+.071],.13);
    for(const u of [.21,.62])ribbon(a,Array.from({length:18},(_,i)=>{const p=drape(u,i/17);p[2]+=.009;return p;}),.010,rouge,6);
    const swag=(u:number,v:number):Point3=>{
      const x=sign*(.035+u*1.87),s=Math.sin(Math.PI*u),top=roof(x)+.013;
      const bottom=top-.145-.64*s-.071*s*Math.cos(u*tau*3.1);
      return [x,bottom*(1-v)+top*v,.359+.060*s-.053*Math.cos(v*7.5+u*3.1)*s];
    };
    cloth(a,33,9,swag,plum);ribbon(a,Array.from({length:34},(_,i)=>swag(i/33,0)),.025,gold,7);
    for(let j=0;j<9;j++){const p=swag((j+.55)/9,0);tassel(a,[p[0],p[1]-.019,p[2]],.077);}
    const xCol=sign*1.975;
    for(let j=0;j<3;j++){
      const curve:Point3[]=[];for(let i=0;i<=25;i++){const t=i/25;const angle=t*tau*1.8+j*tau/3;curve.push([xCol+.102*Math.sin(angle),.84+t*3.31,.202+.085*Math.cos(angle)]);}
      ribbon(a,curve,.018,j%2?gold:goldShadow,6);
    }
    for(const h of [4.52,4.44])scroll(a,xCol-sign*.02,h,.335,sign*(h===4.52?.53:.38),.66);
    scroll(a,sign*.10,5.861,.215,sign*.86,.90);
    const crest:Point2[]=[[sign*.06,5.825],[sign*.17,6.026],[sign*.33,6.118],[sign*.25,6.016],[sign*.39,6.039],[sign*.251,5.901]];solid(a,crest,.190,.095,goldShadow);
  }
  const centre:Point2[]=[[0,5.725],[-.124,5.88],[-.087,6.044],[0,6.184],[.087,6.044],[.124,5.88]];solid(a,centre,.195,.093,gold);
  solid(a,[[0,5.772],[-.073,5.889],[0,6.084],[.073,5.889]],.298,.029,ruby);
}


export function roofSilk(a:Builder){
  const cx=.68,cz=.76;
  const rim=(t:number)=>{const dx=Math.cos(t),dz=Math.sin(t),distance=Math.min(Math.abs(dx)<1e-8?Infinity:(dx>0?4.60-cx:-4.60-cx)/dx,Math.abs(dz)<1e-8?Infinity:(dz>0?4.60-cz:-4.60-cz)/dz);return [cx+dx*distance,cz+dz*distance];};
  const clothPoint=(angle:number,v:number):Point3=>{
    const [x,z]=rim(angle),dx=x-cx,dz=z-cz,r=.049+.951*v,wave=Math.cos(angle*24);
    return [cx+dx*r,4.413-1.45*Math.pow(v,.77)-.30*Math.sin(v*Math.PI)+.095*wave*Math.sin(v*Math.PI*.91),cz+dz*r];
  };
  const colours=[ruby,plum,rouge,ink,bone,plum];
  for(let panel=0;panel<24;panel++){
    const angle=panel*tau/24;
    cloth(a,8,9,(u,v)=>clothPoint(angle+u*tau/24,v),colours[panel%6]);
    if(panel%2===0)ribbon(a,Array.from({length:9},(_,i)=>clothPoint(angle,i/8)),.019,goldShadow,6);
  }
  for(const orientation of [0,1,2,3]){
    const at=(u:number,v:number):Point3=>{
      const along=(u-.5)*9.17,t=(u*6)%1,y=2.99-.10*v-.48*Math.sin(t*Math.PI)*v;
      const x=orientation%2===0?along:(orientation===1?4.57:-4.57),z=orientation%2===1?along:(orientation===0?-4.57:4.57);
      return [x,y,z];
    };
    cloth(a,66,1,at,plum);ribbon(a,Array.from({length:67},(_,i)=>at(i/66,1)),.027,goldShadow,6);
    for(let j=0;j<6;j++){const p=at((j+.5)/6,1);tassel(a,p,.13);}
  }
  a.torus(cx,4.366,cz,.31,.054,gold,Math.PI/2);
}
