import type { Builder } from '../../src/geometry';
import type {
  Control,
  HouseObject,
  InstrumentHandle,
  Pose,
  ReadControl,
  Words,
  XYZ
} from '../../src/objects/types';
import { finish, ribbon, solid } from '../era-craft';
import { bookFront, bookHeight, bookWidth, folio, prepareBindings, specimen } from './library-bindings';
import {
  canRemove,
  familyCount,
  folioIds,
  initialSeats,
  nextShelving,
  rowDepth,
  shelfCount,
  transferBook,
  validShelving,
  volumesPerSet
} from './shelf-order';
import { buildKeepsake, keepsakeLift, liftX, loadingY, presentedKey, readingLamp } from './library-keepsake';

const bronze = 'libraryBronze',
  gold = 'libraryGold',
  steel = 'librarySteel',
  shadow = 'libraryShadow';
const front = bookFront + 0.028,
  weightX = 0.627,
  pulleyX = (liftX + weightX) / 2,
  pulleyY = 3.159,
  wheelRadius = (liftX - weightX) / 2;
const slotX = (column: number) => -0.626 + column * (bookWidth + 0.006);
const shelfPitch = 0.558;
const rowY = (row: number) => loadingY + (shelfCount - row - 1) * shelfPitch;
const seatX = (seat: number) => slotX(seat % 3),
  seatY = (seat: number) => rowY(Math.floor(seat / 3));
const seatPoint = (seat: number): XYZ => [seatX(seat), seatY(seat), front];
const restY = loadingY;
const bookLabels: Words[] = [
  ['Цапля', 'Heron'],
  ['Гербарий', 'Herbarium'],
  ['Корабль', 'Ship'],
  ['Лунная моль', 'Luna moth']
];
const readSeats = (read: ReadControl) => folioIds.map(read);
const volumes: Control[] = folioIds.map((id, book) => {
  const series = bookLabels[Math.floor(book / 3)];
  return {
    id,
    label: [series[0] + ' · том ' + ((book % 3) + 1), series[1] + ' · volume ' + ((book % 3) + 1)],
    point: seatPoint(book),
    min: 0,
    max: shelfCount * volumesPerSet - 1,
    start: initialSeats[book],
    goal: book,
    axis: [1, 0, 0],
    step: 0,
    voice: 'wood'
  };
});
const handles: InstrumentHandle[] = volumes.map((book, index) => ({
  id: book.id,
  label: book.label,
  kind: 'drop',
  planeNormal: [0, 0, 1],
  point: (read) => seatPoint(read(book.id)),
  available: (read) => canRemove(readSeats(read), index),
  acceptsDrop: ([x, y], [firstSlot, shelfY]) =>
    Math.abs(y - shelfY) < shelfPitch / 2 &&
    x >= firstSlot - bookWidth / 2 &&
    x <= slotX(volumesPerSet - 1) + bookWidth / 2,
  targets: (read) => {
    const seats = readSeats(read);
    if (!canRemove(seats, index)) return [];
    const from = Math.floor(seats[index] / 3);
    return Array.from({ length: shelfCount }, (_, row) => row).flatMap((row) => {
      const depth = rowDepth(seats, row);
      return row === from || depth === 3 ? [] : [{ value: row, point: seatPoint(row * 3 + depth) }];
    });
  }
}));

function surfaces(a: Builder) {
  finish(a, bronze, '#97704e', 0.54, 0.51, 0.07);
  finish(a, gold, '#dfb77b', 0.6, 0.37, 0.16);
  finish(a, steel, '#637189', 0.41, 0.51, 0.06);
  finish(a, shadow, '#302738', 0.09, 0.77, 0.035);
  finish(a, 'libraryBack', '#3c363f', 0.12, 0.71, 0.065);
  finish(a, 'libraryThread', '#cdab7e', 0.17, 0.58, 0.06);
  finish(a, 'librarySignal', '#f6d69a', 0.34, 0.44, 0.4);
  const v = a.canvasMat(
    'libraryPageEdges',
    130,
    112,
    (c, w, h) => {
      c.fillStyle = '#c9ad83';
      c.fillRect(0, 0, w, h);
      for (let i = 1; i < h; i += 2) {
        c.fillStyle = i % 5 === 0 ? '#866a53' : '#a98e73';
        c.fillRect(0, i, w, 0.7);
      }
      c.fillStyle = '#dec9a4';
      c.fillRect(0, 0, w, 3);
    },
    { roughness: 0.91 }
  );
  v.userData.glow = 0.064;
  prepareBindings(a);
}

