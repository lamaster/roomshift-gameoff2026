import type * as T from 'three';
import type {Builder} from '../geometry';
import type {RoomKey} from '../campaign';

export type XYZ=[number,number,number];
export type Words=[string,string];
type ObjectFraming={eye:XYZ;look:XYZ;width:number;height:number};
export type ReadControl=(id:string)=>number;
export type DiagnosticSample={point:XYZ;stage:'travel'|'stop';detail?:number};
export type DiagnosticRun={duration:number;sample:(elapsed:number)=>DiagnosticSample;message?:Words};
export type InspectionStation={id:string;label:Words;eye:XYZ;look:XYZ;fov?:number;minHorizontalFov?:number;objectView?:boolean;controls:string[]};
export type Installation={
  stations:InspectionStation[];
  walkway?:XYZ[];
  arrivalView?:{eye:XYZ;look:XYZ;fov?:number};
  follow?:(read:ReadControl,phase:number)=>XYZ|null;
};
export type Placement={
  seats:{point:XYZ;label:Words}[];
  slide?:boolean;
  canOccupy?:(id:string,seat:number,read:ReadControl)=>boolean;
};
export type Voice='wood'|'metal'|'paper'|'glass'|'bell'|'water'|'spark'|'wheel'|'air'|'gear';
export type Control={
  id:string; label:Words; point:XYZ; min:number; max:number; start:number; goal:number;
  axis:XYZ; step:number; tapStep?:number; wrap?:boolean; continuousDial?:boolean; pivot?:XYZ; radius?:number; voice?:Voice;
};
export interface Craft{
  a:Builder;
  part:(name:string,draw:()=>void)=>void;
  face:(at:XYZ,width:number,height:number,material:string,rotation?:XYZ)=>void;
}
export interface Pose{
  mountFrame?:T.Matrix4;
  value:(id:string)=>number; shown:(id:string)=>number;
  done:number; phase:number; time:number; previewCover?:number; reset?:boolean;
  diagnostic:(DiagnosticSample & {elapsed:number})|null;
  homeLighting?:boolean; practice?:boolean;
  keyTaken?:boolean;
  held?:string; selected?:string; hovered?:string;
  parlour?:{beat:'loss'|'rewind';time:number;reduceMotion:boolean};
  act?:{id:string;t:number;before?:number[];duration?:number;reverse?:boolean}; drag?:{id:string;delta:XYZ};
  shift:(part:string,x:number,y:number,z:number)=>void;
  turn:(part:string,pivot:XYZ,axis:XYZ,radians:number)=>void;
  displaceAndTurn:(part:string,control:string,pivot:XYZ,axis:XYZ,radians:number)=>void;
  scale:(part:string,pivot:XYZ,factors:XYZ)=>void;
  matrix:(part:string,mat:T.Matrix4)=>void;
  visible:(part:string,show:boolean)=>void;
}
export type InstrumentMove={id:string;target?:number};
export type InstrumentHandle={
  id:string;label:Words;point:(read:ReadControl)=>XYZ;part?:string;
  available?:(read:ReadControl)=>boolean;labelAt?:(read:ReadControl)=>Words;targetLabel?:(value:number)=>Words;
  practiceOnly?:boolean;
  kind?:'tap'|'drop'|'trace'|'dial';rotate?:boolean;tone?:number|((read:ReadControl)=>number|undefined);
  targets?:(read:ReadControl)=>{value:number;point:XYZ}[];
  acceptsDrop?:(position:XYZ,destination:XYZ)=>boolean;
  dial?:{pivot:XYZ;axis:XYZ;detents:number};planeNormal?:XYZ;
};
export type Instrument={
  handles:InstrumentHandle[];
  apply:(values:number[],move:InstrumentMove)=>number[]|null;
  next:(values:number[])=>InstrumentMove|null;
  automatic?:(values:number[])=>InstrumentMove|null;
  winHint?:(values:number[])=>InstrumentMove|null;
  lossHint?:(values:number[])=>InstrumentMove|null;
  setup?:{assembled:()=>number[];action:InstrumentMove};
  retain?:(id:string,read:ReadControl)=>boolean;
  moveSeconds?:(move:InstrumentMove)=>number;
  cue?:{id:string;pattern:string[];gap?:number};
};
type ObjectLight={point:XYZ;power:number;color:XYZ};
export interface HouseObject{
  id:string; room:RoomKey; name:Words; goal:Words; success:Words;
  revision?:string; installation?:Installation; placement?:Placement; slidingRails?:boolean; instrument?:Instrument;
  pickup?:{point:XYZ;radius:number;carrier?:string};
  inertialMount?:XYZ;
  origin:XYZ; yaw?:number; eye:XYZ; look:XYZ; width:number; height:number;
  portraitView?:ObjectFraming;
  rewardView?:ObjectFraming&{reveal?:{from:number;to:number}};
  portraitRewardView?:ObjectFraming;
  controls:Control[];latches?:boolean;
  isSolved?:(read:(id:string)=>number)=>boolean;
  hint?:(read:(id:string)=>number)=>{id:string;target:number}|null;
  diagnose?:(read:ReadControl)=>DiagnosticRun;
  releaseCue?:(id:string,read:ReadControl)=>string|null;
  validValues?:(read:ReadControl)=>boolean;
  usesHomeLighting?:boolean;
  canSet?:(id:string,from:number,to:number,read:ReadControl)=>boolean;
  blocked?:(id:string,read:ReadControl)=>Words;
  blockedPart?:(id:string,read:ReadControl)=>string|null;
  feedback?:(read:ReadControl)=>Words;
  operating?:(read:ReadControl)=>number;
  completionSeconds?:number;
  working?:Words;
  build:(kit:Craft)=>void; pose?:(p:Pose)=>void;
  practical?:ObjectLight&{cue?:(pose:Pose)=>ObjectLight|undefined};
  voice?:Voice;
}
