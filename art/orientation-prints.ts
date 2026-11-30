import { random } from '../src/materials';
import { ellipse, patch, stroke, tau, type Brush, type Point2 } from './era-craft';

function paperGrain(c: Brush, width: number, height: number, seed: number) {
  const noise = random(seed);
  for (let i = 0; i < (width * height) / 16; i++) {
    c.fillStyle = noise() < 0.52 ? 'rgba(38,23,27,.12)' : 'rgba(255,242,208,.18)';
    c.fillRect(noise() * width, noise() * height, 1 + noise() * 2, 1);
  }
}

const westernLand: Point2[][] = [
  [
    [-0.96, -0.53],
    [-0.65, -0.76],
    [-0.31, -0.7],
    [-0.18, -0.83],
    [0.03, -0.77],
    [0.16, -0.6],
    [0.3, -0.61],
    [0.52, -0.46],
    [0.34, -0.31],
    [0.19, -0.31],
    [0.03, -0.12],
    [-0.09, -0.12],
    [-0.1, 0.02],
    [0.08, 0.13],
    [0.11, 0.22],
    [-0.08, 0.15],
    [-0.27, -0.02],
    [-0.37, -0.2],
    [-0.5, -0.26],
    [-0.6, -0.49],
    [-0.78, -0.49]
  ],
  [
    [0.08, 0.18],
    [0.24, 0.13],
    [0.44, 0.23],
    [0.52, 0.29],
    [0.67, 0.33],
    [0.61, 0.51],
    [0.45, 0.62],
    [0.35, 0.8],
    [0.25, 0.89],
    [0.19, 0.77],
    [0.16, 0.53],
    [0.03, 0.32]
  ],
  [
    [0.43, -0.84],
    [0.63, -0.91],
    [0.77, -0.79],
    [0.65, -0.61],
    [0.49, -0.55],
    [0.43, -0.66]
  ],
  [
    [0.08, -0.02],
    [0.19, -0.05],
    [0.28, 0.02],
    [0.2, 0.04]
  ]
];
const easternLand: Point2[][] = [
  [
    [-0.75, -0.44],
    [-0.65, -0.5],
    [-0.61, -0.63],
    [-0.46, -0.58],
    [-0.41, -0.69],
    [-0.2, -0.72],
    [-0.18, -0.63],
    [0.04, -0.73],
    [0.33, -0.61],
    [0.54, -0.69],
    [0.8, -0.56],
    [0.98, -0.43],
    [0.83, -0.26],
    [0.67, -0.23],
    [0.6, -0.05],
    [0.43, -0.13],
    [0.34, -0.02],
    [0.37, 0.1],
    [0.26, 0.18],
    [0.09, -0.06],
    [-0.04, -0.04],
    [-0.13, 0.14],
    [-0.23, 0.02],
    [-0.32, -0.16],
    [-0.46, -0.12],
    [-0.48, -0.29],
    [-0.61, -0.25],
    [-0.62, -0.35],
    [-0.75, -0.32]
  ],
  [
    [-0.73, -0.2],
    [-0.53, -0.24],
    [-0.36, -0.16],
    [-0.26, -0.16],
    [-0.16, 0.01],
    [-0.2, 0.15],
    [-0.09, 0.14],
    [-0.23, 0.31],
    [-0.28, 0.51],
    [-0.42, 0.69],
    [-0.51, 0.65],
    [-0.57, 0.45],
    [-0.64, 0.33],
    [-0.67, 0.15],
    [-0.81, 0.06],
    [-0.85, -0.07]
  ],
  [
    [0.39, 0.47],
    [0.55, 0.42],
    [0.69, 0.44],
    [0.75, 0.37],
    [0.84, 0.58],
    [0.73, 0.71],
    [0.56, 0.68],
    [0.46, 0.73],
    [0.35, 0.64]
  ],
  [
    [-0.2, 0.48],
    [-0.14, 0.39],
    [-0.14, 0.53],
    [-0.21, 0.59]
  ],
  [
    [0.35, 0.21],
    [0.48, 0.23],
    [0.61, 0.29],
    [0.49, 0.3]
  ],
  [
    [0.82, 0.7],
    [0.89, 0.66],
    [0.87, 0.81],
    [0.78, 0.88]
  ]
];

