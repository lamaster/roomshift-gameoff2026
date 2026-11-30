import { Matrix4, Vector3 } from 'three';
import type { Builder } from '../../src/geometry';
import { random } from '../../src/materials';
import type { Craft, HouseObject, XYZ } from '../../src/objects/types';

const gauge = 0.174,
  railSlope = 0.092,
  cartStart = -0.71,
  cartEnd = 0.7,
  wheel = 0.087;
const railHeight = (z: number) => 0.224 - railSlope * z;
const axles = [-0.142, 0.142];
const trackX = -0.105,
  handleOffset = 0.31;
const twoPi = 2 * Math.PI;

function parcelFinishes(a: Builder) {
  const shade = a.canvasMat('mailWrapping', 160, 115, (c, w, h) => {
    const rnd = random(6332),
      wash = c.createLinearGradient(0, 0, w, h);
    wash.addColorStop(0, '#daba8a');
    wash.addColorStop(0.46, '#ca9d6a');
    wash.addColorStop(1, '#b98b5c');
    c.fillStyle = wash;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      c.fillStyle = i % 3 ? 'rgba(99,65,47,.105)' : 'rgba(255,242,203,.21)';
      c.fillRect(rnd() * w, rnd() * h, 0.5 + rnd() * 2, 0.4 + rnd() * 0.6);
    }
    c.lineWidth = 1.1;
    c.strokeStyle = 'rgba(87,55,43,.29)';
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(w * 0.23, h * 0.52);
    c.lineTo(0, h);
    c.moveTo(w, 0);
    c.lineTo(w * 0.84, h * 0.5);
    c.lineTo(w, h);
    c.stroke();
  });
  shade.userData.spec = 0.08;
  a.canvasMat('mailParcelLabel', 160, 96, (c, w, h) => {
    c.fillStyle = '#d9cba5';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#aa967c';
    c.lineWidth = 1.3;
    c.strokeRect(3, 3, w - 6, h - 6);
    c.fillStyle = '#596477';
    c.fillRect(118, 8, 31, 34);
    c.strokeStyle = '#ccd1c9';
    c.strokeRect(121, 11, 25, 28);
    c.beginPath();
    c.moveTo(126, 30);
    c.lineTo(130, 21);
    c.quadraticCurveTo(132, 16, 136, 17);
    c.quadraticCurveTo(140, 18, 138, 22);
    c.lineTo(140, 24);
    c.lineTo(136, 26);
    c.lineTo(137, 30);
    c.stroke();
    c.strokeStyle = '#78614e';
    c.lineWidth = 1.6;
    for (let j = 0; j < 3; j++) {
      const y = 35 + 14 * j;
      c.beginPath();
      c.moveTo(14, y);
      for (let i = 0; i < (j === 1 ? 8 : 6); i++) {
        const x = 14 + i * 9;
        c.bezierCurveTo(x + 5, y - 7 - j, x + 4, y + 4, x + 9, y - 0.8);
      }
      c.stroke();
    }
    c.strokeStyle = 'rgba(104,71,60,.7)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(117, 40, 14, 0, twoPi);
    c.stroke();
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.moveTo(115, 38 + j * 4);
      c.bezierCurveTo(128, 33 + j * 4, 134, 45 + j * 4, 147, 39 + j * 4);
      c.stroke();
    }
  });
  a.material('mailTwine', { color: '#dfbd82', roughness: 0.86 });
}