function pillar(a: Builder, x: number) {
  a.box(x, 1.7, 0.048, 0.143, 3.18, 0.53, 'woodgrain');
  a.box(x, 1.75, 0.336, 0.11, 2.7, 0.077, 'walnut');
  for (const dx of [-0.034, 0.034]) a.box(x + dx, 1.76, 0.379, 0.014, 2.54, 0.02, bronze);
  for (const [y, w, h] of [
    [0.14, 0.24, 0.16],
    [0.247, 0.2, 0.061],
    [0.321, 0.164, 0.072],
    [3.044, 0.173, 0.081],
    [3.11, 0.221, 0.053],
    [3.187, 0.256, 0.081]
  ]) {
    a.box(x, y, 0.137, w, h, 0.46 + w * 0.5, 'woodgrain');
  }
}

function bayBoard(a: Builder, row: number) {
  const y = rowY(row),
    floor = y - bookHeight / 2 - 0.031;
  a.box(-0.444, y, -0.067, 2.14, 0.535, 0.047, 'libraryBack');
  a.box(-0.481, floor, 0.199, 2.17, 0.056, 0.594, 'woodgrain');
  a.box(-0.488, floor + 0.003, 0.508, 2.156, 0.036, 0.034, bronze);
  a.box(-1.151, y, 0.121, 0.608, 0.489, 0.438, 'woodgrain');
  if (row < familyCount) specimen(a, row, -1.155, y);
  else {
    a.box(-1.155, y, 0.39, 0.47, 0.289, 0.039, shadow);
    for (const dx of [-0.145, 0, 0.145]) {
      a.box(-1.155 + dx, y - 0.018, 0.419, 0.082, 0.104, 0.015, bronze);
      a.box(-1.155 + dx, y - 0.009, 0.429, 0.061, 0.082, 0.009, shadow);
    }
    a.box(-1.155, y - 0.098, 0.431, 0.373, 0.013, 0.019, gold);
  }
  for (let slot = 0; slot < 3; slot++) {
    const x = slotX(slot);
    a.box(x, floor + 0.035, 0.18, bookWidth - 0.038, 0.015, 0.44, 'libraryBack');
    for (const s of [-1, 1]) a.box(x + s * (bookWidth / 2 - 0.048), y + 0.007, -0.03, 0.013, 0.433, 0.019, bronze);
    a.box(x, y - 0.189, -0.029, bookWidth - 0.08, 0.012, 0.02, bronze);
  }
  for (const z of [0.105, 0.372]) {
    a.rod([0.413, floor + 0.02, z], [0.943, floor + 0.02, z], 0.018, bronze, 0.018, 8);
  }
  for (const x of [0.493, 0.611, 0.73, 0.849])
    a.rod([x, floor + 0.039, 0.09], [x, floor + 0.039, 0.391], 0.021, steel, 0.021, 10);
  a.box(0.7, floor - 0.018, 0.254, 0.527, 0.028, 0.338, 'walnut');
}