function hemisphere(c: Brush, x: number, land: Point2[][]) {
  c.save();
  c.translate(x, 109);
  c.scale(78, 78);
  ellipse(c, 0, 0, 1.07, 1.07, '#775746');
  ellipse(c, 0, 0, 1.035, 1.035, '#dac193');
  ellipse(c, 0, 0, 1, 1, '#63687a');
  c.beginPath();
  c.arc(0, 0, 1, 0, tau);
  c.clip();
  const inks = ['#d4b98e', '#c59e77', '#ddc9a3', '#c2a788'];
  land.forEach((outline, i) => {
    patch(c, outline, inks[i % inks.length]);
    stroke(c, [...outline, outline[0]], '#584940', 0.014);
  });
  c.lineWidth = 0.01;
  c.strokeStyle = 'rgba(230,211,175,.49)';
  for (const radius of [0.26, 0.55, 0.82]) {
    c.beginPath();
    c.ellipse(0, 0, radius, 1, 0, 0, tau);
    c.stroke();
  }
  for (const v of [-0.68, -0.34, 0, 0.34, 0.68]) {
    c.beginPath();
    c.moveTo(-1, v);
    c.quadraticCurveTo(0, v + 0.15 * (v + 0.22), 1, v);
    c.stroke();
  }
  c.restore();
}

export function atlasPlate(c: Brush, width: number, height: number) {
  c.fillStyle = '#bf9c72';
  c.fillRect(0, 0, width, height);
  const wash = c.createLinearGradient(0, 0, width, height);
  wash.addColorStop(0, '#d7c09a');
  wash.addColorStop(0.36, '#e7d2a8');
  wash.addColorStop(0.82, '#c4ac85');
  wash.addColorStop(1, '#bc9971');
  c.fillStyle = wash;
  c.fillRect(4, 4, width - 8, height - 8);
  c.strokeStyle = '#75583e';
  c.lineWidth = 2;
  c.strokeRect(9, 8, width - 18, height - 16);
  hemisphere(c, 114, westernLand);
  hemisphere(c, 300, easternLand);
  const compass = (x: number, y: number, r: number) => {
    for (let i = 0; i < 8; i++) {
      const q = (i * Math.PI) / 4 - Math.PI / 2,
        arm = i % 2 ? r * 0.54 : r,
        tip: Point2 = [x + Math.cos(q) * arm, y + Math.sin(q) * arm];
      patch(
        c,
        [[x, y], [x + Math.cos(q - 0.64) * r * 0.24, y + Math.sin(q - 0.64) * r * 0.24], tip],
        i % 2 ? '#91654c' : '#6b4c41'
      );
      patch(c, [[x, y], tip, [x + Math.cos(q + 0.64) * r * 0.24, y + Math.sin(q + 0.64) * r * 0.24]], '#b58c64');
    }
  };
  compass(207, 42, 20);
  compass(206, 177, 13);
  for (const sign of [-1, 1]) {
    const x = sign < 0 ? 19 : width - 19;
    stroke(
      c,
      [
        [x, 33],
        [x, 19],
        [x - sign * 20, 19]
      ],
      '#947353',
      2
    );
    stroke(
      c,
      [
        [x, height - 33],
        [x, height - 19],
        [x - sign * 20, height - 19]
      ],
      '#947353',
      2
    );
  }
  paperGrain(c, width, height, 1934);
}

