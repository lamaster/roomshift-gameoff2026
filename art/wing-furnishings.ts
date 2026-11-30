import type {Builder} from '../src/geometry';
import {random} from '../src/materials';
import {finish,ribbon,roomPaint,tau,type Point3} from './era-craft';

export const wing={dark:'wing-ebony',wood:'wing-rootwood',metal:'wing-old-brass',edge:'wing-beading',velvet:'wing-upholstery',shadow:'wing-shadow'} as const;

export function wingPalette(a:Builder,library:boolean){
  const r=random(library?1521:7392);
  const timber=a.canvasMat(wing.wood,224,112,(c,w,h)=>{
    c.fillStyle=library?'#79513d':'#61404a';c.fillRect(0,0,w,h);
    for(let i=0;i<310;i++){
      const y=r()*(h+16)-8,amp=r()*2.7,offset=r()*3;c.lineWidth=.4+r()*.9;c.globalAlpha=.22+r()*.34;
      c.strokeStyle=i%3? '#3c2a33':'#d29c73';c.beginPath();
      for(let x=-2;x<w+5;x+=3){
        const t=y+amp*Math.sin(x*.041+offset)+5.5*Math.exp(-Math.pow((x-69)/26,2))*Math.sin(y*.12)+1.5*Math.sin(x*.033-y*.112);
        if(x===-2)c.moveTo(x,t);else c.lineTo(x,t);
      }
      c.stroke();
    }
    c.globalAlpha=1;
  },{roughness:.59});timber.userData.spec=.31;
  finish(a,wing.dark,library?'#443237':'#382e3a',.14,.57,.025);
  finish(a,wing.metal,'#ae805b',.66,.48,.045);
  finish(a,wing.edge,'#c7a371',.49,.50,.042);
  finish(a,wing.shadow,'#302833',.02,.85,.022);
  const cloth=a.canvasMat(wing.velvet,144,144,(c,w,h)=>{
    const base=library?'#754640':'#752f4b';c.fillStyle=base;c.fillRect(0,0,w,h);
    for(let i=0;i<1900;i++){
      c.fillStyle=i%3?'rgba(35,20,31,.16)':'rgba(247,185,165,.18)';c.fillRect(r()*w,r()*h,.55+r()*1.8,.7);
    }
    c.lineWidth=.8;c.strokeStyle='rgba(238,175,139,.16)';
    for(let d=-h;d<w+h;d+=8){c.beginPath();c.moveTo(d,0);c.lineTo(d-h*.47,h);c.stroke();}
  },{roughness:.9});cloth.userData.spec=.15;
  roomPaint(a,'panelwood',wing.wood);
}

function upholsteredPad(a:Builder,x:number,y:number,z:number,width:number,height:number,depth:number,seat=false){
  const b=Math.min(.105,height*.22),corner=Math.min(height*.29,width*.20),w=width*.5,h=height*.5;
  const shape=new a.T.Shape();
  shape.moveTo(-w+corner,-h);shape.lineTo(w-corner,-h);shape.quadraticCurveTo(w,-h,w,-h+corner);
  shape.lineTo(w,h-corner);shape.quadraticCurveTo(w,h,w-corner,h);shape.lineTo(-w+corner,h);shape.quadraticCurveTo(-w,h,-w,h-corner);
  shape.lineTo(-w,-h+corner);shape.quadraticCurveTo(-w,-h,-w+corner,-h);
  const g=new a.T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:b,bevelThickness:b*.61,bevelSegments:2,curveSegments:4});
  const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
  for(let i=0;i<p.count;i++){
    const side=Math.abs(n.getZ(i))<.45;
    uv.setXY(i,side&&Math.abs(n.getX(i))>Math.abs(n.getY(i))?(p.getY(i)+h+b)/(height+2*b):(p.getX(i)+w+b)/(width+2*b),
      side?(p.getZ(i)+b)/(depth+2*b):(p.getY(i)+h+b)/(height+2*b));
  }
  a.mesh(g,wing.velvet,x,y,z,seat?-Math.PI/2:-.075);
}

