import { Matrix4, MathUtils } from 'three';
import type { Builder } from '../../src/geometry';
import type { HouseObject, XYZ } from '../../src/objects/types';
import { finish, place, tau } from '../era-craft';
import { chapterKeyLength, drawWardKey } from './ward-key';
import {
  bedY,
  columns,
  rows,
  printingSorts,
  sortCentre,
  sortPitch,
  typeControls,
  printHint,
  printSolved,
  printValid,
  slideType,
  type PrintingSort
} from './type-form-layout';

const halfWidth = (columns * sortPitch) / 2,
  halfDepth = (rows * sortPitch) / 2;
const chamberX = 0.52,
  pocketWidth = 0.635,
  pocketDepth = 0.205,
  keyPosition: XYZ = [chamberX, bedY - 0.04, 0];
const pullLength = 0.93;
const iron = 'printBlack',
  steel = 'printSteel',
  lead = 'printLead',
  shadow = 'printCutSteel',
  copper = 'formCopper',
  edge = 'formBrassEdge',
  dark = 'formInk',
  baize = 'formBaize';
const oak = 'printBenchWood',
  walnut = 'printWalnut',
  boxwood = 'printBeech',
  paper = 'printPaper',
  wine = 'printOxblood';

function squaredFrame(a: Builder) {
  a.box(0, 0.067, 0, 2 * halfWidth + 0.14, 0.135, 2 * halfDepth + 0.13, walnut);
  a.box(0, 0.138, 0, 2 * halfWidth + 0.1, 0.044, 2 * halfDepth + 0.1, iron);
  const top = bedY - 0.014,
    zEdge = pocketDepth / 2,
    front = (halfDepth + zEdge) / 2,
    frontDepth = halfDepth - zEdge;
  for (const side of [-1, 1]) {
    a.box(0, 0.18, side * front, 2 * halfWidth, 0.064, frontDepth, 'formStone');
    for (const x of [-halfWidth, halfWidth])
      a.box(x, 0.112, side * (halfDepth + 0.018), 0.092, 0.088, 0.068, copper);
  }
  const left = chamberX - pocketWidth / 2,
    right = chamberX + pocketWidth / 2;
  a.box((left - halfWidth) / 2, 0.18, 0, halfWidth + left, 0.064, pocketDepth, 'formStone');
  a.box((right + halfWidth) / 2, 0.18, 0, halfWidth - right, 0.064, pocketDepth, 'formStone');
  a.box(chamberX, bedY - 0.058, 0, pocketWidth, 0.019, pocketDepth, baize);
  for (let i = 1; i < columns; i++) {
    const x = -halfWidth + i * sortPitch;
    for (const side of [-1, 1]) a.box(x, top, side * front, 0.008, 0.003, frontDepth, shadow);
    if (x < left || x > right) a.box(x, top, 0, 0.008, 0.003, pocketDepth, shadow);
  }
  for (let j = 1; j < rows; j++)
    a.box(0, top + 0.0005, -halfDepth + j * sortPitch, 2 * halfWidth, 0.003, 0.008, shadow);
  for (const side of [-1, 1]) {
    a.box(0, bedY + 0.008, side * (halfDepth + 0.024), 2 * halfWidth + 0.11, 0.083, 0.063, iron);
    a.box(0, bedY + 0.055, side * (halfDepth + 0.024), 2 * halfWidth + 0.1, 0.014, 0.035, steel);
    for (const sideX of [-1, 1]) {
      const x = sideX * (halfWidth + 0.015),
        z = side * (halfDepth + 0.018);
      a.box(x, bedY + 0.064, z, 0.132, 0.013, 0.067, 'formPewter');
      a.cyl(x, bedY + 0.074, z, 0.017, 0.018, 0.009, iron, 9);
      a.box(x, bedY + 0.08, z, 0.019, 0.002, 0.003, steel, 0, 0.37);
    }
    const gap = sortPitch / 2 + 0.014;
    a.box(halfWidth + 0.022, bedY + 0.008, (side * (halfDepth + gap)) / 2, 0.057, 0.085, halfDepth - gap, iron);
    a.box(halfWidth + 0.022, bedY + 0.054, (side * (halfDepth + gap)) / 2, 0.045, 0.016, halfDepth - gap, steel);
  }
  a.box(-halfWidth - 0.024, bedY + 0.009, 0, 0.056, 0.085, 2 * halfDepth, iron);
  a.box(-halfWidth - 0.024, bedY + 0.054, 0, 0.032, 0.016, 2 * halfDepth, steel);
  for (const z of [-0.042, 0.042]) a.box(chamberX, bedY - 0.049, z, 0.39, 0.018, 0.009, copper);
}

