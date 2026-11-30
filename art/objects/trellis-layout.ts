import type { InstrumentMove, ReadControl } from '../../src/objects/types';

export const pitch = 1.34;
export const pathMasks = [6, 7, 12, 6, 5, 12, 10, 9, 3, 11, 3, 14];
export const rackNames = ['northRack', 'southRack', 'avenueRack'];
export const racks = [
  [0, 1, 2],
  [6, 7, 8],
  [1, 4, 7]
];
export const walkingDirections = [
  { dx: 0, dz: -1, out: 1, back: 4, id: 'stepNorth' },
  { dx: 1, dz: 0, out: 2, back: 8, id: 'stepEast' },
  { dx: 0, dz: 1, out: 4, back: 1, id: 'stepSouth' },
  { dx: -1, dz: 0, out: 8, back: 2, id: 'stepWest' }
];
export type Position = [number, number];
export type GardenState = [number, number, number];

interface Layout {
  slots: number[];
  flags: number;
  where: number[];
  places: Position[];
  next: number[];
}

function coordinates(slot: number, flags: number): Position {
  if (slot < 9) return [(slot % 3) - 1, Math.floor(slot / 3) - 1];
  const rack = slot - 9,
    station = flags & (1 << rack) ? 2 : -2;
  return rack === 2 ? [0, station] : [station, rack === 0 ? -1 : 1];
}

function layout(slots: number[], flags: number): Layout {
  const where = slots.map(() => 0);
  slots.forEach((tile, position) => (where[tile] = position));
  return { slots, flags, where, places: where.map((slot) => coordinates(slot, flags)), next: [] };
}

const allLayouts = [
  layout(
    pathMasks.map((_, i) => i),
    0
  )
];
const signature = (slots: number[], flags: number) => flags + '|' + slots.join(',');
const layoutIds = new Map([[signature(allLayouts[0].slots, 0), 0]]);
for (let at = 0; at < allLayouts.length; at++) {
  const frame = allLayouts[at];
  for (const [rack, line] of racks.entries()) {
    const step = frame.flags & (1 << rack) ? -1 : 1,
      loop = [9 + rack, ...line],
      tiles = frame.slots.slice();
    loop.forEach((slot, k) => {
      tiles[loop[(k + 4 + step) % 4]] = frame.slots[slot];
    });
    const flags = frame.flags ^ (1 << rack),
      key = signature(tiles, flags);
    let index = layoutIds.get(key);
    if (index === undefined) {
      index = allLayouts.length;
      layoutIds.set(key, index);
      allLayouts.push(layout(tiles, flags));
    }
    frame.next.push(index);
  }
}
export const gardenLayouts: readonly Layout[] = allLayouts;
export const initialGarden: GardenState = [0, 3, 0];
export const readGarden = (read: ReadControl): GardenState => [
  read('layout'),
  read('lanternSeat'),
  read('gateStage')
];

function links(frame: Layout, tile: number) {
  const at = frame.where[tile];
  if (at >= 9) return [];
  const x = at % 3,
    z = Math.floor(at / 3);
  return walkingDirections.flatMap((dir) => {
    const nx = x + dir.dx,
      nz = z + dir.dz;
    if (nx < 0 || nx > 2 || nz < 0 || nz > 2) return [];
    const next = frame.slots[nz * 3 + nx];
    return pathMasks[tile] & dir.out && pathMasks[next] & dir.back ? [{ dir: dir.id, tile: next }] : [];
  });
}
const linksByLayout = gardenLayouts.map((frame) => pathMasks.map((_, tile) => links(frame, tile)));
export const walks = ([index, tile]: GardenState) => linksByLayout[index][tile];
export function atGardenGate([index, tile, stage]: GardenState) {
  return stage > 0 && gardenLayouts[index].where[tile] === 0 && (pathMasks[tile] & 1) !== 0;
}
export function gardenMove(state: GardenState, move: InstrumentMove): GardenState | null {
  const [index, tile, stage] = state;
  if (stage === 2) return null;
  const rack = rackNames.findIndex((id) => move.id === id || move.id === id + 'Grip');
  if (rack !== -1) {
    const current = Number(!!(gardenLayouts[index].flags & (1 << rack)));
    if (move.target !== undefined && move.target !== 1 - current) return null;
    return [gardenLayouts[index].next[rack], tile, stage];
  }
  if (move.id === 'gateLatch') return atGardenGate(state) ? [index, tile, 2] : null;
  const dest = walks(state).find((link) =>
    move.id === 'lampCart' ? link.tile === move.target : link.dir === move.id
  );
  return dest ? [index, dest.tile, stage || Number(gardenLayouts[index].where[dest.tile] === 5)] : null;
}
export function gardenMoves(state: GardenState): InstrumentMove[] {
  if (state[2] === 2) return [];
  const shifts = rackNames.map((id, i) => ({ id, target: Number(!(gardenLayouts[state[0]].flags & (1 << i))) }));
  const steps = walks(state).map(({ tile }) => ({ id: 'lampCart', target: tile }));
  return [...shifts, ...steps, ...(atGardenGate(state) ? [{ id: 'gateLatch' }] : [])];
}

const encode = ([index, tile, stage]: GardenState) => (index * pathMasks.length + tile) * 3 + stage;
const reachable = new Map<number, GardenState>([[encode(initialGarden), initialGarden]]);
const graphQueue: GardenState[] = [initialGarden],
  goals: number[] = [];
const previous = new Map<number, { from: number; move: InstrumentMove }[]>();
for (let at = 0; at < graphQueue.length; at++) {
  const state = graphQueue[at],
    from = encode(state);
  if (state[2] === 2) {
    goals.push(from);
    continue;
  }
  for (const move of gardenMoves(state)) {
    const next = gardenMove(state, move)!,
      code = encode(next);
    let list = previous.get(code);
    if (!list) {
      list = [];
      previous.set(code, list);
    }
    list.push({ from, move });
    if (!reachable.has(code)) {
      reachable.set(code, next);
      graphQueue.push(next);
    }
  }
}
const towardsGate = new Map<number, InstrumentMove>(),
  visited = new Set(goals);
for (let at = 0; at < goals.length; at++) {
  for (const { from, move } of previous.get(goals[at]) ?? []) {
    if (visited.has(from)) continue;
    visited.add(from);
    towardsGate.set(from, move);
    goals.push(from);
  }
}
export const gardenNext = (state: GardenState) => towardsGate.get(encode(state)) ?? null;
export const allGardenSeats = pathMasks.map((_, id) => id).filter((id) => id !== 3 && id !== 5);
export const names = [
  'layout',
  'lanternSeat',
  'gateStage',
  'cartX',
  'cartZ',
  ...allGardenSeats.flatMap((id) => ['bedX' + id, 'bedZ' + id]),
  ...rackNames.map((id) => id + 'Offset')
];
export function valuesFor(state: GardenState): number[] {
  const [index, tile] = state,
    points = gardenLayouts[index].places;
  return [
    ...state,
    ...points[tile],
    ...allGardenSeats.flatMap((id) => points[id]),
    ...racks.map((_, rack) => Number(!!(gardenLayouts[index].flags & (1 << rack))))
  ];
}
export function validGarden(read: ReadControl) {
  const state = readGarden(read),
    key = encode(state);
  if (
    !state.every(Number.isInteger) ||
    !reachable.has(key) ||
    !gardenLayouts[state[0]] ||
    state[1] < 0 ||
    state[1] >= pathMasks.length ||
    state[2] < 0 ||
    state[2] > 2
  )
    return false;
  return valuesFor(state).every((v, i) => read(names[i]) === v);
}
