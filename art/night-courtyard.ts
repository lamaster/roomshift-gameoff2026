import type {Builder} from '../src/geometry';
import {random} from '../src/materials';
import {midnightStreet,streetLighting} from './midnight-street';

const near=-3.73,width=6.68,level=-3.605,gateX=-7.96;
const stone='court-portland',ledge='court-coping',iron='court-iron',bronze='court-bronze',leaves='court-yew';

function pavements(a:Builder,axis:number){
  const pavement=a.canvasMat('court-flagstones',510,366,(c,w,h)=>{
    const next=random(697);
    c.fillStyle='#272a36';c.fillRect(0,0,w,h);
    const stoneTones=['#686b78','#71717d','#7b777e','#616674','#646675','#74707a'];
    const rows=12,unit=h/rows;
    for(let j=0;j<rows;j++){
      let x=j%2?-24-next()*13:-5;
      while(x<w){
        const sw=74+next()*42,y=unit*j,sh=unit-1.65;
        c.fillStyle=stoneTones[Math.floor(next()*stoneTones.length)];
        c.fillRect(x+.9,y+.9,sw-1.6,sh);
        c.strokeStyle='rgba(195,189,183,.28)';c.lineWidth=.8;c.beginPath();c.moveTo(x+1.5,y+sh);c.lineTo(x+1.5,y+1.5);c.lineTo(x+sw-1.5,y+1.5);c.stroke();
        for(let k=0;k<47;k++){
          c.fillStyle=k%3?'rgba(34,34,47,.18)':'rgba(189,186,181,.23)';c.fillRect(x+2+next()*(sw-5),y+2+next()*(sh-3),next()*2.3+.4,.7);
        }
        x+=sw;
      }
    }
    for(const sign of [-1,1]){
      const x=0,y=(.5+sign*1.61/width)*h;
      const pool=c.createRadialGradient(x,y,2,x,y,w*.29);pool.addColorStop(0,'rgba(246,170,94,.53)');pool.addColorStop(.46,'rgba(232,154,84,.24)');pool.addColorStop(1,'rgba(219,150,86,0)');
      c.fillStyle=pool;c.fillRect(0,0,w,h);
    }
  },{roughness:.70});
  pavement.userData.glow=.37;
  a.box((near+gateX)/2,level-.083,axis,near-gateX,.14,width,stone);
  a.mesh(new a.T.PlaneGeometry(near-gateX,width),pavement,(near+gateX)/2,level,axis,-Math.PI/2);
  for(const side of [-1,1]){
    const edge=axis+side*2.13;
    for(let p=0;p<10;p++){
      const run=(near-gateX)/10;
      a.box(near-(p+.5)*run,level+.052,edge,run-.011,.109,.21,p%3?stone:ledge);
    }
    a.box((near+gateX)*.5,level+.019,axis+side*2.79,near-gateX,.048,1.11,'court-earth');
  }
}

function lantern(a:Builder,x:number,z:number){
  a.box(x,level+.11,z,.58,.22,.58,stone);
  a.box(x,level+.27,z,.515,.13,.515,ledge);
  for(let j=0;j<5;j++){
    const y=level+.507+j*.33;
    a.box(x,y,z,.441,.325,.441,j===4?'court-lampstone':'court-ashlar');
    if(j===0||j===4)a.box(x,y-.139,z,.462,.034,.462,ledge);
  }
  a.box(x,level+2.036,z,.49,.100,.49,ledge);
  a.box(x,level+2.136,z,.585,.125,.585,'court-lampstone');
  a.lathe(x,level+2.185,z,[[.223,0],[.227,.045],[.156,.104],[.112,.119],[.072,.177]],bronze,8);
  const bottom=level+2.362,top=level+2.727;
  a.cyl(x,bottom-.005,z,.145,.115,.057,iron,4,0,Math.PI/4);
  a.cyl(x,(top+bottom)/2,z,.196,.119,top-bottom,'court-gaslight',4,0,Math.PI/4);
  for(const sx of [-1,1])for(const sz of [-1,1])
    a.rod([x+sx*.091,bottom,z+sz*.091],[x+sx*.148,top,z+sz*.148],.015,iron,.016,6);
  a.lathe(x,top-.01,z,[[.219,0],[.220,.033],[.169,.058],[.123,.093],[.060,.158],[.037,.164]],iron,4);
  a.ball(x,top+.20,z,.036,.065,.036,bronze,8);
}

