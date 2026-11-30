import {Matrix4,MathUtils} from 'three';
import type {Builder} from '../../src/geometry';
import type {HouseObject,XYZ} from '../../src/objects/types';
import {finish,place,tau} from '../era-craft';
import {chapterKeyLength,drawWardKey} from './ward-key';
import {bedY,columns,rows,printingSorts,sortCentre,sortPitch,typeControls,printHint,printSolved,printValid,slideType,type PrintingSort} from './type-form-layout';

const halfWidth=columns*sortPitch/2,halfDepth=rows*sortPitch/2;
const chamberX=.52,pocketWidth=.635,pocketDepth=.205,keyPosition:XYZ=[chamberX,bedY-.040,0];
const pullLength=.93;
const iron='printBlack',steel='printSteel',lead='printLead',shadow='printCutSteel',copper='formCopper',edge='formBrassEdge',dark='formInk',baize='formBaize';
const oak='printBenchWood',walnut='printWalnut',boxwood='printBeech',paper='printPaper',wine='printOxblood';

function squaredFrame(a:Builder){
  a.box(0,.067,0,2*halfWidth+.14,.135,2*halfDepth+.13,walnut);
  a.box(0,.138,0,2*halfWidth+.10,.044,2*halfDepth+.10,iron);
  const top=bedY-.014,zEdge=pocketDepth/2,front=(halfDepth+zEdge)/2,frontDepth=halfDepth-zEdge;
  for(const side of [-1,1]){
    a.box(0,.18,side*front,2*halfWidth,.064,frontDepth,'formStone');
    for(const x of [-halfWidth,halfWidth])a.box(x,.112,side*(halfDepth+.018),.092,.088,.068,copper);
  }
  const left=chamberX-pocketWidth/2,right=chamberX+pocketWidth/2;
  a.box((left-halfWidth)/2,.18,0,halfWidth+left,.064,pocketDepth,'formStone');
  a.box((right+halfWidth)/2,.18,0,halfWidth-right,.064,pocketDepth,'formStone');
  a.box(chamberX,bedY-.058,0,pocketWidth,.019,pocketDepth,baize);
  for(let i=1;i<columns;i++){
    const x=-halfWidth+i*sortPitch;
    for(const side of [-1,1])a.box(x,top,side*front,.008,.003,frontDepth,shadow);
    if(x<left||x>right)a.box(x,top,0,.008,.003,pocketDepth,shadow);
  }
  for(let j=1;j<rows;j++)a.box(0,top+.0005,-halfDepth+j*sortPitch,2*halfWidth,.003,.008,shadow);
  for(const side of [-1,1]){
    a.box(0,bedY+.008,side*(halfDepth+.024),2*halfWidth+.11,.083,.063,iron);
    a.box(0,bedY+.055,side*(halfDepth+.024),2*halfWidth+.10,.014,.035,steel);
    for(const sideX of [-1,1]){
      const x=sideX*(halfWidth+.015),z=side*(halfDepth+.018);
      a.box(x,bedY+.064,z,.132,.013,.067,'formPewter');
      a.cyl(x,bedY+.074,z,.017,.018,.009,iron,9);
      a.box(x,bedY+.080,z,.019,.002,.003,steel,0,.37);
    }
    const gap=sortPitch/2+.014;
    a.box(halfWidth+.022,bedY+.008,side*(halfDepth+gap)/2,.057,.085,halfDepth-gap,iron);
    a.box(halfWidth+.022,bedY+.054,side*(halfDepth+gap)/2,.045,.016,halfDepth-gap,steel);
  }
  a.box(-halfWidth-.024,bedY+.009,0,.056,.085,2*halfDepth,iron);
  a.box(-halfWidth-.024,bedY+.054,0,.032,.016,2*halfDepth,steel);
  for(const z of [-.042,.042])a.box(chamberX,bedY-.049,z,.39,.018,.009,copper);
}

