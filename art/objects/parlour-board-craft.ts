import {Euler,Matrix4,Vector3} from 'three';
import type {Builder} from '../../src/geometry';
import type {Craft,Pose,XYZ} from '../../src/objects/types';
import {finish,place,ribbon,solid,tau,type Point2} from '../era-craft';
import {initialSquare} from './parlour-rules';
import {buildBoardRows,buildMaskRack} from './harlequin-orchestra';
import {buildJesterBell,buildJesterHead,buildJesterIrises,buildJesterJaw,buildJesterPlinth,buildJesterTorso,jawHinge,jesterBellAnchors,jesterSurfaces} from './harlequin-player';
import {chapterKeyLength,drawWardKey} from './ward-key';
import {keyContact,keyHooks,onStand,presentedKey,type HingedStand} from './key-stand';

export const boardTop=1.624;
export const pitch=.250;
const centerX=-.095,centerZ=.088;
export const rewindPoint:XYZ=[1.248,1.685,.808];
export const prizeHand:HingedStand={hinge:[0,1.347,1.017],travel:.691,angle:-.45,key:[-.013,.208,.075],roll:.23};
export const prizeKey=presentedKey(prizeHand);
export const prizeLatch:XYZ=[-1.25,1.658,-.87];
export function prizeGrip(angle:number):XYZ{
  const [x,y,z]=prizeLatch;
  return [x,y+.164*Math.cos(angle)-.087*Math.sin(angle),z+.164*Math.sin(angle)+.087*Math.cos(angle)];
}
const automatonSetback=.38;
export const shoulder:XYZ=[-.33,2.335,-.924-automatonSetback];
export const wristHome:XYZ=[-.635,1.777,-.619-automatonSetback];
export const gearCentre:XYZ=[1.246,1.776,-.635];
export const headPivot:XYZ=[.071,2.485,-1.01-automatonSetback];
export const chinHinge:XYZ=[jawHinge[0],jawHinge[1],jawHinge[2]-automatonSetback];
export const otherShoulder:XYZ=[.382,2.329,-1.018-automatonSetback];
export const springFoot:XYZ=[.071,1.704,-1.018-automatonSetback];
export const waistPivot:XYZ=[.071,1.793,-1.018-automatonSetback];
export const scissors=Array.from({length:4},(_,i)=>['jack'+i+'L','jack'+i+'R']);
export const leverLength=.432;
export const fingerRoots:XYZ[]=Array.from({length:4},(_,i)=>[-.061+i*.031,.108,.022]);
export const fingerParts=fingerRoots.map((_,i)=>'finger'+i);
export const boardSquare=(square:number):XYZ=>[centerX+(square%8-3.5)*pitch,boardTop,centerZ+(3.5-Math.floor(square/8))*pitch];
export const takenSeat=(piece:number,stackIndex=piece%12):XYZ=>[piece<12?-1.348:1.279,1.62+Math.floor(stackIndex/2)*.050,stackIndex%2?.132:.392];
export const controlHeight=.018;

const cherry='salonGameCherry',ebony='salonGameEbony',brass='salonGameBrass',edge='salonGameEdge',steel='salonGameSteel';
const suit='salonGameSuit',suitDark='salonGameLapels',shirt='salonGameShirt',enamel='salonGameEnamel';
const ink='salonGameInk',wine='salonGameClaret',ivory='salonGameIvory';
const darkPiece='salonGameOnyx',tokenBase='salonGameNut',creamSquare='salonGameBone',retreat='salonGameFelt',signal='salonGameSignal';

