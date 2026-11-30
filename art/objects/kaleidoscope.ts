import type {Builder} from '../../src/geometry';
import type {Craft,HouseObject,XYZ} from '../../src/objects/types';
import {random} from '../../src/materials';
import {barrel,panelShape,pin} from './optician';

const cy=.475,front=.375,glass=front+.047,axis:XYZ=[0,0,1],center:XYZ=[0,cy,front];
const full=Math.PI*2,detent=Math.PI/12,answer=3,split=detent*.32;
const rayPoint=(angle:number,r:number):[number,number]=>[Math.cos(angle)*r,cy+Math.sin(angle)*r];
const sector=(i:number)=>Math.PI*.5+i*Math.PI/3;

function dresser(a:Builder) {
  const floor=-1.075;
  for(const phi of [-.45,1.69,3.76]){
    const vx=Math.cos(phi),vz=Math.sin(phi);
    const leg=(r:number,h:number):XYZ=>[vx*r,h,vz*r-.03];
    a.rod(leg(.108,-.79),leg(.34,-.985),.054,'obsWalnut',.046,10);
    a.rod(leg(.34,-.985),leg(.455,-1.016),.047,'obsWalnut',.060,10);
    a.ball(...leg(.462,-1.031),.082,.047,.064,'obsBronze',12);
    a.rod(leg(.125,-.702),leg(.37,-.993),.024,'obsPaleBrass',.021,8);
  }
  a.lathe(0,floor,-.03,[[.105,.05],[.146,.081],[.151,.111],[.108,.145],[.094,.207],[.097,.259],[.115,.279],[.122,.307],[.109,.339],[.081,.361],[.067,.439],[.061,.635],[.072,.739],[.106,.789],[.120,.820],[.108,.849],[.075,.879],[.069,.914],[.143,.945],[.213,1.001]],'obsWalnut',18);
  for(const [at,r,d] of [[-.730,.125,.015],[-.311,.105,.013],[-.264,.123,.014],[-.162,.081,.012]]){
    a.cyl(0,at,-.03,r,r+.002,d,'obsBronze',18);
  }
  a.cyl(0,-.073,-.02,.410,.366,.077,'woodgrain',12);
  a.cyl(0,-.024,-.02,.407,.416,.032,'obsBronze',12);
  a.cyl(0,-.006,-.02,.402,.402,.016,'obsWalnut',12);
}

function trunnions(a:Builder) {
  a.lathe(0,0,-.016,[[.233,0],[.240,.015],[.232,.034],[.203,.047],[.119,.070],[.112,.100],[.135,.114],[.136,.131],[.105,.154],[.096,.190]],'obsBronze',24);
  for(const s of [-1,1]){
    const points:[number,number][]=[[.047,.121],[.090,.097],[.143,.129],[.196,.218],[.228,.294],[.286,.379],[.294,.433],[.275,.482],[.232,.483],[.201,.417],[.177,.344],[.133,.269],[.086,.220],[.045,.216]];
    const origin=new a.T.Matrix4().makeTranslation(0,0,-.098);
    const shape=new a.T.Shape(points.map(([x,y])=>new a.T.Vector2(s*x,y)));
    const body=new a.T.ExtrudeGeometry(shape,{depth:.117,bevelEnabled:true,bevelSize:.007,bevelThickness:.005,bevelSegments:1});
    a.add(body,'obsBronze',origin,true);
    const p:XYZ=[s*.276,cy-.018,-.037],u:XYZ=[s,0,0];
    barrel(a,p,u,[[0,.056],[.014,.067],[.026,.068],[.034,.044],[.042,.041],[.049,.062],[.057,.062],[.064,.049]],'obsPaleBrass',16);
    a.rod([s*.346,cy-.044,-.044],[s*.346,cy-.002,-.034],.005,'obsEbony',.005,6);
  }
}