function sortie(a:Builder){
  const end=halfWidth+pullLength+.13,middle=(end+halfWidth)/2;
  const deck=bedY-.041;
  a.box(middle,deck,0,end-halfWidth,.025,.279,walnut);
  for(const side of [-1,1]){
    const z=side*.152;
    a.rod([halfWidth-.23,.054,z],[end-.15,deck-.008,z],.025,iron,.016,8);
    a.rod([halfWidth-.10,.045,z],[middle-.035,deck-.012,z],.025,iron,.021,8);
    a.box(middle,deck+.026,z,end-halfWidth,.056,.028,copper);
    a.box(middle,deck+.057,z,end-halfWidth,.012,.019,edge);
    a.box(middle,deck+.018,side*.067,end-halfWidth,.013,.018,steel);
  }
  a.box(end,deck+.048,0,.049,.097,.327,iron);
  a.box(end,deck+.10,0,.059,.018,.34,copper);
  for(const x of [halfWidth+.20,halfWidth+.37]){
    for(const side of [-1,1])a.rod([x-.032,deck+.018,side*.048],[x+.015,deck+.018,0],.008,paper,.008,5);
  }
}

function cutStock(a:Builder,sort:PrintingSort,index:number){
  const length=sort.length*sortPitch-.025,half=length/2,depth=sortPitch-.028;
  const stock=sort.id==='typeLine'?lead:index%3===1?oak:index%3===2?'formChestnut':boxwood;
  a.box(0,.032,0,length-.014,.060,depth-.010,iron);
  a.box(0,.071,0,length,.078,depth,stock);
  for(const side of [-1,1]){
    a.box(side*(half-.032),.121,0,.046,.023,depth-.016,sort.id==='typeLine'?copper:'formPewter');
    for(const edgeZ of [-1,1])a.box(side*(half-.038),.133,edgeZ*(depth/2-.033),.053,.004,.008,iron);
  }
  if(sort.id==='typeLine'){
    a.box(0,.116,0,length-.12,.037,depth-.027,iron);
    for(let i=-1;i<=1;i++){
      const x=i*(length-.13)/3,w=(length-.13)/3-.014;
      a.box(x,.137,0,w,.028,depth-.045,lead);
      a.box(x,.153,0,w-.011,.007,depth-.053,dark);
      a.mesh(new a.T.PlaneGeometry(w-.018,depth-.063),'formFleuron',x,.158,0,-Math.PI/2,0,i===0?Math.PI:0);
    }
    a.box(half-.026,.144,0,.045,.032,.175,copper);
    for(const z of [-.085,.085])a.rod([half-.042,.145,z],[half-.087,.176,z],.012,copper,.013,7);
    const cx=half-.152;
    const first=a.parts.length;
    a.torus(0,0,0,.082,.016,edge);
    const matrix=new a.T.Matrix4().makeRotationX(-Math.PI/2).scale(new a.T.Vector3(1.24,.88,1)).setPosition(cx,.179,0);
    for(let i=first;i<a.parts.length;i++)a.parts[i].m.premultiply(matrix);
    for(const z of [-.078,.078])a.rod([half-.095,.176,z],[cx+.023,.179,z*.90],.014,edge,.012,7);
  }else{
    for(const z of [-depth*.28,depth*.28])a.box(0,.111,z,length-.094,.006,.014,walnut);
    for(const side of [-1,1]){
      const cx=side*(half-.093);
      a.box(cx,.112,0,.054,.005,.073,walnut);
      a.box(cx,.117,0,.046,.006,.037,index%2===0?boxwood:'formChestnut');
    }
    for(let j=0;j<(index%3)+1;j++)a.box(-half+.085+j*.024,.114,-depth*.37,.007,.005,.022,copper);
  }
}

