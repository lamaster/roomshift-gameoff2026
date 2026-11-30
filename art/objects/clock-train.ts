import { Matrix4 } from 'three';
import type { Builder } from '../../src/geometry';
import type { Craft, DiagnosticRun, HouseObject, Pose, ReadControl, Words, XYZ } from '../../src/objects/types';
import { circle, panel, solid, tau, type Brush, type Point2 } from '../era-craft';
import { clockParts, towerStandingY } from '../clock-tower';
import { buildClockLift, clockKeyArrival, clockKeyPickup, poseClockLift } from './clock-key-basket';
import {
  alignedAngle,
  axisZ,
  bodyTeeth,
  canOccupy,
  cog,
  controls,
  endOfDrive,
  fixedNames,
  fixedPoints,
  gearModule,
  gearZ,
  outputRate,
  readClock,
  rim,
  seats,
  shiftHint,
  transmission,
  wheels,
  workingSeats
} from './turret-gearing';

const iron = 'towerFrame',
  bronze = 'towerCopper',
  gold = 'trainBrass',
  edge = 'trainEdge',
  silver = 'trainSilver';
const drive = fixedPoints[0],
  clock = fixedPoints[1],
  bell = fixedPoints[2];
const workingDepth = -2.6;
const sourceDrumZ = -4.58;
const calendarBeat = 0.96;
const barrelRadius = 0.291,
  testStep = tau / 10,
  releaseStart = 0.4,
  releaseEnd = 1.7;
const weightCentre: XYZ = [-4.7, -4.49, sourceDrumZ];

