import {
  ExtrudeGeometry,
  Euler,
  Matrix4,
  Path,
  Quaternion,
  Shape,
  Vector3,
  type Mesh,
  type PerspectiveCamera
} from 'three';
import { chapterKeyLength, drawWardKey } from '../art/objects/ward-key';
import { place } from '../art/era-craft';
import { doorKeyRole, type Builder } from './geometry';

export const doorKeyhole: [number, number, number] = [-3.39, -2.044, 1.084];

function piercedPlate(radius: number, halfSlot: number, slotDepth: number) {
  const foot = -slotDepth - 0.035;
  const outline = new Shape();
  outline.moveTo(0, 0.211);
  outline.quadraticCurveTo(0.034, 0.196, 0.045, 0.177);
  outline.quadraticCurveTo(0.073, 0.164, 0.064, 0.119);
  outline.bezierCurveTo(0.081, 0.076, 0.037, 0.055, 0.044, 0.028);
  outline.quadraticCurveTo(0.061, 0.006, 0.052, -0.037);
  outline.lineTo(0.044, foot + 0.036);
  outline.quadraticCurveTo(0.022, foot + 0.021, 0, foot);
  outline.quadraticCurveTo(-0.022, foot + 0.021, -0.044, foot + 0.036);
  outline.lineTo(-0.052, -0.037);
  outline.quadraticCurveTo(-0.061, 0.006, -0.044, 0.028);
  outline.bezierCurveTo(-0.037, 0.055, -0.081, 0.076, -0.064, 0.119);
  outline.quadraticCurveTo(-0.073, 0.164, -0.045, 0.177);
  outline.quadraticCurveTo(-0.034, 0.196, 0, 0.211);
  outline.closePath();

  const aperture = new Path();
  const insetAngle = Math.asin(halfSlot / radius);
  aperture.moveTo(halfSlot, -slotDepth);
  aperture.lineTo(-halfSlot, -slotDepth);
  aperture.absarc(0, 0, radius, 1.5 * Math.PI - insetAngle, -Math.PI / 2 + insetAngle, true);
  aperture.closePath();
  outline.holes.push(aperture);
  return new ExtrudeGeometry(outline, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.0016,
    bevelSize: 0.0016,
    bevelSegments: 1,
    curveSegments: 7
  });
}

export function buildDoorLock(a: Builder, room: keyof typeof chapterKeyLength, keyRole = doorKeyRole) {
  const length = chapterKeyLength[room];
  const [x, y, z] = doorKeyhole;
  const bore = 0.036 * length + 0.0025,
    slotDepth = 0.157 * length + 0.004;
  a.box(x - 0.034, y + (bore - slotDepth) / 2, z, 0.014, bore + slotDepth + 0.009, 2 * bore + 0.006, 'void');
  a.mesh(piercedPlate(bore, 0.02 * length + 0.002, slotDepth), 'brass', x - 0.026, y, z, 0, Math.PI / 2);
  const screws = [0.177, -slotDepth - 0.01];
  for (const screw of screws) {
    a.cyl(x, y + screw, z, 0.009, 0.011, 0.005, 'gild', 10, 0, 0, -Math.PI / 2);
    a.box(x + 0.0028, y + screw, z, 0.0018, 0.0021, 0.013, 'iron', 0.54);
  }
  a.cyl(x - 0.001, y + 0.104, z, 0.055, 0.051, 0.027, 'brass', 18, 0, 0, -Math.PI / 2);
  a.torus(x + 0.012, y + 0.104, z, 0.047, 0.0045, 'gild', 0, Math.PI / 2);
  a.rod([x + 0.007, y + 0.104, z], [x + 0.051, y + 0.104, z], 0.021, 'brass', 0.028, 12);
  const previous = a.kind;
  a.kind = keyRole;
  place(a, [x + 0.236 * length, y, z], Math.PI, () => drawWardKey(a, [0, 0, 0], length));
  a.kind = previous;
}

type KeyWorld = { doorKeys: Mesh[]; exit: { model: Matrix4; inverseModel: Matrix4 } };
const barrel = new Matrix4(),
  mounted = new Matrix4(),
  pivot = new Vector3(),
  offset = new Vector3();
const smooth = (time: number, start: number, end: number) => {
  const t = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return t * t * (3 - 2 * t);
};

