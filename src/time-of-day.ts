import {Vector3} from 'three';
import type {RoomKey} from './campaign';
import {moonward} from './observing-axis';

type RGB=[number,number,number];
interface LightingCue {
  hour:number;
  towardLight:RGB;
  floor:RGB;
  ceiling:RGB;
  beam:RGB;
  skylight:RGB;
  airborne:RGB;
  lamps:RGB;
  outside:RGB;
  horizon:RGB;
  zenith:RGB;
  clouds:RGB;
  beamPower:number;
  windowlight:number;
  stars:number;
}
function lightingCue(cue:LightingCue){
  const v=(rgb:RGB)=>new Vector3(...rgb);
  return {
    hour:cue.hour,ray:v(cue.towardLight).normalize().negate(),
    floor:v(cue.floor),ceiling:v(cue.ceiling),beam:v(cue.beam),skylight:v(cue.skylight),
    airborne:v(cue.airborne),lamps:v(cue.lamps),outside:v(cue.outside),
    horizon:v(cue.horizon),zenith:v(cue.zenith),clouds:v(cue.clouds),
    beamPower:cue.beamPower,windowlight:cue.windowlight,stars:cue.stars
  };
}

const cues={
  study:lightingCue({
    hour:8.25,towardLight:[1,.62,-.79],floor:[.17,.192,.253],ceiling:[.48,.50,.57],
    beam:[2,1.42,.87],skylight:[.48,.59,.74],airborne:[1,.75,.48],lamps:[.95,.78,.72],
    outside:[1,.96,.91],horizon:[239,210,173],zenith:[102,145,188],clouds:[235,220,202],
    beamPower:.96,windowlight:.02,stars:0
  }),
  nursery:lightingCue({
    hour:11,towardLight:[.899,1.08,.275],floor:[.18,.21,.276],ceiling:[.49,.55,.66],
    beam:[1.77,1.64,1.38],skylight:[.55,.69,.85],airborne:[.93,.82,.66],lamps:[.78,.74,.70],
    outside:[1,1.025,1.045],horizon:[216,224,225],zenith:[78,133,186],clouds:[236,236,231],
    beamPower:1,windowlight:0,stars:0
  }),
  library:lightingCue({
    hour:14.25,towardLight:[.499,.91,.799],floor:[.153,.17,.234],ceiling:[.436,.456,.55],
    beam:[1.98,1.51,1.02],skylight:[.51,.61,.79],airborne:[.96,.76,.51],lamps:[.91,1.06,.85],
    outside:[.99,.94,.92],horizon:[229,204,181],zenith:[103,142,177],clouds:[232,216,190],
    beamPower:.94,windowlight:.05,stars:0
  }),
  post:lightingCue({
    hour:17.25,towardLight:[.325,.30,-.944],floor:[.142,.139,.181],ceiling:[.374,.343,.39],
    beam:[2.48,1.17,.53],skylight:[.55,.53,.66],airborne:[1,.54,.25],lamps:[1.19,1.18,1.16],
    outside:[.90,.73,.65],horizon:[242,159,105],zenith:[96,112,151],clouds:[232,164,116],
    beamPower:.90,windowlight:.28,stars:0
  }),
  theatre:lightingCue({
    hour:23.25,towardLight:[.76,.70,-.12],floor:[.081,.078,.125],ceiling:[.193,.166,.244],
    beam:[.43,.61,1.01],skylight:[.185,.231,.40],airborne:[.32,.40,.62],lamps:[2.66,2.25,2.60],
    outside:[.226,.245,.345],horizon:[28,32,55],zenith:[6,9,28],clouds:[37,41,67],
    beamPower:.28,windowlight:.98,stars:1
  }),
  tower:lightingCue({
    hour:19.25,towardLight:[.986,.065,-.154],floor:[.106,.115,.195],ceiling:[.275,.28,.408],
    beam:[1.70,.69,.41],skylight:[.292,.323,.57],airborne:[.93,.49,.36],lamps:[1.83,1.93,1.62],
    outside:[.53,.50,.62],horizon:[199,124,111],zenith:[47,53,96],clouds:[128,98,120],
    beamPower:.49,windowlight:.78,stars:.17
  }),
  observatory:lightingCue({
    hour:22,towardLight:moonward.toArray(),floor:[.076,.099,.158],ceiling:[.188,.249,.369],
    beam:[.55,.89,1.56],skylight:[.191,.320,.585],airborne:[.31,.535,.86],lamps:[.51,0,0],
    outside:[.188,.232,.349],horizon:[34,41,70],zenith:[6,12,31],clouds:[38,48,76],
    beamPower:.80,windowlight:.94,stars:1
  }),
  gamesroom:lightingCue({
    hour:24,towardLight:[-.29,.75,-.76],floor:[.069,.055,.101],ceiling:[.195,.164,.252],
    beam:[.29,.46,.80],skylight:[.19,.226,.385],airborne:[.24,.38,.63],lamps:[2.20,2.25,2.55],
    outside:[.156,.183,.294],horizon:[22,27,48],zenith:[5,8,23],clouds:[29,33,53],
    beamPower:.27,windowlight:1,stars:1
  })
};
export function roomTime(key:RoomKey){return cues[key as keyof typeof cues]??cues.library}
export function chapterHour(key:RoomKey){return roomTime(key).hour}