function shaft(a: Builder, p: XYZ, back: number, front: number, r: number, material: string) {
  a.rod([p[0], p[1], back], [p[0], p[1], front], r, material, r, 12);
}
function face(a: Builder, p: XYZ, z: number, r: number, depth: number, material: string, facets = 16) {
  a.cyl(p[0], p[1], z, r, r, depth, material, facets, Math.PI / 2);
}
function axleBracket(a: Builder, p: XYZ, z: number, fixed = false) {
  const [x, y] = p,
    r = fixed ? 0.154 : 0.116;
  a.box(x, y - 0.045, z - 0.064, r * 2.67, r * 1.55, 0.132, iron);
  const clearance = Math.min(...a.grid.cuts.flatMap((cut) => [Math.abs(x - cut), Math.abs(y - cut)]));
  const collarRadius = Math.max(0.051, Math.min(r * 0.75, clearance - 0.006));
  face(a, p, z, r, 0.094, bronze);
  face(a, p, z + 0.041, collarRadius, 0.063, iron);
  for (const s of [-1, 1])
    a.cyl(x + s * r, y - 0.089, z + 0.011, 0.021, 0.021, 0.035, 'towerSteel', 6, Math.PI / 2);
}
const frameBraces = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [2, 5],
  [5, 6],
  [6, 7],
  [0, 11],
  [4, 12],
  [7, 13],
  [3, 11],
  [1, 9],
  [0, 8],
  [6, 10]
];
function castFrame(k: Craft) {
  const a = k.a,
    points = seats.map((s) => s.point).concat(fixedPoints);
  k.part('support', () => {
    for (const [from, to] of frameBraces) {
      const p = points[from],
        q = points[to];
      a.rod([p[0], p[1], workingDepth - 0.13], [q[0], q[1], workingDepth - 0.13], 0.061, iron, undefined, 8);
    }
    for (const [i, p] of points.entries()) {
      axleBracket(a, p, workingDepth, i >= seats.length);
      if (i >= seats.length) continue;
      face(a, p, workingDepth + 0.08, 0.094, 0.044, bronze);
      shaft(a, p, workingDepth + 0.081, gearZ + 0.118, 0.048, 'towerSteel');
      a.cyl(p[0], p[1], gearZ + 0.131, 0.035, 0.048, 0.026, edge, 12, Math.PI / 2);
      face(a, p, gearZ + 0.144, 0.035, 0.004, silver);
    }
    const left = seats[workingSeats].point,
      right = seats[seats.length - 1].point;
    const rackMid = (left[0] + right[0]) / 2,
      rackWidth = right[0] - left[0] + 0.54;
    a.box(rackMid, left[1] - 0.04, workingDepth - 0.14, rackWidth, 0.31, 0.12, 'walnut');
    a.box(rackMid, left[1] - 0.17, workingDepth - 0.12, rackWidth + 0.065, 0.055, 0.15, bronze);
    for (const p of [left, right]) {
      for (const side of [-1, 1])
        a.cyl(
          p[0] + side * 0.16,
          p[1] - 0.04,
          workingDepth - 0.069,
          0.033,
          0.033,
          0.028,
          'towerSteel',
          8,
          Math.PI / 2
        );
    }
    for (const i of [8, 10]) {
      const p = points[i],
        x = p[0],
        footY = -4.21;
      a.rod([x, p[1] - 0.12, workingDepth - 0.14], [x, footY, -3.66], 0.091, iron, undefined, 7);
      a.box(x, footY + 0.014, -3.66, 0.29, 0.115, 0.27, bronze);
    }
    for (const i of [2, 4, 7, 11, 13]) {
      const p = points[i];
      a.rod([p[0], p[1], workingDepth - 0.21], [p[0], -2.1, -3.66], 0.054, iron, undefined, 7);
    }
  });
}
function dialMark(ctx: Brush) {
  ctx.beginPath();
  ctx.arc(32, 30, 16, 0, tau);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(32, 18);
  ctx.lineTo(32, 30);
  ctx.lineTo(42, 34);
  ctx.stroke();
}
function bellMark(ctx: Brush) {
  ctx.beginPath();
  ctx.moveTo(15, 39);
  ctx.bezierCurveTo(24, 35, 20, 18, 29, 17);
  ctx.bezierCurveTo(31, 12, 35, 12, 37, 17);
  ctx.bezierCurveTo(46, 20, 42, 34, 49, 39);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(32, 39, 4, 0, Math.PI);
  ctx.stroke();
}
function weightMark(ctx: Brush) {
  ctx.beginPath();
  ctx.arc(32, 19, 5, 0, tau);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(22, 26);
  ctx.lineTo(42, 26);
  ctx.lineTo(46, 44);
  ctx.lineTo(18, 44);
  ctx.closePath();
  ctx.stroke();
}
function symbols(k: Craft) {
  const a = k.a;
  for (const [i, draw] of [weightMark, dialMark, bellMark].entries()) {
    const name = 'trainSymbol' + i;
    a.canvasMat(
      name,
      64,
      58,
      (ctx, w, h) => {
        ctx.fillStyle = '#312b31';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#f5d9a2';
        ctx.lineWidth = 1.3;
        ctx.strokeRect(3.5, 3.5, w - 7, h - 7);
        ctx.lineWidth = 3.3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        draw(ctx);
      },
      { roughness: 0.5 }
    ).userData.glow = 0.12;
    const p = fixedPoints[i],
      [dx, dy] = [
        [-0.78, -0.24],
        [-0.78, 0.16],
        [0.78, 0.1]
      ][i];
    k.part('support', () => {
      a.rod(
        [p[0], p[1], workingDepth - 0.05],
        [p[0] + dx, p[1] + dy, workingDepth + 0.088],
        0.047,
        iron,
        undefined,
        7
      );
      a.box(p[0] + dx, p[1] + dy, workingDepth + 0.087, 0.455, 0.412, 0.061, bronze);
      panel(a, p[0] + dx, p[1] + dy, workingDepth + 0.12, 0.423, 0.379, name);
    });
  }
}
function wheelsAndBarrel(k: Craft) {
  const a = k.a;
  for (const [i, p] of fixedPoints.entries())
    k.part(fixedNames[i], () => {
      cog(a, p, 18, gearModule, i === 0 ? 'towerCopper' : 'towerSteel');
      shaft(
        a,
        p,
        i === 0 ? sourceDrumZ - 0.14 : i === 1 ? chainZ - 0.07 : camZ - 0.1,
        gearZ + 0.104,
        0.055,
        silver
      );
      face(a, p, gearZ + 0.11, 0.097, 0.046, bronze);
      a.cyl(p[0], p[1], gearZ + 0.146, 0.077, 0.077, 0.05, iron, 6, Math.PI / 2);
    });
  for (const wheel of wheels)
    k.part(wheel.id, () =>
      cog(
        a,
        seats[wheel.start].point,
        wheel.teeth,
        gearModule,
        wheel.teeth === 12 ? 'trainCopper' : wheel.teeth === 18 ? 'trainBrass' : 'trainPaleBrass',
        true
      )
    );
  k.part('windingBarrel', () => {
    face(a, drive, sourceDrumZ, 0.274, 0.4, 'towerCasing');
    for (const offset of [-0.217, 0.217]) face(a, drive, sourceDrumZ + offset, 0.325, 0.051, bronze);
    for (let i = 0; i < 8; i++)
      rim(a, drive, sourceDrumZ - 0.16 + i * 0.046, 0.291, 0.259, 0.02, 'towerSteel', 26);
    for (let i = 0; i < 10; i++) {
      const angle = i * testStep;
      a.box(
        drive[0] + 0.266 * Math.cos(angle),
        drive[1] + 0.266 * Math.sin(angle),
        sourceDrumZ + 0.245,
        0.056,
        0.018,
        0.008,
        'trainIvory',
        0,
        0,
        angle
      );
    }
  });
  k.part('powerWheel', () => {
    const ring: Point2[] = [];
    for (let i = 0; i < 30; i++)
      for (const [s, r] of [
        [0, 0.29],
        [0.07, 0.29],
        [0.8, 0.33],
        [0.94, 0.33]
      ]) {
        const t = ((i + s) * tau) / 30;
        ring.push([drive[0] + r * Math.cos(t), drive[1] + r * Math.sin(t)]);
      }
    solid(a, ring, -3.754, 0.049, bronze, [circle(drive[0], drive[1], 0.19, 20).reverse()]);
    for (let i = 0; i < 4; i++) {
      const t = (i * Math.PI) / 2;
      a.rod(
        [drive[0] + 0.03 * Math.cos(t), drive[1] + 0.03 * Math.sin(t), -3.729],
        [drive[0] + 0.25 * Math.cos(t), drive[1] + 0.25 * Math.sin(t), -3.729],
        0.028,
        bronze,
        undefined,
        7
      );
    }
  });
  k.part('support', () => {
    axleBracket(a, drive, sourceDrumZ - 0.3, true);
    axleBracket(a, bell, camZ - 0.17, true);
  });
}

