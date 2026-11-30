import type { Builder } from '../../src/geometry';
import type { Craft, HouseObject, XYZ } from '../../src/objects/types';
import { random } from '../../src/materials';
import { barrel, panelShape, pin } from './optician';

const cy = 0.475,
  front = 0.375,
  glass = front + 0.047,
  axis: XYZ = [0, 0, 1],
  center: XYZ = [0, cy, front];
const full = Math.PI * 2,
  detent = Math.PI / 12,
  answer = 3,
  split = detent * 0.32;
const rayPoint = (angle: number, r: number): [number, number] => [Math.cos(angle) * r, cy + Math.sin(angle) * r];
const sector = (i: number) => Math.PI * 0.5 + (i * Math.PI) / 3;

function dresser(a: Builder) {
  const floor = -1.075;
  for (const phi of [-0.45, 1.69, 3.76]) {
    const vx = Math.cos(phi),
      vz = Math.sin(phi);
    const leg = (r: number, h: number): XYZ => [vx * r, h, vz * r - 0.03];
    a.rod(leg(0.108, -0.79), leg(0.34, -0.985), 0.054, 'obsWalnut', 0.046, 10);
    a.rod(leg(0.34, -0.985), leg(0.455, -1.016), 0.047, 'obsWalnut', 0.06, 10);
    a.ball(...leg(0.462, -1.031), 0.082, 0.047, 0.064, 'obsBronze', 12);
    a.rod(leg(0.125, -0.702), leg(0.37, -0.993), 0.024, 'obsPaleBrass', 0.021, 8);
  }
  a.lathe(
    0,
    floor,
    -0.03,
    [
      [0.105, 0.05],
      [0.146, 0.081],
      [0.151, 0.111],
      [0.108, 0.145],
      [0.094, 0.207],
      [0.097, 0.259],
      [0.115, 0.279],
      [0.122, 0.307],
      [0.109, 0.339],
      [0.081, 0.361],
      [0.067, 0.439],
      [0.061, 0.635],
      [0.072, 0.739],
      [0.106, 0.789],
      [0.12, 0.82],
      [0.108, 0.849],
      [0.075, 0.879],
      [0.069, 0.914],
      [0.143, 0.945],
      [0.213, 1.001]
    ],
    'obsWalnut',
    18
  );
  for (const [at, r, d] of [
    [-0.73, 0.125, 0.015],
    [-0.311, 0.105, 0.013],
    [-0.264, 0.123, 0.014],
    [-0.162, 0.081, 0.012]
  ]) {
    a.cyl(0, at, -0.03, r, r + 0.002, d, 'obsBronze', 18);
  }
  a.cyl(0, -0.073, -0.02, 0.41, 0.366, 0.077, 'woodgrain', 12);
  a.cyl(0, -0.024, -0.02, 0.407, 0.416, 0.032, 'obsBronze', 12);
  a.cyl(0, -0.006, -0.02, 0.402, 0.402, 0.016, 'obsWalnut', 12);
}

