import type { Builder } from '../src/geometry';
import { random } from '../src/materials';
import {emboss,type Emblem} from './insignia';
import { ellipse, finish, panel, place, ribbon, roomPaint, stroke, tau, type Brush, type Point3 } from './era-craft';
import { mainPipes, postConduit, postDelivery, postGaugeOffset, postReceiver, postSender, type PostPoint } from './post-route';

function porcelainDial(c:Brush,w:number,h:number){
  const d=w/2,grad=c.createRadialGradient(d*.81,d*.73,d*.2,d,d,d);
  grad.addColorStop(0,'#ecdbc1');grad.addColorStop(.65,'#d3bd9a');grad.addColorStop(1,'#a28661');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(const [rad,line,ink] of [[.953,2.7,'#6e574c'],[.923,1,'#6d594e'],[.67,.8,'#9c846a']] as const){
    c.strokeStyle=ink;c.lineWidth=line;c.beginPath();c.arc(d,d,d*rad,0,tau);c.stroke();
  }
  for(let i=0;i<=55;i++){
    const t=(-2.32+i/55*4.64),s=Math.sin(t),co=Math.cos(t),r=i%5===0?.73:.80;
    stroke(c,[[d+s*d*r,d-co*d*r],[d+s*d*.875,d-co*d*.875]],i>45?'#8b3e38':'#443b3c',i%5===0?2.1:1);
    if(i%10===0)ellipse(c,d+s*d*.69,d-co*d*.69,1.9,1.9,i>45?'#823f38':'#514247');
  }
  c.beginPath();c.arc(d,d,d*.887,-2.32+46/55*4.64-Math.PI/2,2.32-Math.PI/2);c.strokeStyle='#a15243';c.lineWidth=3.8;c.stroke();
  emboss(c,'bellows',d,d*1.44,d*.17,'#6e534d',1.45);
  ellipse(c,d,d,5,5,'#a47a54');ellipse(c,d,d,2,2,'#554144');
}
function plate(c:Brush,w:number,h:number,mark:Emblem){
  c.fillStyle='#343343';c.fillRect(0,0,w,h);
  c.strokeStyle='#ba976c';c.lineWidth=2;c.strokeRect(4,4,w-8,h-8);
  c.strokeStyle='#7d665b';c.lineWidth=1;c.strokeRect(8,8,w-16,h-16);
  const centre=w*.5,middle=h*.5;
  for(const side of [-1,1]){
    stroke(c,[[centre+side*h*.48,middle],[centre+side*w*.29,middle],[centre+side*w*.32,middle-h*.029],[centre+side*w*.39,middle-h*.029]],'#ad8b65',2.5);
    stroke(c,[[centre+side*w*.30,middle+h*.058],[centre+side*w*.367,middle+h*.058]],'#8c7160',1.3);
  }
  emboss(c,mark,centre,middle,h*.325,'#e5c18a',1.65);
  for(const x of [12,w-12])for(const y of [12,h-12])ellipse(c,x,y,1.7,1.7,'#c8a87e');
}
export function postSurfaces(a:Builder){
  for(const [name,col,spec] of [
    ['post-copper','#ae7148',.72],['post-bright','#cca16b',.76],['post-worn','#815442',.52],['post-drain','#59404a',.46],
    ['post-sight','#b0bfd0',.51],['post-reflect','#75819a',.53],['post-rail','#867769',.60],
    ['post-painted','#393948',.27],['post-iron','#34333e',.31],['post-leather','#a65243',.30],['post-label','#e2ca9b',.14],
    ['post-porcelain','#c6b59e',.26],['post-plaster','#9d8d81',.18],['post-claret','#71424e',.30],['post-paper','#d5bd94',.18]
  ] as const)finish(a,name,col,spec,.5).userData.spec=spec;
  a.canvasMat('post-gauge',208,208,porcelainDial).userData.glow=.20;
  const stations:[string,Emblem][]=[['post-sign','capsule'],['post-dock-send','sender'],['post-dock-hold','relay'],['post-dock-out','receiver']];
  for(const [key,mark] of stations)a.canvasMat(key,336,92,(c,w,h)=>plate(c,w,h,mark)).userData.glow=.13;
  a.canvasMat('post-tile',512,512,(c,w,h)=>{
    const noise=random(921);
    c.fillStyle='#81767d';c.fillRect(0,0,w,h);
    for(let row=-1;row<13;row++)for(let j=-1;j<9;j++){
      const x=j*80+(row%2?40:0),y=row*42;
      const colour=['#71666f','#786a72','#786d77','#716974','#776b71'][Math.floor(noise()*5)];
      c.fillStyle=colour;c.fillRect(x+1.4,y+1.4,77.4,39.4);
      c.fillStyle='#938389';c.fillRect(x+2.6,y+2,75,1.3);
      c.fillStyle='#655e67';c.fillRect(x+2.6,y+39,75,1.5);
      for(let s=0;s<16;s++){c.fillStyle=noise()>.5?'rgba(205,176,160,.09)':'rgba(50,48,63,.07)';c.fillRect(x+noise()*80,y+noise()*42,1+noise()*5,.8)}
    }
  });
  roomPaint(a,'silk','post-tile');roomPaint(a,'plaster','post-plaster');
}
function gauge(a:Builder,x:number,y:number,z:number,r:number){
  a.cyl(x,y,z,r*1.12,r*1.12,.11,'post-iron',28,Math.PI/2);
  a.cyl(x,y,z+.066,r*1.049,r*1.07,.073,'post-copper',28,Math.PI/2);
  const g=new a.T.CircleGeometry(r,40);a.mesh(g,'post-gauge',x,y,z+.104);
  a.torus(x,y,z+.109,r*1.006,r*.036,'post-bright');
}
function wheel(a:Builder,x:number,y:number,z:number,r:number){
  a.cyl(x,y,z,r*.28,r*.29,.18,'post-copper',12,Math.PI/2);
  a.torus(x,y,z+.092,r,r*.105,'post-drain');
  for(let j=0;j<5;j++){
    const t=j*tau/5,s=Math.sin(t),c=Math.cos(t);
    a.rod([x+s*r*.14,y+c*r*.14,z+.091],[x+s*r*.94,y+c*r*.94,z+.091],.027,'post-copper',.046,7);
  }
  a.cyl(x,y,z+.18,r*.15,r*.16,.042,'post-bright',8,Math.PI/2);
}
function placard(a:Builder,x:number,y:number,z:number,w:number,material:string){
  a.box(x,y,z,w,.30*w,.075,'post-bright');
  panel(a,x,y,z+.041,w*.972,w*.271,material);
}
function airBottle(a:Builder,x:number,baseY:number,z:number,h:number,r:number){
  a.lathe(x,baseY,z,[[r*.66,0],[r*.85,.055*h],[r*.96,.10*h],[r,.15*h],[r,.79*h],[r*.92,.85*h],[r*.69,.89*h],[r*.42,.925*h],[r*.24,.94*h],[r*.24,.975*h],[r*.28,.98*h],[r*.28,h]],'post-copper',16);
  for(const u of [.14,.22,.73,.81])a.lathe(x,baseY+h*u,z,[[r,0],[r*1.045,.018],[r*1.04,.057],[r,.071]],'post-drain',16);
}
function regulator(a:Builder){
  a.box(0,.19,0,3.75,.30,.99,'ebony');a.box(0,.36,0,3.56,.12,.87,'post-bright');
  a.box(0,.93,0,3.46,1.11,.82,'post-painted');a.box(0,1.52,0,3.70,.11,.93,'post-copper');
  for(const s of [-1,1]){
    const x=s*1.19;
    for(let k=0;k<5;k++)a.box(x,.66+.125*k,.429,.54,.045,.035,'post-drain');
    a.box(s*1.65,.95,.428,.068,1.02,.06,'post-copper');
    airBottle(a,s*1.29,1.57,-.02,1.74,.27);
    const cx=s*1.28;
    ribbon(a,[[cx,3.31,-.02],[cx,3.53,-.02],[s*.94,3.53,-.02],[s*.83,3.44,-.02],[s*.60,3.44,-.02]],.056,'post-worn',9);
  }
  a.box(0,2.19,-.175,1.83,1.42,.47,'post-iron');
  a.box(0,2.22,-.02,1.64,1.26,.33,'post-painted');
  a.cyl(postGaugeOffset,2.96,-.146,.96,.96,.44,'post-painted',40,Math.PI/2);
  a.cyl(postGaugeOffset,2.96,.078,.875,.88,.081,'post-drain',36,Math.PI/2);
  gauge(a,postGaugeOffset,2.96,.15,.698);
  for(const s of [-1,1]){
    const x=s*.72;
    for(const y of [2.48,3.43])a.cyl(x+postGaugeOffset,y,.119,.043,.045,.029,'post-bright',8,Math.PI/2);
    a.rod([x*1.03,2.07,.145],[x*1.03,1.59,.145],.085,'post-copper',.085,10);
  }
  placard(a,0,1.867,.207,1.57,'post-sign');
  wheel(a,postGaugeOffset,1.012,.474,.32);
  for(const x of [-.68,.68])a.cyl(x,.97,.456,.066,.066,.06,'post-bright',9,Math.PI/2);
}
function station(a:Builder,p:PostPoint,yaw:number,role:'send'|'hold'|'out'){
  const center=p[1],baseY=-4.79,y=center-baseY;
  place(a,[p[0],baseY,p[2]],yaw,()=>{
    const colour=role==='send'?'post-claret':role==='hold'?'post-painted':'post-worn';
    const radius=role==='out'?.32:.38;
    a.box(0,.124,0,radius*2.57,.24,radius*2.21,'ebony');
    const through=role!=='out',top=through?y-1.65:y-.58;
    a.lathe(0,.23,0,[[radius*.97,0],[radius*1.10,.08],[radius*1.02,.147],[radius*.76,.20],[radius*.66,.24],[radius*.65,top-.38],[radius*.88,top-.32],[radius*.87,top-.23]],colour,12);
    for(const h of [.43,top-.105])a.lathe(0,h,0,[[radius*.82,0],[radius*.94,.034],[radius*.91,.075],[radius*.73,.092]],'post-bright',12);
    a.box(0,1.22,radius*.59,radius*1.97,.63,.103,'post-iron');
    placard(a,0,1.35,radius*.75,radius*1.82,'post-dock-'+role);
    if(through)wheel(a,0,.95,radius*.80,.129);
    else a.box(0,1.00,radius*.83,.30,.038,.026,'post-bright');
    if(through){
      const dx=role==='send'?-Math.sin(yaw):Math.cos(yaw),dz=role==='send'?Math.cos(yaw):Math.sin(yaw);
      for(const side of [-1,1]){
        const xx=side*dx,zz=side*dz;
        a.rod([xx*.23,top-.06,zz*.23],[xx*.317,top+.13,zz*.317],.055,colour,.042,9);
        a.rod([xx*.317,top+.13,zz*.317],[xx*.317,y-.42,zz*.317],.042,colour,undefined,9);
        a.rod([xx*.317,y-.42,zz*.317],[xx*.205,y-.31,zz*.205],.044,'post-copper',undefined,9);
      }
      a.torus(0,y-.310,0,.201,.027,'post-worn',Math.PI/2);
    }else{
      a.lathe(0,y-.64,0,[[.17,0],[.26,.036],[.274,.108],[.19,.15],[.18,.21],[.19,.263],[.235,.28],[.23,.305],[.166,.331]],'post-copper',16);
      a.cyl(0,y-.299,0,.178,.178,.039,'post-iron',16);
    }
    const ribs=role==='out'?3:4;
    for(let j=0;j<ribs;j++){
      const t=.58+j*tau/ribs,xx=Math.cos(t)*.208,zz=Math.sin(t)*.208;
      a.rod([xx,y-.28,zz],[xx,y+.35,zz],.018,'post-rail',.021,8);
    }
    for(const t of [role==='out'?-.99:-.64,1.89]){
      const xx=.193*Math.sin(t),zz=.193*Math.cos(t);
      a.rod([xx,y-.247,zz],[xx,y+.278,zz],.006,'post-sight',undefined,5);
    }
    for(const h of [y-.269,y+.305,y+.366])a.torus(0,h,0,.195,.022,'post-bright',Math.PI/2);
    if(role==='hold'){
      a.box(.213,y-.07,.033,.073,.292,.09,'post-drain');
      a.rod([.249,y-.17,0],[.200,y-.22,0],.021,'post-bright');
      a.ball(-.175,y+.31,0,.044,.067,.045,'lampglass',8);
    }
    if(role==='out'){
      a.box(0,y-.272,.202,.43,.076,.52,'post-drain',.11);
      a.box(0,y-.238,.400,.45,.048,.16,'post-bright');
      a.box(0,y-.210,.378,.36,.023,.24,'post-claret');
    }
  });
}
function supports(a:Builder){
  const axle=new a.T.Vector3(0,0,1);
  for(const pipe of mainPipes){
    if(pipe.id==='inlet'||pipe.id==='delivery')continue;
    for(const segment of pipe.curve.curves){
      if(!(segment instanceof a.T.LineCurve3)||segment.getLength()<1.32)continue;
      const at=segment.getPoint(.5),tangent=segment.getTangent(.5);
      const side=Math.abs(at.x)>Math.abs(at.z),sign=Math.sign(side?at.x:at.z);
      const normal=new a.T.Vector3(side?sign:0,0,side?0:sign);
      if(side&&sign>0&&at.y<.75&&at.y> -3.45&&[-1.62,1.38].some(z=>Math.abs(z-at.z)<1.02))continue;
      if([postSender,postReceiver,postDelivery].some(p=>at.distanceToSquared(new a.T.Vector3(...p))<.84))continue;
      if(Math.abs(tangent.dot(normal))>.35)continue;
      const anchor=at.clone();if(side)anchor.x=sign*4.68;else anchor.z=sign*4.68;
      a.box(anchor.x,anchor.y,anchor.z,side?.09:.26,.32,side?.26:.09,'post-painted');
      const near=at.clone().addScaledVector(normal,.208),foot=anchor.clone().addScaledVector(normal,-.052);
      a.rod(foot.toArray(),near.toArray(),.034,'post-worn',undefined,8);
      foot.y-=.12;a.rod(foot.toArray(),near.toArray(),.023,'post-rail',undefined,7);
      a.add(new a.T.TorusGeometry(.200,.018,5,18),'post-worn',new a.T.Matrix4().compose(at,new a.T.Quaternion().setFromUnitVectors(axle,tangent),new a.T.Vector3(1,1,1)));
    }
  }
}
function sortingCabinet(a:Builder){
  const width=2.02;
  a.box(0,.131,0,width+.13,.22,.75,'ebony');a.box(0,.71,0,width,1.00,.68,'woodgrain');
  for(let col=0;col<3;col++)for(let row=0;row<2;row++){
    const x=(col-1)*.645,y=.46+row*.45;
    a.box(x,y,.356,.602,.385,.050,'post-drain');a.box(x,y,.386,.538,.320,.032,'woodgrain');
    a.box(x,y+.053,.411,.144,.053,.019,'post-bright');a.ball(x,y-.050,.42,.036,.025,.021,'brass',8);
  }
  a.box(0,1.26,.039,width+.12,.12,.84,'oak');
  a.box(0,1.89,-.25,width,1.2,.076,'post-iron');
  for(let c=0;c<=5;c++)a.box(-width/2+c*width/5,1.89,-.08,.042,1.23,.39,'woodgrain');
  for(let j=0;j<=3;j++)a.box(0,1.298+j*.395,-.078,width+.046,.045,.39,'woodgrain');
  for(let i=0;i<11;i++){
    const n=(i*7)%15,x=-.82+(n%5)*.406,y=1.336+Math.floor(n/5)*.395,z=-.08;
    a.box(x,y+.026,z,.286,.057,.238,'post-paper',0,.09*Math.sin(i),.02);
    if(i%3!==0)a.box(x+.012,y+.075,z-.012,.244,.038,.216,'post-label',0,-.1);
  }
  a.box(-.51,1.365,.28,.41,.044,.26,'post-paper',0,.14);
}
function utilityManifold(a:Builder){
  const paths:PostPoint[][]=[
    [[-.60,-1.34,-4.14],[-.60,-.94,-4.14],[-.94,-.94,-4.31],[-.94,2.48,-4.31],[-3.90,2.48,-4.31],[-3.90,3.54,-4.31],[4.19,3.54,-4.31],[4.19,3.54,3.95],[4.19,-2.18,3.95],[4.19,-2.18,3.35],[3.535,-2.18,3.35]],
    [[.60,-1.34,-4.14],[.60,-.96,-4.14],[.94,-.96,-4.18],[.94,2.63,-4.18],[-3.67,2.63,-4.18],[-3.67,3.83,-4.18],[4.30,3.83,-4.18],[4.30,3.83,4.14],[4.30,-3.58,4.14],[4.30,-3.58,-3.35],[3.59,-3.58,-3.35]]
  ];
  for(const [i,points] of paths.entries()){
    const path=postConduit(points,.22),r=i?.045:.059,material=i?'post-drain':'post-worn';
    for(const piece of path.curves){
      if(piece instanceof a.T.LineCurve3){
        const p=piece.v1,q=piece.v2;
        a.rod(p.toArray(),q.toArray(),r,material,r,9);
        const n=Math.floor(piece.getLength()/1.68);
        for(let j=1;j<=n;j++){
          const at=piece.getPoint(j/(n+1)),axis=piece.getTangent(.5);
          const along=Math.abs(axis.x)>.9?'x':Math.abs(axis.y)>.9?'y':'z';
          if(a.grid.onCut(at[along],r+.031)){
            const shift=a.grid.onCut(at[along]+axis[along]*.17,r+.031)?-.17:.17;
            at.addScaledVector(axis,shift);
          }
          const half=axis.multiplyScalar(.027);
          a.rod(at.clone().sub(half).toArray(),at.add(half).toArray(),r+.022,'post-bright',r+.022,9);
        }
      }else a.add(new a.T.TubeGeometry(piece,6,r,9,false),material,new a.T.Matrix4(),true);
    }
  }
  a.rod([3.536,-2.18,3.35],[3.62,-2.18,3.35],.086,'post-copper',.068,12);
  a.rod([3.585,-3.58,-3.35],[3.66,-3.58,-3.35],.070,'post-worn',.052,10);
  for(const x of [-2.85,.73,3.72]){
    a.box(x,4.62,-4.25,.15,.07,.30,'post-painted');
    a.rod([x,4.60,-4.25],[x,3.48,-4.25],.028,'post-drain');
    a.box(x,3.48,-4.25,.063,.04,.30,'post-copper');
  }
}
function lamp(a:Builder,p:Point3,from:Point3){
  const [x,y,z]=p;
  ribbon(a,[from,[x,y+.30,z],[x,y+.12,z]],.040,'post-copper');
  a.lathe(x,y+.07,z,[[.178,0],[.170,.027],[.097,.062],[.076,.099],[.054,.124]],'post-painted',14);
  a.ball(x,y-.036,z,.122,.145,.122,'lampglass',12);
  a.torus(x,y-.153,z,.087,.012,'post-bright',Math.PI/2);
}
function counterLamp(a:Builder,p:Point3,wall:number){
  const [x,y,z]=p;
  a.cyl(x,y+.19,wall,.130,.143,.075,'post-painted',16,Math.PI/2);
  a.cyl(x,y+.19,wall+.044,.093,.112,.039,'post-copper',16,Math.PI/2);
  ribbon(a,[[x,y+.19,wall+.048],[x,y+.19,z-.067],[x,y+.125,z],[x,y+.083,z]],.027,'post-bright',10);
  ribbon(a,[[x,y+.046,wall+.045],[x,y+.046,wall+.235],[x,y+.19,wall+.38]],.018,'post-worn',8);
  a.ball(x,y+.19,z-.067,.046,.044,.046,'post-bright',10);
  a.lathe(x,y+.013,z,[[.195,0],[.20,.014],[.19,.025],[.153,.051],[.09,.078],[.063,.091],[.050,.123]],'post-painted',20);
  a.torus(x,y+.019,z,.195,.009,'post-bright',Math.PI/2);
  a.ball(x,y+.004,z,.129,.054,.129,'lampglass',14);
}
export function buildPost(a:Builder){
  station(a,postSender,-Math.PI*.64,'send');station(a,postReceiver,-.62,'hold');station(a,postDelivery,Math.PI*.47,'out');
  supports(a);
  place(a,[0,-4.78,-4.12],0,()=>regulator(a));
  place(a,[-2.13,-4.78,4.34],Math.PI,()=>sortingCabinet(a));
  utilityManifold(a);
  a.lights[0].set(-3.93,-.69,-2.23);place(a,[-4.60,0,-2.23],Math.PI/2,()=>counterLamp(a,[0,-.69,.67],0));
  a.lights[1].set(3.65,.68,2.46);lamp(a,[3.65,.68,2.46],[4.54,1.05,2.46]);
  lamp(a,[.05,2.15,-1.20],[.05,4.65,-1.20]);
}
