import type {Builder} from '../src/geometry';
import {random} from '../src/materials';
import {finish,place,ribbon,roomPaint,solid,tau,type Point2} from './era-craft';

const timber='coachTimber',stone='coachLimestone',iron='coachIron',brass='coachBrass',leather='coachHarness',wax='coachLamp';
const floor=-6;

export function carriagePalette(a:Builder){
  finish(a,timber,'#71503e',.05,.70);
  finish(a,stone,'#b2a08c',.06,.82);
  finish(a,iron,'#3c424b',.42,.56);
  finish(a,brass,'#cea667',.54,.43,.055);
  finish(a,leather,'#6e4538',.09,.66);
  finish(a,wax,'#f3cf8c',.11,.42,.82);
  finish(a,'coachLip','#e8c988',.64,.34,.095);
  finish(a,'coachWheel','#474452',.24,.62);
  finish(a,'coachWine','#a72e43',.19,.40,.085);
  finish(a,'coachCushion','#75414b',.10,.65);
  finish(a,'coachNavy','#52667f',.19,.48,.038);
  finish(a,'coachBuff','#ac7c50',.14,.57,.031);
  finish(a,'coachBody','#80604e',.08,.60);
  finish(a,'coachPaper','#d3c6ad',.07,.78);
  finish(a,'coachRail','#9295a3',.53,.45,.034);
  finish(a,'coachSlot','#393c4b',.08,.90);
}

export function carriageSurfaces(a:Builder){
  carriagePalette(a);
  const brick=random(187011),stones=random(28190);
  a.canvasMat('coachBrick',384,384,(ctx,w,h)=>{
    ctx.fillStyle='#8e8073';ctx.fillRect(0,0,w,h);
    for(let y=0;y<18;y++)for(let col=-1;col<6;col++){
      const x=(col+.5*(y%2))*w/5,py=y*h/18;
      const k=brick();ctx.fillStyle=k<.20?'#84594c':k<.48?'#966d5b':k<.78?'#ac7c65':'#9b725e';
      ctx.fillRect(x+1.3,py+1.1,w/5-2.6,h/18-2.2);
      ctx.fillStyle='rgba(231,194,153,.32)';ctx.fillRect(x+2,py+1.2,w/5-4,1.25);
      ctx.fillStyle='rgba(62,49,51,.22)';ctx.fillRect(x+1.4,py+h/18-2.7,w/5-2.6,1.3);
      for(let m=0;m<29;m++){ctx.fillStyle=m%3?'rgba(69,49,47,.11)':'rgba(226,187,145,.16)';ctx.fillRect(x+2+brick()*(w/5-5),py+3+brick()*(h/18-6),1+brick()*3.8,1+brick()*1.8);}
    }
  },{roughness:.94});
  a.canvasMat('coachSetts',384,384,(ctx,w,h)=>{
    ctx.fillStyle='#53505a';ctx.fillRect(0,0,w,h);
    for(let row=0;row<12;row++)for(let col=-1;col<7;col++){
      const x=(col+(row%2)*.5)*w/6,y=row*h/12;
      const val=stones();ctx.fillStyle=val<.22?'#9b918b':val<.49?'#89808a':val<.76?'#8e8280':'#a49688';
      ctx.beginPath();ctx.roundRect(x+1.5,y+1.5,w/6-3,h/12-3,4);ctx.fill();
      ctx.strokeStyle='rgba(225,206,182,.24)';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(x+6,y+3);ctx.lineTo(x+w/6-7,y+3);ctx.stroke();
      for(let n=0;n<35;n++){ctx.fillStyle=n%2?'rgba(41,45,58,.13)':'rgba(240,220,192,.15)';ctx.fillRect(x+4+stones()*(w/6-8),y+4+stones()*(h/12-8),1+3*stones(),1+stones());}
    }
  },{roughness:.86});
  roomPaint(a,'silk','coachBrick');roomPaint(a,'parquet','coachSetts');
}