function trunnions(a: Builder) {
  a.lathe(
    0,
    0,
    -0.016,
    [
      [0.233, 0],
      [0.24, 0.015],
      [0.232, 0.034],
      [0.203, 0.047],
      [0.119, 0.07],
      [0.112, 0.1],
      [0.135, 0.114],
      [0.136, 0.131],
      [0.105, 0.154],
      [0.096, 0.19]
    ],
    'obsBronze',
    24
  );
  for (const s of [-1, 1]) {
    const points: [number, number][] = [
      [0.047, 0.121],
      [0.09, 0.097],
      [0.143, 0.129],
      [0.196, 0.218],
      [0.228, 0.294],
      [0.286, 0.379],
      [0.294, 0.433],
      [0.275, 0.482],
      [0.232, 0.483],
      [0.201, 0.417],
      [0.177, 0.344],
      [0.133, 0.269],
      [0.086, 0.22],
      [0.045, 0.216]
    ];
    const origin = new a.T.Matrix4().makeTranslation(0, 0, -0.098);
    const shape = new a.T.Shape(points.map(([x, y]) => new a.T.Vector2(s * x, y)));
    const body = new a.T.ExtrudeGeometry(shape, {
      depth: 0.117,
      bevelEnabled: true,
      bevelSize: 0.007,
      bevelThickness: 0.005,
      bevelSegments: 1
    });
    a.add(body, 'obsBronze', origin, true);
    const p: XYZ = [s * 0.276, cy - 0.018, -0.037],
      u: XYZ = [s, 0, 0];
    barrel(
      a,
      p,
      u,
      [
        [0, 0.056],
        [0.014, 0.067],
        [0.026, 0.068],
        [0.034, 0.044],
        [0.042, 0.041],
        [0.049, 0.062],
        [0.057, 0.062],
        [0.064, 0.049]
      ],
      'obsPaleBrass',
      16
    );
    a.rod([s * 0.346, cy - 0.044, -0.044], [s * 0.346, cy - 0.002, -0.034], 0.005, 'obsEbony', 0.005, 6);
  }
}

function bodyFinish(a: Builder) {
  const enamel = a.canvasMat(
    'aster-barrel',
    384,
    128,
    (c, w, h) => {
      const rng = random(47853),
        g = c.createLinearGradient(0, 0, w * 0.12, h);
      g.addColorStop(0, '#494668');
      g.addColorStop(0.21, '#333b61');
      g.addColorStop(0.48, '#3b4c70');
      g.addColorStop(0.7, '#25354f');
      g.addColorStop(1, '#495270');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 3900; i++) {
        c.fillStyle = i % 2 ? 'rgba(170,171,187,.1)' : 'rgba(12,19,38,.12)';
        c.fillRect(rng() * w, rng() * h, 1 + rng() * 0.9, 1);
      }
      for (let col = 0; col < 12; col++) {
        const x = ((col + 0.5) * w) / 12;
        c.strokeStyle = '#bc9b67';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(x, h * 0.23);
        c.bezierCurveTo(x + 2, h * 0.36, x + 11, h * 0.41, x + 12, h * 0.5);
        c.bezierCurveTo(x + 9, h * 0.59, x + 2, h * 0.65, x, h * 0.77);
        c.bezierCurveTo(x - 2, h * 0.64, x - 12, h * 0.55, x - 12, h * 0.5);
        c.bezierCurveTo(x - 9, h * 0.42, x - 2, h * 0.35, x, h * 0.23);
        c.stroke();
        c.fillStyle = '#e1bd82';
        c.beginPath();
        c.arc(x, h * 0.5, 2.1, 0, full);
        c.fill();
        for (const y of [0.1, 0.87]) {
          c.fillStyle = '#ac8e65';
          c.fillRect(x - 1.3, h * y, 2.6, 2.6);
        }
      }
    },
    { roughness: 0.48 }
  );
  enamel.userData.spec = 0.5;
  const interior = a.canvasMat(
    'aster-chamber',
    256,
    256,
    (c, w, h) => {
      const rng = random(69213),
        r = w / 2,
        g = c.createRadialGradient(w * 0.47, h * 0.41, 1, r, r, r);
      g.addColorStop(0, '#384865');
      g.addColorStop(0.5, '#2c3756');
      g.addColorStop(0.83, '#252b47');
      g.addColorStop(1, '#161e35');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 95; i++) {
        const x = rng() * w,
          y = rng() * h;
        c.fillStyle = i % 7 ? '#76758b' : '#baa68c';
        c.fillRect(x, y, rng() * 0.9 + 0.45, rng() * 0.9 + 0.45);
      }
      c.strokeStyle = 'rgba(164,155,165,.30)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(r, r, r * 0.94, 0, full);
      c.stroke();
      const mark = (angle: number, extent: number) => [
        r + (Math.cos(angle) * extent * r) / 0.287,
        r - (Math.sin(angle) * extent * r) / 0.287
      ];
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = sector(i);
        for (const [j, [angle, extent]] of [
          [a, 0.252],
          [a + 0.346, 0.153],
          [a + Math.PI / 6, 0.091],
          [a + Math.PI / 3 - 0.346, 0.153]
        ].entries()) {
          const [x, y] = mark(angle, extent);
          if (i === 0 && j === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
      }
      c.closePath();
      c.strokeStyle = 'rgba(12,17,31,.88)';
      c.lineWidth = 3.8;
      c.stroke();
      c.strokeStyle = 'rgba(221,192,147,.59)';
      c.lineWidth = 1.6;
      c.stroke();
    },
    { roughness: 0.31 }
  );
  interior.userData.glow = 0.45;
  interior.userData.spec = 0.27;
  for (const [name, col, glow] of [
    ['aster-honey', '#ffd478', 0.8],
    ['aster-butter', '#ffe6b3', 0.84],
    ['aster-ochre', '#cf9756', 0.62],
    ['aster-ruby', '#d66d78', 0.61],
    ['aster-claret', '#984459', 0.56],
    ['aster-azure', '#97bacd', 0.53],
    ['aster-blue', '#6684aa', 0.51],
    ['aster-silver', '#e4dbe4', 0.68]
  ] as const) {
    const mat = a.material(name, { color: col, roughness: 0.35, metalness: 0.09 });
    mat.userData.glow = glow;
    mat.userData.spec = 0.16;
  }
}

