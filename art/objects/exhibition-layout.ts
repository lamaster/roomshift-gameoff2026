import type {
  Control,
  Instrument,
  InstrumentHandle,
  InstrumentMove,
  ReadControl,
  Words,
  XYZ
} from '../../src/objects/types';

export const slotMasks = [0b10111, 0b10001];
export const pitch = 0.28;
export const rowHeight = [1.6, 2.04];
export const toothX = (column: number) => (column - 2) * pitch;
export const profiles = [
  {
    id: 'closeComb',
    interval: 1,
    rack: [-0.893, 1.09, 0.425] as XYZ,
    label: ['Ближние зубцы', 'Close-set comb'] as Words,
    tone: 468
  },
  {
    id: 'middleComb',
    interval: 2,
    rack: [-0.396, 1.165, 0.46] as XYZ,
    label: ['Средние зубцы', 'Middle-span comb'] as Words,
    tone: 392
  },
  {
    id: 'bridgeComb',
    interval: 4,
    rack: [0.521, 1.231, 0.495] as XYZ,
    label: ['Широкие зубцы', 'Wide-span comb'] as Words,
    tone: 311
  }
];
const names = profiles.map((p) => p.id);
const boltId = 'vaultBolt';
export const boltLabel: Words = ['Выдвижной засов', 'Draw the bolt'];
export const boltAt: XYZ = [-0.39, 0.665, 0.463];
export const boltStroke = 0.71;
export const boltPoint = (amount: number): XYZ => [boltAt[0] + amount * boltStroke, boltAt[1], boltAt[2]];

export function position(index: number, seat: number): XYZ {
  const p = profiles[index];
  if (!seat) return p.rack;
  const row = Math.floor((seat - 1) / 5),
    left = (seat - 1) % 5;
  return [toothX(left + p.interval / 2), rowHeight[row] + 0.152 + 0.026 * index, p.rack[2]];
}
const options = profiles.map(({ interval }) => {
  const seats = [0];
  slotMasks.forEach((mask, row) => {
    for (let left = 0; left + interval < 5; left++) {
      const teeth = (1 << left) | (1 << (left + interval));
      if ((mask & teeth) === teeth) seats.push(1 + 5 * row + left);
    }
  });
  return seats;
});
function toothMask(index: number, seat: number) {
  return seat ? (1 << (seat - 1)) | (1 << (seat - 1 + profiles[index].interval)) : 0;
}
const required = slotMasks[0] | (slotMasks[1] << 5);
export const coverage = (values: number[]) =>
  values.slice(0, 3).reduce((mask, seat, i) => mask | toothMask(i, seat), 0);
export const available = (index: number, values: number[]) => {
  let blocked = 0;
  for (let i = 0; i < profiles.length; i++) if (i !== index) blocked |= toothMask(i, values[i]);
  return options[index].filter((seat) => seat !== values[index] && !(toothMask(index, seat) & blocked));
};
export const solution = [1, 3, 6];
export const initial = [0, 0, 0];
export const controls: Control[] = profiles.map((p, index) => ({
  id: p.id,
  label: p.label,
  point: p.rack,
  axis: [0, 0, 1],
  step: 0,
  min: 0,
  max: 10,
  start: initial[index],
  goal: solution[index],
  voice: 'metal'
}));
controls.push({
  id: boltId,
  label: boltLabel,
  point: boltAt,
  axis: [1, 0, 0],
  step: 0,
  min: 0,
  max: 1,
  start: 0,
  goal: 1,
  voice: 'metal'
});
export const snapshot = (read: ReadControl) => controls.map((control) => read(control.id));
export function valid(values: number[]) {
  if (values.length !== 4 || (values[3] !== 0 && values[3] !== 1)) return false;
  let used = 0;
  for (let i = 0; i < profiles.length; i++) {
    if (!options[i].includes(values[i])) return false;
    const teeth = toothMask(i, values[i]);
    if (teeth & used) return false;
    used |= teeth;
  }
  return !values[3] || used === required;
}
function apply(values: number[], move: InstrumentMove) {
  if (!valid(values) || values[3]) return null;
  const next = values.slice();
  if (move.id === boltId) {
    if (move.target !== 1 || coverage(values) !== required) return null;
    next[3] = 1;
  } else {
    const i = names.indexOf(move.id);
    if (i < 0 || !available(i, values).includes(move.target)) return null;
    next[i] = move.target;
  }
  return next;
}
const code = (v: number[]) => v[0] + v[1] * 11 + v[2] * 121;
const towardsSolution = new Map<number, InstrumentMove | null>([[code(solution), null]]);
const queue = [solution];
for (let head = 0; head < queue.length; head++) {
  const current = queue[head];
  for (let i = 0; i < profiles.length; i++)
    for (const seat of available(i, current)) {
      const next = current.slice();
      next[i] = seat;
      const key = code(next);
      if (towardsSolution.has(key)) continue;
      towardsSolution.set(key, { id: names[i], target: current[i] });
      queue.push(next);
    }
}
export function nextMove(values: number[]): InstrumentMove | null {
  if (!valid(values) || values[3]) return null;
  if (coverage(values) === required) return { id: boltId, target: 1 };
  return towardsSolution.get(code(values)) ?? null;
}
const handles: InstrumentHandle[] = profiles.map((profile, i) => ({
  id: profile.id,
  label: profile.label,
  kind: 'drop',
  point: (r) => position(i, r(profile.id)),
  planeNormal: [0, 0, 1],
  tone: profile.tone,
  targets: (r) => available(i, snapshot(r)).map((value) => ({ value, point: position(i, value) }))
}));
handles.push({
  id: boltId,
  label: boltLabel,
  kind: 'drop',
  point: (r) => boltPoint(r(boltId)),
  planeNormal: [0, 0, 1],
  tone: 153,
  targets: (r) => (r(boltId) ? [] : [{ value: 1, point: boltPoint(1) }])
});
export const instrument: Instrument = { handles, apply, next: nextMove };
