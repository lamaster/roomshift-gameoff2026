import { Vector3 } from 'three';

type Point = [number, number, number];
export const dipperStars: [number, number][] = [
  [-1.073, 0.247],
  [-0.918, -0.156],
  [-0.334, -0.285],
  [-0.329, 0.069],
  [0.115, 0.215],
  [0.549, 0.395],
  [1.042, 0.251]
];
export const shutterOpening = { halfWidth: 1.51, sill: 1.84, southEdge: 1.76 };
export const observatoryDome = { rise: 1.44, radius: 3.38, base: 1.86, shutterEdge: 0.381, shutterEnd: 2.1 };
export const moonward = new Vector3(0.12, 0.64, -0.76).normalize();
export const telescopeMount: Point = [2.11, -0.89, -2.22];
export const eyepieceDistance = -1.044;
export const eyeRelief = 0.131;
export const observingAxis = new Vector3(-0.425, 0.889, -0.172).normalize();
export const onOpticalAxis = (distance: number): Point =>
  new Vector3(...telescopeMount).addScaledVector(observingAxis, distance).toArray();
const fieldEast = new Vector3().crossVectors(observingAxis, new Vector3(0, 1, 0)).normalize();
const fieldUp = new Vector3().crossVectors(fieldEast, observingAxis);
export const dipperDirections = dipperStars.map(([x, y]) =>
  observingAxis
    .clone()
    .addScaledVector(fieldEast, x * 0.158)
    .addScaledVector(fieldUp, y * 0.158)
    .normalize()
);
