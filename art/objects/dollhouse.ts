import { Curve, Matrix4, TubeGeometry, Vector3 } from 'three';
import type { Builder } from '../../src/geometry';
import type { HouseObject, Pose, Words, XYZ } from '../../src/objects/types';
import { finish, ribbon, solid, tau, type Point2 } from '../era-craft';
import { screw } from './cabinet-craft';
import { makeChainRig } from './chain-rig';
import {
  columns,
  destinations,
  gates,
  grooveNeighbors,
  initialNode,
  nextMazeMove,
  outlet,
  pinRoute,
  points,
  rows,
  shiftStud,
  studFlags,
  studNode,
  trips,
  validMaze,
  type Latch
} from './nursery-maze';
import { buildNurseryRobin, poseNurseryRobin, robinKey } from './nursery-robin';

const front = 'dolls-house-brick',
  slate = 'dolls-house-slate',
  quoin = 'dolls-house-stone',
  shadow = 'dolls-house-channel';
const claret = 'dolls-house-claret',
  gold = 'dolls-house-polish',
  brass = 'dolls-house-brass',
  steel = 'dolls-house-chain';
const amber = 'dolls-house-lamppane',
  blueGlass = 'dolls-house-evening',
  paper = 'dolls-house-wallpaper';
const plaster = 'dolls-house-plaster',
  soot = 'dolls-house-soot',
  teak = 'dolls-house-walnut',
  tile = 'dolls-house-tile';
const houseWidth = 1.33,
  houseHeight = 1.18;
const houseScale = new Matrix4().makeScale(houseWidth, houseHeight, 1);
const eyelet: XYZ = [-0.953, 1.9, 0.306],
  hingeX = 0.854,
  hingeZ = 0.044;
const anchor: XYZ = [eyelet[0] * houseWidth, eyelet[1] * houseHeight - 0.034, eyelet[2] - 0.014];
const pivot: XYZ = [hingeX * houseWidth, 0, hingeZ];
const restingStud: XYZ = [-1.288, 0.558, 0.378],
  pull: XYZ = [-0.475 * houseWidth, 0.705 * houseHeight, 0.257];
const faceLeft = -0.818 * houseWidth,
  faceRight = 0.818 * houseWidth,
  faceBottom = 0.858 * houseHeight,
  faceTop = 2.13 * houseHeight;
const linkCount = 29,
  chainLength = 2.58;
const poseChain = makeChainRig({
  readNode: studNode,
  nodePoint: (id) => points[id],
  neighbors: (r) => destinations(studNode(r), studFlags(r)),
  outlet,
  restingStud,
  pivot,
  anchor,
  linkCount,
  chainLength,
  cabinet: {
    hinge: pivot,
    left: -1.14,
    right: 1.14,
    bottom: 0.38,
    top: 2.57,
    faceDepth: 0.248,
    bodyHalfWidth: 1.43,
    bodyDepth: 0.19
  }
});

function inHouseScale(a: Builder, build: () => void) {
  const start = a.parts.length;
  build();
  for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(houseScale);
}
const english = (value: string): Words => [value, value];

function channelEdges(radius: number, outletRadius: number) {
  const boundaries: Point2[][] = [];
  const visited = new Set<number>();
  let path: Point2[] = [];
  const arc = (p: XYZ, from: number, sweep: number, r: number) => {
    const steps = Math.max(4, Math.ceil(Math.abs(sweep) * 7));
    for (let i = 0; i <= steps; i++) {
      const t = from + (sweep * i) / steps;
      path.push([p[0] + Math.cos(t) * r, p[1] + Math.sin(t) * r]);
    }
  };
  for (let start = 0; start < points.length; start++)
    for (const first of grooveNeighbors[start]) {
      let previous = start,
        at = first;
      if (visited.has(previous * points.length + at)) continue;
      path = [];
      boundaries.push(path);
      do {
        visited.add(previous * points.length + at);
        const p = points[at],
          back = points[previous],
          incoming = Math.atan2(p[1] - back[1], p[0] - back[0]);
        let next = previous,
          smallest = tau;
        for (const candidate of grooveNeighbors[at]) {
          if (candidate === previous) continue;
          const q = points[candidate],
            angle = Math.atan2(q[1] - p[1], q[0] - p[0]);
          const turn = (incoming + Math.PI - angle + 2 * tau) % tau;
          if (turn < smallest) {
            next = candidate;
            smallest = turn;
          }
        }
        if (next === previous) {
          const r = at === outlet ? outletRadius : radius;
          const cap = at === outlet ? Math.PI - Math.asin(radius / r) : Math.PI * 0.5;
          arc(p, incoming + cap, -2 * cap, r);
        } else {
          const q = points[next],
            outgoing = Math.atan2(q[1] - p[1], q[0] - p[0]);
          const turn = Math.atan2(Math.sin(outgoing - incoming), Math.cos(outgoing - incoming));
          if (turn < -0.05) arc(p, incoming + Math.PI * 0.5, turn, radius);
          if (turn > 0.05)
            path.push([
              p[0] - radius * (Math.sin(incoming) + Math.sin(outgoing)),
              p[1] + radius * (Math.cos(incoming) + Math.cos(outgoing))
            ]);
        }
        previous = at;
        at = next;
      } while (previous !== start || at !== first);
    }
  const area = (ring: Point2[]) =>
    Math.abs(
      ring.reduce((sum, p, i) => {
        const q = ring[(i + 1) % ring.length];
        return sum + p[0] * q[1] - p[1] * q[0];
      }, 0)
    );
  return boundaries.sort((a, b) => area(b) - area(a));
}

