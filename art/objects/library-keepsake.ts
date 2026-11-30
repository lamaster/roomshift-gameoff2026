import {Matrix4} from 'three';
import type {Builder} from '../../src/geometry';
import type {Craft,Pose,XYZ} from '../../src/objects/types';
import {finish} from '../era-craft';
import {chapterKeyLength,drawWardKey} from './ward-key';

export const liftX=1.215;
export const loadingY=.548;
const displayY=1.72,caseWidth=.752,caseHeight=.422,hingeX=liftX-caseWidth/2+.016;
const feed=.382,extension=.410,keyZ=.121;
const keyRest:XYZ=[liftX+.009,loadingY+.013,keyZ];
export const presentedKey:XYZ=[keyRest[0],displayY+.013,keyZ+feed+extension];
export const readingLamp:XYZ=[1.560,displayY+.277,1.009];
const brass='libraryGold',bronze='libraryBronze',steel='librarySteel';
const board='libraryCaseLeather',lining='libraryVelvet',ebon='libraryShadow';

function tooling(a:Builder){
  finish(a,board,'#662e41',.08,.52,.08);
  const velvet=a.canvasMat(lining,192,96,(c,w,h)=>{
    c.fillStyle='#3a2037';c.fillRect(0,0,w,h);
    let seed=71;
    for(let i=0;i<3800;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const x=seed%w,y=(seed>>>13)%h;
      c.fillStyle=i%3===0?'#583149':'#281d30';
      c.fillRect(x,y,1+((seed>>>8)%2),1);
    }
  },{roughness:.96,metalness:.015});
  velvet.userData.glow=.074;
}

function pocket(a:Builder){
  a.box(liftX,loadingY,-.05,.790,.508,.099,ebon);
  for(const side of [-1,1]){
    a.box(liftX+side*.396,loadingY,.041,.033,.542,.19,bronze);
    a.box(liftX,loadingY+side*.256,.041,.759,.028,.19,bronze);
  }
}

function shade(a:Builder){
  const [x,y,z]=readingLamp;
  a.box(1.562,y+.206,.293,.100,.191,.065,'walnut');
  a.cyl(1.562,y+.208,.337,.062,.062,.027,bronze,12,Math.PI/2);
  a.rod([1.562,y+.208,.340],[1.562,y+.208,z-.14],.017,brass,.017,9);
  a.rod([1.562,y+.208,z-.14],[x,y+.128,z],.017,brass,.017,9);
  a.rod([x,y+.128,z],[x,y+.078,z],.024,bronze,.024,10);
  a.lathe(x,y-.016,z,[[.102,0],[.106,.014],[.094,.03],[.070,.069],[.036,.094],[.024,.098]],bronze,14);
  a.cyl(x,y-.012,z,.099,.097,.008,brass,14);
  a.ball(x,y-.021,z,.052,.031,.052,'lampglass',10);
}

function presentationBed(a:Builder){
  const x=liftX,y=loadingY-caseHeight/2-.014;
  a.box(x,y,.013,.776,.036,.254,'walnut');
  a.box(x,y,.149,.787,.039,.032,bronze);
  for(const s of [-1,1]){
    a.rod([x+s*.288,y-.057,-.171],[x+s*.288,y-.057,.101],.013,steel,.013,7);
    a.ball(x+s*.344,y,.165,.014,.014,.007,brass,7);
  }
}

function caseBack(a:Builder){
  const x=liftX,y=loadingY;
  a.box(x,y,0,caseWidth,caseHeight,.046,board);
  a.box(x,y,.034,caseWidth-.023,caseHeight-.029,.039,'libraryPageEdges');
  a.box(x,y,.057,caseWidth-.057,caseHeight-.061,.018,bronze);
  a.box(x,y,.073,caseWidth-.076,caseHeight-.073,.020,lining);
  for(const s of [-1,1]){
    a.box(x,y+s*(caseHeight/2-.024),.087,caseWidth-.020,.026,.101,'libraryPageEdges');
    a.box(x+s*(caseWidth/2-.020),y,.085,.025,caseHeight-.059,.101,'libraryPageEdges');
    a.box(x,y+s*(caseHeight/2-.031),.138,caseWidth-.035,.011,.005,brass);
  }
  for(const dx of [-.128,.103]){
    a.rod([x+dx,y-.024,.084],[x+dx,y-.011,.119],.008,bronze,.008,7);
    a.ball(x+dx,y-.006,.121,.012,.007,.009,brass,7);
  }
}