function mouldedRail(a: Builder, x: number, start: number, end: number) {
  const z = (start + end) / 2,
    y = railHeight(z),
    length = (end - start) * Math.hypot(1, railSlope),
    tilt = Math.atan(railSlope);
  a.box(x, y - 0.053, z, 0.086, 0.015, length, 'post-iron', tilt);
  a.box(x, y - 0.034, z, 0.027, 0.035, length, 'post-rail', tilt);
  a.box(x, y - 0.01, z, 0.051, 0.02, length, 'post-bright', tilt);
}
function sleepers(a: Builder, tieXs: number, zeds: number[], width = 0.525) {
  for (const z of zeds) {
    const y = railHeight(z);
    a.box(tieXs, y - 0.095, z, width, 0.067, 0.08, 'woodgrain', Math.atan(railSlope));
    for (const side of [-1, 1]) {
      const x = tieXs + side * gauge;
      a.box(x, y - 0.063, z, 0.122, 0.011, 0.062, 'post-painted', Math.atan(railSlope));
      for (const d of [-0.049, 0.049]) a.cyl(x + d, y - 0.051, z, 0.011, 0.013, 0.013, 'post-bright', 6);
    }
  }
}
function section(a: Builder, x: number, begin: number, end: number, zeds: number[]) {
  sleepers(a, x, zeds);
  for (const dir of [-1, 1]) mouldedRail(a, x + dir * gauge, begin, end);
}
function counter(a: Builder) {
  const length = 2.32,
    top = -0.035,
    half = 0.52;
  for (const sign of [-1, 1]) {
    const x = sign * half;
    a.box(x, top - 0.05, 0, 0.115, 0.16, length, 'woodgrain');
    a.box(x, top - 0.137, 0, 0.124, 0.035, length + 0.014, 'walnut');
    for (const z of [-0.96, 0.96]) {
      a.lathe(
        x,
        -1.298,
        z,
        [
          [0.113, 0],
          [0.114, 0.036],
          [0.096, 0.057],
          [0.072, 0.133],
          [0.063, 0.23],
          [0.071, 0.69],
          [0.103, 0.716],
          [0.105, 0.762],
          [0.083, 0.801],
          [0.082, 1.17]
        ],
        'woodgrain',
        10
      );
      a.cyl(x, -1.265, z, 0.106, 0.128, 0.06, 'post-iron', 10);
      a.cyl(x, -0.48, z, 0.103, 0.1, 0.025, 'post-bright', 10);
    }
    a.box(x, -0.798, 0, 0.058, 0.075, 1.98, 'walnut');
    for (const z of [-0.67, 0.67])
      a.rod([x, -0.135, z], [x, -0.516, z + Math.sign(z) * 0.27], 0.027, 'post-painted', 0.03, 8);
  }
  for (const z of [-0.98, 0.98]) a.box(0, top - 0.044, z, 1.15, 0.124, 0.094, 'woodgrain');
  for (const [begin, end] of [
    [-1.13, -0.275],
    [0.27, 1.13]
  ]) {
    for (let j = 0; j < 5; j++)
      a.box(-0.388 + j * 0.195, top + 0.014, (begin + end) * 0.5, 0.183, 0.052, end - begin, 'woodgrain');
  }
  for (const z of [-0.245, 0.245]) {
    a.box(0.08, -0.029, z, 1.29, 0.095, 0.069, 'post-painted');
    a.rod([-0.55, 0.062, z], [0.74, 0.062, z], 0.032, 'post-rail', 0.032, 12);
    for (const x of [-0.53, 0.7]) {
      a.box(x, 0.042, z, 0.086, 0.105, 0.113, 'post-drain');
      a.cyl(x, 0.098, z, 0.02, 0.02, 0.01, 'post-bright', 6);
    }
  }
  for (const z of [-0.84, -0.405, 0.51, 0.9]) {
    for (const x of [trackX - gauge, trackX + gauge]) {
      const topY = railHeight(z) - 0.123;
      a.box(x, topY * 0.5 + 0.006, z, 0.061, topY - 0.005, 0.074, 'post-painted');
    }
  }
}