function finishes(a: Builder) {
  for (const [name, colour, metal, rough, glow] of [
    [slate, '#39415b', 0.18, 0.67, 0.055],
    [quoin, '#dcb68a', 0.12, 0.61, 0.14],
    [shadow, '#252941', 0.33, 0.54, 0.075],
    [claret, '#813844', 0.13, 0.44, 0.065],
    [gold, '#f6c979', 0.62, 0.37, 0.25],
    [brass, '#b78b58', 0.47, 0.52, 0.14],
    [steel, '#bbbbc4', 0.6, 0.46, 0.17],
    [blueGlass, '#506584', 0.22, 0.34, 0.2],
    [amber, '#f5b466', 0.11, 0.42, 0.55],
    [plaster, '#ddbe94', 0.03, 0.73, 0.14],
    [soot, '#26293a', 0.1, 0.67, 0.07],
    [teak, '#785041', 0.15, 0.52, 0.085],
    [tile, '#a5715b', 0.07, 0.7, 0.085]
  ] as const)
    finish(a, name, colour, metal, rough, glow);
  finish(a, moonMetal, '#65748a', 0.58, 0.48, 0.16);
  finish(a, moonLight, '#d7e7fc', 0.47, 0.4, 0.31);
  const brick = a.canvasMat(
    front,
    320,
    256,
    (c, w, h) => {
      c.fillStyle = '#b0927c';
      c.fillRect(0, 0, w, h);
      const earth = ['#a36656', '#a56a58', '#996052', '#ad715a', '#a36a59', '#955e52'];
      for (let row = 0; row < 18; row++)
        for (let col = -1; col < 10; col++) {
          const x = ((col + (row % 2) / 2) * w) / 9,
            y = (row * h) / 18,
            k = Math.abs(row * 31 + col * 47);
          c.fillStyle = earth[k % earth.length];
          c.fillRect(x + 0.8, y + 1.2, w / 9 - 1.65, h / 18 - 2);
          c.fillStyle = 'rgba(233,178,137,.26)';
          c.fillRect(x + 2, y + 2, w / 9 - 4, 0.9);
        }
    },
    { roughness: 0.72, metalness: 0.035 }
  );
  brick.userData.glow = 0.135;
  const wallpaper = a.canvasMat(
    paper,
    144,
    144,
    (c, w, h) => {
      c.fillStyle = '#414865';
      c.fillRect(0, 0, w, h);
      for (let j = -1; j < 5; j++)
        for (let i = -1; i < 5; i++) {
          const x = (i + (j % 2) * 0.5) * 36,
            y = j * 36;
          c.strokeStyle = '#657088';
          c.lineWidth = 0.75;
          c.beginPath();
          c.moveTo(x, y - 15);
          c.quadraticCurveTo(x + 15, y - 4, x, y + 15);
          c.quadraticCurveTo(x - 15, y - 4, x, y - 15);
          c.stroke();
          c.fillStyle = '#bba18c';
          c.beginPath();
          c.ellipse(x, y, 1.5, 4.2, -0.45, 0, tau);
          c.fill();
        }
    },
    { roughness: 0.84 }
  );
  wallpaper.userData.glow = 0.14;
}

