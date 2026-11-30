import type { Builder } from '../src/geometry';
import { glazing } from '../src/window-design';
import { finish, panel, place, ribbon, roomPaint, solid, tau, type Point2, type Point3 } from './era-craft';
import { studioPrints } from './photographic-prints';

export function studioSurfaces(a:Builder){
  studioPrints(a);
  for(const [name,col,spec] of [
    ['atelier-bellow','#5d3139',.26],['atelier-pleat','#35283a',.21],['atelier-curtain','#452c49',.19],
    ['atelier-velvet','#884253',.25],['atelier-wine','#552e43',.19],['atelier-trim','#bd8556',.55],
    ['atelier-camera','#693c2e',.29],['atelier-copper','#ac744d',.61],['atelier-nickel','#b7a994',.65],
    ['atelier-lens','#2c3345',.74],['atelier-halo','#6f7994',.72],['atelier-paper','#d5bda2',.16],
    ['atelier-plaster','#937f7c',.14],['atelier-hem','#a7856e',.32],
    ['atelier-cliff','#555466',.15],['atelier-shale','#78717b',.15],['atelier-foam','#aa9e99',.14],
    ['atelier-ochre','#c4ab94',.13],['atelier-sail','#c49b94',.12]
  ] as const)finish(a,name,col,spec,.52).userData.spec=spec;
  a.canvasMat('atelier-blind-linen',96,96,(c,w,h)=>{
    c.fillStyle='#b5a38c';c.fillRect(0,0,w,h);
    c.fillStyle='rgba(248,230,198,.24)';for(let y=1;y<h;y+=3)c.fillRect(0,y,w,1);
    c.fillStyle='rgba(91,72,61,.19)';for(let x=2;x<w;x+=4)c.fillRect(x,0,1,h);
    c.fillStyle='rgba(119,89,73,.24)';for(const x of [3,w-5])c.fillRect(x,0,2,h);
  },{roughness:.94});
  roomPaint(a,'silk','atelier-blue-paper');roomPaint(a,'plaster','atelier-plaster');
}
function bellows(a:Builder){
  const stations=17,outline=(w:number,h:number):Point2[]=>[
    [-w+.055,-h],[w-.055,-h],[w,-h+.055],[w,h-.055],[w-.055,h],[-w+.055,h],[-w,h-.055],[-w,-h+.055]
  ];
  for(let row=0;row<stations-1;row++){
    const a0=row/(stations-1),a1=(row+1)/(stations-1);
    const frame=(u:number,i:number)=>{
      const crease=i%2===0?.042:-.015;
      return outline(.267+.154*u+crease,.259+.133*u+crease);
    };
    const front=frame(a0,row),rear=frame(a1,row+1),g=new a.T.BufferGeometry(),points:number[]=[];
    for(let i=0;i<front.length;i++){
      const j=(i+1)%front.length;
      const p=[...front[i],-.445+a0*.80],q=[...front[j],-.445+a0*.80],s=[...rear[j],-.445+a1*.80],t=[...rear[i],-.445+a1*.80];
      points.push(...p,...q,...s,...p,...s,...t);
    }
    g.setAttribute('position',new a.T.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new a.T.Float32BufferAttribute(new Float32Array(points.length/3*2),2));
    g.computeVertexNormals();a.add(g,row%2?'atelier-bellow':'atelier-pleat',new a.T.Matrix4());
  }
}
function plateCamera(a:Builder){
  const floor=-1.83;
  const legs:Point3[]=[[-.83,floor,.63],[.81,floor,.57],[.08,floor,-.83]];
  for(const [x,y,z] of legs){
    const sx=x*.15,sz=z*.17,split=.56,mx=x*split,mz=z*split;
    a.rod([mx,-1.20,mz],[x,y+.055,z],.065,'oak',.041);
    for(const s of [-1,1])a.rod([sx+s*.055,-.56,sz],[mx+s*.045,-1.27,mz],.039,'woodgrain',.043);
    a.rod([x*.52,-1.21,z*.52],[x*.59,-1.30,z*.59],.088,'atelier-copper',.079,10);
    a.rod([x*.97,y+.11,z*.97],[x,y+.018,z],.06,'brass',.042,9);
    a.rod([x*.5,-1.23,z*.5],[0,-1.12,.02],.023,'atelier-copper');
  }
  a.lathe(0,-.65,.015,[[.09,0],[.147,.035],[.113,.08],[.15,.118],[.19,.15],[.15,.202]],'brass',14);
  a.box(0,-.455,-.005,.87,.095,1.43,'atelier-camera');a.box(0,-.403,-.005,.83,.038,1.41,'atelier-trim');
  for(const x of [-.31,.31])a.box(x,-.36,-.075,.064,.074,1.27,'ebony');
  for(const z of [-.457,.41]){
    for(const x of [-.40,.40]){
      a.box(x,-.184,z,.055,.337,.072,'atelier-copper');
      a.cyl(x*.99,-.19,z+.057,.058,.058,.033,'brass',12,Math.PI/2);
    }
  }
  bellows(a);
  for(const [z,w,h] of [[-.50,.72,.70],[.407,1.01,.90]]){
    a.box(0,0,z,w,h,.091,'woodgrain');
    a.box(0,0,z-.056,w-.047,h-.045,.036,'atelier-trim');
    for(const sx of [-1,1])for(const sy of [-1,1]){
      a.box(sx*(w*.5-.076),sy*(h*.5-.049),z+.052,.131,.077,.016,'brass');
      a.cyl(sx*(w*.5-.078),sy*(h*.5-.046),z+.066,.014,.014,.012,'ebony',8,Math.PI/2);
    }
  }
  for(const [z,r,d,m] of [[-.585,.255,.096,'ebony'],[-.656,.20,.12,'atelier-copper'],[-.737,.18,.07,'brass'],[-.794,.164,.08,'ebony'],[-.852,.192,.055,'atelier-copper'],[-.885,.167,.020,'atelier-lens']] as const)
    a.cyl(0,0,z,r,r,d,m,20,Math.PI/2);
  for(const [rad,front,mat] of [[.137,-.898,'atelier-halo'],[.125,-.904,'atelier-lens']] as const)a.cyl(0,0,front,rad,rad,.008,mat,16,Math.PI/2);
  a.box(0,0,.469,.882,.801,.060,'ebony');
  a.box(0,0,.511,.824,.743,.042,'atelier-copper');
  a.box(0,0,.539,.761,.682,.030,'atelier-pleat');
  panel(a,0,.003,.556,.705,.626,'atelier-screen');
  for(const s of [-1,1]){
    a.box(s*.425,0,.528,.060,.812,.053,'woodgrain');
    a.cyl(s*.534,-.185,.40,.072,.072,.085,'brass',15,0,0,Math.PI/2);
    a.box(s*.485,.228,.455,.026,.153,.20,'atelier-nickel');
  }
  a.box(.255,.46,.407,.19,.031,.066,'atelier-copper');
  ribbon(a,[[.35,.28,-.51],[.49,.19,-.49],[.56,-.10,-.34],[.58,-.39,-.07],[.55,-.55,.11],[.46,-.64,.17]],.017,'atelier-pleat',7);
  a.ball(.46,-.649,.17,.061,.081,.058,'atelier-bellow',10);
}
function curtain(a:Builder,x:number,width:number,height:number,z:number,side:number){
  const columns=22,rows=9,points:number[]=[],uv:number[]=[],idx:number[]=[];
  for(let j=0;j<=rows;j++){
    const t=j/rows,gather=Math.pow(Math.sin(t*Math.PI),2)*.72;
    for(let i=0;i<=columns;i++){
      const u=i/columns,wave=Math.sin(u*7*Math.PI+.5*t);
      const edge=(u-.5)*width*(1-gather*.55);
      const px=x+edge+side*gather*width*.34;
      const y=.97-height*t-.052*Math.sin(u*6*Math.PI)*Math.pow(t,6);
      const pz=z+.096*wave*(1-gather*.30)+.13*Math.sin(Math.PI*t)+.12*Math.sin(t*Math.PI*1.7)*u;
      points.push(px,y,pz);uv.push(u,1-t);
      if(i<columns&&j<rows){
        const a0=j*(columns+1)+i,b=a0+1,c=b+columns+1,d=c-1;idx.push(a0,d,b,b,d,c);
      }
    }
  }
  const g=new a.T.BufferGeometry();g.setAttribute('position',new a.T.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new a.T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  a.mesh(g,'atelier-curtain',0,0,0);
  const tx=x+side*.22*width,ty=.97-height*.54;
  ribbon(a,[[tx-width*.23,ty+.03,z+.12],[tx,ty-.077,z+.32],[tx+width*.22,ty+.02,z+.12]],.027,'atelier-hem');
  ribbon(a,[[tx+side*width*.22,ty,z+.12],[tx+side*width*.15,ty-.27,z+.30],[tx+side*.18,ty-.59,z+.26]],.022,'brass');
  a.lathe(tx+side*.18,ty-.73,z+.26,[[.047,0],[.038,.068],[.020,.105],[.031,.125],[.01,.145]],'atelier-hem',8);
}
function scenicStage(a:Builder){
  a.box(.07,-1.02,-3.407,5.62,3.72,.065,'walnut');
  panel(a,.07,-1.01,-3.363,5.52,3.58,'atelier-coast');
  for(const side of [-1,1]){
    const x=.07+side*2.86;
    a.box(x,-1.72,-3.37,.11,3.67,.15,'woodgrain');
    a.box(x,-3.50,-3.27,.46,.15,.37,'ebony');
    a.ball(x,.99,-3.19,.097,.102,.10,'atelier-trim',12);
  }
  a.rod([-2.95,.97,-3.16],[3.10,.97,-3.16],.055,'atelier-copper',.055,12);
  a.rod([-2.72,.823,-3.30],[2.88,.823,-3.30],.096,'atelier-paper',.096,12);
  for(let i=0;i<11;i++){
    const x=-2.78+i*.575;
    a.torus(x,.941,-3.16,.079,.013,'brass',0,Math.PI/2);
  }
  curtain(a,-2.64,.91,4.26,-3.04,-1);
  curtain(a,2.75,.82,4.26,-3.04,1);
  a.rod([-2.72,-2.84,-3.33],[2.89,-2.84,-3.33],.054,'woodgrain',.054,12);
  solid(a,[[.46,-2.83],[.57,-2.76],[.80,-2.76],[1.06,-2.63],[1.22,-2.65],[1.44,-2.52],[1.64,-2.50],[1.79,-2.42],[1.94,-2.43],[2.03,-2.32],[2.18,-2.31],[2.31,-2.22],[2.56,-2.18],[2.77,-2.12],[2.77,-2.84]],-3.185,.039,'atelier-cliff');
  solid(a,[[1.37,-2.66],[1.62,-2.61],[1.78,-2.51],[1.95,-2.51],[2.03,-2.40],[2.17,-2.40],[2.32,-2.29],[2.62,-2.24],[2.33,-2.33],[2.20,-2.44],[2.08,-2.44],[1.99,-2.54],[1.82,-2.56],[1.66,-2.65]],-3.145,.010,'atelier-shale');
  solid(a,[[-2.66,-2.58],[-2.54,-2.48],[-2.49,-2.36],[-2.35,-2.34],[-2.28,-2.20],[-2.09,-2.13],[-2.00,-2.20],[-1.87,-2.18],[-1.70,-2.30],[-1.60,-2.34],[-1.53,-2.52],[-1.26,-2.62],[-1.06,-2.69],[-.96,-2.75],[-2.66,-2.78]],-3.04,.045,'atelier-cliff');
  solid(a,[[-2.38,-2.36],[-2.24,-2.21],[-2.09,-2.14],[-2.20,-2.24],[-2.26,-2.35]],-2.991,.009,'atelier-shale');
  solid(a,[[-2.09,-2.14],[-2,-2.21],[-1.87,-2.19],[-1.78,-2.27],[-1.92,-2.24],[-2.02,-2.26]],-2.991,.009,'atelier-foam');
  place(a,[.90,-1.66,-3.12],0,()=>{
    solid(a,[[-.19,0],[.20,.012],[.13,-.042],[-.13,-.048]],-.012,.026,'atelier-cliff');
    a.box(-.022,.148,0,.014,.34,.019,'atelier-trim');
    solid(a,[[-.034,.304],[-.14,.029],[-.034,.035]],-.005,.010,'atelier-ochre');
    solid(a,[[-.010,.27],[.13,.036],[-.007,.033]],.001,.011,'atelier-sail');
    a.rod([-.018,.30,.024],[.17,.006,.024],.004,'atelier-cliff',.004,5);
    a.rod([-.18,.005,.016],[-.018,.31,.016],.004,'atelier-cliff',.004,5);
  });
}
function posingChair(a:Builder){
  const profile=[[.035,0],[.050,.025],[.045,.065],[.042,.09],[.053,.15],[.043,.20],[.054,.23],[.092,.32],[.071,.39],[.061,.47],[.09,.50],[.084,.56],[.067,.59],[.087,.63]];
  for(const x of [-.40,.40])for(const z of [-.31,.33]){
    a.lathe(x,0,z,profile,'woodgrain',10);
    a.box(x,.690,z,.15,.16,.14,'atelier-camera');
    a.rod([x,.24,z],[x,.29,-z+.02],.027,'atelier-camera');
  }
  a.box(0,.687,.011,.98,.16,.825,'woodgrain');
  a.ball(0,.804,.012,.515,.146,.438,'atelier-velvet',18);
  for(const side of [-1,1]){
    const x=side*.412;
    ribbon(a,[[x,.71,-.27],[x*1.06,1.17,-.35],[x*1.10,1.52,-.40],[x*.98,1.88,-.39],[x*.70,2.024,-.415],[0,2.079,-.414]],.051,'woodgrain',9);
    a.lathe(x,.815,.23,[[.043,0],[.056,.051],[.033,.086],[.032,.21],[.058,.25],[.045,.31],[.06,.35]],'atelier-trim',9);
    ribbon(a,[[x,1.15,.314],[x,1.205,.245],[x*1.07,1.24,-.16],[x*1.04,1.21,-.31]],.076,'woodgrain',10);
    a.ball(x,1.19,.28,.082,.072,.115,'atelier-velvet',12);
    for(let j=0;j<8;j++){
      const angle=j*tau/8;a.ball(Math.cos(angle)*.46,.759,Math.sin(angle)*.39,.016,.019,.016,'brass',6);
    }
  }
  a.ball(0,1.542,-.416,.445,.51,.075,'atelier-camera',20);
  a.ball(0,1.551,-.355,.400,.449,.073,'atelier-velvet',18);
  for(const [x,y] of [[-.16,1.62],[.16,1.62],[0,1.44],[0,1.77]])a.ball(x,y,-.285,.015,.017,.01,'atelier-hem',8);
  a.ball(0,2.048,-.405,.085,.066,.065,'atelier-trim',9);
}
function coatRail(a:Builder){
  place(a,[-3.03,-3.58,-1.82],.22,()=>{
    a.lathe(0,0,0,[[.26,0],[.27,.04],[.19,.08],[.12,.12],[.13,.17],[.07,.21],[.045,.38],[.046,2.16],[.09,2.21],[.055,2.31],[.018,2.36]],'atelier-camera',12);
    for(const s of [-1,1])ribbon(a,[[0,1.62,0],[s*.17,1.81,0],[s*.32,1.88,0],[s*.34,2.04,0]],.031,'atelier-copper');
    a.ball(.34,2.04,0,.055,.05,.053,'woodgrain',10);
    a.ball(-.34,2.04,0,.055,.05,.053,'woodgrain',10);
    a.ball(-.32,1.99,.01,.267,.050,.21,'ebony',14);a.ball(-.33,2.08,0,.171,.14,.159,'atelier-pleat',12);
  });
}
function proofCabinet(a:Builder){
  a.box(0,.61,0,1.48,1.08,.76,'woodgrain');
  a.box(0,.10,.004,1.59,.15,.83,'ebony');
  a.box(0,1.19,-.008,1.62,.12,.84,'oak');
  for(const x of [-.35,.35])for(let i=0;i<3;i++){
    const y=.34+.272*i;a.box(x,y,.393,.616,.229,.048,'atelier-camera');
    a.box(x,y+.005,.421,.54,.174,.027,'woodgrain');
    a.box(x,y+.052,.445,.145,.049,.018,'atelier-trim');a.ball(x,y-.025,.454,.036,.03,.026,'brass',8);
  }
  const print=(x:number,y:number,z:number,rx:number)=>{
    const start=a.parts.length;
    a.box(0,0,0,.44,.51,.028,'woodgrain');a.box(0,0,.017,.388,.456,.013,'atelier-paper');
    panel(a,0,.013,.026,.296,.353,'atelier-print');
    const m=new a.T.Matrix4().makeRotationX(rx);m.setPosition(x,y,z);for(let i=start;i<a.parts.length;i++)a.parts[i].m.premultiply(m);
  };
  print(-.42,1.508,-.124,-.13);print(.37,1.486,-.218,-.24);
  a.box(-.06,1.280,.20,.29,.042,.30,'atelier-pleat',0,.17);
  for(const x of [-.21,-.09,.04])a.box(x,1.31,.19,.118,.014,.17,'atelier-paper',0,x*.5);
}
function studioSconce(a:Builder,x:number,y:number,z:number){
  a.lathe(x,y-.17,z,[[.145,0],[.112,.03],[.071,.1],[.083,.16],[.124,.185],[.11,.211]],'atelier-copper',12);
  a.ball(x,y+.108,z,.126,.16,.126,'lampglass',12);
  a.lathe(x,y+.235,z,[[.124,0],[.106,.024],[.043,.055],[.035,.08]],'brass',12);
}
function daylightBlinds(a:Builder){
  const {center,halfW,halfH,columns}=glazing('studio')[0].opening;
  const bay=2*halfW/columns,first=center.z-halfW,x=center.x-.183,y=center.y+halfH+.055;
  const linen='atelier-blind-linen',drops=[.46,.205,.15,.26,.64];
  for(let i=0;i<columns;i++){
    const z=first+bay*(i+.5),width=bay-.12,drop=drops[i];
    a.cyl(x,y,z,.084,.084,width,linen,16,Math.PI/2);
    a.box(x-.076,y-drop*.5,z,.018,drop,width-.012,linen);
    a.cyl(x-.076,y-drop,z,.025,.025,width+.008,'oak',9,Math.PI/2);
    for(const side of [-1,1]){
      const end=z+side*(width*.5+.014);
      a.cyl(x,y,end,.062,.062,.04,'atelier-copper',12,Math.PI/2);
      a.box(x+.061,y+.008,end+side*.014,.178,.080,.036,'iron');
    }
  }
  const pulley=first+.052,returnY=y-1.09;
  a.cyl(x,y,pulley,.1,.1,.037,'brass',12,Math.PI/2);
  const cord:Point3[]=[[x-.087,y,pulley],[x-.086,y-.55,pulley],[x-.075,returnY+.025,pulley],
    [x-.043,returnY,pulley],[x-.014,returnY+.034,pulley],[x+.087,y,pulley]];
  ribbon(a,cord,.011,'atelier-hem',5);
  const lampStile=first+bay;
  a.box(center.x-.080,-.515,lampStile,.090,.326,.245,'iron');
  for(const edge of [-.148,.148])a.box(center.x-.106,-.515+edge,lampStile,.077,.026,.244,'atelier-copper');
}
export function buildStudio(a:Builder){
  scenicStage(a);
  daylightBlinds(a);
  place(a,[-1.04,-1.745,-.45],-.73,()=>plateCamera(a));
  place(a,[.657,-3.59,-2.19],-.18,()=>posingChair(a));
  coatRail(a);
  place(a,[2.35,-3.59,-2.43],-.58,()=>proofCabinet(a));
  studioSconce(a,-2.55,-1.04,-2.70);studioSconce(a,2.59,-.53,-1.84);
  for(const [x,y,z] of [[-2.55,-1.04,-2.70],[2.59,-.53,-1.84]]){
    const side=x<0?-1:1;
    a.rod([x,y-.14,z],[side*3.37,y+.015,z],.039,'atelier-copper');
    a.cyl(side*3.42,y+.015,z,.128,.128,.065,'brass',12,0,0,Math.PI/2);
  }
  for(const s of [-1,1]){
    a.box(s*1.25,3.44,0,.105,.09,4.36,'woodgrain');
    a.box(0,3.44,s*2.14,2.59,.09,.085,'woodgrain');
  }
  for(const x of [-1.23,1.23])a.rod([x,3.44,.28],[0,3.25,.28],.016,'atelier-copper');
  a.rod([0,3.25,.28],[0,2.96,.28],.016,'atelier-copper');
  a.lathe(0,2.83,.28,[[.178,0],[.161,.026],[.093,.059],[.065,.10],[.033,.14]],'brass',14);
  a.ball(0,2.775,.28,.112,.122,.112,'lampglass',12);
  a.rod([1.34,3.41,.16],[1.34,2.64,.16],.013,'atelier-copper');
  a.torus(1.34,2.60,.16,.062,.016,'brass');
}