function gate(a:Builder,axis:number,side:number){
  const z=axis+side*1.56;
  const point=(t:number,y:number):[number,number,number]=>[gateX-.25-t*.951,y,z-side*t*.309];
  for(const y of [level+.29,level+1.02,level+1.54])a.rod(point(0,y),point(1.38,y),.035,iron,.035,6);
  for(let j=0;j<8;j++){
    const t=.035+j*.188,top=level+1.69+.30*Math.cos(t/1.39*Math.PI*.5);
    a.rod(point(t,level+.12),point(t,top),j%7?.018:.029,iron,undefined,6);
    const [x,y,z]=point(t,top);
    a.mesh(new a.T.OctahedronGeometry(1),bronze,x,y+.055,z,0,0,0,.040,.100,.040);
  }
  for(const y of [level+.41,level+1.44])a.rod([gateX,y,z],point(0,y),.050,bronze,.045,8);
  for(const y of [level+.42,level+1.12])
    a.rod([gateX,y,axis+side*1.84],[gateX,y,axis+side*3.23],.035,iron,undefined,7);
  for(let j=0;j<7;j++){
    const zz=axis+side*(1.86+j*.219);
    a.rod([gateX,level+.04,zz],[gateX,level+1.36,zz],.022,iron,undefined,6);
    a.cyl(gateX,level+1.408,zz,0,.049,.108,bronze,4);
  }
}

function topiary(a:Builder,x:number,z:number,s:number){
  a.box(x,level+.075,z,.62*s,.14,.62*s,stone);
  a.lathe(x,level+.12,z,[[.26,0],[.32,.08],[.22,.15],[.15,.28],[.20,.34],[.34,.47],[.38,.62],[.40,.66],[.40,.71],[.335,.73]].map(([r,y])=>[r*s,y*s]),ledge,10);
  a.rod([x,level+.76*s,z],[x,level+1.28*s,z],.051*s,iron,.035*s,7);
  const foliage=a.lathe(x,level+1.06*s,z,[[.10,0],[.31,.08],[.41,.28],[.38,.46],[.30,.67],[.23,.96],[.13,1.28],[.045,1.48],[.012,1.575]].map(([r,y])=>[r*s,y*s]),leaves,11);
  const pos=foliage.getAttribute('position'),tints:number[]=[];
  for(let i=0;i<pos.count;i++){
    const px=pos.getX(i),py=pos.getY(i),pz=pos.getZ(i);
    const n=Math.sin(px*19+py*9.2+pz*8)*.5+.5;
    const offset=.045*s*n;pos.setXYZ(i,px*(1+offset),py+offset*.65,pz*(1+offset));
    tints.push(.65+.32*n,.66+.29*n,.74+.25*n);
  }
  foliage.setAttribute('color',new a.T.Float32BufferAttribute(tints,3));foliage.computeVertexNormals();
}

const back=-27.83,nearCurb=-13.64,farCurb=-19.27;
const streetSpan=(x:number)=>x>=-8.85?3.34:3.34+(-8.85-x)*.364;