function archedFrame(
  a: Builder,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  frame: string,
  glass: string
) {
  const radius = w / 2,
    shoulder = y + h - radius;
  const outline: Point2[] = [
    [x - radius, y],
    [x + radius, y],
    [x + radius, shoulder]
  ];
  for (let i = 1; i <= 12; i++) {
    const angle = (i * Math.PI) / 12;
    outline.push([x + radius * Math.cos(angle), shoulder + radius * Math.sin(angle)]);
  }
  solid(a, outline, z, 0.022, frame);
  const inset = w * 0.115,
    r = radius - inset;
  const pane: Point2[] = [
    [x - r, y + inset],
    [x + r, y + inset],
    [x + r, shoulder]
  ];
  for (let i = 1; i <= 12; i++) {
    const angle = (i * Math.PI) / 12;
    pane.push([x + r * Math.cos(angle), shoulder + r * Math.sin(angle)]);
  }
  solid(a, pane, z + 0.023, 0.009, glass);
  const rail = Math.max(0.01, w * 0.061);
  a.box(x, y + h * 0.49, z + 0.039, rail, h * 0.78, 0.014, frame);
  a.box(x, y + h * 0.48, z + 0.04, w - inset * 1.65, rail, 0.013, frame);
  a.box(x, y + 0.004, z + 0.025, w * 1.16, rail * 1.25, 0.065, frame);
}

function fireplace(a: Builder) {
  a.box(-0.13, 1.021, -0.222, 0.58, 0.038, 0.35, quoin);
  a.box(-0.13, 1.168, -0.397, 0.545, 0.26, 0.09, claret);
  solid(
    a,
    [
      [-0.291, 1.04],
      [0.03, 1.04],
      [0.03, 1.191],
      [-0.012, 1.234],
      [-0.069, 1.26],
      [-0.178, 1.26],
      [-0.246, 1.24],
      [-0.291, 1.193]
    ],
    -0.347,
    0.022,
    soot
  );
  for (const x of [-0.385, 0.125]) {
    a.box(x, 1.177, -0.301, 0.077, 0.27, 0.121, quoin);
    a.box(x, 1.075, -0.274, 0.1, 0.043, 0.13, teak);
    a.box(x, 1.274, -0.277, 0.105, 0.052, 0.13, quoin);
  }
  a.box(-0.13, 1.327, -0.278, 0.674, 0.061, 0.216, teak);
  a.box(-0.13, 1.362, -0.271, 0.702, 0.018, 0.235, brass);
  a.rod([-0.253, 1.068, -0.285], [-0.004, 1.094, -0.278], 0.023, teak, 0.019, 7);
}

function seat(a: Builder, x: number, y: number, z: number) {
  for (const dx of [-0.121, 0.121])
    for (const dz of [-0.066, 0.066])
      a.rod([x + dx * 1.14, y, z + dz * 1.1], [x + dx, y + 0.113, z + dz], 0.014, teak, 0.018, 7);
  a.box(x, y + 0.13, z, 0.307, 0.051, 0.197, teak);
  a.ball(x, y + 0.161, z, 0.159, 0.032, 0.099, claret, 10);
  a.ball(x, y + 0.235, z - 0.08, 0.158, 0.093, 0.031, claret, 10);
  for (const dx of [-0.155, 0.155]) {
    a.box(x + dx, y + 0.184, z, 0.026, 0.073, 0.153, teak);
    a.rod([x + dx, y + 0.213, z - 0.067], [x + dx, y + 0.213, z + 0.077], 0.025, claret, 0.025, 8);
  }
}

function miniatureRooms(a: Builder) {
  a.box(0, 1.34, -0.486, 1.86, 1.902, 0.071, teak);
  a.box(0, 1.577, -0.437, 1.706, 1.18, 0.024, paper);
  a.box(0, 0.697, -0.436, 1.706, 0.532, 0.025, plaster);
  for (const x of [-0.877, 0.877]) a.box(x, 1.31, -0.239, 0.069, 1.93, 0.462, quoin);
  for (const y of [0.39, 0.969, 2.186]) {
    a.box(0, y, -0.228, 1.741, 0.055, 0.504, teak);
    a.box(0, y - 0.007, 0.025, 1.767, 0.049, 0.03, brass);
  }
  a.box(-0.525, 1.57, -0.25, 0.026, 1.141, 0.33, quoin);
  a.box(0.524, 1.57, -0.24, 0.026, 1.141, 0.341, quoin);
  fireplace(a);
  seat(a, -0.44, 0.42, -0.139);
  a.cyl(0.005, 0.58, -0.175, 0.127, 0.122, 0.024, teak, 14);
  a.lathe(
    0.005,
    0.418,
    -0.175,
    [
      [0.06, 0.005],
      [0.071, 0.016],
      [0.038, 0.028],
      [0.018, 0.062],
      [0.021, 0.124],
      [0.061, 0.146]
    ],
    brass,
    9
  );
  for (let i = 0; i < 7; i++) {
    const h = 0.076 * (i + 1);
    a.box(0.227 + i * 0.083, 0.419 + h / 2, -0.258, 0.082, h, 0.223, teak);
    a.box(0.22 + i * 0.083, 0.418 + h, -0.255, 0.096, 0.021, 0.246, quoin);
  }
  for (const x of [-0.701, 0.71]) archedFrame(a, x, 1.629, -0.414, 0.192, 0.356, quoin, blueGlass);
}

