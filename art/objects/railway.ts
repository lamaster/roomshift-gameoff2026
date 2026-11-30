import {Matrix4,Vector3} from 'three';
import type {Builder} from '../../src/geometry';
import {random} from '../../src/materials';
import type {Craft,HouseObject,XYZ} from '../../src/objects/types';

const gauge=.174,railSlope=.092,cartStart=-.71,cartEnd=.70,wheel=.087;
const railHeight=(z:number)=>.224-railSlope*z;
const axles=[-.142,.142];
const trackX=-.105,handleOffset=.31;
const twoPi=2*Math.PI;

function parcelFinishes(a:Builder){
  const shade=a.canvasMat('mailWrapping',160,115,(c,w,h)=>{
    const rnd=random(6332),wash=c.createLinearGradient(0,0,w,h);
    wash.addColorStop(0,'#daba8a');wash.addColorStop(.46,'#ca9d6a');wash.addColorStop(1,'#b98b5c');
    c.fillStyle=wash;c.fillRect(0,0,w,h);
    for(let i=0;i<1600;i++){
      c.fillStyle=i%3?'rgba(99,65,47,.105)':'rgba(255,242,203,.21)';
      c.fillRect(rnd()*w,rnd()*h,.5+rnd()*2,.4+rnd()*.6);
    }
    c.lineWidth=1.1;c.strokeStyle='rgba(87,55,43,.29)';c.beginPath();
    c.moveTo(0,0);c.lineTo(w*.23,h*.52);c.lineTo(0,h);c.moveTo(w,0);c.lineTo(w*.84,h*.5);c.lineTo(w,h);
    c.stroke();
  });
  shade.userData.spec=.08;
  a.canvasMat('mailParcelLabel',160,96,(c,w,h)=>{
    c.fillStyle='#d9cba5';c.fillRect(0,0,w,h);
    c.strokeStyle='#aa967c';c.lineWidth=1.3;c.strokeRect(3,3,w-6,h-6);
    c.fillStyle='#596477';c.fillRect(118,8,31,34);c.strokeStyle='#ccd1c9';c.strokeRect(121,11,25,28);
    c.beginPath();c.moveTo(126,30);c.lineTo(130,21);c.quadraticCurveTo(132,16,136,17);
    c.quadraticCurveTo(140,18,138,22);c.lineTo(140,24);c.lineTo(136,26);c.lineTo(137,30);c.stroke();
    c.strokeStyle='#78614e';c.lineWidth=1.6;
    for(let j=0;j<3;j++){
      const y=35+14*j;c.beginPath();c.moveTo(14,y);
      for(let i=0;i<(j===1?8:6);i++){const x=14+i*9;c.bezierCurveTo(x+5,y-7-j,x+4,y+4,x+9,y-.8);}
      c.stroke();
    }
    c.strokeStyle='rgba(104,71,60,.7)';c.lineWidth=2;c.beginPath();c.arc(117,40,14,0,twoPi);c.stroke();
    for(let j=0;j<3;j++){c.beginPath();c.moveTo(115,38+j*4);c.bezierCurveTo(128,33+j*4,134,45+j*4,147,39+j*4);c.stroke();}
  });
  a.material('mailTwine',{color:'#dfbd82',roughness:.86});
}