const bodies = [
  ...fixedPoints.map((point, i) => ({ name: fixedNames[i] as string, point, loose: false })),
  ...wheels.map((w) => ({ name: w.id, point: seats[w.start].point, loose: true }))
].map((body, i) => ({ ...body, pointer: body.name + ':index', radius: (bodyTeeth[i] * gearModule) / 2 }));

function testIndices(k: Craft) {
  const a = k.a;
  for (const {
    name,
    pointer,
    point: [x, y, z],
    radius: r,
    loose
  } of bodies) {
    k.part(name, () => {
      const surface = z + (loose ? 0.04 : 0.049);
      solid(
        a,
        [
          [x + r * 0.28, y - 0.007],
          [x + r * 0.77, y - r * 0.047],
          [x + r * 0.85, y],
          [x + r * 0.77, y + r * 0.047],
          [x + r * 0.28, y + 0.007]
        ],
        surface,
        0.004,
        'trainIvory'
      );
    });
    k.part(pointer, () => {
      const front = z + (loose ? 0.1 : 0.134),
        ringRadius = loose ? 0.078 : 0.088,
        bore = loose ? 0.05 : 0.06;
      rim(a, [x, y, z], front, ringRadius, bore, loose ? 0.039 : 0.018, silver, 14);
      solid(
        a,
        [
          [x + ringRadius * 0.86, y - 0.015],
          [x + r * 0.48, y - 0.024],
          [x + r * 0.71, y],
          [x + r * 0.48, y + 0.024],
          [x + ringRadius * 0.86, y + 0.015]
        ],
        front - 0.006,
        0.012,
        'trainRed'
      );
    });
  }
  const [x, y, z] = weightCentre,
    scaleX = x + 0.39;
  k.part('support', () => {
    a.box(scaleX, y - 0.26, z + 0.16, 0.145, 1.14, 0.038, 'towerCasing');
    for (let i = -1; i < 5; i++) {
      const yy = y - i * barrelRadius * testStep;
      a.box(scaleX - 0.01, yy, z + 0.184, 0.093, 0.018, 0.009, 'trainIvory');
    }
    for (const dy of [-0.76, 0.24])
      a.rod([-3.82, y + dy, -4.87], [scaleX, y + dy, z + 0.14], 0.034, iron, undefined, 7);
  });
  k.part('trainWeight', () => {
    a.rod([x + 0.2, y, z + 0.09], [x + 0.275, y, z + 0.207], 0.026, bronze, undefined, 7);
    solid(
      a,
      [
        [x + 0.268, y - 0.031],
        [scaleX - 0.04, y],
        [x + 0.268, y + 0.031]
      ],
      z + 0.202,
      0.014,
      'trainRed'
    );
  });
}
const pallet: XYZ = [drive[0] - 0.18, drive[1] + 0.41, -3.7];
function escapement(k: Craft) {
  const a = k.a;
  k.part('support', () => {
    shaft(a, pallet, -3.97, -3.62, 0.052, silver);
    axleBracket(a, pallet, -3.91, true);
  });
  k.part('pallet', () => {
    a.rod(pallet, [drive[0] + 0.02, drive[1] + 0.3, pallet[2]], 0.042, silver, undefined, 7);
    a.rod(pallet, [drive[0] - 0.27, drive[1] + 0.2, pallet[2]], 0.036, bronze, undefined, 7);
    const end: XYZ = [pallet[0] + 0.22, pallet[1] + 0.105, pallet[2]];
    a.rod(pallet, end, 0.032, bronze, undefined, 7);
    face(a, pallet, pallet[2] + 0.02, 0.061, 0.055, 'towerSteel');
  });
  k.part('support', () => {
    const p = clockParts.pendulum;
    a.rod([p[0], p[1], -3.92], [p[0], p[1], p[2] - 0.09], 0.034, silver, undefined, 8);
    a.rod([drive[0], drive[1] + 0.52, -3.83], [p[0], p[1] + 0.1, -3.83], 0.03, bronze, undefined, 8);
  });
}