function houseShell(a: Builder) {
  for (const x of [-0.855, 0.855])
    for (const z of [-0.434, 0.031]) {
      a.lathe(
        x,
        0,
        z,
        [
          [0.063, 0.002],
          [0.087, 0.021],
          [0.085, 0.06],
          [0.057, 0.072],
          [0.049, 0.121],
          [0.064, 0.155],
          [0.072, 0.185]
        ],
        teak,
        10
      );
    }
  for (const [y, w, h, d, mat] of [
    [0.185, 2.187, 0.106, 0.75, teak],
    [0.254, 2.127, 0.039, 0.716, brass],
    [0.313, 2.046, 0.073, 0.658, claret]
  ] as const)
    a.box(0, y, -0.181, w, h, d, mat);
  miniatureRooms(a);
  for (const x of [-0.94, 0.94]) {
    a.box(x, 1.298, -0.203, 0.188, 1.919, 0.58, front);
    a.box(x, 1.293, 0.104, 0.166, 1.881, 0.04, quoin);
    a.box(x, 1.285, 0.134, 0.11, 1.874, 0.035, front);
    for (const y of [0.443, 0.868, 1.443, 2.114]) {
      a.box(x, y, 0.14, 0.174, 0.044, 0.067, quoin);
    }
    a.box(x, 0.567, 0.153, 0.09, 0.13, 0.03, blueGlass);
  }
  for (const y of [0.609, 1.935])
    for (const sign of [-1, 1]) {
      a.cyl(hingeX, y + sign * 0.047, hingeZ, 0.026, 0.026, 0.049, brass, 12);
    }
  a.box(eyelet[0], eyelet[1], 0.164, 0.154, 0.176, 0.051, brass);
  for (const dy of [-0.059, 0.059]) screw(a, [eyelet[0], eyelet[1] + dy, 0.197], 0.012, steel, 0.27);
  a.rod([eyelet[0], eyelet[1], 0.188], [eyelet[0], eyelet[1], 0.281], 0.027, brass, 0.019, 10);
  a.torus(eyelet[0], eyelet[1], eyelet[2] - 0.014, 0.035, 0.01, steel);
  const peak = 2.78,
    eave = 2.207,
    half = 1.091;
  solid(
    a,
    [
      [-half, eave],
      [half, eave],
      [0, peak]
    ],
    -0.5,
    0.593,
    front
  );
  const slope = Math.atan((peak - eave) / half),
    cosine = Math.cos(slope),
    sine = Math.sin(slope);
  const roofBand = (
    x: number,
    y: number,
    z: number,
    length: number,
    height: number,
    depth: number,
    material: string
  ) => {
    const ridge = y + x * Math.tan(slope),
      tipX = x + (length / 2) * cosine,
      tipY = y - (length / 2) * sine;
    const dx = (height / 2) * sine,
      dy = (height / 2) * cosine,
      rise = height / (2 * cosine);
    const outer = tipX + dx,
      inner = tipX - dx;
    solid(
      a,
      [
        [-outer, tipY + dy],
        [0, ridge + rise],
        [outer, tipY + dy],
        [inner, tipY - dy],
        [0, ridge - rise],
        [-inner, tipY - dy]
      ],
      z - depth / 2,
      depth,
      material
    );
  };
  roofBand(0.554, 2.512, -0.177, 1.297, 0.073, 0.755, slate);
  roofBand(0.556, 2.503, 0.203, 1.298, 0.045, 0.028, quoin);
  roofBand(0.553, 2.546, 0.208, 1.283, 0.022, 0.024, slate);
  for (const s of [-1, 1]) {
    for (const h of [0.21, 0.45, 0.71, 0.89]) {
      const x = s * half * h,
        y = peak + (eave - peak) * h + 0.055;
      a.box(x, y, -0.177, 0.026, 0.016, 0.728, slate, 0, 0, -s * slope);
    }
    const cx = s * 0.791;
    a.box(cx, 2.589, -0.262, 0.186, 0.332, 0.197, front);
    a.box(cx, 2.731, -0.262, 0.207, 0.031, 0.22, quoin);
    for (const dx of [-0.043, 0.043]) {
      a.lathe(
        cx + dx,
        2.754,
        -0.262,
        [
          [0.039, 0],
          [0.04, 0.015],
          [0.029, 0.022],
          [0.03, 0.085],
          [0.037, 0.092],
          [0.039, 0.114],
          [0.026, 0.114],
          [0.024, 0.086]
        ],
        tile,
        9
      );
      a.cyl(cx + dx, 2.845, -0.262, 0.024, 0.024, 0.009, soot, 9);
    }
  }
  a.box(0, 2.216, 0.117, 2.182, 0.087, 0.102, quoin);
  a.box(0, 2.175, 0.158, 2.124, 0.034, 0.057, brass);
  a.rod([0, peak + 0.052, -0.558], [0, peak + 0.052, 0.195], 0.034, slate, 0.034, 10);
  a.cyl(0, 2.524, 0.111, 0.11, 0.11, 0.034, quoin, 24, Math.PI / 2);
  a.cyl(0, 2.524, 0.132, 0.082, 0.082, 0.023, blueGlass, 24, Math.PI / 2);
  a.box(0, 2.524, 0.149, 0.014, 0.154, 0.012, quoin);
  a.box(0, 2.524, 0.149, 0.158, 0.014, 0.012, quoin);
}