function mouldedRail(a:Builder,x:number,start:number,end:number){
  const z=(start+end)/2,y=railHeight(z),length=(end-start)*Math.hypot(1,railSlope),tilt=Math.atan(railSlope);
  a.box(x,y-.053,z,.086,.015,length,'post-iron',tilt);
  a.box(x,y-.034,z,.027,.035,length,'post-rail',tilt);
  a.box(x,y-.010,z,.051,.020,length,'post-bright',tilt);
}
function sleepers(a:Builder,tieXs:number,zeds:number[],width=.525){
  for(const z of zeds){
    const y=railHeight(z);
    a.box(tieXs,y-.095,z,width,.067,.080,'woodgrain',Math.atan(railSlope));
    for(const side of [-1,1]){
      const x=tieXs+side*gauge;
      a.box(x,y-.063,z,.122,.011,.062,'post-painted',Math.atan(railSlope));
      for(const d of [-.049,.049])a.cyl(x+d,y-.051,z,.011,.013,.013,'post-bright',6);
    }
  }
}
function section(a:Builder,x:number,begin:number,end:number,zeds:number[]){
  sleepers(a,x,zeds);
  for(const dir of [-1,1])mouldedRail(a,x+dir*gauge,begin,end);
}
function counter(a:Builder){
  const length=2.32,top=-.035,half=.52;
  for(const sign of [-1,1]){
    const x=sign*half;
    a.box(x,top-.05,0,.115,.16,length,'woodgrain');
    a.box(x,top-.137,0,.124,.035,length+.014,'walnut');
    for(const z of [-.96,.96]){
      a.lathe(x,-1.298,z,[[.113,0],[.114,.036],[.096,.057],[.072,.133],[.063,.23],[.071,.69],[.103,.716],[.105,.762],[.083,.801],[.082,1.17]],'woodgrain',10);
      a.cyl(x,-1.265,z,.106,.128,.06,'post-iron',10);
      a.cyl(x,-.48,z,.103,.100,.025,'post-bright',10);
    }
    a.box(x,-.798,0,.058,.075,1.98,'walnut');
    for(const z of [-.67,.67])a.rod([x,-.135,z],[x,-.516,z+Math.sign(z)*.27],.027,'post-painted',.030,8);
  }
  for(const z of [-.98,.98])a.box(0,top-.044,z,1.15,.124,.094,'woodgrain');
  for(const [begin,end] of [[-1.13,-.275],[.27,1.13]]){
    for(let j=0;j<5;j++)a.box(-.388+j*.195,top+.014,(begin+end)*.5,.183,.052,end-begin,'woodgrain');
  }
  for(const z of [-.245,.245]){
    a.box(.08,-.029,z,1.29,.095,.069,'post-painted');
    a.rod([-.55,.062,z],[.74,.062,z],.032,'post-rail',.032,12);
    for(const x of [-.53,.70]){a.box(x,.042,z,.086,.105,.113,'post-drain');a.cyl(x,.098,z,.020,.020,.010,'post-bright',6);}
  }
  for(const z of [-.84,-.405,.51,.9]){
    for(const x of [trackX-gauge,trackX+gauge]){
      const topY=railHeight(z)-.123;
      a.box(x,topY*.5+.006,z,.061,topY-.005,.074,'post-painted');
    }
  }
}

function pigeonholeFeed(a:Builder){
  const mouth=-2.84,delivery=-1.03;
  const edge=(z:number,side:number,raise=0):XYZ=>{
    const u=(delivery-z)/(delivery-mouth),width=.227-.070*u;
    return [trackX+.122*u*u+side*width,.50-.155*(z+1.04)+raise,z];
  };
  const stations=[mouth,-2.48,-2.05,-1.62,delivery];
  for(const side of [-1,1]){
    for(let i=1;i<stations.length;i++){
      const last=stations[i-1],next=stations[i];
      a.rod(edge(last,side),edge(next,side),.040,'post-painted',.040,10);
      a.rod(edge(last,side,.052),edge(next,side,.052),.019,'post-bright',.019,8);
    }
    for(const z of [-2.72,-1.68,-1.10]){
      const [x,y]=edge(z,side);
      a.box(x,y-.05,z,.084,.066,.084,'post-drain');
      if(z>-2)a.rod([x,y-.055,z],[x,-.045,-1.04],.026,'post-painted',.031,9);
    }
  }
  for(const z of [-2.79,-2.60,-2.39,-2.18,-1.97,-1.76,-1.55,-1.34,-1.11])
    a.rod(edge(z,-.97),edge(z,.97),.042,'post-rail',.042,10);
}

