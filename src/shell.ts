import { arrivalKeyRole } from './geometry';
import { glazing } from './window-design';
import { shutterOpening } from './observing-axis';
import { originalRoomWidth } from './grid';
import type { RoomKey } from './campaign';
import type { Builder } from './geometry';
import { buildDoorLock } from './door-key';
import {
  arrivalLeafRole,
  arrivalLeafTransform,
  doorZ,
  forwardRoom,
  hingeZ,
  inboundDoor,
  lastRoom,
  outboundDoor,
  previousRoom,
  wallThickness
} from './thresholds';
import { doorEmblem } from '../art/paired-doors';
import { nightCourtyard } from '../art/night-courtyard';
export { doorZ, hingeZ } from './thresholds';
function tiledPlane(
  a: Builder,
  left: number,
  right: number,
  bottom: number,
  top: number,
  origin: number,
  period: number,
  draw: (g: InstanceType<Builder['T']['PlaneGeometry']>, u: number, v: number) => void
) {
  const first = Math.floor((left - origin) / period),
    last = Math.ceil((right - origin) / period);
  const low = Math.floor((bottom - origin) / period),
    high = Math.ceil((top - origin) / period);
  for (let i = first; i < last; i++)
    for (let j = low; j < high; j++) {
      const x = origin + i * period,
        y = origin + j * period;
      const x0 = Math.max(left, x),
        x1 = Math.min(right, x + period),
        y0 = Math.max(bottom, y),
        y1 = Math.min(top, y + period);
      if (x1 - x0 < 0.00001 || y1 - y0 < 0.00001) continue;
      const g = new a.T.PlaneGeometry(x1 - x0, y1 - y0),
        uv = g.getAttribute('uv');
      for (let k = 0; k < uv.count; k++)
        uv.setXY(k, (x0 - x + uv.getX(k) * (x1 - x0)) / period, (y0 - y + uv.getY(k) * (y1 - y0)) / period);
      draw(g, (x0 + x1) / 2, (y0 + y1) / 2);
    }
}
export function shell(a: Builder, room: RoomKey = 'study') {
  const pi = Math.PI,
    edge = a.grid.halfExtent,
    extra = a.grid.wallOffset,
    width = 2 * edge,
    floor = -edge;
  a.cast = 0;
  tiledPlane(
    a,
    -edge - 0.01,
    edge + 0.01,
    -edge - 0.01,
    edge + 0.01,
    -edge - 0.01,
    originalRoomWidth + 0.02,
    (g, x, z) => a.mesh(g, 'parquet', x, floor, -z, -pi / 2)
  );
  const exit = outboundDoor(room, a.grid),
    arrival = inboundDoor(room, a.grid),
    destination = forwardRoom(room);
  const windows = glazing(room),
    roof = windows.find((w) => w.opening.type === 'roof')?.opening;
  a.cast = 1;
  a.box(0, floor - 0.08, 0, width + 0.3, 0.15, width + 0.3, 'walnut');
  const slab = (x0: number, x1: number, z0: number, z1: number) => {
    if (x1 > x0 && z1 > z0) a.box((x0 + x1) / 2, edge + 0.08, (z0 + z1) / 2, x1 - x0, 0.16, z1 - z0, 'plaster');
  };
  const outer = edge + 0.15;
  if (room === 'observatory') {
    const { halfWidth, southEdge } = shutterOpening;
    slab(-outer, -halfWidth, -outer, outer);
    slab(halfWidth, outer, -outer, outer);
    slab(-halfWidth, halfWidth, southEdge, outer);
  } else if (roof) {
    const left = room === 'garden' ? -edge + 0.14 : -roof.halfH - 0.05,
      right = room === 'garden' ? edge - 0.14 : roof.halfH + 0.05;
    const near = -roof.halfW - 0.05,
      far = roof.halfW + 0.05;
    slab(-outer, left, -outer, outer);
    slab(right, outer, -outer, outer);
    slab(left, right, -outer, near);
    slab(left, right, far, outer);
  } else slab(-outer, outer, -outer, outer);
  a.cast = 0;
  type Face = 'north' | 'south' | 'east' | 'west';
  const faces: Face[] = ['north', 'east', 'south', 'west'];
  for (const side of faces) {
    const wall = (u: number, y: number, inset: number, w: number, h: number, d: number, mat: string) => {
      if (side === 'east' || side === 'west') {
        const crossWallFace = edge - inset - d * 0.5;
        const left = Math.max(-crossWallFace, u - w * 0.5),
          right = Math.min(crossWallFace, u + w * 0.5);
        if (right <= left) return;
        u = (left + right) * 0.5;
        w = right - left;
      }
      if (side === 'north') a.box(u, y, -edge + inset, w, h, d, mat);
      if (side === 'south') a.box(-u, y, edge - inset, w, h, d, mat, 0, pi);
      if (side === 'west') a.box(-edge + inset, y, -u, w, h, d, mat, 0, pi / 2);
      if (side === 'east') a.box(edge - inset, y, u, w, h, d, mat, 0, -pi / 2);
    };
    const uvPlane = (left: number, right: number, lo: number, hi: number) => {
      if (right - left < 0.001 || hi - lo < 0.001) return;
      tiledPlane(a, left, right, lo, hi, -edge, originalRoomWidth, (g, u, y) => {
        if (side === 'north') a.mesh(g, 'silk', u, y, -edge + 0.002);
        if (side === 'south') a.mesh(g, 'silk', -u, y, edge - 0.002, 0, pi);
        if (side === 'east') a.mesh(g, 'silk', edge - 0.002, y, u, 0, -pi / 2);
        if (side === 'west') a.mesh(g, 'silk', -edge + 0.002, y, -u, 0, pi / 2);
      });
      a.cast = 1;
      wall((left + right) / 2, (lo + hi) / 2, -0.08, right - left, hi - lo, 0.15, 'walnut');
      a.cast = 0;
    };
    const streetEntrance = room === 'study' && side === 'south';
    const doorU =
      side === exit.wall ? exit.u : side === arrival?.wall ? arrival.u : streetEntrance ? 0 : undefined;
    const jamb = streetEntrance ? 1.1 : 0.86;
    const openings: { left: number; right: number; lo: number; hi: number }[] = [];
    const meridian = room === 'observatory' && side === 'north';
    if (meridian)
      openings.push({
        left: -shutterOpening.halfWidth,
        right: shutterOpening.halfWidth,
        lo: shutterOpening.sill,
        hi: edge
      });
    if (doorU !== undefined)
      openings.push({
        left: doorU - jamb,
        right: doorU + jamb,
        lo: floor,
        hi: floor + (streetEntrance ? 3.39 : 3.65)
      });
    if (side === 'east')
      for (const { opening } of windows) {
        if (opening.type !== 'east') continue;
        const { center, halfW, halfH } = opening;
        openings.push({
          left: center.z - halfW,
          right: center.z + halfW,
          lo: center.y - halfH,
          hi: center.y + halfH
        });
      }
    let edgeU = -edge;
    for (const hole of openings.sort((one, two) => one.left - two.left)) {
      uvPlane(edgeU, hole.left, floor, edge);
      uvPlane(hole.left, hole.right, floor, hole.lo);
      uvPlane(hole.left, hole.right, hole.hi, edge);
      edgeU = hole.right;
    }
    uvPlane(edgeU, edge, floor, edge);
    a.cast = 1;
    const segments =
      doorU === undefined
        ? [[-edge, edge]]
        : [
            [-edge, doorU - jamb - 0.03],
            [doorU + jamb + 0.03, edge]
          ];
    for (const [from, to] of segments) {
      const u = (from + to) / 2,
        w = to - from;
      wall(u, -2.93 - extra, 0.018, w, 1.34, 0.04, 'panelwood');
      for (const [y, h, d, m] of [
        [-3.49, 0.2, 0.12, 'ebony'],
        [-3.39, 0.085, 0.1, 'woodgrain'],
        [-3.34, 0.025, 0.08, 'brass'],
        [-2.32, 0.11, 0.11, 'woodgrain'],
        [-2.235, 0.07, 0.15, 'oak'],
        [-2.18, 0.024, 0.1, 'gild']
      ] as [number, number, number, string][])
        wall(u, y - extra, d * 0.33, w + d * 0.12, h, d, m);
      if (w < 0.4) continue;
      const count = Math.max(1, Math.round(w / 0.73));
      for (let j = 0; j < count; j++) {
        const wu = w / count,
          x = from + wu * (j + 0.5);
        wall(x, -2.825 - extra, 0.05, wu - 0.083, 0.81, 0.035, 'ebony');
        wall(x, -2.825 - extra, 0.066, wu - 0.137, 0.735, 0.037, 'woodgrain');
        wall(x, -2.825 - extra, 0.084, wu - 0.206, 0.651, 0.021, 'panelwood');
        wall(x - wu / 2 + 0.024, -2.83 - extra, 0.068, 0.048, 0.96, 0.051, 'oak');
      }
    }
    const crown = meridian
      ? [
          [-edge - 0.02, -shutterOpening.halfWidth],
          [shutterOpening.halfWidth, edge + 0.02]
        ]
      : [[-edge - 0.02, edge + 0.02]];
    for (const [y, h, d, m] of [
      [3.24, 0.1, 0.09, 'plasterDark'],
      [3.31, 0.09, 0.12, 'oak'],
      [3.37, 0.09, 0.18, 'plaster'],
      [3.455, 0.12, 0.25, 'plasterDark'],
      [3.48, 0.04, 0.27, 'gild'],
      [3.545, 0.1, 0.34, 'plaster']
    ] as [number, number, number, string][]) {
      for (const [from, to] of crown) wall((from + to) / 2, y + extra, d * 0.32, to - from + d * 0.12, h, d, m);
    }
    const teeth = Math.floor((edge - 0.08) / 0.23);
    for (let i = -teeth; i <= teeth; i++) {
      const u = i * 0.23;
      if ((!meridian || Math.abs(u) > shutterOpening.halfWidth + 0.06) && !a.grid.onCut(u, 0.073))
        wall(u, 3.405 + extra, 0.105, 0.12, 0.088, 0.15, 'plaster');
    }
    for (const y of [1.91, 1.96]) {
      const level = y + extra,
        height = y > 1.93 ? 0.025 : 0.044,
        material = y > 1.93 ? 'brass' : 'oak';
      let start = -edge + 0.01;
      const rail = (end: number) => {
        if (end > start) wall((start + end) / 2, level, 0.023, end - start, height, 0.04, material);
      };
      if (meridian) {
        rail(-shutterOpening.halfWidth);
        start = shutterOpening.halfWidth;
      }
      if (side === 'east')
        for (const { opening } of windows) {
          if (opening.type !== 'east' || Math.abs(level - opening.center.y) > opening.halfH + height * 0.5)
            continue;
          rail(opening.center.z - opening.halfW - 0.07);
          start = opening.center.z + opening.halfW + 0.07;
        }
      rail(edge - 0.01);
    }
    a.cast = 0;
  }
  a.cast = 1;
  if (room === 'study' || room === 'salon') drawCeiling(a);
  if (room === 'study') {
    a.mesh(new a.T.PlaneGeometry(3.52, 4.32), 'rug', 0.15, -3.591, 0.13, -pi / 2);
    for (let i = 0; i < 57; i++) {
      const x = -1.56 + i * 0.061;
      if (a.grid.onCut(x, 0.018)) continue;
      for (const s of [-1, 1])
        a.box(x, -3.581, 0.13 + s * 2.179, 0.017, 0.013, 0.072, 'parchment', 0, Math.sin(i * 2) * 0.13);
    }
    clock(a);
    frontDoor(a);
  }
  const install = (matrix: InstanceType<Builder['T']['Matrix4']>, draw: () => void) => {
    const first = a.parts.length;
    draw();
    for (let i = first; i < a.parts.length; i++) a.parts[i].m.premultiply(matrix);
  };
  install(exit.model, () => {
    const outside = room === lastRoom;
    const emblem = destination ?? (outside ? 'escape' : room);
    doorFrame(a, emblem, outside);
    doorLeaf(a, emblem, room);
    if (outside) nightCourtyard(a, doorZ);
  });
  if (arrival) {
    install(arrival.model, () => doorFrame(a, room));
    install(arrivalLeafTransform(arrival), () => doorLeaf(a, room, previousRoom(room), true));
  }
}
function drawCeiling(a: Builder) {
  const pi = Math.PI,
    railCenter = 0.96,
    railWidth = 0.018;
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const x = i * 2.4,
        z = j * 2.4;
      a.box(x, 3.54, z, 2.22, 0.08, 2.22, 'plasterDark');
      a.box(x, 3.485, z, 2.12, 0.045, 2.12, 'plaster');
      a.box(x, 3.461, z, 1.81, 0.029, 1.81, 'plasterDark');
      a.box(x, 3.43, z, 1.74, 0.052, 1.74, 'plaster');
      for (const s of [-1, 1]) {
        a.box(x + s * railCenter, 3.435, z, railWidth, 0.035, 2 * railCenter + railWidth, 'brass');
        a.box(x, 3.435, z + s * railCenter, 2 * railCenter - railWidth, 0.035, railWidth, 'brass');
      }
    }
  for (const [r, tube] of [
    [0.66, 0.043],
    [0.52, 0.028],
    [0.33, 0.053],
    [0.24, 0.022]
  ])
    a.torus(0, 3.407, 0.1, r, tube, 'plasterDark', pi / 2);
  a.lathe(
    0,
    3.18,
    0.1,
    [
      [0.06, 0],
      [0.11, 0.03],
      [0.17, 0.1],
      [0.23, 0.14],
      [0.43, 0.2],
      [0.43, 0.24]
    ],
    'gild',
    24
  );
  for (let j = 0; j < 6; j++) a.torus(0, 3.16 - j * 0.106, 0.1, 0.07, 0.012, 'brass', 0, ((j % 2) * pi) / 2);
  a.lathe(
    0,
    1.67,
    0.1,
    [
      [0.04, 0],
      [0.12, 0.1],
      [0.1, 0.16],
      [0.19, 0.24],
      [0.17, 0.3],
      [0.09, 0.38],
      [0.095, 0.57],
      [0.045, 0.66],
      [0.055, 0.82],
      [0.1, 0.91],
      [0.055, 0.96]
    ],
    'brass',
    18
  );
  for (let i = 0; i < 6; i++) {
    const ang = (i * pi) / 3 + 0.38,
      dx = Math.cos(ang),
      dz = Math.sin(ang);
    const pts = [
      [0.03, 2.0],
      [0.2, 1.93],
      [0.36, 1.84],
      [0.51, 1.85],
      [0.66, 1.99],
      [0.67, 2.12]
    ];
    for (let k = 1; k < pts.length; k++)
      a.rod(
        [dx * pts[k - 1][0], pts[k - 1][1], 0.1 + dz * pts[k - 1][0]],
        [dx * pts[k][0], pts[k][1], 0.1 + dz * pts[k][0]],
        k < 3 ? 0.034 : 0.029,
        'brass',
        0.026
      );
    const x = 0.67 * dx,
      z = 0.1 + 0.67 * dz;
    a.lathe(
      x,
      2.09,
      z,
      [
        [0.044, 0],
        [0.14, 0.036],
        [0.14, 0.055],
        [0.064, 0.068],
        [0.051, 0.11]
      ],
      'gild'
    );
    a.cyl(x, 2.31, z, 0.044, 0.052, 0.31, 'wax');
    a.ball(x, 2.512, z, 0.033, 0.077, 0.033, 'candle', 9);
    a.ball(0.39 * dx, 1.78, 0.1 + 0.39 * dz, 0.044, 0.09, 0.044, 'coldglass', 8);
  }
}
function doorFrame(a: Builder, emblem: string, lining = true) {
  const z = doorZ,
    y0 = -3.58,
    y = (y0 + 0.02) / 2;
  const sillTop = -3.575,
    lintelBottom = 0.003;
  for (const s of [-1, 1]) {
    for (const [u, w, x, d, h, m] of [
      [0.875, 0.17, -3.505, 0.2, 3.66, 'woodgrain'],
      [0.98, 0.075, -3.48, 0.24, 3.648, 'ebony'],
      [1.02, 0.038, -3.44, 0.18, 3.642, 'brass']
    ] as const)
      a.box(x, y, z + s * u, d, h, w, m);
    a.box(-3.455, y0 + 0.126, z + s * 0.92, 0.28, 0.26, 0.3, 'walnut');
    if (lining)
      a.box(
        -3.6 - wallThickness * 0.5,
        (sillTop + lintelBottom) * 0.5,
        z + s * 0.848,
        wallThickness + 0.022,
        lintelBottom - sillTop,
        0.058,
        'walnut'
      );
    a.box(-3.465, -0.178, z + s * 0.92, 0.246, 0.196, 0.204, 'oak');
  }
  if (lining)
    a.box(-3.6 - wallThickness * 0.5, lintelBottom + 0.04, z, wallThickness + 0.022, 0.08, 1.74, 'walnut');
  for (let i = 0; i < 5; i++)
    a.box(
      -3.504 + i * 0.012,
      0.023 + i * 0.055,
      z,
      0.21 + i * 0.019,
      0.07,
      1.93 + i * 0.073,
      i === 3 ? 'gild' : i % 2 ? 'walnut' : 'woodgrain'
    );
  a.box(-3.43, 0.375, z, 0.112, 0.314, 0.715, 'walnut');
  a.box(-3.364, 0.378, z, 0.036, 0.257, 0.625, 'brass');
  a.mesh(new a.T.PlaneGeometry(0.55, 0.227), doorEmblem(a, emblem), -3.341, 0.378, z, 0, Math.PI / 2);
  if (lining) a.box(-3.6 - wallThickness * 0.5, sillTop - 0.017, z, wallThickness + 0.115, 0.034, 1.73, 'oak');
  a.box(-3.601, -3.567, z, 0.032, 0.008, 1.65, 'brass');
}
function doorLeaf(a: Builder, emblem: string, lockRoom: RoomKey | undefined, incoming = false) {
  const old = a.kind,
    z = doorZ;
  a.kind = incoming ? arrivalLeafRole : 'leaf';
  a.box(-3.53, -1.78, z, 0.105, 3.57, 1.575, 'woodgrain');
  for (const front of [-1, 1]) {
    const face = (depth: number) => -3.53 + depth * front;
    for (const [midY, hh] of [
      [-2.95, 0.93],
      [-1.78, 0.99],
      [-0.66, 0.96]
    ])
      for (const side of [-1, 1]) {
        a.box(face(0.063), midY, z + side * 0.36, 0.026, hh, 0.59, 'ebony');
        a.box(face(0.08), midY, z + side * 0.36, 0.026, hh - 0.07, 0.53, 'oak');
        a.box(face(0.095), midY, z + side * 0.36, 0.027, hh - 0.145, 0.45, 'walnut');
      }
    a.box(face(0.103), -1.52, z, 0.029, 0.28, 0.48, 'brass');
    a.mesh(
      new a.T.PlaneGeometry(0.434, 0.238),
      doorEmblem(a, emblem),
      face(0.119),
      -1.52,
      z,
      0,
      (front * Math.PI) / 2
    );
    if (front < 0) {
      a.box(face(0.073), -2.0, z + 0.604, 0.036, 0.2, 0.12, 'brass');
      a.rod([face(0.083), -1.94, z + 0.604], [face(0.15), -1.94, z + 0.604], 0.022, 'brass', 0.029, 9);
    }
    a.ball(face(0.182), -1.94, z + 0.604, 0.072, 0.067, 0.067, 'gild');
  }
  for (const h of [-2.94, -0.62]) a.cyl(-3.467, h, hingeZ, 0.04, 0.04, 0.23, 'brass', 10);
  if (lockRoom) buildDoorLock(a, lockRoom, incoming ? arrivalKeyRole : undefined);
  a.kind = old;
}
function frontDoor(a: Builder) {
  const z = 3.504;
  for (const x of [-0.54, 0.54]) {
    a.box(x, -1.94, z, 1.06, 3.28, 0.16, 'woodgrain');
    for (const [yy, h] of [
      [-2.76, 1.16],
      [-1.16, 1.63]
    ]) {
      a.box(x, yy, z - 0.1, 0.78, h, 0.052, 'ebony');
      a.box(x, yy, z - 0.128, 0.7, h - 0.08, 0.036, 'oak');
      a.box(x, yy, z - 0.15, 0.6, h - 0.17, 0.032, 'panelwood');
    }
    a.ball(x * 0.24, -2.08, 3.31, 0.064, 0.065, 0.071, 'gild');
  }
  for (const x of [-1.14, 1.14]) {
    a.box(x, -1.94, 3.45, 0.13, 3.44, 0.2, 'walnut');
    a.box(x, -1.94, 3.34, 0.026, 3.4, 0.07, 'brass');
  }
  a.box(-0.54, -2.28, z - 0.15, 0.42, 0.096, 0.04, 'brass');
  a.box(-0.54, -2.28, z - 0.177, 0.34, 0.045, 0.014, 'ebony');
  for (let i = 0; i < 4; i++)
    a.box(0, -0.23 + i * 0.06, 3.45, 2.425 + i * 0.065, 0.08, 0.22 + i * 0.024, i === 2 ? 'gild' : 'woodgrain');
}
function clock(a: Builder) {
  const z = -2.15,
    x = -3.25,
    pi = Math.PI;
  a.box(x, -3.37, z, 0.54, 0.45, 0.82, 'walnut');
  a.box(x, -2.24, z, 0.42, 1.93, 0.57, 'woodgrain');
  a.box(x + 0.22, -2.22, z, 0.035, 1.48, 0.423, 'ebony');
  a.box(x + 0.25, -2.22, z, 0.032, 1.33, 0.346, 'cordovan');
  a.rod([x + 0.275, -1.61, z], [x + 0.29, -2.7, z + 0.025], 0.012, 'brass');
  a.ball(x + 0.293, -2.68, z + 0.025, 0.04, 0.132, 0.13, 'gild');
  for (const h of [-1.32, -0.43]) a.box(x, h, z, 0.59, 0.12, 0.82, 'oak');
  a.box(x, -0.87, z, 0.5, 0.8, 0.75, 'woodgrain');
  a.cyl(x + 0.274, -0.87, z, 0.315, 0.315, 0.048, 'ebony', 36, 0, 0, -pi / 2);
  a.mesh(new a.T.CircleGeometry(0.296, 48), 'clockface', x + 0.304, -0.87, z, 0, pi / 2);
  a.torus(x + 0.312, -0.87, z, 0.302, 0.019, 'gild', 0, pi / 2);
  for (const s of [-1, 1]) {
    a.lathe(
      x + 0.18,
      -1.26,
      z + s * 0.34,
      [
        [0.044, 0],
        [0.058, 0.05],
        [0.029, 0.12],
        [0.032, 0.58],
        [0.063, 0.64],
        [0.047, 0.75]
      ],
      'brass',
      10
    );
    a.ball(x, -0.25, z + s * 0.26, 0.065, 0.12, 0.065, 'brass');
  }
  a.lathe(
    x,
    -0.45,
    z,
    [
      [0.04, 0],
      [0.27, 0.04],
      [0.3, 0.12],
      [0.17, 0.18],
      [0.11, 0.24],
      [0.045, 0.28]
    ],
    'walnut'
  );
}
