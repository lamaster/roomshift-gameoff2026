import { Euler, Matrix4, Vector3 } from 'three';
import type { Builder } from '../../src/geometry';
import type { Craft, Pose, XYZ } from '../../src/objects/types';
import { finish, place, ribbon, solid, tau, type Point2 } from '../era-craft';
import { initialSquare } from './parlour-rules';
import { buildBoardRows, buildMaskRack } from './harlequin-orchestra';
import {
  buildJesterBell,
  buildJesterHead,
  buildJesterIrises,
  buildJesterJaw,
  buildJesterPlinth,
  buildJesterTorso,
  jawHinge,
  jesterBellAnchors,
  jesterSurfaces
} from './harlequin-player';
import { chapterKeyLength, drawWardKey } from './ward-key';
import { keyContact, keyHooks, onStand, presentedKey, type HingedStand } from './key-stand';

export const boardTop = 1.624;
export const pitch = 0.25;
const centerX = -0.095,
  centerZ = 0.088;
export const rewindPoint: XYZ = [1.248, 1.685, 0.808];
export const prizeHand: HingedStand = {
  hinge: [0, 1.347, 1.017],
  travel: 0.691,
  angle: -0.45,
  key: [-0.013, 0.208, 0.075],
  roll: 0.23
};
export const prizeKey = presentedKey(prizeHand);
export const prizeLatch: XYZ = [-1.25, 1.658, -0.87];
export function prizeGrip(angle: number): XYZ {
  const [x, y, z] = prizeLatch;
  return [
    x,
    y + 0.164 * Math.cos(angle) - 0.087 * Math.sin(angle),
    z + 0.164 * Math.sin(angle) + 0.087 * Math.cos(angle)
  ];
}
const automatonSetback = 0.38;
export const shoulder: XYZ = [-0.33, 2.335, -0.924 - automatonSetback];
export const wristHome: XYZ = [-0.635, 1.777, -0.619 - automatonSetback];
export const gearCentre: XYZ = [1.246, 1.776, -0.635];
export const headPivot: XYZ = [0.071, 2.485, -1.01 - automatonSetback];
export const chinHinge: XYZ = [jawHinge[0], jawHinge[1], jawHinge[2] - automatonSetback];
export const otherShoulder: XYZ = [0.382, 2.329, -1.018 - automatonSetback];
export const springFoot: XYZ = [0.071, 1.704, -1.018 - automatonSetback];
export const waistPivot: XYZ = [0.071, 1.793, -1.018 - automatonSetback];
export const scissors = Array.from({ length: 4 }, (_, i) => ['jack' + i + 'L', 'jack' + i + 'R']);
export const leverLength = 0.432;
export const fingerRoots: XYZ[] = Array.from({ length: 4 }, (_, i) => [-0.061 + i * 0.031, 0.108, 0.022]);
export const fingerParts = fingerRoots.map((_, i) => 'finger' + i);
export const boardSquare = (square: number): XYZ => [
  centerX + ((square % 8) - 3.5) * pitch,
  boardTop,
  centerZ + (3.5 - Math.floor(square / 8)) * pitch
];
export const takenSeat = (piece: number, stackIndex = piece % 12): XYZ => [
  piece < 12 ? -1.348 : 1.279,
  1.62 + Math.floor(stackIndex / 2) * 0.05,
  stackIndex % 2 ? 0.132 : 0.392
];
export const controlHeight = 0.018;

const cherry = 'salonGameCherry',
  ebony = 'salonGameEbony',
  brass = 'salonGameBrass',
  edge = 'salonGameEdge',
  steel = 'salonGameSteel';
const suit = 'salonGameSuit',
  suitDark = 'salonGameLapels',
  shirt = 'salonGameShirt',
  enamel = 'salonGameEnamel';
const ink = 'salonGameInk',
  wine = 'salonGameClaret',
  ivory = 'salonGameIvory';
const darkPiece = 'salonGameOnyx',
  tokenBase = 'salonGameNut',
  creamSquare = 'salonGameBone',
  retreat = 'salonGameFelt',
  signal = 'salonGameSignal';