function facade(a: Builder) {
  inHouseScale(a, () => a.box(0, 1.278, 0.015, 1.699, 1.793, 0.08, teak));
  solid(
    a,
    [
      [faceLeft, faceBottom],
      [faceRight, faceBottom],
      [faceRight, faceTop],
      [faceLeft, faceTop]
    ],
    0.057,
    0.065,
    shadow
  );
  const face: Point2[] = [
    [faceLeft, faceBottom],
    [faceRight, faceBottom],
    [faceRight, faceTop],
    [faceLeft, faceTop]
  ];
  for (const [z, depth, material, radius, endRadius] of [
    [0.123, 0.034, gold, 0.036, 0.095],
    [0.158, 0.016, front, 0.045, 0.105]
  ] as const) {
    const [outside, ...islands] = channelEdges(radius, endRadius);
    solid(a, face, z, depth, material, [outside]);
    for (const island of islands) {
      solid(a, island, z, depth, material);
      if (material !== front) continue;
      const g = a.parts[a.parts.length - 1].g,
        pos = g.getAttribute('position'),
        normal = g.getAttribute('normal'),
        uv = g.getAttribute('uv');
      for (let i = 0; i < pos.count; i++)
        if (Math.abs(normal.getZ(i)) > 0.9)
          uv.setXY(
            i,
            (pos.getX(i) - faceLeft) / (faceRight - faceLeft),
            (pos.getY(i) - faceBottom) / (faceTop - faceBottom)
          );
    }
  }
  const exit = points[outlet];
  a.torus(exit[0], exit[1], 0.182, 0.107, 0.01, gold, 0, 0, Math.PI + 0.32, tau - 0.64);
  const bottom = faceBottom + 0.069,
    top = faceTop - 0.044,
    edge = faceRight - 0.044;
  for (const x of [-edge, edge]) for (const y of [bottom, top]) screw(a, [x, y, 0.183], 0.015, brass, x - y);
  for (const x of [-0.775, -0.39, 0, 0.39, 0.775]) {
    archedFrame(a, x, 2.435, 0.175, 0.098, 0.055, quoin, blueGlass);
  }
  inHouseScale(a, () => groundFloor(a));
}

function groundFloor(a: Builder) {
  for (const x of [-0.808, 0.808]) a.box(x, 1.513, 0.177, 0.024, 1.26, 0.026, quoin);
  for (const y of [0.847, 2.145]) a.box(0, y, 0.146, 1.681, 0.043, 0.115, quoin);
  a.box(0, 0.599, 0.075, 1.679, 0.443, 0.042, front);
  const doorX = 0.233;
  archedFrame(a, doorX, 0.397, 0.103, 0.308, 0.411, quoin, amber);
  a.box(doorX, 0.531, 0.143, 0.242, 0.245, 0.024, claret);
  for (const x of [doorX - 0.054, doorX + 0.054]) a.box(x, 0.545, 0.161, 0.083, 0.13, 0.016, teak);
  a.ball(doorX + 0.086, 0.517, 0.18, 0.015, 0.015, 0.012, gold, 8);
  a.box(doorX, 0.383, 0.116, 0.412, 0.029, 0.164, quoin);
  a.box(doorX, 0.362, 0.142, 0.454, 0.019, 0.181, teak);
  archedFrame(a, 0.593, 0.489, 0.106, 0.193, 0.258, quoin, blueGlass);
  for (const x of [-0.775, -0.173]) a.box(x, 0.611, 0.113, 0.042, 0.407, 0.057, quoin);
  a.box(-0.472, 0.517, 0.111, 0.477, 0.124, 0.033, claret);
  for (const y of [0.609, 1.935]) {
    a.cyl(hingeX, y, hingeZ, 0.027, 0.027, 0.047, gold, 12);
    a.box(0.849, y, 0.109, 0.026, 0.038, 0.14, brass);
    solid(
      a,
      [
        [0.849, y - 0.022],
        [0.849, y + 0.022],
        [0.781, y + 0.025],
        [0.741, y],
        [0.782, y - 0.024]
      ],
      0.177,
      0.01,
      brass
    );
    screw(a, [0.792, y, 0.19], 0.009, steel, 0.18);
  }
}

