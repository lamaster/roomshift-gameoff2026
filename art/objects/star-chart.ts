import { dipperStars as majorStars, eyeRelief, eyepieceDistance, onOpticalAxis } from '../../src/observing-axis';
import type { Builder } from '../../src/geometry';
import type { Control, DiagnosticRun, HouseObject, ReadControl, XYZ } from '../../src/objects/types';
import { finish, ribbon, solid, tau, type Point2 } from '../era-craft';
import { barrel, panelShape, pin } from './optician';
import { chapterKeyLength, drawWardKey } from './ward-key';
import { keyContact, keyHooks, onStand, presentedKey, tiltStand, type HingedStand } from './key-stand';
import { atlasBand, engravePlanisphere, plateRadius } from './planisphere-plate';

const normal: XYZ = [0, 0, 1],
  pivot: XYZ = [0, 0, 0];
const detents = 8,
  step = tau / detents;
type SkyRing = {
  id: string;
  label: [string, string];
  inside: number;
  outside: number;
  start: number;
  grip: number;
};
const chartRings: SkyRing[] = [
  { id: 'innerSky', label: ['Сердцевина', 'Heart ring'], inside: 0.19, outside: 0.387, start: 2, grip: -2.12 },
  {
    id: 'middleSky',
    label: ['Внутренний круг', 'Inner ring'],
    inside: 0.387,
    outside: 0.583,
    start: 5,
    grip: -1.1
  },
  { id: 'horizonSky', label: ['Горизонт', 'Horizon ring'], inside: 0.583, outside: 0.79, start: 2, grip: 1.68 },
  { id: 'outerSky', label: ['Внешний круг', 'Outer ring'], inside: 0.79, outside: 1.004, start: 6, grip: -0.77 }
];
const fromRim = [...chartRings].reverse();
const ringEdges = [chartRings[0].inside, ...chartRings.map((r) => r.outside)];
const chartCenter: XYZ = [-0.96, 0.26, -3.23];
const chartSpace = (world: XYZ): XYZ => [
  world[0] - chartCenter[0],
  world[1] - chartCenter[1],
  world[2] - chartCenter[2]
];
const connections = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [3, 4],
  [4, 5],
  [5, 6]
];
const sextantStand: HingedStand = {
  hinge: [0, -1.329, 0.111],
  travel: 0.416,
  angle: -0.26,
  key: [0.003, 0.184, 0.067],
  roll: 0.14
};
const accessKey = presentedKey(sextantStand);
const radius = (p: Point2) => Math.hypot(...p);
const polar = (r: number, t: number): Point2 => [r * Math.cos(t), r * Math.sin(t)];
const inBand = (r: number, inside: number, outside: number) => r >= inside - 1e-8 && r < outside - 1e-8;
const ease = (t: number, from: number, to: number) => {
  const a = Math.max(0, Math.min(1, (t - from) / (to - from)));
  return a * a * (3 - 2 * a);
};

function paint(a: Builder) {
  engravePlanisphere(a);
  finish(a, 'skyBezel', '#a67548', 0.59, 0.42, 0.045);
  finish(a, 'skyStreak', '#f6c881', 0.51, 0.32, 0.5);
  finish(a, 'skySirius', '#fff0c4', 0.27, 0.34, 0.64);
  finish(a, 'skySteel', '#69738b', 0.68, 0.39, 0.09);
  finish(a, 'skySilver', '#c3c2c0', 0.7, 0.32, 0.16);
  finish(a, 'skyIvory', '#f9ddb4', 0.36, 0.35, 0.4);
  finish(a, 'skyTest', '#ffe4ae', 0.28, 0.29, 0.94);
  finish(a, 'skyRim', '#382d36', 0.49, 0.55);
  finish(a, 'skyVelour', '#35415b', 0.035, 0.92, 0.1);
  finish(a, 'skyNightFelt', '#242b43', 0.025, 0.97, 0.085);
  finish(a, 'skyWalnut', '#663b33', 0.09, 0.65);
}

