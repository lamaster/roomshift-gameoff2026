import type { Installation, XYZ } from '../src/objects/types';

export const theatreFloor = -4.8;
export const dressCircle = theatreFloor + 3.44;
export const promptOrigin: XYZ = [-0.1, theatreFloor + 0.011, -0.78];
export const houseStair = {
  steps: 10,
  going: 0.265,
  width: 1.035,
  front: 0.69,
  lowerX: 4.09,
  upperX: 2.9
};
const room = (x: number, y: number, z: number): XYZ => [
  x - promptOrigin[0],
  y - promptOrigin[1],
  z - promptOrigin[2]
];

export function theatreWalk(eye: XYZ, look: XYZ, controls: string[]): Installation {
  const { steps, going, front, lowerX, upperX } = houseStair;
  const rear = front + going * steps,
    groundEye = theatreFloor + 1.81,
    upperEye = dressCircle + 1.81,
    landingEye = (groundEye + upperEye) / 2;
  const gallery = room(0.62, upperEye, 3.44);
  return {
    stations: [
      { id: 'prompt', label: ['Prompt desk', 'Prompt desk'], eye, look, controls, objectView: true },
      {
        id: 'circle',
        label: ['Dress circle', 'Dress circle'],
        eye: gallery,
        look: room(0.35, -1.53, -2.85),
        fov: 73,
        minHorizontalFov: 53,
        controls: []
      }
    ],
    walkway: [
      eye,
      room(0.04, groundEye, 0.36),
      room(lowerX, groundEye, 0.36),
      room(lowerX, groundEye, front),
      room(lowerX, landingEye, rear),
      room(lowerX, landingEye, rear + 0.58),
      room(upperX, landingEye, rear + 0.58),
      room(upperX, landingEye, rear),
      room(upperX, upperEye, front),
      room(upperX, upperEye, 0.36),
      room(1.88, upperEye, 0.36),
      room(1.88, upperEye, 4.04),
      room(0.62, upperEye, 4.04),
      gallery
    ]
  };
}
