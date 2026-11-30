import {ExtrudeGeometry,Matrix4,Path,Shape} from 'three';
import type {Builder} from '../../src/geometry';
import type {XYZ} from '../../src/objects/types';
import {finish,tau} from '../era-craft';

const gold='ward-key-brass',polish='ward-key-polish',patina='ward-key-patina';
export const chapterKeyLength={study:.71,nursery:.52,garden:.62,post:.256,tower:.55,salon:.52,observatory:.52,studio:.52,printshop:.52,anatomy:.52,engine:.52,theatre:.52,coachhouse:.55,joinery:.60,locksmith:.52,library:.56,gamesroom:.52} as const;

function bowContour(path:Path,radiusX:number,radiusY:number,reverse=false){
  const steps=36;
  for(let i=0;i<steps;i++){
    const angle=(reverse?-1:1)*tau*i/steps;
    const lobes=1+.105*Math.cos(4*angle);
    const x=-.331+radiusX*lobes*Math.cos(angle),y=radiusY*lobes*Math.sin(angle);
    if(i===0)path.moveTo(x,y);else path.lineTo(x,y);
  }
  path.closePath();
}

function casting(a:Builder,outline:Shape,thickness:number,bevel:number,material:string){
  const form=new ExtrudeGeometry(outline,{depth:thickness,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:3});
  a.add(form,material,new Matrix4().makeTranslation(0,0,-thickness/2));
}

export function drawWardKey(a:Builder,center:XYZ,length:number,tilt=0){
  finish(a,gold,'#dca64e',.66,.39,.145).userData.spec=.67;
  finish(a,polish,'#f3ce84',.72,.32,.18).userData.spec=.75;
  finish(a,patina,'#885d39',.48,.52,.075).userData.spec=.46;
  const first=a.parts.length;
  const bow=new Shape(),hole=new Path();
  bowContour(bow,.145,.137);bowContour(hole,.096,.088,true);bow.holes.push(hole);
  casting(a,bow,.031,.008,gold);
  a.parts[first].keyOrigin=a.parts[first].m.clone().invert();
  a.rod([-.205,0,0],[-.145,0,0],.052,gold,.046,12);
  a.rod([-.152,0,0],[.477,0,0],.033,gold,.028,12);
  for(const [x,r,width,metal] of [[-.16,.060,.022,polish],[-.124,.047,.020,patina],[-.101,.050,.021,polish],[.236,.039,.021,polish]] as const){
    a.rod([x-width/2,0,0],[x+width/2,0,0],r,metal,r,12);
  }
  const bit=new Shape();
  bit.moveTo(.273,-.010);bit.lineTo(.469,-.010);bit.lineTo(.469,-.125);
  bit.lineTo(.443,-.125);bit.lineTo(.443,-.091);bit.lineTo(.41,-.091);
  bit.lineTo(.41,-.149);bit.lineTo(.371,-.149);bit.lineTo(.371,-.079);
  bit.lineTo(.338,-.079);bit.lineTo(.338,-.126);bit.lineTo(.294,-.126);
  bit.lineTo(.294,-.067);bit.lineTo(.273,-.048);bit.closePath();
  casting(a,bit,.028,.0045,gold);
  a.rod([.46,0,0],[.481,0,0],.034,gold,.032,12);
  a.torus(.481,0,0,.024,.007,polish,0,Math.PI/2);
  a.rod([.4805,0,0],[.482,0,0],.017,patina,.017,12);
  const pose=new Matrix4().makeRotationZ(tilt).scale(new a.T.Vector3(length,length,length)).setPosition(...center);
  for(let i=first;i<a.parts.length;i++)a.parts[i].m.premultiply(pose);
}