function makeSurfaces(a: Builder) {
  finish(a, cherry, '#7b4439', 0.1, 0.43, 0.055);
  finish(a, ebony, '#402a32', 0.18, 0.43, 0.055);
  finish(a, brass, '#aa8155', 0.54, 0.42, 0.14);
  finish(a, edge, '#e4bc7b', 0.6, 0.34, 0.25);
  finish(a, steel, '#717787', 0.54, 0.37, 0.14);
  finish(a, suit, '#a33c42', 0.13, 0.65, 0.23);
  finish(a, suitDark, '#4d3655', 0.15, 0.53, 0.19);
  finish(a, shirt, '#e8cda5', 0.13, 0.61, 0.31);
  finish(a, enamel, '#ebd4b9', 0.18, 0.38, 0.25);
  finish(a, ink, '#291f2b', 0.23, 0.4, 0.055);
  finish(a, wine, '#712d49', 0.15, 0.55, 0.18);
  finish(a, ivory, '#ffebbf', 0.23, 0.32, 0.37);
  finish(a, darkPiece, '#392e45', 0.33, 0.29, 0.2);
  finish(a, tokenBase, '#ae889d', 0.32, 0.27, 0.33);
  finish(a, creamSquare, '#dbb780', 0.15, 0.5, 0.27);
  finish(a, retreat, '#793342', 0.06, 0.87, 0.13);
  finish(a, signal, '#ffcb77', 0.37, 0.35, 0.64);
  const veneer = a.canvasMat(
    'salonGameField',
    512,
    512,
    (ctx) => {
      for (let row = 0; row < 8; row++)
        for (let col = 0; col < 8; col++) {
          const light = (row + col) % 2 === 0,
            ox = col * 64,
            oy = row * 64;
          const gradient = ctx.createLinearGradient(ox, oy, ox + 64, oy + 64);
          gradient.addColorStop(0, light ? '#d1a788' : '#693d43');
          gradient.addColorStop(0.55, light ? '#e5c4a1' : '#865251');
          gradient.addColorStop(1, light ? '#ba927b' : '#59373f');
          ctx.fillStyle = gradient;
          ctx.fillRect(ox, oy, 64, 64);
          ctx.save();
          ctx.beginPath();
          ctx.rect(ox, oy, 64, 64);
          ctx.clip();
          if ((row + col) % 2) {
            ctx.translate(ox + 32, oy + 32);
            ctx.rotate(Math.PI / 2);
            ctx.translate(-ox - 32, -oy - 32);
          }
          for (let line = -2; line < 36; line++) {
            const y = oy + line * 2 + 0.8 * Math.sin(2.41 * line + row);
            const wave = 2.2 * Math.sin(line * 0.37 + col * 1.9 + row);
            ctx.beginPath();
            ctx.moveTo(ox - 3, y);
            ctx.bezierCurveTo(ox + 18, y + wave, ox + 45, y - wave, ox + 68, y + wave * 0.7);
            ctx.strokeStyle = line % 3 === 0 ? 'rgba(253,220,178,.13)' : 'rgba(69,34,37,.12)';
            ctx.lineWidth = line % 3 === 0 ? 0.65 : 0.9;
            ctx.stroke();
          }
          ctx.restore();
          ctx.fillStyle = 'rgba(68,31,30,.45)';
          ctx.fillRect(ox + 63, oy, 1, 64);
          ctx.fillRect(ox, oy + 63, 64, 1);
          ctx.fillStyle = 'rgba(255,220,174,.25)';
          ctx.fillRect(ox + 1, oy + 1, 62, 1);
        }
    },
    { roughness: 0.53 }
  );
  veneer.userData.glow = 0.25;
}

function turnedLeg(a: Builder, x: number, z: number) {
  a.lathe(
    x,
    0,
    z,
    [
      [0.085, 0],
      [0.123, 0.036],
      [0.122, 0.068],
      [0.095, 0.097],
      [0.075, 0.13],
      [0.064, 0.22],
      [0.084, 0.34],
      [0.087, 0.49],
      [0.061, 0.65],
      [0.054, 0.727],
      [0.099, 0.774],
      [0.114, 0.805],
      [0.111, 0.842],
      [0.093, 0.86],
      [0.133, 0.957],
      [0.134, 1.038],
      [0.098, 1.092],
      [0.109, 1.129],
      [0.132, 1.15],
      [0.132, 1.29]
    ],
    cherry,
    14
  );
  for (const [y, r] of [
    [0.057, 0.116],
    [0.791, 0.108],
    [1.123, 0.11]
  ])
    a.cyl(x, y, z, r, r, 0.019, brass, 14);
  a.box(x, 1.244, z, 0.233, 0.246, 0.22, ebony);
}

