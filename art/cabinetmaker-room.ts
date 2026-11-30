import type {Builder} from '../src/geometry';
import {panel,place,ribbon,solid,type Point2,type Point3} from './era-craft';
import {alongWall,cabinetTimber as t,rosePaper} from './joinery-finish';

export const cabinetmakerSurfaces=rosePaper;
const floor=-4.796;

function moulding(a:Builder,x:number,y:number,z:number,w:number,h:number,d:number,wood:string){
  a.box(x,y,z,w,h,d,wood);
  a.box(x,y+h*.35,z+.011,w+.026,h*.24,d+.035,t.oak);
}
function fireplace(a:Builder){
  a.box(0,.052,.057,3.79,.105,1.17,t.iron);
  a.box(0,.129,.053,3.73,.066,1.115,t.marble);
  a.box(0,.156,-.004,3.56,.034,.978,t.dark);
  a.box(0,1.11,-.307,3.38,1.99,.48,t.walnut);
  a.box(0,.86,-.012,1.91,1.36,.11,t.shadow);
  const inner:Point2[]=[[-.94,.16],[-.94,.82]];
  for(let i=0;i<=16;i++){const angle=Math.PI-i*Math.PI/16;inner.push([.94*Math.cos(angle),.87+.67*Math.sin(angle)]);}
  inner.push([.94,.16]);
  solid(a,[[-1.58,.16],[-1.58,1.80],[1.58,1.80],[1.58,.16],...inner.slice().reverse()],.032,.116,t.marble);
  for(const [r,yr,depth,radius,mat] of [[.97,.70,.164,.029,t.dark],[.929,.665,.156,.026,t.brass],[1.053,.775,.147,.021,t.oak]] as const){
    const ring:Point3[]=[[-r,.20,depth],[-r,.87,depth]];
    for(let i=1;i<=20;i++){const angle=Math.PI-i*Math.PI/20;ring.push([r*Math.cos(angle),.87+yr*Math.sin(angle),depth]);}
    ring.push([r,.20,depth]);ribbon(a,ring,radius,mat,8);
  }
  for(const sign of [-1,1]){
    const x=sign*1.30;
    a.box(x,.98,.143,.33,1.53,.12,t.marble);
    a.box(x,.271,.171,.48,.20,.21,t.dark);
    a.box(x,.389,.196,.43,.071,.24,t.marble);
    a.lathe(x,.417,.224,[[.133,0],[.154,.045],[.133,.118],[.104,.16],[.106,1.00],[.146,1.085],[.132,1.16],[.163,1.21]],t.walnut,12);
    for(const h of [.508,1.439,1.55])a.cyl(x,h,.224,.143,.143,.027,t.brass,14);
    a.box(x,1.70,.189,.49,.157,.25,t.marble);
    solid(a,[[x-.17,1.70],[x+.17,1.70],[x+.23,1.86],[x+.17,1.92],[x-.17,1.92],[x-.23,1.86]],.121,.162,t.rose);
    for(const dx of [-.11,0,.11])a.ball(x+dx,1.823,.288,.022,.055,.014,t.oak,7);
  }
  for(const [y,w,h,z,d,m] of [[1.915,3.62,.141,.059,.64,t.walnut],[2.006,3.70,.050,.069,.69,t.oak],
    [2.088,3.86,.113,.084,.77,t.marble],[2.162,3.77,.035,.080,.716,t.bone]] as const)a.box(0,y,z,w,h,d,m);
  for(let i=0;i<6;i++){const x=(i-2.5)*.235;a.rod([x,.189,.023],[x,.603,.215],.024,t.iron,.021,8);}
  for(const h of [.257,.480])a.rod([-.738,h,.196],[.738,h,.196],.028,t.iron,.028,8);
  for(const sign of [-1,1]){
    const x=.781*sign;a.lathe(x,.171,.244,[[.068,0],[.078,.052],[.044,.115],[.032,.374],[.062,.401]],t.iron,10);
    a.ball(x,.606,.244,.066,.069,.066,t.brass,10);
  }
  for(const [x,y] of [[-.54,.279],[-.225,.336],[.229,.279],[.535,.336]]){
    a.rod([x-.168,y+.017,.018],[x+.151,y,.119],.093,t.dark,.063,7);
    a.ball(x+.036,y+.064,.108,.091,.032,.059,t.ember,7);
  }
  for(const [x,h] of [[-.475,.36],[-.174,.46],[.335,.31]]){
    a.mesh(new a.T.ConeGeometry(.092,h,6),t.ember,x,.39+h*.30,.072,.10,0,x*.46);
    a.mesh(new a.T.ConeGeometry(.059,h*.80,6),'candle',x+.036,.385+h*.25,.092,.08,0,x*.40);
  }
}
function sconces(a:Builder){
  for(const [x,y,z,angle] of [[-.13,-1.43,-4.52,0],[-4.50,-1.49,-1.58,Math.PI/2]] as const){
    place(a,[x,y,z],angle,()=>{
      a.ball(0,0,.009,.17,.258,.046,t.brass,12);
      a.ball(0,0,.047,.126,.202,.040,t.rose,10);
      ribbon(a,[[0,-.115,.089],[0,-.117,.21],[0,-.045,.346],[0,.09,.385]],.030,t.brass,9);
      a.lathe(0,.07,.385,[[.053,0],[.156,.032],[.158,.071],[.09,.113],[.075,.164]],t.brass,13);
      a.lathe(0,.206,.385,[[.056,0],[.153,.060],[.165,.146],[.135,.226],[.087,.286],[.092,.322]],'lampglass',12);
      a.torus(0,.528,.385,.085,.01,t.brass,Math.PI/2);
    });
  }
}
function workbench(a:Builder){
  const height=1.14;
  for(const x of [-1.15,1.15])for(const z of [-.42,.42]){
    a.lathe(x,.035,z,[[.100,0],[.117,.044],[.101,.103],[.068,.213],[.079,.683],[.122,.787],[.125,.877],[.103,.988]],t.walnut,10);
    a.box(x,.845,z,.217,.336,.217,t.walnut);
  }
  for(const z of [-.42,.42]){
    a.box(0,.39,z,2.24,.105,.086,t.walnut);
    a.box(0,.950,z,2.42,.253,.096,t.rose);
  }
  a.box(0,height,0,2.68,.16,1.19,t.oak);
  a.box(0,height-.055,0,2.70,.064,1.21,t.walnut);
  for(let i=0;i<7;i++){const x=-1.07+i*.265;a.box(x,height+.081,.403,.069,.004,.062,t.shadow);}
  a.box(-.725,1.005,.669,.62,.233,.18,t.burr);
  for(const x of [-.895,-.57])a.rod([x,1.012,.648],[x,1.012,.843],.043,t.iron,.041,9);
  a.rod([-.731,.791,.844],[-.731,1.204,.844],.022,t.oak,.022,9);
  for(const y of [.784,1.213])a.ball(-.731,y,.844,.038,.041,.038,t.brass,8);
  place(a,[-.58,1.225,-.055],-.34,()=>{
    solid(a,[[-.30,0],[.24,0],[.31,.028],[.28,.087],[-.21,.118],[-.31,.061]],-.102,.204,t.rose);
    a.box(.06,.146,0,.156,.199,.101,t.iron,0,0,-.37);
    a.ball(-.180,.186,0,.055,.084,.051,t.walnut,9);a.rod([-.18,.068,0],[-.18,.157,0],.026,t.brass,.022,8);
  });
  for(let i=0;i<5;i++){
    place(a,[.142,.0165*i+1.226,.11],i*.16-.36,()=>a.box(.12,0,0,.59,.016,.145,[t.walnut,t.oak,t.rose,t.burr,t.bone][i]));
  }
  a.lathe(.88,1.226,-.318,[[.10,0],[.143,.031],[.141,.192],[.113,.215],[.150,.240],[.153,.26]],t.iron,12);
  a.rod([.879,1.449,-.316],[.985,1.76,-.36],.018,t.oak,.022,7);
  for(const [x,angle] of [[-.18,.3],[.05,-.08]]){
    place(a,[x,1.252,-.24],angle,()=>{a.box(0,0,0,.30,.019,.057,t.iron);a.rod([-.16,.0,0],[-.32,.0,0],.029,t.walnut,.04,9);});
  }
}
function firesideChair(a:Builder){
  for(const x of [-.342,.342])for(const z of [-.314,.314]){
    a.rod([x*1.16,.015,z*1.17],[x,.78,z],.045,t.walnut,.066,9);
    a.cyl(x*1.16,.044,z*1.17,.051,.053,.069,t.brass,9);
  }
  a.box(0,.766,0,.919,.127,.872,t.walnut);
  a.ball(0,.834,0,.467,.096,.444,t.velvet,14);
  for(const x of [-.408,.408]){
    a.rod([x,.79,-.334],[x*.91,1.494,-.433],.046,t.walnut,.046,9);
    a.rod([x,.83,.25],[x,1.08,.25],.035,t.walnut,.040,9);
    a.rod([x,1.08,.32],[x,1.15,-.37],.048,t.oak,.048,9);
    a.ball(x,1.08,.31,.071,.056,.088,t.burr,8);
  }
  solid(a,[[-.425,.983],[-.411,1.395],[-.346,1.551],[-.118,1.605],[0,1.68],[.118,1.605],[.346,1.551],[.411,1.395],[.425,.983]],-.472,.077,t.burr);
  a.ball(0,1.31,-.367,.363,.263,.079,t.velvet,14);
  for(const x of [-.174,0,.174])a.ball(x,1.327,-.295,.016,.016,.011,t.brass,8);
}
export function buildCabinetmaker(a:Builder){
  place(a,[-2.40,floor,-4.34],0,()=>fireplace(a));
  for(const side of ['north','west'] as const){
    const end=side==='north'?4.09:3.17,mid=end/2;
    alongWall(a,side,mid,0,-.045,()=>{
      a.box(0,-1.24,0,end,3.53,.174,t.walnut);
      for(const y of [-2.92,.448,.522])moulding(a,0,y,.103,end+.055,.073,.109,t.dark);
      const sign=side==='north'?1:-1;
      for(const u of [.105,end-.116]){
        const x=(u-mid)*sign;
        a.box(x,-1.24,.106,.186,3.37,.105,t.rose);
        a.box(x,-1.24,.172,.087,3.18,.032,t.oak);
      }
      for(let i=0;i<Math.floor(end/.23);i++){
        const x=(-end/2+.136+i*.23);
        const global=cornerCoordinate(a,side,mid,x);
        if(!a.grid.onCut(global,.063))a.box(x,.391,.120,.097,.074,.094,t.oak);
      }
    });
  }
  alongWall(a,'north',2.22,-.656,.119,()=>{
    a.box(0,0,0,2.43,1.835,.104,t.dark);
    a.box(0,0,.056,2.348,1.756,.024,t.oak);
    a.box(0,0,.078,2.286,1.698,.039,t.burr);
    panel(a,0,0,.099,2.256,1.664,t.bird);
  });
  sconces(a);
  place(a,[3.06,floor,3.63],Math.PI,()=>workbench(a));
  place(a,[1.46,floor,-3.42],.44,()=>firesideChair(a));
  place(a,[3.37,floor,-1.77],2.04,()=>firesideChair(a));
  a.mesh(new a.T.PlaneGeometry(2.91,3.25),'rug',.13,floor+.014,-1.48,-Math.PI/2);
  place(a,[1.85,floor,-1.84],0,()=>{
    a.lathe(0,0,0,[[.255,.035],[.278,.058],[.156,.116],[.074,.165],[.073,.689],[.127,.758],[.314,.798],[.341,.86]],t.burr,16);
    a.cyl(0,.864,0,.473,.453,.084,t.walnut,20);
    a.box(-.079,.940,.071,.319,.049,.226,t.rose,0,-.28);
    a.lathe(.175,.907,-.116,[[.059,.0],[.068,.015],[.044,.064],[.050,.101]],t.brass,12);
  });
  const top=a.grid.halfExtent-.38;
  for(const edge of [-3.50,-1.17,1.17,3.50])a.box(edge,top,0,.16,.156,9.04,t.walnut);
  for(const edge of [-3.47,-1.13,1.14,3.48])a.box(0,top-.051,edge,9.04,.091,.128,t.burr);
  a.lathe(.82,1.52,.76,[[.09,0],[.19,.07],[.177,.119],[.072,.175],[.077,.373],[.122,.48],[.069,.544]],t.brass,16);
  a.rod([.82,2.055,.76],[.82,4.632,.76],.027,t.dark,.035,9);
  for(let i=0;i<4;i++){
    const angle=.37+i*Math.PI/2,dx=Math.cos(angle),dz=Math.sin(angle),x=.82+.46*dx,z=.76+.46*dz;
    ribbon(a,[[.82,1.68,.76],[.82+dx*.27,1.58,.76+dz*.27],[x,1.62,z],[x,1.77,z]],.025,t.brass,8);
    a.lathe(x,1.73,z,[[.042,0],[.096,.021],[.105,.041],[.056,.073]],t.brass,11);
    a.ball(x,1.884,z,.084,.111,.084,'lampglass',10);
  }
}
function cornerCoordinate(a:Builder,side:'north'|'west',mid:number,x:number){
  return -a.grid.halfExtent+.24+mid+(side==='north'?x:-x);
}
