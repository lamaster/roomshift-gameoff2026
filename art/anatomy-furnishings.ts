import type {Builder} from '../src/geometry';
import type {Point2,Point3} from './era-craft';
import {place,ribbon,solid,tau} from './era-craft';

const wood='anWalnut',dark='anEbony',brass='anGold',plaster='anPlaster',wax='anWax',velvet='anWine',enamel='anIndigo';
const page='anPage',leaf='anLeaves',frame='anFrame',pencil='anInk';
const axisZ=Math.PI/2;

function moldedFoot(a:Builder,x:number,z:number,height:number,r=.075){
  const profile=[[0,0],[r*1.14,0],[r*1.15,.07],[r*.93,.11],[r*.75,.15],[r*.69,.34],[r,.42],[r*.84,.48],[r*.5,.53],[r*.48,.85],[r*.75,.89],[r*.90,.95],[r*.92,1],[0,1]];
  a.lathe(x,0,z,profile.map(([radius,y])=>[radius,y*height]),wood,10);
}
function book(a:Builder,x:number,y:number,z:number,w:number,h:number,d:number,c:string){
  a.box(x,y+h*.5,z,w,h-.017,d,leaf);
  a.box(x,y+h*.5,z+d*.51,w+.01,h,.019,c);
  for(const s of [-1,1])a.box(x+s*w*.50,y+h*.5,z,.011,h+.005,d+.016,c);
  for(const u of [.15,.78,.86])a.box(x,y+h*u,z+d*.51+.012,w*.86,.013,.009,brass);
}
function stack(a:Builder,x:number,y:number,z:number,w:number,books:number){
  for(let i=0;i<books;i++){
    const m=i%3===1?enamel:i%3===2?dark:velvet;
    const px=x+Math.sin(i*2.5)*.024,pz=z+Math.sin(i*.90)*.037,sy=y+i*.070;
    a.box(px,sy+.033,pz,w-.018,.049,w*.71-.014,leaf);
    for(const sign of [-1,1])a.box(px,sy+.032+sign*.029,pz,w,.011,w*.71,m);
    a.box(px,sy+.033,pz+w*.342,w,.064,.022,m);
    for(const side of [-1,1])a.box(px+w*.28*side,sy+.032,pz+w*.36,.020,.058,.007,brass);
  }
}

type Rib=[number,number,number,number?];
function castSurface(a:Builder,rows:Rib[],colour:string,n=18){
  const position:number[]=[],indices:number[]=[];
  for(const [y,rx,rz,cz=0] of rows){
    for(let i=0;i<=n;i++){
      const angle=i*tau/n;
      position.push(Math.sin(angle)*rx,y,Math.cos(angle)*rz+cz);
    }
  }
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
    const lo=(j-1)*(n+1)+i,hi=lo+n+1;
    indices.push(lo,lo+1,hi,lo+1,hi+1,hi);
  }
  const g=new a.T.BufferGeometry();g.setAttribute('position',new a.T.Float32BufferAttribute(position,3));g.setIndex(indices);g.computeVertexNormals();
  const mat=a.mats.get(colour)!;mat.side=a.T.DoubleSide;
  a.add(g,colour,new a.T.Matrix4());
}
function bust(a:Builder){
  castSurface(a,[[0,.26,.16],[.036,.34,.182],[.09,.343,.18],[.145,.33,.164],[.19,.267,.145],[.236,.161,.11],[.279,.10,.087],[.364,.10,.093],[.38,.098,.09]],plaster);
  castSurface(a,[[.308,.043,.075,.080],[.337,.101,.111,.043],[.391,.132,.135,.014],[.451,.150,.138],[.503,.151,.151],[.551,.152,.16],[.60,.158,.157,-.005],[.652,.151,.149,-.008],[.704,.114,.114,-.011],[.737,.073,.078,-.016],[.75,.003,.01,-.019]],plaster,20);
  for(const sign of [-1,1]){
    a.ball(sign*.146,.485,-.005,.031,.055,.032,plaster,8);
    a.rod([sign*.024,.529,.141],[sign*.097,.531,.120],.011,plaster,.013,7);
    a.rod([sign*.031,.510,.141],[sign*.097,.510,.124],.008,'anCastShade',.006,7);
    a.rod([sign*.027,.174,.155],[sign*.155,.174,.124],.016,plaster,.019,7);
    a.rod([sign*.161,.171,.114],[sign*.230,.168,.098],.016,plaster,.012,7);
  }
  a.rod([0,.528,.126],[0,.444,.161],.015,plaster,.026,8);
  a.ball(0,.438,.166,.026,.016,.025,plaster,9);
  a.rod([-.044,.391,.137],[0,.393,.151],.005,'anCastShade',.007,6);
  a.rod([0,.393,.151],[.045,.391,.138],.007,'anCastShade',.005,6);
}