function roofTruss(a:Builder,z:number){
  a.box(0,3.48,z,11.75,.23,.22,timber);
  for(const side of [-1,1]){
    a.rod([side*5.67,3.54,z],[0,5.59,z],.124,timber,.135,4);
    a.rod([side*2.79,3.55,z],[side*2.79,4.52,z],.064,iron,.066,7);
    a.rod([side*3.95,3.58,z],[side*2.80,4.54,z],.075,timber,.075,4);
    a.box(side*5.65,3.31,z,.35,.32,.33,iron);
    a.cyl(side*2.79,3.56,z,.12,.12,.064,brass,8);
    for(const y of [3.58,4.20])a.box(side*5.77,y,z,.23,.38,.32,timber);
  }
  a.rod([0,3.58,z],[0,5.55,z],.076,iron,.076,8);
  a.cyl(0,3.44,z,.12,.12,.052,brass,8);
}

function rim(a:Builder,x:number,y:number,z:number,r:number){
  const g=new a.T.RingGeometry(r-.041,r+.033,24);
  a.mesh(g,iron,x,y,z);a.torus(x,y,z+.010,r-.056,.025,timber);
  for(let i=0;i<5;i++){
    const angle=i*Math.PI/5,dx=r*.90*Math.cos(angle),dy=r*.90*Math.sin(angle);
    a.rod([x-dx,y-dy,z],[x+dx,y+dy,z],.020,timber,.019,6);
  }
  a.cyl(x,y,z+.01,.084,.086,.13,brass,10,Math.PI/2);
}

function leatherLoop(a:Builder,x:number,y:number,z:number,r:number){
  const path=Array.from({length:17},(_,i)=>{
    const angle=i*tau/16;
    return [x+Math.sin(angle)*r*(.89-.19*Math.cos(angle)),y+Math.cos(angle)*r*1.53,z+.028*Math.cos(angle)] as [number,number,number];
  });
  ribbon(a,path,.032,leather,6);a.box(x,y-r*1.49,z+.01,.11,.065,.057,brass);
  a.rod([x,y+r*1.40,z-.14],[x,y+r*1.42,z+.042],.033,iron,.028,8);
}

function stall(a:Builder,x:number){
  const z=-5.77,low=floor+.07;
  for(const side of [-1,1]){
    a.box(x+side*1.34,low+1.28,z,.15,2.55,.23,timber);
    a.box(x+side*1.34,low+1.62,z+.004,.19,.075,.27,iron);
    a.cyl(x+side*1.34,low+2.65,z,.117,.085,.17,timber,10);
    a.ball(x+side*1.34,low+2.79,z,.08,.092,.08,brass,9);
  }
  for(let i=0;i<8;i++)a.box(x+(i-3.5)*.306,low+.70,z,.304,1.34,.115,'woodgrain');
  for(const h of [.14,1.29])a.box(x,low+h,z+.070,2.57,.125,.081,timber);
  a.rod([x-1.16,low+.22,z+.116],[x+1.16,low+1.23,z+.116],.068,timber,.068,4);
  for(let j=0;j<8;j++)a.rod([x+(j-3.5)*.293,low+1.38,z],[x+(j-3.5)*.293,low+1.97,z],.019,iron,.019,6);
  a.box(x,low+1.98,z,2.52,.070,.105,iron);
  a.box(x+.86,low+1.17,z+.123,.46,.055,.064,iron);
}