function foilStar(a: Builder, x: number, y: number, r: number, z: number, material: string, long = true) {
  const points: Point2[] = [];
  for (let i = 0; i < 8; i++) {
    const t = Math.PI * 0.5 + (i * tau) / 8,
      tip = i % 2 === 0,
      m = tip ? 1 : 0.3;
    points.push([x + Math.cos(t) * r * m, y + Math.sin(t) * r * m * (long ? 1.17 : 1)]);
  }
  panelShape(a, points, z, material);
  if (r > 0.035) a.ball(x, y, z + 0.003, r * 0.27, r * 0.27, 0.008, 'skySirius', 8);
}

function radiusCrossings(first: Point2, last: Point2, radii: readonly number[]) {
  const dx = last[0] - first[0],
    dy = last[1] - first[1],
    length2 = dx * dx + dy * dy;
  const dot = first[0] * dx + first[1] * dy,
    cuts = [0, 1];
  for (const r of radii) {
    const disc = dot * dot - length2 * (first[0] ** 2 + first[1] ** 2 - r * r);
    if (disc <= 0) continue;
    for (const sign of [-1, 1]) {
      const t = (-dot + sign * Math.sqrt(disc)) / length2;
      if (t > 0 && t < 1) cuts.push(t);
    }
  }
  return cuts.sort((u, v) => u - v);
}

function clippedLine(a: Builder, first: Point2, last: Point2, inside: number, outside: number) {
  const dx = last[0] - first[0],
    dy = last[1] - first[1],
    gap = 0.004 / Math.hypot(dx, dy);
  const cuts = radiusCrossings(first, last, [inside, outside]);
  for (let i = 1; i < cuts.length; i++) {
    const lower = cuts[i - 1],
      upper = cuts[i],
      mid = (lower + upper) * 0.5;
    if (!inBand(Math.hypot(first[0] + dx * mid, first[1] + dy * mid), inside, outside)) continue;
    const lo = lower + (lower > 0 ? gap : 0),
      hi = upper - (upper < 1 ? gap : 0);
    if (lo >= hi) continue;
    a.rod(
      [first[0] + dx * lo, first[1] + dy * lo, 0.049],
      [first[0] + dx * hi, first[1] + dy * hi, 0.049],
      0.0115,
      'skyStreak',
      0.0115,
      8
    );
  }
}

function constellation(a: Builder, inside: number, outside: number) {
  for (const [i, j] of connections) clippedLine(a, majorStars[i], majorStars[j], inside, outside);
  majorStars.forEach((p, i) => {
    if (!inBand(radius(p), inside, outside)) return;
    const anchor = i === 0 || i === 6;
    if (anchor) {
      a.cyl(...p, 0.046, 0.064, 0.065, 0.013, 'skyRim', 24, Math.PI / 2);
      a.torus(...p, 0.055, 0.058, 0.005, 'skyBezel');
    }
    foilStar(a, ...p, anchor ? 0.051 : i === 3 ? 0.044 : 0.04, 0.062, anchor ? 'skySirius' : 'skyStreak');
  });
}

function engraving(a: Builder, r: number, count: number) {
  for (let i = 0; i < count; i++) {
    const long = i % 4 === 0;
    a.rod(
      [...polar(r - (long ? 0.024 : 0.014), (i * tau) / count), 0.041],
      [...polar(r - 0.003, (i * tau) / count), 0.041],
      long ? 0.0037 : 0.0027,
      'skyBezel',
      long ? 0.0037 : 0.0027,
      5
    );
  }
}

function ringAssembly(a: Builder, r: SkyRing) {
  const first = a.parts.length;
  atlasBand(a, r.inside, r.outside);
  a.mesh(new a.T.TorusGeometry(r.outside - 0.004, 0.005, 6, 96), 'skyBezel', 0, 0, 0.03);
  constellation(a, r.inside, r.outside);
  const radius = (r.inside + r.outside) / 2;
  const points = [-0.137, -0.1, 0, 0.1, 0.137].map((offset, i): XYZ => {
    const [x, y] = polar(radius, r.grip + offset);
    return [x, y, i === 0 || i === 4 ? 0.05 : 0.101];
  });
  for (const [foot, shoulder] of [
    [0, 1],
    [4, 3]
  ]) {
    const p = points[foot];
    a.cyl(p[0], p[1], 0.049, 0.031, 0.035, 0.025, 'skyBezel', 12, Math.PI / 2);
    a.rod(p, points[shoulder], 0.015, 'skyBezel', 0.019, 8);
    a.rod(points[shoulder], points[2], 0.017, 'skyIvory', 0.022, 10);
    a.ball(...points[shoulder], 0.021, 0.021, 0.021, 'skyBezel', 8);
  }
  const rotation = new a.T.Matrix4().makeRotationZ(r.start * step);
  for (let i = first; i < a.parts.length; i++) a.parts[i].m.premultiply(rotation);
}