function rollingStock(a:Builder,face:Craft['face']){
  const x=trackX,z=cartStart,h=railHeight(z)+.168;
  a.box(x,h,z,.452,.069,.483,'post-claret',Math.atan(railSlope));
  a.box(x,h+.042,z,.475,.034,.493,'oak',Math.atan(railSlope));
  for(const side of [-1,1]){
    a.box(x+side*.222,h+.070,z,.032,.065,.473,'post-claret',Math.atan(railSlope));
    a.box(x,h+.070,z+side*.226,.424,.073,.030,'post-claret',Math.atan(railSlope));
    for(const iz of [-1,1])a.cyl(x+side*.215,h+.111,z+iz*.211,.018,.020,.012,'post-bright',7);
  }
  const paperY=h+.220;
  a.box(x,paperY,z,.403,.271,.365,'mailWrapping');
  const y0=paperY-.132,y1=paperY+.139;
  for(const side of [-1,1]){
    a.rod([x-.202,y1,z+side*.070],[x+.202,y1,z+side*.070],.006,'mailTwine',.006,6);
    for(const xx of [x-.204,x+.204])a.rod([xx,y0,z+side*.070],[xx,y1,z+side*.070],.006,'mailTwine',.006,6);
    a.rod([x+.019,y0,z+side*.185],[x+.019,y1,z+side*.185],.007,'mailTwine',.007,6);
  }
  a.rod([x+.019,y1,z-.183],[x+.019,y1,z+.183],.007,'mailTwine',.007,6);
  face([x-.090,y1+.001,z-.048],.159,.100,'mailParcelLabel',[-Math.PI/2,0,-.12]);
  face([x-.084,paperY-.011,z+.1835],.168,.091,'mailParcelLabel',[0,0,-.055]);
  a.cyl(x+.021,y1+.009,z+.071,.026,.030,.013,'post-leather',9);
  for(const k of [-1,1]){
    const path:XYZ[]=[[x+.021,y1+.016,z+.071],[x+.021+k*.042,y1+.025,z+.100],[x+.021+k*.061,y1+.029,z+.084],[x+.021+k*.049,y1+.025,z+.069],[x+.021,y1+.016,z+.071]];
    for(let j=1;j<path.length;j++)a.rod(path[j-1],path[j],.005,'mailTwine',.005,6);
  }
}

function trucks(a:Builder,along:number){
  const z=cartStart+along,h=railHeight(z)+wheel;
  a.rod([trackX-.218,h,z],[trackX+.218,h,z],.024,'post-iron',.024,12);
  for(const side of [-1,1]){
    const x=trackX+side*gauge;
    a.torus(x,h,z,wheel*.81,.016,'post-rail',0,Math.PI/2);
    a.torus(x-side*.018,h,z,wheel*.90,.013,'post-iron',0,Math.PI/2);
    for(let j=0;j<6;j++){
      const t=j*twoPi/6,y=Math.sin(t),u=Math.cos(t);
      a.rod([x,h+y*.027,z+u*.027],[x,h+y*wheel*.83,z+u*wheel*.83],.010,'post-claret',.008,6);
    }
    a.cyl(x,h,z,.029,.029,.068,'post-bright',10,0,0,Math.PI/2);
    a.cyl(x+side*.037,h,z,.017,.017,.011,'post-iron',6,0,0,Math.PI/2);
  }
}

