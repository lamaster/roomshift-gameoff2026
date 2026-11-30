import type { Craft, Pose, ReadControl, XYZ } from '../../src/objects/types';
import { finish, ribbon, solid, tau, type Point2 } from '../era-craft';
import { chapterKeyLength, drawWardKey } from './ward-key';
import { axisZ, fixedPoints } from './turret-gearing';

const strike = fixedPoints[2];
const x = 2.08,
  z = -2.94,
  crownY = 1.66,
  topY = 0.43,
  drop = 2.26;
const upperKey: XYZ = [x, topY, z + 0.092];
const dockedKey: XYZ = [x, topY - drop, z + 0.092];
const ringRadius = 0.132,
  drumRadius = 0.156;
const takeoff: XYZ = [strike[0], strike[1], z];
const inSheave: XYZ = [strike[0] + drumRadius + ringRadius, crownY, z];
const outSheave: XYZ = [x - ringRadius, crownY, z];
const hangerY = topY + 0.55;
const cableAnchor: XYZ = [x, crownY, z];
const pickupView = { eye: [2.45, -1.34, -1.34] as XYZ, look: dockedKey, fov: 44 };
const rail = 'towerFrame',
  copper = 'towerCopper',
  brass = 'trainBrass',
  trim = 'trainEdge',
  steel = 'trainSilver';

export const clockKeyPickup = { point: dockedKey, radius: 0.29 };
const eased = (phase: number, start: number, end: number) => {
  const t = Math.max(0, Math.min(1, (phase - start) / (end - start)));
  return t * t * (3 - 2 * t);
};
function travel(phase: number) {
  const run = eased(phase, 0.22, 0.77),
    seat = eased(phase, 0.77, 0.9);
  return drop * run + 0.026 * Math.sin(Math.PI * seat) * (1 - seat);
}
const tracked: XYZ = [0, 0, 0];
export const clockKeyArrival = {
  arrivalView: pickupView,
  follow(_read: ReadControl, phase: number): XYZ | null {
    if (phase > 0.77) return null;
    const blend = eased(phase, 0.02, 0.23);
    tracked[0] = strike[0] + (x - strike[0]) * blend;
    tracked[1] = strike[1] + (topY - strike[1]) * blend - travel(phase);
    tracked[2] = strike[2] + (z - strike[2]) * blend;
    return tracked;
  }
};