function surround(a: Builder) {
  a.cyl(0, 0, -0.035, 1.207, 1.207, 0.111, 'skyRim', 64, Math.PI / 2);
  barrel(
    a,
    pivot,
    normal,
    [
      [-0.085, 1.125],
      [-0.083, 1.22],
      [-0.07, 1.258],
      [-0.039, 1.276],
      [-0.012, 1.267],
      [0.008, 1.239],
      [0.023, 1.235],
      [0.031, 1.212],
      [0.028, 1.193]
    ],
    'skyBezel',
    72
  );
  a.torus(0, 0, 0.033, 1.183, 0.013, 'skyBezel');
  const hub = chartRings[0].inside,
    rim = chartRings[chartRings.length - 1].outside;
  atlasBand(a, rim, plateRadius);
  constellation(a, rim, plateRadius);
  atlasBand(a, 0, hub);
  constellation(a, 0, hub);
  a.torus(0, 0, 0.03, hub - 0.004, 0.005, 'skyBezel');
  engraving(a, 1.165, 64);
  for (let i = 0; i < 12; i++) {
    const [x, y] = polar(1.226, ((i + 0.5) * tau) / 12);
    pin(a, x, y, 0.04, 0.016, 'skyStreak', 'skyRim', i + 0.13);
  }
  for (const sign of [-1, 1]) {
    a.box(sign * 0.431, -1.267, -0.01, 0.09, 0.338, 0.18, 'skyWalnut');
    a.box(sign * 0.423, -1.339, 0.065, 0.046, 0.174, 0.061, 'skyBezel');
  }
  a.box(0, -1.39, -0.09, 0.86, 0.071, 0.55, 'skyWalnut');
  a.box(0, -1.424, 0.026, 0.91, 0.03, 0.271, 'skyBezel');
  for (const x of [-0.286, 0.286]) a.box(x, -1.353, 0.046, 0.028, 0.023, 0.54, 'skyBezel');
}

function drawer(a: Builder) {
  a.box(0, -1.344, -0.08, 0.751, 0.022, 0.461, 'skyWalnut');
  for (const side of [-1, 1]) {
    a.box(side * 0.373, -1.31, -0.079, 0.024, 0.088, 0.469, 'skyWalnut');
    a.box(side * 0.286, -1.363, -0.088, 0.04, 0.018, 0.508, 'skySteel');
    a.rod([side * 0.333, -1.329, 0.111], [side * 0.374, -1.329, 0.111], 0.032, 'skyBezel', 0.031, 12);
  }
}

function sextantLeaf(a: Builder) {
  const arch: Point2[] = [
    [-0.333, 0.022],
    [0.333, 0.022],
    [0.353, 0.076],
    [0.337, 0.178],
    [0.28, 0.267],
    [0.178, 0.334],
    [0.074, 0.361],
    [0, 0.367],
    [-0.074, 0.361],
    [-0.178, 0.334],
    [-0.28, 0.267],
    [-0.337, 0.178],
    [-0.353, 0.076]
  ];
  solid(a, arch, -0.019, 0.034, 'skyBezel');
  const lining: Point2[] = arch.map(([x, y]) => [x * 0.956, 0.174 + (y - 0.174) * 0.899]);
  solid(a, lining, 0.016, 0.008, 'skyVelour');
  const recess: Point2[] = [
    [-0.282, 0.071],
    [0.279, 0.071],
    [0.29, 0.102],
    [0.279, 0.227],
    [0.244, 0.269],
    [-0.232, 0.269],
    [-0.28, 0.223],
    [-0.297, 0.108]
  ];
  solid(a, recess, 0.0248, 0.005, 'skyNightFelt');
  const arc = (angle: number, r: number): XYZ => [
    Math.sin(angle) * r * 0.915,
    -0.117 + Math.cos(angle) * r,
    0.027
  ];
  const sweep = Array.from({ length: 31 }, (_, i) => arc(-0.845 + i * 0.0563, 0.467));
  ribbon(a, sweep, 0.004, 'skySilver', 6);
  for (let i = -9; i <= 9; i++) {
    const angle = i * 0.089;
    a.rod(
      arc(angle, 0.46),
      arc(angle, i % 3 === 0 ? 0.438 : 0.448),
      i % 3 === 0 ? 0.0034 : 0.0022,
      'skySilver',
      undefined,
      5
    );
  }
  foilStar(a, 0, 0.307, 0.021, 0.029, 'skySirius', false);
  for (const side of [-1, 1]) a.rod([side * 0.251, 0, 0], [side * 0.337, 0, 0], 0.028, 'skySilver', 0.028, 12);
  keyHooks(a, sextantStand.key, chapterKeyLength.observatory, sextantStand.roll, 'skySteel');
}

