import type { Control, HouseObject, InstrumentMove, ReadControl } from './types';

export type MechanismMove =
  | { control: Control; target: number; action?: undefined; prior?: never }
  | { control?: undefined; action: InstrumentMove; target: number; prior?: number[] };
type Opening = { assembled: number[]; moves: MechanismMove[] };
const openings = new WeakMap<HouseObject, Opening>();

export function nextMechanismMove(
  design: HouseObject,
  read: ReadControl,
  demo?: 'solve' | 'lose'
): MechanismMove | null {
  if (design.isSolved?.(read)) return null;
  if (design.instrument) {
    const values = design.controls.map((c) => read(c.id));
    const director =
      demo === 'lose' ? design.instrument.lossHint : demo === 'solve' ? design.instrument.winHint : undefined;
    const action = director
      ? director(values)
      : (design.instrument.automatic?.(values) ?? design.instrument.next(values));
    return action ? { action, target: action.target ?? 0 } : null;
  }
  const hint = design.hint?.(read);
  const control = design.hint
    ? design.controls.find((c) => c.id === hint?.id)
    : design.controls.find((c) => read(c.id) !== c.goal);
  if (!control) return null;
  const from = read(control.id),
    goal = hint?.target ?? control.goal;
  if (design.placement || design.slidingRails) return { control, target: goal };
  const count = control.max - control.min + 1;
  const clockwise = (goal - from + count) % count;
  const direction = control.wrap ? (clockwise <= count / 2 ? 1 : -1) : Math.sign(goal - from);
  const target = control.wrap
    ? control.min + ((from - control.min + direction + count) % count)
    : from + direction;
  return target === from ? null : { control, target };
}

export function mechanismOpening(design: HouseObject): Opening {
  const cached = openings.get(design);
  if (cached) return cached;
  const setup = design.instrument?.setup;
  if (setup) {
    const prior = design.controls.map((control) => control.start);
    const opening = {
      assembled: setup.assembled(),
      moves: [{ action: setup.action, target: setup.action.target ?? 0, prior }]
    };
    openings.set(design, opening);
    return opening;
  }
  const values = new Map(design.controls.map((c) => [c.id, c.start]));
  const read = (id: string) => values.get(id)!;
  const moves: MechanismMove[] = [];
  const seen = new Set<string>();
  for (let next = nextMechanismMove(design, read); next; next = nextMechanismMove(design, read)) {
    const signature = [...values.values()].join(',');
    if (seen.has(signature)) throw new Error('Cyclic opening for ' + design.id);
    seen.add(signature);
    if (next.action && design.instrument) {
      const prior = [...values.values()],
        after = design.instrument.apply(prior.slice(), next.action);
      if (!after || after.length !== prior.length) throw new Error('Invalid opening for ' + design.id);
      moves.push({ action: next.action, target: next.target, prior });
      design.controls.forEach((control, i) => values.set(control.id, after[i]));
    } else if (next.control) {
      moves.push({ control: next.control, target: read(next.control.id) });
      values.set(next.control.id, next.target);
    }
  }
  if (design.instrument && !design.isSolved?.(read)) throw new Error('Incomplete demonstration for ' + design.id);
  const opening = { assembled: design.controls.map((c) => read(c.id)), moves: moves.reverse() };
  openings.set(design, opening);
  return opening;
}