export function postPavement(c: Brush, width: number, height: number) {
  c.fillStyle = '#403d48';
  c.fillRect(0, 0, width, height);
  const frame = (inset: number, ink: string) => {
    const x = inset,
      y = inset,
      w = width - x,
      h = height - y,
      n = 38 - inset * 0.41;
    patch(
      c,
      [
        [x + n, y],
        [w - n, y],
        [w, y + n],
        [w, h - n],
        [w - n, h],
        [x + n, h],
        [x, h - n],
        [x, y + n]
      ],
      ink
    );
  };
  frame(4, '#a28767');
  frame(10, '#783f43');
  frame(17, '#c4a577');
  frame(21, '#4c4e60');
  c.save();
  c.translate(width * 0.48, height * 0.51);
  c.rotate(-0.23);
  const feathers: Point2[][] = [
    [
      [-19, 27],
      [-51, 4],
      [-80, -50],
      [-81, -86],
      [-63, -58],
      [-35, -32]
    ],
    [
      [-14, 24],
      [-41, -15],
      [-59, -94],
      [-51, -120],
      [-39, -85],
      [-17, -39]
    ],
    [
      [-4, 20],
      [-19, -32],
      [-16, -94],
      [-1, -133],
      [4, -88],
      [12, -32]
    ],
    [
      [4, 23],
      [9, -26],
      [31, -83],
      [52, -102],
      [39, -58],
      [22, -16]
    ]
  ];
  feathers.forEach((pts, i) => {
    patch(c, pts, ['#d9c7a1', '#c8af84', '#e3d1aa', '#cfb991'][i]);
    stroke(c, [...pts, pts[0]], '#867059', 2);
  });
  const envelope: Point2[] = [
    [-58, -8],
    [41, -20],
    [70, 48],
    [-38, 65]
  ];
  patch(c, envelope, '#e0c594');
  stroke(c, [...envelope, envelope[0]], '#633b41', 5);
  stroke(c, [envelope[3], [-4, 20], envelope[2]], '#a2785e', 4);
  stroke(c, [envelope[0], [0.5, 26], envelope[1]], '#795249', 5);
  ellipse(c, 1, 24, 13, 12, '#a45748');
  ellipse(c, 2, 23, 8, 8, '#77383d');
  stroke(
    c,
    [
      [-5, 25],
      [0, 20],
      [6, 23]
    ],
    '#c68162',
    2.6
  );
  c.restore();
  for (const [x, y, orientation] of [
    [width / 2, 42, 0],
    [width / 2, height - 42, Math.PI]
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(orientation);
    patch(
      c,
      [
        [-18, 0],
        [0, -7],
        [18, 0],
        [0, 7]
      ],
      '#bba681'
    );
    c.restore();
  }
  paperGrain(c, width, height, 794);
  c.strokeStyle = 'rgba(46,38,46,.26)';
  c.lineWidth = 0.85;
  const step = 7.8;
  for (let j = 0; j < height / step; j++) {
    const y = j * step;
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(width, y);
    for (let x = j % 2 ? step * 0.5 : 0; x <= width; x += step) {
      c.moveTo(x, y);
      c.lineTo(x, y + step);
    }
    c.stroke();
  }
}

export function treadPlate(c: Brush, width: number, height: number) {
  const wash = c.createLinearGradient(0, height, width, 0);
  wash.addColorStop(0, '#4e515b');
  wash.addColorStop(0.4, '#696b70');
  wash.addColorStop(0.67, '#575b63');
  wash.addColorStop(1, '#777271');
  c.fillStyle = wash;
  c.fillRect(0, 0, width, height);
  const inset = (i: number, ink: string, line: number) => {
    const w = width - i,
      h = height - i;
    stroke(
      c,
      [
        [i + 16, i],
        [w - 22, i],
        [w, i + 22],
        [w, h - 20],
        [w - 24, h],
        [i + 16, h],
        [i, h - 16],
        [i, i + 16],
        [i + 16, i]
      ],
      ink,
      line
    );
  };
  inset(4, '#373940', 4);
  inset(8, '#968579', 2);
  inset(19, '#40434b', 2);
  c.save();
  c.beginPath();
  c.rect(25, 25, width - 50, height - 50);
  c.clip();
  for (let j = 0; j < height / 12; j++)
    for (let i = 0; i < width / 20; i++) {
      const x = i * 21 + (j % 2 ? 12 : 2),
        y = j * 13,
        slant = (i + j) % 2 ? 1 : -1;
      const shape: Point2[] = [
        [x - 6, y + 3 * slant],
        [x - 2, y],
        [x + 6, y - 3 * slant],
        [x + 3, y],
        [x - 6, y + 3 * slant]
      ];
      stroke(c, shape, '#4a4a52', 3.2);
      stroke(
        c,
        [
          [x - 5, y + 3 * slant - 1],
          [x + 5, y - 3 * slant - 1]
        ],
        '#919092',
        1.5
      );
    }
  c.restore();
  paperGrain(c, width, height, 2754);
}