function crown(a: Builder) {
  const shape: [number, number][] = [
    [-1.607, 3.103],
    [-1.607, 3.235],
    [-1.35, 3.275],
    [-1.03, 3.269],
    [-0.75, 3.326],
    [-0.52, 3.38],
    [-0.33, 3.415],
    [-0.098, 3.4],
    [0.155, 3.338],
    [0.439, 3.27],
    [0.623, 3.254],
    [0.632, 3.103]
  ];
  solid(a, shape, -0.135, 0.492, 'woodgrain');
  ribbon(
    a,
    shape.slice(1, -1).map(([x, y]): XYZ => [x, y + 0.007, 0.374]),
    0.021,
    bronze,
    8
  );
  a.box(-0.47, 3.1, 0.187, 2.3, 0.078, 0.543, 'walnut');
  a.box(-0.47, 3.075, 0.458, 2.32, 0.026, 0.027, gold);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = -0.37 + side * (0.143 + 0.139 * i),
        y = 3.238 - 0.017 * i;
      a.ball(x, y, 0.373, 0.079, 0.015, 0.015, bronze, 8);
      a.rod([x, y, 0.371], [x + 0.083 * side, y + 0.031, 0.372], 0.009, gold, 0.006, 6);
    }
  }
  a.torus(-0.37, 3.252, 0.377, 0.062, 0.011, gold);
  a.ball(-0.37, 3.252, 0.388, 0.034, 0.042, 0.016, bronze, 9);
}

function mainCabinet(a: Builder) {
  a.box(0, 1.671, -0.17, 3.34, 3.285, 0.15, 'woodgrain');
  for (const x of [-1.62, 1.62]) pillar(a, x);
  for (const [y, h, d, w] of [
    [0.047, 0.09, 0.731, 3.43],
    [0.103, 0.032, 0.691, 3.377],
    [0.261, 0.047, 0.624, 3.35]
  ]) {
    a.box(0, y, 0.151, w, h, d, 'woodgrain');
  }
  a.box(0, 0.179, 0.115, 3.18, 0.125, 0.416, 'walnut');
  for (let row = 0; row < shelfCount; row++) bayBoard(a, row);
  crown(a);
  for (const x of [0.887, 1.476]) {
    a.rod([x, 0.381, 0.042], [x, 3.018, 0.042], 0.028, steel, 0.028, 10);
    for (const y of [0.447, 2.973]) {
      a.box(x, y, 0.016, 0.11, 0.103, 0.133, bronze);
      a.cyl(x, y, 0.087, 0.025, 0.025, 0.015, gold, 8, Math.PI / 2);
    }
  }
  a.box(1.193, 3.119, -0.01, 0.847, 0.316, 0.124, shadow);
  a.box(1.199, 3.239, 0.007, 0.882, 0.051, 0.175, 'woodgrain');
  a.rod([0.851, 3.09, 0.087], [1.474, 3.09, 0.087], 0.035, bronze, 0.035);
  a.cyl(pulleyX, pulleyY, 0.104, wheelRadius + 0.004, wheelRadius + 0.004, 0.064, bronze, 18, Math.PI / 2);
  a.cyl(pulleyX, pulleyY, 0.144, wheelRadius - 0.032, wheelRadius - 0.032, 0.026, shadow, 20, Math.PI / 2);
  a.rod([weightX, 0.447, -0.052], [weightX, pulleyY - 0.097, -0.052], 0.015, steel, 0.015, 7);
  a.rod([weightX, pulleyY - 0.13, 0.005], [weightX, pulleyY, 0.147], 0.01, steel, 0.01, 7);
  a.rod([0.674, 3.025, 0.24], [0.674, 3.21, 0.24], 0.026, bronze, 0.026, 8);
  a.lathe(
    0.674,
    3.108,
    0.24,
    [
      [0.024, 0],
      [0.032, 0.033],
      [0.071, 0.046],
      [0.096, 0.104],
      [0.073, 0.119],
      [0.029, 0.124]
    ],
    'lampglass',
    11
  );
  a.cyl(0.674, 3.239, 0.24, 0.069, 0.083, 0.033, bronze, 11);
}

function carrier(a: Builder) {
  const y = restY,
    bed = y - bookHeight / 2 - 0.027;
  a.box(liftX, bed, 0.24, 0.57, 0.045, 0.517, bronze);
  a.box(liftX, bed + 0.025, 0.246, 0.483, 0.014, 0.468, 'libraryBack');
  for (const x of [liftX - 0.252, liftX + 0.251]) {
    a.box(x, y + 0.022, 0.067, 0.029, 0.526, 0.034, bronze);
    a.box(x, bed - 0.04, 0.22, 0.03, 0.049, 0.386, steel);
  }
  a.box(liftX, y + 0.29, 0.07, 0.58, 0.04, 0.06, gold);
  a.box(liftX, bed - 0.05, 0.473, 0.528, 0.06, 0.04, steel);
  a.rod([liftX, bed - 0.065, 0.453], [liftX + 0.243, y - 0.053, 0.092], 0.021, bronze, 0.021, 8);
  for (const x of [0.887, 1.476])
    for (const dy of [-0.19, 0.2]) a.cyl(x, y + dy, 0.087, 0.049, 0.049, 0.048, steel, 9, Math.PI / 2);
  a.torus(liftX, y + 0.329, 0.075, 0.037, 0.01, bronze);
}

