import {Matrix4,MathUtils} from 'three';
import type {Builder} from '../../src/geometry';
import type {DiagnosticRun,HouseObject,Pose,ReadControl,XYZ} from '../../src/objects/types';
import {finish,ribbon,solid,type Point2} from '../era-craft';
import {random} from '../../src/materials';
import {drawWardKey} from './ward-key';
import {boltAt,boltStroke,controls,coverage,instrument,position,profiles,rowHeight,slotMasks,snapshot,toothX,valid} from './exhibition-layout';

const enamel='vault-midnight',iron='vault-gunmetal',inset='vault-recess',brass='vault-cast-brass';
const edge='vault-burnished',steel='vault-nickel',velvet='vault-velvet',ceramic='vault-ivory';
const lamp='vault-champagne',gleam='vault-glass-edge',black='vault-handle';
const key:XYZ=[-.04,2.695,-.24],hinge:XYZ=[1.108,0,.238];
const lever='vaultBolt';
const smooth=(value:number,min:number,max:number)=>MathUtils.smoothstep(value,min,max);

function finishes(a:Builder){
  finish(a,iron,'#434657',.50,.52,.085);
  finish(a,inset,'#242535',.20,.68,.045);
  finish(a,brass,'#ae7d41',.61,.43,.13);
  finish(a,edge,'#edc485',.69,.30,.19);
  finish(a,steel,'#b3bdcb',.66,.32,.16);
  finish(a,velvet,'#78364c',.035,.92,.12);
  finish(a,ceramic,'#eddbc1',.11,.50,.21);
  finish(a,lamp,'#f8d092',.24,.44,.82);
  finish(a,gleam,'#b3bdcb',.40,.40,.15);
  finish(a,black,'#3a2b30',.12,.38,.075);
  if(!a.mats.has(enamel)){
    const rng=random(78518);
    const m=a.canvasMat(enamel,240,128,(ctx,w,h)=>{
      const gradient=ctx.createLinearGradient(0,0,w*.72,h);
      gradient.addColorStop(0,'#586177');gradient.addColorStop(.37,'#41485b');gradient.addColorStop(.68,'#343a4d');gradient.addColorStop(1,'#555367');
      ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
      for(let i=0;i<620;i++){
        ctx.fillStyle=i%2?'rgba(212,201,182,.07)':'rgba(33,26,34,.12)';
        ctx.fillRect(rng()*w,rng()*h,rng()*3+.18,.7);
      }
    },{roughness:.45,metalness:.38});
    m.userData.spec=.46;m.userData.glow=.098;
  }
}
function chamfer(a:Builder,x:number,y:number,z:number,w:number,h:number,depth:number,bevel:number,mat:string){
  const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,v=Math.min(w*.45,h*.45,bevel);
  solid(a,[[l+v,b],[r-v,b],[r,b+v],[r,t-v],[r-v,t],[l+v,t],[l,t-v],[l,b+v]],z,depth,mat);
}
function stud(a:Builder,x:number,y:number,z:number,size=.018){
  a.cyl(x,y,z,size,size*.94,.014,edge,8,Math.PI/2);
  a.box(x,y,z+.009,size*1.13,size*.19,.005,iron,0,0,.56);
}
function archStrip(a:Builder,centerY:number,width:number,lift:number,z:number,thickness:number,depth:number,mat:string){
  const outer:Point2[]=[],inner:Point2[]=[];
  for(let i=0;i<=20;i++){
    const angle=Math.PI*i/20,s=Math.sin(angle),c=Math.cos(angle);
    outer.push([c*width,centerY+s*lift]);inner.push([c*(width-thickness),centerY+s*(lift-thickness)]);
  }
  solid(a,[...outer,...inner.reverse()],z,depth,mat);
}
function housing(a:Builder){
  const half=1.22;
  for(const x of [-.94,.94])for(const z of [-.36,.13]){
    a.lathe(x,.008,z,[[.129,0],[.133,.04],[.103,.055],[.09,.11],[.117,.167]],iron,12);
    a.cyl(x,.053,z,.127,.122,.021,brass,12);
  }
  chamfer(a,0,.232,-.545,2.54,.171,.83,.052,iron);
  a.box(0,.326,-.147,2.49,.043,.80,brass);
  a.box(0,1.675,-.484,2.356,2.69,.135,iron);
  a.box(0,1.72,-.409,2.209,2.55,.052,velvet);
  for(const x of [-half,half]){
    a.box(x,1.63,-.112,.153,2.60,.761,enamel);
    a.box(x,1.69,.253,.172,2.49,.050,brass);
    a.box(x,1.69,.286,.105,2.40,.023,enamel);
    for(const y of [.50,1.31,2.83])stud(a,x+Math.sign(x)*.028,y,.309,.022);
  }
  a.box(0,.408,-.026,2.284,.114,.551,iron);
  a.box(0,2.332,-.135,2.216,.062,.496,brass);
  a.box(0,2.370,-.140,2.174,.025,.484,velvet);
  const crown:Point2[]=[[-1.297,2.924],[-1.297,3.02],[-.998,3.025],[-.892,3.083],[-.555,3.202],[-.236,3.256],[.236,3.256],[.555,3.202],[.892,3.083],[.998,3.025],[1.297,3.02],[1.297,2.924]];
  solid(a,crown,-.507,.76,iron);
  a.box(0,2.954,-.106,2.59,.046,.819,brass);
  archStrip(a,2.965,1.03,.237,.265,.035,.023,brass);
  for(const s of [-1,1]){
    ribbon(a,[[s*.038,3.08,.262],[s*.19,3.156,.262],[s*.276,3.143,.262],[s*.32,3.102,.262],[s*.473,3.125,.262],[s*.646,3.088,.262]],.012,edge,6);
    a.ball(s*.218,3.153,.262,.032,.014,.013,edge,7);
  }
  a.box(0,3.105,.266,.098,.098,.026,edge,0,0,Math.PI/4);
  a.box(0,3.105,.286,.057,.057,.015,enamel,0,0,Math.PI/4);
  for(const y of [.68,1.43,2.60]){
    a.cyl(hinge[0],y,hinge[2],.074,.074,.247,brass,12);
    a.cyl(hinge[0],y-.132,hinge[2],.050,.048,.026,steel,12);
    a.cyl(hinge[0],y+.137,hinge[2],.051,.050,.037,edge,12);
  }
  a.box(-1.090,.666,.238,.136,.201,.165,iron);
  a.box(-1.082,.666,.340,.126,.177,.041,brass);
  const hook:XYZ=[key[0]-.014,key[1]+.171,-.322];
  a.cyl(hook[0],hook[1],-.367,.044,.048,.036,brass,12,Math.PI/2);
  ribbon(a,[[hook[0],hook[1],-.355],[hook[0],hook[1]-.028,-.274],[hook[0],hook[1]-.013,-.223],[hook[0],hook[1]+.018,-.217]],.013,edge,8);
  for(const x of [-.72,.72])a.box(x,2.647,-.361,.020,.486,.018,brass);
  a.box(0,2.88,-.357,1.391,.019,.022,brass);
}
function doorLeaf(a:Builder){
  chamfer(a,0,1.361,.096,2.181,1.852,.138,.064,iron);
  chamfer(a,0,1.363,.239,2.124,1.790,.034,.045,brass);
  chamfer(a,0,1.360,.277,2.058,1.728,.031,.034,enamel);
  for(const x of [-1.042,1.042]){
    a.box(x,2.577,.160,.117,.697,.164,iron);
    a.box(x,2.568,.248,.047,.677,.024,edge);
  }
  for(const sign of [-1,1]){
    const side=sign*.908;
    const wing:Point2[]=[[sign*1.04,2.23],[sign*.578,2.23],[sign*.715,2.36],[sign*.776,2.64],[sign*1.04,2.82]];
    solid(a,wing,.118,.136,enamel);
    ribbon(a,[[sign*.592,2.25,.264],[sign*.737,2.378,.264],[sign*.797,2.657,.264],[sign*.998,2.808,.264]],.013,edge,7);
    a.box(side,2.475,.268,.054,.054,.019,brass,0,0,Math.PI/4);
    a.rod([sign*.996,2.573,.27],[sign*.841,2.692,.27],.010,gleam,undefined,5);
  }
  archStrip(a,2.694,1.096,.241,.120,.113,.141,iron);
  archStrip(a,2.687,.991,.209,.266,.027,.018,brass);
  for(const x of [-.648,-.386,-.138,.138,.386,.648]){
    const upper=2.691+.199*Math.sqrt(1-(x/.981)**2),lower=Math.abs(x)>.6?2.310:2.256;
    a.rod([x,lower,.194],[x,upper,.194],.012,steel,.012,8);
    a.cyl(x,upper-.015,.194,.024,.018,.042,brass,8);
    a.cyl(x,lower+.019,.194,.018,.025,.041,brass,8);
  }
  for(const xx of [-.93,.93])for(const yy of [.513,2.19])stud(a,xx,yy,.322,.022);
  for(const yy of [2.274,.926,.478]){
    a.box(0,yy,.314,1.922,.024,.013,brass);
    for(const x of [-.91,.91])a.box(x,yy,.327,.050,.05,.020,edge,0,0,Math.PI/4);
  }
}
function track(a:Builder,row:number){
  const y=rowHeight[row],mask=slotMasks[row];
  chamfer(a,0,y,.311,1.817,.240,.025,.052,iron);
  chamfer(a,0,y,.340,1.758,.209,.014,.045,brass);
  chamfer(a,0,y,.357,1.694,.158,.009,.034,inset);
  for(const sign of [-1,1]){
    a.rod([-.800,y+sign*.065,.369],[.800,y+sign*.065,.369],.009,sign>0?steel:brass,undefined,7);
    stud(a,sign*.852,y,.365,.021);
  }
  for(let col=0;col<5;col++){
    const x=toothX(col);
    if(mask&(1<<col)){
      chamfer(a,x,y,.372,.118,.116,.014,.019,edge);
      chamfer(a,x,y,.391,.088,.091,.010,.013,inset);
      a.box(x,y+.077,.368,.066,.020,.011,ceramic);
    }else{
      a.cyl(x,y,.373,.033,.034,.012,iron,10,Math.PI/2);
      a.box(x,y,.386,.034,.006,.008,brass,0,0,-.70);
    }
  }
}
function returnRack(a:Builder){
  chamfer(a,0,1.112,.311,2.173,.399,.028,.041,black);
  profiles.forEach((profile,index)=>{
    const span=profile.interval*.28,yTop=profile.rack[1]+.027;
    a.box(profile.rack[0],yTop,.346,span+.066,.064,.025,inset);
    for(const side of [-1,1]){
      const x=profile.rack[0]+side*profile.interval*.14,y=profile.rack[1]-.152-.026*index;
      a.box(x,y,.379,.075,.072,.034,iron);
      a.box(x,y,.399,.054,.043,.011,inset);
      a.box(x,y-.026,.404,.074,.010,.013,edge);
    }
  });
}
function comb(a:Builder,index:number){
  const length=profiles[index].interval*.28,half=length/2,reach=.152+.026*index;
  const metal=[edge,brass,steel][index],detail=[brass,edge,brass][index];
  const contour:Point2[]=[[-half-.035,.018],[-half-.022,.040],[-.069,.026],[-.042,.061],[.043,.061],[.071,.023],[half+.023,.039],[half+.035,.018],[half+.028,-.006],[-half-.027,-.006]];
  solid(a,contour,-.023,.044,metal);
  for(const s of [-1,1]){
    const x=s*half;
    const tipDepth=.402-profiles[index].rack[2];
    a.rod([x,-.004,.002],[x,-reach+.026,.002],.022,metal,.020,8);
    a.rod([x,-reach+.026,.002],[x,-reach,tipDepth],.019,metal,.017,8);
    a.box(x,-reach,tipDepth+.005,.051,.032,.031,detail);
    a.cyl(x,.011,.017,.035,.034,.014,detail,12,Math.PI/2);
  }
  a.cyl(0,.041,.033,.055,.061,.032,detail,12,Math.PI/2);
  a.cyl(0,.041,.058,.041,.046,.025,black,12,Math.PI/2);
  a.cyl(0,.041,.074,.026,.030,.012,metal,10,Math.PI/2);
  for(let i=0;i<=index;i++)a.box((i-index*.5)*.018,.041,.083,.007,.022,.005,ceramic);
}
function bolt(a:Builder){
  chamfer(a,-.295,.665,.324,1.40,.139,.042,.045,inset);
  for(const x of [-.78,-.09,.51]){
    a.box(x,.665,.357,.075,.19,.052,iron);
    a.box(x,.665,.411,.087,.165,.050,brass);
    a.box(x,.730,.431,.087,.022,.047,edge);
  }
  a.box(.235,.665,.439,.220,.018,.016,steel);
  a.rod([.117,.665,.442],[.344,.665,.442],.010,edge,undefined,6);
  a.rod([.344,.665,.442],[.290,.705,.442],.010,edge,undefined,6);
  a.rod([.344,.665,.442],[.290,.625,.442],.010,edge,undefined,6);
}
function drawSlide(a:Builder){
  const x=boltAt[0],y=boltAt[1];
  a.rod([-1.121,y,.378],[-.114,y,.378],.048,steel,.052,12);
  a.cyl(x,y,.425,.077,.091,.076,brass,12,Math.PI/2);
  a.cyl(x,y,.487,.055,.060,.055,edge,12,Math.PI/2);
  a.rod([x,y-.085,.523],[x,y+.085,.523],.047,black,.048,12);
  for(const s of [-1,1])a.ball(x,y+s*.089,.523,.047,.025,.047,edge,10);
}
type Motion={seat:number;time:number;held:boolean;from:XYZ;now:XYZ};
const movement=new WeakMap<Pose,Motion[]>();
function combTravel(p:Pose,i:number):XYZ{
  let pieces=movement.get(p);
  if(!pieces||p.reset){
    pieces=profiles.map((item,j)=>{
      const seat=p.value(item.id),point=position(j,seat);
      return {seat,time:p.time-.3,held:false,from:[...point],now:[...point]};
    });
    movement.set(p,pieces);
  }
  const state=pieces[i],id=profiles[i].id,seat=p.value(id),dest=position(i,seat);
  if(p.drag?.id===id){
    state.held=true;
    state.now=[dest[0]+MathUtils.clamp(p.drag.delta[0],-2.5,2.5),dest[1]+MathUtils.clamp(p.drag.delta[1],-1.7,1.7),dest[2]+.103];
  }else{
    if(state.seat!==seat||state.held){state.from=[...state.now];state.seat=seat;state.held=false;state.time=p.time;}
    const t=smooth(p.time-state.time,0,.184);
    for(let axis=0;axis<3;axis++)state.now[axis]=state.from[axis]+(dest[axis]-state.from[axis])*t;
    state.now[2]+=.091*Math.sin(t*Math.PI);
  }
  return state.now;
}
const doorTransform=new Matrix4(),childTransform=new Matrix4();
function pose(p:Pose){
  const swing=smooth(p.phase,.075,.94)*1.43,c=Math.cos(swing),s=Math.sin(swing);
  doorTransform.makeRotationY(swing).setPosition(hinge[0]*(1-c)-hinge[2]*s,0,hinge[2]*(1-c)+hinge[0]*s);
  p.matrix('door',doorTransform);
  for(let i=0;i<profiles.length;i++){
    const v=combTravel(p,i),home=profiles[i].rack;
    p.matrix(profiles[i].id,childTransform.makeTranslation(v[0]-home[0],v[1]-home[1],v[2]-home[2]).premultiply(doorTransform));
  }
  const values=snapshot(p.value),complete=coverage(values)===(slotMasks[0]|slotMasks[1]<<5);
  let stroke=boltStroke*p.shown(lever);
  if(p.drag?.id===lever)stroke=MathUtils.clamp(p.drag.delta[0],0,complete?boltStroke:.043);
  if(p.diagnostic)stroke+=.056*Math.sin(Math.PI*smooth(p.diagnostic.elapsed,0,.78));
  p.matrix(lever,childTransform.makeTranslation(stroke,0,0).premultiply(doorTransform));
  const occupied=coverage(values);
  for(let row=0;row<2;row++)for(let column=0;column<5;column++){
    if(!(slotMasks[row]&(1<<column)))continue;
    const entered=!!(occupied&(1<<(row*5+column)));
    const knocking=p.diagnostic?.stage==='stop'&&p.diagnostic.detail===row*5+column;
    const lift=knocking?.026*Math.sin((p.diagnostic.elapsed-.68)*24):0;
    p.matrix('witness'+row+column,childTransform.makeTranslation(0,(entered?.053:0)+lift,0).premultiply(doorTransform));
  }
  p.visible('reward-key',!p.keyTaken);
}
function probe(read:ReadControl):DiagnosticRun{
  const mask=coverage(snapshot(read));
  let first=-1;
  for(let i=0;i<10;i++)if((slotMasks[Math.floor(i/5)]&(1<<(i%5)))&&!(mask&(1<<i))){first=i;break;}
  const destination:XYZ=first<0?[.336,boltAt[1],.475]:[toothX(first%5),rowHeight[Math.floor(first/5)],.409];
  return {duration:1.42,sample(elapsed){
    const t=smooth(elapsed,0,.68);
    const point:XYZ=[boltAt[0]+(destination[0]-boltAt[0])*t,boltAt[1]+(destination[1]-boltAt[1])*t,boltAt[2]+(destination[2]-boltAt[2])*t];
    return {point,stage:t>=1?'stop':'travel',detail:first};
  }};
}
export const exhibitionSafe:HouseObject={
  id:'exhibitionsafe',room:'locksmith',revision:'exhibition-combs-1',latches:true,
  origin:[0,-3.59,-2.92],eye:[-.17,1.92,3.23],look:[0,1.74,.14],width:2.80,height:3.42,
  name:['Выставочный сейф','The exhibition safe'],
  goal:['Совместите зубцы трёх гребёнок с гнёздами двух планок и отведите засов по стрелке.','Fit the three combs across both rows of sockets, then slide the bolt along its arrow.'],
  working:['Засов вышел из скобы.','The bolt slides free.'],success:['Дверца открылась. Снимите ключ с крючка.','The door is open. Lift the key from its hook.'],
  voice:'metal',controls,instrument,diagnose:probe,completionSeconds:1.4,
  practical:{point:[-.49,2.86,.36],power:.33,color:[1,.75,.51]},pickup:{point:key,radius:.25},
  isSolved:read=>read(lever)===1,validValues:read=>valid(snapshot(read)),
  build({a,part}){
    finishes(a);
    part('vaultCase',()=>housing(a));
    part('door',()=>{
      doorLeaf(a);track(a,0);track(a,1);returnRack(a);bolt(a);
    });
    part(lever,()=>drawSlide(a));
    profiles.forEach((p,i)=>part(p.id,()=>{
      const first=a.parts.length;comb(a,i);
      const m=new Matrix4().makeTranslation(...p.rack);
      for(let k=first;k<a.parts.length;k++)a.parts[k].m.premultiply(m);
    }));
    for(let row=0;row<2;row++)for(let col=0;col<5;col++)if(slotMasks[row]&(1<<col)){
      part('witness'+row+col,()=>{
        const x=toothX(col),y=rowHeight[row]-.088;
        a.box(x,y,.379,.060,.058,.019,iron);
        a.box(x,y-.006,.392,.037,.015,.011,ceramic);
      });
    }
    part('reward-key',()=>drawWardKey(a,key,.52,-Math.PI*.47));
  },pose
};
