import type { Builder } from '../../src/geometry';
import { random } from '../../src/materials';
import type { Craft, HouseObject, Pose, XYZ } from '../../src/objects/types';
import { ribbon, solid, type Point2 } from '../era-craft';

const tau = Math.PI * 2,
  notch = Math.PI / 6;
const ink = 'towerHand',
  bronze = 'towerCopper',
  brass = 'towerGold',
  steel = 'towerSteel';
const wine = 'regulatorEnamel',
  chapter = 'regulatorNumbers',
  ivory = 'regulatorFace';
const center: XYZ = [0, 0, 0.075];
const clockAxis: XYZ = [0, 0, 1];
const movements = new WeakMap<Pose, { previous: number; elapsed: number }>();
const angleAtStart = -2 * notch;
const orbit = (r: number, t: number): [number, number] => [r * Math.sin(t), r * Math.cos(t)];

function enamel(c: CanvasRenderingContext2D, n: number, base: string, last: string) {
  const rand = random(1873),
    gr = c.createRadialGradient(n * 0.4, n * 0.37, n * 0.05, n * 0.5, n * 0.52, n * 0.62);
  gr.addColorStop(0, base);
  gr.addColorStop(0.84, base);
  gr.addColorStop(1, last);
  c.fillStyle = gr;
  c.fillRect(0, 0, n, n);
  for (let i = 0; i < n * 17; i++) {
    c.fillStyle = i % 4 ? 'rgba(76,52,41,.060)' : 'rgba(255,250,216,.22)';
    c.fillRect(rand() * n, rand() * n, rand() * 1.6 + 0.4, rand() + 0.6);
  }
}
function textureRing(c: CanvasRenderingContext2D, w: number, h: number) {
  enamel(c, w, '#f3e6c7', '#ccaf90');
  c.save();
  c.translate(w / 2, h / 2);
  const r = w * 0.5;
  for (const radius of [0.737, 0.766, 0.956, 0.983]) {
    c.strokeStyle = radius > 0.96 ? '#986b4a' : '#a59177';
    c.lineWidth = radius > 0.96 ? 2.4 : 1.3;
    c.beginPath();
    c.arc(0, 0, r * radius, 0, tau);
    c.stroke();
  }
  c.fillStyle = '#342a2c';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    const number = i || 12,
      rad = i * notch;
    c.save();
    c.translate(Math.sin(rad) * 0.86 * r, -Math.cos(rad) * 0.86 * r);
    c.font = 'bold ' + Math.round(w * 0.078) + 'px Georgia,serif';
    c.fillStyle = i === 0 ? '#87362e' : '#322a2c';
    c.fillText(String(number), 0, w * 0.003);
    c.restore();
    const below = (i + 0.5) * notch;
    c.fillStyle = '#aa8c69';
    c.beginPath();
    c.arc(Math.sin(below) * 0.85 * r, -Math.cos(below) * 0.85 * r, 1.6, 0, tau);
    c.fill();
  }
  c.restore();
}
function textureCenter(c: CanvasRenderingContext2D, w: number, h: number) {
  enamel(c, w, '#e8cf9e', '#b79269');
  c.save();
  c.translate(w / 2, h / 2);
  const r = w * 0.5;
  for (const [radius, width, colour] of [
    [0.94, 1.5, '#9c7754'],
    [0.86, 1, '#a48060'],
    [0.58, 1, '#bd9d71'],
    [0.55, 1, '#bfa47a']
  ] as [number, number, string][]) {
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.beginPath();
    c.arc(0, 0, r * radius, 0, tau);
    c.stroke();
  }
  for (let i = 0; i < 60; i++) {
    const t = (Math.PI * i) / 30;
    c.strokeStyle = i % 5 ? '#ac9576' : '#624f45';
    c.lineWidth = i % 5 ? 1.3 : 2.8;
    c.beginPath();
    c.moveTo(Math.sin(t) * r * 0.916, -Math.cos(t) * r * 0.916);
    c.lineTo(Math.sin(t) * r * (i % 5 ? 0.879 : 0.835), -Math.cos(t) * r * (i % 5 ? 0.879 : 0.835));
    c.stroke();
  }
  c.font = 'italic ' + Math.round(w * 0.064) + 'px Georgia';
  c.fillStyle = '#806442';
  c.textAlign = 'center';
  c.fillText('Vesper', 0, r * 0.383);
  c.strokeStyle = '#b1936e';
  c.lineWidth = 1.3;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(s * 0.04 * r, 0.48 * r);
    c.bezierCurveTo(s * 0.16 * r, 0.38 * r, s * 0.24 * r, 0.51 * r, s * 0.32 * r, 0.403 * r);
    c.stroke();
  }
  c.restore();
}
function newMaterials(a: Builder) {
  a.canvasMat(chapter, 448, 448, textureRing, { roughness: 0.46 });
  a.canvasMat(ivory, 322, 322, textureCenter, { roughness: 0.49 });
  a.material(wine, { color: '#993a3d', metalness: 0.12, roughness: 0.33 });
}
function annulus(a: Builder, r1: number, r2: number, z: number, material: string, rotation = 0) {
  a.mesh(new a.T.RingGeometry(r1, r2, 72), material, 0, 0, z, 0, 0, rotation);
}
function flange(a: Builder, shape: number[][], mat: string) {
  const verts = shape.map(([r, z]) => new a.T.Vector2(r, z));
  a.mesh(new a.T.LatheGeometry(verts, 64), mat, 0, 0, 0, Math.PI / 2);
}
function screw(a: Builder, x: number, y: number, z: number, r = 0.026) {
  a.cyl(x, y, z, r, r * 0.99, 0.026, brass, 12, Math.PI / 2);
  a.box(x, y, z + 0.015, r * 1.1, 0.006, 0.004, ink, 0, 0, -0.34 + x * 0.81);
}
function swanNeck(a: Builder, side: number) {
  const path: XYZ[] = [
    [side * 0.55, -0.32, -0.25],
    [side * 0.68, -0.67, -0.21],
    [side * 0.68, -0.74, -0.17],
    [side * 0.595, -0.758, -0.17],
    [side * 0.51, -0.63, -0.17],
    [side * 0.37, -0.65, -0.17],
    [side * 0.26, -0.78, -0.17]
  ];
  ribbon(a, path, 0.032, bronze, 8);
}
function carryingCase(a: Builder) {
  flange(
    a,
    [
      [0.04, -0.25],
      [0.62, -0.25],
      [0.7, -0.224],
      [0.756, -0.156],
      [0.808, -0.128],
      [0.836, -0.07],
      [0.841, -0.036],
      [0.831, -0.021],
      [0.835, 0.018],
      [0.804, 0.057],
      [0.768, 0.064],
      [0.748, 0.035],
      [0.72, -0.012],
      [0.04, -0.012]
    ],
    'towerCasing'
  );
  flange(
    a,
    [
      [0.773, -0.019],
      [0.837, -0.017],
      [0.849, 0],
      [0.845, 0.025],
      [0.83, 0.039],
      [0.79, 0.037],
      [0.774, 0.02]
    ],
    bronze
  );
  flange(
    a,
    [
      [0.772, 0.029],
      [0.792, 0.032],
      [0.8, 0.047],
      [0.796, 0.058],
      [0.778, 0.062],
      [0.768, 0.053]
    ],
    brass
  );
  for (const s of [-1, 1]) {
    swanNeck(a, s);
    solid(
      a,
      [
        [s * 0.055, 0.751],
        [s * 0.17, 0.765],
        [s * 0.29, 0.815],
        [s * 0.34, 0.882],
        [s * 0.273, 0.87],
        [s * 0.192, 0.832],
        [s * 0.09, 0.836]
      ],
      -0.083,
      0.119,
      bronze
    );
  }
  solid(
    a,
    [
      [-0.11, 0.782],
      [-0.145, 0.837],
      [-0.083, 0.89],
      [-0.049, 0.913],
      [0, 0.958],
      [0.045, 0.915],
      [0.082, 0.89],
      [0.145, 0.837],
      [0.11, 0.783]
    ],
    -0.09,
    0.156,
    brass
  );
  solid(
    a,
    [
      [-0.065, 0.871],
      [0.065, 0.871],
      [0.047, 0.84],
      [0.025, 0.839],
      [0, 0.795],
      [-0.025, 0.839],
      [-0.047, 0.84]
    ],
    0.154,
    0.015,
    wine
  );
  for (const s of [-1, 1]) {
    screw(a, s * 0.126, 0.815, 0.061, 0.021);
    screw(a, s * 0.602, -0.542, 0.029, 0.02);
  }
  a.mesh(new a.T.CircleGeometry(0.526, 64), ivory, 0, 0, 0.067);
  flange(
    a,
    [
      [0.515, 0.052],
      [0.526, 0.055],
      [0.53, 0.07],
      [0.521, 0.08],
      [0.51, 0.079]
    ],
    bronze
  );
}
function hand(a: Builder, r: number, wide: boolean, angle: number, z: number, mat: string) {
  const breadth = wide ? 0.047 : 0.032;
  const shape: Point2[] = [
    [0, r],
    [breadth * 0.46, r * 0.88],
    [breadth * 0.72, r * 0.53],
    [breadth, r * 0.47],
    [breadth * 0.47, r * 0.38],
    [breadth * 0.36, r * 0.13],
    [breadth * 0.65, -r * 0.16],
    [0, -r * 0.24],
    [-breadth * 0.65, -r * 0.16],
    [-breadth * 0.36, r * 0.13],
    [-breadth * 0.47, r * 0.38],
    [-breadth, r * 0.47],
    [-breadth * 0.72, r * 0.53],
    [-breadth * 0.46, r * 0.88]
  ];
  const p = shape.map(
    ([x, y]) => [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)] as Point2
  );
  solid(a, p, z, 0.017, mat);
  const t = r * 0.47;
  a.cyl(
    -t * Math.sin(angle),
    t * Math.cos(angle),
    z + 0.019,
    breadth * 0.37,
    breadth * 0.37,
    0.008,
    brass,
    10,
    Math.PI / 2
  );
}
function dial(kit: Craft) {
  const a = kit.a;
  newMaterials(a);
  kit.part('support', () => {
    a.box(0.14, 0.13, -0.399, 0.39, 0.68, 0.24, 'woodgrain');
    a.box(0.14, 0.13, -0.267, 0.445, 0.71, 0.064, ink);
    for (const h of [-0.115, 0.37]) {
      a.box(0.15, h, -0.42, 0.47, 0.07, 0.25, 'towerSteel');
      for (const x of [-0.033, 0.332]) a.cyl(x, h, -0.269, 0.029, 0.029, 0.03, brass, 7, Math.PI / 2);
    }
    for (const s of [-1, 1]) a.rod([0.12, -0.05, -0.39], [s * 0.55, -0.39, -0.17], 0.048, 'towerFrame', 0.04, 8);
  });
  kit.part('base', () => carryingCase(a));
  kit.part('rim', () => {
    flange(
      a,
      [
        [0.542, 0.03],
        [0.746, 0.03],
        [0.757, 0.049],
        [0.756, 0.092],
        [0.746, 0.106],
        [0.539, 0.106],
        [0.526, 0.098],
        [0.526, 0.054],
        [0.542, 0.03]
      ],
      bronze
    );
    annulus(a, 0.538, 0.745, 0.109, chapter, angleAtStart);
    flange(
      a,
      [
        [0.523, 0.064],
        [0.536, 0.077],
        [0.542, 0.094],
        [0.541, 0.108],
        [0.535, 0.118],
        [0.523, 0.119],
        [0.517, 0.096]
      ],
      brass
    );
    const [sx, sy] = orbit(0.759, 2 * notch);
    const tangent: Point2 = [Math.cos(2 * notch), -Math.sin(2 * notch)],
      up: Point2 = [Math.sin(2 * notch), Math.cos(2 * notch)];
    const local = (x: number, y: number): Point2 => [
      sx + tangent[0] * x + up[0] * y,
      sy + tangent[1] * x + up[1] * y
    ];
    solid(
      a,
      [
        local(-0.087, -0.008),
        local(-0.078, 0.037),
        local(0.078, 0.037),
        local(0.087, -0.008),
        local(0.04, -0.035),
        local(-0.04, -0.035)
      ],
      0.069,
      0.064,
      brass
    );
    solid(a, [local(-0.038, 0.004), local(0.038, 0.004), local(0, 0.038)], 0.138, 0.008, wine);
    for (let i = 0; i < 48; i++) {
      const q = (i * tau) / 48;
      if (Math.abs(q - 2 * notch) < 0.18) continue;
      const [x, y] = orbit(0.759, q);
      a.box(x, y, 0.076, 0.018, 0.034, 0.046, brass, 0, 0, -q);
    }
  });
  kit.part('minute', () => hand(a, 0.458, false, -0.97, 0.112, ink));
  kit.part('hour', () => hand(a, 0.31, true, 1.7, 0.13, ink));
  kit.part('seconds', () => {
    a.rod([0, -0.103, 0.165], [0, 0.49, 0.165], 0.0085, wine, 0.004, 7);
    a.torus(0, -0.102, 0.166, 0.029, 0.006, wine);
  });
  kit.part('base', () => {
    a.cyl(0, 0, 0.168, 0.055, 0.055, 0.045, bronze, 14, Math.PI / 2);
    a.cyl(0, 0, 0.196, 0.033, 0.045, 0.025, brass, 12, Math.PI / 2);
  });
}
export const radial: HouseObject = {
  id: 'radial',
  room: 'tower',
  name: ['Часы звонаря', 'The bellringer’s clock'],
  goal: [
    'Поверните обод, чтобы число 12 встало под красной меткой.',
    'Turn the rim until 12 sits beneath the red mark.'
  ],
  success: ['Обод встал на место. Секундная стрелка пошла.', 'The rim has seated. The second hand is ticking.'],
  origin: [2.6, -2.48, -3.07],
  yaw: -0.29,
  eye: [-0.32, 0.2, 2.65],
  look: [0, 0.06, 0.045],
  width: 2.08,
  height: 2.2,
  controls: [
    {
      id: 'rim',
      label: ['Обод с цифрами', 'Numbered rim'],
      point: [0.64, 0.37, 0.135],
      pivot: center,
      axis: clockAxis,
      step: -notch,
      radius: 0.7,
      wrap: true,
      min: 0,
      max: 11,
      start: 2,
      goal: 0,
      voice: 'wheel'
    }
  ],
  build: dial,
  pose(p) {
    let movement = movements.get(p);
    if (!movement || p.time < movement.previous) {
      movement = { previous: p.time, elapsed: 0 };
      movements.set(p, movement);
    }
    if (p.done > 0.24) movement.elapsed += p.time - movement.previous;
    movement.previous = p.time;
    const t = movement.elapsed,
      whole = Math.floor(t),
      sweep = Math.min(1, (t - whole) / 0.095);
    const seconds = whole + 0.5 - 0.5 * Math.cos(sweep * Math.PI);
    p.turn('seconds', center, clockAxis, (-(seconds % 60) * tau) / 60);
    p.turn('minute', center, clockAxis, (-(t % 3600) * tau) / 3600);
    p.turn('hour', center, clockAxis, (-(t % 43200) * tau) / 43200);
  },
  voice: 'bell'
};
