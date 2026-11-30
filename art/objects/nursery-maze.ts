import type { InstrumentMove, ReadControl, XYZ } from '../../src/objects/types';
export const columns = 9,
  rows = 7;
const count = columns * rows;
const cell = (x: number, y: number) => y * columns + x;
export const initialNode = cell(0, 3),
  outlet = cell(8, 3);
export const studNode = (read: ReadControl) => cell(read('column'), read('row'));
export const studFlags = (read: ReadControl) => read('sun') + 2 * read('moon');
export const points: XYZ[] = Array.from({ length: count }, (_, node) => [
  ((node % columns) - 4) * 0.237,
  1.704 + (Math.floor(node / columns) - 3) * 0.203,
  0.291
]);

type Waypoint = [number, number];
const runs: Waypoint[][] = [
  [
    [0, 3],
    [1, 3],
    [1, 4],
    [2, 4],
    [2, 5],
    [4, 5]
  ],
  [
    [1, 3],
    [1, 2],
    [2, 2],
    [2, 1],
    [1, 1],
    [1, 0],
    [0, 0]
  ],
  [
    [0, 3],
    [0, 5],
    [1, 5],
    [1, 6],
    [0, 6]
  ],
  [
    [1, 6],
    [3, 6],
    [3, 5]
  ],
  [
    [2, 4],
    [3, 4],
    [3, 3],
    [4, 3]
  ],
  [
    [2, 2],
    [2, 3],
    [3, 3]
  ],
  [
    [1, 2],
    [0, 2],
    [0, 1]
  ],
  [
    [2, 1],
    [4, 1]
  ],
  [
    [3, 1],
    [3, 0],
    [2, 0]
  ],
  [
    [3, 1],
    [3, 2]
  ],
  [
    [4, 5],
    [4, 6],
    [6, 6],
    [6, 5],
    [7, 5],
    [7, 4],
    [8, 4],
    [8, 6]
  ],
  [
    [7, 5],
    [7, 6],
    [8, 6]
  ],
  [
    [4, 5],
    [5, 5],
    [5, 4],
    [6, 4],
    [6, 3],
    [8, 3]
  ],
  [
    [6, 4],
    [7, 4]
  ],
  [
    [5, 4],
    [4, 4],
    [4, 3],
    [5, 3],
    [5, 2],
    [6, 2],
    [6, 3]
  ],
  [
    [4, 3],
    [4, 2]
  ],
  [
    [4, 1],
    [5, 1],
    [5, 0],
    [6, 0],
    [6, 1],
    [7, 1],
    [7, 2],
    [8, 2],
    [8, 0],
    [7, 0]
  ],
  [
    [4, 1],
    [4, 0]
  ],
  [
    [6, 1],
    [6, 2]
  ]
];
const graph = points.map(() => [] as number[]);
for (const run of runs) {
  for (let i = 1; i < run.length; i++) {
    let [x, y] = run[i - 1];
    const [endX, endY] = run[i],
      dx = Math.sign(endX - x),
      dy = Math.sign(endY - y);
    if (dx && dy) throw new Error('Dolls’ house grooves must be horizontal or vertical.');
    while (x !== endX || y !== endY) {
      const from = cell(x, y);
      x += dx;
      y += dy;
      const to = cell(x, y);
      graph[from].push(to);
      graph[to].push(from);
    }
  }
}
export const grooveNeighbors: ReadonlyArray<readonly number[]> = graph;
export type Latch = 'sun' | 'moon';
const sun = cell(2, 0),
  moon = cell(7, 6);
export const trips: { latch: Latch; node: number; side: number }[] = [
  { latch: 'sun', node: sun, side: -1 },
  { latch: 'moon', node: moon, side: -1 }
];
export const gates: { from: number; to: number; latch: Latch; openAt: 0 | 1; side: number }[] = [
  { from: cell(3, 5), to: cell(4, 5), latch: 'sun', openAt: 1, side: -1 },
  { from: cell(3, 3), to: cell(4, 3), latch: 'moon', openAt: 1, side: -1 },
  { from: cell(3, 1), to: cell(4, 1), latch: 'moon', openAt: 1, side: 1 },
  { from: cell(6, 3), to: cell(7, 3), latch: 'moon', openAt: 1, side: -1 },
  { from: cell(7, 3), to: outlet, latch: 'sun', openAt: 0, side: 1 }
];

