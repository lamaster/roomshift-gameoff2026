import {
  BufferGeometry,
  Float32BufferAttribute,
  Matrix4,
  Quaternion,
  RingGeometry,
  TorusGeometry,
  Vector3
} from 'three';
import type { Builder } from '../../src/geometry';
import type { Control, Craft, DiagnosticRun, HouseObject, Pose, Words, XYZ } from '../../src/objects/types';
import { finish, place, solid, tau } from '../era-craft';
import {
  capsuleVisible,
  dispatchConnected,
  dispatchHint,
  dispatchTrace,
  distanceFraction,
  incomingMail,
  inletSightEnd,
  inletSightStart,
  mainPipes,
  openings,
  postalJoints,
  postChecks,
  relayCheck,
  postDelivery,
  postGaugeOffset,
  postReceiver,
  postSender,
  postWorkingLength,
  sampleCapsule,
  sampleDispatchDistance,
  senderDistance,
  type DispatchTrace,
  type MainPipe,
  type PipePath,
  type PostalJoint,
  type PostRead
} from '../post-route';
import { chapterKeyLength, drawWardKey } from './ward-key';
import { keyContact } from './key-stand';

const copper = 'mainTube',
  brass = 'mainBrass',
  lip = 'mainLip',
  bore = 'mainBore',
  throat = 'mainThroat',
  rouge = 'mailEnamel',
  ivory = 'mailIvory',
  witness = 'mailGlass';
const iron = 'post-iron',
  worn = 'post-worn',
  steel = 'post-rail';
const mistLight = 'post-condensate',
  mistShade = 'post-condensate-shadow';
const up = new Vector3(0, 1, 0),
  axle = new Vector3(0, 0, 1),
  one = new Vector3(1, 1, 1),
  quarter = Math.PI / 2;