function streetSurface(a:Builder,axis:number,x0:number,x1:number,y:number,material:string,textureNear:number,textureFar:number){
  const g=new a.T.BufferGeometry(),w0=streetSpan(x0),w1=streetSpan(x1);
  const points=[[x0,-w0],[x0,w0],[x1,w1],[x1,-w1]];
  g.setAttribute('position',new a.T.Float32BufferAttribute(points.flatMap(([x,z])=>[x,y,axis+z]),3));
  g.setAttribute('uv',new a.T.Float32BufferAttribute(points.flatMap(([x,z])=>[.5+z/20.52,(textureNear-x)/(textureNear-textureFar)]),2));
  g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();a.mesh(g,material);
}

function wetSetts(a:Builder){
  const textureNear=nearCurb,textureFar=farCurb;
  const lamps=[[-19.67,3.42,1],[-20.06,-4.42,.85],[-22.16,-.55,.34]];
  const reflected=(x:number,z:number)=>{
    let light=0;
    for(const [lx,lz,strength] of lamps){
      const lead=x-lx,spread=.31+Math.max(0,lead)*.105;
      const reflectedZ=lz+(.24-lz)*lead/(-9.36-lx),lateral=(z-reflectedZ)/spread;
      light+=Math.exp(-lateral*lateral*.77-Math.abs(lead)*.08)*strength;
    }
    return light;
  };
  const mat=a.canvasMat('street-wet-setts',624,224,(c,w,h)=>{
    const next=random(23071);
    c.fillStyle='#2e303e';c.fillRect(0,0,w,h);
    const px=(z:number)=>(z/20.52+.5)*w,py=(x:number)=>(x-textureFar)/(textureNear-textureFar)*h;
    const rows=21;
    for(let j=0;j<rows;j++){
      const ch=h/rows,xx=textureFar+(j+.5)*(textureNear-textureFar)/rows;
      let u=-(j%2)*6.1-next()*2.1;
      while(u<w){
        const sw=8+next()*8,v=j*ch+next()*1.1,sh=ch-1.0-next(),z=((u+sw/2)/w-.5)*20.52;
        const base=49+next()*27,gleam=reflected(xx,z)*(.3+next()*.66);
        c.fillStyle='rgb('+[base*.85+108*gleam,base*.92+61*gleam,base*1.13+27*gleam].map(Math.round).join(',')+')';
        c.beginPath();c.roundRect(u+1,v+1,sw-1.5,sh,1.5);c.fill();
        c.strokeStyle='rgba(151,159,178,'+(.13+next()*.27)+')';c.lineWidth=.63;
        c.beginPath();c.moveTo(u+1.7,v+2.9);c.lineTo(u+3,v+1.5);c.lineTo(u+sw-2,v+1.5);c.stroke();
        if(next()<.62){
          c.fillStyle='rgba(224,185,140,'+Math.min(.93,gleam*.94+next()*.11)+')';
          c.fillRect(u+1.6+next()*sw*.28,v+1.15,sw*(.31+next()*.47),.7+next());
        }
        u+=sw;
      }
    }
    for(const x of [-17.12,-15.74]){
      const y=py(x);c.strokeStyle='rgba(37,39,52,.23)';c.lineWidth=2.2;c.beginPath();
      c.moveTo(0,y-3);c.bezierCurveTo(w*.38,y+3,w*.68,y+4,w,y-1);c.stroke();
    }
    for(const [lx,lz,strength] of lamps){
      for(let i=0;i<360;i++){
        const x=textureNear-next()*(textureNear-textureFar),lead=x-lx;
        const offset=(next()+next()+next()-1.5)*(.40+.093*lead);
        const z=lz+(.24-lz)*lead/(-9.36-lx)+offset,alpha=reflected(x,z)*strength*(.32+next()*.82);
        c.fillStyle='rgba(255,211,147,'+alpha+')';c.fillRect(px(z),py(x),.6+next()*5.4,.65+next()*1.04);
      }
    }
  },{roughness:.34,metalness:.18});
  mat.userData.glow=.55;
}