function stableLamp(a:Builder,x:number,y:number,z:number){
  a.rod([x,y+.32,z-.16],[x,y+.44,z],.035,iron,.032,7);
  a.rod([x,y+.43,z],[x,y+.30,z+.10],.035,iron,.030,7);
  a.lathe(x,y-.22,z+.11,[[.028,0],[.062,.04],[.138,.09],[.142,.122],[.117,.14]],iron,10);
  a.lathe(x,y-.12,z+.11,[[.101,0],[.137,.24],[.123,.292]],wax,8);
  a.lathe(x,y+.16,z+.11,[[.145,0],[.159,.018],[.143,.041],[.062,.11],[.038,.13]],iron,10);
  for(let j=0;j<4;j++){
    const angle=tau*(j+.5)/4,dx=Math.cos(angle),dz=Math.sin(angle);
    a.rod([x+.103*dx,y-.098,z+.11+.103*dz],[x+.138*dx,y+.155,z+.11+.138*dz],.011,brass,.011,6);
  }
}

function gallery(a:Builder){
  const z=4.98,deck=-.18;
  a.box(0,deck-.105,z,11.55,.21,1.69,'woodgrain');
  a.box(0,deck-.23,z-.806,11.59,.22,.17,timber);
  a.box(0,deck-.089,z-.87,11.54,.048,.035,brass);
  for(const x of [-5.45,-3.02,3.02,5.45]){
    a.box(x,(floor+deck)/2,z-.55,.17,deck-floor,.20,timber);
    a.rod([x,floor+3.99,z-.55],[x+Math.sign(-x)*.90,deck-.31,z-.55],.085,timber,.085,4);
    a.box(x,deck+.44,z-.742,.095,.88,.095,iron);
    a.ball(x,deck+.93,z-.742,.080,.076,.080,brass,9);
  }
  for(const side of [-1,1])for(const h of [.40,.84])a.box(side*4.27,deck+h,z-.741,2.50,.049,.054,h>.8?brass:iron);
  for(const x of [-5.03,-4.55,-4.05,-3.55,3.55,4.05,4.55,5.03])a.box(x,deck+.43,z-.744,.035,.83,.035,iron);
  for(const x of [4.69,5.14])a.rod([x,floor+.1,3.63],[x,deck+.87,4.52],.042,iron,.042,8);
  for(let j=1;j<17;j++){
    const f=j/17;a.rod([4.67,floor+.11+f*(deck-floor+.67),3.63+f*.89],[5.16,floor+.11+f*(deck-floor+.67),3.63+f*.89],.028,brass,.028,6);
  }
}

function horseCrest(a:Builder,x:number,y:number,z:number){
  const outline:Point2[]=[[-.52,-.49],[.12,-.50],[.41,-.40],[.26,-.25],[.13,-.16],[.18,.05],[.40,-.015],[.52,.06],[.54,.16],[.39,.26],[.23,.41],[.23,.55],[.12,.48],[.02,.59],[-.01,.43],[-.20,.40],[-.32,.30],[-.44,.12],[-.49,-.13],[-.45,-.32]];
  solid(a,outline.map(([u,v])=>[x+u,y+v]),z,.044,brass);
}

export function buildCarriageHouse(a:Builder){
  for(const z of [-4.80,-.76,3.29])roofTruss(a,z);
  for(const x of [-4.62,-1.55,1.55,4.62])a.box(x,5.45-.36*Math.abs(x),0,.12,.17,11.64,timber);
  for(const x of [-3.72,-.48,2.76])stall(a,x);
  const rackY=-2.18;a.box(-2.05,rackY+.42,-5.75,3.40,.22,.16,timber);
  for(const x of [-3.27,-2.69,-2.08,-1.48,-.92])leatherLoop(a,x,rackY-.03,-5.58,.22);
  rim(a,3.25,-1.92,-5.79,.70);rim(a,4.38,-2.34,-5.74,.46);
  place(a,[.35,.24,-5.83],0,()=>{a.box(0,0,0,1.89,1.57,.081,timber);a.box(0,0,.052,1.75,1.43,.035,iron);horseCrest(a,0,0,.084);});
  for(const x of [-4.70,4.65]){a.box(x,-2.17,-5.79,.17,.72,.095,timber);stableLamp(a,x,-2.23,-5.54);}
  gallery(a);
}