function fleuron(c:CanvasRenderingContext2D,w:number,h:number){
  c.fillStyle='#29242a';c.fillRect(0,0,w,h);
  c.translate(w/2,h/2);c.scale(w/100,h/100);
  c.strokeStyle='#c8b9a6';c.fillStyle='#ded2b7';c.lineCap='round';c.lineWidth=2.4;
  for(let i=0;i<4;i++){
    c.save();c.rotate(i*tau/4);
    c.beginPath();c.moveTo(0,-5);c.bezierCurveTo(-12,-17,-8,-31,0,-40);c.bezierCurveTo(8,-30,12,-18,0,-5);c.fill();
    c.beginPath();c.moveTo(3,-15);c.bezierCurveTo(12,-15,16,-33,27,-29);c.bezierCurveTo(36,-26,29,-18,24,-23);c.stroke();
    c.restore();
  }
  c.beginPath();c.arc(0,0,5,0,tau);c.fill();
}
function flatKey(a:Builder){
  const first=a.parts.length;
  drawWardKey(a,[0,0,0],chapterKeyLength.printshop,-.045);
  const mount=new Matrix4().makeRotationX(-Math.PI/2).setPosition(...keyPosition);
  for(let i=first;i<a.parts.length;i++)a.parts[i].m.premultiply(mount);
}

export const printersForm:HouseObject={
  id:'printersform',room:'printshop',revision:'imposing-chase-1',slidingRails:true,latches:true,
  name:['Наборная форма','The printer’s chase'],
  goal:['Освободите строку с медным ушком и вытяните её через прорезь справа.','Clear a passage for the line of type with the copper loop. Draw it through the right-hand opening.'],
  success:['В ложе под строкой лежит ключ.','The recess beneath the line holds the key.'],
  blocked:()=>['Брусок упирается в соседний. Освободите паз.','Another block is in the way. Clear the groove first.'],
  working:['Строка выдвигается, открывая тайник в станине.','The line draws out, uncovering the pocket in the bed.'],
  origin:[2.45,-3.449,-1.458],yaw:Math.PI-.17,
  eye:[.34,3.54,.99],look:[.34,.18,0],width:2.98,height:2.05,
  pickup:{point:keyPosition,radius:.20},completionSeconds:1.62,
  practical:{point:[.26,.85,.23],power:.20,color:[1,.77,.58]},voice:'wood',
  controls:typeControls,isSolved:printSolved,hint:printHint,validValues:printValid,canSet:slideType,
  build({a,part}){
    finish(a,'formStone','#777480',.24,.73,.038);finish(a,copper,'#bf754e',.58,.43,.073);
    finish(a,edge,'#ebb77a',.67,.34,.14);finish(a,'formPewter','#a8a3a5',.47,.47,.063);
    finish(a,'formChestnut','#9d6d50',.08,.65,.048);finish(a,baize,'#613541',.02,.91,.035);
    finish(a,dark,'#37303b',.09,.67);a.canvasMat('formFleuron',104,92,fleuron,{roughness:.57});
    part('support',()=>{squaredFrame(a);sortie(a);});
    printingSorts.forEach((sort,index)=>part(sort.id,()=>place(a,sortCentre(sort),sort.horizontal?0:-Math.PI/2,()=>cutStock(a,sort,index))));
    part('blind',()=>{
      a.box(chamberX,bedY-.015,0,pocketWidth+.012,.019,pocketDepth+.015,'formStone');
      for(const side of [-1,1])a.box(chamberX,bedY-.004,side*(pocketDepth*.48),pocketWidth,.004,.008,steel);
    });
    part('reward-key',()=>flatKey(a));
  },
  pose(p){
    const withdraw=MathUtils.smootherstep(p.phase,.04,.84),release=MathUtils.smootherstep(p.phase,.28,.76);
    p.shift('typeLine',(p.shown('typeLine')-printingSorts[0].start)*sortPitch+withdraw*pullLength,0,0);
    p.shift('blind',release*(pocketWidth+.07),0,0);
    p.visible('reward-key',!p.keyTaken&&p.phase>.20);
  }
};
