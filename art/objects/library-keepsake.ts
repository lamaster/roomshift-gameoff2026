import { Matrix4 } from 'three';
import type { Builder } from '../../src/geometry';
import type { Craft, Pose, XYZ } from '../../src/objects/types';
import { finish } from '../era-craft';
import { chapterKeyLength, drawWardKey } from './ward-key';

export const liftX = 1.215;
export const loadingY = 0.548;
const displayY = 1.72,
  caseWidth = 0.752,
  caseHeight = 0.422,
  hingeX = liftX - caseWidth / 2 + 0.016;
const feed = 0.382,
  extension = 0.41,
  keyZ = 0.121;
const keyRest: XYZ = [liftX + 0.009, loadingY + 0.013, keyZ];
export const presentedKey: XYZ = [keyRest[0], displayY + 0.013, keyZ + feed + extension];
export const readingLamp: XYZ = [1.56, displayY + 0.277, 1.009];
const brass = 'libraryGold',
  bronze = 'libraryBronze',
  steel = 'librarySteel';
const board = 'libraryCaseLeather',
  lining = 'libraryVelvet',
  ebon = 'libraryShadow';

function tooling(a: Builder) {
  finish(a, board, '#662e41', 0.08, 0.52, 0.08);
  const velvet = a.canvasMat(
    lining,
    192,
    96,
    (c, w, h) => {
      c.fillStyle = '#3a2037';
      c.fillRect(0, 0, w, h);
      let seed = 71;
      for (let i = 0; i < 3800; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const x = seed % w,
          y = (seed >>> 13) % h;
        c.fillStyle = i % 3 === 0 ? '#583149' : '#281d30';
        c.fillRect(x, y, 1 + ((seed >>> 8) % 2), 1);
      }
    },
    { roughness: 0.96, metalness: 0.015 }
  );
  velvet.userData.glow = 0.074;
}

function pocket(a: Builder) {
  a.box(liftX, loadingY, -0.05, 0.79, 0.508, 0.099, ebon);
  for (const side of [-1, 1]) {
    a.box(liftX + side * 0.396, loadingY, 0.041, 0.033, 0.542, 0.19, bronze);
    a.box(liftX, loadingY + side * 0.256, 0.041, 0.759, 0.028, 0.19, bronze);
  }
}

function shade(a: Builder) {
  const [x, y, z] = readingLamp;
  a.box(1.562, y + 0.206, 0.293, 0.1, 0.191, 0.065, 'walnut');
  a.cyl(1.562, y + 0.208, 0.337, 0.062, 0.062, 0.027, bronze, 12, Math.PI / 2);
  a.rod([1.562, y + 0.208, 0.34], [1.562, y + 0.208, z - 0.14], 0.017, brass, 0.017, 9);
  a.rod([1.562, y + 0.208, z - 0.14], [x, y + 0.128, z], 0.017, brass, 0.017, 9);
  a.rod([x, y + 0.128, z], [x, y + 0.078, z], 0.024, bronze, 0.024, 10);
  a.lathe(
    x,
    y - 0.016,
    z,
    [
      [0.102, 0],
      [0.106, 0.014],
      [0.094, 0.03],
      [0.07, 0.069],
      [0.036, 0.094],
      [0.024, 0.098]
    ],
    bronze,
    14
  );
  a.cyl(x, y - 0.012, z, 0.099, 0.097, 0.008, brass, 14);
  a.ball(x, y - 0.021, z, 0.052, 0.031, 0.052, 'lampglass', 10);
}

function presentationBed(a: Builder) {
  const x = liftX,
    y = loadingY - caseHeight / 2 - 0.014;
  a.box(x, y, 0.013, 0.776, 0.036, 0.254, 'walnut');
  a.box(x, y, 0.149, 0.787, 0.039, 0.032, bronze);
  for (const s of [-1, 1]) {
    a.rod([x + s * 0.288, y - 0.057, -0.171], [x + s * 0.288, y - 0.057, 0.101], 0.013, steel, 0.013, 7);
    a.ball(x + s * 0.344, y, 0.165, 0.014, 0.014, 0.007, brass, 7);
  }
}

