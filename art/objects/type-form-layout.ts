import type { Control, ReadControl, Words, XYZ } from '../../src/objects/types';

export const columns = 6,
  rows = 5,
  sortPitch = 0.286;
export const bedY = 0.226;

export type PrintingSort = {
  id: string;
  label: Words;
  horizontal: boolean;
  lane: number;
  length: number;
  start: number;
  goal: number;
};
export const printingSorts: PrintingSort[] = [
  {
    id: 'typeLine',
    label: ['Строка с медным ушком', 'Type line with a copper eye'],
    horizontal: true,
    lane: 2,
    length: 3,
    start: 0,
    goal: 3
  },
  {
    id: 'rule',
    label: ['Длинная линейка справа', 'Right-hand rule'],
    horizontal: false,
    lane: 4,
    length: 2,
    start: 3,
    goal: 3
  },
  {
    id: 'margin',
    label: ['Верхний правый марзан', 'Upper right spacer'],
    horizontal: false,
    lane: 5,
    length: 2,
    start: 1,
    goal: 0
  },
  {
    id: 'leftQuad',
    label: ['Левый квадрат', 'Left quad'],
    horizontal: false,
    lane: 0,
    length: 2,
    start: 0,
    goal: 1
  },
  {
    id: 'sideQuad',
    label: ['Нижний правый квадрат', 'Lower right quad'],
    horizontal: false,
    lane: 5,
    length: 2,
    start: 3,
    goal: 3
  },
  { id: 'centre', label: ['Средник', 'Centre spacer'], horizontal: false, lane: 3, length: 2, start: 1, goal: 3 },
  {
    id: 'heading',
    label: ['Длинная верхняя отбивка', 'Long head spacer'],
    horizontal: true,
    lane: 0,
    length: 3,
    start: 1,
    goal: 0
  },
  {
    id: 'headQuad',
    label: ['Верхний квадрат', 'Top quad'],
    horizontal: true,
    lane: 0,
    length: 2,
    start: 4,
    goal: 3
  },
  { id: 'foot', label: ['Нижняя отбивка', 'Foot spacer'], horizontal: true, lane: 4, length: 2, start: 2, goal: 1 }
];

export function sortCentre(sort: PrintingSort, start = sort.start): XYZ {
  const middle = start + (sort.length - 1) / 2;
  const column = sort.horizontal ? middle : sort.lane,
    row = sort.horizontal ? sort.lane : middle;
  return [(column - (columns - 1) / 2) * sortPitch, bedY, (row - (rows - 1) / 2) * sortPitch];
}

export const typeControls: Control[] = printingSorts.map((sort) => {
  const grip = sortCentre(sort);
  grip[1] += 0.095;
  return {
    id: sort.id,
    label: sort.label,
    point: grip,
    min: 0,
    max: (sort.horizontal ? columns : rows) - sort.length,
    start: sort.start,
    goal: sort.goal,
    axis: sort.horizontal ? [1, 0, 0] : [0, 0, 1],
    step: sortPitch,
    voice: sort.id === 'typeLine' ? 'metal' : 'wood'
  };
});

type Move = { id: string; target: number };
const indexOf = new Map(printingSorts.map((s, i) => [s.id, i]));
const targetSlot = columns - printingSorts[0].length;
const masks = printingSorts.map((sort, i) =>
  Array.from({ length: typeControls[i].max + 1 }, (_, start) => {
    let mask = 0;
    for (let k = 0; k < sort.length; k++) {
      const along = start + k,
        cell = sort.horizontal ? sort.lane * columns + along : along * columns + sort.lane;
      mask |= 1 << cell;
    }
    return mask;
  })
);
const valuesFrom = (read: ReadControl) => printingSorts.map((s) => read(s.id));
const pack = (values: number[]) => values.reduce((value, slot) => value * 8 + slot, 0);
const steps = new Map<number, Move | null>();
function occupancy(values: number[]) {
  let occupied = 0;
  for (let i = 0; i < masks.length; i++) {
    if (!Number.isInteger(values[i])) return -1;
    const mask = masks[i][values[i]];
    if (!mask || occupied & mask) return -1;
    occupied |= mask;
  }
  return occupied;
}

function walk(values: number[], visit: (neighbour: number[], part: number) => void) {
  const occupied = occupancy(values);
  for (let i = 0; i < values.length; i++) {
    const track = masks[i],
      from = values[i],
      obstacles = occupied ^ track[from];
    for (const direction of [-1, 1]) {
      for (let to = from + direction; to >= 0 && to < track.length && !(obstacles & track[to]); to += direction) {
        const next = values.slice();
        next[i] = to;
        visit(next, i);
      }
    }
  }
}
function indexPositions() {
  if (steps.size) return;
  const start = printingSorts.map((s) => s.start),
    queue = [start],
    known = new Set([pack(start)]);
  const winners: number[][] = [];
  for (let i = 0; i < queue.length; i++) {
    const values = queue[i];
    if (values[0] === targetSlot) {
      steps.set(pack(values), null);
      winners.push(values);
      continue;
    }
    walk(values, (next) => {
      const key = pack(next);
      if (!known.has(key)) {
        known.add(key);
        queue.push(next);
      }
    });
  }
  for (let i = 0; i < winners.length; i++) {
    const values = winners[i];
    walk(values, (previous, part) => {
      const key = pack(previous);
      if (known.has(key) && !steps.has(key)) {
        steps.set(key, { id: printingSorts[part].id, target: values[part] });
        winners.push(previous);
      }
    });
  }
}

export const printSolved = (read: ReadControl) => read('typeLine') === targetSlot;
export function printHint(read: ReadControl) {
  indexPositions();
  return steps.get(pack(valuesFrom(read))) ?? null;
}
export function printValid(read: ReadControl) {
  const values = valuesFrom(read);
  if (occupancy(values) < 0) return false;
  indexPositions();
  return steps.has(pack(values));
}
export function slideType(id: string, from: number, to: number, read: ReadControl) {
  const index = indexOf.get(id);
  if (index === undefined || read(id) !== from || !Number.isInteger(to) || to < 0 || to >= masks[index].length)
    return false;
  const occupied = occupancy(valuesFrom(read));
  if (occupied < 0) return false;
  const obstacles = occupied ^ masks[index][from],
    direction = Math.sign(to - from);
  for (let p = from; p !== to; ) {
    p += direction;
    if (masks[index][p] & obstacles) return false;
  }
  return true;
}