function bodyFinish(a:Builder) {
  const enamel=a.canvasMat('aster-barrel',384,128,(c,w,h)=>{
    const rng=random(47853),g=c.createLinearGradient(0,0,w*.12,h);
    g.addColorStop(0,'#494668');g.addColorStop(.21,'#333b61');g.addColorStop(.48,'#3b4c70');g.addColorStop(.70,'#25354f');g.addColorStop(1,'#495270');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<3900;i++){c.fillStyle=i%2?'rgba(170,171,187,.1)':'rgba(12,19,38,.12)';c.fillRect(rng()*w,rng()*h,1+rng()*.9,1);}
    for(let col=0;col<12;col++){
      const x=(col+.5)*w/12;
      c.strokeStyle='#bc9b67';c.lineWidth=.9;
      c.beginPath();c.moveTo(x,h*.23);c.bezierCurveTo(x+2,h*.36,x+11,h*.41,x+12,h*.50);c.bezierCurveTo(x+9,h*.59,x+2,h*.65,x,h*.77);c.bezierCurveTo(x-2,h*.64,x-12,h*.55,x-12,h*.5);c.bezierCurveTo(x-9,h*.42,x-2,h*.35,x,h*.23);c.stroke();
      c.fillStyle='#e1bd82';c.beginPath();c.arc(x,h*.5,2.1,0,full);c.fill();
      for(const y of [.1,.87]){c.fillStyle='#ac8e65';c.fillRect(x-1.3,h*y,2.6,2.6);}
    }
  },{roughness:.48});enamel.userData.spec=.50;
  const interior=a.canvasMat('aster-chamber',256,256,(c,w,h)=>{
    const rng=random(69213),r=w/2,g=c.createRadialGradient(w*.47,h*.41,1,r,r,r);
    g.addColorStop(0,'#384865');g.addColorStop(.50,'#2c3756');g.addColorStop(.83,'#252b47');g.addColorStop(1,'#161e35');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<95;i++){const x=rng()*w,y=rng()*h;c.fillStyle=i%7?'#76758b':'#baa68c';c.fillRect(x,y,rng()*.9+.45,rng()*.9+.45);}
    c.strokeStyle='rgba(164,155,165,.30)';c.lineWidth=1.2;c.beginPath();c.arc(r,r,r*.94,0,full);c.stroke();
    const mark=(angle:number,extent:number)=>[r+Math.cos(angle)*extent*r/.287,r-Math.sin(angle)*extent*r/.287];
    c.beginPath();
    for(let i=0;i<6;i++){
      const a=sector(i);
      for(const [j,[angle,extent]] of [[a,.252],[a+.346,.153],[a+Math.PI/6,.091],[a+Math.PI/3-.346,.153]].entries()){
        const [x,y]=mark(angle,extent);if(i===0&&j===0)c.moveTo(x,y);else c.lineTo(x,y);
      }
    }
    c.closePath();c.strokeStyle='rgba(12,17,31,.88)';c.lineWidth=3.8;c.stroke();
    c.strokeStyle='rgba(221,192,147,.59)';c.lineWidth=1.6;c.stroke();
  },{roughness:.31});interior.userData.glow=.45;interior.userData.spec=.27;
  for(const [name,col,glow] of [['aster-honey','#ffd478',.80],['aster-butter','#ffe6b3',.84],['aster-ochre','#cf9756',.62],['aster-ruby','#d66d78',.61],['aster-claret','#984459',.56],['aster-azure','#97bacd',.53],['aster-blue','#6684aa',.51],['aster-silver','#e4dbe4',.68]] as const) {
    const mat=a.material(name,{color:col,roughness:.35,metalness:.09});mat.userData.glow=glow;mat.userData.spec=.16;
  }
}

function tube(a:Builder) {
  const at:XYZ=[0,cy,0];
  barrel(a,at,axis,[[-.625,.005],[-.625,.143],[-.619,.165],[-.606,.179],[-.583,.175],[-.575,.153],[-.532,.153]],'obsBronze',30);
  barrel(a,at,axis,[[-.548,.153],[-.516,.174],[-.458,.174],[-.421,.184],[-.360,.184],[-.332,.195],[-.041,.223],[.072,.239],[.120,.244],[.158,.252]],'aster-barrel',36);
  barrel(a,at,axis,[[-.562,.159],[-.552,.170],[-.520,.175],[-.515,.170],[-.512,.166]],'obsPaleBrass',30);
  barrel(a,at,axis,[[-.362,.183],[-.358,.198],[-.346,.203],[-.333,.200],[-.329,.194]],'obsCopper',32);
  barrel(a,at,axis,[[-.058,.224],[-.050,.238],[-.035,.242],[.006,.244],[.020,.242],[.028,.234]],'obsBronze',32);
  barrel(a,at,axis,[[.119,.244],[.134,.261],[.153,.267],[.165,.267],[.175,.259],[.218,.271],[.254,.296],[.296,.310],[.332,.325],[.347,.327]],'obsEbony',36);
  barrel(a,at,axis,[[.171,.256],[.176,.268],[.187,.271],[.192,.264]],'obsPaleBrass',36);
  barrel(a,at,axis,[[.279,.300],[.285,.313],[.298,.316],[.307,.311]],'obsCopper',36);
  a.cyl(0,cy,front+.025,.303,.302,.025,'obsEbony',48,Math.PI/2);
  a.mesh(new a.T.CircleGeometry(.287,60),'aster-chamber',0,cy,glass);
  for(let i=0;i<6;i++){
    const ang=sector(i),p=(d:number,x:number):[number,number]=>[Math.cos(ang)*d-Math.sin(ang)*x,cy+Math.sin(ang)*d+Math.cos(ang)*x];
    panelShape(a,[p(.257,0),p(.275,.016),p(.280,0),p(.275,-.016)],glass+.002,'obsPaleBrass');
  }
  const hub:XYZ=[0,cy,glass+.007];a.cyl(...hub,.044,.044,.01,'obsCopper',12,Math.PI/2);
  for(let i=0;i<6;i++)panelShape(a,[[0,cy],rayPoint(sector(i),.038),rayPoint(sector(i+1),.038)],glass+.015,i%2?'aster-butter':'aster-ruby');
  for(const s of [-1,1]){
    const a0=.5*Math.PI+.18*s,a1=.5*Math.PI+.27*s;
    a.rod([...rayPoint(a0,.322),.318],[...rayPoint(a1,.339),.343],.009,'obsCopper',.007,8);
  }
  panelShape(a,[[-.021,cy+.362],[.021,cy+.362],[0,cy+.333]],.360,'obsIvory');
  a.rod([0,cy+.302,.308],[0,cy+.347,.327],.016,'obsBronze',.017,9);
  a.box(0,cy+.349,.343,.042,.030,.036,'obsBronze');
}