const chainZ = -4.79;
const chainLower: XYZ = [clock[0], clock[1], chainZ];
const chainUpper: XYZ = [clockParts.north[0], clockParts.north[1], chainZ];
const chainLength = Math.hypot(chainUpper[0] - chainLower[0], chainUpper[1] - chainLower[1]);
const along = [(chainUpper[0] - chainLower[0]) / chainLength, (chainUpper[1] - chainLower[1]) / chainLength];
const across = [along[1], -along[0]];
const straightLinks = 8,
  chainStep = chainLength / straightLinks,
  sprocketTeeth = 12,
  sprocketRadius = chainStep / (2 * Math.sin(Math.PI / sprocketTeeth));
const north = clockParts.north,
  east = clockParts.east;
function rollerChain(k: Craft) {
  const a = k.a,
    normalAngle = Math.atan2(across[1], across[0]),
    runAngle = Math.atan2(along[1], along[0]);
  function link(x: number, y: number, angle: number) {
    for (const side of [-1, 1])
      a.box(x, y, chainZ + side * 0.046, chainStep * 0.99, 0.049, 0.021, bronze, 0, 0, angle);
    const p: XYZ = [x + Math.cos(angle) * chainStep * 0.5, y + Math.sin(angle) * chainStep * 0.5, chainZ];
    face(a, p, chainZ, 0.025, 0.127, silver, 9);
  }
  for (const side of [-1, 1]) {
    k.part(side > 0 ? 'chainRise' : 'chainFall', () => {
      for (let i = 0; i < straightLinks; i++) {
        const t = (i + 0.5) / straightLinks;
        link(
          chainLower[0] + along[0] * chainLength * t + across[0] * sprocketRadius * side,
          chainLower[1] + along[1] * chainLength * t + across[1] * sprocketRadius * side,
          runAngle + (side > 0 ? 0 : Math.PI)
        );
      }
    });
    const center = side > 0 ? chainUpper : chainLower,
      first = normalAngle + (side > 0 ? 0 : Math.PI);
    k.part(side > 0 ? 'chainOver' : 'chainUnder', () => {
      for (let i = 0; i < sprocketTeeth / 2; i++) {
        const t = first + ((i + 0.5) * tau) / sprocketTeeth,
          r = sprocketRadius * Math.cos(Math.PI / sprocketTeeth);
        link(center[0] + r * Math.cos(t), center[1] + r * Math.sin(t), t + Math.PI / 2);
      }
    });
  }
}
function sprocket(a: Builder, p: XYZ) {
  const outline: Point2[] = [],
    n = sprocketTeeth;
  const start = Math.atan2(across[1], across[0]);
  for (let i = 0; i < n; i++)
    for (const [f, r] of [
      [0, -0.037],
      [0.1, -0.033],
      [0.29, 0.026],
      [0.43, 0.041],
      [0.57, 0.041],
      [0.71, 0.026],
      [0.9, -0.033]
    ]) {
      const t = start + ((i + f) * tau) / n;
      outline.push([p[0] + (sprocketRadius + r) * Math.cos(t), p[1] + (sprocketRadius + r) * Math.sin(t)]);
    }
  solid(a, outline, chainZ - 0.028, 0.056, bronze, [circle(p[0], p[1], sprocketRadius - 0.104, 32).reverse()]);
  for (let i = 0; i < 6; i++) {
    const t = (i * tau) / 6;
    a.rod(
      [p[0], p[1], chainZ],
      [p[0] + (sprocketRadius - 0.05) * Math.cos(t), p[1] + (sprocketRadius - 0.05) * Math.sin(t), chainZ],
      0.047,
      gold,
      undefined,
      7
    );
  }
  face(a, p, chainZ, 0.113, 0.121, bronze);
}
const bevelBox: XYZ = [north[0], north[1], east[2]];
const eastJoint: XYZ = [east[0] - 0.54, east[1], east[2]];
function dialDrive(k: Craft) {
  const a = k.a;
  k.part('clockWheel', () => sprocket(a, chainLower));
  k.part('dialHub', () => {
    sprocket(a, chainUpper);
    shaft(a, north, -5.59, -4.55, 0.059, silver);
    shaft(a, north, -4.55, bevelBox[2] - 0.08, 0.032, 'towerWeight');
    const p: XYZ = [bevelBox[0], bevelBox[1], bevelBox[2] - 0.137];
    face(a, p, p[2], 0.139, 0.113, bronze);
    for (let i = 0; i < 10; i++) {
      const t = (tau * i) / 10,
        x = p[0] + 0.116 * Math.cos(t),
        y = p[1] + 0.116 * Math.sin(t);
      a.box(x, y, p[2] + 0.048, 0.046, 0.042, 0.052, gold, 0, 0, t);
    }
  });
  k.part('eastBevel', () => {
    const [x, y, z] = bevelBox;
    a.cyl(x + 0.112, y, z, 0.08, 0.147, 0.126, bronze, 15, 0, 0, -Math.PI / 2);
    for (let i = 0; i < 10; i++) {
      const t = (tau * i) / 10;
      a.box(x + 0.068, y + 0.115 * Math.cos(t), z + 0.115 * Math.sin(t), 0.062, 0.043, 0.042, gold, t, 0, 0);
    }
  });
  k.part('support', () => {
    for (const p of [chainLower, chainUpper]) {
      axleBracket(a, p, -5.01, true);
      a.rod([p[0] - 0.075, p[1] - 0.15, -5.03], [p[0] - 0.075, p[1] - 0.15, -5.58], 0.062, iron, undefined, 8);
    }
    for (const zz of [-3.62, -0.18]) {
      a.box(north[0], north[1] + 0.062, zz, 0.17, 0.18, 0.139, bronze);
      a.rod([north[0], north[1] + 0.14, zz], [north[0], 4.12, zz], 0.036, iron, undefined, 7);
    }
    a.rod([bevelBox[0] + 0.12, bevelBox[1], bevelBox[2]], eastJoint, 0.048, silver, undefined, 10);
    a.rod(eastJoint, [east[0] - 0.03, east[1], east[2]], 0.052, silver, undefined, 10);
    for (const p of [[bevelBox[0] + 0.205, bevelBox[1] + 0.005, bevelBox[2]], eastJoint])
      a.ball(p[0], p[1], p[2], 0.084, 0.084, 0.085, bronze, 10);
    a.box(bevelBox[0] + 0.035, bevelBox[1] + 0.146, bevelBox[2] + 0.045, 0.34, 0.057, 0.23, iron);
  });
  rollerChain(k);
}