const moonMetal = 'dolls-house-moon-steel',
  moonLight = 'dolls-house-moon-enamel';
function crest(a: Builder, x: number, y: number, z: number, r: number, latch: Latch) {
  if (latch === 'sun') {
    const outline: Point2[] = [];
    for (let i = 0; i < 16; i++) {
      const angle = (i * tau) / 16,
        rr = i % 2 ? r * 0.62 : r;
      outline.push([x + Math.cos(angle) * rr, y + Math.sin(angle) * rr]);
    }
    solid(a, outline, z, 0.006, gold);
    a.cyl(x, y, z + 0.008, r * 0.38, r * 0.38, 0.008, amber, 12, Math.PI * 0.5);
  } else {
    const outline: Point2[] = [];
    for (let i = 0; i <= 22; i++) {
      const angle = Math.PI * 0.29 + (i * Math.PI * 1.42) / 22;
      outline.push([x + Math.cos(angle) * r, y + Math.sin(angle) * r]);
    }
    const edge = Math.cos(Math.PI * 0.29),
      height = Math.sin(Math.PI * 0.29);
    for (let i = 1; i < 18; i++) {
      const angle = (i * Math.PI) / 18;
      outline.push([x + (edge - 0.94 * Math.sin(angle)) * r, y - height * Math.cos(angle) * r]);
    }
    solid(a, outline, z, 0.008, moonLight);
  }
}
const gatesArt = gates.map((gate) => {
  const [x0, y0] = points[gate.from],
    [x1, y1] = points[gate.to],
    angle = Math.atan2(y1 - y0, x1 - x0);
  return {
    ...gate,
    x: (x0 + x1) / 2,
    y: (y0 + y1) / 2,
    nx: -Math.sin(angle) * gate.side,
    ny: Math.cos(angle) * gate.side,
    angle
  };
});
function gateWell(a: Builder, g: (typeof gatesArt)[number]) {
  const { x, y, nx, ny, angle, latch } = g;
  const guard = latch === 'sun' ? brass : moonMetal;
  a.box(x + nx * 0.107, y + ny * 0.107, 0.183, 0.109, 0.083, 0.015, shadow, 0, 0, angle);
  for (const s of [-1, 1]) {
    const px = x + s * Math.cos(angle) * 0.044,
      py = y + s * Math.sin(angle) * 0.044;
    a.box(px + nx * 0.101, py + ny * 0.101, 0.202, 0.014, 0.097, 0.03, guard, 0, 0, angle);
  }
  a.box(x + nx * 0.129, y + ny * 0.129, 0.222, 0.104, 0.031, 0.022, guard, 0, 0, angle);
  crest(a, x + nx * 0.126, y + ny * 0.126, 0.235, 0.022, latch);
}
function gateBlade(a: Builder, g: (typeof gatesArt)[number]) {
  const { x, y, angle, latch, nx, ny } = g;
  const metal = latch === 'sun' ? brass : moonMetal;
  a.box(x + nx * 0.0295, y + ny * 0.0295, 0.194, 0.067, 0.133, 0.031, metal, 0, 0, angle);
  a.box(
    x - nx * 0.035,
    y - ny * 0.035,
    0.204,
    0.069,
    0.02,
    0.022,
    latch === 'sun' ? gold : moonLight,
    0,
    0,
    angle
  );
  a.box(x + nx * 0.063, y + ny * 0.063, 0.21, 0.014, 0.06, 0.007, shadow, 0, 0, angle);
}
const tripPivots = trips.map(({ node, side }): XYZ => [points[node][0] + side * 0.101, points[node][1], 0.193]);
function tripPlate(a: Builder, index: number) {
  const { latch, side } = trips[index],
    [x, y, z] = tripPivots[index];
  a.cyl(x, y, z, 0.075, 0.07, 0.027, shadow, 20, Math.PI / 2);
  a.torus(x, y, z + 0.017, 0.063, 0.007, latch === 'sun' ? brass : moonMetal);
  for (const s of [-1, 1])
    a.cyl(x + side * 0.027, y + s * 0.056, z + 0.018, 0.008, 0.008, 0.012, gold, 8, Math.PI / 2);
}
function rocker(a: Builder, index: number) {
  const { latch, side } = trips[index],
    [x, y, z] = tripPivots[index],
    material = latch === 'sun' ? brass : moonMetal;
  a.cyl(x, y, z + 0.036, 0.046, 0.041, 0.023, material, 14, Math.PI / 2);
  a.box(x - side * 0.033, y, z + 0.032, 0.079, 0.029, 0.019, material);
  a.cyl(x - side * 0.067, y, z + 0.032, 0.018, 0.018, 0.028, steel, 10, Math.PI / 2);
  crest(a, x, y, z + 0.05, 0.037, latch);
}
const hinge = new Matrix4(),
  lever = new Matrix4(),
  spin = new Matrix4(),
  toOrigin = new Matrix4(),
  poseMatrix = new Matrix4();
