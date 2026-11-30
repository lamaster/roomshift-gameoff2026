import {MathUtils, Matrix4} from 'three';
import type {Builder} from '../../src/geometry';
import type {Craft, Pose, XYZ} from '../../src/objects/types';
import {finish, ribbon, solid, type Point2} from '../era-craft';
import {chapterKeyLength, drawWardKey} from './ward-key';

const perch: XYZ = [-.21, 2.11, -.267];
const travel = .354, back = -.407, keyAngle = -1.49;
const brass = 'dolls-house-brass', gold = 'dolls-house-polish', walnut = 'dolls-house-walnut';
const feathers = 'nursery-feather', midnight = 'nursery-wing', rust = 'nursery-breast';
const hook: XYZ = [perch[0] + .176, perch[1] + .158, perch[2] + .057];
const bowOffset = -.422 * chapterKeyLength.nursery;
const hangingKey: XYZ = [hook[0] - bowOffset * Math.cos(keyAngle), hook[1] - bowOffset * Math.sin(keyAngle), hook[2]];
export const robinKey: XYZ = [hangingKey[0], hangingKey[1], hangingKey[2] + travel];
const motionPreference = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

function birdBody(a: Builder) {
  const [x,y,z] = perch;
  solid(a, [[x-.069,y+.122],[x-.246,y+.214],[x-.174,y+.116],[x-.115,y+.076]], z-.018, .035, midnight);
  solid(a, [[x-.082,y+.129],[x-.222,y+.175],[x-.159,y+.107]], z+.017, .011, feathers);
  a.ball(x-.021,y+.104,z,.128,.081,.078,feathers,18);
  a.ball(x+.037,y+.110,z+.015,.082,.079,.069,rust,16);
  a.ball(x+.072,y+.174,z,.071,.075,.061,feathers,16);
  for (const side of [-1,1]) {
    const near = z+side*.048;
    a.ball(x+.095,y+.187,near,.015,.014,.009,'dolls-house-soot',11);
    a.ball(x+.098,y+.191,near+side*.007,.005,.005,.003,'nursery-eye',8);
    const foot = x+side*.029;
    a.rod([foot,y+.061,z+side*.019],[foot-.004,y+.021,z+side*.046],.008,brass,.006,8);
    a.rod([foot-.004,y+.021,z+side*.046],[foot+.027,y+.013,z+side*.051],.006,gold,.004,7);
    a.rod([foot-.004,y+.021,z+side*.046],[foot-.016,y+.013,z+side*.065],.006,brass,.004,7);
  }
  a.rod([x+.121,y+.17,z+.015],[hook[0]+.005,y+.158,hook[2]],.023,'nursery-beak',.003,10);
  ribbon(a, [[hook[0]-.014,hook[1]+.004,hook[2]-.009],
    [hook[0]-.002,hook[1]-.009,hook[2]-.023],[hook[0]+.003,hook[1]-.026,hook[2]-.009],
    [hook[0]+.002,hook[1]-.018,hook[2]+.011],[hook[0]-.004,hook[1]+.004,hook[2]+.013]], .006,brass,8);
}

function wing(a: Builder, side: number) {
  const [x,y,z] = perch, face = z+side*.066;
  const outline: Point2[] = [[.025,.143],[-.011,.157],[-.077,.145],[-.165,.102],[-.119,.093],[-.146,.080],[-.073,.071],[-.036,.079],[.009,.105]];
  solid(a, outline.map(([ix,iy])=>[x+ix,y+iy]), face-.007, .014, midnight);
  for (const offset of [0,.017]) {
    ribbon(a, [[x+.004,y+.132-offset,face+side*.008],[x-.030,y+.129-offset,face+side*.009],
      [x-.073,y+.116-offset,face+side*.010],[x-.106,y+.104-offset,face+side*.008]], .003, 'nursery-quill', 6);
  }
  const axle = face + side * .012;
  a.cyl(x+.012,y+.127,axle,.016,.016,.009,brass,12,Math.PI/2);
  a.cyl(x+.012,y+.127,axle+side*.006,.009,.010,.006,gold,10,Math.PI/2);
  a.box(x+.012,y+.127,axle+side*.010,.012,.0025,.002,'dolls-house-soot',0,0,.42);
}