function pigeonholeFeed(a: Builder) {
  const mouth = -2.84,
    delivery = -1.03;
  const edge = (z: number, side: number, raise = 0): XYZ => {
    const u = (delivery - z) / (delivery - mouth),
      width = 0.227 - 0.07 * u;
    return [trackX + 0.122 * u * u + side * width, 0.5 - 0.155 * (z + 1.04) + raise, z];
  };
  const stations = [mouth, -2.48, -2.05, -1.62, delivery];
  for (const side of [-1, 1]) {
    for (let i = 1; i < stations.length; i++) {
      const last = stations[i - 1],
        next = stations[i];
      a.rod(edge(last, side), edge(next, side), 0.04, 'post-painted', 0.04, 10);
      a.rod(edge(last, side, 0.052), edge(next, side, 0.052), 0.019, 'post-bright', 0.019, 8);
    }
    for (const z of [-2.72, -1.68, -1.1]) {
      const [x, y] = edge(z, side);
      a.box(x, y - 0.05, z, 0.084, 0.066, 0.084, 'post-drain');
      if (z > -2) a.rod([x, y - 0.055, z], [x, -0.045, -1.04], 0.026, 'post-painted', 0.031, 9);
    }
  }
  for (const z of [-2.79, -2.6, -2.39, -2.18, -1.97, -1.76, -1.55, -1.34, -1.11])
    a.rod(edge(z, -0.97), edge(z, 0.97), 0.042, 'post-rail', 0.042, 10);
}

function rollingStock(a: Builder, face: Craft['face']) {
  const x = trackX,
    z = cartStart,
    h = railHeight(z) + 0.168;
  a.box(x, h, z, 0.452, 0.069, 0.483, 'post-claret', Math.atan(railSlope));
  a.box(x, h + 0.042, z, 0.475, 0.034, 0.493, 'oak', Math.atan(railSlope));
  for (const side of [-1, 1]) {
    a.box(x + side * 0.222, h + 0.07, z, 0.032, 0.065, 0.473, 'post-claret', Math.atan(railSlope));
    a.box(x, h + 0.07, z + side * 0.226, 0.424, 0.073, 0.03, 'post-claret', Math.atan(railSlope));
    for (const iz of [-1, 1])
      a.cyl(x + side * 0.215, h + 0.111, z + iz * 0.211, 0.018, 0.02, 0.012, 'post-bright', 7);
  }
  const paperY = h + 0.22;
  a.box(x, paperY, z, 0.403, 0.271, 0.365, 'mailWrapping');
  const y0 = paperY - 0.132,
    y1 = paperY + 0.139;
  for (const side of [-1, 1]) {
    a.rod([x - 0.202, y1, z + side * 0.07], [x + 0.202, y1, z + side * 0.07], 0.006, 'mailTwine', 0.006, 6);
    for (const xx of [x - 0.204, x + 0.204])
      a.rod([xx, y0, z + side * 0.07], [xx, y1, z + side * 0.07], 0.006, 'mailTwine', 0.006, 6);
    a.rod([x + 0.019, y0, z + side * 0.185], [x + 0.019, y1, z + side * 0.185], 0.007, 'mailTwine', 0.007, 6);
  }
  a.rod([x + 0.019, y1, z - 0.183], [x + 0.019, y1, z + 0.183], 0.007, 'mailTwine', 0.007, 6);
  face([x - 0.09, y1 + 0.001, z - 0.048], 0.159, 0.1, 'mailParcelLabel', [-Math.PI / 2, 0, -0.12]);
  face([x - 0.084, paperY - 0.011, z + 0.1835], 0.168, 0.091, 'mailParcelLabel', [0, 0, -0.055]);
  a.cyl(x + 0.021, y1 + 0.009, z + 0.071, 0.026, 0.03, 0.013, 'post-leather', 9);
  for (const k of [-1, 1]) {
    const path: XYZ[] = [
      [x + 0.021, y1 + 0.016, z + 0.071],
      [x + 0.021 + k * 0.042, y1 + 0.025, z + 0.1],
      [x + 0.021 + k * 0.061, y1 + 0.029, z + 0.084],
      [x + 0.021 + k * 0.049, y1 + 0.025, z + 0.069],
      [x + 0.021, y1 + 0.016, z + 0.071]
    ];
    for (let j = 1; j < path.length; j++) a.rod(path[j - 1], path[j], 0.005, 'mailTwine', 0.005, 6);
  }
}

