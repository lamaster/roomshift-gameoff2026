import type { ReadControl, Words } from '../../src/objects/types';

export interface LockRail {
  id: string;
  label: Words;
  horizontal: boolean;
  track: number;
  length: number;
  min: number;
  max: number;
  start: number;
  wood: string;
}

export const lockColumns = 6;
export const lockRows = 5;
export const lockRails: LockRail[] = [
  {
    id: 'bolt',
    label: ['Латунный засов', 'Brass bolt'],
    horizontal: true,
    track: 1,
    length: 2,
    min: 0,
    max: 1,
    start: 0,
    wood: 'brass'
  },
  {
    id: 'crossbar',
    label: ['Длинная поперечная планка', 'Long crosspiece'],
    horizontal: true,
    track: 2,
    length: 3,
    min: 0,
    max: 3,
    start: 2,
    wood: 'secretary-cherry'
  },
  {
    id: 'leftStile',
    label: ['Левая стойка', 'Left upright'],
    horizontal: false,
    track: 2,
    length: 2,
    min: 0,
    max: 2,
    start: 0,
    wood: 'secretary-maple'
  },
  {
    id: 'rightStile',
    label: ['Правая стойка', 'Right upright'],
    horizontal: false,
    track: 5,
    length: 2,
    min: 0,
    max: 2,
    start: 2,
    wood: 'secretary-maple'
  },
  {
    id: 'middleStile',
    label: ['Средняя стойка', 'Middle upright'],
    horizontal: false,
    track: 3,
    length: 2,
    min: 0,
    max: 3,
    start: 0,
    wood: 'secretary-maple'
  },
  {
    id: 'footrail',
    label: ['Нижняя поперечная планка', 'Lower crosspiece'],
    horizontal: true,
    track: 0,
    length: 2,
    min: 2,
    max: 4,
    start: 4,
    wood: 'secretary-cherry'
  }
];

const railIndex = new Map(lockRails.map((rail, index) => [rail.id, index]));
const bitMasks = lockRails.map((rail) =>
  Array.from({ length: rail.max + 1 }, (_, position) => {
    let mask = 0;
    for (let offset = 0; offset < rail.length; offset++) {
      const x = rail.horizontal ? position + offset : rail.track;
      const y = rail.horizontal ? rail.track : position + offset;
      mask |= 1 << (y * lockColumns + x);
    }
    return mask;
  })
);
const encode = (values: number[]) => values.join(',');
const positions = (read: ReadControl) => lockRails.map((rail) => read(rail.id));

function slideClear(values: number[], index: number, to: number) {
  const rail = lockRails[index];
  if (!rail || !Number.isInteger(to) || to < rail.min || to > rail.max) return false;
  const start = values[index],
    direction = Math.sign(to - start);
  if (direction === 0) return true;
  let occupied = 0;
  for (let i = 0; i < values.length; i++) if (i !== index) occupied |= bitMasks[i][values[i]];
  for (let at = start + direction; ; at += direction) {
    if (bitMasks[index][at] & occupied) return false;
    if (at === to) return true;
  }
}

type Slide = { id: string; target: number };
const movesHome = new Map<string, Slide | null>();
const starts = lockRails.map((rail) => rail.start);

function indexSolutions() {
  const seen = new Set([encode(starts)]);
  const layouts = [starts];
  const incoming = new Map<string, { from: string; slide: Slide }[]>();
  const winners: string[] = [];
  for (let head = 0; head < layouts.length; head++) {
    const values = layouts[head],
      from = encode(values);
    if (values[0] === lockRails[0].max) {
      winners.push(from);
      continue;
    }
    for (const [i, rail] of lockRails.entries()) {
      for (let target = rail.min; target <= rail.max; target++) {
        if (target === values[i] || !slideClear(values, i, target)) continue;
        const next = values.slice();
        next[i] = target;
        const key = encode(next),
          edge = { from, slide: { id: rail.id, target } };
        const predecessors = incoming.get(key);
        if (predecessors) predecessors.push(edge);
        else incoming.set(key, [edge]);
        if (!seen.has(key)) {
          seen.add(key);
          layouts.push(next);
        }
      }
    }
  }
  for (const key of winners) movesHome.set(key, null);
  for (let head = 0; head < winners.length; head++) {
    for (const { from, slide } of incoming.get(winners[head]) || []) {
      if (!movesHome.has(from)) {
        movesHome.set(from, slide);
        winners.push(from);
      }
    }
  }
}
indexSolutions();

export function secretaryCanSlide(id: string, from: number, to: number, read: ReadControl) {
  const index = railIndex.get(id);
  return index !== undefined && read(id) === from && slideClear(positions(read), index, to);
}
export function secretaryValid(read: ReadControl) {
  return movesHome.has(encode(positions(read)));
}
export function secretaryHint(read: ReadControl) {
  return movesHome.get(encode(positions(read))) ?? null;
}
