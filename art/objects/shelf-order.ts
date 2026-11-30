import type { InstrumentMove } from '../../src/objects/types';

const titles = '0123456789AB';
export const volumesPerSet = 3;
export const familyCount = titles.length / volumesPerSet;
export const shelfCount = familyCount + 1;
const solution = titles + '.'.repeat(volumesPerSet);
export const folioIds = Array.from(titles, (_, i) => 'folio' + i);
const openingPath = new Map<string, InstrumentMove>();
const recoveredPath = new Map<string, InstrumentMove>();
const unpacking: [number, number][] = [
  [0, 4],
  [2, 0],
  [2, 4],
  [2, 4],
  [3, 2],
  [3, 2],
  [3, 2],
  [4, 3],
  [1, 3],
  [1, 3],
  [1, 4],
  [0, 1],
  [0, 1],
  [0, 1],
  [4, 0],
  [2, 4],
  [2, 0],
  [2, 0],
  [4, 2],
  [1, 2],
  [0, 1],
  [4, 0],
  [4, 2]
];

function endsOfRows(state: string) {
  const ends: number[] = [];
  for (let row = 0; row < shelfCount; row++) {
    const offset = row * volumesPerSet;
    let free = offset;
    while (free < offset + volumesPerSet && state[free] !== '.') free++;
    ends.push(free);
  }
  return ends;
}

type Shift = { from: number; to: number };
function shifted(state: string, { from, to }: Shift) {
  const slots = state.split('');
  slots[to] = slots[from];
  slots[from] = '.';
  return slots.join('');
}

const initial = unpacking.reduce((state, [from, to]) => {
  const ends = endsOfRows(state);
  const source = ends[from] - 1;
  const after = shifted(state, { from: source, to: ends[to] });
  openingPath.set(after, { id: folioIds[titles.indexOf(state[source])], target: from });
  return after;
}, solution);
export const initialSeats = Array.from(titles, (book) => initial.indexOf(book));

export function validShelving(seats: number[]) {
  if (
    seats.length !== titles.length ||
    seats.some((seat) => !Number.isInteger(seat) || seat < 0 || seat >= solution.length)
  )
    return false;
  const occupied = new Set(seats);
  return (
    occupied.size === titles.length && seats.every((seat) => seat % volumesPerSet === 0 || occupied.has(seat - 1))
  );
}

export function rowDepth(seats: number[], row: number) {
  for (let i = 0; i < volumesPerSet; i++) if (!seats.includes(row * volumesPerSet + i)) return i;
  return volumesPerSet;
}

export function canRemove(seats: number[], book: number) {
  const seat = seats[book];
  return seat !== undefined && (seat % volumesPerSet === volumesPerSet - 1 || !seats.includes(seat + 1));
}

export function transferBook(seats: number[], move: InstrumentMove) {
  const book = folioIds.indexOf(move.id),
    row = move.target;
  if (
    row === undefined ||
    !Number.isInteger(row) ||
    row < 0 ||
    row >= shelfCount ||
    !canRemove(seats, book) ||
    Math.floor(seats[book] / volumesPerSet) === row
  )
    return null;
  const depth = rowDepth(seats, row);
  if (depth === volumesPerSet) return null;
  const after = seats.slice();
  after[book] = row * volumesPerSet + depth;
  return after;
}

type Visit = { parent: string; shift: Shift };
type Lineup = Map<string, Visit | null>;

function display(seats: number[]) {
  const slots = Array<string>(solution.length).fill('.');
  seats.forEach((slot, book) => (slots[slot] = titles[book]));
  return slots.join('');
}

function neighbours(state: string, firstRow: number, visit: (after: string, shift: Shift) => void) {
  const ends = endsOfRows(state);
  for (let source = firstRow; source < shelfCount; source++)
    for (let target = firstRow; target < shelfCount; target++) {
      if (
        source === target ||
        ends[source] === source * volumesPerSet ||
        ends[target] === (target + 1) * volumesPerSet
      )
        continue;
      const move = { from: ends[source] - 1, to: ends[target] };
      visit(shifted(state, move), move);
    }
}