function table(a: Builder) {
  for (const x of [-1.267, 1.267]) for (const z of [-0.932, 1.01]) turnedLeg(a, x, z);
  for (const x of [-1.267, 1.267]) a.rod([x, 0.478, -0.93], [x, 0.478, 1.01], 0.04, cherry, 0.04, 10);
  a.rod([-1.25, 0.49, -0.91], [1.25, 0.49, -0.91], 0.054, cherry, 0.054, 10);
  a.box(0, 1.3, -1.0, 2.71, 0.268, 0.11, 'woodgrain');
  for (const x of [-1.32, 1.32]) a.box(x, 1.33, 0.022, 0.12, 0.271, 2.13, 'woodgrain');
  for (const x of [-0.995, 0.995]) {
    a.box(x, 1.33, 1.106, 0.718, 0.293, 0.11, cherry);
    a.box(x, 1.328, 1.171, 0.56, 0.167, 0.022, ebony);
    a.box(x, 1.328, 1.185, 0.515, 0.125, 0.011, 'woodgrain');
    for (const sx of [-1, 1]) a.cyl(x + sx * 0.22, 1.328, 1.194, 0.016, 0.016, 0.012, brass, 10, Math.PI / 2);
  }
  a.box(0, 1.484, 0.013, 3.035, 0.078, 2.428, ebony);
  a.box(0, 1.531, 0.013, 3.096, 0.036, 2.463, brass);
  a.box(0, 1.557, 0.013, 3.12, 0.057, 2.484, 'woodgrain');
  a.box(0.052, 1.49, -1.407, 1.153, 0.144, 0.652, ebony);
  a.box(0.052, 1.543, -1.412, 1.201, 0.038, 0.674, brass);
  a.box(0.052, 1.568, -1.412, 1.221, 0.037, 0.694, 'woodgrain');
  for (const x of [-0.405, 0.505]) {
    a.rod([x, 1.159, -1.035], [x, 1.459, -1.634], 0.054, cherry, 0.069, 9);
    a.rod([x, 1.13, -1.045], [x, 1.153, -1.21], 0.066, brass, 0.041, 9);
  }
  a.box(centerX, 1.588, centerZ, 2.183, 0.036, 2.182, ebony);
  a.box(centerX, 1.61, centerZ, 2.08, 0.015, 2.08, edge);
  a.box(centerX, 1.62, centerZ, 2.032, 0.009, 2.032, ebony);
  for (let i = 0; i < 8; i++) {
    const shift = (i - 3.5) * pitch;
    for (const s of [-1, 1]) {
      a.box(centerX + shift, 1.613, centerZ + s * 1.057, 0.026, 0.006, 0.026, brass, 0, Math.PI / 4);
      a.box(centerX + s * 1.057, 1.613, centerZ + shift, 0.026, 0.006, 0.026, brass, 0, Math.PI / 4);
    }
  }
  for (const index of [0, 12]) {
    const [x] = takenSeat(index);
    a.box(x, 1.593, 0.265, 0.252, 0.019, 0.54, brass);
    a.box(x, 1.607, 0.265, 0.224, 0.013, 0.508, retreat);
    for (let seat = 0; seat < 2; seat++) {
      const [, , z] = takenSeat(index, seat);
      a.mesh(new a.T.RingGeometry(0.09, 0.101, 24), creamSquare, x, 1.615, z, -Math.PI / 2);
    }
  }
}

