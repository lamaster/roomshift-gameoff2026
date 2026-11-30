import type { PlacedObject } from './estate';
import { mechanismOpening, nextMechanismMove, type MechanismMove } from './mechanism-sequence';

export type DemoGoal = 'solve' | 'lose';
type PlaybackMode = 'shuffle' | DemoGoal | 'idle';
type PlaybackActions = {
  focus: (move: MechanismMove) => boolean;
  moved: (move: MechanismMove, opening: boolean, automatic?: boolean) => void;
  prepared: () => void;
};

export class ObjectPlayback {
  mode: PlaybackMode;
  private index = 0;
  private elapsed = 0;
  private wait = 0;
  private replyElapsed = 0;
  private next: MechanismMove | null = null;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  constructor(
    private item: PlacedObject,
    private actions: PlaybackActions
  ) {
    this.mode = item.staged ? 'shuffle' : 'idle';
  }
  stop() {
    this.mode = 'idle';
    this.next = null;
    this.wait = 0;
    this.replyElapsed = 0;
  }
  toggle(goal: DemoGoal) {
    if (this.mode === 'shuffle' || this.item.solved || (goal === 'lose' && !this.item.design.instrument?.lossHint))
      return;
    const playing = this.mode === goal;
    this.stop();
    if (!playing) this.mode = goal;
  }
  tick(dt: number, framed: boolean) {
    if (!framed) return;
    if (this.mode === 'idle') {
      const action = this.item.response;
      if (!action || this.item.staged || this.item.moving) {
        this.replyElapsed = 0;
        return;
      }
      this.replyElapsed += dt;
      if (this.replyElapsed < 0.45) return;
      this.replyElapsed = 0;
      const move = { action, target: action.target ?? 0 };
      if (this.item.movePart(move)) this.actions.moved(move, false, true);
      return;
    }
    this.replyElapsed = 0;
    this.elapsed += dt;
    this.wait -= dt;
    if (this.item.moving) return;
    if (this.mode === 'shuffle') {
      this.shuffle();
      return;
    }
    if (this.wait > 0) return;
    if (!this.next) {
      const next = nextMechanismMove(this.item.design, this.item.pose.value, this.mode);
      if (!next) {
        this.mode = 'idle';
        return;
      }
      this.next = next;
      const reframed = this.actions.focus(next);
      this.wait = reframed && !this.reduced ? 0.5 : 0.06;
      return;
    }
    const move = this.next;
    this.next = null;
    const automatic = !!this.item.response && move.action?.id === this.item.response.id;
    if (!this.item.movePart(move)) {
      this.mode = 'idle';
      return;
    }
    this.actions.moved(move, false, automatic);
    this.wait = this.item.design.instrument?.lossHint
      ? 0.12
      : this.item.design.slidingRails
        ? 0.38
        : this.item.design.placement && !this.item.design.placement.slide
          ? 0.48
          : 0.26;
    if (this.item.solved) this.mode = 'idle';
  }
  private shuffle() {
    const item = this.item,
      opening = mechanismOpening(item.design);
    const hold = this.reduced ? 0.32 : 0.65,
      uncover = 0.26;
    item.pose.previewCover = Math.max(0, Math.min(1, 1 - (this.elapsed - hold) / uncover));
    if (this.elapsed < hold + uncover || this.wait > 0) return;
    const move = opening.moves[this.index];
    if (!move) {
      item.staged = false;
      this.mode = 'idle';
      this.actions.prepared();
      return;
    }
    if (!item.movePart(move)) throw new Error('Unplayable opening for ' + item.design.id);
    this.index++;
    this.actions.moved(move, true);
    const trace = item.design.instrument?.handles.some(
      (handle) => handle.kind === 'trace' && handle.id === move.action?.id
    );
    const grooveBeat = trace ? Math.min(0.135, 3.7 / opening.moves.length) : 0.135;
    this.wait = item.design.slidingRails
      ? 0.23
      : item.design.placement
        ? item.design.placement.slide
          ? 0.145
          : 0.22
        : grooveBeat;
    if (this.index === opening.moves.length) this.wait = 0.32;
  }
}