function pulley(a: Builder) {
  a.torus(pulleyX, pulleyY, 0.179, wheelRadius - 0.018, 0.019, gold);
  a.torus(pulleyX, pulleyY, 0.163, wheelRadius - 0.077, 0.009, bronze);
  for (let i = 0; i < 7; i++) {
    const theta = (Math.PI * 2 * i) / 7;
    a.rod(
      [pulleyX, pulleyY, 0.174],
      [
        pulleyX + (wheelRadius - 0.024) * Math.cos(theta),
        pulleyY + (wheelRadius - 0.024) * Math.sin(theta),
        0.174
      ],
      0.011,
      gold,
      0.016,
      7
    );
  }
  a.cyl(pulleyX, pulleyY, 0.192, 0.05, 0.05, 0.052, gold, 12, Math.PI / 2);
}

function socket(a: Builder) {
  const x = slotX(0),
    y = rowY(0);
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      const u = x + sx * 0.132,
        v = y + sy * 0.181;
      a.rod([u - sx * 0.055, v, 0.267], [u, v, 0.267], 0.009, 'librarySignal', 0.009, 6);
      a.rod([u, v, 0.267], [u, v - sy * 0.05, 0.267], 0.009, 'librarySignal', 0.009, 6);
    }
}

function smooth(from: number, to: number, time: number) {
  const v = Math.max(0, Math.min(1, (time - from) / (to - from)));
  return v * v * (3 - 2 * v);
}
function lerp(from: number, to: number, time: number) {
  return from + (to - from) * time;
}
type LiftMemory = { action: Pose['act']; start: number; height: number };
const lifts = new WeakMap<Pose, LiftMemory>();
const transferDuration = 0.84;

function animateCabinet(p: Pose) {
  let lift = lifts.get(p);
  if (!lift) {
    lift = { action: undefined, start: restY, height: restY };
    lifts.set(p, lift);
  }
  if (!p.act || p.reset) {
    lift.height = restY;
    lift.start = restY;
    lift.action = undefined;
  }
  if (p.act !== lift.action) {
    lift.start = lift.height;
    lift.action = p.act;
  }
  const seats = readSeats(p.value),
    selected = folioIds.indexOf(p.selected ?? p.drag?.id ?? '');
  const moving = p.act ? folioIds.indexOf(p.act.id) : -1;
  const source = moving < 0 ? undefined : p.act.before?.[moving];
  const time = p.act ? Math.min(1, p.act.t / (p.act.duration || transferDuration)) : 1;
  if (source !== undefined) {
    const origin = seatY(source),
      destination = seatY(seats[moving]);
    lift.height = lerp(lerp(lift.start, origin, smooth(0, 0.18, time)), destination, smooth(0.425, 0.735, time));
  }
  for (let book = 0; book < folioIds.length; book++) {
    const id = folioIds[book],
      seat = seats[book];
    let x = seatX(seat),
      y = seatY(seat),
      z = 0;
    if (book === moving && source !== undefined && time < 1) {
      const out = smooth(0.18, 0.425, time),
        inside = smooth(0.735, 0.985, time),
        up = smooth(0.425, 0.735, time);
      x = lerp(lerp(seatX(source), liftX, out), seatX(seat), inside);
      y =
        lerp(seatY(source), seatY(seat), up) +
        0.009 * Math.sin(Math.PI * out) +
        0.006 * Math.sin(Math.PI * inside);
      z = 0.018 * (out - inside);
    } else if (p.drag?.id === id) {
      x += Math.max(-0.012, Math.min(0.086, p.drag.delta[0] * 0.29));
      z = 0.025;
    }
    p.shift(id, x - seatX(book), y - seatY(book), z);
  }
  const carriageY = keepsakeLift(p, lift.height);
  p.shift('carrier', 0, carriageY - restY, 0);
  p.shift('counterweight', 0, restY - carriageY, 0);
  p.scale('cable', [liftX, pulleyY, 0.077], [1, (pulleyY - carriageY - 0.339) / (pulleyY - restY - 0.339), 1]);
  const weightRope = pulleyY - 0.13 - rowY(0) - 0.084;
  p.scale('weightRope', [weightX, pulleyY - 0.13, 0.005], [1, (weightRope + carriageY - restY) / weightRope, 1]);
  p.turn('pulley', [pulleyX, pulleyY, 0.181], [0, 0, 1], (carriageY - restY) / wheelRadius);
  const complete = seats.every((slot, book) => slot === book),
    from = selected < 0 ? -1 : Math.floor(seats[selected] / 3);
  for (let row = 0; row < shelfCount; row++) {
    const depth = rowDepth(seats, row),
      active = selected >= 0 && row !== from && depth < 3 && !complete;
    p.visible('socket' + row, active);
    if (active) p.shift('socket' + row, slotX(depth) - slotX(0), rowY(row) - rowY(0), 0);
  }
}

