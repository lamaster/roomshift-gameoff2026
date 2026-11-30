import type { Builder } from '../src/geometry';
import { litGlass, panel, place, solid, type Point2 } from './era-craft';

import { theatreFloor as floor, dressCircle as circle, houseStair as stairs } from './theatre-walk';
const velvet = 'stageVelvet',
  gold = 'stageGold',
  bronze = 'stageBronze',
  ebon = 'stageDark';

function theatreSeat(a: Builder, x: number, y: number, z: number) {
  a.box(x, y + 0.38, z + 0.06, 0.59, 0.1, 0.52, 'woodgrain');
  a.box(x, y + 0.46, z, 0.55, 0.12, 0.49, velvet, -0.055);
  const crown: Point2[] = [
    [x - 0.32, y + 0.44],
    [x - 0.31, y + 1.0],
    [x - 0.24, y + 1.11],
    [x, y + 1.16],
    [x + 0.24, y + 1.11],
    [x + 0.31, y + 1.0],
    [x + 0.32, y + 0.44]
  ];
  solid(a, crown, z + 0.164, 0.086, 'woodgrain');
  const pad = crown.map(([u, v]) => [x + (u - x) * 0.84, y + 0.49 + (v - y - 0.44) * 0.84] as Point2);
  solid(a, pad, z + 0.148, 0.029, velvet);
  solid(a, pad, z + 0.249, 0.017, velvet);
  for (const s of [-1, 1]) {
    a.rod([x + s * 0.245, y + 0.02, z + 0.23], [x + s * 0.247, y + 0.46, z + 0.2], 0.036, bronze, undefined, 7);
    a.rod([x + s * 0.246, y + 0.024, z - 0.23], [x + s * 0.247, y + 0.46, z - 0.12], 0.033, bronze, undefined, 7);
    a.box(x + s * 0.294, y + 0.65, z, 0.076, 0.08, 0.5, 'woodgrain');
    a.rod([x + s * 0.29, y + 0.39, z - 0.16], [x + s * 0.29, y + 0.64, z - 0.16], 0.023, bronze, undefined, 6);
  }
}

function floorDeck(a: Builder, left: number, right: number, front: number, rear: number, top: number) {
  const x = (left + right) / 2,
    z = (front + rear) / 2;
  a.box(x, top - 0.17, z, right - left, 0.21, rear - front, 'panelwood');
  a.box(x, top - 0.034, z, right - left, 0.068, rear - front, 'woodgrain');
}

function circleRail(a: Builder, from: Point2, to: Point2) {
  const dx = to[0] - from[0],
    dz = to[1] - from[1],
    length = Math.hypot(dx, dz);
  const axis = Math.abs(dx) > Math.abs(dz) ? 0 : 1;
  const direction = (to[axis] - from[axis]) / length,
    mid = (to[axis] + from[axis]) / 2;
  const spindlePosition = (distance: number) => {
    const position = mid + distance * direction;
    const cut = a.grid.cuts.find((plane) => Math.abs(plane - position) < 0.074);
    return cut === undefined
      ? distance
      : distance + (cut - position + (position < cut ? -0.074 : 0.074)) / direction;
  };
  place(a, [(from[0] + to[0]) / 2, circle, (from[1] + to[1]) / 2], -Math.atan2(dz, dx), () => {
    a.box(0, -0.205, 0, length, 0.22, 0.16, ebon);
    a.box(0, -0.114, 0, length, 0.04, 0.21, gold);
    a.box(0, 0.14, 0, length, 0.42, 0.135, 'circleFascia');
    a.box(0, 0.35, 0, length, 0.061, 0.15, bronze);
    a.box(0, 0.86, 0, length, 0.065, 0.14, gold);
    a.box(0, 0.91, 0, length, 0.086, 0.17, 'woodgrain');
    const spans = Math.max(1, Math.round(length / 0.92));
    for (let bay = 0; bay < spans; bay++) {
      const start = length * (bay / spans - 0.5),
        unit = length / spans;
      const post = spindlePosition(start + 0.045);
      a.box(post, 0.47, 0, 0.086, 0.84, 0.143, ebon);
      a.box(post, 0.757, 0, 0.116, 0.054, 0.16, bronze);
      for (const fraction of [0.36, 0.73]) {
        const x = spindlePosition(start + unit * fraction);
        a.lathe(
          x,
          0.365,
          0,
          [
            [0.054, 0],
            [0.052, 0.053],
            [0.031, 0.074],
            [0.053, 0.15],
            [0.037, 0.22],
            [0.024, 0.32],
            [0.037, 0.415],
            [0.05, 0.44],
            [0.05, 0.465]
          ],
          bronze,
          7
        );
      }
    }
  });
}