const hammer = clockParts.hammer,
  camZ = hammer[2];
const pinPitch = tau / 8,
  initialPinPhase = 0.75,
  rollerRadius = 0.035;
const neutralRadius = 0.207,
  hammerRest = 0.232,
  hammerLift = 0.428;
const hammerHeel: Point2 = [-0.31, -0.245];
const followerBase: XYZ = [bell[0] + neutralRadius + rollerRadius, bell[1], camZ + 0.045];
function heel(angle: number): Point2 {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return [hammer[0] + c * hammerHeel[0] - s * hammerHeel[1], hammer[1] + s * hammerHeel[0] + c * hammerHeel[1]];
}
const neutralHeel = heel(hammerRest);
const tieLength = Math.hypot(neutralHeel[0] - followerBase[0], neutralHeel[1] - followerBase[1]);
function radiusAtHammer(angle: number) {
  const [x, y] = heel(angle),
    rise = y - followerBase[1];
  return x - Math.sqrt(tieLength * tieLength - rise * rise) - bell[0] - rollerRadius;
}
const lowRadius = radiusAtHammer(clockParts.hammerContact - 0.00016),
  highRadius = radiusAtHammer(hammerLift);
function ease(a: number, b: number, t: number) {
  return a + (b - a) * t * t * (3 - 2 * t);
}
function camRadius(phase: number) {
  const u = phase - Math.floor(phase);
  if (u < 0.032) return lowRadius;
  if (u < 0.15) return ease(lowRadius, neutralRadius, (u - 0.032) / 0.118);
  if (u < 0.21) return neutralRadius;
  if (u < 0.94) return ease(neutralRadius, highRadius, (u - 0.21) / 0.73);
  if (u < 0.966) return highRadius;
  return ease(highRadius, lowRadius, (u - 0.966) / 0.034);
}
function strikingWork(k: Craft) {
  const a = k.a;
  k.part('strikeWheel', () => {
    const edge: Point2[] = [];
    for (let i = 0; i < 8; i++)
      for (const u of [
        0, 0.032, 0.061, 0.091, 0.121, 0.15, 0.21, 0.3, 0.4, 0.51, 0.63, 0.74, 0.84, 0.9, 0.94, 0.966, 0.977, 0.988
      ]) {
        const t = (initialPinPhase - i - u) * pinPitch,
          r = camRadius(u);
        edge.push([bell[0] + r * Math.cos(t), bell[1] + r * Math.sin(t)]);
      }
    solid(a, edge.reverse(), camZ + 0.02, 0.051, bronze, [circle(bell[0], bell[1], 0.084, 16).reverse()]);
    face(a, bell, camZ, 0.135, 0.11, 'towerCasing');
    for (let i = 0; i < 8; i++) {
      const t = (initialPinPhase - i - 0.954) * pinPitch;
      a.cyl(
        bell[0] + (highRadius - 0.023) * Math.cos(t),
        bell[1] + (highRadius - 0.023) * Math.sin(t),
        camZ + 0.067,
        0.018,
        0.018,
        0.054,
        gold,
        9,
        Math.PI / 2
      );
    }
    face(a, bell, -4.17, 0.185, 0.194, 'towerCasing');
    shaft(a, bell, -4.31, camZ + 0.055, 0.053, silver);
    for (const z of [-4.281, -4.059]) face(a, bell, z, 0.218, 0.036, bronze);
    for (const z of [-4.234, -4.202, -4.17, -4.138, -4.106])
      rim(a, bell, z, 0.196, 0.169, 0.013, 'towerSteel', 22);
  });
  k.part('follower', () => {
    face(a, followerBase, followerBase[2], rollerRadius, 0.063, silver, 14);
    const [x, y, z] = followerBase;
    a.rod([x, y, z + 0.037], [x + 0.096, y, z + 0.037], 0.021, bronze, undefined, 8);
    a.box(x + 0.111, y, z + 0.037, 0.125, 0.045, 0.049, bronze);
    face(a, followerBase, z + 0.041, 0.018, 0.029, gold, 7);
  });
  k.part('strikeWire', () =>
    a.rod(followerBase, [neutralHeel[0], neutralHeel[1], hammer[2]], 0.022, bronze, undefined, 8)
  );
  k.part('support', () => {
    for (const side of [-1, 1])
      a.box(
        followerBase[0] + 0.125,
        followerBase[1] + side * 0.046,
        followerBase[2] + 0.033,
        0.143,
        0.038,
        0.097,
        iron
      );
    a.rod(
      [followerBase[0] + 0.12, followerBase[1] + 0.049, camZ + 0.016],
      [followerBase[0] + 0.12, followerBase[1] + 0.049, -4.32],
      0.036,
      iron,
      undefined,
      7
    );
  });
}
function build(k: Craft) {
  const a = k.a;
  a.material('trainPaleBrass', { color: '#dfb278', metalness: 0.6, roughness: 0.43 });
  a.material('trainCopper', { color: '#c38355', metalness: 0.57, roughness: 0.4 });
  castFrame(k);
  symbols(k);
  wheelsAndBarrel(k);
  testIndices(k);
  escapement(k);
  dialDrive(k);
  strikingWork(k);
  buildClockLift(k);
}