function connected(from: number, to: number, flags: number) {
  const gate = gates.find(
    (gate) => (gate.from === from && gate.to === to) || (gate.from === to && gate.to === from)
  );
  return !gate || Number(Boolean(flags & (gate.latch === 'sun' ? 1 : 2))) === gate.openAt;
}
const openNeighbors = Array.from({ length: 4 }, (_, flags) =>
  graph.map((neighbors, node) => neighbors.filter((to) => connected(node, to, flags)))
);
export function destinations(node: number, flags: number) {
  return openNeighbors[flags][node];
}
const changedFlags = (at: number, flags: number) => flags ^ (at === sun ? 1 : at === moon ? 2 : 0);
const encode = (node: number, flags: number) => node + flags * count;
const entry = encode(initialNode, 0),
  finish = encode(outlet, 2);

const reverse = Array.from({ length: 4 * count }, () => [] as number[]);
const reachable = new Uint8Array(reverse.length);
const frontier = [entry];
reachable[entry] = 1;
for (let i = 0; i < frontier.length; i++) {
  const state = frontier[i],
    node = state % count,
    flags = Math.floor(state / count);
  if (node === outlet) continue;
  for (const to of destinations(node, flags)) {
    const after = encode(to, changedFlags(to, flags));
    reverse[after].push(state);
    if (!reachable[after]) {
      reachable[after] = 1;
      frontier.push(after);
    }
  }
}
const towardsExit = new Int16Array(reverse.length).fill(-1);
const search = [finish];
towardsExit[finish] = finish;
for (let i = 0; i < search.length; i++) {
  const state = search[i];
  for (const before of reverse[state]) {
    if (towardsExit[before] !== -1) continue;
    towardsExit[before] = state;
    search.push(before);
  }
}

export function validMaze(read: ReadControl) {
  const x = read('column'),
    y = read('row'),
    released = read('released'),
    opened = read('opened');
  const node = cell(x, y),
    state = encode(node, studFlags(read));
  return (
    Number.isInteger(x) &&
    x >= 0 &&
    x < columns &&
    Number.isInteger(y) &&
    y >= 0 &&
    y < rows &&
    [0, 1].includes(read('sun')) &&
    [0, 1].includes(read('moon')) &&
    towardsExit[state] >= 0 &&
    released === Number(node === outlet) &&
    (opened === 0 || (opened === 1 && released === 1))
  );
}

export function nextMazeMove(values: number[]): InstrumentMove | null {
  const [x, y, released, opened, sunOn, moonOn] = values;
  if (opened) return null;
  if (released) return { id: 'grip', target: 1 };
  const after = towardsExit[encode(cell(x, y), sunOn + 2 * moonOn)];
  return after >= 0 ? { id: 'stud', target: after % count } : null;
}

export function shiftStud(values: number[], move: InstrumentMove) {
  const [x, y, released, opened, sunOn, moonOn] = values,
    flags = sunOn + 2 * moonOn;
  if (opened) return null;
  if (move.id === 'grip')
    return released && (move.target === undefined || move.target === 1) ? [x, y, 1, 1, sunOn, moonOn] : null;
  const to = move.target;
  if (move.id !== 'stud' || released || to === undefined || !destinations(cell(x, y), flags).includes(to))
    return null;
  const after = changedFlags(to, flags);
  return [to % columns, Math.floor(to / columns), Number(to === outlet), 0, after & 1, after >> 1];
}

function routesTo(destination: number, neighbors: ReadonlyArray<readonly number[]>) {
  const back = new Map<number, number>([[destination, destination]]),
    pending = [destination];
  for (let i = 0; i < pending.length; i++) {
    const node = pending[i];
    for (const adjacent of neighbors[node]) {
      if (back.has(adjacent)) continue;
      back.set(adjacent, node);
      pending.push(adjacent);
    }
  }
  return back;
}
const routes = new Map<number, Map<number, number>>();
export function pinRoute(read: ReadControl) {
  const node = studNode(read),
    flags = studFlags(read),
    state = encode(node, flags);
  const cached = routes.get(state);
  if (cached) return cached;
  const paths = routesTo(node, openNeighbors[flags]);
  const frontier = Array.from(paths.keys());
  for (let i = 0; i < frontier.length; i++) {
    const to = frontier[i];
    for (const from of graph[to]) {
      if (paths.has(from)) continue;
      paths.set(from, to);
      frontier.push(from);
    }
  }
  routes.set(state, paths);
  return paths;
}