export const shelfLift: HouseObject = {
  id: 'shelflift',
  room: 'library',
  revision: 'specimen-folios-2',
  name: ['Книжный подъёмник', 'The folio lift'],
  goal: [
    'Соберите гравюры по образцам слева. Переносите крайние правые тома в свободные места.',
    'Match the four specimens on the left. Move the rightmost volume to a free shelf end.'
  ],
  success: [
    'Четыре гравюры собраны. Ключ ждёт в раскрытом футляре.',
    'The four engravings are complete. The open presentation volume holds the key.'
  ],
  working: ['Подъёмник подаёт переплетённый футляр.', 'The lift is bringing up a leather-bound case.'],
  origin: [-0.98, -4.77, -4.46],
  eye: [0.075, 1.88, 3.52],
  look: [0, 1.71, 0.23],
  width: 3.62,
  height: 3.65,
  rewardView: { eye: [1.315, 1.92, 2.52], look: [1.137, 1.728, 0.859], width: 1.39, height: 0.88 },
  voice: 'wood',
  latches: true,
  controls: volumes,
  completionSeconds: 3.2,
  pickup: { point: presentedKey, radius: 0.305 },
  practical: { point: readingLamp, power: 0.61, color: [1, 0.79, 0.56] },
  instrument: { handles, apply: transferBook, next: nextShelving, moveSeconds: () => transferDuration },
  isSolved: (read) => folioIds.every((id, i) => read(id) === i),
  validValues: (read) => validShelving(readSeats(read)),
  build(k) {
    const a = k.a;
    surfaces(a);
    k.part('support', () => mainCabinet(a));
    for (let book = 0; book < folioIds.length; book++)
      k.part(folioIds[book], () => folio(a, book, seatX(book), seatY(book)));
    for (let row = 0; row < shelfCount; row++) k.part('socket' + row, () => socket(a));
    k.part('carrier', () => carrier(a));
    k.part('pulley', () => pulley(a));
    k.part('cable', () => a.rod([liftX, restY + 0.339, 0.077], [liftX, pulleyY, 0.077], 0.011, steel, 0.011, 6));
    k.part('weightRope', () =>
      a.rod([weightX, rowY(0) + 0.084, 0.005], [weightX, pulleyY - 0.13, 0.005], 0.01, steel, 0.01, 7)
    );
    k.part('counterweight', () => {
      a.cyl(weightX, rowY(0) - 0.06, 0.005, 0.065, 0.066, 0.286, bronze, 9);
      for (const dy of [-0.17, 0.05]) a.cyl(weightX, rowY(0) + dy, 0.005, 0.071, 0.071, 0.034, steel, 9);
    });
    buildKeepsake(k);
  },
  pose: animateCabinet
};