export function buildNurseryRobin({a,part}: Craft) {
  finish(a,feathers,'#54627c',.27,.48,.13);
  finish(a,midnight,'#29374e',.30,.50,.115);
  finish(a,rust,'#bd5741',.20,.51,.15);
  finish(a,'nursery-quill','#ad9b87',.34,.49,.10);
  finish(a,'nursery-beak','#b18458',.33,.44,.13);
  finish(a,'nursery-eye','#ece2c7',.08,.38,.30);
  const [x,y,z] = perch;
  a.box(x,y-.030,back-.010,.304,.146,.039,walnut);
  a.box(x,y-.030,back+.011,.262,.110,.008,brass);
  for (const side of [-1,1]) {
    const px = x+side*.079;
    a.cyl(px,y-.041,back+.023,.027,.030,.038,'dolls-house-soot',12,Math.PI/2);
    a.cyl(px,y-.041,back+.040,.027,.031,.012,gold,12,Math.PI/2);
  }
  part('robin-runners',()=>{
    for (const side of [-1,1]) a.rod([x+side*.079,y-.041,back+.031],[x+side*.079,y-.041,z],.013,brass,.012,10);
  });
  part('robin-perch',()=>{
    a.box(x,y-.034,z,.226,.024,.119,walnut);
    a.box(x,y-.019,z,.243,.016,.126,gold);
    solid(a, [[x-.103,y-.011],[x-.10,y+.006],[x-.077,y+.014],[x+.077,y+.014],[x+.10,y+.006],[x+.103,y-.011]], z-.05,.100,walnut);
    birdBody(a);
  });
  for (const side of [-1,1]) part(side===1?'robin-front-wing':'robin-far-wing',()=>wing(a,side));
  part('keyImpression',()=>{
    a.ball(hook[0]-.003,hook[1]-.016,hook[2]-.018,.010,.006,.004,'dolls-house-soot',9);
  });
  part('reward-key',()=>drawWardKey(a,hangingKey,chapterKeyLength.nursery,keyAngle));
}

const frame = new Matrix4(), rotation = new Matrix4(), origin = new Matrix4();
const ease = MathUtils.smoothstep;

export function poseNurseryRobin(p: Pose, facadeAngle: number) {
  const along = Math.min(ease(p.phase,.40,.80),ease(facadeAngle,.49,1.28));
  const extension = travel * along, [x,y,z] = perch;
  const wave = Math.sin(along*Math.PI) * (motionPreference?.matches ? .18 : 1);
  p.scale('robin-runners',[x,y,back+.031],[1,1,1+extension/(z-back-.031)]);
  p.shift('robin-perch',0,0,extension);
  for (const side of [-1,1]) {
    const px=x+.012, py=y+.127, pz=z+side*.066;
    frame.makeTranslation(px,py,pz+extension).multiply(rotation.makeRotationZ(-wave*(.62+side*.06))).multiply(origin.makeTranslation(-px,-py,-pz));
    p.matrix(side===1?'robin-front-wing':'robin-far-wing',frame);
  }
  const settle = ease(p.phase,.48,.95);
  const swing = motionPreference?.matches ? 0 : Math.sin(settle*Math.PI*2) * (1-settle) * .26;
  frame.makeTranslation(hook[0],hook[1],hook[2]+extension).multiply(rotation.makeRotationZ(swing)).multiply(origin.makeTranslation(-hook[0],-hook[1],-hook[2]));
  p.matrix('reward-key',frame);
  p.shift('keyImpression',0,0,extension);
  const offered = facadeAngle > .22 && p.phase > .12 && !p.keyTaken;
  p.visible('reward-key',offered);
  p.visible('keyImpression',offered);
}