function smoothProgress(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}
function clockTrial(read: ReadControl): DiagnosticRun {
  const train = transmission(read),
    last = endOfDrive(train);
  const path: XYZ[] = [];
  for (let i = last; i >= 0; i = train.parents[i])
    path.unshift(i < 3 ? fixedPoints[i] : seats[train.seats[i]].point);
  const route = [weightCentre, ...path];
  const message: Words = [
    'Пробный ход. На колёсах под нагрузкой разойдутся красная и белая риски.',
    'Test stroke. The red and white marks separate on wheels that receive the drive.'
  ];
  if (train.clock || train.bell) {
    message[0] += ' ' + (train.clock ? 'Стрелки идут.' : 'Привод колокола работает.');
    message[1] += ' ' + (train.clock ? 'The hands are running.' : 'The bell drive is engaged.');
  }
  return {
    duration: 3.25,
    message,
    sample(elapsed) {
      if (elapsed >= releaseEnd) return { stage: 'stop', point: path[path.length - 1], detail: last };
      if (elapsed < releaseStart) return { stage: 'travel', point: weightCentre, detail: -1 };
      const progress = smoothProgress((elapsed - releaseStart) / (releaseEnd - releaseStart)) * (route.length - 1);
      const index = Math.min(route.length - 2, Math.floor(progress)),
        from = route[index],
        to = route[index + 1],
        t = progress - index;
      return {
        stage: 'travel',
        point: [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t]
      };
    }
  };
}
interface Movement {
  time: number;
  angles: number[];
  last: number[];
  split: number[];
  testPhase: number;
  takeup: number;
  barrel: number;
  runningTicks: number;
  hammer: number;
  strikes: number;
  liftPhase: number;
  keyTaken: boolean;
  matrix: Matrix4;
}
const movements = new WeakMap<Pose, Movement>();
function governor(time: number) {
  const beat = time / calendarBeat,
    phase = Math.min(1, (beat - Math.floor(beat)) / 0.32);
  return Math.floor(beat) + phase * phase * (3 - 2 * phase);
}
function weight(p: Pose, name: string, drop: number, top: number) {
  p.shift(name, 0, -drop, 0);
  p.scale(name + 'Line', [0, 2.76, 0], [1, 1 + drop / (2.76 - top), 1]);
}
function strikePose(p: Pose, m: Movement) {
  const radius = camRadius(initialPinPhase + m.angles[2] / pinPitch);
  const ax = bell[0] + radius + rollerRadius,
    ay = followerBase[1],
    dx = ax - hammer[0],
    dy = ay - hammer[1];
  const distance = Math.hypot(dx, dy),
    heelRadius = Math.hypot(...hammerHeel);
  const cosine =
    (distance * distance + heelRadius * heelRadius - tieLength * tieLength) / (2 * distance * heelRadius);
  const angle =
    Math.atan2(dy, dx) + Math.acos(Math.max(-1, Math.min(1, cosine))) - Math.atan2(hammerHeel[1], hammerHeel[0]);
  p.turn('hammer', hammer, axisZ, angle);
  p.shift('follower', ax - followerBase[0], 0, 0);
  const [bx, by] = heel(angle),
    oldX = neutralHeel[0] - followerBase[0],
    oldY = neutralHeel[1] - ay;
  const cos = ((bx - ax) * oldX + (by - ay) * oldY) / (tieLength * tieLength),
    sin = ((by - ay) * oldX - (bx - ax) * oldY) / (tieLength * tieLength);
  m.matrix.set(
    cos,
    -sin,
    0,
    ax - cos * followerBase[0] + sin * ay,
    sin,
    cos,
    0,
    ay - sin * followerBase[0] - cos * ay,
    0,
    0,
    1,
    0,
    0,
    0,
    0,
    1
  );
  p.matrix('strikeWire', m.matrix);
  const contact = clockParts.hammerContact + 0.0002;
  if (angle <= contact && m.hammer > contact) m.strikes++;
  m.hammer = angle;
}
export function poseClock(p: Pose) {
  let m = movements.get(p);
  const train = transmission(p.shown);
  if (!m || p.reset || p.time < m.time) {
    m = {
      time: 0,
      angles: bodyTeeth.map(() => 0),
      last: bodyTeeth.map(() => 0),
      split: bodyTeeth.map(() => 0),
      testPhase: 0,
      takeup: 0,
      barrel: 0,
      runningTicks: 0,
      hammer: NaN,
      strikes: 0,
      liftPhase: -1,
      keyTaken: false,
      matrix: new Matrix4()
    };
    movements.set(p, m);
  }
  const dt = p.time - m.time,
    trial = p.diagnostic;
  const phase = trial ? smoothProgress((trial.elapsed - releaseStart) / (releaseEnd - releaseStart)) : 0;
  const stroke = trial && !train.jammed ? Math.max(0, phase - m.testPhase) * testStep : 0;
  const rewind = !trial || trial.elapsed < releaseStart ? Math.min(m.takeup, dt * 2) : 0;
  const ticks = trial || train.jammed ? 0 : governor(p.time) - governor(m.time);
  const amount = trial ? -stroke : (-ticks * tau) / 60;
  m.runningTicks += ticks;
  m.takeup += stroke - rewind;
  m.testPhase = phase;
  m.time = p.time;
  for (let i = 0; i < bodyTeeth.length; i++) m.last[i] = m.angles[i];
  if (!train.jammed) m.angles[0] += amount;
  m.barrel += m.angles[0] - m.last[0] + rewind;
  for (const i of train.order) {
    const parent = train.parents[i];
    if (parent < 0) continue;
    const driven = m.last[i] - ((m.angles[parent] - m.last[parent]) * bodyTeeth[parent]) / bodyTeeth[i];
    m.angles[i] = alignedAngle(m.angles[parent], bodyTeeth[parent], bodyTeeth[i], train.axisAngle[i], driven);
  }
  const settle = Math.exp(-dt * 12);
  for (let i = 0; i < bodies.length; i++) {
    const body = bodies[i],
      angle = m.angles[i];
    if (trial && train.powered[i]) m.split[i] -= (stroke * train.direction[i] * bodyTeeth[0]) / bodyTeeth[i];
    if (!trial || trial.elapsed < releaseStart)
      m.split[i] = Math.abs(m.split[i]) < 0.0002 ? 0 : m.split[i] * settle;
    if (body.loose) {
      p.displaceAndTurn(body.name, body.name, body.point, axisZ, angle);
      p.displaceAndTurn(body.pointer, body.name, body.point, axisZ, angle - m.split[i]);
    } else {
      p.turn(body.name, body.point, axisZ, angle);
      p.turn(body.pointer, body.point, axisZ, angle - m.split[i]);
    }
  }
  p.turn('windingBarrel', drive, axisZ, m.barrel);
  const swing = Math.cos((p.time * Math.PI) / calendarBeat) * 0.104;
  p.turn('pendulum', clockParts.pendulum, axisZ, swing);
  p.turn('pallet', pallet, axisZ, -swing * 0.77);
  const rotation = m.angles[1];
  p.turn('dialHub', north, axisZ, rotation);
  p.turn('eastBevel', bevelBox, [-1, 0, 0], rotation);
  const progression = (rotation * sprocketTeeth) / tau,
    step = progression - Math.round(progression);
  p.shift('chainRise', along[0] * step * chainStep, along[1] * step * chainStep, 0);
  p.shift('chainFall', -along[0] * step * chainStep, -along[1] * step * chainStep, 0);
  p.turn('chainOver', chainUpper, axisZ, (step * tau) / sprocketTeeth);
  p.turn('chainUnder', chainLower, axisZ, (step * tau) / sprocketTeeth);
  for (const side of ['north', 'east'] as const) {
    const axis: XYZ = side === 'north' ? axisZ : [-1, 0, 0],
      center = clockParts[side];
    p.turn(side + 'Seconds', center, axis, rotation);
    p.turn(side + 'Minute', center, axis, rotation / 60);
    p.turn(side + 'Hour', center, axis, rotation / 720);
  }
  strikePose(p, m);
  weight(
    p,
    'trainWeight',
    0.42 * (1 - Math.exp(-m.runningTicks / 310)) + barrelRadius * m.takeup,
    -5.04 + 1.15 + 0.047
  );
  weight(p, 'bellWeight', 0.25 * (1 - Math.exp(-m.strikes * 0.12)), -3 + 0.83 + 0.047);
  if (m.liftPhase !== p.phase || m.keyTaken !== !!p.keyTaken) {
    poseClockLift(p);
    m.liftPhase = p.phase;
    m.keyTaken = !!p.keyTaken;
  }
}
const eye: XYZ = [-0.24, towerStandingY, 1.4],
  look: XYZ = [-1.14, -1.5, -2.42];