function flagstoneApron(a:Builder,axis:number,near:number,far:number,y:number){
  type Point=[number,number];
  const tileX=2.30,tileZ=3.36,positions:number[]=[],uv:number[]=[],colors:number[]=[],indices:number[]=[];
  const lamps=[[-7.96,-1.61],[-7.96,1.61],[-19.67,3.42],[-20.06,-4.42]];
  const clip=(input:Point[],side:number)=>{
    const out:Point[]=[];
    let p=input.at(-1)!,d=streetSpan(p[0])-side*p[1];
    for(const q of input){
      const next=streetSpan(q[0])-side*q[1];
      if((d<0)!==(next<0)){
        const t=d/(d-next);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);
      }
      if(next>=0)out.push(q);
      p=q;d=next;
    }
    return out;
  };
  for(let row=Math.floor(far/tileX);row<=Math.floor(near/tileX);row++)
    for(let col=Math.floor(-streetSpan(far)/tileZ);col<=Math.floor(streetSpan(far)/tileZ);col++)
      for(let ix=0;ix<3;ix++)for(let iz=0;iz<3;iz++){
        const bx=row*tileX,bz=col*tileZ,xn=Math.min(near,bx+(ix+1)*tileX/3),xf=Math.max(far,bx+ix*tileX/3),zl=bz+iz*tileZ/3,zh=bz+(iz+1)*tileZ/3;
        if(xn-xf<.0001)continue;
        let polygon:Point[]=[[xn,zl],[xn,zh],[xf,zh],[xf,zl]];
        polygon=clip(polygon,1);if(polygon.length<3)continue;
        polygon=clip(polygon,-1);if(polygon.length<3)continue;
        const start=positions.length/3;
        for(const [x,z] of polygon){
          positions.push(x,y,z+axis);uv.push((z-bz)/tileZ,(x-bx)/tileX);
          let light=0;
          for(const [lx,lz] of lamps){
            const d=(lx-x)**2+(lz-z)**2;light+=1.1*Math.exp(-d*.30);
          }
          colors.push(.70+.73*light,.74+.38*light,.92+.09*light);
        }
        for(let i=2;i<polygon.length;i++)indices.push(start,start+i,start+i-1);
      }
  const g=new a.T.BufferGeometry();g.setAttribute('position',new a.T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new a.T.Float32BufferAttribute(uv,2));g.setAttribute('color',new a.T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();a.mesh(g,'street-pavement');
}

function sidewalks(a:Builder,axis:number){
  a.canvasMat('street-pavement',256,184,(c,w,h)=>{
    const next=random(982);
    c.fillStyle='#414350';c.fillRect(0,0,w,h);
    for(let j=0;j<5;j++)for(let i=-1;i<5;i++){
      const u=w/4,v=h/5,x=(i+(j%2)*.5)*u,y=j*v;
      const shade=77+next()*19;
      c.fillStyle='rgb('+[shade*.97,shade,shade*1.14].map(Math.round).join(',')+')';
      c.beginPath();c.roundRect(x+.55,y+.65,u-1.0,v-1.15,2.05);c.fill();
      c.fillStyle='rgba(190,188,195,.27)';c.fillRect(x+2.9,y+1.25,u-5.6,.67);
      for(let k=0;k<158;k++){
        c.fillStyle=k%3?'rgba(40,44,61,.17)':'rgba(179,178,187,.24)';
        c.fillRect(x+1+next()*(u-3),y+1.4+next()*(v-3),.55+next()*2.6,.4+next()*.9);
      }
    }
  },{roughness:.60}).userData.glow=.53;
  wetSetts(a);
  flagstoneApron(a,axis,gateX,-8.85,level);flagstoneApron(a,axis,-8.85,nearCurb,level);
  streetSurface(a,axis,nearCurb,farCurb,level-.125,'street-wet-setts',nearCurb,farCurb);
  flagstoneApron(a,axis,farCurb,back,level+.005);
  for(const x of [nearCurb,farCurb]){
    const span=streetSpan(x)-.035,bays=Math.ceil(span*2/.76),length=span*2/bays,side=x===nearCurb?-1:1;
    for(let j=0;j<bays;j++){
      const z=axis-span+(j+.5)*length;
      a.box(x-side*.075,level-.041,z,.15,.163,length-.010,j%4?stone:ledge);
    }
    for(const z of [-2.61,2.52]){
      a.box(x+side*.17,level-.113,axis+z,.234,.015,.54,'court-iron');
      for(let j=-2;j<=2;j++)a.box(x+side*.17,level-.101,axis+z+j*.092,.174,.012,.028,'court-coping');
    }
  }
}