function sortie(a: Builder) {
  const end = halfWidth + pullLength + 0.13,
    middle = (end + halfWidth) / 2;
  const deck = bedY - 0.041;
  a.box(middle, deck, 0, end - halfWidth, 0.025, 0.279, walnut);
  for (const side of [-1, 1]) {
    const z = side * 0.152;
    a.rod([halfWidth - 0.23, 0.054, z], [end - 0.15, deck - 0.008, z], 0.025, iron, 0.016, 8);
    a.rod([halfWidth - 0.1, 0.045, z], [middle - 0.035, deck - 0.012, z], 0.025, iron, 0.021, 8);
    a.box(middle, deck + 0.026, z, end - halfWidth, 0.056, 0.028, copper);
    a.box(middle, deck + 0.057, z, end - halfWidth, 0.012, 0.019, edge);
    a.box(middle, deck + 0.018, side * 0.067, end - halfWidth, 0.013, 0.018, steel);
  }
  a.box(end, deck + 0.048, 0, 0.049, 0.097, 0.327, iron);
  a.box(end, deck + 0.1, 0, 0.059, 0.018, 0.34, copper);
  for (const x of [halfWidth + 0.2, halfWidth + 0.37]) {
    for (const side of [-1, 1])
      a.rod([x - 0.032, deck + 0.018, side * 0.048], [x + 0.015, deck + 0.018, 0], 0.008, paper, 0.008, 5);
  }
}

function cutStock(a: Builder, sort: PrintingSort, index: number) {
  const length = sort.length * sortPitch - 0.025,
    half = length / 2,
    depth = sortPitch - 0.028;
  const stock = sort.id === 'typeLine' ? lead : index % 3 === 1 ? oak : index % 3 === 2 ? 'formChestnut' : boxwood;
  a.box(0, 0.032, 0, length - 0.014, 0.06, depth - 0.01, iron);
  a.box(0, 0.071, 0, length, 0.078, depth, stock);
  for (const side of [-1, 1]) {
    a.box(
      side * (half - 0.032),
      0.121,
      0,
      0.046,
      0.023,
      depth - 0.016,
      sort.id === 'typeLine' ? copper : 'formPewter'
    );
    for (const edgeZ of [-1, 1])
      a.box(side * (half - 0.038), 0.133, edgeZ * (depth / 2 - 0.033), 0.053, 0.004, 0.008, iron);
  }
  if (sort.id === 'typeLine') {
    a.box(0, 0.116, 0, length - 0.12, 0.037, depth - 0.027, iron);
    for (let i = -1; i <= 1; i++) {
      const x = (i * (length - 0.13)) / 3,
        w = (length - 0.13) / 3 - 0.014;
      a.box(x, 0.137, 0, w, 0.028, depth - 0.045, lead);
      a.box(x, 0.153, 0, w - 0.011, 0.007, depth - 0.053, dark);
      a.mesh(
        new a.T.PlaneGeometry(w - 0.018, depth - 0.063),
        'formFleuron',
        x,
        0.158,
        0,
        -Math.PI / 2,
        0,
        i === 0 ? Math.PI : 0
      );
    }
    a.box(half - 0.026, 0.144, 0, 0.045, 0.032, 0.175, copper);
    for (const z of [-0.085, 0.085])
      a.rod([half - 0.042, 0.145, z], [half - 0.087, 0.176, z], 0.012, copper, 0.013, 7);
    const cx = half - 0.152;
    const first = a.parts.length;
    a.torus(0, 0, 0, 0.082, 0.016, edge);
    const matrix = new a.T.Matrix4()
      .makeRotationX(-Math.PI / 2)
      .scale(new a.T.Vector3(1.24, 0.88, 1))
      .setPosition(cx, 0.179, 0);
    for (let i = first; i < a.parts.length; i++) a.parts[i].m.premultiply(matrix);
    for (const z of [-0.078, 0.078])
      a.rod([half - 0.095, 0.176, z], [cx + 0.023, 0.179, z * 0.9], 0.014, edge, 0.012, 7);
  } else {
    for (const z of [-depth * 0.28, depth * 0.28]) a.box(0, 0.111, z, length - 0.094, 0.006, 0.014, walnut);
    for (const side of [-1, 1]) {
      const cx = side * (half - 0.093);
      a.box(cx, 0.112, 0, 0.054, 0.005, 0.073, walnut);
      a.box(cx, 0.117, 0, 0.046, 0.006, 0.037, index % 2 === 0 ? boxwood : 'formChestnut');
    }
    for (let j = 0; j < (index % 3) + 1; j++)
      a.box(-half + 0.085 + j * 0.024, 0.114, -depth * 0.37, 0.007, 0.005, 0.022, copper);
  }
}