export const clockTrain: HouseObject = {
  id: 'geartrain',
  room: 'tower',
  revision: 'tower-eight-spindle-train-v4',
  name: ['Ход башенных часов', 'Turret clock train'],
  goal: [
    'Переставьте шестерни на свободные оси. Гиря должна приводить и стрелки, и колокол.',
    'Move the gears onto empty pegs. Drive both the clock hands and the bell from the weight.'
  ],
  working: ['Часы отбивают час. Корзинка с ключом опускается.', 'The clock strikes. The key cradle descends.'],
  success: ['Ключ на полке у часового механизма.', 'The key is on the clockwork service shelf.'],
  origin: [0, 0, 0],
  eye,
  look,
  width: 5.55,
  height: 4.94,
  pickup: clockKeyPickup,
  installation: {
    ...clockKeyArrival,
    stations: [
      {
        id: 'movement',
        label: ['У станины', 'Movement'],
        eye,
        look,
        fov: 72,
        minHorizontalFov: 64,
        controls: wheels.map((w) => w.id)
      },
      {
        id: 'dial',
        label: ['У циферблата', 'Clock face'],
        eye: [1.84, -1.22, 1.44],
        look: [-0.58, -0.06, -4.69],
        fov: 68,
        minHorizontalFov: 66,
        controls: []
      }
    ]
  },
  controls,
  placement: { seats, canOccupy },
  isSolved: (read) => outputRate(read) === 1,
  hint: shiftHint,
  diagnose: clockTrial,
  operating: outputRate,
  feedback: readClock,
  blocked: () => [
    'Для этой шестерни здесь тесно. Попробуйте свободную ось.',
    'The wheel cannot sit here. Try another open peg.'
  ],
  build,
  pose: poseClock,
  latches: true,
  completionSeconds: 4.2,
  voice: 'gear'
};