export function poseDoorKey(world: KeyWorld, time: number, doorMatrix: Matrix4) {
  if (!world.doorKeys.length) return;
  if (!(time >= 0)) {
    for (const key of world.doorKeys) key.visible = false;
    return;
  }
  const mounted = lockMount(world, time, doorMatrix);
  for (const key of world.doorKeys) {
    key.visible = true;
    if (!key.matrix.equals(mounted)) {
      key.matrix.copy(mounted);
      key.matrixWorldNeedsUpdate = true;
    }
  }
}
function lockMount(world: Pick<KeyWorld, 'exit'>, time: number, doorMatrix: Matrix4) {
  const raised = smooth(time, 0, 0.22),
    inserted = smooth(time, 0.2, 0.47);
  const turned = smooth(time, 0.48, 0.82),
    settled = smooth(time, 0.82, 0.88);
  const angle = -0.21 * (1 - raised) - 1.54 * turned + 0.048 * settled;
  barrel.makeRotationX(angle);
  pivot.set(...doorKeyhole);
  offset.copy(pivot).applyMatrix4(barrel);
  offset.subVectors(pivot, offset);
  offset.x += 0.225 * (1 - inserted) + 0.068 * (1 - raised);
  offset.y -= 0.14 * (1 - raised);
  offset.z += 0.04 * (1 - raised);
  barrel.setPosition(offset);
  return mounted.multiplyMatrices(doorMatrix, world.exit.model).multiply(barrel).multiply(world.exit.inverseModel);
}

export function seatedDoorKey(model: Matrix4) {
  return lockMount({ exit: { model, inverseModel: model.clone().invert() } }, 1, new Matrix4()).clone();
}

export class CarriedKey {
  private source = new Matrix4();
  private hand = new Matrix4();
  private preinsert = new Matrix4();
  private inverseBind = new Matrix4();
  private parentInverse = new Matrix4();
  private frame = new Matrix4();
  private start = new Vector3();
  private end = new Vector3();
  private size = new Vector3();
  private endSize = new Vector3();
  private from = new Quaternion();
  private to = new Quaternion();
  private grip = new Quaternion();
  private tilt = new Euler(-0.2, 0.11, 0, 'YXZ');
  private held = false;
  take(world: KeyWorld, reward: Mesh | undefined, doorMatrix: Matrix4) {
    this.held = false;
    const key = world.doorKeys[0];
    if (!reward?.userData.keyFrame || !key?.userData.keyFrame || !key.parent) return;
    this.source.multiplyMatrices(reward.matrixWorld, reward.userData.keyFrame);
    this.inverseBind.copy(key.userData.keyFrame).invert();
    this.parentInverse.copy(key.parent.matrixWorld).invert();
    this.preinsert
      .multiplyMatrices(key.parent.matrixWorld, lockMount(world, 0, doorMatrix))
      .multiply(key.userData.keyFrame);
    this.held = true;
  }
  pose(world: KeyWorld, camera: PerspectiveCamera, progress: number) {
    if (!this.held) return;
    this.source.decompose(this.start, this.from, this.size);
    const lens = Math.tan((camera.fov * Math.PI) / 360),
      aspect = camera.aspect;
    this.tilt.z = 1.23 - 0.82 * smooth(aspect, 0.7, 1.44);
    this.grip.setFromEuler(this.tilt);
    const halfKeyWidth = this.size.x * (0.5 * Math.cos(this.tilt.z) + 0.16 * Math.sin(this.tilt.z));
    const halfKeyHeight = this.size.x * (0.5 * Math.sin(this.tilt.z) + 0.16 * Math.cos(this.tilt.z));
    const clearance = Math.max(0.14, halfKeyWidth / (0.84 * aspect), halfKeyHeight / 0.72);
    const depth = Math.max(0.25, clearance / lens + this.size.x * 0.07);
    const halfHeight = depth * lens,
      halfWidth = halfHeight * aspect;
    this.end.set(
      Math.min(0.4 * halfWidth, 0.94 * halfWidth - halfKeyWidth),
      -Math.min(0.43 * halfHeight, 0.94 * halfHeight - halfKeyHeight),
      -depth
    );
    this.hand.compose(this.end, this.grip, this.size).premultiply(camera.matrixWorld);
    this.hand.decompose(this.end, this.to, this.endSize);
    const lifted = smooth(progress, 0, 0.27);
    this.start.lerp(this.end, lifted);
    this.from.slerp(this.to, lifted);
    this.preinsert.decompose(this.end, this.to, this.endSize);
    const offered = smooth(progress, 0.61, 1);
    this.start.lerp(this.end, offered);
    this.from.slerp(this.to, offered);
    this.frame
      .compose(this.start, this.from, this.size)
      .premultiply(this.parentInverse)
      .multiply(this.inverseBind);
    for (const mesh of world.doorKeys) {
      mesh.visible = true;
      mesh.matrix.copy(this.frame);
      mesh.matrixWorldNeedsUpdate = true;
    }
  }
}