function drawer(k: Craft) {
  const a = k.a;
  k.part('support', () => {
    for (const s of [-1, 1]) {
      a.box(s * 0.462, 1.253, 0.741, 0.064, 0.047, 0.861, ebony);
      a.box(s * 0.462, 1.274, 0.803, 0.044, 0.015, 0.78, brass);
    }
    const [x, y, z] = prizeLatch;
    a.box(x, 1.601, z, 0.179, 0.026, 0.226, ebony);
    for (const side of [-1, 1]) {
      a.box(x + side * 0.054, 1.636, z, 0.022, 0.061, 0.105, brass);
      a.cyl(x + side * 0.066, y, z, 0.031, 0.031, 0.019, edge, 12, 0, 0, Math.PI / 2);
    }
  });
  k.part('prizeLever', () => {
    const [x, y, z] = prizeLatch,
      tip = prizeGrip(0);
    a.rod([x, y, z], tip, 0.026, brass, 0.018, 10);
    a.rod([x - 0.048, tip[1], tip[2]], [x + 0.048, tip[1], tip[2]], 0.03, ebony, 0.03, 10);
    for (const side of [-1, 1]) a.ball(x + side * 0.048, tip[1], tip[2], 0.014, 0.031, 0.03, edge, 10);
  });
  k.part('keyDrawer', () => {
    a.box(0, 1.29, 0.783, 1.105, 0.06, 0.629, ebony);
    a.box(0, 1.329, 0.779, 1.027, 0.028, 0.558, retreat);
    for (const x of [-0.542, 0.542]) a.box(x, 1.35, 0.796, 0.04, 0.146, 0.604, cherry);
    a.box(0, 1.36, 0.501, 1.114, 0.134, 0.046, cherry);
    a.box(0, 1.341, 1.119, 1.185, 0.252, 0.107, cherry);
    a.box(0, 1.363, 1.18, 0.989, 0.129, 0.025, ebony);
    a.box(0, 1.364, 1.197, 0.931, 0.093, 0.01, 'woodgrain');
    for (const x of [-0.109, 0.109]) a.cyl(x, 1.377, 1.219, 0.038, 0.038, 0.043, brass, 12, Math.PI / 2);
    ribbon(
      a,
      [
        [-0.109, 1.377, 1.23],
        [-0.106, 1.321, 1.273],
        [0, 1.305, 1.284],
        [0.106, 1.321, 1.273],
        [0.109, 1.377, 1.23]
      ],
      0.015,
      edge
    );
    for (const side of [-1, 1]) {
      a.box(side * 0.462, 1.268, 0.613, 0.038, 0.018, 0.802, steel);
      a.rod([side * 0.066, 1.347, 1.017], [side * 0.146, 1.347, 1.017], 0.035, brass, 0.035, 12);
    }
  });
  k.part('keyStand', () =>
    onStand(a, prizeHand, () => {
      const palm: Point2[] = [
        [-0.085, 0.046],
        [0.086, 0.048],
        [0.174, 0.117],
        [0.185, 0.227],
        [0.16, 0.303],
        [0.127, 0.32],
        [-0.118, 0.315],
        [-0.178, 0.263],
        [-0.224, 0.245],
        [-0.283, 0.259],
        [-0.3, 0.243],
        [-0.292, 0.211],
        [-0.227, 0.163],
        [-0.161, 0.143],
        [-0.127, 0.09]
      ];
      const hingePlate: Point2[] = palm.map(([x, y]) => [x * 0.95, 0.196 + (y - 0.196) * 0.97]);
      solid(a, hingePlate, -0.014, 0.021, brass);
      const verts: number[] = [],
        tris: number[] = [],
        n = palm.length;
      const pads = [
        [1, 0.003],
        [0.982, 0.014],
        [0.843, 0.034],
        [0.54, 0.045],
        [0.22, 0.05]
      ];
      for (const [scale, depth] of pads) {
        for (const [x, y] of palm) verts.push(-0.026 + (x + 0.026) * scale, 0.201 + (y - 0.201) * scale, depth);
      }
      const crown = verts.length / 3;
      verts.push(-0.026, 0.201, 0.051);
      for (let ring = 0; ring < pads.length; ring++)
        for (let i = 0; i < n; i++) {
          const v = ring * n + i,
            next = ring * n + ((i + 1) % n);
          if (ring === pads.length - 1) tris.push(v, next, crown);
          else tris.push(v, next, next + n, v, next + n, v + n);
        }
      const leather = new a.T.BufferGeometry();
      leather.setAttribute('position', new a.T.Float32BufferAttribute(verts, 3));
      leather.setIndex(tris);
      leather.computeVertexNormals();
      a.mesh(leather, wine);
      ribbon(
        a,
        [
          [-0.177, 0.154, 0.022],
          [-0.154, 0.177, 0.035],
          [-0.124, 0.197, 0.043],
          [-0.104, 0.228, 0.044]
        ],
        0.0025,
        ebony,
        6
      );
      ribbon(
        a,
        [
          [0.109, 0.254, 0.039],
          [0.064, 0.244, 0.048],
          [0.028, 0.246, 0.049]
        ],
        0.0022,
        ebony,
        6
      );
      for (const [x, h, lean] of [
        [-0.124, 0.112, -0.046],
        [-0.042, 0.144, -0.013],
        [0.046, 0.133, 0.009],
        [0.127, 0.091, 0.039]
      ]) {
        const root: XYZ = [x, 0.298, 0.006],
          joint: XYZ = [x + lean * 0.61, 0.307 + h * 0.56, 0.011],
          tip: XYZ = [x + lean, 0.302 + h, 0.029];
        a.rod(root, joint, 0.036, wine, 0.031, 12);
        a.ball(...joint, 0.031, 0.029, 0.028, brass, 10);
        a.rod(joint, tip, 0.029, wine, 0.022, 12);
        a.ball(...tip, 0.022, 0.025, 0.023, wine, 10);
      }
      for (let i = -3; i <= 3; i++) {
        const x = i * 0.026;
        a.rod([x * 0.75, 0.008, 0.003], [x, 0.064, 0.011], 0.012, i % 2 ? shirt : brass, 0.015, 8);
      }
      a.rod([-0.089, 0.068, 0.01], [0.09, 0.068, 0.01], 0.016, ebony, 0.016, 10);
      a.rod([-0.091, 0, 0], [0.091, 0, 0], 0.029, edge, 0.029, 12);
      keyHooks(a, prizeHand.key, chapterKeyLength.gamesroom, prizeHand.roll, brass);
    })
  );
  k.part('keyImpression', () =>
    onStand(a, prizeHand, () =>
      keyContact(a, prizeHand.key, chapterKeyLength.gamesroom, prizeHand.roll, 0.052, '#47243c', true)
    )
  );
  k.part('reward-key', () =>
    onStand(a, prizeHand, () => drawWardKey(a, prizeHand.key, chapterKeyLength.gamesroom, prizeHand.roll))
  );
}

