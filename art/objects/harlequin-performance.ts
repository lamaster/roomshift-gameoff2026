import { Euler, MathUtils, Matrix4, Quaternion, Vector3 } from 'three';
import type { Pose, XYZ } from '../../src/objects/types';
import { poseMaskRack } from './harlequin-orchestra';
import {
  chinHinge,
  fingerParts,
  fingerRoots,
  headPivot,
  leverLength,
  otherShoulder,
  poseHarlequinBells,
  scissors,
  shoulder,
  springFoot,
  waistPivot
} from './parlour-board-craft';

const step = MathUtils.smoothstep,
  lerp = MathUtils.lerp,
  clamp = MathUtils.clamp;
const yAxis = new Vector3(0, 1, 0),
  liftBase = new Vector3(...springFoot);
const axis = new Vector3(),
  across = new Vector3(),
  through = new Vector3(),
  endA = new Vector3(),
  endB = new Vector3();
const matrix = new Matrix4(),
  part = new Matrix4(),
  local = new Matrix4(),
  body = new Matrix4(),
  head = new Matrix4(),
  hand = new Matrix4();
const rotation = new Quaternion(),
  handRotation = new Quaternion(),
  euler = new Euler(),
  offset = new Vector3(),
  scale = new Vector3();
const armOrigin = new Vector3(),
  armLine = new Vector3(),
  elbowSide = new Vector3(),
  elbow = new Vector3(),
  wrist = new Vector3(),
  cuff = new Vector3(),
  palm = new Vector3();
const liftTop = new Vector3(),
  bodyAt = new Vector3(),
  offsetAt = new Vector3();
const gazeBase = new Vector3(...headPivot);
const stillGaze: XYZ = [0.02, 2.7, 2.2];

type Look = {
  yaw: number;
  pitch: number;
  ySpeed: number;
  pSpeed: number;
  time: number;
  film: boolean;
  entryYaw: number;
  entryPitch: number;
};
const looks = new WeakMap<Pose, Look>();
const lastLift = new WeakMap<Pose, Vector3>();

function followEyes(p: Pose, point: XYZ, attention: number, filming: boolean) {
  const dx = point[0] - headPivot[0],
    dz = point[2] - headPivot[2],
    ahead = Math.max(0.18, dz);
  const yaw = clamp(Math.atan2(dx, ahead) * 1.42, -0.99, 0.99);
  const pitch = clamp(Math.atan2(gazeBase.y + 0.2 - point[1], Math.hypot(dx, ahead)) * 0.75, -0.31, 0.56);
  let look = looks.get(p);
  if (!look || p.reset || p.time < look.time) {
    look = { yaw, pitch, ySpeed: 0, pSpeed: 0, time: p.time, film: false, entryYaw: yaw, entryPitch: pitch };
    looks.set(p, look);
  }
  const dt = Math.max(0, Math.min(0.14, p.time - look.time));
  look.time = p.time;
  if (filming) {
    if (!look.film) {
      look.film = true;
      look.entryYaw = look.yaw;
      look.entryPitch = look.pitch;
    }
  } else {
    look.film = false;
    const rate = attention ? 14 : 8.5,
      k = Math.exp(-rate * dt);
    const yDisp = look.yaw - yaw,
      pDisp = look.pitch - pitch;
    const yStep = (look.ySpeed + rate * yDisp) * dt,
      pStep = (look.pSpeed + rate * pDisp) * dt;
    look.yaw = yaw + (yDisp + yStep) * k;
    look.pitch = pitch + (pDisp + pStep) * k;
    look.ySpeed = (look.ySpeed - rate * yStep) * k;
    look.pSpeed = (look.pSpeed - rate * pStep) * k;
    if (Math.abs(look.yaw - yaw) + Math.abs(look.ySpeed) < 0.00012) {
      look.yaw = yaw;
      look.ySpeed = 0;
    }
    if (Math.abs(look.pitch - pitch) + Math.abs(look.pSpeed) < 0.00012) {
      look.pitch = pitch;
      look.pSpeed = 0;
    }
  }
  return look;
}