function makeSurfaces(a:Builder){
  finish(a,cherry,'#7b4439',.10,.43,.055);
  finish(a,ebony,'#402a32',.18,.43,.055);
  finish(a,brass,'#aa8155',.54,.42,.14);
  finish(a,edge,'#e4bc7b',.6,.34,.25);
  finish(a,steel,'#717787',.54,.37,.14);
  finish(a,suit,'#a33c42',.13,.65,.23);
  finish(a,suitDark,'#4d3655',.15,.53,.19);
  finish(a,shirt,'#e8cda5',.13,.61,.31);
  finish(a,enamel,'#ebd4b9',.18,.38,.25);
  finish(a,ink,'#291f2b',.23,.40,.055);
  finish(a,wine,'#712d49',.15,.55,.18);
  finish(a,ivory,'#ffebbf',.23,.32,.37);
  finish(a,darkPiece,'#392e45',.33,.29,.20);
  finish(a,tokenBase,'#ae889d',.32,.27,.33);
  finish(a,creamSquare,'#dbb780',.15,.50,.27);
  finish(a,retreat,'#793342',.06,.87,.13);
  finish(a,signal,'#ffcb77',.37,.35,.64);
  const veneer=a.canvasMat('salonGameField',512,512,ctx=>{
    for(let row=0;row<8;row++)for(let col=0;col<8;col++){
      const light=(row+col)%2===0,ox=col*64,oy=row*64;
      const gradient=ctx.createLinearGradient(ox,oy,ox+64,oy+64);
      gradient.addColorStop(0,light?'#d1a788':'#693d43');gradient.addColorStop(.55,light?'#e5c4a1':'#865251');gradient.addColorStop(1,light?'#ba927b':'#59373f');
      ctx.fillStyle=gradient;ctx.fillRect(ox,oy,64,64);
      ctx.save();ctx.beginPath();ctx.rect(ox,oy,64,64);ctx.clip();
      if((row+col)%2){ctx.translate(ox+32,oy+32);ctx.rotate(Math.PI/2);ctx.translate(-ox-32,-oy-32);}
      for(let line=-2;line<36;line++){
        const y=oy+line*2+.8*Math.sin(2.41*line+row);const wave=2.2*Math.sin(line*.37+col*1.9+row);
        ctx.beginPath();ctx.moveTo(ox-3,y);ctx.bezierCurveTo(ox+18,y+wave,ox+45,y-wave,ox+68,y+wave*.7);
        ctx.strokeStyle=line%3===0?'rgba(253,220,178,.13)':'rgba(69,34,37,.12)';ctx.lineWidth=line%3===0?.65:.9;ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle='rgba(68,31,30,.45)';ctx.fillRect(ox+63,oy,1,64);ctx.fillRect(ox,oy+63,64,1);
      ctx.fillStyle='rgba(255,220,174,.25)';ctx.fillRect(ox+1,oy+1,62,1);
    }
  },{roughness:.53});
  veneer.userData.glow=.25;
}

function turnedLeg(a:Builder,x:number,z:number){
  a.lathe(x,0,z,[[.085,0],[.123,.036],[.122,.068],[.095,.097],[.075,.13],[.064,.22],[.084,.34],[.087,.49],[.061,.65],[.054,.727],[.099,.774],[.114,.805],[.111,.842],[.093,.86],[.133,.957],[.134,1.038],[.098,1.092],[.109,1.129],[.132,1.15],[.132,1.29]],cherry,14);
  for(const [y,r] of [[.057,.116],[.791,.108],[1.123,.110]])a.cyl(x,y,z,r,r,.019,brass,14);
  a.box(x,1.244,z,.233,.246,.22,ebony);
}

function table(a:Builder){
  for(const x of [-1.267,1.267])for(const z of [-.932,1.01])turnedLeg(a,x,z);
  for(const x of [-1.267,1.267])a.rod([x,.478,-.93],[x,.478,1.01],.040,cherry,.04,10);
  a.rod([-1.25,.49,-.91],[1.25,.49,-.91],.054,cherry,.054,10);
  a.box(0,1.30,-1.00,2.71,.268,.11,'woodgrain');
  for(const x of [-1.32,1.32])a.box(x,1.33,.022,.12,.271,2.13,'woodgrain');
  for(const x of [-.995,.995]){
    a.box(x,1.33,1.106,.718,.293,.11,cherry);
    a.box(x,1.328,1.171,.56,.167,.022,ebony);
    a.box(x,1.328,1.185,.515,.125,.011,'woodgrain');
    for(const sx of [-1,1])a.cyl(x+sx*.22,1.328,1.194,.016,.016,.012,brass,10,Math.PI/2);
  }
  a.box(0,1.484,.013,3.035,.078,2.428,ebony);
  a.box(0,1.531,.013,3.096,.036,2.463,brass);
  a.box(0,1.557,.013,3.120,.057,2.484,'woodgrain');
  a.box(.052,1.49,-1.407,1.153,.144,.652,ebony);
  a.box(.052,1.543,-1.412,1.201,.038,.674,brass);
  a.box(.052,1.568,-1.412,1.221,.037,.694,'woodgrain');
  for(const x of [-.405,.505]){
    a.rod([x,1.159,-1.035],[x,1.459,-1.634],.054,cherry,.069,9);
    a.rod([x,1.13,-1.045],[x,1.153,-1.21],.066,brass,.041,9);
  }
  a.box(centerX,1.588,centerZ,2.183,.036,2.182,ebony);
  a.box(centerX,1.610,centerZ,2.080,.015,2.080,edge);
  a.box(centerX,1.620,centerZ,2.032,.009,2.032,ebony);
  for(let i=0;i<8;i++){
    const shift=(i-3.5)*pitch;
    for(const s of [-1,1]){
      a.box(centerX+shift,1.613,centerZ+s*1.057,.026,.006,.026,brass,0,Math.PI/4);
      a.box(centerX+s*1.057,1.613,centerZ+shift,.026,.006,.026,brass,0,Math.PI/4);
    }
  }
  for(const index of [0,12]){
    const [x]=takenSeat(index);a.box(x,1.593,.265,.252,.019,.54,brass);
    a.box(x,1.607,.265,.224,.013,.508,retreat);
    for(let seat=0;seat<2;seat++){
      const [,,z]=takenSeat(index,seat);a.mesh(new a.T.RingGeometry(.09,.101,24),creamSquare,x,1.615,z,-Math.PI/2);
    }
  }
}

function drawer(k:Craft){
  const a=k.a;
  k.part('support',()=>{
    for(const s of [-1,1]){
      a.box(s*.462,1.253,.741,.064,.047,.861,ebony);
      a.box(s*.462,1.274,.803,.044,.015,.780,brass);
    }
    const [x,y,z]=prizeLatch;
    a.box(x,1.601,z,.179,.026,.226,ebony);
    for(const side of [-1,1]){
      a.box(x+side*.054,1.636,z,.022,.061,.105,brass);
      a.cyl(x+side*.066,y,z,.031,.031,.019,edge,12,0,0,Math.PI/2);
    }
  });
  k.part('prizeLever',()=>{
    const [x,y,z]=prizeLatch,tip=prizeGrip(0);
    a.rod([x,y,z],tip,.026,brass,.018,10);
    a.rod([x-.048,tip[1],tip[2]],[x+.048,tip[1],tip[2]],.030,ebony,.030,10);
    for(const side of [-1,1])a.ball(x+side*.048,tip[1],tip[2],.014,.031,.030,edge,10);
  });
  k.part('keyDrawer',()=>{
    a.box(0,1.290,.783,1.105,.060,.629,ebony);
    a.box(0,1.329,.779,1.027,.028,.558,retreat);
    for(const x of [-.542,.542])a.box(x,1.35,.796,.04,.146,.604,cherry);
    a.box(0,1.36,.501,1.114,.134,.046,cherry);
    a.box(0,1.341,1.119,1.185,.252,.107,cherry);
    a.box(0,1.363,1.18,.989,.129,.025,ebony);
    a.box(0,1.364,1.197,.931,.093,.01,'woodgrain');
    for(const x of [-.109,.109])a.cyl(x,1.377,1.219,.038,.038,.043,brass,12,Math.PI/2);
    ribbon(a,[[-.109,1.377,1.23],[-.106,1.321,1.273],[0,1.305,1.284],[.106,1.321,1.273],[.109,1.377,1.23]],.015,edge);
    for(const side of [-1,1]){
      a.box(side*.462,1.268,.613,.038,.018,.802,steel);
      a.rod([side*.066,1.347,1.017],[side*.146,1.347,1.017],.035,brass,.035,12);
    }
  });
  k.part('keyStand',()=>onStand(a,prizeHand,()=>{
    const palm:Point2[]=[[-.085,.046],[.086,.048],[.174,.117],[.185,.227],[.160,.303],[.127,.32],[-.118,.315],[-.178,.263],[-.224,.245],[-.283,.259],[-.30,.243],[-.292,.211],[-.227,.163],[-.161,.143],[-.127,.090]];
    const hingePlate:Point2[]=palm.map(([x,y])=>[x*.95,.196+(y-.196)*.97]);
    solid(a,hingePlate,-.014,.021,brass);
    const verts:number[]=[],tris:number[]=[],n=palm.length;
    const pads=[[1,.003],[.982,.014],[.843,.034],[.54,.045],[.22,.050]];
    for(const [scale,depth] of pads){
      for(const [x,y] of palm)verts.push(-.026+(x+.026)*scale,.201+(y-.201)*scale,depth);
    }
    const crown=verts.length/3;verts.push(-.026,.201,.051);
    for(let ring=0;ring<pads.length;ring++)for(let i=0;i<n;i++){
      const v=ring*n+i,next=ring*n+(i+1)%n;
      if(ring===pads.length-1)tris.push(v,next,crown);
      else tris.push(v,next,next+n,v,next+n,v+n);
    }
    const leather=new a.T.BufferGeometry();
    leather.setAttribute('position',new a.T.Float32BufferAttribute(verts,3));leather.setIndex(tris);leather.computeVertexNormals();
    a.mesh(leather,wine);
    ribbon(a,[[-.177,.154,.022],[-.154,.177,.035],[-.124,.197,.043],[-.104,.228,.044]],.0025,ebony,6);
    ribbon(a,[[.109,.254,.039],[.064,.244,.048],[.028,.246,.049]],.0022,ebony,6);
    for(const [x,h,lean] of [[-.124,.112,-.046],[-.042,.144,-.013],[.046,.133,.009],[.127,.091,.039]]){
      const root:XYZ=[x,.298,.006],joint:XYZ=[x+lean*.61,.307+h*.56,.011],tip:XYZ=[x+lean,.302+h,.029];
      a.rod(root,joint,.036,wine,.031,12);
      a.ball(...joint,.031,.029,.028,brass,10);
      a.rod(joint,tip,.029,wine,.022,12);
      a.ball(...tip,.022,.025,.023,wine,10);
    }
    for(let i=-3;i<=3;i++){
      const x=i*.026;
      a.rod([x*.75,.008,.003],[x,.064,.011],.012,i%2?shirt:brass,.015,8);
    }
    a.rod([-.089,.068,.010],[.090,.068,.010],.016,ebony,.016,10);
    a.rod([-.091,0,0],[.091,0,0],.029,edge,.029,12);
    keyHooks(a,prizeHand.key,chapterKeyLength.gamesroom,prizeHand.roll,brass);
  }));
  k.part('keyImpression',()=>onStand(a,prizeHand,()=>keyContact(a,prizeHand.key,chapterKeyLength.gamesroom,prizeHand.roll,.052,'#47243c',true)));
  k.part('reward-key',()=>onStand(a,prizeHand,()=>drawWardKey(a,prizeHand.key,chapterKeyLength.gamesroom,prizeHand.roll)));
}

function medal(a:Builder,x:number,z:number,r:number,body:string,inset:string){
  a.cyl(x,1.598,z,r,r+.004,.028,brass,20);a.cyl(x,1.618,z,r-.014,r-.014,.017,body,20);
  a.mesh(new a.T.RingGeometry(r*.73,r*.80,20),inset,x,1.628,z,-Math.PI/2);
}

function controls(k:Craft){
  const a=k.a;
  k.part('support',()=>{
    const [x,,z]=rewindPoint;
    medal(a,x,z,.167,ebony,edge);
    a.cyl(x,1.68,z,.032,.045,.104,brass,14);
    for(const lx of [-.093,.093])a.box(x+lx,1.59,1.104,.091,.029,.101,ebony);
    for(let i=0;i<8;i++){
      const theta=1.06*Math.PI+i*.14;
      a.box(x+Math.cos(theta)*.135,1.63,z+Math.sin(theta)*.135,.009,.005,.037,edge,0,-theta+Math.PI/2);
    }
  });
  k.part('rewind',()=>{
    const [x,,z]=rewindPoint;
    a.rod([x-.085,1.737,z],[x+.085,1.737,z],.024,edge,.024,10);
    for(const s of [-1,1])a.torus(x+s*.087,1.738,z,.045,.010,edge,-Math.PI/2);
  });
  for(let i=0;i<2;i++)k.part('beat'+i,()=>{
    const x=rewindPoint[0]+(i?1:-1)*.093;
    a.cyl(x,1.634,1.104,.042,.044,.046,brass,12);a.ball(x,1.657,1.104,.036,.022,.036,i?darkPiece:ivory,12);
    a.mesh(new a.T.RingGeometry(.024,.029,16),i?tokenBase:brass,x,1.671,1.104,-Math.PI/2);
  });
  k.part('lossFlag',()=>{
    const x=rewindPoint[0],z=rewindPoint[2]-.209;
    a.box(x,1.673,z,.165,.119,.033,wine);
    a.rod([x-.041,1.647,z+.021],[x+.040,1.698,z+.021],.008,ivory);
    a.rod([x-.041,1.698,z+.021],[x+.040,1.647,z+.021],.008,ivory);
  });
  k.part('drawFlag',()=>{
    const x=rewindPoint[0],z=rewindPoint[2]-.209;a.box(x,1.673,z,.165,.119,.034,ink);
    for(const y of [1.658,1.689])a.box(x,y,z+.021,.087,.011,.008,edge);
  });
}

function playerChip(a:Builder,at:XYZ,white:boolean,crown=false){
  const [x,y,z]=at,body=white?ivory:darkPiece,ring=white?brass:tokenBase;
  if(crown){
    a.lathe(x,y+.049,z,[[0,0],[.088,0],[.095,.008],[.087,.017],[.089,.029],[.082,.043],[.069,.046],[0,.044]],body,20);
    a.cyl(x,y+.077,z,.089,.089,.009,ring,20);
    const circlet=new a.T.Shape();
    for(let j=0;j<10;j++){
      const t=tau*j/10-Math.PI/2,r=j%2?.026:.055;
      if(j===0)circlet.moveTo(r*Math.cos(t),r*Math.sin(t));else circlet.lineTo(r*Math.cos(t),r*Math.sin(t));
    }
    circlet.closePath();a.mesh(new a.T.ShapeGeometry(circlet),white?brass:edge,x,y+.095,z,-Math.PI/2);
    return;
  }
  a.lathe(x,y+.004,z,[[0,0],[.079,0],[.092,.005],[.103,.015],[.102,.022],[.094,.026],[.102,.035],[.101,.043],[.091,.051],[.075,.054],[.068,.05],[.067,.042],[.057,.040],[0,.040]],body,22);
  a.mesh(new a.T.RingGeometry(.075,.080,24),ring,x,y+.057,z,-Math.PI/2);
  a.mesh(new a.T.RingGeometry(.045,.050,20),ring,x,y+.049,z,-Math.PI/2);
}

export const pieceRest=(piece:number)=>boardSquare(initialSquare(piece));
function men(k:Craft){
  const a=k.a;
  for(let i=0;i<24;i++){
    const point=pieceRest(i);
    k.part('man'+i+':disc',()=>playerChip(a,point,i<12));
    k.part('man'+i+':crown',()=>playerChip(a,point,i<12,true));
  }
  for(let i=0;i<64;i++){
    if(((i%8)+Math.floor(i/8))%2)continue;
    k.part('socket'+i,()=>{
      const [x,y,z]=boardSquare(i);
      a.mesh(new a.T.RingGeometry(.039,.055,20),signal,x,y+.008,z,-Math.PI/2);
      a.box(x,y+.009,z,.023,.004,.023,ivory,0,Math.PI/4);
    });
  }
  k.part('selection',()=>{
    const [x,y,z]=pieceRest(0);
    a.mesh(new a.T.RingGeometry(.103,.116,28),signal,x,y+.009,z,-Math.PI/2);
  });
}

function stationaryArm(a:Builder){
  const upper:XYZ=[.382,2.329,-1.018],elbow:XYZ=[.654,1.995,-.952],hand:XYZ=[.586,1.826,-.706];
  a.ball(...upper,.116,.132,.116,suitDark,14);a.rod(upper,elbow,.104,suit,.074,13);
  for(const phase of [-.37,.40]){
    const d=.067*Math.cos(phase),z=.076*Math.sin(phase);
    ribbon(a,[[upper[0]+d,upper[1]-.038,upper[2]+.046+z],[.502+d,2.172,-.966+z],[elbow[0]+d*.7,elbow[1]+.032,elbow[2]+z]],.006,brass,6);
  }

  a.ball(...elbow,.087,.080,.078,brass,12);a.rod(elbow,hand,.072,suit,.044,12);
  a.cyl(.585,1.847,-.724,.050,.055,.063,shirt,12,-.64);
  a.ball(...hand,.066,.040,.075,enamel,12);
  for(let i=0;i<4;i++)a.rod([.550+i*.023,1.819,-.669],[.537+i*.023,1.781,-.619-.006*i],.010,enamel,.008,7);
}

function crankwork(k:Craft){
  const a=k.a;
  k.part('support',()=>{
    a.box(1.224,1.601,-.629,.423,.046,.605,ebony);
    for(const z of [-.815,-.477]){
      a.box(1.23,1.724,z,.266,.266,.041,brass);
      a.cyl(1.23,1.77,z,.128,.128,.049,suitDark,16,Math.PI/2);
      a.cyl(1.23,1.77,z,.068,.068,.054,edge,14,Math.PI/2);
    }
    a.rod([1.23,1.77,-.902],[1.23,1.77,-.358],.024,steel,.024,12);
    for(const x of [1.050,1.416])for(const z of [-.875,-.379]){
      a.cyl(x,1.71,z,.014,.023,.207,brass,8);
      a.ball(x,1.827,z,.022,.032,.022,edge,8);
    }
    for(const z of [-.873,-.377])a.rod([1.048,1.803,z],[1.416,1.803,z],.013,brass);
    a.box(1.391,1.846,-.638,.057,.033,.267,brass);
    for(let i=0;i<9;i++){
      const z=-.749+i*.026;
      a.rod([1.378,1.855,z],[1.278+i*.003,1.881,z],.004,steel,.003,6);
    }
    a.rod([1.39,1.783,-.49],[1.37,1.813,-.600],.011,steel);
    a.rod([1.37,1.812,-.600],[1.309,1.867,-.62],.011,steel);
  });
  k.part('drum',()=>{
    const [x,y,z]=gearCentre;
    a.rod([x,y,z-.13],[x,y,z+.13],.108,brass,.108,20);
    for(let lane=0;lane<5;lane++){
      const dz=(lane-2)*.044;
      a.torus(x,y,z+dz+.019,.110,.003,edge);
      for(let notch=0;notch<11;notch++){
        if((notch*13+lane*7)%8<3)continue;
        const theta=notch*tau/11;
        a.box(x+Math.sin(theta)*.108,y+Math.cos(theta)*.108,z+dz,.026,.006,.018,ink,0,0,-theta);
      }
    }
  });
  k.part('escapement',()=>{
    const x=gearCentre[0],y=gearCentre[1],z=-.370;
    a.cyl(x,y,z,.082,.082,.019,brass,16,Math.PI/2);
    a.torus(x,y,z+.012,.067,.007,edge);a.cyl(x,y,z+.020,.02,.02,.024,steel,12,Math.PI/2);
    for(let i=0;i<12;i++){const t=i*tau/12;a.box(x+Math.sin(t)*.082,y+Math.cos(t)*.082,z,.025,.027,.014,edge,0,0,-t);}
  });

}

function articulatedArm(k:Craft){
  const a=k.a;
  k.part('upperArm',()=>{
    a.rod([0,.04,0],[0,.84,0],.085,suit,.069,14);a.rod([0,.015,0],[0,.105,0],.088,brass,.086,12);
    a.lathe(0,.08,0,[[.079,0],[.100,.035],[.112,.118],[.106,.191],[.087,.239],[.076,.258]],suitDark,14);
    for(let i=0;i<6;i++){
      const t=i*tau/6,s=Math.sin(t),c=Math.cos(t);
      ribbon(a,[[.084*s,.108,.084*c],[.107*s,.168,.107*c],[.112*s,.219,.112*c],[.094*s,.302,.094*c]],.006,i%2?edge:suit,6);
    }

    a.rod([-.045,.32,.059],[-.037,.78,.051],.010,brass,.010,7);
    a.rod([0,.836,0],[0,.955,0],.075,brass,.055,12);
  });
  k.part('elbow',()=>{
    a.ball(0,0,0,.076,.076,.076,steel,12);a.cyl(0,0,0,.082,.082,.132,brass,14,0,0,Math.PI/2);
    a.cyl(-.076,0,0,.043,.043,.026,steel,10,0,0,Math.PI/2);
  });
  k.part('lowerSleeve',()=>{
    a.rod([0,0,0],[0,.91,0],.067,suitDark,.042,12);
    a.rod([0,.075,0],[0,.12,0],.069,brass,.067,10);
    for(const side of [-1,1])a.rod([side*.034,.23,.054],[side*.026,.80,.044],.005,brass,.004,6);
    a.rod([0,.87,0],[0,.994,0],.052,brass,.051,12);
  });
  k.part('armPiston',()=>{
    a.rod([0,0,0],[0,1,0],.033,steel,.025,12);
    a.rod([.036,.04,0],[.034,.94,0],.008,edge,.007,8);
    a.rod([-.033,0,0],[-.027,.95,0],.009,brass,.007,8);
  });
  k.part('hand',()=>{
    a.ball(-.018,.12,-.027,.074,.065,.088,enamel,14);
    a.cyl(-.022,.148,-.073,.054,.060,.042,shirt,12,1.05);
    a.ball(-.020,.145,-.083,.044,.043,.045,brass,11);
    a.rod([.039,.117,-.033],[.069,.081,-.021],.02,enamel,.015,8);
    a.rod([.069,.081,-.021],[.051,.046,-.001],.014,enamel,.01,8);
  });
  for(let i=0;i<fingerRoots.length;i++)k.part(fingerParts[i],()=>{
    const p0=fingerRoots[i],x=p0[0],extension=[.016,.039,.046,.010][i];
    const p1:XYZ=[x-.001,.086,.059],p2:XYZ=[x-.002,.037-extension*.4,.054+extension*.29];
    const tip:XYZ=[p2[0]+.002,p2[1]-.013,p2[2]-.003];
    a.rod(p0,p1,.016,enamel,.014,8);a.ball(...p1,.014,.014,.014,brass,8);
    a.rod(p1,p2,.013,enamel,.010,8);a.rod(p2,tip,.010,enamel,.008,8);
    a.ball(...tip,.008,.009,.008,enamel,8);
    a.ball(p2[0],p2[1]-.004,p2[2]+.007,.006,.009,.003,edge,8);
  });
}

function liftMechanism(k:Craft){
  const a=k.a;
  for(const pair of scissors)for(const [side,name] of pair.entries())k.part(name,()=>{
    a.rod([0,0,0],[0,1,0],.019,side?brass:steel,.019,8);
    for(const y of [.02,.50,.98])a.rod([0,y-.008,0],[0,y+.008,0],.027,edge,.027,8);
  });
  k.part('jackSpring',()=>{
    const points=Array.from({length:119},(_,i)=>{
      const h=i/118,t=h*tau*8.5;
      return new a.T.Vector3(.073*Math.cos(t),h,.073*Math.sin(t));
    });
    const coil=new a.T.TubeGeometry(new a.T.CatmullRomCurve3(points),118,.008,6,false);
    a.mesh(coil,steel);
  });
}

const bellEuler=new Euler(),bellSwing=new Matrix4(),bellFrame=new Matrix4(),bellPin=new Vector3(),bellOffset=new Vector3();
export function poseHarlequinBells(p:Pose,head:Matrix4,attention:number,nod:number,fling=0,beat=0){
  const elapsed=p.act?Math.min(1,p.act.t/Math.max(.01,p.act.duration??.36)):1;
  const force=(.07+.24*attention)*Math.sin(Math.PI*elapsed)+.14*Math.sin(Math.PI*nod)+fling;
  for(let i=0;i<jesterBellAnchors.length;i++){
    const [x,y,z]=jesterBellAnchors[i],phase=elapsed*tau*2.24+nod*4+i*.69+beat*17;
    bellSwing.makeRotationFromEuler(bellEuler.set(force*.51*Math.cos(phase),0,force*Math.sin(phase)));
    bellPin.set(x,y,z-automatonSetback);bellOffset.copy(bellPin).applyMatrix4(bellSwing).multiplyScalar(-1).add(bellPin);
    bellSwing.setPosition(bellOffset);bellFrame.multiplyMatrices(head,bellSwing);p.matrix('headBell'+i,bellFrame);
  }
}

export function buildParlourBoard(k:Craft){
  const a=k.a;makeSurfaces(a);jesterSurfaces(a);
  const performer:XYZ=[0,0,-automatonSetback];
  k.part('support',()=>{table(a);place(a,performer,0,()=>buildJesterPlinth(a));});
  k.part('torso',()=>{
    place(a,performer,0,()=>buildJesterTorso(a));
    a.ball(...shoulder,.128,.135,.128,suit,16);
    a.cyl(shoulder[0]-.045,shoulder[1],shoulder[2],.119,.119,.092,brass,16,0,0,Math.PI/2);
  });
  k.part('offArm',()=>place(a,performer,0,()=>stationaryArm(a)));
  buildBoardRows(k);buildMaskRack(k);liftMechanism(k);
  k.part('head',()=>place(a,performer,0,()=>buildJesterHead(a)));
  k.part('chin',()=>place(a,performer,0,()=>buildJesterJaw(a)));
  k.part('irises',()=>place(a,performer,0,()=>buildJesterIrises(a)));
  for(let i=0;i<jesterBellAnchors.length;i++)k.part('headBell'+i,()=>place(a,performer,0,()=>buildJesterBell(a,i)));
  drawer(k);controls(k);crankwork(k);articulatedArm(k);men(k);
}
