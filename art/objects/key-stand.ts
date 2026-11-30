import { Matrix4, Vector3 } from 'three';
import type { Builder } from '../../src/geometry';
import type { Pose, XYZ } from '../../src/objects/types';
import { finish } from '../era-craft';

export type HingedStand = { hinge: XYZ; travel: number; angle: number; key: XYZ; roll: number };
const resting = -Math.PI / 2;
const frame = new Matrix4(),
  hingeOffset = new Matrix4();

export function onStand(a: Builder, stand: HingedStand, craft: () => void) {
  const first = a.parts.length;
  craft();
  frame.makeRotationX(resting).setPosition(...stand.hinge);
  for (let i = first; i < a.parts.length; i++) a.parts[i].m.premultiply(frame);
}

export function presentedKey(stand: HingedStand): XYZ {
  const [x, y, z] = stand.hinge;
  const point = new Vector3(...stand.key).applyMatrix4(new Matrix4().makeRotationX(stand.angle));
  return [x + point.x, y + point.y, z + stand.travel + point.z];
}

export function tiltStand(p: Pose, stand: HingedStand, pull: number, rise: number) {
  const [x, y, z] = stand.hinge;
  frame.makeRotationX((stand.angle - resting) * rise).setPosition(x, y, z + stand.travel * pull);
  frame.multiply(hingeOffset.makeTranslation(-x, -y, -z));
  p.matrix('keyStand', frame);
  p.matrix('keyImpression', frame);
  p.matrix('reward-key', frame);
}

function alignedWithKey(a: Builder, center: XYZ, roll: number, draw: () => void) {
  const first = a.parts.length;
  draw();
  frame.makeRotationZ(roll).setPosition(...center);
  for (let i = first; i < a.parts.length; i++) a.parts[i].m.premultiply(frame);
}

export function keyHooks(a: Builder, at: XYZ, size: number, roll: number, metal: string, single = false) {
  alignedWithKey(a, at, roll, () => {
    const anchors = single
      ? [[-0.421 * size, 0]]
      : [
          [-0.33 * size, 0.109 * size],
          [0.186 * size, -0.038 * size]
        ];
    for (const [x, y] of anchors) {
      a.rod([x, y, -0.05], [x, y, 0.006], 0.009, metal, 0.007, 8);
      a.rod([x, y, 0.006], [x, y + 0.014, 0.013], 0.007, metal, 0.006, 8);
    }
  });
}

export function keyContact(
  a: Builder,
  at: XYZ,
  length: number,
  roll: number,
  depth: number,
  colour: string,
  shaftOnly = false
) {
  const shade = 'key-contact-' + colour.slice(1);
  finish(a, shade, colour, 0.02, 0.98, 0.035);
  alignedWithKey(a, [at[0] + 0.004, at[1] - 0.006, depth], roll, () => {
    if (shaftOnly) {
      a.mesh(new a.T.PlaneGeometry(0.458 * length, 0.054 * length), shade, 0.021 * length, 0, 0);
      return;
    }
    const ring = new a.T.RingGeometry(0.1 * length, 0.159 * length, 24);
    ring.scale(1, 0.93, 1);
    a.mesh(ring, shade, -0.331 * length, 0, 0);
    a.mesh(new a.T.PlaneGeometry(0.646 * length, 0.055 * length), shade, 0.152 * length, 0, 0.001);
    const bit = new a.T.Shape();
    bit.moveTo(0.27 * length, 0);
    bit.lineTo(0.47 * length, 0);
    bit.lineTo(0.47 * length, -0.12 * length);
    bit.lineTo(0.41 * length, -0.12 * length);
    bit.lineTo(0.41 * length, -0.15 * length);
    bit.lineTo(0.35 * length, -0.15 * length);
    bit.lineTo(0.35 * length, -0.108 * length);
    bit.lineTo(0.3 * length, -0.108 * length);
    bit.closePath();
    a.mesh(new a.T.ShapeGeometry(bit), shade, 0, 0, 0.002);
  });
}