function medal(a: Builder, x: number, z: number, r: number, body: string, inset: string) {
  a.cyl(x, 1.598, z, r, r + 0.004, 0.028, brass, 20);
  a.cyl(x, 1.618, z, r - 0.014, r - 0.014, 0.017, body, 20);
  a.mesh(new a.T.RingGeometry(r * 0.73, r * 0.8, 20), inset, x, 1.628, z, -Math.PI / 2);
}

function controls(k: Craft) {
  const a = k.a;
  k.part('support', () => {
    const [x, , z] = rewindPoint;
    medal(a, x, z, 0.167, ebony, edge);
    a.cyl(x, 1.68, z, 0.032, 0.045, 0.104, brass, 14);
    for (const lx of [-0.093, 0.093]) a.box(x + lx, 1.59, 1.104, 0.091, 0.029, 0.101, ebony);
    for (let i = 0; i < 8; i++) {
      const theta = 1.06 * Math.PI + i * 0.14;
      a.box(
        x + Math.cos(theta) * 0.135,
        1.63,
        z + Math.sin(theta) * 0.135,
        0.009,
        0.005,
        0.037,
        edge,
        0,
        -theta + Math.PI / 2
      );
    }
  });
  k.part('rewind', () => {
    const [x, , z] = rewindPoint;
    a.rod([x - 0.085, 1.737, z], [x + 0.085, 1.737, z], 0.024, edge, 0.024, 10);
    for (const s of [-1, 1]) a.torus(x + s * 0.087, 1.738, z, 0.045, 0.01, edge, -Math.PI / 2);
  });
  for (let i = 0; i < 2; i++)
    k.part('beat' + i, () => {
      const x = rewindPoint[0] + (i ? 1 : -1) * 0.093;
      a.cyl(x, 1.634, 1.104, 0.042, 0.044, 0.046, brass, 12);
      a.ball(x, 1.657, 1.104, 0.036, 0.022, 0.036, i ? darkPiece : ivory, 12);
      a.mesh(new a.T.RingGeometry(0.024, 0.029, 16), i ? tokenBase : brass, x, 1.671, 1.104, -Math.PI / 2);
    });
  k.part('lossFlag', () => {
    const x = rewindPoint[0],
      z = rewindPoint[2] - 0.209;
    a.box(x, 1.673, z, 0.165, 0.119, 0.033, wine);
    a.rod([x - 0.041, 1.647, z + 0.021], [x + 0.04, 1.698, z + 0.021], 0.008, ivory);
    a.rod([x - 0.041, 1.698, z + 0.021], [x + 0.04, 1.647, z + 0.021], 0.008, ivory);
  });
  k.part('drawFlag', () => {
    const x = rewindPoint[0],
      z = rewindPoint[2] - 0.209;
    a.box(x, 1.673, z, 0.165, 0.119, 0.034, ink);
    for (const y of [1.658, 1.689]) a.box(x, y, z + 0.021, 0.087, 0.011, 0.008, edge);
  });
}

function playerChip(a: Builder, at: XYZ, white: boolean, crown = false) {
  const [x, y, z] = at,
    body = white ? ivory : darkPiece,
    ring = white ? brass : tokenBase;
  if (crown) {
    a.lathe(
      x,
      y + 0.049,
      z,
      [
        [0, 0],
        [0.088, 0],
        [0.095, 0.008],
        [0.087, 0.017],
        [0.089, 0.029],
        [0.082, 0.043],
        [0.069, 0.046],
        [0, 0.044]
      ],
      body,
      20
    );
    a.cyl(x, y + 0.077, z, 0.089, 0.089, 0.009, ring, 20);
    const circlet = new a.T.Shape();
    for (let j = 0; j < 10; j++) {
      const t = (tau * j) / 10 - Math.PI / 2,
        r = j % 2 ? 0.026 : 0.055;
      if (j === 0) circlet.moveTo(r * Math.cos(t), r * Math.sin(t));
      else circlet.lineTo(r * Math.cos(t), r * Math.sin(t));
    }
    circlet.closePath();
    a.mesh(new a.T.ShapeGeometry(circlet), white ? brass : edge, x, y + 0.095, z, -Math.PI / 2);
    return;
  }
  a.lathe(
    x,
    y + 0.004,
    z,
    [
      [0, 0],
      [0.079, 0],
      [0.092, 0.005],
      [0.103, 0.015],
      [0.102, 0.022],
      [0.094, 0.026],
      [0.102, 0.035],
      [0.101, 0.043],
      [0.091, 0.051],
      [0.075, 0.054],
      [0.068, 0.05],
      [0.067, 0.042],
      [0.057, 0.04],
      [0, 0.04]
    ],
    body,
    22
  );
  a.mesh(new a.T.RingGeometry(0.075, 0.08, 24), ring, x, y + 0.057, z, -Math.PI / 2);
  a.mesh(new a.T.RingGeometry(0.045, 0.05, 20), ring, x, y + 0.049, z, -Math.PI / 2);
}