function caseBack(a: Builder) {
  const x = liftX,
    y = loadingY;
  a.box(x, y, 0, caseWidth, caseHeight, 0.046, board);
  a.box(x, y, 0.034, caseWidth - 0.023, caseHeight - 0.029, 0.039, 'libraryPageEdges');
  a.box(x, y, 0.057, caseWidth - 0.057, caseHeight - 0.061, 0.018, bronze);
  a.box(x, y, 0.073, caseWidth - 0.076, caseHeight - 0.073, 0.02, lining);
  for (const s of [-1, 1]) {
    a.box(x, y + s * (caseHeight / 2 - 0.024), 0.087, caseWidth - 0.02, 0.026, 0.101, 'libraryPageEdges');
    a.box(x + s * (caseWidth / 2 - 0.02), y, 0.085, 0.025, caseHeight - 0.059, 0.101, 'libraryPageEdges');
    a.box(x, y + s * (caseHeight / 2 - 0.031), 0.138, caseWidth - 0.035, 0.011, 0.005, brass);
  }
  for (const dx of [-0.128, 0.103]) {
    a.rod([x + dx, y - 0.024, 0.084], [x + dx, y - 0.011, 0.119], 0.008, bronze, 0.008, 7);
    a.ball(x + dx, y - 0.006, 0.121, 0.012, 0.007, 0.009, brass, 7);
  }
}

function cover(a: Builder) {
  const x = liftX,
    y = loadingY;
  a.box(x, y, 0.161, caseWidth, caseHeight, 0.036, board);
  for (const s of [-1, 1]) {
    a.box(x, y + s * (caseHeight / 2 - 0.034), 0.182, caseWidth - 0.068, 0.007, 0.005, brass);
    a.box(x + s * (caseWidth / 2 - 0.034), y, 0.182, 0.007, caseHeight - 0.068, 0.005, brass);
    a.cyl(hingeX, y + s * 0.126, 0.159, 0.014, 0.014, 0.079, bronze, 9);
  }
  a.box(x, y, 0.14, caseWidth - 0.048, caseHeight - 0.05, 0.009, lining);
  a.torus(x, y, 0.186, 0.048, 0.006, brass);
  for (const s of [-1, 1]) a.rod([x + s * 0.071, y, 0.185], [x + s * 0.133, y, 0.185], 0.005, brass, 0.003, 6);
  a.box(x + caseWidth / 2 - 0.038, y, 0.189, 0.046, 0.072, 0.013, bronze);
}

export function buildKeepsake(k: Craft) {
  const a = k.a;
  tooling(a);
  k.part('deliveryPocket', () => {
    pocket(a);
    shade(a);
  });
  k.part('deliveryShutter', () => {
    for (let i = -3; i <= 3; i++) a.box(liftX, loadingY + i * 0.064, 0.156, 0.751, 0.061, 0.043, 'walnut');
    a.box(liftX, loadingY + 0.018, 0.18, 0.077, 0.051, 0.013, bronze);
    a.ball(liftX, loadingY + 0.018, 0.194, 0.016, 0.016, 0.013, brass, 8);
  });
  k.part('deliveryRails', () => {
    for (const sign of [-1, 1])
      a.rod(
        [liftX + sign * 0.288, loadingY - 0.281, 0.01],
        [liftX + sign * 0.288, loadingY - 0.281, 0.452],
        0.021,
        steel,
        0.021,
        9
      );
  });
  k.part('folioBed', () => presentationBed(a));
  k.part('folioCase', () => caseBack(a));
  k.part('folioCover', () => cover(a));
  k.part('reward-key', () => drawWardKey(a, keyRest, chapterKeyLength.library, -0.045));
}

function smooth(from: number, to: number, time: number) {
  const v = Math.max(0, Math.min(1, (time - from) / (to - from)));
  return v * v * (3 - 2 * v);
}

const motion = new Matrix4(),
  hinge = new Matrix4();
export function keepsakeLift(p: Pose, workingHeight: number) {
  const t = p.phase;
  const arrive = smooth(0, 0.235, t),
    load = smooth(0.231, 0.475, t),
    rise = smooth(0.47, 0.76, t);
  const push = smooth(0.715, 0.881, t),
    opened = smooth(0.817, 0.989, t);
  const yShift = (displayY - loadingY) * rise,
    zShift = feed * load + extension * push - 0.056 * (1 - load);
  const seen = t > 0.029;
  p.shift('deliveryShutter', 0, 0.493 * (smooth(0.055, 0.239, t) - smooth(0.47, 0.686, t)), 0);
  p.visible('folioCase', seen);
  p.visible('folioBed', seen);
  p.visible('folioCover', seen);
  p.visible('reward-key', t > 0.822 && !p.keyTaken);
  p.visible('deliveryRails', seen);
  p.shift('deliveryRails', 0, yShift, 0.1 * load + 0.45 * extension * push);
  p.shift('folioBed', 0, yShift, zShift);
  p.shift('folioCase', 0, yShift, zShift);
  p.shift('reward-key', 0, yShift, zShift);
  const angle = -2.42 * opened;
  motion
    .makeTranslation(hingeX, loadingY + yShift, 0.159 + zShift)
    .multiply(hinge.makeRotationY(angle))
    .multiply(hinge.makeTranslation(-hingeX, -loadingY, -0.159));
  p.matrix('folioCover', motion);
  return workingHeight + (loadingY - workingHeight) * arrive + yShift;
}