const movement=new Matrix4(),turning=new Matrix4(),center=new Vector3();
const brakePivot:XYZ=[trackX,.218,-.414],bufferPivot:XYZ=[trackX,.115,.986];
export const railway:HouseObject={
  id:'railway',room:'post',latches:true,
  name:['Почтовая тележка','Parcel trolley'],
  goal:['Подвиньте среднюю секцию к рельсам, чтобы отправить посылку.','Slide the middle track into line to send the parcel.'],
  success:['Посылка у приёмного упора.','The parcel has reached the receiving stop.'],
  origin:[-3.31,-3.49,-1.21],look:[.016,.29,-.028],eye:[1.48,1.53,1.84],width:2.44,height:1.80,voice:'wheel',
  controls:[{id:'bridge',label:['Секция рельсов','Sliding track'],point:[trackX+.52+handleOffset,.31,-.016],min:0,max:2,start:2,goal:0,step:.26,axis:[1,0,0],voice:'wheel',radius:.18}],
  build({a,part,face}){
    parcelFinishes(a);
    part('support',()=>{counter(a);pigeonholeFeed(a);});
    part('base',()=>{
      section(a,trackX,-1.075,-.282,[-.996,-.79,-.55,-.369]);
      section(a,trackX,.282,1.052,[.368,.557,.772,.966]);
      for(const x of [trackX-.25,trackX+.25]){
        a.box(x,.099,1.055,.102,.181,.135,'post-iron');
        a.cyl(x,.201,1.054,.032,.034,.026,'post-bright',8);
        a.box(x,.164,-.414,.069,.088,.078,'post-drain');
      }
      a.rod([trackX-.255,brakePivot[1],brakePivot[2]],[trackX+.253,brakePivot[1],brakePivot[2]],.018,'post-rail',.018,9);
    });
    part('bridge',()=>{
      const x=trackX+.52;
      for(const z of [-.234,.234]){
        a.box(x,.104,z,.56,.082,.095,'post-claret');
        a.rod([x-.255,.061,z],[x-.15,.061,z],.052,'post-copper',.052,10);
        a.rod([x+.15,.061,z],[x+.255,.061,z],.052,'post-copper',.052,10);
      }
      a.box(x,railHeight(0)-.116,0,.528,.061,.546,'post-claret',Math.atan(railSlope));
      section(a,x,-.279,.279,[-.211,.019,.211]);
      const handleY=.271,grip=x+handleOffset;
      a.box(x+.295,railHeight(0)-.066,0,.165,.039,.246,'post-claret',Math.atan(railSlope));
      for(const z of [-.080,.080]){
        a.cyl(grip,railHeight(z)-.034,z,.049,.058,.034,'post-copper',12);
        a.rod([grip,railHeight(z)-.024,z],[grip,handleY+.045,z],.026,'post-bright',.023,10);
      }
      a.rod([grip,handleY+.045,-.084],[grip,handleY+.045,.084],.033,'post-bright',.033,12);
      a.rod([grip,handleY+.045,-.056],[grip,handleY+.045,.056],.033,'post-leather',.033,12);
    });
    part('cart',()=>rollingStock(a,face));
    for(let i=0;i<2;i++)part('axle'+i,()=>trucks(a,axles[i]));
    part('brake',()=>{
      const z=brakePivot[2],y=brakePivot[1];
      for(const x of [trackX-.121,trackX+.121])a.rod([x,y,z],[x,y+.123,z+.021],.022,'post-drain',.025,8);
      a.box(trackX,y+.118,z+.014,.319,.051,.052,'post-leather');
    });
    part('buffer',()=>{
      const z=bufferPivot[2],y=bufferPivot[1];
      for(const x of [trackX-.188,trackX+.188])a.rod([x,y,z],[x,y+.176,z-.041],.032,'post-iron',.035,9);
      a.box(trackX,y+.143,z-.035,.481,.086,.058,'post-leather');
      for(const x of [trackX-.194,trackX+.194])a.cyl(x,y+.142,z-.070,.018,.018,.012,'post-bright',8,Math.PI/2);
    });
  },
  pose(p){
    const arrival=Math.min(1,Math.max(0,(p.done-.13)/.78));
    const t=arrival*arrival*(2-arrival),dz=(cartEnd-cartStart)*t;
    p.shift('cart',0,-railSlope*dz,dz);
    for(let i=0;i<2;i++){
      const z=cartStart+axles[i];center.set(trackX,railHeight(z)+wheel,z);
      movement.makeTranslation(0,-railSlope*dz,dz).multiply(turning.makeTranslation(center.x,center.y,center.z));
      movement.multiply(turning.makeRotationX(dz/wheel)).multiply(turning.makeTranslation(-center.x,-center.y,-center.z));
      p.matrix('axle'+i,movement);
    }
    p.turn('brake',brakePivot,[1,0,0],Math.min(1,p.done/.17)*1.53);
    const contact=Math.max(0,(p.done-.89)/.11);
    p.turn('buffer',bufferPivot,[1,0,0],.14*Math.sin(contact*Math.PI*.63));
  }
};