export function upholsteredSeat(a:Builder,width:number){
  const left=-width*.5,right=width*.5;
  for(const x of [left+.095,right-.095])for(const z of [-.34,.36]){
    const s=Math.sign(x),front=z>0;
    a.rod([x,.445,z],[x+s*.049,.194,z+(front?.055:-.068)],.067,wing.wood,.045,9);
    a.rod([x+s*.049,.195,z+(front?.055:-.068)],[x+s*.029,.082,z+(front?.109:-.104)],.047,wing.dark,.071,9);
    a.ball(x+s*.028,.074,z+(front?.105:-.10),.078,.056,.075,wing.wood,8);
    a.box(x,.483,z,.10,.123,.105,wing.wood);
  }
  a.box(0,.502,.010,width+.030,.137,.755,wing.wood);
  a.box(0,.548,.399,width-.047,.047,.036,wing.edge);
  upholsteredPad(a,0,.593,.019,width-.17,.696,.091,true);
  upholsteredPad(a,0,1.03,-.384,width-.16,.80,.081);
  const columns=Math.max(3,Math.round((width-.24)/.29)),spacing=(width-.29)/columns;
  for(let row=0;row<3;row++)for(let j=0;j<columns-(row%2);j++){
    const x=-width*.5+.15+spacing*(j+.5+(row%2)*.5);
    a.ball(x,.837+row*.191,-.236-row*.014,.021,.021,.012,wing.dark,6);
  }
  for(const edge of [left,right]){
    a.rod([edge,.62,.314],[edge,.91,.218],.074,wing.wood,.051,9);
    a.rod([edge,.862,.257],[edge,1.006,-.319],.097,wing.velvet,.1,11);
    a.ball(edge,.861,.264,.102,.099,.092,wing.velvet,10);
  }
}

function milkShade(a:Builder,x:number,y:number,z:number,radius:number){
  a.lathe(x,y-radius*.74,z,[[.023,0],[radius*.44,.014],[radius*.46,radius*.23],[radius*.78,radius*.39],[radius,radius*.80],
    [radius*.92,radius*1.11],[radius*.65,radius*1.35],[radius*.28,radius*1.45],[.009,radius*1.46]],'lampglass',14);
  a.cyl(x,y-radius*.62,z,radius*.49,radius*.47,.037,wing.metal,14);
}

export function wallLamp(a:Builder,bulb:Point3){
  const [x,y,z]=bulb,back=-4.12,bracketY=y-.36;
  a.ball(x,bracketY,back,.172,.250,.087,wing.dark,12);
  a.ball(x,bracketY,back+.059,.124,.191,.052,wing.metal,10);
  const bracket=new a.T.CatmullRomCurve3([
    new a.T.Vector3(x,bracketY+.003,back+.08),new a.T.Vector3(x,bracketY-.067,z-.19),
    new a.T.Vector3(x,bracketY-.022,z-.048),new a.T.Vector3(x,y-.137,z)
  ]);
  a.add(new a.T.TubeGeometry(bracket,9,.037,10,false),wing.metal,new a.T.Matrix4(),true);
  a.lathe(x,y-.20,z,[[.041,0],[.071,.044],[.102,.061],[.109,.083],[.072,.104]],wing.edge,12);
  milkShade(a,x,y,z,.147);
}

export function overhead(a:Builder,centre:Point3,arms:number){
  const [x,y,z]=centre;
  a.lathe(x,4.51,z,[[.064,0],[.082,.088],[.13,.133],[.24,.167],[.26,.193],[.096,.216]],wing.metal,14);
  a.rod([x,y+.17,z],[x,4.54,z],.027,wing.metal,.034,9);
  a.lathe(x,y-.18,z,[[.044,0],[.104,.043],[.133,.083],[.085,.162],[.11,.204],[.119,.257],[.049,.319],[.048,.43]],wing.metal,14);
  const shadeSize=arms===3?.20:.149,arm=arms===3?.44:.52;
  for(let i=0;i<arms;i++){
    const angle=.27+i*tau/arms,dx=Math.cos(angle),dz=Math.sin(angle);
    const point=(r:number,h:number):Point3=>[x+dx*r,y+h,z+dz*r];
    ribbon(a,[point(.06,-.06),point(arm*.48,-.19),point(arm*.83,-.24),point(arm,-.13),point(arm,-.055)],.026,wing.metal,8);
    milkShade(a,x+dx*arm,y+.024,z+dz*arm,shadeSize);
  }
}