function gallerySupport(a: Builder, x: number, z: number) {
  const height = circle - floor - 0.27;
  a.box(x, floor + 0.17, z, 0.4, 0.34, 0.4, 'panelwood');
  a.box(x, floor + 0.35, z, 0.34, 0.085, 0.34, bronze);
  a.cyl(x, floor + 0.39 + (height - 0.75) / 2, z, 0.114, 0.143, height - 0.75, 'woodgrain', 9);
  a.cyl(x, circle - 0.5, z, 0.225, 0.127, 0.34, bronze, 9);
  a.box(x, circle - 0.32, z, 0.48, 0.12, 0.47, ebon);
}

function galleryDoorCasing(a: Builder, x: number, z: number, yaw: number) {
  place(a, [x, circle, z], yaw, () => {
    a.box(0, 0.395, -0.034, 2.4, 0.79, 0.068, 'panelwood');
    for (const end of [-1.19, 1.19]) a.box(end, 0.395, -0.203, 0.064, 0.79, 0.338, 'panelwood');
    a.box(0, 0.755, 0.005, 2.45, 0.043, 0.066, bronze);
    a.box(0, 0.821, -0.173, 2.47, 0.072, 0.389, 'woodgrain');
  });
}

function boxEntrance(a: Builder) {
  const front = -0.11;
  for (const [left, right] of [
    [1.51, 2.29],
    [3.47, 4.65]
  ]) {
    const x = (left + right) / 2,
      width = right - left;
    a.box(x, circle + 0.48, front, width, 0.96, 0.089, 'woodgrain');
    a.box(x, circle + 0.51, front + 0.012, width - 0.13, 0.65, 0.095, 'circleFascia');
    a.box(x, circle + 0.98, front, width, 0.082, 0.13, bronze);
    const spindles = Math.max(2, Math.round(width / 0.18));
    for (let i = 0; i < spindles; i++) {
      const u = left + (width * (i + 0.5)) / spindles;
      a.rod([u, circle + 1.02, front], [u, circle + 2.16, front], 0.017, bronze, undefined, 6);
    }
  }
  for (const x of [1.55, 2.29, 3.47, 4.61]) a.box(x, circle + 1.12, front, 0.092, 2.24, 0.15, 'woodgrain');
  a.box(3.08, circle + 2.23, front, 3.19, 0.14, 0.18, ebon);
  a.box(3.08, circle + 2.32, front, 3.22, 0.042, 0.19, bronze);
  place(a, [3.43, circle + 0.05, front + 0.051], Math.PI * 0.46, () => {
    const w = 1.02;
    for (const u of [-w + 0.05, -0.05]) a.box(u, 1.01, 0, 0.1, 2.02, 0.06, 'woodgrain');
    for (const y of [0.065, 0.88, 1.96]) a.box(-w / 2, y, 0, w - 0.21, 0.118, 0.067, 'woodgrain');
    a.box(-w / 2, 0.47, 0, w - 0.204, 0.7, 0.047, 'circleFascia');
    for (const u of [-0.82, -0.67, -0.52, -0.37, -0.22])
      a.rod([u, 0.94, 0], [u, 1.9, 0], 0.018, bronze, undefined, 6);
    a.ball(-w + 0.05, 1.03, 0.07, 0.042, 0.042, 0.038, gold, 7);
  });
}
function upperWalls(a: Builder) {
  for (const side of [-1, 1])
    for (const z of [-0.66, 1.72, 3.83]) {
      place(a, [side * 4.68, circle, z], (-side * Math.PI) / 2, () => {
        for (const x of [-0.84, 0.84]) {
          a.box(x, 1.55, 0.022, 0.106, 3.08, 0.101, ebon);
          a.box(x, 1.58, 0.082, 0.032, 2.89, 0.022, bronze);
          a.box(x, 3.04, 0.04, 0.179, 0.1, 0.126, 'woodgrain');
        }
        a.box(0, 3.12, 0.025, 1.89, 0.105, 0.125, 'woodgrain');
        a.box(0, 3.03, 0.077, 1.81, 0.035, 0.056, gold);
        a.box(0, 2.13, 0.038, 0.24, 0.42, 0.099, ebon);
        for (const s of [-1, 1]) {
          a.rod([0, 2.12, 0.1], [s * 0.16, 2.04, 0.25], 0.023, bronze, undefined, 6);
          a.rod([s * 0.16, 2.04, 0.25], [s * 0.21, 2.16, 0.28], 0.023, bronze, undefined, 6);
          litGlass(a, s * 0.21, 2.28, 0.28, 0.093, 'stageLamp', bronze);
        }
      });
    }
}
function lodge(a: Builder) {
  const front = -1.23,
    elbow = stairs.front,
    back = 2.98;
  const westEdge = -4.42,
    westDoor = 0.48,
    jamb = 1.22,
    rearEdge = 4.42;
  floorDeck(a, westEdge, -2.83, front, back, circle);
  floorDeck(a, -4.69, westEdge, front, westDoor - jamb, circle);
  floorDeck(a, -4.69, westEdge, westDoor + jamb, back, circle);
  floorDeck(a, 1.47, 4.69, front, elbow, circle);
  floorDeck(a, 1.47, 2.36, elbow, back, circle);
  floorDeck(a, -4.69, 2.36, back, rearEdge, circle);
  floorDeck(a, -4.69, -jamb, rearEdge, 4.69, circle);
  floorDeck(a, jamb, 2.36, rearEdge, 4.69, circle);
  galleryDoorCasing(a, westEdge, westDoor, Math.PI / 2);
  galleryDoorCasing(a, 0, rearEdge, Math.PI);
  const railLine: Point2[] = [
    [-4.67, front],
    [-2.83, front],
    [-2.83, back],
    [1.47, back],
    [1.47, front],
    [4.67, front]
  ];
  for (let i = 1; i < railLine.length; i++) circleRail(a, railLine[i - 1], railLine[i]);
  circleRail(a, [2.275, 4.67], [2.275, elbow]);
  circleRail(a, [3.47, elbow], [4.67, elbow]);
  for (const z of [-1.11, 2.92]) gallerySupport(a, -3.04, z);
  gallerySupport(a, 1.61, -1.11);
  a.box(1.5, circle - 0.36, 3.27, 0.25, 0.2, 0.83, 'woodgrain');
  for (const x of [-4.52, 4.52]) gallerySupport(a, x, -1.11);
  for (const z of [-0.6, 0.57, 1.66]) place(a, [-3.36, circle, z], -0.8, () => theatreSeat(a, 0, 0, 0));
  for (const x of [1.95, 3.27, 4.12]) place(a, [x, circle, -0.7], 0.75, () => theatreSeat(a, 0, 0, 0));
  for (const x of [-3.62, -2.84, -1.74, -0.84]) theatreSeat(a, x, circle, 3.43);
}
const stairRear = stairs.front + stairs.steps * stairs.going;
const rise = (circle - floor) / (2 * stairs.steps);
function stairFlight(a: Builder, x: number, from: number, base: number, direction: number) {
  const end = from + direction * stairs.steps * stairs.going;
  for (let i = 0; i < stairs.steps; i++) {
    const z = from + direction * (i + 0.5) * stairs.going,
      top = base + (i + 1) * rise;
    const bottom = Math.max(floor, top - rise - 0.116);
    a.box(x, (top + bottom) / 2, z, stairs.width, top - bottom, stairs.going, 'woodgrain');
    a.box(x, top - 0.012, z - direction * (stairs.going / 2 - 0.025), stairs.width + 0.014, 0.032, 0.064, bronze);
  }
  for (const side of [-1, 1]) {
    const sx = x + side * (stairs.width / 2 - 0.05);
    const inset = base === floor ? stairs.going : 0;
    a.rod(
      [sx, base - 0.087 + (rise * inset) / stairs.going, from + direction * inset],
      [sx, base + stairs.steps * rise - 0.087, end],
      0.094,
      ebon,
      undefined,
      7
    );
    a.rod([sx, base + 0.96, from], [sx, base + stairs.steps * rise + 0.96, end], 0.04, bronze, undefined, 8);
    for (let i = 0; i <= stairs.steps; i += 2) {
      const z = from + direction * i * stairs.going,
        y = base + i * rise;
      a.rod(
        [sx, y + 0.02, z],
        [sx, y + 0.96, z],
        i % stairs.steps ? 0.023 : 0.043,
        i % stairs.steps ? bronze : 'woodgrain',
        undefined,
        7
      );
    }
  }
}
function houseStair(a: Builder) {
  const mid = (floor + circle) / 2,
    end = stairRear + 1.1,
    left = stairs.upperX - stairs.width / 2,
    right = stairs.lowerX + stairs.width / 2;
  stairFlight(a, stairs.lowerX, stairs.front, floor, 1);
  stairFlight(a, stairs.upperX, stairRear, mid, -1);
  floorDeck(a, left, right, stairRear, end, mid);
  for (const x of [left + 0.065, right - 0.065]) {
    a.rod([x, floor, end - 0.075], [x, mid - 0.18, end - 0.075], 0.077, ebon, undefined, 7);
    a.rod([x, mid, end - 0.075], [x, mid + 0.96, end - 0.075], 0.046, 'woodgrain', undefined, 7);
    a.rod([x, mid + 0.96, stairRear], [x, mid + 0.96, end - 0.075], 0.04, bronze, undefined, 8);
  }
  a.rod(
    [left + 0.065, mid + 0.96, end - 0.075],
    [right - 0.065, mid + 0.96, end - 0.075],
    0.04,
    bronze,
    undefined,
    8
  );
  for (let i = 1; i <= 6; i++) {
    const x = left + 0.065 + ((right - left - 0.13) * i) / 7;
    a.rod([x, mid + 0.033, end - 0.075], [x, mid + 0.96, end - 0.075], 0.022, bronze, undefined, 6);
  }
}
function stalls(a: Builder) {
  const front = -1.36,
    rear = 4.736;
  a.mesh(new a.T.PlaneGeometry(1.48, rear - front), 'rug', 0, floor + 0.017, (rear + front) / 2, -Math.PI / 2);
  for (const side of [-1, 1]) {
    a.box(side * 0.762, floor + 0.019, (rear + front) / 2, 0.03, 0.026, rear - front, gold);
    for (let row = 0; row < 3; row++) {
      const z = 1.02 + row * 1.045,
        top = floor + row * 0.095;
      const seats = side < 0 && row > 0 ? [1.25, 2.051, 3.52] : [1.25, 2.051];
      if (row) {
        const inner = 0.88,
          outer = seats[seats.length - 1] + 0.345;
        a.box(
          (side * (inner + outer)) / 2,
          (floor + top) / 2,
          z + 0.052,
          outer - inner,
          top - floor,
          1.035,
          'woodgrain'
        );
      }
      for (let col = 0; col < seats.length; col++) theatreSeat(a, side * seats[col], top, z + col * 0.023);
    }
  }
}
function hallLight(a: Builder, x: number, y: number, z: number) {
  const side = Math.sign(x);
  a.ball(x, y + 0.045, z - 0.19, 0.118, 0.165, 0.048, ebon, 8);
  a.rod([x, y + 0.01, z - 0.17], [x - side * 0.06, y - 0.12, z], 0.03, bronze, undefined, 7);
  a.rod([x - side * 0.06, y - 0.12, z], [x - side * 0.06, y + 0.006, z + 0.087], 0.031, bronze, undefined, 7);
  litGlass(a, x - side * 0.06, y + 0.105, z + 0.087, 0.117, 'stageLamp', bronze);
}