function fleuron(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = '#29242a';
  c.fillRect(0, 0, w, h);
  c.translate(w / 2, h / 2);
  c.scale(w / 100, h / 100);
  c.strokeStyle = '#c8b9a6';
  c.fillStyle = '#ded2b7';
  c.lineCap = 'round';
  c.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    c.save();
    c.rotate((i * tau) / 4);
    c.beginPath();
    c.moveTo(0, -5);
    c.bezierCurveTo(-12, -17, -8, -31, 0, -40);
    c.bezierCurveTo(8, -30, 12, -18, 0, -5);
    c.fill();
    c.beginPath();
    c.moveTo(3, -15);
    c.bezierCurveTo(12, -15, 16, -33, 27, -29);
    c.bezierCurveTo(36, -26, 29, -18, 24, -23);
    c.stroke();
    c.restore();
  }
  c.beginPath();
  c.arc(0, 0, 5, 0, tau);
  c.fill();
}
function flatKey(a: Builder) {
  const first = a.parts.length;
  drawWardKey(a, [0, 0, 0], chapterKeyLength.printshop, -0.045);
  const mount = new Matrix4().makeRotationX(-Math.PI / 2).setPosition(...keyPosition);
  for (let i = first; i < a.parts.length; i++) a.parts[i].m.premultiply(mount);
}

export const printersForm: HouseObject = {
  id: 'printersform',
  room: 'printshop',
  revision: 'imposing-chase-1',
  slidingRails: true,
  latches: true,
  name: ['Наборная форма', 'The printer’s chase'],
  goal: [
    'Освободите строку с медным ушком и вытяните её через прорезь справа.',
    'Clear a passage for the line of type with the copper loop. Draw it through the right-hand opening.'
  ],
  success: ['В ложе под строкой лежит ключ.', 'The recess beneath the line holds the key.'],
  blocked: () => [
    'Брусок упирается в соседний. Освободите паз.',
    'Another block is in the way. Clear the groove first.'
  ],
  working: [
    'Строка выдвигается, открывая тайник в станине.',
    'The line draws out, uncovering the pocket in the bed.'
  ],
  origin: [2.45, -3.449, -1.458],
  yaw: Math.PI - 0.17,
  eye: [0.34, 3.54, 0.99],
  look: [0.34, 0.18, 0],
  width: 2.98,
  height: 2.05,
  pickup: { point: keyPosition, radius: 0.2 },
  completionSeconds: 1.62,
  practical: { point: [0.26, 0.85, 0.23], power: 0.2, color: [1, 0.77, 0.58] },
  voice: 'wood',
  controls: typeControls,
  isSolved: printSolved,
  hint: printHint,
  validValues: printValid,
  canSet: slideType,
  build({ a, part }) {
    finish(a, 'formStone', '#777480', 0.24, 0.73, 0.038);
    finish(a, copper, '#bf754e', 0.58, 0.43, 0.073);
    finish(a, edge, '#ebb77a', 0.67, 0.34, 0.14);
    finish(a, 'formPewter', '#a8a3a5', 0.47, 0.47, 0.063);
    finish(a, 'formChestnut', '#9d6d50', 0.08, 0.65, 0.048);
    finish(a, baize, '#613541', 0.02, 0.91, 0.035);
    finish(a, dark, '#37303b', 0.09, 0.67);
    a.canvasMat('formFleuron', 104, 92, fleuron, { roughness: 0.57 });
    part('support', () => {
      squaredFrame(a);
      sortie(a);
    });
    printingSorts.forEach((sort, index) =>
      part(sort.id, () =>
        place(a, sortCentre(sort), sort.horizontal ? 0 : -Math.PI / 2, () => cutStock(a, sort, index))
      )
    );
    part('blind', () => {
      a.box(chamberX, bedY - 0.015, 0, pocketWidth + 0.012, 0.019, pocketDepth + 0.015, 'formStone');
      for (const side of [-1, 1])
        a.box(chamberX, bedY - 0.004, side * (pocketDepth * 0.48), pocketWidth, 0.004, 0.008, steel);
    });
    part('reward-key', () => flatKey(a));
  },
  pose(p) {
    const withdraw = MathUtils.smootherstep(p.phase, 0.04, 0.84),
      release = MathUtils.smootherstep(p.phase, 0.28, 0.76);
    p.shift('typeLine', (p.shown('typeLine') - printingSorts[0].start) * sortPitch + withdraw * pullLength, 0, 0);
    p.shift('blind', release * (pocketWidth + 0.07), 0, 0);
    p.visible('reward-key', !p.keyTaken && p.phase > 0.2);
  }
};