export function nightCourtyard(a:Builder,axis:number){
  const previousKind=a.kind,previousCast=a.cast,start=a.parts.length;a.kind='hall';a.cast=0;
  for(const [name,color,glow] of [[stone,'#6e7385',.31],[ledge,'#8c8e9c',.36],[iron,'#454550',.30],[bronze,'#9e805d',.30],[leaves,'#414554',.24],['court-earth','#373644',.25]] as const)
    a.material(name,{color,roughness:.76,metalness:name===bronze?.42:.06}).userData.glow=glow;
  a.material('court-lampstone',{color:'#a0826e',roughness:.84}).userData.glow=.37;
  a.canvasMat('court-ashlar',128,128,(c,w,h)=>{
    const next=random(6891),g=c.createLinearGradient(0,h,0,0);
    g.addColorStop(0,'#626778');g.addColorStop(1,'#7a7c8e');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<1500;i++){c.fillStyle=i%3?'rgba(43,47,59,.19)':'rgba(196,184,172,.32)';c.fillRect(next()*w,next()*h,.6+next()*2,.5+next()*1.2)}
    c.strokeStyle='#878492';c.lineWidth=2.1;c.strokeRect(1,1,w-2,h-2);
  },{roughness:.86}).userData.glow=.34;
  a.canvasMat('court-gaslight',128,64,(c,w,h)=>{
    for(let i=0;i<4;i++){
      const x=w*(i+.5)/4,y=h*.56,g=c.createRadialGradient(x,y,1,x,y,h*.49);
      g.addColorStop(0,'#fff1c4');g.addColorStop(.29,'#ffc57e');g.addColorStop(.76,'#ce8b5d');g.addColorStop(1,'#8e655c');
      c.fillStyle=g;c.fillRect(w*i/4,0,w/4,h);
    }
  },{emissive:'#ffdfbd',emissiveIntensity:1.06});
  const sky=a.material('court-sky',{side:a.T.DoubleSide});sky.userData.windowGlass=true;sky.userData.roofGlazing=true;
  const high=7.95;
  a.mesh(new a.T.PlaneGeometry(20.77,high-level+.18),sky,back-.06,(level+high)*.5,axis,0,Math.PI/2);
  const sections=[[near+.015,3.36],[-8.85,3.39],[back,10.34]];
  for(let i=1;i<sections.length;i++){
    const [xn,wn]=sections[i-1],[xf,wf]=sections[i],mid=(xn+xf)/2;
    for(const side of [-1,1]){
      const tilt=Math.atan2(side*(wf-wn),xn-xf),run=Math.hypot(xn-xf,wf-wn);
      a.mesh(new a.T.PlaneGeometry(run+.025,high-level+.18),sky,mid,(level+high)*.5,axis+side*(wn+wf)*.5,0,tilt);
    }
    a.mesh(new a.T.PlaneGeometry(xn-xf+.12,2*wf+.14),sky,mid,high,axis,Math.PI/2);
  }
  pavements(a,axis);sidewalks(a,axis);midnightStreet(a,axis,level);
  for(const side of [-1,1]){
    lantern(a,gateX,axis+side*1.61);gate(a,axis,side);
    topiary(a,side===1?-5.80:-6.24,axis+side*2.76,side===1?.78:.68);
  }
  streetLighting(a,start,axis,level);
  a.kind=previousKind;a.cast=previousCast;
}