function about(out: Matrix4, pivot: XYZ, x: number, y: number, z: number) {
  rotation.setFromEuler(euler.set(x, y, z, 'YXZ'));
  out.makeRotationFromQuaternion(rotation);
  offsetAt.set(...pivot).applyQuaternion(rotation);
  out.setPosition(pivot[0] - offsetAt.x, pivot[1] - offsetAt.y, pivot[2] - offsetAt.z);
  return out;
}
function segment(p: Pose, name: string, from: Vector3, to: Vector3) {
  offset.subVectors(to, from);
  const len = offset.length();
  rotation.setFromUnitVectors(yAxis, offset.multiplyScalar(1 / Math.max(0.00001, len)));
  p.matrix(name, matrix.compose(from, rotation, scale.set(1, len, 1)));
}
function poseLift(p: Pose) {
  liftTop.set(...waistPivot).applyMatrix4(body);
  const previous = lastLift.get(p);
  if (previous) {
    if (!p.reset && previous.distanceToSquared(liftTop) < 1e-18) return;
    previous.copy(liftTop);
  } else lastLift.set(p, liftTop.clone());
  axis.subVectors(liftTop, liftBase);
  const length = axis.length(),
    rise = length / scissors.length;
  axis.multiplyScalar(1 / Math.max(0.001, length));
  across.set(1, 0, 0).addScaledVector(axis, -axis.x).normalize();
  through.crossVectors(across, axis);
  const halfSpan = 0.5 * Math.sqrt(Math.max(0.0001, leverLength * leverLength - rise * rise));
  segment(p, 'jackSpring', liftBase, liftTop);
  for (let i = 0; i < scissors.length; i++)
    for (let j = 0; j < 2; j++) {
      const sign = j ? 1 : -1,
        depth = sign * 0.021;
      endA
        .copy(liftBase)
        .addScaledVector(axis, rise * i)
        .addScaledVector(across, sign * halfSpan)
        .addScaledVector(through, depth);
      endB
        .copy(liftBase)
        .addScaledVector(axis, rise * (i + 1))
        .addScaledVector(across, -sign * halfSpan)
        .addScaledVector(through, depth);
      segment(p, scissors[i][j], endA, endB);
    }
}
function poseWorkingArm(p: Pose, contact: XYZ, grip: number, wind: number, strike: number, reduced: boolean) {
  palm.set(...contact);
  palm.lerp(endA.set(-0.47, 2.28, -1.15), wind * 0.97);
  palm.lerp(reduced ? endA.set(-0.39, 2.25, -0.42) : endA.set(0.012, 2.865, 1.165), Math.min(strike, 1));
  handRotation.setFromEuler(
    euler.set(
      -0.07 * grip - (reduced ? 0.34 : 1.04) * strike + 0.25 * wind,
      0.06 * grip - 0.14 * strike,
      0.08 * grip - 0.39 * strike
    )
  );
  hand.compose(palm, handRotation, scale.set(1, 1, 1));
  wrist.set(-0.02, 0.145, -0.076).applyMatrix4(hand);
  armOrigin.set(...shoulder).applyMatrix4(body);
  armLine.subVectors(wrist, armOrigin);
  const d = Math.max(0.001, armLine.length());
  armLine.multiplyScalar(1 / d);
  const upper = 0.604,
    lower = Math.max(0.55, d - 0.455),
    along = Math.min(upper, (upper * upper - lower * lower + d * d) / (2 * d));
  const span = Math.sqrt(Math.max(0, upper * upper - along * along));
  elbowSide.set(-1, 0.09, -0.26).addScaledVector(armLine, -elbowSide.dot(armLine)).normalize();
  elbow.copy(armOrigin).addScaledVector(armLine, along).addScaledVector(elbowSide, span);
  armLine.subVectors(wrist, elbow);
  const reach = armLine.length();
  armLine.multiplyScalar(1 / Math.max(0.001, reach));
  cuff.copy(elbow).addScaledVector(armLine, Math.min(reach * 0.78, 0.449));
  segment(p, 'upperArm', armOrigin, elbow);
  p.shift('elbow', elbow.x, elbow.y, elbow.z);
  segment(p, 'lowerSleeve', elbow, cuff);
  segment(p, 'armPiston', cuff, wrist);
  p.matrix('hand', hand);
  for (let i = 0; i < fingerParts.length; i++) {
    about(
      local,
      fingerRoots[i],
      (0.18 + i * 0.14) * strike + (0.18 + i * 0.024) * grip + 0.16 * wind,
      (i - 1.5) * 0.33 * strike,
      0
    );
    p.matrix(fingerParts[i], part.multiplyMatrices(hand, local));
  }
}