function hand(a:Builder){
  castSurface(a,[[0,.061,.059],[.07,.057,.053],[.14,.067,.036],[.21,.088,.042],[.27,.092,.043],[.294,.083,.034]],plaster,12);
  const fingers=[[.055,.166,.030],[.019,.196,.012],[-.021,.175,-.013],[-.058,.135,-.031]];
  for(const [x,length,tilt] of fingers){
    const base:Point3=[x,.269,.006],knuckle:Point3=[x+tilt*.50,.279+length*.54,.012],tip:Point3=[x+tilt,.279+length,.027];
    a.rod(base,knuckle,.019,plaster,.016,8);a.ball(...knuckle,.017,.018,.018,plaster,7);
    a.rod(knuckle,tip,.016,plaster,.012,8);a.ball(...tip,.012,.016,.012,plaster,7);
  }
  a.rod([.073,.179,.016],[.118,.227,.044],.029,plaster,.019,8);
  a.rod([.118,.227,.044],[.152,.289,.047],.019,plaster,.015,8);
  a.ball(.152,.288,.047,.015,.018,.014,plaster,7);
}
function eyeModel(a:Builder){
  a.ball(0,.193,0,.146,.143,.146,plaster,16);
  a.cyl(0,.196,.133,.077,.078,.018,enamel,18,axisZ);
  a.cyl(0,.196,.146,.037,.038,.012,dark,15,axisZ);
  a.ball(-.020,.219,.156,.012,.012,.007,'anGlassGlint',7);
  a.rod([0,.11,-.103],[-.048,.059,-.133],.021,wax,.027,8);
  for(const s of [-1,1])a.rod([s*.089,.076,-.018],[s*.069,.108,.066],.011,brass,.011,7);
}
function earModel(a:Builder){
  const contour:Point2[]=[[.015,0],[.068,.017],[.117,.090],[.155,.202],[.154,.315],[.134,.380],[.090,.411],[.025,.419],[-.043,.401],[-.089,.361],[-.109,.298],[-.107,.225],[-.072,.171],[-.036,.152],[-.047,.083],[-.035,.023]];
  solid(a,contour,-.023,.056,plaster);
  ribbon(a,[[.014,.036,.054],[.061,.087,.065],[.088,.149,.067],[.126,.250,.073],[.126,.315,.077],[.107,.357,.074],[.061,.378,.072],[.001,.374,.065],[-.050,.340,.060],[-.072,.278,.056]],.020,plaster,8);
  ribbon(a,[[.015,.095,.052],[.067,.155,.067],[.087,.235,.066],[.058,.273,.061],[.010,.268,.071],[-.019,.222,.072]],.014,'anCastShade',7);
  a.ball(-.029,.190,.066,.032,.036,.015,plaster,8);
}
function spineStudy(a:Builder){
  a.rod([-.14,.07,.01],[.13,.60,-.014],.017,brass,.014,8);
  for(let i=0;i<7;i++){
    const y=.12+i*.067,x=-.095+i*.028,z=.003+.018*Math.sin(i*.6),w=.055+(7-i)*.003;
    a.ball(x,y,z,w,.027,.047,wax,8);
    for(const s of [-1,1])a.rod([x+s*.016,y+.006,z-.003],[x+s*w*1.45,y+.021,z-.033],.022,wax,.009,6);
  }
}
type CastKind='bust'|'palm'|'ear'|'eye'|'spine';
function specimen(a:Builder,x:number,y:number,z:number,scale:number,kind:CastKind,angle=0){
  const start=a.parts.length;
  const size=kind==='bust'?.244:.136;
  a.cyl(0,.018,0,size*1.12,size*1.15,.036,dark,14);
  a.cyl(0,.041,0,size,size*1.10,.023,brass,14);
  a.cyl(0,.073,0,.046,.067,.073,frame,10);
  const initial=a.parts.length;
  switch(kind){case 'bust':bust(a);break;case 'palm':hand(a);break;case 'ear':earModel(a);break;case 'eye':eyeModel(a);break;case 'spine':spineStudy(a);break;}
  const base=new a.T.Matrix4().makeTranslation(0,.103,0);
  for(let i=initial;i<a.parts.length;i++)a.parts[i].m.premultiply(base);
  const placement=new a.T.Matrix4().makeRotationY(angle).scale(new a.T.Vector3(scale,scale,scale)).setPosition(x,y,z);
  for(let i=start;i<a.parts.length;i++)a.parts[i].m.premultiply(placement);
}
function drawer(a:Builder,x:number,y:number,z:number,w:number,h:number){
  a.box(x,y,z,w,h,.045,dark);
  a.box(x,y+.004,z+.031,w-.034,h-.028,.033,wood);
  a.cyl(x,y,z+.063,.034,.036,.028,brass,10,axisZ);
}
export function teachingCase(a:Builder,other=false){
  const w=1.94,topRise=.295,upperShelf=2.095+topRise;
  a.box(0,.074,-.02,w+.16,.148,.89,dark);
  a.box(0,.182,-.035,w+.102,.104,.84,wood);
  a.box(0,.606,-.043,w,.785,.74,frame);
  for(const side of [-1,1])for(let j=0;j<3;j++)drawer(a,side*.468,.345+j*.228,.342,.862,.189);
  a.box(0,1.017,-.012,w+.132,.095,.87,dark);
  a.box(0,1.083,-.002,w+.092,.045,.851,brass);
  a.box(0,2.086+topRise/2,-.350,w,1.999+topRise,.051,enamel);
  for(const side of [-1,1]){
    a.box(side*(w/2-.046),2.082+topRise/2,-.001,.071,1.99+topRise,.708,wood);
    a.box(side*(w/2-.061),2.082+topRise/2,.355,.074,2.002+topRise,.082,frame);
    a.box(side*(w/2-.10),2.083+topRise/2,.399,.014,1.98+topRise,.014,brass);
  }
  const levels=[1.145,upperShelf];
  for(const y of levels){a.box(0,y,-.015,w-.10,.050,.647,wood);a.box(0,y-.011,.318,w-.109,.041,.046,brass);}
  a.box(0,3.092+topRise,-.002,w+.115,.095,.82,wood);a.box(0,3.166+topRise,-.002,w+.160,.048,.85,brass);a.box(0,3.214+topRise,-.023,w+.224,.052,.90,dark);
  for(const s of [-1,1]){a.lathe(s*(w/2-.084),3.235+topRise,-.003,[[0,0],[.073,0],[.047,.025],[.027,.052],[.039,.099],[0,.129]],brass,10);}
  if(other){
    specimen(a,-.55,1.178,-.008,1.03,'ear',.19);specimen(a,.298,1.175,.004,1.05,'palm',-.24);
    specimen(a,-.55,upperShelf+.030,.006,.96,'spine',.28);specimen(a,.351,upperShelf+.028,-.015,.90,'bust',-.18);
  }else{
    for(let k=0;k<5;k++)book(a,-.708+k*.116,1.173,-.003,.097,.372+.09*((k+1)%3),.31,k%3===1?enamel:k%3===2?velvet:frame);
    specimen(a,.566,1.177,.006,1.28,'eye',-.23);
    specimen(a,-.338,upperShelf+.029,.006,1.00,'bust',.10);specimen(a,.559,upperShelf+.027,.018,1.15,'palm',-.21);
  }
}
function desk(a:Builder,w:number,d:number,h:number){
  for(const sx of [-1,1])for(const sz of [-1,1])moldedFoot(a,sx*(w/2-.15),sz*(d/2-.15),h-.105,.084);
  a.box(0,h-.15,0,w-.19,.23,d-.18,frame);
  a.box(0,h-.052,0,w+.022,.092,d+.023,dark);
  a.box(0,h+.008,0,w,.038,d,wood);
  for(const s of [-1,1]){
    a.box(0,.266,s*(d/2-.15),w-.31,.059,.058,wood);
    a.box(s*(w/2-.15),.266,0,.059,.058,d-.31,wood);
  }
  for(const k of [-1,1])drawer(a,k*w*.217,h-.146,d/2-.073,w*.35,.137);
}
function atlas(a:Builder){
  for(const side of [-1,1]){
    const rx=-.76,ry=side*.077,start=a.parts.length;
    a.box(side*.287,0,-.043,.599,.787,.065,velvet);
    a.box(side*.280,.007,.001,.559,.731,.034,leaf);
    a.mesh(new a.T.PlaneGeometry(.550,.716),'anPlate'+(side<0?'Ribs':'Hand'),side*.279,.006,.022);
    const at=new a.T.Matrix4().makeRotationX(rx).multiply(new a.T.Matrix4().makeRotationY(ry));
    at.setPosition(0,1.513,.102);
    for(let i=start;i<a.parts.length;i++)a.parts[i].m.premultiply(at);
  }
  a.rod([0,1.243,.374],[0,1.769,-.142],.026,velvet,.025,7);
  a.box(0,1.221,.377,1.263,.062,.067,brass);
  for(const s of [-1,1])ribbon(a,[[s*.36,1.182,-.20],[s*.36,1.54,-.155],[s*.36,1.56,-.17]],.023,wood,7);
  a.box(0,1.204,-.099,1.038,.045,.65,wood);
}
export function readingTable(a:Builder){
  desk(a,2.42,1.13,1.146);
  place(a,[-.084,.017,-.04],-.07,()=>atlas(a));
  stack(a,.827,1.18,-.115,.396,3);
  const x=-.872;
  a.lathe(x,1.187,.123,[[0,0],[.149,0],[.146,.023],[.086,.037],[.066,.079],[.051,.16],[.046,.252],[.065,.278],[0,.28]],brass,14);
  a.rod([x,1.45,.123],[x,1.63,.123],.026,dark,.019,8);
  a.torus(x,1.72,.100,.115,.016,brass,.27);
  a.ball(x-.022,1.735,.097,.072,.054,.008,'anLens',8);
  a.box(.727,1.182,.34,.485,.035,.153,frame);
  for(let i=0;i<3;i++)a.rod([.54,1.209,.292+i*.040],[.884-i*.018,1.210,.315+i*.042],.007,i===1?brass:pencil,.007,6);
}
export function smallStool(a:Builder){
  for(const s of [-1,1])for(const u of [-1,1]){
    a.rod([s*.212,.024,u*.176],[s*.154,.508,u*.13],.027,wood,.048,8);
  }
  for(const u of [-1,1])a.box(0,.18,u*.168,.335,.027,.029,dark);
  a.box(0,.501,0,.48,.077,.39,wood);
  a.box(0,.552,.006,.443,.043,.351,velvet);
}
export function benchCollection(a:Builder){
  desk(a,2.08,.995,.992);
  a.box(-.117,1.021,-.010,1.68,.030,.68,enamel);
  specimen(a,-.635,1.038,-.009,1.38,'bust',.05);
  specimen(a,.413,1.037,.041,1.05,'ear',-.30);
  stack(a,.748,1.021,-.246,.34,2);
  a.cyl(.637,1.051,.210,.104,.119,.027,brass,14);
  a.cyl(.637,1.100,.210,.073,.095,.075,'anMilk',12);
  a.cyl(.637,1.146,.210,.083,.084,.022,dark,12);
}
export function mapChest(a:Builder){
  const w=1.52;
  a.box(0,.103,-.003,w+.096,.193,.79,dark);
  a.box(0,.554,0,w,.732,.71,frame);
  for(let k=0;k<5;k++){
    a.box(0,.241+k*.134,.362,w-.087,.117,.038,wood);
    for(const s of [-1,1])a.ball(s*.40,.245+k*.134,.395,.036,.023,.026,brass,7);
  }
  a.box(0,.947,-.014,w+.104,.112,.83,wood);
  stack(a,-.37,1.015,-.036,.52,3);stack(a,.32,1.015,-.098,.43,2);
  a.box(.285,1.174,-.082,.244,.105,.13,page);
}