export const pieceRest = (piece: number) => boardSquare(initialSquare(piece));
function men(k: Craft) {
  const a = k.a;
  for (let i = 0; i < 24; i++) {
    const point = pieceRest(i);
    k.part('man' + i + ':disc', () => playerChip(a, point, i < 12));
    k.part('man' + i + ':crown', () => playerChip(a, point, i < 12, true));
  }
  for (let i = 0; i < 64; i++) {
    if (((i % 8) + Math.floor(i / 8)) % 2) continue;
    k.part('socket' + i, () => {
      const [x, y, z] = boardSquare(i);
      a.mesh(new a.T.RingGeometry(0.039, 0.055, 20), signal, x, y + 0.008, z, -Math.PI / 2);
      a.box(x, y + 0.009, z, 0.023, 0.004, 0.023, ivory, 0, Math.PI / 4);
    });
  }
  k.part('selection', () => {
    const [x, y, z] = pieceRest(0);
    a.mesh(new a.T.RingGeometry(0.103, 0.116, 28), signal, x, y + 0.009, z, -Math.PI / 2);
  });
}

function stationaryArm(a: Builder) {
  const upper: XYZ = [0.382, 2.329, -1.018],
    elbow: XYZ = [0.654, 1.995, -0.952],
    hand: XYZ = [0.586, 1.826, -0.706];
  a.ball(...upper, 0.116, 0.132, 0.116, suitDark, 14);
  a.rod(upper, elbow, 0.104, suit, 0.074, 13);
  for (const phase of [-0.37, 0.4]) {
    const d = 0.067 * Math.cos(phase),
      z = 0.076 * Math.sin(phase);
    ribbon(
      a,
      [
        [upper[0] + d, upper[1] - 0.038, upper[2] + 0.046 + z],
        [0.502 + d, 2.172, -0.966 + z],
        [elbow[0] + d * 0.7, elbow[1] + 0.032, elbow[2] + z]
      ],
      0.006,
      brass,
      6
    );
  }

  a.ball(...elbow, 0.087, 0.08, 0.078, brass, 12);
  a.rod(elbow, hand, 0.072, suit, 0.044, 12);
  a.cyl(0.585, 1.847, -0.724, 0.05, 0.055, 0.063, shirt, 12, -0.64);
  a.ball(...hand, 0.066, 0.04, 0.075, enamel, 12);
  for (let i = 0; i < 4; i++)
    a.rod(
      [0.55 + i * 0.023, 1.819, -0.669],
      [0.537 + i * 0.023, 1.781, -0.619 - 0.006 * i],
      0.01,
      enamel,
      0.008,
      7
    );
}

function crankwork(k: Craft) {
  const a = k.a;
  k.part('support', () => {
    a.box(1.224, 1.601, -0.629, 0.423, 0.046, 0.605, ebony);
    for (const z of [-0.815, -0.477]) {
      a.box(1.23, 1.724, z, 0.266, 0.266, 0.041, brass);
      a.cyl(1.23, 1.77, z, 0.128, 0.128, 0.049, suitDark, 16, Math.PI / 2);
      a.cyl(1.23, 1.77, z, 0.068, 0.068, 0.054, edge, 14, Math.PI / 2);
    }
    a.rod([1.23, 1.77, -0.902], [1.23, 1.77, -0.358], 0.024, steel, 0.024, 12);
    for (const x of [1.05, 1.416])
      for (const z of [-0.875, -0.379]) {
        a.cyl(x, 1.71, z, 0.014, 0.023, 0.207, brass, 8);
        a.ball(x, 1.827, z, 0.022, 0.032, 0.022, edge, 8);
      }
    for (const z of [-0.873, -0.377]) a.rod([1.048, 1.803, z], [1.416, 1.803, z], 0.013, brass);
    a.box(1.391, 1.846, -0.638, 0.057, 0.033, 0.267, brass);
    for (let i = 0; i < 9; i++) {
      const z = -0.749 + i * 0.026;
      a.rod([1.378, 1.855, z], [1.278 + i * 0.003, 1.881, z], 0.004, steel, 0.003, 6);
    }
    a.rod([1.39, 1.783, -0.49], [1.37, 1.813, -0.6], 0.011, steel);
    a.rod([1.37, 1.812, -0.6], [1.309, 1.867, -0.62], 0.011, steel);
  });
  k.part('drum', () => {
    const [x, y, z] = gearCentre;
    a.rod([x, y, z - 0.13], [x, y, z + 0.13], 0.108, brass, 0.108, 20);
    for (let lane = 0; lane < 5; lane++) {
      const dz = (lane - 2) * 0.044;
      a.torus(x, y, z + dz + 0.019, 0.11, 0.003, edge);
      for (let notch = 0; notch < 11; notch++) {
        if ((notch * 13 + lane * 7) % 8 < 3) continue;
        const theta = (notch * tau) / 11;
        a.box(
          x + Math.sin(theta) * 0.108,
          y + Math.cos(theta) * 0.108,
          z + dz,
          0.026,
          0.006,
          0.018,
          ink,
          0,
          0,
          -theta
        );
      }
    }
  });
  k.part('escapement', () => {
    const x = gearCentre[0],
      y = gearCentre[1],
      z = -0.37;
    a.cyl(x, y, z, 0.082, 0.082, 0.019, brass, 16, Math.PI / 2);
    a.torus(x, y, z + 0.012, 0.067, 0.007, edge);
    a.cyl(x, y, z + 0.02, 0.02, 0.02, 0.024, steel, 12, Math.PI / 2);
    for (let i = 0; i < 12; i++) {
      const t = (i * tau) / 12;
      a.box(x + Math.sin(t) * 0.082, y + Math.cos(t) * 0.082, z, 0.025, 0.027, 0.014, edge, 0, 0, -t);
    }
  });
}