function foyer(a: Builder) {
  const z = 3.58,
    opening = 1.43;
  for (const side of [-1, 1]) {
    const x = side * 1.43;
    a.box(x, floor + 0.17, z, 0.36, 0.34, 0.32, 'woodgrain');
    const shaftBottom = floor + 0.31,
      shaftTop = circle - 0.22;
    a.box(x, (shaftBottom + shaftTop) / 2, z, 0.243, shaftTop - shaftBottom, 0.24, ebon);
    for (const offset of [-0.056, 0.056])
      a.box(
        x + offset,
        (shaftBottom + shaftTop) / 2,
        z + 0.131,
        0.026,
        shaftTop - shaftBottom - 0.13,
        0.02,
        bronze
      );
    a.box(x, circle - 0.22, z, 0.37, 0.15, 0.34, 'woodgrain');
    const top = circle + 0.005;
    const spandrel: Point2[] = [
      [side * opening, top],
      [side * opening, top - 0.52],
      [side * (opening - 0.08), top - 0.39],
      [side * (opening - 0.17), top - 0.3],
      [side * (opening - 0.31), top - 0.22],
      [side * (opening - 0.49), top - 0.16],
      [side * 0.54, top - 0.105]
    ];
    solid(a, spandrel, z - 0.079, 0.158, 'circleFascia');
    hallLight(a, x, floor + 1.9, z + 0.12);
  }
  a.box(0, circle - 0.15, z, 3.12, 0.13, 0.24, 'woodgrain');
  a.box(0, circle - 0.077, z + 0.03, 3.16, 0.045, 0.26, bronze);
  a.lights[2]?.set(-1.37, floor + 2.09, z + 0.3);
  const counterX = -2.97,
    counterZ = 4.15;
  a.box(counterX, floor + 0.46, counterZ, 1.79, 0.92, 0.48, 'panelwood');
  a.box(counterX, floor + 0.94, counterZ, 1.91, 0.1, 0.55, 'woodgrain');
  for (const offset of [-0.54, 0, 0.54])
    a.box(counterX + offset, floor + 0.47, counterZ - 0.252, 0.43, 0.58, 0.043, 'circleFascia');
  a.box(counterX, floor + 2.23, 4.59, 1.94, 0.128, 0.1, 'woodgrain');
  for (let i = 0; i < 5; i++) {
    const x = counterX + (i - 2) * 0.355;
    a.rod([x, floor + 2.19, 4.53], [x, floor + 2.29, 4.4], 0.028, bronze, undefined, 7);
    if (i % 2) continue;
    const y = floor + 2.25,
      width = 0.212 + i * 0.014;
    solid(
      a,
      [
        [x - 0.055, y],
        [x + 0.053, y],
        [x + width, y - 0.18],
        [x + width - 0.055, y - 0.37],
        [x + width + 0.012, y - 0.83],
        [x + 0.031, y - 0.97],
        [x - width, y - 0.87],
        [x - width + 0.02, y - 0.35],
        [x - width - 0.014, y - 0.21]
      ],
      4.37,
      0.059,
      i === 2 ? 'stageNight' : velvet
    );
  }
  place(a, [2.08, floor + 1.74, 4.68], Math.PI, () => {
    a.box(0, 0, 0, 0.61, 0.86, 0.095, 'woodgrain');
    panel(a, 0, 0, 0.052, 0.524, 0.746, 'stagePoster');
  });
}
function houseCeiling(a: Builder) {
  for (const z of [-0.63, 1.66, 3.92]) {
    a.box(0, 4.29, z, 9.29, 0.174, 0.24, 'panelwood');
    for (const side of [-1, 1]) a.rod([side * 4.57, 3.56, z], [side * 3.61, 4.31, z], 0.077, bronze, undefined, 7);
  }
  const x = 0.56,
    z = 1.66;
  a.cyl(x, 4.185, z, 0.17, 0.13, 0.076, bronze, 12);
  a.rod([x, 4.19, z], [x, 1.71, z], 0.02, 'stagePipe', undefined, 7);
  a.lathe(
    x,
    1.27,
    z,
    [
      [0.017, 0],
      [0.102, 0.09],
      [0.165, 0.142],
      [0.16, 0.2],
      [0.085, 0.245],
      [0.04, 0.31],
      [0.065, 0.37],
      [0.029, 0.45]
    ],
    bronze,
    12
  );
  for (let i = 0; i < 6; i++) {
    const angle = ((i + 0.12) * Math.PI) / 3,
      dx = 0.47 * Math.cos(angle),
      dz = 0.47 * Math.sin(angle);
    a.rod([x + dx * 0.2, 1.49, z + dz * 0.2], [x + dx * 0.67, 1.36, z + dz * 0.67], 0.023, bronze, undefined, 6);
    a.rod([x + dx * 0.67, 1.36, z + dz * 0.67], [x + dx, 1.48, z + dz], 0.025, bronze, undefined, 6);
    litGlass(a, x + dx, 1.6, z + dz, 0.09, 'stageLamp', bronze);
  }
}
export function buildAuditorium(a: Builder) {
  stalls(a);
  lodge(a);
  boxEntrance(a);
  upperWalls(a);
  houseStair(a);
  foyer(a);
  houseCeiling(a);
}