function search(start: string, firstRow: number, goals: number[]) {
  const visits: Lineup = new Map([[start, null]]);
  const buckets: { state: string; steps: number }[][] = [];
  function priority(state: string) {
    let estimate = 0;
    for (const goal of goals) {
      const begin = goal * volumesPerSet,
        end = begin + volumesPerSet;
      let fixed = begin;
      while (fixed < end && state[fixed] === titles[fixed]) fixed++;
      if (fixed === end) continue;
      estimate += end - fixed;
      for (let slot = fixed; slot < end && state[slot] !== '.'; slot++) estimate++;
      const needed = titles.slice(fixed, end);
      for (let row = firstRow; row < shelfCount; row++) {
        if (row === goal) continue;
        let buried = false;
        for (let slot = row * volumesPerSet; slot < (row + 1) * volumesPerSet && state[slot] !== '.'; slot++) {
          if (needed.includes(state[slot])) buried = true;
          else if (buried) estimate++;
        }
      }
    }
    return estimate;
  }
  const initial = priority(start);
  (buckets[2 * initial] ??= []).push({ state: start, steps: 0 });
  let rank = 2 * initial;
  while (rank < buckets.length) {
    const current = buckets[rank]?.pop();
    if (!current) {
      rank++;
      continue;
    }
    const { state, steps } = current;
    if (rank === steps) return fromRoot(visits, state);
    neighbours(state, firstRow, (after, move) => {
      if (visits.has(after)) return;
      visits.set(after, { parent: state, shift: move });
      const score = steps + 1 + 2 * priority(after);
      (buckets[score] ??= []).push({ state: after, steps: steps + 1 });
      rank = Math.min(rank, score);
    });
  }
  return [];
}

function knownExit(start: string) {
  const visits: Lineup = new Map([[start, null]]);
  let layer = [start];
  for (let depth = 0; depth < 3; depth++) {
    const next: string[] = [];
    for (const state of layer) {
      neighbours(state, 0, (after, move) => {
        if (visits.has(after)) return;
        visits.set(after, { parent: state, shift: move });
        next.push(after);
      });
    }
    const meeting = next.find((state) => state === solution || openingPath.has(state) || recoveredPath.has(state));
    if (meeting) return fromRoot(visits, meeting);
    layer = next;
  }
  return null;
}

function toRoot(visits: Lineup, from: string): Shift[] {
  const back: Shift[] = [];
  for (let node = visits.get(from); node; node = visits.get(node.parent))
    back.push({ from: node.shift.to, to: node.shift.from });
  return back;
}

function fromRoot(visits: Lineup, to: string): Shift[] {
  return toRoot(visits, to)
    .reverse()
    .map((move) => ({ from: move.to, to: move.from }));
}

function itinerary(start: string) {
  const nearby = knownExit(start);
  if (nearby) return nearby;
  const path: Shift[] = [];
  let state = start;
  for (let row = 0; row < familyCount - 2; row++) {
    const offset = row * volumesPerSet,
      match = titles.slice(offset, offset + volumesPerSet);
    const spines = Array.from(state, (c) => (c === '.' || match.includes(c) ? c : 'x')).join('');
    const moves = search(spines, row, [row]);
    path.push(...moves);
    state = moves.reduce(shifted, state);
  }
  return [...path, ...search(state, familyCount - 2, [familyCount - 2, familyCount - 1])];
}

export function nextShelving(seats: number[]): InstrumentMove | null {
  const start = display(seats);
  if (start === solution) return null;
  const cached = openingPath.get(start) ?? recoveredPath.get(start);
  if (cached) return cached;
  if (recoveredPath.size > 1024) recoveredPath.clear();
  let state = start;
  for (const move of itinerary(start)) {
    recoveredPath.set(state, {
      id: folioIds[titles.indexOf(state[move.from])],
      target: Math.floor(move.to / volumesPerSet)
    });
    state = shifted(state, move);
  }
  return recoveredPath.get(start) ?? null;
}