function trucks(a: Builder, along: number) {
  const z = cartStart + along,
    h = railHeight(z) + wheel;
  a.rod([trackX - 0.218, h, z], [trackX + 0.218, h, z], 0.024, 'post-iron', 0.024, 12);
  for (const side of [-1, 1]) {
    const x = trackX + side * gauge;
    a.torus(x, h, z, wheel * 0.81, 0.016, 'post-rail', 0, Math.PI / 2);
    a.torus(x - side * 0.018, h, z, wheel * 0.9, 0.013, 'post-iron', 0, Math.PI / 2);
    for (let j = 0; j < 6; j++) {
      const t = (j * twoPi) / 6,
        y = Math.sin(t),
        u = Math.cos(t);
      a.rod(
        [x, h + y * 0.027, z + u * 0.027],
        [x, h + y * wheel * 0.83, z + u * wheel * 0.83],
        0.01,
        'post-claret',
        0.008,
        6
      );
    }
    a.cyl(x, h, z, 0.029, 0.029, 0.068, 'post-bright', 10, 0, 0, Math.PI / 2);
    a.cyl(x + side * 0.037, h, z, 0.017, 0.017, 0.011, 'post-iron', 6, 0, 0, Math.PI / 2);
  }
}

const movement = new Matrix4(),
  turning = new Matrix4(),
  center = new Vector3();
const brakePivot: XYZ = [trackX, 0.218, -0.414],
  bufferPivot: XYZ = [trackX, 0.115, 0.986];
