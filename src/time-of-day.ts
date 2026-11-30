import { Vector3 } from 'three';
import type { RoomKey } from './campaign';
import { moonward } from './observing-axis';

type RGB = [number, number, number];
interface LightingCue {
  hour: number;
  towardLight: RGB;
  floor: RGB;
  ceiling: RGB;
  beam: RGB;
  skylight: RGB;
  airborne: RGB;
  lamps: RGB;
  outside: RGB;
  horizon: RGB;
  zenith: RGB;
  clouds: RGB;
  beamPower: number;
  windowlight: number;
  stars: number;
}
function lightingCue(cue: LightingCue) {
  const v = (rgb: RGB) => new Vector3(...rgb);
  return {
    hour: cue.hour,
    ray: v(cue.towardLight).normalize().negate(),
    floor: v(cue.floor),
    ceiling: v(cue.ceiling),
    beam: v(cue.beam),
    skylight: v(cue.skylight),
    airborne: v(cue.airborne),
    lamps: v(cue.lamps),
    outside: v(cue.outside),
    horizon: v(cue.horizon),
    zenith: v(cue.zenith),
    clouds: v(cue.clouds),
    beamPower: cue.beamPower,
    windowlight: cue.windowlight,
    stars: cue.stars
  };
}

const cues = {
  study: lightingCue({
    hour: 8.25,
    towardLight: [1, 0.62, -0.79],
    floor: [0.17, 0.192, 0.253],
    ceiling: [0.48, 0.5, 0.57],
    beam: [2, 1.42, 0.87],
    skylight: [0.48, 0.59, 0.74],
    airborne: [1, 0.75, 0.48],
    lamps: [0.95, 0.78, 0.72],
    outside: [1, 0.96, 0.91],
    horizon: [239, 210, 173],
    zenith: [102, 145, 188],
    clouds: [235, 220, 202],
    beamPower: 0.96,
    windowlight: 0.02,
    stars: 0
  }),
  nursery: lightingCue({
    hour: 11,
    towardLight: [0.899, 1.08, 0.275],
    floor: [0.18, 0.21, 0.276],
    ceiling: [0.49, 0.55, 0.66],
    beam: [1.77, 1.64, 1.38],
    skylight: [0.55, 0.69, 0.85],
    airborne: [0.93, 0.82, 0.66],
    lamps: [0.78, 0.74, 0.7],
    outside: [1, 1.025, 1.045],
    horizon: [216, 224, 225],
    zenith: [78, 133, 186],
    clouds: [236, 236, 231],
    beamPower: 1,
    windowlight: 0,
    stars: 0
  }),
  library: lightingCue({
    hour: 14.25,
    towardLight: [0.499, 0.91, 0.799],
    floor: [0.153, 0.17, 0.234],
    ceiling: [0.436, 0.456, 0.55],
    beam: [1.98, 1.51, 1.02],
    skylight: [0.51, 0.61, 0.79],
    airborne: [0.96, 0.76, 0.51],
    lamps: [0.91, 1.06, 0.85],
    outside: [0.99, 0.94, 0.92],
    horizon: [229, 204, 181],
    zenith: [103, 142, 177],
    clouds: [232, 216, 190],
    beamPower: 0.94,
    windowlight: 0.05,
    stars: 0
  }),
  post: lightingCue({
    hour: 17.25,
    towardLight: [0.325, 0.3, -0.944],
    floor: [0.142, 0.139, 0.181],
    ceiling: [0.374, 0.343, 0.39],
    beam: [2.48, 1.17, 0.53],
    skylight: [0.55, 0.53, 0.66],
    airborne: [1, 0.54, 0.25],
    lamps: [1.19, 1.18, 1.16],
    outside: [0.9, 0.73, 0.65],
    horizon: [242, 159, 105],
    zenith: [96, 112, 151],
    clouds: [232, 164, 116],
    beamPower: 0.9,
    windowlight: 0.28,
    stars: 0
  }),
  theatre: lightingCue({
    hour: 23.25,
    towardLight: [0.76, 0.7, -0.12],
    floor: [0.081, 0.078, 0.125],
    ceiling: [0.193, 0.166, 0.244],
    beam: [0.43, 0.61, 1.01],
    skylight: [0.185, 0.231, 0.4],
    airborne: [0.32, 0.4, 0.62],
    lamps: [2.66, 2.25, 2.6],
    outside: [0.226, 0.245, 0.345],
    horizon: [28, 32, 55],
    zenith: [6, 9, 28],
    clouds: [37, 41, 67],
    beamPower: 0.28,
    windowlight: 0.98,
    stars: 1
  }),
  tower: lightingCue({
    hour: 19.25,
    towardLight: [0.986, 0.065, -0.154],
    floor: [0.106, 0.115, 0.195],
    ceiling: [0.275, 0.28, 0.408],
    beam: [1.7, 0.69, 0.41],
    skylight: [0.292, 0.323, 0.57],
    airborne: [0.93, 0.49, 0.36],
    lamps: [1.83, 1.93, 1.62],
    outside: [0.53, 0.5, 0.62],
    horizon: [199, 124, 111],
    zenith: [47, 53, 96],
    clouds: [128, 98, 120],
    beamPower: 0.49,
    windowlight: 0.78,
    stars: 0.17
  }),
  observatory: lightingCue({
    hour: 22,
    towardLight: moonward.toArray(),
    floor: [0.076, 0.099, 0.158],
    ceiling: [0.188, 0.249, 0.369],
    beam: [0.55, 0.89, 1.56],
    skylight: [0.191, 0.32, 0.585],
    airborne: [0.31, 0.535, 0.86],
    lamps: [0.51, 0, 0],
    outside: [0.188, 0.232, 0.349],
    horizon: [34, 41, 70],
    zenith: [6, 12, 31],
    clouds: [38, 48, 76],
    beamPower: 0.8,
    windowlight: 0.94,
    stars: 1
  }),
  gamesroom: lightingCue({
    hour: 24,
    towardLight: [-0.29, 0.75, -0.76],
    floor: [0.069, 0.055, 0.101],
    ceiling: [0.195, 0.164, 0.252],
    beam: [0.29, 0.46, 0.8],
    skylight: [0.19, 0.226, 0.385],
    airborne: [0.24, 0.38, 0.63],
    lamps: [2.2, 2.25, 2.55],
    outside: [0.156, 0.183, 0.294],
    horizon: [22, 27, 48],
    zenith: [5, 8, 23],
    clouds: [29, 33, 53],
    beamPower: 0.27,
    windowlight: 1,
    stars: 1
  })
};
export function roomTime(key: RoomKey) {
  return cues[key as keyof typeof cues] ?? cues.library;
}
export function chapterHour(key: RoomKey) {
  return roomTime(key).hour;
}