function movingFront(p: Pose) {
  const angle = poseChain(p, pinRoute(p.value));
  poseNurseryRobin(p, angle);
  hinge
    .makeTranslation(...pivot)
    .multiply(spin.makeRotationY(angle))
    .multiply(toOrigin.makeTranslation(-pivot[0], 0, -pivot[2]));
  for (const [i, g] of gatesArt.entries()) {
    const clear = g.openAt ? p.shown(g.latch) : 1 - p.shown(g.latch);
    lever.makeTranslation(g.nx * 0.103 * clear, g.ny * 0.103 * clear, 0);
    p.matrix('blade-' + i, poseMatrix.multiplyMatrices(hinge, lever));
  }
  for (const [i, trip] of trips.entries()) {
    const [x, y, z] = tripPivots[i],
      swing = (p.shown(trip.latch) - 0.5) * 1.18 * trip.side;
    lever
      .makeTranslation(x, y, z)
      .multiply(spin.makeRotationZ(swing))
      .multiply(toOrigin.makeTranslation(-x, -y, -z));
    p.matrix('trip-' + i, poseMatrix.multiplyMatrices(hinge, lever));
  }
}

function shutterPull(a: Builder) {
  const [x, y] = pull;
  a.box(x, y, 0.123, 0.327, 0.126, 0.041, claret);
  for (const sign of [-1, 1]) {
    a.cyl(x + sign * 0.093, y, 0.157, 0.035, 0.035, 0.028, brass, 12, Math.PI / 2);
    a.rod([x + sign * 0.093, y, 0.168], [x + sign * 0.092, y - 0.024, 0.229], 0.018, gold, 0.016, 10);
  }
  ribbon(
    a,
    [
      [x - 0.092, y - 0.024, 0.229],
      [x - 0.065, y - 0.041, 0.25],
      [x + 0.065, y - 0.041, 0.25],
      [x + 0.092, y - 0.024, 0.229]
    ],
    0.021,
    gold,
    10
  );
}

function slidingStud(a: Builder) {
  a.cyl(0, 0, -0.129, 0.061, 0.061, 0.039, shadow, 16, Math.PI / 2);
  a.cyl(0, 0, -0.076, 0.023, 0.023, 0.091, steel, 12, Math.PI / 2);
  a.cyl(0, 0, -0.024, 0.082, 0.072, 0.023, gold, 20, Math.PI / 2);
  a.ball(0, 0, -0.003, 0.068, 0.068, 0.037, claret, 12);
  a.cyl(0, 0, 0.023, 0.05, 0.043, 0.013, brass, 14, Math.PI / 2);
  solid(
    a,
    [
      [-0.027, 0.003],
      [0, 0.029],
      [0.027, 0.003],
      [0, -0.023]
    ],
    0.033,
    0.005,
    amber
  );
  a.torus(0, -0.054, 0.013, 0.024, 0.009, steel);
}

const handleLabels: Record<string, Words> = { stud: english('Chain stud'), grip: english('House-front pull') };