export function buildClockLift(k: Craft) {
  const a = k.a;
  finish(a, 'clockLiftLining', '#493b58', 0.06, 0.89, 0.025);
  const low = topY - drop - 0.29;
  k.part('support', () => {
    for (const side of [-1, 1]) {
      const railX = x + side * 0.43;
      a.rod([railX, low, z - 0.16], [railX, crownY + 0.13, z - 0.16], 0.037, rail, undefined, 8);
      for (const y of [low + 0.09, crownY + 0.01]) a.cyl(railX, y, z - 0.16, 0.056, 0.056, 0.052, copper, 10);
      a.box(railX, low - 0.025, z - 0.1, 0.15, 0.125, 0.4, rail);
      a.box(railX, low + 0.041, z - 0.073, 0.13, 0.038, 0.21, copper);
    }
    a.box(x, low - 0.062, z - 0.15, 0.99, 0.105, 0.15, rail);
    a.rod([0.83, -2.11, -3.66], [x + 0.38, low - 0.06, z - 0.15], 0.066, rail, undefined, 8);
    a.rod([0.83, -3.43, -3.66], [x + 0.38, low - 0.13, z - 0.18], 0.047, rail, undefined, 8);
    const headerMid = (inSheave[0] + x + 0.43) / 2;
    a.box(headerMid, crownY, z - 0.16, x + 0.54 - inSheave[0], 0.155, 0.106, rail);
    a.box(headerMid, crownY + 0.099, z - 0.153, x + 0.55 - inSheave[0], 0.038, 0.112, copper);
    for (const p of [inSheave, outSheave]) {
      a.rod([p[0], p[1], z - 0.195], [p[0], p[1], z + 0.054], 0.034, steel, undefined, 10);
      a.cyl(p[0], p[1], z + 0.053, 0.043, 0.043, 0.027, copper, 6, Math.PI / 2);
    }
    const path: XYZ[] = [[strike[0] + drumRadius, strike[1], z]];
    for (let i = 0; i <= 8; i++) {
      const angle = Math.PI - (i * Math.PI) / 16;
      path.push([inSheave[0] + ringRadius * Math.cos(angle), crownY + ringRadius * Math.sin(angle), z]);
    }
    for (let i = 0; i <= 8; i++) {
      const angle = ((8 - i) * Math.PI) / 16;
      path.push([outSheave[0] + ringRadius * Math.cos(angle), crownY + ringRadius * Math.sin(angle), z]);
    }
    ribbon(a, path, 0.017, steel, 6);
  });
  for (const [name, p] of [
    ['liftInWheel', inSheave],
    ['liftOutWheel', outSheave]
  ] as const) {
    k.part(name, () => {
      for (const side of [-1, 1]) a.torus(p[0], crownY, z + side * 0.026, ringRadius, 0.017, copper);
      for (let i = 0; i < 3; i++) {
        const angle = (tau * i) / 3;
        a.rod(
          [p[0], crownY, z],
          [p[0] + ringRadius * Math.cos(angle), crownY + ringRadius * Math.sin(angle), z],
          0.016,
          brass,
          undefined,
          6
        );
      }
      a.cyl(p[0], crownY, z, 0.048, 0.048, 0.066, rail, 12, Math.PI / 2);
    });
  }
  k.part('liftDrum', () => {
    a.cyl(takeoff[0], takeoff[1], z, drumRadius, drumRadius, 0.22, rail, 20, Math.PI / 2);
    for (const side of [-1, 1])
      a.cyl(takeoff[0], takeoff[1], z + side * 0.113, 0.185, 0.185, 0.02, copper, 20, Math.PI / 2);
    for (let i = 0; i < 5; i++) a.torus(takeoff[0], takeoff[1], z + 0.018 + i * 0.018, drumRadius, 0.009, steel);
    a.rod(
      [takeoff[0], takeoff[1] + 0.037, z + 0.128],
      [takeoff[0], takeoff[1] + 0.148, z + 0.128],
      0.012,
      trim,
      undefined,
      6
    );
  });
  k.part('liftCable', () => a.rod(cableAnchor, [x, hangerY, z], 0.017, steel, undefined, 7));
  k.part('liftTray', () => {
    a.box(x, topY - 0.183, z + 0.022, 0.79, 0.062, 0.304, copper);
    a.box(x, topY - 0.204, z + 0.032, 0.69, 0.052, 0.254, rail);
    const outline: Point2[] = [
      [-0.37, -0.15],
      [0.37, -0.15],
      [0.37, 0.124],
      [0.306, 0.179],
      [0.14, 0.179],
      [0, 0.224],
      [-0.14, 0.179],
      [-0.306, 0.179],
      [-0.37, 0.124]
    ];
    for (const [scale, depth, material] of [
      [1, 0.012, brass],
      [0.93, 0.035, 'clockLiftLining']
    ] as const) {
      solid(
        a,
        outline.map(([u, v]) => [x + u * scale, topY + v * scale]),
        z + depth,
        0.019,
        material
      );
    }
    for (const side of [-1, 1]) {
      a.rod([x + side * 0.347, topY + 0.137, z], [x + side * 0.246, topY + 0.35, z], 0.02, copper, undefined, 8);
      a.rod([x + side * 0.246, topY + 0.35, z], [x, topY + 0.496, z], 0.02, brass, undefined, 8);
      a.box(x + side * 0.4, topY - 0.094, z - 0.066, 0.101, 0.077, 0.19, rail);
      a.cyl(x + side * 0.43, topY - 0.094, z - 0.16, 0.058, 0.058, 0.11, copper, 10);
      a.cyl(x + side * 0.317, topY + 0.088, z + 0.061, 0.018, 0.018, 0.013, trim, 8, Math.PI / 2);
    }
    a.torus(x, topY + 0.515, z, 0.034, 0.012, trim);
    for (const offset of [-0.105, 0.105]) {
      const y = topY + offset * 0.11 - 0.024;
      a.rod([x + offset, y, z + 0.053], [x + offset, y, z + 0.101], 0.013, brass, undefined, 8);
      a.ball(x + offset, y + 0.003, z + 0.103, 0.016, 0.016, 0.012, trim, 8);
    }
  });
  k.part('reward-key', () => drawWardKey(a, upperKey, chapterKeyLength.tower, 0.11));
}

export function poseClockLift(p: Pose) {
  const d = travel(p.phase);
  p.shift('liftTray', 0, -d, 0);
  p.shift('reward-key', 0, -d, 0);
  p.visible('reward-key', !p.keyTaken);
  p.scale('liftCable', cableAnchor, [1, 1 + d / (crownY - hangerY), 1]);
  p.turn('liftInWheel', inSheave, axisZ, -d / ringRadius);
  p.turn('liftOutWheel', outSheave, axisZ, -d / ringRadius);
  p.turn('liftDrum', takeoff, axisZ, d / drumRadius);
}