function collar(a:Builder) {
  const at:XYZ=[0,cy,0];
  barrel(a,at,axis,[[.329,.312],[.334,.335],[.347,.348],[.362,.345],[.370,.330],[.376,.326],[.386,.328],[.399,.341],[.411,.342],[.418,.336],[.424,.302],[.429,.291],[.429,.286]],'obsPaleBrass',48);
  barrel(a,at,axis,[[.370,.330],[.373,.337],[.388,.337],[.390,.332]],'obsBronze',48);
  for(let i=0;i<24;i++){
    const ang=full*i/24;const edge=(r:number,t:number,z:number):XYZ=>[...rayPoint(t,r),z];
    a.rod(edge(.337,ang-.015,.366),edge(.339,ang+.024,.396),.0062,'obsCopper',.007,7);
  }
  const mark=Math.PI*.5-answer*detent;
  const [px,py]=rayPoint(mark,.310);
  a.cyl(px,py,.427,.022,.024,.014,'obsCopperDark',14,Math.PI/2);
  a.ball(px,py,.438,.017,.017,.007,'obsIvory',10);
  for(const delta of [Math.PI*.5,Math.PI,Math.PI*1.5]){
    const [x,y]=rayPoint(mark+delta,.310);pin(a,x,y,.425,.009,'obsCopperDark','obsEbony',delta);
  }
}

function wing(a:Builder,index:number,sign:number) {
  const theta=sector(index);
  const pos=(r:number,lateral:number):[number,number]=>[r*Math.cos(theta)-sign*lateral*Math.sin(theta),cy+r*Math.sin(theta)+sign*lateral*Math.cos(theta)];
  const z=glass+.007;
  const draw=(coords:[number,number][],mat:string,d=0)=>panelShape(a,coords.map(([r,t])=>pos(r,t)),z+d,mat);
  draw([[.041,.001],[.091,.002],[.178,.001],[.251,.002],[.143,.057],[.089,.037]],'aster-ochre');
  draw([[.071,.002],[.239,.002],[.143,.047],[.089,.031]],sign>0?'aster-honey':'aster-butter',.0007);
  draw([[.100,.007],[.216,.004],[.142,.034]],sign>0?'aster-butter':'aster-honey',.0014);
  draw([[.043,.002],[.100,.003],[.087,.018],[.067,.014]],'aster-ruby',.0015);
  draw([[.052,.033],[.076,.033],[.105,.046],[.092,.072],[.067,.070]],sign>0?'aster-azure':'aster-blue',.0011);
  draw([[.061,.041],[.075,.038],[.088,.048],[.079,.059]],'aster-azure',.0020);
  draw([[.164,.066],[.192,.071],[.207,.090],[.176,.095]],sign>0?'aster-ruby':'aster-claret',.0013);
  draw([[.173,.074],[.193,.077],[.198,.083],[.182,.083]],'aster-ruby',.0021);
}

export const kaleidoscope:HouseObject={
  id:'kaleidoscope',room:'observatory',name:['Калейдоскоп','Kaleidoscope'],
  goal:['Поверните оправу и соберите звезду из шести лучей.','Turn the brass rim to form a six-pointed star.'],
  success:['Шесть лучей сложились в звезду.','The six rays form a star.'],
  origin:[2.68,-2.52,.10],yaw:-1.38,look:[0,.44,.055],eye:[.81,.82,1.49],width:1.23,height:1.15,voice:'glass',
  controls:[{id:'collar',label:['Латунная оправа','Brass rim'],min:0,max:5,start:0,goal:answer,point:[.236,cy+.236,.433],axis,step:detent,pivot:center,radius:.327,voice:'wheel'}],
  build(k:Craft) {
    const a=k.a;bodyFinish(a);
    k.part('support',()=>dresser(a));
    k.part('base',()=>{trunnions(a);tube(a);});
    k.part('collar',()=>collar(a));
    k.part('counterclockwise',()=>{for(let i=0;i<6;i++)wing(a,i,1);});
    k.part('clockwise',()=>{for(let i=0;i<6;i++)wing(a,i,-1);});
  },
  pose(p) {
    const deviation=(answer-p.shown('collar'))*split;
    p.turn('counterclockwise',center,axis,deviation);
    p.turn('clockwise',center,axis,-deviation);
  }
};