function tube(a: Builder) {
  const at: XYZ = [0, cy, 0];
  barrel(
    a,
    at,
    axis,
    [
      [-0.625, 0.005],
      [-0.625, 0.143],
      [-0.619, 0.165],
      [-0.606, 0.179],
      [-0.583, 0.175],
      [-0.575, 0.153],
      [-0.532, 0.153]
    ],
    'obsBronze',
    30
  );
  barrel(
    a,
    at,
    axis,
    [
      [-0.548, 0.153],
      [-0.516, 0.174],
      [-0.458, 0.174],
      [-0.421, 0.184],
      [-0.36, 0.184],
      [-0.332, 0.195],
      [-0.041, 0.223],
      [0.072, 0.239],
      [0.12, 0.244],
      [0.158, 0.252]
    ],
    'aster-barrel',
    36
  );
  barrel(
    a,
    at,
    axis,
    [
      [-0.562, 0.159],
      [-0.552, 0.17],
      [-0.52, 0.175],
      [-0.515, 0.17],
      [-0.512, 0.166]
    ],
    'obsPaleBrass',
    30
  );
  barrel(
    a,
    at,
    axis,
    [
      [-0.362, 0.183],
      [-0.358, 0.198],
      [-0.346, 0.203],
      [-0.333, 0.2],
      [-0.329, 0.194]
    ],
    'obsCopper',
    32
  );
  barrel(
    a,
    at,
    axis,
    [
      [-0.058, 0.224],
      [-0.05, 0.238],
      [-0.035, 0.242],
      [0.006, 0.244],
      [0.02, 0.242],
      [0.028, 0.234]
    ],
    'obsBronze',
    32
  );
  barrel(
    a,
    at,
    axis,
    [
      [0.119, 0.244],
      [0.134, 0.261],
      [0.153, 0.267],
      [0.165, 0.267],
      [0.175, 0.259],
      [0.218, 0.271],
      [0.254, 0.296],
      [0.296, 0.31],
      [0.332, 0.325],
      [0.347, 0.327]
    ],
    'obsEbony',
    36
  );
  barrel(
    a,
    at,
    axis,
    [
      [0.171, 0.256],
      [0.176, 0.268],
      [0.187, 0.271],
      [0.192, 0.264]
    ],
    'obsPaleBrass',
    36
  );
  barrel(
    a,
    at,
    axis,
    [
      [0.279, 0.3],
      [0.285, 0.313],
      [0.298, 0.316],
      [0.307, 0.311]
    ],
    'obsCopper',
    36
  );
  a.cyl(0, cy, front + 0.025, 0.303, 0.302, 0.025, 'obsEbony', 48, Math.PI / 2);
  a.mesh(new a.T.CircleGeometry(0.287, 60), 'aster-chamber', 0, cy, glass);
  for (let i = 0; i < 6; i++) {
    const ang = sector(i),
      p = (d: number, x: number): [number, number] => [
        Math.cos(ang) * d - Math.sin(ang) * x,
        cy + Math.sin(ang) * d + Math.cos(ang) * x
      ];
    panelShape(a, [p(0.257, 0), p(0.275, 0.016), p(0.28, 0), p(0.275, -0.016)], glass + 0.002, 'obsPaleBrass');
  }
  const hub: XYZ = [0, cy, glass + 0.007];
  a.cyl(...hub, 0.044, 0.044, 0.01, 'obsCopper', 12, Math.PI / 2);
  for (let i = 0; i < 6; i++)
    panelShape(
      a,
      [[0, cy], rayPoint(sector(i), 0.038), rayPoint(sector(i + 1), 0.038)],
      glass + 0.015,
      i % 2 ? 'aster-butter' : 'aster-ruby'
    );
  for (const s of [-1, 1]) {
    const a0 = 0.5 * Math.PI + 0.18 * s,
      a1 = 0.5 * Math.PI + 0.27 * s;
    a.rod([...rayPoint(a0, 0.322), 0.318], [...rayPoint(a1, 0.339), 0.343], 0.009, 'obsCopper', 0.007, 8);
  }
  panelShape(
    a,
    [
      [-0.021, cy + 0.362],
      [0.021, cy + 0.362],
      [0, cy + 0.333]
    ],
    0.36,
    'obsIvory'
  );
  a.rod([0, cy + 0.302, 0.308], [0, cy + 0.347, 0.327], 0.016, 'obsBronze', 0.017, 9);
  a.box(0, cy + 0.349, 0.343, 0.042, 0.03, 0.036, 'obsBronze');
}