function lip(a: Builder) {
  a.box(0, -1.281, 0.155, 0.82, 0.217, 0.044, 'skyWalnut');
  a.box(0, -1.279, 0.181, 0.737, 0.159, 0.019, 'skyBezel');
  a.box(0, -1.279, 0.194, 0.704, 0.128, 0.01, 'skyRim');
  for (const s of [-1, 1]) pin(a, s * 0.349, -1.277, 0.194, 0.014, 'skyBezel', 'skyRim', 0.4);
  for (const s of [-1, 1])
    a.rod([s * 0.12, -1.272, 0.196], [s * 0.114, -1.286, 0.238], 0.015, 'skyBezel', 0.013, 8);
  a.rod([-0.116, -1.286, 0.238], [0.116, -1.286, 0.238], 0.019, 'skyBezel', 0.019, 10);
}

function skyHint(read: ReadControl) {
  const ring = fromRim.find((r) => read(r.id) !== 0);
  if (!ring) return null;
  const current = read(ring.id);
  return { id: ring.id, target: (current + (current < detents / 2 ? -1 : 1) + detents) % detents };
}

function testChart(read: ReadControl): DiagnosticRun {
  const path = [6, 5, 4, 3, 2, 1, 0, 3];
  const line: XYZ[] = [[majorStars[6][0], majorStars[6][1], 0.092]];
  trace: for (let i = 1; i < path.length; i++) {
    const first = majorStars[path[i - 1]],
      last = majorStars[path[i]];
    const dx = last[0] - first[0],
      dy = last[1] - first[1],
      stops = radiusCrossings(first, last, ringEdges);
    for (let n = 1; n < stops.length; n++) {
      const end = stops[n],
        mid = (stops[n - 1] + end) * 0.5;
      const at = Math.hypot(first[0] + dx * mid, first[1] + dy * mid);
      const ring = chartRings.find((r) => inBand(at, r.inside, r.outside));
      if (ring && read(ring.id) !== 0) break trace;
      line.push([first[0] + end * dx, first[1] + end * dy, 0.092]);
    }
  }
  const distances = [0];
  for (let i = 1; i < line.length; i++)
    distances.push(distances[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const length = distances[distances.length - 1],
    travel = 0.88;
  return {
    duration: 1.75,
    sample: (elapsed) => {
      const d = length * ease(elapsed, 0, travel);
      let j = 1;
      while (j < line.length - 1 && distances[j] < d) j++;
      const a = line[j - 1],
        b = line[j] ?? a,
        t = (d - distances[j - 1]) / Math.max(0.00001, (distances[j] ?? 0) - distances[j - 1]);
      return {
        point: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2]],
        stage: elapsed >= travel ? 'stop' : 'travel'
      };
    }
  };
}

const ringControls: Control[] = chartRings.map((r) => {
  const radius = (r.inside + r.outside) / 2,
    [x, y] = polar(radius, r.grip + r.start * step);
  return {
    id: r.id,
    label: r.label,
    point: [x, y, 0.101],
    min: 0,
    max: detents - 1,
    start: r.start,
    goal: 0,
    axis: normal,
    step,
    wrap: true,
    pivot,
    radius,
    tapStep: 1,
    continuousDial: true,
    voice: 'wheel'
  };
});