export const railway: HouseObject = {
  id: 'railway',
  room: 'post',
  latches: true,
  name: ['Почтовая тележка', 'Parcel trolley'],
  goal: [
    'Подвиньте среднюю секцию к рельсам, чтобы отправить посылку.',
    'Slide the middle track into line to send the parcel.'
  ],
  success: ['Посылка у приёмного упора.', 'The parcel has reached the receiving stop.'],
  origin: [-3.31, -3.49, -1.21],
  look: [0.016, 0.29, -0.028],
  eye: [1.48, 1.53, 1.84],
  width: 2.44,
  height: 1.8,
  voice: 'wheel',
  controls: [
    {
      id: 'bridge',
      label: ['Секция рельсов', 'Sliding track'],
      point: [trackX + 0.52 + handleOffset, 0.31, -0.016],
      min: 0,
      max: 2,
      start: 2,
      goal: 0,
      step: 0.26,
      axis: [1, 0, 0],
      voice: 'wheel',
      radius: 0.18
    }
  ],
  build({ a, part, face }) {
    parcelFinishes(a);
    part('support', () => {
      counter(a);
      pigeonholeFeed(a);
    });
    part('base', () => {
      section(a, trackX, -1.075, -0.282, [-0.996, -0.79, -0.55, -0.369]);
      section(a, trackX, 0.282, 1.052, [0.368, 0.557, 0.772, 0.966]);
      for (const x of [trackX - 0.25, trackX + 0.25]) {
        a.box(x, 0.099, 1.055, 0.102, 0.181, 0.135, 'post-iron');
        a.cyl(x, 0.201, 1.054, 0.032, 0.034, 0.026, 'post-bright', 8);
        a.box(x, 0.164, -0.414, 0.069, 0.088, 0.078, 'post-drain');
      }
      a.rod(
        [trackX - 0.255, brakePivot[1], brakePivot[2]],
        [trackX + 0.253, brakePivot[1], brakePivot[2]],
        0.018,
        'post-rail',
        0.018,
        9
      );
    });
    part('bridge', () => {
      const x = trackX + 0.52;
      for (const z of [-0.234, 0.234]) {
        a.box(x, 0.104, z, 0.56, 0.082, 0.095, 'post-claret');
        a.rod([x - 0.255, 0.061, z], [x - 0.15, 0.061, z], 0.052, 'post-copper', 0.052, 10);
        a.rod([x + 0.15, 0.061, z], [x + 0.255, 0.061, z], 0.052, 'post-copper', 0.052, 10);
      }
      a.box(x, railHeight(0) - 0.116, 0, 0.528, 0.061, 0.546, 'post-claret', Math.atan(railSlope));
      section(a, x, -0.279, 0.279, [-0.211, 0.019, 0.211]);
      const handleY = 0.271,
        grip = x + handleOffset;
      a.box(x + 0.295, railHeight(0) - 0.066, 0, 0.165, 0.039, 0.246, 'post-claret', Math.atan(railSlope));
      for (const z of [-0.08, 0.08]) {
        a.cyl(grip, railHeight(z) - 0.034, z, 0.049, 0.058, 0.034, 'post-copper', 12);
        a.rod([grip, railHeight(z) - 0.024, z], [grip, handleY + 0.045, z], 0.026, 'post-bright', 0.023, 10);
      }
      a.rod([grip, handleY + 0.045, -0.084], [grip, handleY + 0.045, 0.084], 0.033, 'post-bright', 0.033, 12);
      a.rod([grip, handleY + 0.045, -0.056], [grip, handleY + 0.045, 0.056], 0.033, 'post-leather', 0.033, 12);
    });
    part('cart', () => rollingStock(a, face));
    for (let i = 0; i < 2; i++) part('axle' + i, () => trucks(a, axles[i]));
    part('brake', () => {
      const z = brakePivot[2],
        y = brakePivot[1];
      for (const x of [trackX - 0.121, trackX + 0.121])
        a.rod([x, y, z], [x, y + 0.123, z + 0.021], 0.022, 'post-drain', 0.025, 8);
      a.box(trackX, y + 0.118, z + 0.014, 0.319, 0.051, 0.052, 'post-leather');
    });
    part('buffer', () => {
      const z = bufferPivot[2],
        y = bufferPivot[1];
      for (const x of [trackX - 0.188, trackX + 0.188])
        a.rod([x, y, z], [x, y + 0.176, z - 0.041], 0.032, 'post-iron', 0.035, 9);
      a.box(trackX, y + 0.143, z - 0.035, 0.481, 0.086, 0.058, 'post-leather');
      for (const x of [trackX - 0.194, trackX + 0.194])
        a.cyl(x, y + 0.142, z - 0.07, 0.018, 0.018, 0.012, 'post-bright', 8, Math.PI / 2);
    });
  },
  pose(p) {
    const arrival = Math.min(1, Math.max(0, (p.done - 0.13) / 0.78));
    const t = arrival * arrival * (2 - arrival),
      dz = (cartEnd - cartStart) * t;
    p.shift('cart', 0, -railSlope * dz, dz);
    for (let i = 0; i < 2; i++) {
      const z = cartStart + axles[i];
      center.set(trackX, railHeight(z) + wheel, z);
      movement
        .makeTranslation(0, -railSlope * dz, dz)
        .multiply(turning.makeTranslation(center.x, center.y, center.z));
      movement
        .multiply(turning.makeRotationX(dz / wheel))
        .multiply(turning.makeTranslation(-center.x, -center.y, -center.z));
      p.matrix('axle' + i, movement);
    }
    p.turn('brake', brakePivot, [1, 0, 0], Math.min(1, p.done / 0.17) * 1.53);
    const contact = Math.max(0, (p.done - 0.89) / 0.11);
    p.turn('buffer', bufferPivot, [1, 0, 0], 0.14 * Math.sin(contact * Math.PI * 0.63));
  }
};