function articulatedArm(k: Craft) {
  const a = k.a;
  k.part('upperArm', () => {
    a.rod([0, 0.04, 0], [0, 0.84, 0], 0.085, suit, 0.069, 14);
    a.rod([0, 0.015, 0], [0, 0.105, 0], 0.088, brass, 0.086, 12);
    a.lathe(
      0,
      0.08,
      0,
      [
        [0.079, 0],
        [0.1, 0.035],
        [0.112, 0.118],
        [0.106, 0.191],
        [0.087, 0.239],
        [0.076, 0.258]
      ],
      suitDark,
      14
    );
    for (let i = 0; i < 6; i++) {
      const t = (i * tau) / 6,
        s = Math.sin(t),
        c = Math.cos(t);
      ribbon(
        a,
        [
          [0.084 * s, 0.108, 0.084 * c],
          [0.107 * s, 0.168, 0.107 * c],
          [0.112 * s, 0.219, 0.112 * c],
          [0.094 * s, 0.302, 0.094 * c]
        ],
        0.006,
        i % 2 ? edge : suit,
        6
      );
    }

    a.rod([-0.045, 0.32, 0.059], [-0.037, 0.78, 0.051], 0.01, brass, 0.01, 7);
    a.rod([0, 0.836, 0], [0, 0.955, 0], 0.075, brass, 0.055, 12);
  });
  k.part('elbow', () => {
    a.ball(0, 0, 0, 0.076, 0.076, 0.076, steel, 12);
    a.cyl(0, 0, 0, 0.082, 0.082, 0.132, brass, 14, 0, 0, Math.PI / 2);
    a.cyl(-0.076, 0, 0, 0.043, 0.043, 0.026, steel, 10, 0, 0, Math.PI / 2);
  });
  k.part('lowerSleeve', () => {
    a.rod([0, 0, 0], [0, 0.91, 0], 0.067, suitDark, 0.042, 12);
    a.rod([0, 0.075, 0], [0, 0.12, 0], 0.069, brass, 0.067, 10);
    for (const side of [-1, 1])
      a.rod([side * 0.034, 0.23, 0.054], [side * 0.026, 0.8, 0.044], 0.005, brass, 0.004, 6);
    a.rod([0, 0.87, 0], [0, 0.994, 0], 0.052, brass, 0.051, 12);
  });
  k.part('armPiston', () => {
    a.rod([0, 0, 0], [0, 1, 0], 0.033, steel, 0.025, 12);
    a.rod([0.036, 0.04, 0], [0.034, 0.94, 0], 0.008, edge, 0.007, 8);
    a.rod([-0.033, 0, 0], [-0.027, 0.95, 0], 0.009, brass, 0.007, 8);
  });
  k.part('hand', () => {
    a.ball(-0.018, 0.12, -0.027, 0.074, 0.065, 0.088, enamel, 14);
    a.cyl(-0.022, 0.148, -0.073, 0.054, 0.06, 0.042, shirt, 12, 1.05);
    a.ball(-0.02, 0.145, -0.083, 0.044, 0.043, 0.045, brass, 11);
    a.rod([0.039, 0.117, -0.033], [0.069, 0.081, -0.021], 0.02, enamel, 0.015, 8);
    a.rod([0.069, 0.081, -0.021], [0.051, 0.046, -0.001], 0.014, enamel, 0.01, 8);
  });
  for (let i = 0; i < fingerRoots.length; i++)
    k.part(fingerParts[i], () => {
      const p0 = fingerRoots[i],
        x = p0[0],
        extension = [0.016, 0.039, 0.046, 0.01][i];
      const p1: XYZ = [x - 0.001, 0.086, 0.059],
        p2: XYZ = [x - 0.002, 0.037 - extension * 0.4, 0.054 + extension * 0.29];
      const tip: XYZ = [p2[0] + 0.002, p2[1] - 0.013, p2[2] - 0.003];
      a.rod(p0, p1, 0.016, enamel, 0.014, 8);
      a.ball(...p1, 0.014, 0.014, 0.014, brass, 8);
      a.rod(p1, p2, 0.013, enamel, 0.01, 8);
      a.rod(p2, tip, 0.01, enamel, 0.008, 8);
      a.ball(...tip, 0.008, 0.009, 0.008, enamel, 8);
      a.ball(p2[0], p2[1] - 0.004, p2[2] + 0.007, 0.006, 0.009, 0.003, edge, 8);
    });
}