export const dollhouseWorkshop: HouseObject = {
  id: 'dollhouse',
  room: 'nursery',
  revision: 'townhouse-switchback-3',
  name: english('The Dolls’ House'),
  goal: english(
    'Guide the chain stud to the round outlet. Touch the sun and moon rockers with the stud to shift their matching gates.'
  ),
  success: english('The dolls’ house is open.'),
  working: english('The house front swings open.'),
  blocked: () => english('A blade across the groove stops the stud. Find its matching rocker.'),
  origin: [0, -3.595, -2.81],
  inertialMount: anchor,
  eye: [-0.026, 1.91, 3.6],
  look: [0, 1.735, 0.1],
  width: 2.43,
  height: 2.48,
  portraitView: { eye: [-0.151, 1.91, 3.6], look: [-0.125, 1.735, 0.1], width: 2.66, height: 2.48 },
  rewardView: {
    eye: [0.14, 2.25, 1.73],
    look: [-0.125, 2.1, 0.09],
    width: 1.03,
    height: 0.9,
    reveal: { from: 0.34, to: 0.91 }
  },
  portraitRewardView: { eye: [0.1, 2.23, 1.65], look: [-0.119, 2.09, 0.085], width: 0.87, height: 0.99 },
  practical: { point: [-0.48, 2.47, 0.44], color: [1, 0.82, 0.64], power: 0.29 },
  voice: 'metal',
  latches: true,
  completionSeconds: 2.57,
  pickup: { point: robinKey, radius: 0.256 },
  controls: [
    ...['column', 'row', 'released', 'opened'].map((id, i) => ({
      id,
      label: handleLabels[i < 2 ? 'stud' : 'grip'],
      point: i < 2 ? points[initialNode] : pull,
      min: 0,
      max: [columns - 1, rows - 1, 1, 1][i],
      step: 0,
      start: [initialNode % columns, Math.floor(initialNode / columns), 0, 0][i],
      goal: [outlet % columns, Math.floor(outlet / columns), 1, 1][i],
      axis: [0, 0, 0] as XYZ
    })),
    ...trips.map((trip) => ({
      id: trip.latch,
      label: english(trip.latch === 'sun' ? 'Sun catch' : 'Moon catch'),
      point: points[trip.node],
      min: 0,
      max: 1,
      step: 0,
      start: 0,
      goal: trip.latch === 'moon' ? 1 : 0,
      axis: [0, 0, 0] as XYZ
    }))
  ],
  instrument: {
    apply: shiftStud,
    next: nextMazeMove,
    handles: [
      {
        id: 'stud',
        part: 'stud',
        kind: 'trace',
        label: handleLabels.stud,
        point: (r) => (r('released') ? restingStud : points[studNode(r)]),
        planeNormal: [0, 0, 1],
        available: (r) => !r('released'),
        targets: (r) => destinations(studNode(r), studFlags(r)).map((value) => ({ value, point: points[value] })),
        tone: (r) => {
          const trip = trips.find((t) => t.node === studNode(r));
          return trip?.latch === 'sun' ? 388 : trip?.latch === 'moon' ? 547 : undefined;
        }
      },
      {
        id: 'grip',
        part: 'grip',
        label: handleLabels.grip,
        point: () => pull,
        available: (r) => r('released') === 1
      }
    ]
  },
  validValues: validMaze,
  isSolved: (r) => r('opened') === 1,
  pose: movingFront,
  build(kit) {
    const { a, part } = kit;
    finishes(a);
    part('support', () => {
      inHouseScale(a, () => houseShell(a));
      const [x, y, z] = restingStud;
      a.box(x, y - 0.021, 0.175, 0.108, 0.112, 0.035, brass);
      for (const side of [-1, 1]) {
        a.rod(
          [x + side * 0.032, y - 0.041, 0.181],
          [x + side * 0.043, y - 0.047, z - 0.051],
          0.011,
          brass,
          0.01,
          8
        );
        a.rod(
          [x + side * 0.043, y - 0.047, z - 0.051],
          [x + side * 0.043, y - 0.028, z - 0.041],
          0.01,
          steel,
          0.009,
          8
        );
      }
    });
    part('grip:face', () => {
      facade(a);
      gatesArt.forEach((g) => gateWell(a, g));
      trips.forEach((_, i) => tripPlate(a, i));
    });
    gatesArt.forEach((g, i) => part('blade-' + i, () => gateBlade(a, g)));
    trips.forEach((_, i) => part('trip-' + i, () => rocker(a, i)));
    part('grip', () => shutterPull(a));
    part('stud', () => slidingStud(a));
    const wire = 0.0076,
      pitch = chainLength / linkCount;
    const outline = new (class extends Curve<Vector3> {
      constructor() {
        super();
      }
      getPoint(t: number, point = new Vector3()) {
        return point.set(0.029 * Math.cos(t * tau), (pitch * 0.5 + wire) * Math.sin(t * tau), 0);
      }
    })();
    const link = new TubeGeometry(outline, 20, wire, 6, true);
    for (let i = 0; i < linkCount; i++) part('chain-' + i, () => a.mesh(link, i % 2 ? steel : brass, 0, 0, 0));
    buildNurseryRobin(kit);
  }
};