function surfaces(a: Builder) {
  for (const [id, color, metal, glow] of [
    [copper, '#a86243', 0.54, 0.045],
    [brass, '#e2af65', 0.75, 0.1],
    [lip, '#f0bd78', 0.7, 0.13],
    [bore, '#5a4244', 0.2, 0.015],
    [throat, '#312832', 0.12, 0.008],
    [rouge, '#a34037', 0.35, 0.12],
    [ivory, '#f3ddab', 0.25, 0.31],
    [witness, '#c5c4c7', 0.52, 0.18],
    ['post-rail-enamel', '#42527b', 0.32, 0.17],
    ['mail-case-enamel', '#243047', 0.15, 0.06],
    ['mail-case-welt', '#655343', 0.36, 0.07],
    ['mail-opal', '#ffc785', 0.16, 0.82],
    [mistLight, '#d4e0ed', 0.02, 0.68],
    [mistShade, '#a5b4c7', 0.02, 0.31]
  ] as const)
    finish(a, id, color, metal, 0.48, glow).userData.spec = metal;
}
function vector(p: XYZ) {
  return new Vector3(...p);
}
function torus(a: Builder, at: Vector3, direction: Vector3, r: number, tube: number, mat: string, segments = 20) {
  a.add(
    new TorusGeometry(r, tube, 5, segments),
    mat,
    new Matrix4().compose(at, new Quaternion().setFromUnitVectors(axle, direction), one)
  );
}
type CrossSection = { center: Vector3; front: Vector3; side: Vector3 };
function section(path: PipePath, u: number, front?: XYZ): CrossSection {
  const center = path.getPointAt(u),
    tangent = path.getTangentAt(u).normalize();
  const facing = front ? vector(front) : new Vector3(0, -0.4, 0).sub(center);
  facing.addScaledVector(tangent, -facing.dot(tangent)).normalize();
  return { center, front: facing, side: tangent.clone().cross(facing) };
}
function skin(
  a: Builder,
  rows: CrossSection[],
  radius: number,
  t0: number,
  t1: number,
  n: number,
  material: string,
  inside = false
) {
  const positions: number[] = [],
    normals: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  const radial = new Vector3();
  for (const [i, frame] of rows.entries())
    for (let j = 0; j <= n; j++) {
      const t = t0 + ((t1 - t0) * j) / n;
      radial.copy(frame.front).multiplyScalar(Math.cos(t)).addScaledVector(frame.side, Math.sin(t));
      positions.push(
        frame.center.x + radius * radial.x,
        frame.center.y + radius * radial.y,
        frame.center.z + radius * radial.z
      );
      const sign = inside ? -1 : 1;
      normals.push(radial.x * sign, radial.y * sign, radial.z * sign);
      uv.push(j / n, i / (rows.length - 1));
      if (i === rows.length - 1 || j === n) continue;
      const ia = i * (n + 1) + j,
        ib = ia + n + 1;
      if (inside) indices.push(ia, ib, ia + 1, ia + 1, ib, ib + 1);
      else indices.push(ia, ia + 1, ib, ia + 1, ib + 1, ib);
    }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  a.add(g, material, new Matrix4());
}
function slotRail(a: Builder, rows: CrossSection[], theta: number, inner: number, outer: number) {
  const positions: number[] = [],
    normals: number[] = [],
    indices: number[] = [];
  const around = new Vector3(),
    radial = new Vector3(),
    tip = new Vector3(),
    normal = new Vector3(),
    sides = 6;
  for (const [i, row] of rows.entries()) {
    radial.copy(row.front).multiplyScalar(Math.cos(theta)).addScaledVector(row.side, Math.sin(theta));
    around.copy(row.side).multiplyScalar(Math.cos(theta)).addScaledVector(row.front, -Math.sin(theta));
    for (let j = 0; j <= sides; j++) {
      const t = (j * tau) / sides,
        depth = 0.5 * (outer + inner) + 0.009 + (0.5 * (outer - inner) + 0.007) * Math.cos(t);
      tip
        .copy(row.center)
        .addScaledVector(radial, depth)
        .addScaledVector(around, 0.016 * Math.sin(t));
      normal.copy(radial).multiplyScalar(Math.cos(t)).addScaledVector(around, Math.sin(t)).normalize();
      positions.push(tip.x, tip.y, tip.z);
      normals.push(normal.x, normal.y, normal.z);
      if (i + 1 < rows.length && j < sides) {
        const k = i * (sides + 1) + j,
          m = k + sides + 1;
        indices.push(k, k + 1, m, k + 1, m + 1, m);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  g.setIndex(indices);
  a.add(g, lip, new Matrix4());
}
function pipeEnd(a: Builder, row: CrossSection, tangent: Vector3, inner: number, outer: number, metal: string) {
  a.add(
    new RingGeometry(inner, outer, 22),
    metal,
    new Matrix4().compose(row.center, new Quaternion().setFromUnitVectors(axle, tangent), one)
  );
}
function conduit(
  a: Builder,
  path: PipePath,
  spindle?: PostalJoint,
  start = 0.01,
  end = path.getLength() - 0.01,
  covered = false,
  bands?: 1 | 2
) {
  const length = end - start;
  if (length < 0.004) return;
  const n = Math.max(2, Math.ceil(length / (spindle ? 0.094 : 0.145)));
  const sample = (u: number) => section(path, (start + u * length) / path.getLength(), spindle?.normal);
  const rows = Array.from({ length: n + 1 }, (_, i) => sample(i / n));
  const outer = spindle ? 0.201 : 0.189,
    inner = spindle ? 0.177 : 0.171,
    window = spindle ? 0.66 : 0.78;
  const material = spindle ? brass : covered ? worn : copper;
  if (covered) skin(a, rows, outer, -Math.PI, Math.PI, 19, material);
  else {
    skin(a, rows, outer, window, tau - window, 14, material);
    skin(a, rows, inner, window, tau - window, 14, bore, true);
    for (const sign of [-1, 1]) slotRail(a, rows, sign * window, inner, outer);
  }
  const angleAt = (u: number) => path.getTangentAt((start + u * length) / path.getLength()).normalize();
  for (const tip of [0, 1]) {
    const width = Math.min(0.36, 0.13 / length),
      a0 = tip ? 1 - width : 0,
      b0 = tip ? 1 : width;
    const ring = [sample(a0), sample(b0)];
    if (!covered) skin(a, ring, outer + 0.003, -Math.PI, Math.PI, 20, material);
    skin(a, ring, inner - 0.003, -Math.PI, Math.PI, 22, throat, true);
    const frame = tip ? rows[n] : rows[0],
      direction = angleAt(tip);
    pipeEnd(a, frame, direction.clone().multiplyScalar(tip ? 1 : -1), inner, outer + 0.003, lip);
    const inset = tip ? 1 - width * 0.33 : width * 0.33;
    torus(
      a,
      sample(inset).center,
      angleAt(inset),
      outer + 0.004,
      spindle ? 0.018 : 0.02,
      spindle ? lip : worn,
      19
    );
  }
  if (!spindle) {
    const count = Math.floor(length / 1.15);
    for (let i = 1; i <= count; i++) {
      const u = i / (count + 1);
      if (!bands || i % 3 === 0) {
        torus(a, sample(u).center, angleAt(u), outer + 0.005, 0.015, covered ? steel : brass, 18);
        continue;
      }
      const mark = [0, 0.1, -0.1, 0.2, -0.2]
        .map((offset) => u + offset / length)
        .find((t) => {
          if (t <= 0.04 || t >= 0.96) return false;
          const center = sample(t).center,
            axis = angleAt(t);
          return (['x', 'y', 'z'] as const).every(
            (k) =>
              !a.grid.onCut(
                center[k],
                0.22 * Math.sqrt(Math.max(0, 1 - axis[k] * axis[k])) + 0.061 * Math.abs(axis[k])
              )
          );
        });
      if (mark === undefined) continue;
      const axis = angleAt(mark),
        at = sample(mark).center;
      if (bands === 1) torus(a, at, axis, outer + 0.007, 0.025, ivory, 20);
      else {
        torus(a, at, axis, outer + 0.006, 0.03, 'post-rail-enamel', 20);
        for (const sign of [-1, 1])
          torus(a, at.clone().addScaledVector(axis, 0.045 * sign), axis, outer + 0.007, 0.012, witness, 19);
      }
    }
  }
}
function mainConduit(a: Builder, p: MainPipe) {
  const path = p.curve,
    length = path.getLength();
  if (p.id === 'inlet') {
    conduit(a, path, undefined, incomingMail[0] - 4.72, inletSightStart, true);
    conduit(a, path, undefined, inletSightEnd, length - 0.009);
    return;
  }
  if (p.id === 'exchange' && p.b) {
    const top = postalJoints[p.b[0]].ports[p.b[1]][1],
      upper = length - top + postReceiver[1] + 0.364;
    const bottom = upper - 0.637;
    conduit(a, path, undefined, 0.009, bottom);
    conduit(a, path, undefined, upper, relayCheck.distance - 0.235);
    conduit(a, path, undefined, relayCheck.distance + 0.231, length - 0.009);
    return;
  }
  const check = postChecks.find((c) => c.pipeId === p.id);
  if (check) {
    conduit(a, path, undefined, 0.009, check.distance - 0.235);
    conduit(a, path, undefined, check.distance + 0.231, length - 0.009);
    return;
  }
  const finish = p.id === 'delivery' ? length - 0.365 : length - 0.009;
  conduit(a, path, undefined, 0.009, finish, false, p.bands);
}
const reliefValves = postChecks.map((check) => {
  const port = check.exhaust.getPointAt(1),
    normal = check.exhaust.getTangentAt(1).normalize();
  return {
    check,
    port,
    normal,
    pivot: port.clone().addScaledVector(up, 0.119).addScaledVector(normal, 0.016).toArray(),
    axle: normal.clone().cross(up).normalize().toArray()
  };
});
function reliefValve(kit: Craft, valve: (typeof reliefValves)[number]) {
  const { check, port: reliefPort, normal: reliefNormal, pivot: reliefPivot, axle: reliefAxle } = valve;
  const a = kit.a,
    position = vector(check.center),
    front = vector(check.normal);
  const outward = position.clone().addScaledVector(front, 0.237),
    side = new Vector3().crossVectors(up, front).normalize();
  const mark = (x: number, y: number, depth = 0) =>
    outward.clone().addScaledVector(side, x).addScaledVector(up, y).addScaledVector(front, depth).toArray() as XYZ;
  kit.part('hangers', () => {
    const [x, y, z] = check.center,
      path = check.exhaust;
    a.lathe(
      x,
      y - 0.245,
      z,
      [
        [0.197, 0],
        [0.209, 0.018],
        [0.208, 0.055],
        [0.231, 0.081],
        [0.244, 0.15],
        [0.244, 0.378],
        [0.226, 0.424],
        [0.209, 0.446],
        [0.205, 0.488]
      ],
      worn,
      22
    );
    let start = 0;
    while (start < 0.87 && path.getPointAt(start).distanceToSquared(position) < 0.246 * 0.246) start += 0.025;
    const outletFace = side.toArray();
    const rows = Array.from({ length: 12 }, (_, i) => section(path, start + ((1 - start) * i) / 11, outletFace));
    skin(a, rows, 0.103, 0, tau, 15, brass);
    skin(a, rows, 0.077, 0, tau, 15, throat, true);
    pipeEnd(a, rows[11], reliefNormal, 0.077, 0.107, lip);
    torus(a, reliefPort, reliefNormal, 0.107, 0.013, lip, 18);
    const collar = path.getPointAt(0.83);
    torus(a, collar, path.getTangentAt(0.83), 0.105, 0.012, worn, 15);
    for (const y of [-0.218, 0.218]) torus(a, position.clone().addScaledVector(up, y), up, 0.205, 0.022, worn, 18);
    a.rod(mark(0, 0, -0.09), mark(0, 0, -0.001), 0.215, iron, 0.195, 16);
    torus(a, outward, front, 0.175, 0.017, brass, 17);
    for (const y of [0.047, -0.044]) {
      a.rod(mark(-0.095, y + 0.039, 0.01), mark(0, y - 0.027, 0.014), 0.013, ivory, 0.017, 6);
      a.rod(mark(0, y - 0.027, 0.014), mark(0.095, y + 0.039, 0.01), 0.017, ivory, 0.013, 6);
    }
  });
  kit.part(check.cover, () => {
    const plug = reliefPort.clone().addScaledVector(reliefNormal, 0.017);
    a.rod(plug.toArray(), plug.clone().addScaledVector(reliefNormal, 0.016).toArray(), 0.096, rouge, 0.09, 16);
    a.rod(reliefPivot, plug.toArray(), 0.014, brass, 0.016, 8);
    const pivot = vector(reliefPivot),
      axis = vector(reliefAxle);
    a.rod(
      pivot.clone().addScaledVector(axis, -0.05).toArray(),
      pivot.addScaledVector(axis, 0.05).toArray(),
      0.021,
      lip,
      undefined,
      9
    );
  });
}
function mounted(a: Builder, j: PostalJoint, build: () => void) {
  const first = a.parts.length;
  build();
  const transform = new Matrix4().makeBasis(vector(j.horizontal), up, vector(j.normal)).setPosition(...j.center);
  for (let k = first; k < a.parts.length; k++) a.parts[k].m.premultiply(transform);
}
function rearDepth(j: PostalJoint) {
  return 4.68 - Math.max(Math.abs(j.center[0]), Math.abs(j.center[2]));
}
function hanger(kit: Craft, j: PostalJoint) {
  const a = kit.a,
    depth = rearDepth(j);
  kit.part('hangers', () =>
    mounted(a, j, () => {
      a.box(0, -0.035, -depth, 0.46, 0.47, 0.095, iron);
      a.box(0, -0.025, -depth + 0.055, 0.35, 0.35, 0.065, worn);
      for (const x of [-0.165, 0.165])
        for (const y of [-0.19, 0.13]) {
          const seat = a.grid.onCut(j.center[1] + y, 0.041) ? y - Math.sign(y) * 0.08 : y;
          a.cyl(x, seat, -depth + 0.064, 0.033, 0.033, 0.04, lip, 6, Math.PI / 2);
        }
      a.rod([0, 0.02, -depth + 0.05], [0, 0.02, -0.345], 0.078, steel, undefined, 10);
      a.rod([0, -0.21, -depth + 0.05], [0, -0.017, -0.341], 0.047, worn, undefined, 8);
      a.cyl(0, 0, -0.322, 0.2, 0.23, 0.11, iron, 16, Math.PI / 2);
      a.cyl(0, 0, -0.277, 0.155, 0.18, 0.056, brass, 18, Math.PI / 2);
      a.torus(0, 0, -0.273, 0.261, 0.02, worn);
      const axis = j.horizontal[0] ? 0 : 2;
      const blocked = (t: number, spoke: boolean) => {
        const radius = spoke ? 0.2 : 0.225,
          extent = spoke ? 0.064 : 0.036,
          c = Math.cos(t),
          s = Math.sin(t);
        return (
          a.grid.onCut(j.center[axis] + j.horizontal[axis] * radius * c, extent * Math.abs(c) + 0.017) ||
          a.grid.onCut(j.center[1] + radius * s, extent * Math.abs(s) + 0.017)
        );
      };
      let phase = 0,
        fewest = Infinity;
      for (let n = 0; n < 16; n++) {
        const angle = (n * Math.PI) / 32;
        let overlap = 0;
        for (let i = 0; i < 8; i++) overlap += Number(blocked(angle + (i * Math.PI) / 4, false));
        for (let i = 0; i < 4; i++) overlap += Number(blocked(angle + i * quarter, true));
        if (overlap < fewest) {
          phase = angle;
          fewest = overlap;
        }
        if (!overlap) break;
      }
      const fitted = (t: number, spoke: boolean) =>
        [0, 0.06, -0.06, 0.12, -0.12, 0.19, -0.19]
          .map((offset) => t + offset)
          .find((angle) => !blocked(angle, spoke));
      for (let i = 0; i < 8; i++) {
        const t = fitted(phase + (i * Math.PI) / 4, false),
          r = 0.225;
        if (t === undefined) continue;
        a.box(r * Math.cos(t), r * Math.sin(t), -0.25, 0.07, 0.029, 0.027, i % 2 === 0 ? brass : worn, 0, 0, t);
      }
      for (let i = 0; i < 4; i++) {
        const t = fitted(phase + i * quarter, true);
        if (t === undefined) continue;
        a.rod(
          [0.14 * Math.cos(t), 0.14 * Math.sin(t), -0.283],
          [0.26 * Math.cos(t), 0.26 * Math.sin(t), -0.273],
          0.018,
          brass,
          undefined,
          6
        );
      }
    })
  );
}
function handle(j: PostalJoint) {
  const [inlet, outlet] = openings(j, j.start);
  const radial = j.straight
    ? j.vectors[(inlet + 1) & 3].clone()
    : j.vectors[inlet].clone().add(j.vectors[outlet]).normalize();
  return vector(j.center)
    .addScaledVector(radial, j.straight ? 0.42 : 0.53)
    .addScaledVector(vector(j.normal), 0.185);
}
function fitting(kit: Craft, j: PostalJoint) {
  const a = kit.a;
  hanger(kit, j);
  kit.part(j.id, () => {
    conduit(a, j.paths[j.start], j);
    if (j.paired) {
      conduit(a, j.paths[(j.start + 2) & 3], j);
      const first = j.paths[j.start].getPointAt(0.5),
        second = j.paths[(j.start + 2) & 3].getPointAt(0.5),
        normal = vector(j.normal);
      first.addScaledVector(normal, -0.199);
      second.addScaledVector(normal, -0.199);
      a.rod(first.toArray(), second.toArray(), 0.047, worn, 0.047, 8);
      for (const point of [first, second]) torus(a, point, normal, 0.068, 0.014, brass, 12);
    }
    const knob = handle(j),
      normal = vector(j.normal),
      tip = knob.clone().addScaledVector(normal, -0.102);
    const drive = vector(j.center).addScaledVector(normal, -0.237),
      elbow = knob.clone().addScaledVector(normal, -0.422);
    a.rod(drive.clone().addScaledVector(normal, -0.05).toArray(), drive.toArray(), 0.082, worn, undefined, 11);
    a.rod(drive.toArray(), elbow.toArray(), 0.03, brass, 0.026, 9);
    a.rod(elbow.toArray(), tip.toArray(), 0.031, brass, 0.038, 9);
    a.rod(tip.toArray(), knob.toArray(), 0.05, lip, undefined, 12);
    a.ball(knob.x, knob.y, knob.z, 0.101, 0.101, 0.101, rouge, 11);
    for (const h of [-0.046, 0.042])
      torus(a, knob.clone().addScaledVector(normal, h), normal, 0.088, 0.007, lip, 14);
    torus(a, knob.clone().addScaledVector(normal, -0.045), normal, 0.076, 0.009, lip, 12);
  });
  const axis = j.horizontal[0] ? 0 : 2;
  const markX =
    [-0.48, -0.595, -0.365].find((x) => !a.grid.onCut(j.center[axis] + j.horizontal[axis] * x, 0.065)) ?? -0.48;
  const markY =
    [0, -0.12, 0.12, -0.18, 0.18].find((y) =>
      [-0.606, -0.272, -0.56, -0.361].every((offset) => !a.grid.onCut(j.center[1] + y + offset, 0.062))
    ) ?? 0;
  kit.part('hangers', () =>
    mounted(a, j, () => {
      a.rod([-0.1, -0.15, -0.31], [markX, markY - 0.49, -0.24], 0.027, steel, undefined, 7);
      a.box(markX, markY - 0.44, -0.218, 0.148, 0.329, 0.07, iron);
      for (const y of [-0.606, -0.272]) a.cyl(markX, markY + y, -0.17, 0.056, 0.056, 0.041, brass, 9);
      for (const x of [markX - 0.052, markX + 0.052])
        a.rod([x, markY - 0.602, -0.155], [x, markY - 0.277, -0.155], 0.009, lip, undefined, 5);
      a.rod(
        [markX - 0.039, markY - 0.58, -0.148],
        [markX - 0.039, markY - 0.298, -0.148],
        0.006,
        witness,
        undefined,
        5
      );
    })
  );
  kit.part(j.id + 'flag', () =>
    mounted(a, j, () => {
      a.ball(markX, markY - 0.551, -0.162, 0.046, 0.047, 0.032, ivory, 9);
      a.cyl(markX, markY - 0.57, -0.162, 0.043, 0.043, 0.027, rouge, 9);
    })
  );
}
const receiverYaw = 0.47 * Math.PI;
const receiverRight: XYZ = [Math.cos(receiverYaw), 0, -Math.sin(receiverYaw)];
const receiverFront: XYZ = [Math.sin(receiverYaw), 0, Math.cos(receiverYaw)];
function receiverPoint(x: number, y: number, z: number): XYZ {
  return [
    postDelivery[0] + receiverRight[0] * x + receiverFront[0] * z,
    postDelivery[1] + y,
    postDelivery[2] + receiverRight[2] * x + receiverFront[2] * z
  ];
}
const hammerPivot = receiverPoint(0.32, -0.214, 0.135),
  gongFoot = receiverPoint(0.672, -0.27, 0.112),
  signalPivot = receiverPoint(0.361, 0.074, -0.041);
const keyInCapsule: XYZ = [0, 0.004, 0.036],
  keyRoll = -1.41,
  presentationRoll = 1.19,
  drawerTravel = 0.341;
const offered = vector(keyInCapsule).applyAxisAngle(axle, presentationRoll);
const deliveredKey = receiverPoint(offered.x, offered.y, offered.z + drawerTravel);
const receivingShot = {
  eye: receiverPoint(0.24, 0.211, 1.235),
  look: receiverPoint(0.091, -0.024, 0.236),
  fov: 53
};
const lampLens: XYZ = [-0.208, 0.16, 0.478];
const lampTarget: XYZ = [0, 0, keyInCapsule[2] + drawerTravel];
const caseLight = { point: receiverPoint(...lampLens), color: [1, 0.79, 0.56] as XYZ, power: 0 };
const carrierBasis = new Matrix4().makeRotationZ(Math.PI).multiply(new Matrix4().makeRotationY(receiverYaw));
const carrierHome = carrierBasis.clone().setPosition(...postSender),
  inverseCarrierHome = carrierHome.clone().invert();
const shellHinge: XYZ = [0, 0.185, 0.004];
const drawerSleeves = Array.from({ length: 6 }, (_, index) => 'receiptSleeve' + index);

function carrierPart(kit: Craft, name: string, draw: (a: Builder) => void) {
  kit.part(name, () => {
    const a = kit.a,
      first = a.parts.length;
    draw(a);
    for (let i = first; i < a.parts.length; i++) a.parts[i].m.premultiply(carrierHome);
  });
}

function capsuleShell(a: Builder, front: boolean) {
  const arc = Math.PI - 0.022,
    start = front ? -Math.PI / 2 + 0.011 : Math.PI / 2 + 0.011;
  const sweep = (profile: number[][], material: string) => {
    const points = profile.map(([radius, y]) => new a.T.Vector2(radius, y));
    a.add(new a.T.LatheGeometry(points, 14, start, arc), material, new Matrix4());
  };
  const outside = [
    [0.027, -0.181],
    [0.084, -0.174],
    [0.109, -0.159],
    [0.117, -0.146],
    [0.117, -0.123],
    [0.11, -0.103],
    [0.11, 0.103],
    [0.117, 0.123],
    [0.117, 0.146],
    [0.107, 0.16],
    [0.081, 0.174],
    [0.027, 0.18]
  ];
  const inside = [
    [0, 0.177],
    [0, 0.171],
    [0.076, 0.164],
    [0.1, 0.148],
    [0.103, 0.125],
    [0.097, 0.102],
    [0.097, -0.102],
    [0.104, -0.124],
    [0.102, -0.145],
    [0.078, -0.163],
    [0, -0.169],
    [0, -0.176]
  ];
  sweep(outside, rouge);
  sweep([outside[outside.length - 1], ...inside, outside[0]], throat);
  sweep(
    [
      [0.11, -0.082],
      [0.112, -0.078],
      [0.112, 0.078],
      [0.11, 0.082]
    ],
    ivory
  );
  for (const sign of [-1, 1]) {
    const band =
      sign === 1
        ? [
            [0.116, 0.12],
            [0.12, 0.122],
            [0.12, 0.139],
            [0.117, 0.142]
          ]
        : [
            [0.117, -0.142],
            [0.12, -0.139],
            [0.12, -0.122],
            [0.116, -0.12]
          ];
    sweep(band, brass);
    sweep(
      [
        [0.111, 0.077 * sign - 0.003],
        [0.114, 0.077 * sign - 0.002],
        [0.114, 0.077 * sign + 0.002],
        [0.111, 0.077 * sign + 0.003]
      ],
      worn
    );
  }
  for (const side of [-1, 1]) {
    const profile = [...outside, ...inside].map(([radius, y]): [number, number] => [side * radius, y]);
    solid(a, profile, front ? 0.0014 : -0.0037, 0.0023, brass);
  }
  if (front) {
    const frontAt = (x: number, y: number): XYZ => [x, y, Math.sqrt(0.113 * 0.113 - x * x) + 0.0017];
    const corners = [
      frontAt(-0.039, 0.021),
      frontAt(0.039, 0.021),
      frontAt(0.039, -0.024),
      frontAt(-0.039, -0.024)
    ];
    for (let i = 0; i < 4; i++) a.rod(corners[i], corners[(i + 1) % 4], 0.0035, worn, undefined, 6);
    a.rod(corners[0], frontAt(0, -0.004), 0.0039, worn, undefined, 6);
    a.rod(frontAt(0, -0.004), corners[1], 0.0039, worn, undefined, 6);
    for (const x of [-0.023, 0.023]) {
      a.rod([x, 0.171, 0.023], [x, shellHinge[1], shellHinge[2]], 0.0062, brass, undefined, 8);
      a.rod(
        [x - 0.009, shellHinge[1], shellHinge[2]],
        [x + 0.009, shellHinge[1], shellHinge[2]],
        0.008,
        brass,
        undefined,
        10
      );
    }
  } else {
    a.rod(
      [-0.035, shellHinge[1], shellHinge[2]],
      [0.035, shellHinge[1], shellHinge[2]],
      0.0048,
      steel,
      undefined,
      10
    );
    a.rod([0, 0.172, -0.026], shellHinge, 0.008, worn, 0.007, 8);
    a.rod(
      [-0.012, shellHinge[1], shellHinge[2]],
      [0.012, shellHinge[1], shellHinge[2]],
      0.008,
      worn,
      undefined,
      10
    );
  }
}

function keyedCarrier(kit: Craft) {
  carrierPart(kit, 'mailCartridge', (a) => capsuleShell(a, false));
  carrierPart(kit, 'mailCartridgeLid', (a) => capsuleShell(a, true));
  carrierPart(kit, 'receiptRunner', (a) => {
    a.rod([0, 0, -0.101], [0, 0, -0.07], 0.043, worn, 0.038, 14);
    a.rod([0, 0, -0.075], [0, 0, -0.016], 0.036, brass, undefined, 16);
    torus(a, new Vector3(0, 0, -0.018), axle, 0.035, 0.0023, worn, 16);
  });
  for (const [index, name] of drawerSleeves.entries()) {
    carrierPart(kit, name, (a) => {
      const r = 0.0315 - 0.0037 * index,
        tip = -0.014 + 0.0018 * index;
      a.rod([0, 0, tip - 0.072], [0, 0, tip], r, index % 2 === 0 ? steel : brass, undefined, 14);
      torus(a, new Vector3(0, 0, tip - 0.0021), axle, r, 0.0016, worn, 16);
      if (index === drawerSleeves.length - 1) a.rod([0, 0, tip - 0.003], [0, 0, 0.002], r, worn, 0.024, 12);
    });
  }
  carrierPart(kit, 'keyRack', (a) => {
    const rim: [number, number][] = [
      [-0.042, -0.145],
      [0.042, -0.145],
      [0.064, -0.131],
      [0.078, -0.099],
      [0.078, 0.097],
      [0.064, 0.124],
      [0.043, 0.145],
      [-0.043, 0.145],
      [-0.064, 0.124],
      [-0.078, 0.097],
      [-0.078, -0.099],
      [-0.064, -0.131]
    ];
    solid(a, rim, -0.007, 0.014, worn);
    solid(
      a,
      rim.map(([x, y]) => [x * 0.979, y * 0.984]),
      0.007,
      0.0052,
      brass
    );
    solid(
      a,
      rim.map(([x, y]) => [x * 0.943, y * 0.965]),
      0.0122,
      0.006,
      'mail-case-enamel'
    );
    for (const sign of [-1, 1]) {
      const y = sign * 0.116;
      for (const side of [-1, 1]) {
        a.rod(
          [side * 0.061, y - sign * 0.019, 0.0188],
          [side * 0.049, y + 0.001 * sign, 0.0188],
          0.0017,
          'mail-case-welt',
          undefined,
          5
        );
        a.rod(
          [side * 0.049, y + 0.001 * sign, 0.0188],
          [side * 0.038, y + sign * 0.009, 0.0188],
          0.0017,
          'mail-case-welt',
          undefined,
          5
        );
      }
    }
    for (const [x, y] of [
      [-0.026, 0.085],
      [0.018, -0.049]
    ]) {
      a.rod([x, y, 0.018], [x, y, 0.036], 0.0058, worn, undefined, 8);
      const at: XYZ = [x, y, 0.036],
        lipEnd: XYZ = [x + 0.002, y + 0.003, 0.041];
      a.rod(at, lipEnd, 0.005, brass, 0.004, 8);
    }
  });
  carrierPart(kit, 'keyImpression', (a) =>
    keyContact(a, keyInCapsule, chapterKeyLength.post, keyRoll, 0.019, '#161b2b')
  );
  carrierPart(kit, 'reward-key', (a) => drawWardKey(a, keyInCapsule, chapterKeyLength.post, keyRoll));
}

function inspectionLamp({ a, part }: Craft) {
  const lens = vector(lampLens),
    direction = vector(lampTarget).sub(lens).normalize();
  const point = (distance: number) => lens.clone().addScaledVector(direction, distance).toArray();
  part('hangers', () =>
    place(a, postDelivery, receiverYaw, () => {
      a.rod([-0.151, -0.251, 0.087], [-0.224, -0.248, 0.128], 0.019, worn, undefined, 9);
      a.rod([-0.224, -0.248, 0.128], [-0.244, 0.129, 0.286], 0.015, brass, undefined, 9);
      a.rod([-0.244, 0.129, 0.286], point(-0.073), 0.014, brass, 0.011, 9);
      a.rod(point(-0.081), point(-0.042), 0.024, worn, 0.03, 14);
      a.rod(point(-0.042), point(-0.007), 0.03, worn, 0.045, 16);
      torus(a, lens.clone().addScaledVector(direction, -0.005), direction, 0.041, 0.0048, brass, 18);
      a.rod(point(-0.007), point(-0.004), 0.038, throat, undefined, 16);
    })
  );
  part('inspectionLens', () =>
    place(a, postDelivery, receiverYaw, () => {
      a.rod(point(-0.002), point(0.002), 0.035, 'mail-opal', 0.033, 16);
    })
  );
}

function receiptBell({ a, part }: Craft) {
  const fixture = (body: string, draw: () => void) => part(body, () => place(a, postDelivery, receiverYaw, draw));
  fixture('hangers', () => {
    a.box(0.397, -0.31, 0.016, 0.746, 0.06, 0.292, iron);
    a.box(0.381, -0.282, 0.033, 0.741, 0.022, 0.262, worn);
    a.rod([0.143, -0.479, 0.014], [0.741, -0.338, 0.014], 0.033, worn, 0.023, 8);
    a.lathe(
      0.672,
      -0.279,
      0.112,
      [
        [0.134, 0],
        [0.141, 0.01],
        [0.125, 0.033],
        [0.063, 0.052],
        [0.04, 0.092],
        [0.035, 0.161]
      ],
      brass,
      16
    );
    a.rod([0.33, -0.28, -0.12], [0.361, 0.074, -0.076], 0.032, worn, undefined, 8);
    a.rod([0.258, 0.074, -0.041], [0.465, 0.074, -0.041], 0.026, brass, undefined, 10);
    a.rod([0.32, -0.214, 0.01], [0.32, -0.214, 0.166], 0.042, steel, undefined, 10);
  });
  fixture('receiptGong', () => {
    a.lathe(
      0.672,
      -0.172,
      0.112,
      [
        [0.166, 0],
        [0.177, 0.009],
        [0.177, 0.025],
        [0.156, 0.041],
        [0.144, 0.077],
        [0.113, 0.12],
        [0.074, 0.146],
        [0.037, 0.161],
        [0.018, 0.163]
      ],
      lip,
      24
    );
    a.torus(0.672, -0.151, 0.112, 0.169, 0.007, brass, Math.PI / 2);
    a.cyl(0.672, 0.003, 0.112, 0.024, 0.027, 0.034, worn, 8);
  });
  fixture('receiptHammer', () => {
    a.rod([0.147, -0.202, -0.022], [0.162, -0.199, 0.124], 0.014, steel, undefined, 8);
    a.rod([0.162, -0.199, 0.124], [0.32, -0.214, 0.135], 0.015, steel, 0.021, 8);
    a.rod([0.32, -0.214, 0.135], [0.453, -0.094, 0.135], 0.017, brass, 0.013, 8);
    a.ball(0.453, -0.094, 0.135, 0.039, 0.033, 0.034, worn, 10);
  });
  fixture('receiptSignal', () => {
    a.box(0.361, 0.074, 0.1, 0.23, 0.023, 0.27, brass);
    a.box(0.361, 0.059, 0.1, 0.196, 0.01, 0.234, rouge);
    const y = 0.052,
      A: XYZ = [0.285, y, 0.162],
      B: XYZ = [0.361, y, 0.091],
      C: XYZ = [0.437, y, 0.162],
      D: XYZ = [0.285, y, 0.049],
      E: XYZ = [0.437, y, 0.049];
    for (const [a0, a1] of [
      [A, B],
      [B, C],
      [A, D],
      [D, E],
      [E, C],
      [C, A]
    ])
      a.rod(a0, a1, 0.0055, ivory, undefined, 6);
  });
}
const gaugeCenter: XYZ = [postGaugeOffset, -1.82, -3.848];
function workingParts(kit: Craft) {
  const { a, part } = kit;
  part('gaugeNeedle', () => {
    const [x, y, z] = gaugeCenter;
    solid(
      a,
      [
        [x - 0.025, y - 0.113],
        [x + 0.025, y - 0.113],
        [x + 0.018, y + 0.329],
        [x, y + 0.547],
        [x - 0.018, y + 0.329]
      ],
      z,
      0.013,
      'post-drain'
    );
    a.cyl(x, y, z + 0.017, 0.044, 0.047, 0.025, brass, 12, Math.PI / 2);
  });
  keyedCarrier(kit);
  part('inletGate', () => {
    const [x, y, z] = postSender;
    a.cyl(x, y - 0.265, z, 0.158, 0.158, 0.02, brass, 20);
    a.rod([x + 0.195, y - 0.265, z - 0.103], [x + 0.195, y - 0.265, z + 0.103], 0.018, steel, undefined, 8);
    a.rod([x + 0.137, y - 0.265, z], [x + 0.195, y - 0.265, z], 0.015, worn, undefined, 7);
  });
  part('deliveryPiston', () => {
    const [x, y, z] = postDelivery;
    a.cyl(x, y - 0.1, z, 0.132, 0.132, 0.043, brass, 16);
    a.torus(x, y - 0.079, z, 0.112, 0.009, rouge, Math.PI / 2);
    a.cyl(x, y - 0.167, z, 0.048, 0.052, 0.098, worn, 9);
  });
  receiptBell(kit);
  inspectionLamp(kit);
}
const controls: Control[] = postalJoints.map((j) => ({
  id: j.id,
  label: j.name,
  point: handle(j).toArray(),
  pivot: j.center,
  axis: j.normal,
  step: quarter,
  min: 0,
  max: 3,
  start: j.start,
  goal: j.goal,
  wrap: true,
  tapStep: 1,
  voice: 'metal'
}));
const incompletePressure: Words = [
  'Давление падает. Соедините магистраль с западным приёмником.',
  'Pressure is falling. Connect the line to the west receiver.'
];
const sealedPressure: Words = ['Давление в норме.', 'The line is pressurised.'];
function pressureReport(read: PostRead): Words {
  return dispatchConnected(read) ? sealedPressure : incompletePressure;
}

const airChargeTime = 0.6,
  ventDuration = 1.9;
const pulseParts = ['airCrest', 'airWake'] as const;
const exhaustParts = ['ventWisp0', 'ventWisp1', 'ventWisp2', 'ventWisp3', 'ventWisp4'] as const;

export function pressureTest(read: PostRead): DiagnosticRun {
  const trace = dispatchTrace(read);
  const length = trace.distance - senderDistance;
  const travelTime = Math.max(0.68, Math.min(7.5, length / 3.5));
  const arrival = airChargeTime + travelTime;
  const position = new Vector3(),
    direction = new Vector3();
  const vent = trace.complete ? 0 : ventDuration;
  return {
    duration: arrival + vent,
    message: trace.complete
      ? sealedPressure
      : [
          'Испытание давлением. Проследите за воздухом до места утечки.',
          'Pressure test. Follow the air to the leak.'
        ],
    sample(elapsed) {
      const t = Math.max(0, Math.min(1, (elapsed - airChargeTime) / travelTime));
      const distance = t === 1 ? trace.distance : senderDistance + length * t;
      sampleDispatchDistance(trace, distance, position, direction);
      if (vent && elapsed >= arrival)
        return { point: position.toArray(), stage: 'stop', detail: elapsed - arrival };
      return { point: position.toArray(), stage: 'travel', detail: distance };
    }
  };
}

function buildPressureTest({ a, part }: Craft) {
  const [x, y, z] = postSender;
  const cast = a.cast;
  a.cast = 0;
  for (const [index, name] of pulseParts.entries()) {
    part(name, () => {
      const radius = index ? 0.089 : 0.119;
      for (let i = 0; i < 3; i++) {
        const angle = (i * tau) / 3 + index * 0.63;
        const material = i === 1 ? mistShade : mistLight;
        a.mesh(
          new TorusGeometry(radius, i === 1 ? 0.013 : 0.018, 5, 9, 1.24 - i * 0.13),
          material,
          x,
          y,
          z,
          Math.PI / 2,
          0,
          angle
        );
        const dx = Math.cos(angle) * radius,
          dz = Math.sin(angle) * radius;
        a.rod([x + dx * 0.81, y - 0.142, z + dz * 0.86], [x + dx, y - 0.002, z + dz], 0.003, material, 0.014, 5);
      }
    });
  }
  part('ventJet', () => {
    for (let i = 0; i < 3; i++) {
      const side = (i - 1) * 0.032,
        stagger = 0.029 * i;
      const root: XYZ = [x + side * 0.52, y + 0.004, z + 0.019 * i];
      const neck: XYZ = [x + side, y + 0.085 + stagger, z + 0.027 + 0.017 * i];
      const ridge: XYZ = [x + side * 1.8 + 0.007 * i, y + 0.18 + stagger, z + 0.063 + 0.025 * i];
      const tip: XYZ = [x + side * 2.5 - 0.011 * i, y + 0.29 + stagger, z + 0.104 + 0.042 * i];
      a.rod(root, neck, 0.016, mistLight, 0.023, 7);
      a.rod(neck, ridge, 0.023, i === 2 ? mistShade : mistLight, 0.018, 7);
      a.rod(ridge, tip, 0.018, mistShade, 0.002, 6);
    }
  });
  for (const [index, name] of exhaustParts.entries()) {
    part(name, () => {
      const curl = index % 2 === 0 ? 1 : -1;
      const a0: XYZ = [x - 0.046 * curl, y - 0.034, z - 0.014],
        a1: XYZ = [x - 0.016 * curl, y + 0.001, z + 0.009];
      const a2: XYZ = [x + 0.024 * curl, y + 0.013, z + 0.027],
        a3: XYZ = [x + 0.059 * curl, y + 0.047, z + 0.033];
      a.rod(a0, a1, 0.005, mistShade, 0.024, 6);
      a.rod(a1, a2, 0.024, mistLight, 0.021, 6);
      a.rod(a2, a3, 0.021, mistLight, 0.004, 6);
      a.ball(x - 0.039 * curl, y + 0.039, z - 0.03, 0.017, 0.025, 0.014, mistShade, 6);
    });
  }
  a.cast = cast;
}
const invertedOrigin = new Matrix4().makeTranslation(-postSender[0], -postSender[1], -postSender[2]);
const trackingPosition = new Vector3(),
  trackingTangent = new Vector3();
const bodyFrames = postalJoints.map((j) => ({
  j,
  pivot: vector(j.center),
  axis: vector(j.normal),
  flag: j.id + 'flag'
}));
const limit01 = (value: number) => Math.max(0, Math.min(1, value));
const easeStroke = (phase: number, start: number, end: number) => {
  const t = limit01((phase - start) / (end - start));
  return t * t * (3 - 2 * t);
};
const hingeOffset = new Matrix4().makeTranslation(...shellHinge),
  unhinge = new Matrix4().makeTranslation(-shellHinge[0], -shellHinge[1], -shellHinge[2]);
class Instruments {
  readonly matrix = new Matrix4();
  readonly carrierFrame = new Matrix4();
  readonly drawerMatrix = new Matrix4();
  readonly q = new Quaternion();
  readonly point = new Vector3();
  readonly dir = new Vector3();
  readonly side = new Vector3();
  readonly front = new Vector3();
  readonly scale = new Vector3();
  readonly nozzle = new Vector3();
  readonly values = Int8Array.from(postalJoints.map((j) => j.start));
  readonly recoil = new Float64Array(postalJoints.length).fill(-100);
  readonly direction = new Int8Array(postalJoints.length);
  readonly flags = new Float32Array(postalJoints.length);
  readonly flagVelocity = new Float32Array(postalJoints.length);
  readonly pulls = new Float32Array(postalJoints.length);
  readonly reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  readonly read: PostRead;
  route: DispatchTrace;
  time = -1;
  visible: boolean | null = null;
  rackVisible: boolean | null = null;
  keyVisible: boolean | null = null;
  airMode = -1;
  lastSeat = -1;
  event: 'none' | 'fill' | 'vent' = 'none';
  eventStart = -1;
  eventAt = 0;
  gauge = 0;
  gaugeVelocity = 0;
  readonly relief = new Float64Array(reliefValves.length);
  constructor(p: Pose) {
    this.read = (id) => {
      const n = p.shown(id),
        detent = Math.round(n);
      return Math.abs(n - detent) < 0.066 ? detent & 3 : 4;
    };
    this.route = dispatchTrace(p.value);
  }
}
const instruments = new WeakMap<Pose, Instruments>();

export function pressureChange(before: DispatchTrace, after: DispatchTrace) {
  if (after.complete !== before.complete) return after.complete ? 1 : -1;
  const gained = after.pipes & ~before.pipes,
    lost = before.pipes & ~after.pipes;
  if (!gained) return lost ? -1 : 0;
  return lost ? Math.sign(after.distance - before.distance) : 1;
}
function actuate(p: Pose, rig: Instruments, dt: number, reset: boolean) {
  for (let i = 0; i < bodyFrames.length; i++) {
    const { j, axis, pivot } = bodyFrames[i],
      value = p.value(j.id),
      old = rig.values[i];
    const shown = p.shown(j.id);
    if (reset) {
      rig.values[i] = value;
      rig.recoil[i] = -100;
      rig.pulls[i] = 0;
    } else if (old !== value) {
      rig.values[i] = value;
      rig.recoil[i] = p.time;
      rig.direction[i] = ((value - old + 6) & 3) - 2;
      const oldRoute = rig.route,
        nextRoute = dispatchTrace(p.value);
      rig.route = nextRoute;
      rig.lastSeat = i;
      rig.event = 'none';
      rig.eventStart = -1;
      if (!nextRoute.complete) {
        const change = pressureChange(oldRoute, nextRoute);
        if (change > 0 && nextRoute.joints & (1 << i)) {
          const outgoing = nextRoute.segments.find((piece) => (piece.pressureMask & (1 << i)) !== 0);
          if (outgoing) {
            rig.event = 'fill';
            rig.eventAt = outgoing.end - outgoing.length;
          }
        } else if (nextRoute.stop === j.id && change < 0) {
          rig.event = 'vent';
        }
      }
    }
    const held = p.held === j.id,
      age = p.time - rig.recoil[i];
    const pull = rig.pulls[i] + ((held ? 1 : 0) - rig.pulls[i]) * (1 - Math.exp(-dt * 22));
    rig.pulls[i] = pull < 0.001 ? 0 : pull;
    if (age > 0.57 && rig.pulls[i] === 0) continue;
    const seatTime = Math.max(0, age - 0.066);
    const kick =
      Math.sin(seatTime * 34) * Math.exp(-seatTime * 12) * 0.116 * rig.direction[i] * (rig.reduced ? 0.34 : 1);
    const lift = rig.pulls[i] * 0.066 + Math.exp(-18 * age) * 0.056;
    rig.matrix.makeRotationAxis(axis, (shown - j.start) * quarter + kick);
    rig.dir.copy(pivot).applyMatrix4(rig.matrix);
    rig.point.copy(pivot).sub(rig.dir).addScaledVector(axis, lift);
    p.matrix(j.id, rig.matrix.setPosition(rig.point));
  }
  if (reset) {
    rig.route = dispatchTrace(p.value);
    rig.event = 'none';
    rig.eventStart = -1;
    rig.lastSeat = -1;
  }
}
function airPresentation(p: Pose, r: Instruments, trace: DispatchTrace, carriage: boolean, travel: number) {
  const test = p.diagnostic;
  let mode = 0,
    distance = 0,
    ventAge = 0,
    ventLength = ventDuration,
    small = false,
    flags = trace.joints;
  if (test) {
    r.event = 'none';
    if (test.stage === 'travel') {
      mode = 1;
      distance = test.detail ?? senderDistance;
    } else {
      mode = 2;
      ventAge = test.detail ?? 0;
    }
  } else if (carriage && p.phase < 0.923) {
    mode = 1;
    distance = Math.max(senderDistance, travel - 0.31);
    small = true;
  } else if (r.event !== 'none' && r.lastSeat >= 0) {
    const joint = postalJoints[r.lastSeat],
      shown = p.shown(joint.id);
    if (
      r.eventStart < 0 &&
      Math.abs(shown - Math.round(shown)) < 0.066 &&
      (Math.round(shown) & 3) === p.value(joint.id)
    )
      r.eventStart = p.time;
    if (r.eventStart >= 0) {
      const age = p.time - r.eventStart;
      if (r.event === 'fill' && age < 0.46) {
        mode = 1;
        distance = Math.min(trace.distance, r.eventAt + (0.13 + age * 4));
        small = true;
      } else if (r.event === 'vent' && age < 0.5) {
        mode = 2;
        ventAge = age;
        ventLength = 0.5;
        small = true;
      } else r.event = 'none';
    }
  }
  if (mode !== r.airMode) {
    for (const name of pulseParts) p.visible(name, mode === 1);
    p.visible('ventJet', mode === 2);
    for (const [i, name] of exhaustParts.entries()) p.visible(name, mode === 2 && (!r.reduced || i < 3));
    r.airMode = mode;
  }
  if (mode === 1) {
    for (let i = 0; i < pulseParts.length; i++) {
      const mask = sampleDispatchDistance(trace, Math.max(0, distance - i * 0.24), r.point, r.dir);
      if (test && !i) flags = mask;
      r.q.setFromUnitVectors(up, r.dir);
      const swell = (small ? 0.81 : 1) * (i ? 0.84 : 1) * (0.94 + 0.06 * Math.sin(8 * p.time + i));
      r.scale.set(swell, small ? 0.73 : 1, swell);
      p.matrix(pulseParts[i], r.matrix.compose(r.point, r.q, r.scale).multiply(invertedOrigin));
    }
  } else if (mode === 2) {
    sampleDispatchDistance(trace, trace.distance, r.nozzle, r.dir);
    const joint = trace.stop ? bodyFrames.find((frame) => frame.j.id === trace.stop) : undefined;
    if (joint) r.front.copy(joint.axis);
    else r.front.set(1, 0, 0);
    if (Math.abs(r.front.dot(r.dir)) > 0.93)
      r.front.set(0, Math.abs(r.dir.y) > 0.8 ? 0 : 1, Math.abs(r.dir.y) > 0.8 ? 1 : 0);
    r.side.crossVectors(r.dir, r.front).normalize();
    r.front.crossVectors(r.side, r.dir).normalize();
    r.q.setFromRotationMatrix(r.matrix.makeBasis(r.side, r.dir, r.front));
    const fade = limit01((ventLength - ventAge) / (small ? 0.15 : 0.27)),
      body = small ? 0.7 : 1;
    const opening = Math.max(0.001, limit01(ventAge / 0.065) * fade) * body;
    const surge = 0.89 + 0.11 * Math.sin(23 * ventAge);
    r.scale.set(surge * opening, opening, (1.1 - 0.15 * surge) * opening);
    p.matrix('ventJet', r.matrix.compose(r.nozzle, r.q, r.scale).multiply(invertedOrigin));
    const count = r.reduced ? 3 : exhaustParts.length;
    for (let i = 0; i < count; i++) {
      const cycle = 0.46 + 0.047 * i,
        age = ventAge - i * 0.045;
      const t = Math.max(0, (age % cycle) / cycle);
      const size = (1.05 + i * 0.17) * Math.sin(Math.PI * t) * fade * body;
      const spread = Math.sin(i * 2.4 + t * 2.9) * (0.026 + 0.16 * t * t);
      r.point
        .copy(r.nozzle)
        .addScaledVector(r.dir, 0.078 + t * (0.49 + 0.03 * i) * body)
        .addScaledVector(r.side, spread * body)
        .addScaledVector(r.front, (0.028 + t * t * (0.3 + 0.035 * i)) * body);
      r.point.y += t * t * 0.094;
      r.scale.setScalar(Math.max(0.001, size));
      p.matrix(exhaustParts[i], r.matrix.compose(r.point, r.q, r.scale).multiply(invertedOrigin));
    }
  }
  return flags;
}
function indicators(p: Pose, r: Instruments, trace: DispatchTrace, flags: number, dt: number, reset: boolean) {
  const rate = r.reduced ? 22 : 17,
    decay = Math.exp(-rate * dt);
  for (let i = 0; i < bodyFrames.length; i++) {
    const goal = flags & (1 << i) ? 0.199 : 0;
    const prev = r.flags[i],
      velocity = r.flagVelocity[i];
    if (!reset && Math.abs(goal - prev) < 0.00003 && Math.abs(velocity) < 0.0002) continue;
    const d = prev - goal,
      change = velocity + rate * d;
    const height = reset ? goal : goal + (d + change * dt) * decay;
    r.flags[i] = height;
    r.flagVelocity[i] = reset ? 0 : (velocity - rate * change * dt) * decay;
    p.shift(bodyFrames[i].flag, 0, height, 0);
  }
  const charge = p.diagnostic?.stage === 'travel' ? 0.36 * limit01(p.diagnostic.elapsed / 0.36) : 0;
  const length = p.diagnostic?.stage === 'travel' ? (p.diagnostic.detail ?? senderDistance) : trace.distance;
  const fill = trace.complete
    ? 1
    : 0.88 * limit01((length - senderDistance) / (postWorkingLength - senderDistance));
  const flutter =
    p.phase > 0.06 && p.phase < 0.95 ? Math.sin(p.phase * 77) * 0.075 + Math.sin(p.phase * 27) * 0.039 : 0;
  const goal = 2.27 - fill * 4.4 - charge - flutter;
  if (reset) {
    r.gauge = goal;
    r.gaugeVelocity = 0;
  } else {
    const w = 15,
      zeta = r.reduced ? 0.94 : 0.64,
      k = w * Math.sqrt(1 - zeta * zeta),
      a = dt * k,
      e = Math.exp(-zeta * w * dt);
    const d = r.gauge - goal,
      b = (r.gaugeVelocity + zeta * w * d) / k;
    r.gauge = goal + e * (d * Math.cos(a) + b * Math.sin(a));
    r.gaugeVelocity = e * ((-zeta * w * d + k * b) * Math.cos(a) + (-zeta * w * b - k * d) * Math.sin(a));
  }
  p.turn('gaugeNeedle', gaugeCenter, [0, 0, 1], r.gauge);
}

function deliverCartridge(p: Pose, r: Instruments, trace: DispatchTrace, visible: boolean) {
  const rackVisible = visible && p.phase > 0.9501,
    keyVisible = rackVisible && !p.keyTaken;
  if (visible !== r.visible) {
    p.visible('mailCartridge', visible);
    p.visible('mailCartridgeLid', visible);
    r.visible = visible;
  }
  if (rackVisible !== r.rackVisible) {
    for (const name of ['keyRack', 'receiptRunner', 'inspectionLens', ...drawerSleeves])
      p.visible(name, rackVisible);
    r.rackVisible = rackVisible;
  }
  if (keyVisible !== r.keyVisible) {
    p.visible('reward-key', keyVisible);
    p.visible('keyImpression', keyVisible);
    r.keyVisible = keyVisible;
  }
  if (!visible) return;
  sampleCapsule(trace, p.phase, r.point, r.dir);
  r.q.setFromUnitVectors(up, r.dir);
  r.carrierFrame.compose(r.point, r.q, one).multiply(carrierBasis);
  p.matrix('mailCartridge', r.matrix.multiplyMatrices(r.carrierFrame, inverseCarrierHome));
  const opening = easeStroke(p.phase, 0.95, 0.973) * 1.48;
  r.drawerMatrix.makeRotationX(-opening);
  p.matrix(
    'mailCartridgeLid',
    r.matrix
      .copy(r.carrierFrame)
      .multiply(hingeOffset)
      .multiply(r.drawerMatrix)
      .multiply(unhinge)
      .multiply(inverseCarrierHome)
  );
  if (!rackVisible) return;
  const slide = easeStroke(p.phase, 0.969, 0.988);
  const turn = easeStroke(p.phase, 0.98, 0.997);
  const settle = r.reduced ? 0 : 0.025 * (easeStroke(p.phase, 0.988, 0.994) - easeStroke(p.phase, 0.994, 1));
  p.matrix('receiptRunner', r.matrix.multiplyMatrices(r.carrierFrame, inverseCarrierHome));
  for (let i = 0; i < drawerSleeves.length; i++) {
    r.drawerMatrix.makeTranslation(0, 0, (slide * drawerTravel * (i + 1)) / drawerSleeves.length);
    p.matrix(
      drawerSleeves[i],
      r.matrix.copy(r.carrierFrame).multiply(r.drawerMatrix).multiply(inverseCarrierHome)
    );
  }
  r.drawerMatrix.makeRotationZ(turn * presentationRoll + settle).setPosition(0, 0, slide * drawerTravel);
  r.matrix.copy(r.carrierFrame).multiply(r.drawerMatrix).multiply(inverseCarrierHome);
  p.matrix('keyRack', r.matrix);
  if (keyVisible) {
    p.matrix('keyImpression', r.matrix);
    p.matrix('reward-key', r.matrix);
  }
}

function animate(p: Pose) {
  let rig = instruments.get(p);
  if (!rig) {
    rig = new Instruments(p);
    instruments.set(p, rig);
  }
  const reset = rig.time < 0 || p.time < rig.time || p.time === 0;
  const dt = reset ? 0 : Math.max(0, Math.min(0.14, p.time - rig.time));
  rig.time = p.time;
  actuate(p, rig, dt, reset);
  const trace = p.diagnostic ? rig.route : dispatchTrace(rig.read),
    visible = capsuleVisible(trace, p.phase);
  const travel = distanceFraction(p.phase) * trace.distance;
  const flags = airPresentation(p, rig, trace, visible, travel);
  indicators(p, rig, trace, flags, dt, reset);
  for (const [i, valve] of reliefValves.entries()) {
    const connected = trace.segments.at(-1)?.path === valve.check.exhaust;
    const test = p.diagnostic,
      venting = connected && (test ? test.stage === 'stop' : rig.event === 'vent' && rig.eventStart >= 0);
    const goal = connected ? (venting ? 1.19 : 0.34) : 0;
    if (!reset && !venting && !goal && rig.relief[i] === 0) continue;
    let angle = reset ? goal : rig.relief[i] + (goal - rig.relief[i]) * (1 - Math.exp(-23 * dt));
    if (!goal && angle < 0.0001) angle = 0;
    rig.relief[i] = angle;
    const chatter = venting && !rig.reduced ? 0.065 * Math.sin(25 * p.time) : 0;
    p.turn(valve.check.cover, valve.pivot, valve.axle, angle + chatter);
  }
  deliverCartridge(p, rig, trace, visible);
  const open = limit01(Math.min(p.phase / 0.051, (inletSightEnd + 0.76 - travel) / 0.44));
  p.turn(
    'inletGate',
    [postSender[0] + 0.195, postSender[1] - 0.265, postSender[2]],
    [0, 0, 1],
    open * open * (3 - 2 * open) * 1.55
  );
  const seat = visible ? limit01(1 - (trace.distance - travel) / 0.11) : 0;
  const ringTime = Math.max(0, p.phase - 0.95) * 17.8;
  const tremor = (rig.reduced ? 0.25 : 1) * Math.sin(ringTime * 39) * Math.exp(-ringTime * 10);
  p.shift('deliveryPiston', 0, -seat * 0.115, 0);
  p.turn(
    'receiptHammer',
    hammerPivot,
    receiverFront,
    -seat * 0.5 + limit01(ringTime * 14) * 0.38 + Math.sin(ringTime * 29) * Math.exp(-ringTime * 9) * 0.15
  );
  p.turn('receiptGong', gongFoot, receiverFront, -tremor * 0.055);
  const lift = limit01(seat * 0.38 + ringTime * 3.7);
  p.turn('receiptSignal', signalPivot, receiverRight, -1.43 * lift * lift * (3 - 2 * lift) + tremor * 0.045);
}

const stations: NonNullable<HouseObject['installation']>['stations'] = [
  {
    id: 'east',
    label: ['Отправление', 'Despatch'],
    eye: [-1.1, -0.55, 2.58],
    look: [3.35, 0.02, 2.64],
    fov: 66,
    minHorizontalFov: 47,
    controls: ['sendSleeve', 'sendElbow', 'eastIn']
  },
  {
    id: 'window',
    label: ['Оконный обвод', 'Window bypass'],
    eye: [-1.72, 0.55, 0.22],
    look: [3.35, 1.34, 0.24],
    fov: 66,
    minHorizontalFov: 48,
    controls: ['eastCrown', 'eastReturn', 'eastOut', 'eastFlyover']
  },
  {
    id: 'north',
    label: ['Шлюз', 'Glass transfer'],
    eye: [1.64, -0.18, 2.12],
    look: [1.94, 1.07, -3.35],
    fov: 67,
    minHorizontalFov: 50,
    controls: ['headerElbow', 'northStep', 'branchIn']
  },
  {
    id: 'gallery',
    label: ['Над компрессором', 'Compressor gallery'],
    eye: [-1.11, 0.15, 2.05],
    look: [-1.36, 1.4, -3.35],
    fov: 70,
    minHorizontalFov: 58,
    controls: ['northCrown', 'northReturn', 'branchOut', 'northClimb', 'cornerCrown', 'loftElbow', 'heelElbow']
  },
  {
    id: 'bridge',
    label: ['Обратная магистраль', 'Return main'],
    eye: [0.52, 1.45, -1.04],
    look: [-4.08, 2.6, -0.89],
    fov: 67,
    minHorizontalFov: 55,
    controls: ['westShuttle', 'corniceUp', 'corniceTurn', 'galleryHeel', 'galleryRise']
  },
  {
    id: 'west',
    label: ['Приём писем', 'Receiving bay'],
    eye: [0.68, -0.01, 0.61],
    look: [-4.22, 0.12, 0.69],
    fov: 67,
    minHorizontalFov: 57,
    controls: ['tailHead', 'tailHeel', 'westDrop', 'westSleeve']
  }
];
export const postDispatch: HouseObject = {
  id: 'dispatch',
  revision: 'wall-post-v4',
  room: 'post',
  name: ['Пневмопочта', 'Pneumatic post'],
  goal: [
    'Поверните латунные трубы и проложите путь от отправителя к западной двери.',
    'Turn the brass pipes to connect the despatch tube to the west door.'
  ],
  success: [
    'Капсула раскрылась. Заберите ключ из каретки.',
    'The capsule has opened. Take the key from the carriage.'
  ],
  working: ['Капсула идёт по магистрали.', 'The capsule is travelling through the main.'],
  origin: [0, 0, 0],
  eye: stations[0].eye,
  look: stations[0].look,
  width: 6.4,
  height: 4.8,
  controls,
  latches: true,
  completionSeconds: 17.8,
  pickup: { point: deliveredKey, radius: 0.155 },
  rewardView: {
    eye: receiverPoint(0.047, 0.059, 0.823),
    look: deliveredKey,
    width: 0.42,
    height: 0.305,
    reveal: { from: 0.954, to: 0.996 }
  },
  portraitRewardView: { eye: receiverPoint(0.033, 0.072, 0.946), look: deliveredKey, width: 0.37, height: 0.49 },
  practical: {
    ...caseLight,
    cue(p) {
      if (p.phase <= 0.95) return undefined;
      caseLight.power = 0.205 * easeStroke(p.phase, 0.95, 0.979);
      return caseLight;
    }
  },
  isSolved: dispatchConnected,
  hint: dispatchHint,
  diagnose: pressureTest,
  feedback: pressureReport,
  voice: 'air',
  installation: {
    stations,
    arrivalView: receivingShot,
    follow(read, phase) {
      const state = dispatchTrace(read);
      if (!state.complete) return null;
      const remaining = (1 - distanceFraction(phase)) * state.distance;
      if (remaining < 1.65) return null;
      if (!capsuleVisible(state, phase)) return postSender;
      sampleCapsule(state, phase, trackingPosition, trackingTangent);
      return trackingPosition.toArray();
    }
  },
  build(kit) {
    surfaces(kit.a);
    kit.part('mains', () => {
      for (const pipe of mainPipes) mainConduit(kit.a, pipe);
    });
    for (const joint of postalJoints) fitting(kit, joint);
    for (const valve of reliefValves) reliefValve(kit, valve);
    workingParts(kit);
    buildPressureTest(kit);
  },
  pose: animate
};