export function poseHarlequin(p: Pose, point: XYZ | undefined, attention: number, contact: XYZ, bow: number) {
  const shot = p.parlour?.beat === 'rewind' && p.parlour.time === 0 && p.act?.reverse ? undefined : p.parlour;
  const look = followEyes(p, point ?? stillGaze, attention, !!shot);
  const t = shot?.time ?? 0,
    reduced = !!shot?.reduceMotion;
  const lock = step(t, 0.12, 0.68),
    strike = step(t, 2.63, reduced ? 3.48 : 3.34);
  const wind = step(t, 2.08, 2.6) * (1 - strike);
  const spring = reduced ? 0 : 0.55 * Math.sin(Math.PI * step(t, 3.34, 3.77));
  const lift = reduced ? 0.18 * strike : 0.84 * strike + 0.072 * spring;
  const left = step(t, 0.47, 0.94) * (1 - step(t, 1.2, 1.64)),
    right = step(t, 1.37, 1.7) * (1 - step(t, 1.94, 2.34));
  const listen = (left - right) * (reduced ? 0.28 : 1);
  const jawBeat = Math.sin(Math.PI * step(t, 1.12, 1.44)) + 0.7 * Math.sin(Math.PI * step(t, 1.69, 2.05));
  let yaw = look.yaw,
    pitch = look.pitch,
    tilt = -yaw * 0.083,
    faceThePlayer = 0;
  if (shot) {
    faceThePlayer = lock;
    yaw = lerp(look.entryYaw, -0.032, lock) - 0.47 * listen + wind * 0.09;
    pitch =
      lerp(look.entryPitch, 0.22, lock) -
      0.27 * step(t, 1.74, 2.37) +
      wind * 0.09 -
      (reduced ? 0.1 : 0.285) * strike;
    tilt = lerp(-look.entryYaw * 0.083, -0.042, lock) + 0.21 * listen - 0.16 * wind + 0.19 * strike;
  }
  about(
    body,
    waistPivot,
    0.48 * lift - 0.2 * wind,
    0.095 * yaw + 0.13 * wind - 0.072 * lift,
    -0.112 * lift + 0.095 * wind + 0.043 * listen
  );
  bodyAt.setFromMatrixPosition(body);
  bodyAt.x += 0.062 * lift - 0.036 * wind;
  bodyAt.y += 0.505 * lift - 0.023 * wind;
  bodyAt.z += 1.38 * lift - 0.108 * wind;
  body.setPosition(bodyAt);
  p.matrix('torso', body);
  poseMaskRack(p, body, t, reduced);
  about(local, otherShoulder, -0.47 * lift + 0.22 * wind, 0.19 * lift, 0.68 * lift - 0.15 * wind);
  p.matrix('offArm', part.multiplyMatrices(body, local));
  poseLift(p);
  about(local, headPivot, pitch + 0.21 * bow, yaw * 0.91, tilt);
  head.multiplyMatrices(body, local);
  p.matrix('head', head);
  const eyeX = clamp(look.ySpeed * 0.005, -0.017, 0.017) * (1 - faceThePlayer);
  const eyeY = clamp(-look.pSpeed * 0.0027, -0.004, 0.004) * (1 - faceThePlayer);
  p.matrix('irises', part.multiplyMatrices(head, local.makeTranslation(eyeX, eyeY, 0)));
  const open =
    (reduced ? 0.17 : 0.54) * strike - 0.025 * wind + (0.21 * jawBeat + 0.035 * spring) * (reduced ? 0.31 : 1);
  about(local, chinHinge, open, 0, 0);
  p.matrix('chin', part.multiplyMatrices(head, local));
  const rattle = reduced
    ? 0
    : 0.09 * wind + 0.15 * Math.abs(listen) + 0.41 * step(t, 2.67, 3.27) * (1 - step(t, 3.34, 3.74));
  poseHarlequinBells(p, head, attention, bow, rattle, t);
  const moving = p.act?.id.startsWith('rival')
    ? clamp(p.act.t / Math.max(0.001, p.act.duration ?? 0.86), 0, 1)
    : 0;
  const turn = p.act?.reverse ? 1 - moving : moving;
  const grip = step(turn, 0.14, 0.32) * (1 - step(turn, 0.62, 0.84));
  poseWorkingArm(p, contact, grip, wind, strike, reduced);
}
