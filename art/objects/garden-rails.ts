import type { Control, ReadControl, Words, XYZ } from '../../src/objects/types';

export const railSize = 5;
export const railPitch = 0.48;
export const deckY = 1.4;

export type PlantCart = {
  id: string;
  axis: 'x' | 'z';
  lane: number;
  length: 2 | 3;
  start: number;
  style: number;
};

export const plantCarts: PlantCart[] = [
  { id: 'keyCart', axis: 'x', lane: 2, length: 2, start: 0, style: 0 },
  { id: 'roses', axis: 'z', lane: 3, length: 2, start: 1, style: 1 },
  { id: 'irises', axis: 'z', lane: 2, length: 2, start: 2, style: 2 },
  { id: 'daisies', axis: 'x', lane: 4, length: 2, start: 2, style: 3 },
  { id: 'asters', axis: 'z', lane: 1, length: 2, start: 3, style: 4 },
  { id: 'violets', axis: 'z', lane: 2, length: 2, start: 0, style: 5 },
  { id: 'lilies', axis: 'x', lane: 0, length: 2, start: 3, style: 6 }
];

export function cartCentre(cart: PlantCart, position = cart.start): XYZ {
  const middle = (railSize - 1) / 2;
  const along = (position + (cart.length - 1) / 2 - middle) * railPitch;
  const across = (cart.lane - middle) * railPitch;
  return cart.axis === 'x' ? [along, deckY, across] : [across, deckY, along];
}

const names: Words[] = [
  ['Тележка с ключом', 'Key carriage'],
  ['Розы', 'Roses'],
  ['Ирисы', 'Irises'],
  ['Маргаритки', 'Daisies'],
  ['Астры', 'Asters'],
  ['Фиалки', 'Violets'],
  ['Лилии', 'Lilies']
];
const cartIndex = new Map(plantCarts.map((cart, index) => [cart.id, index]));
const keyCart = plantCarts[0];
const exitPosition = railSize - keyCart.length;
const goalPositions = [exitPosition, 0, 3, 3, 3, 0, 0];

export const gardenControls: Control[] = plantCarts.map((cart, index) => {
  const point = cartCentre(cart);
  point[1] += 0.15;
  return {
    id: cart.id,
    label: names[index],
    point,
    min: 0,
    max: railSize - cart.length,
    start: cart.start,
    goal: goalPositions[index],
    axis: cart.axis === 'x' ? [1, 0, 0] : [0, 0, 1],
    step: railPitch,
    voice: cart.id === keyCart.id ? 'metal' : 'wood'
  };
});

const footprints = plantCarts.map((cart) =>
  Array.from({ length: railSize - cart.length + 1 }, (_, start) => {
    let mask = 0;
    for (let position = start; position < start + cart.length; position++) {
      const tile = cart.axis === 'x' ? cart.lane * railSize + position : position * railSize + cart.lane;
      mask |= 1 << tile;
    }
    return mask;
  })
);

const positions = (read: ReadControl) => plantCarts.map((cart) => read(cart.id));
const signature = (values: number[]) => values.join(',');

function occupiedTiles(values: number[]) {
  let occupied = 0;
  for (let i = 0; i < plantCarts.length; i++) {
    if (!Number.isInteger(values[i])) return -1;
    const mask = footprints[i][values[i]];
    if (!mask || (occupied & mask) !== 0) return -1;
    occupied |= mask;
  }
  return occupied;
}

function freeSpan(index: number, from: number, occupied: number): [number, number] {
  const track = footprints[index];
  const obstacles = occupied & ~track[from];
  let min = from,
    max = from;
  while (min > 0 && !(track[min - 1] & obstacles)) min--;
  while (max + 1 < track.length && !(track[max + 1] & obstacles)) max++;
  return [min, max];
}

export function gardenCanSet(id: string, from: number, to: number, read: ReadControl) {
  const index = cartIndex.get(id);
  if (index === undefined || !Number.isInteger(from) || !Number.isInteger(to) || read(id) !== from) return false;
  const occupied = occupiedTiles(positions(read));
  if (occupied < 0) return false;
  const [min, max] = freeSpan(index, from, occupied);
  return to >= min && to <= max;
}

export function gardenSolved(read: ReadControl) {
  return read(keyCart.id) === exitPosition;
}

function visitSlides(values: number[], visit: (next: number[], moved: number) => void) {
  const occupied = occupiedTiles(values);
  for (let i = 0; i < plantCarts.length; i++) {
    const [min, max] = freeSpan(i, values[i], occupied);
    for (let to = min; to <= max; to++) {
      if (to === values[i]) continue;
      const next = values.slice();
      next[i] = to;
      visit(next, i);
    }
  }
}

type Slide = { id: string; target: number };
const solutions = new Map<string, Slide | null>();

function indexSolutions() {
  if (solutions.size) return;
  const start = plantCarts.map((cart) => cart.start);
  const playable = new Set([signature(start)]);
  const queue = [start];
  const winners: number[][] = [];
  for (let head = 0; head < queue.length; head++) {
    const values = queue[head];
    if (values[0] === exitPosition) {
      winners.push(values);
      solutions.set(signature(values), null);
      continue;
    }
    visitSlides(values, (next) => {
      const key = signature(next);
      if (!playable.has(key)) {
        playable.add(key);
        queue.push(next);
      }
    });
  }
  for (let head = 0; head < winners.length; head++) {
    const values = winners[head];
    visitSlides(values, (previous, index) => {
      const key = signature(previous);
      if (!playable.has(key) || solutions.has(key)) return;
      solutions.set(key, { id: plantCarts[index].id, target: values[index] });
      winners.push(previous);
    });
  }
}

export function gardenValidValues(read: ReadControl) {
  indexSolutions();
  const values = positions(read);
  return occupiedTiles(values) >= 0 && solutions.has(signature(values));
}

export function gardenHint(read: ReadControl) {
  indexSolutions();
  return solutions.get(signature(positions(read))) ?? null;
}