export const starChart: HouseObject = {
  id: 'starchart',
  room: 'observatory',
  revision: 'ursa-major-four-rings',
  name: ['Звёздная карта', 'The star chart'],
  goal: [
    'Поворачивайте кольца, чтобы собрать Медведицу и соединить Ковш между неподвижными звёздами.',
    'Turn the rings to piece together the bear and join the Dipper between the fixed stars.'
  ],
  hint: skyHint,
  diagnose: testChart,
  success: [
    'Большая Медведица сложилась. Штифт отпустил ящик.',
    'The Dipper is whole. The pin has released the drawer.'
  ],
  working: ['Штифт опускается в прорезь.', 'The pin drops into the notch.'],
  origin: chartCenter,
  eye: [-0.12, 0.23, 1.86],
  look: [0, -0.1, 0.026],
  width: 2.82,
  height: 3.05,
  controls: ringControls,
  latches: true,
  completionSeconds: 2.28,
  voice: 'wheel',
  pickup: { point: accessKey, radius: 0.205 },
  rewardView: {
    eye: [0.19, -0.93, 1.8],
    look: accessKey,
    width: 0.88,
    height: 0.68,
    reveal: { from: 0.24, to: 0.84 }
  },
  installation: {
    walkway: [
      [0, 0.03, 2.21],
      chartSpace([1.18, -1.22, -0.83]),
      chartSpace([2.85, -1.74, -1.31]),
      chartSpace(onOpticalAxis(eyepieceDistance - eyeRelief))
    ],
    stations: [
      {
        id: 'planisphere',
        label: ['Карта', 'Star chart'],
        eye: [0, 0.03, 2.21],
        look: [0, -0.11, 0.04],
        fov: 70,
        minHorizontalFov: 63,
        controls: chartRings.map((r) => r.id)
      },
      {
        id: 'eyepiece',
        label: ['Окуляр', 'Telescope eyepiece'],
        eye: chartSpace(onOpticalAxis(eyepieceDistance - eyeRelief)),
        look: chartSpace(onOpticalAxis(6)),
        fov: 40,
        minHorizontalFov: 29,
        controls: []
      }
    ]
  },
  practical: { point: [-0.235, -0.9, 0.76], power: 0.27, color: [0.84, 0.85, 1] },
  build(k) {
    const a = k.a;
    paint(a);
    k.part('support', () => surround(a));
    for (const r of chartRings) k.part(r.id, () => ringAssembly(a, r));
    k.part('sightGlint', () => {
      foilStar(a, 0, 0, 0.042, 0, 'skyTest', false);
      a.torus(0, 0, 0.001, 0.058, 0.004, 'skyIvory');
    });
    k.part('dropPin', () => {
      a.box(0, -1.082, 0.073, 0.061, 0.205, 0.037, 'skyStreak');
      a.cyl(0, -1.103, 0.079, 0.046, 0.036, 0.042, 'skyBezel', 12);
      a.cyl(0, -1.012, 0.074, 0.049, 0.048, 0.015, 'skyRim', 14);
    });
    k.part('keyTray', () => drawer(a));
    k.part('trayLip', () => lip(a));
    k.part('keyStand', () => onStand(a, sextantStand, () => sextantLeaf(a)));
    k.part('keyImpression', () =>
      onStand(a, sextantStand, () =>
        keyContact(a, sextantStand.key, chapterKeyLength.observatory, sextantStand.roll, 0.031, '#15192c')
      )
    );
    k.part('reward-key', () =>
      onStand(a, sextantStand, () =>
        drawWardKey(a, sextantStand.key, chapterKeyLength.observatory, sextantStand.roll)
      )
    );
  },
  pose(p) {
    const sample = p.diagnostic;
    p.visible('sightGlint', !!sample);
    if (sample) p.shift('sightGlint', ...sample.point);
    const pull = ease(p.phase, 0.18, 0.63),
      fold = ease(p.phase, 0.21, 0.64);
    p.shift('dropPin', 0, -0.113 * ease(p.phase, 0.02, 0.24), 0);
    p.shift('keyTray', 0, 0, sextantStand.travel * pull);
    p.shift('trayLip', 0, -0.136 * fold, sextantStand.travel * pull);
    tiltStand(p, sextantStand, pull, ease(p.phase, 0.44, 0.88));
    const issued = p.phase > 0.2;
    p.visible('keyStand', issued);
    p.visible('reward-key', issued && !p.keyTaken);
    p.visible('keyImpression', issued && !p.keyTaken);
  }
};