function collar(a: Builder) {
  const at: XYZ = [0, cy, 0];
  barrel(
    a,
    at,
    axis,
    [
      [0.329, 0.312],
      [0.334, 0.335],
      [0.347, 0.348],
      [0.362, 0.345],
      [0.37, 0.33],
      [0.376, 0.326],
      [0.386, 0.328],
      [0.399, 0.341],
      [0.411, 0.342],
      [0.418, 0.336],
      [0.424, 0.302],
      [0.429, 0.291],
      [0.429, 0.286]
    ],
    'obsPaleBrass',
    48
  );
  barrel(
    a,
    at,
    axis,
    [
      [0.37, 0.33],
      [0.373, 0.337],
      [0.388, 0.337],
      [0.39, 0.332]
    ],
    'obsBronze',
    48
  );
  for (let i = 0; i < 24; i++) {
    const ang = (full * i) / 24;
    const edge = (r: number, t: number, z: number): XYZ => [...rayPoint(t, r), z];
    a.rod(edge(0.337, ang - 0.015, 0.366), edge(0.339, ang + 0.024, 0.396), 0.0062, 'obsCopper', 0.007, 7);
  }
  const mark = Math.PI * 0.5 - answer * detent;
  const [px, py] = rayPoint(mark, 0.31);
  a.cyl(px, py, 0.427, 0.022, 0.024, 0.014, 'obsCopperDark', 14, Math.PI / 2);
  a.ball(px, py, 0.438, 0.017, 0.017, 0.007, 'obsIvory', 10);
  for (const delta of [Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
    const [x, y] = rayPoint(mark + delta, 0.31);
    pin(a, x, y, 0.425, 0.009, 'obsCopperDark', 'obsEbony', delta);
  }
}

function wing(a: Builder, index: number, sign: number) {
  const theta = sector(index);
  const pos = (r: number, lateral: number): [number, number] => [
    r * Math.cos(theta) - sign * lateral * Math.sin(theta),
    cy + r * Math.sin(theta) + sign * lateral * Math.cos(theta)
  ];
  const z = glass + 0.007;
  const draw = (coords: [number, number][], mat: string, d = 0) =>
    panelShape(
      a,
      coords.map(([r, t]) => pos(r, t)),
      z + d,
      mat
    );
  draw(
    [
      [0.041, 0.001],
      [0.091, 0.002],
      [0.178, 0.001],
      [0.251, 0.002],
      [0.143, 0.057],
      [0.089, 0.037]
    ],
    'aster-ochre'
  );
  draw(
    [
      [0.071, 0.002],
      [0.239, 0.002],
      [0.143, 0.047],
      [0.089, 0.031]
    ],
    sign > 0 ? 'aster-honey' : 'aster-butter',
    0.0007
  );
  draw(
    [
      [0.1, 0.007],
      [0.216, 0.004],
      [0.142, 0.034]
    ],
    sign > 0 ? 'aster-butter' : 'aster-honey',
    0.0014
  );
  draw(
    [
      [0.043, 0.002],
      [0.1, 0.003],
      [0.087, 0.018],
      [0.067, 0.014]
    ],
    'aster-ruby',
    0.0015
  );
  draw(
    [
      [0.052, 0.033],
      [0.076, 0.033],
      [0.105, 0.046],
      [0.092, 0.072],
      [0.067, 0.07]
    ],
    sign > 0 ? 'aster-azure' : 'aster-blue',
    0.0011
  );
  draw(
    [
      [0.061, 0.041],
      [0.075, 0.038],
      [0.088, 0.048],
      [0.079, 0.059]
    ],
    'aster-azure',
    0.002
  );
  draw(
    [
      [0.164, 0.066],
      [0.192, 0.071],
      [0.207, 0.09],
      [0.176, 0.095]
    ],
    sign > 0 ? 'aster-ruby' : 'aster-claret',
    0.0013
  );
  draw(
    [
      [0.173, 0.074],
      [0.193, 0.077],
      [0.198, 0.083],
      [0.182, 0.083]
    ],
    'aster-ruby',
    0.0021
  );
}

export const kaleidoscope: HouseObject = {
  id: 'kaleidoscope',
  room: 'observatory',
  name: ['Калейдоскоп', 'Kaleidoscope'],
  goal: ['Поверните оправу и соберите звезду из шести лучей.', 'Turn the brass rim to form a six-pointed star.'],
  success: ['Шесть лучей сложились в звезду.', 'The six rays form a star.'],
  origin: [2.68, -2.52, 0.1],
  yaw: -1.38,
  look: [0, 0.44, 0.055],
  eye: [0.81, 0.82, 1.49],
  width: 1.23,
  height: 1.15,
  voice: 'glass',
  controls: [
    {
      id: 'collar',
      label: ['Латунная оправа', 'Brass rim'],
      min: 0,
      max: 5,
      start: 0,
      goal: answer,
      point: [0.236, cy + 0.236, 0.433],
      axis,
      step: detent,
      pivot: center,
      radius: 0.327,
      voice: 'wheel'
    }
  ],
  build(k: Craft) {
    const a = k.a;
    bodyFinish(a);
    k.part('support', () => dresser(a));
    k.part('base', () => {
      trunnions(a);
      tube(a);
    });
    k.part('collar', () => collar(a));
    k.part('counterclockwise', () => {
      for (let i = 0; i < 6; i++) wing(a, i, 1);
    });
    k.part('clockwise', () => {
      for (let i = 0; i < 6; i++) wing(a, i, -1);
    });
  },
  pose(p) {
    const deviation = (answer - p.shown('collar')) * split;
    p.turn('counterclockwise', center, axis, deviation);
    p.turn('clockwise', center, axis, -deviation);
  }
};