function liftMechanism(k: Craft) {
  const a = k.a;
  for (const pair of scissors)
    for (const [side, name] of pair.entries())
      k.part(name, () => {
        a.rod([0, 0, 0], [0, 1, 0], 0.019, side ? brass : steel, 0.019, 8);
        for (const y of [0.02, 0.5, 0.98]) a.rod([0, y - 0.008, 0], [0, y + 0.008, 0], 0.027, edge, 0.027, 8);
      });
  k.part('jackSpring', () => {
    const points = Array.from({ length: 119 }, (_, i) => {
      const h = i / 118,
        t = h * tau * 8.5;
      return new a.T.Vector3(0.073 * Math.cos(t), h, 0.073 * Math.sin(t));
    });
    const coil = new a.T.TubeGeometry(new a.T.CatmullRomCurve3(points), 118, 0.008, 6, false);
    a.mesh(coil, steel);
  });
}

const bellEuler = new Euler(),
  bellSwing = new Matrix4(),
  bellFrame = new Matrix4(),
  bellPin = new Vector3(),
  bellOffset = new Vector3();
export function poseHarlequinBells(p: Pose, head: Matrix4, attention: number, nod: number, fling = 0, beat = 0) {
  const elapsed = p.act ? Math.min(1, p.act.t / Math.max(0.01, p.act.duration ?? 0.36)) : 1;
  const force = (0.07 + 0.24 * attention) * Math.sin(Math.PI * elapsed) + 0.14 * Math.sin(Math.PI * nod) + fling;
  for (let i = 0; i < jesterBellAnchors.length; i++) {
    const [x, y, z] = jesterBellAnchors[i],
      phase = elapsed * tau * 2.24 + nod * 4 + i * 0.69 + beat * 17;
    bellSwing.makeRotationFromEuler(bellEuler.set(force * 0.51 * Math.cos(phase), 0, force * Math.sin(phase)));
    bellPin.set(x, y, z - automatonSetback);
    bellOffset.copy(bellPin).applyMatrix4(bellSwing).multiplyScalar(-1).add(bellPin);
    bellSwing.setPosition(bellOffset);
    bellFrame.multiplyMatrices(head, bellSwing);
    p.matrix('headBell' + i, bellFrame);
  }
}

export function buildParlourBoard(k: Craft) {
  const a = k.a;
  makeSurfaces(a);
  jesterSurfaces(a);
  const performer: XYZ = [0, 0, -automatonSetback];
  k.part('support', () => {
    table(a);
    place(a, performer, 0, () => buildJesterPlinth(a));
  });
  k.part('torso', () => {
    place(a, performer, 0, () => buildJesterTorso(a));
    a.ball(...shoulder, 0.128, 0.135, 0.128, suit, 16);
    a.cyl(shoulder[0] - 0.045, shoulder[1], shoulder[2], 0.119, 0.119, 0.092, brass, 16, 0, 0, Math.PI / 2);
  });
  k.part('offArm', () => place(a, performer, 0, () => stationaryArm(a)));
  buildBoardRows(k);
  buildMaskRack(k);
  liftMechanism(k);
  k.part('head', () => place(a, performer, 0, () => buildJesterHead(a)));
  k.part('chin', () => place(a, performer, 0, () => buildJesterJaw(a)));
  k.part('irises', () => place(a, performer, 0, () => buildJesterIrises(a)));
  for (let i = 0; i < jesterBellAnchors.length; i++)
    k.part('headBell' + i, () => place(a, performer, 0, () => buildJesterBell(a, i)));
  drawer(k);
  controls(k);
  crankwork(k);
  articulatedArm(k);
  men(k);
}