function cover(a:Builder){
  const x=liftX,y=loadingY;
  a.box(x,y,.161,caseWidth,caseHeight,.036,board);
  for(const s of [-1,1]){
    a.box(x,y+s*(caseHeight/2-.034),.182,caseWidth-.068,.007,.005,brass);
    a.box(x+s*(caseWidth/2-.034),y,.182,.007,caseHeight-.068,.005,brass);
    a.cyl(hingeX,y+s*.126,.159,.014,.014,.079,bronze,9);
  }
  a.box(x,y,.140,caseWidth-.048,caseHeight-.050,.009,lining);
  a.torus(x,y,.186,.048,.006,brass);
  for(const s of [-1,1])a.rod([x+s*.071,y,.185],[x+s*.133,y,.185],.005,brass,.003,6);
  a.box(x+caseWidth/2-.038,y,.189,.046,.072,.013,bronze);
}

export function buildKeepsake(k:Craft){
  const a=k.a;
  tooling(a);
  k.part('deliveryPocket',()=>{pocket(a);shade(a);});
  k.part('deliveryShutter',()=>{
    for(let i=-3;i<=3;i++)a.box(liftX,loadingY+i*.064,.156,.751,.061,.043,'walnut');
    a.box(liftX,loadingY+.018,.180,.077,.051,.013,bronze);
    a.ball(liftX,loadingY+.018,.194,.016,.016,.013,brass,8);
  });
  k.part('deliveryRails',()=>{
    for(const sign of [-1,1])a.rod([liftX+sign*.288,loadingY-.281,.010],[liftX+sign*.288,loadingY-.281,.452],.021,steel,.021,9);
  });
  k.part('folioBed',()=>presentationBed(a));
  k.part('folioCase',()=>caseBack(a));
  k.part('folioCover',()=>cover(a));
  k.part('reward-key',()=>drawWardKey(a,keyRest,chapterKeyLength.library,-.045));
}

function smooth(from:number,to:number,time:number){
  const v=Math.max(0,Math.min(1,(time-from)/(to-from)));
  return v*v*(3-2*v);
}

const motion=new Matrix4(),hinge=new Matrix4();
export function keepsakeLift(p:Pose,workingHeight:number){
  const t=p.phase;
  const arrive=smooth(0,.235,t),load=smooth(.231,.475,t),rise=smooth(.47,.76,t);
  const push=smooth(.715,.881,t),opened=smooth(.817,.989,t);
  const yShift=(displayY-loadingY)*rise,zShift=feed*load+extension*push-.056*(1-load);
  const seen=t>.029;
  p.shift('deliveryShutter',0,.493*(smooth(.055,.239,t)-smooth(.47,.686,t)),0);
  p.visible('folioCase',seen);p.visible('folioBed',seen);p.visible('folioCover',seen);
  p.visible('reward-key',t>.822&&!p.keyTaken);p.visible('deliveryRails',seen);
  p.shift('deliveryRails',0,yShift,.100*load+.45*extension*push);
  p.shift('folioBed',0,yShift,zShift);p.shift('folioCase',0,yShift,zShift);
  p.shift('reward-key',0,yShift,zShift);
  const angle=-2.42*opened;
  motion.makeTranslation(hingeX,loadingY+yShift,.159+zShift)
    .multiply(hinge.makeRotationY(angle)).multiply(hinge.makeTranslation(-hingeX,-loadingY,-.159));
  p.matrix('folioCover',motion);
  return workingHeight+(loadingY-workingHeight)*arrive+yShift;
}
