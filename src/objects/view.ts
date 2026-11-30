import * as T from 'three';
import { Sound, haptic } from '../feedback';
import { PostFoley } from '../../art/objects/post-foley';
import { RoomWalk } from './room-walk';
import { WheelPlacementView } from './wheel-placement';
import { SlidingTileView } from './sliding-tiles';
import { KeyPickup } from './key-pickup';
import { InstrumentView } from './instrument-view';
import { ParlourEncounter } from './parlour-encounter';
import { ObjectPlayback, type DemoGoal } from './object-playback';
import type { MechanismMove } from './mechanism-sequence';
import { difference, detent, PlacedObject } from './estate';
import type { Control, DiagnosticRun, Voice, Words } from './types';

const el = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E;
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(x, hi));
const frequencies: Record<Voice, number> = {
  wood: 133,
  metal: 298,
  glass: 691,
  bell: 530,
  water: 277,
  paper: 170,
  spark: 185,
  wheel: 207,
  air: 124,
  gear: 169
};
type SliderPlane = { plane: T.Plane; origin: T.Vector3; step: T.Vector3 };
type Drag = {
  pointer: number;
  c: Control;
  origin: T.Vector2;
  value: number;
  point: T.Vector3 | null;
  slider: SliderPlane | null;
  angle: number;
  track: T.Vector2;
  lastNotch: number;
  travel: number;
  reverse: boolean;
  blocked: boolean;
};

export class ObjectView {
  item: PlacedObject | null = null;
  ready = false;
  private age = 0;
  private idle = 0;
  private gesture: Drag | null = null;
  private wheels: WheelPlacementView | null = null;
  private tiles: SlidingTileView | null = null;
  private instrument: InstrumentView | null = null;
  private pickup: KeyPickup | null = null;
  private playback: ObjectPlayback | null = null;
  private encounter: ParlourEncounter | null = null;
  private ray = new T.Raycaster();
  private plane = new T.Plane();
  private keys = new Map<string, HTMLButtonElement>();
  private activeId = '';
  private tipWasVisible = false;
  private completed = false;
  private rewardSeated = false;
  private reported = false;
  private chapter = false;
  private plannedSound = false;
  private postSound: PostFoley | null = null;
  private hintTime = 0;
  private tested = false;
  private pendingDiagnostic: DiagnosticRun | null = null;
  private heardStop = false;
  private statusTime = 0;
  private touched = false;
  private hoverTime = 0;
  private lastStation = -1;
  private strokes = new Map<string, number>();
  get inCutscene() {
    return !!this.encounter?.active;
  }
  get matchScene() {
    return this.encounter?.stage;
  }
  get canDirectMatch() {
    return (
      !!this.encounter &&
      !this.encounter.active &&
      this.sequence !== 'shuffle' &&
      !this.item?.staged &&
      !this.item?.solved
    );
  }
  directCamera(camera: T.PerspectiveCamera) {
    this.encounter?.camera(camera);
  }
  leaveHover() {
    this.instrument?.leaveHover();
  }
  get testing() {
    return !!(this.pendingDiagnostic || this.item?.pose.diagnostic);
  }
  get sequence() {
    return this.playback?.mode ?? 'idle';
  }
  constructor(
    private canvas: HTMLCanvasElement,
    private cam: T.PerspectiveCamera,
    private sound: Sound,
    private persist: (item: PlacedObject, event: 'move' | 'reset' | 'ready' | 'reply') => void,
    private back: () => void,
    readonly walk: RoomWalk,
    private surface: (ray: T.Raycaster) => T.Intersection | undefined,
    private onKeyTaken: (item: PlacedObject) => void
  ) {
    const bind = (id: string, action: () => void) => {
      const button = el<HTMLButtonElement>(id);
      let finger = -1,
        startX = 0,
        startY = 0,
        lastTouch = -Infinity;
      button.onpointerdown = (e) => {
        if (e.isPrimary && e.pointerType === 'touch') {
          finger = e.pointerId;
          startX = e.clientX;
          startY = e.clientY;
        }
      };
      button.onpointercancel = () => {
        finger = -1;
      };
      button.onpointerup = (e) => {
        if (e.pointerId !== finger) return;
        finger = -1;
        if (
          Math.hypot(e.clientX - startX, e.clientY - startY) > 10 ||
          !button.contains(document.elementFromPoint(e.clientX, e.clientY))
        )
          return;
        e.preventDefault();
        lastTouch = performance.now();
        action();
      };
      button.onclick = (e) => {
        if (e.detail === 0 || performance.now() - lastTouch > 650) action();
      };
    };
    bind('objectBack', this.back);
    bind('matchRewind', () => {
      if (this.encounter?.rewind()) this.canvas.focus({ preventScroll: true });
    });
    bind('stationNext', () => this.changeStation(1));
    bind('installationHint', () => this.requestHint());
    bind('objectReset', () => {
      if (!this.item || this.inCutscene || this.sequence !== 'idle' || (this.chapter && this.item.solved)) return;
      this.cancel();
      this.item.stageAssembled();
      this.startPlayback(this.item);
      this.persist(this.item, 'reset');
      this.plannedSound = false;
      this.idle = 0.5;
      this.completed = false;
      this.statusTime = 0;
      this.touched = false;
      this.hintTime = 0;
      this.tested = false;
      this.postSound?.reset(this.item.pose);
      this.updateHintButton();
      this.status();
      this.canvas.focus({ preventScroll: true });
    });
  }
  private frameMove(move: MechanismMove) {
    const it = this.item,
      stations = it?.design.installation?.stations;
    if (!it || !stations) return false;
    const id = move.action?.id ?? move.control?.id;
    if (!id) return false;
    const handle = it.design.instrument?.handles.find((h) => h.id === id);
    if (move.action && !handle) return false;
    const at = handle ? it.world(handle.point(it.pose.value)) : it.anchor(id);
    if (it.design.placement) at.lerp(it.seatWorld(move.target), 0.5);
    const next = stations.findIndex((s) => s.controls.includes(id));
    if (next >= 0 && (next !== this.walk.station || (it.design.installation?.walkway && !this.walk.atControls))) {
      this.walk.visit(next);
      if (!it.design.installation?.walkway) this.walk.framePoint(at);
      return true;
    }
    if (next >= 0 && stations[next].objectView) {
      if (this.inFrame(at.clone(), 0.98)) return false;
      this.walk.framePoint(it.world(stations[next].look));
      return true;
    }
    if (this.inFrame(at.clone(), 0.64)) return false;
    this.walk.framePoint(at);
    return true;
  }
  private startPlayback(item: PlacedObject) {
    this.encounter?.close();
    this.encounter = item.design.instrument?.lossHint
      ? new ParlourEncounter(
          item,
          this.sound,
          () => {
            this.playback?.stop();
            this.cancel();
            this.ready = false;
            this.guide(false);
            this.hintTime = 0;
          },
          () => {
            this.instrument?.prepare();
            this.playback?.stop();
            this.completed = false;
            this.plannedSound = false;
            this.statusTime = 0;
            this.hintTime = 0;
            this.touched = false;
            this.ready = true;
            this.persist(item, 'reset');
            this.status();
            this.updateHintButton();
            this.canvas.focus({ preventScroll: true });
          }
        )
      : null;
    this.playback = new ObjectPlayback(item, {
      focus: (move) => this.frameMove(move),
      moved: (move, opening, automatic) => {
        if (move.action) {
          this.activeId = move.action.id;
          if (opening && this.walk.active) this.frameMove(move);
          this.instrument?.feedback(move.action.id);
          if (!opening) this.changedAction(move.action.id, automatic);
          return;
        }
        this.activeId = move.control.id;
        if (opening) {
          if (this.walk.active) this.frameMove(move);
          this.strike(move.control);
        } else this.changed(move.control);
      },
      prepared: () => {
        this.instrument?.prepare();
        this.completed = false;
        this.plannedSound = false;
        this.tested = false;
        if (this.walk.active) this.walk.visit(0);
        this.postSound?.reset(item.pose);
        this.status();
        this.updateHintButton();
        this.persist(item, 'ready');
      }
    });
  }
  toggleAssembly(goal: DemoGoal = 'solve') {
    if (!this.item || this.inCutscene || this.item.staged || this.item.solved) return;
    if (!this.canDirectMatch && (goal === 'lose' || (!this.ready && this.sequence !== 'solve'))) return;
    this.cancel();
    this.guide(false);
    this.hintTime = 0;
    this.playback?.toggle(goal);
    this.ready = this.sequence === 'idle' && !this.item.moving && !this.item.response;
    this.status();
    this.canvas.focus({ preventScroll: true });
  }
  private text(w: Words) {
    return w[1];
  }
  private label(id: string, name: string) {
    el(id).setAttribute('aria-label', name);
  }
  private updateHintButton() {
    const it = this.item;
    if (!it) return;
    const words: Words =
      it.design.diagnose && !this.tested
        ? ['Проверить механизм', 'Test mechanism']
        : ['Показать ход', 'Show a move'];
    this.label('installationHint', this.text(words));
    document
      .getElementById('installationHintIcon')!
      .setAttribute('href', it.design.diagnose && !this.tested ? '#i-test' : '#i-hint');
  }
  open(item: PlacedObject, room: string, independent: boolean, chapter = false) {
    item.setPractice(independent);
    this.rewardSeated = item.phase >= (item.design.rewardView?.reveal?.to ?? 1);
    this.cancel();
    this.ready = false;
    this.chapter = chapter;
    this.item = item;
    this.age = 0;
    this.idle = 0.75;
    this.activeId = item.design.controls[0].id;
    this.plannedSound = false;
    this.completed = item.solved;
    this.hintTime = 0;
    this.statusTime = 0;
    this.tested = false;
    this.postSound =
      item.design.id === 'dispatch'
        ? new PostFoley(this.sound, item.pose, (point) => this.cam.worldToLocal(item.world(point)).normalize().x)
        : null;
    this.startPlayback(item);
    this.touched = false;
    this.lastStation = -1;
    this.strokes.clear();
    el('objectFocus').classList.toggle('installation', !!item.design.installation);
    el('objectFocus').classList.toggle('wheel-placement', !!item.design.placement && !item.design.placement.slide);
    const manualHints = !!item.design.instrument || !!item.design.installation || item.design.controls.length > 1;
    el('objectFocus').classList.toggle('manual-hints', manualHints);
    el('installationActions').hidden = !manualHints;
    el('stationNext').hidden = (item.design.installation?.stations.length ?? 0) < 2;
    el('installationHint').hidden = item.solved;
    el('objectFocus').hidden = false;
    el('objectHandles').replaceChildren();
    this.keys.clear();
    this.instrument = item.design.instrument
      ? new InstrumentView(item, this.canvas, el('objectHandles'), this.sound, independent, {
          project: (p) => this.project(p),
          ray: (x, y) => this.rayAt(x, y),
          change: (id) => this.changedAction(id),
          text: (w) => this.text(w)
        })
      : null;
    for (const c of this.instrument ? [] : item.design.controls) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'object-handle';
      b.dataset.control = c.id;
      b.tabIndex = 0;
      if (!item.design.placement) {
        b.setAttribute('role', 'slider');
        b.setAttribute('aria-valuemin', String(c.min));
        b.setAttribute('aria-valuemax', String(c.max));
      } else
        b.onclick = (e) => {
          if (e.detail === 0 && this.ready && !item.solved) {
            this.sound.init();
            if (this.tiles) this.tiles.activate(c);
            else this.wheels?.key(c);
          }
        };
      b.onfocus = () => {
        this.activeId = c.id;
        this.idle = 1.6;
        if (this.walk.active && !this.inFrame(item.anchor(c.id), 0.72)) this.walk.showControl(c.id);
      };
      b.onkeydown = (e) => this.key(e, c);
      this.keys.set(c.id, b);
      el('objectHandles').append(b);
    }
    this.tiles = item.design.placement?.slide
      ? new SlidingTileView(item, this.canvas, {
          pick: (x, y, pad) => this.pick(x, y, pad),
          project: (p) => this.project(p),
          grip: (c) => {
            this.activeId = c.id;
            this.sound.init();
            this.strike(c);
            this.hintTime = 0;
            this.guide(false);
          },
          changed: (c) => this.changed(c),
          blocked: (c) => this.forbidden(c)
        })
      : null;
    this.wheels =
      item.design.placement && !this.tiles
        ? new WheelPlacementView(item, this.canvas, el('objectHandles'), {
            pick: (x, y, pad) => this.pick(x, y, pad),
            ray: (x, y) => this.rayAt(x, y),
            screen: (p) => this.project(p),
            visible: (p) => this.inFrame(p.clone(), 0.99),
            exposed: (p, x, y) => {
              const hit = this.surface(this.rayAt(x, y));
              return (
                !hit ||
                String(hit.object.userData.role).startsWith('item/' + item.design.id + '/') ||
                p.distanceTo(this.cam.position) <= hit.distance + 0.3
              );
            },
            aim: (p) => this.walk.framePoint(p),
            hold: () => this.walk.holdPosition(),
            text: (w) => this.text(w),
            selected: (c) => {
              this.statusTime = 0;
              if (c) {
                this.activeId = c.id;
                this.sound.init();
                this.strike(c);
                this.idle = 0;
                this.guide(false);
              }
              this.status();
            },
            changed: (c) => this.changed(c),
            blocked: (c) => this.forbidden(c)
          })
        : null;
    this.pickup?.close();
    const pickupContainer = el(item.design.rewardView?.reveal ? 'objectFocus' : 'objectHandles');
    this.pickup = item.design.pickup
      ? new KeyPickup(
          item,
          this.canvas,
          this.cam,
          pickupContainer,
          (x, y) => this.rayAt(x, y),
          this.surface,
          () => {
            this.sound.init();
            if (this.sound.enabled) {
              this.sound.note(723, 0, 0.13, 0.07, 'sine', 690);
              this.sound.note(1140, 0.045, 0.18, 0.04);
            }
            haptic(14);
            this.status();
            this.onKeyTaken(item);
          }
        )
      : null;
    this.labelObject(room, independent);
    this.canvas.focus({ preventScroll: true });
    this.guide(false);
  }
  private labelObject(room: string, independent: boolean) {
    const it = this.item;
    if (!it) return;
    this.instrument?.language();
    this.lastStation = -1;
    this.statusTime = 0;
    this.updateHintButton();
    el('objectRoom').textContent = room;
    el('objectName').textContent = it.design.installation ? room : this.text(it.design.name);
    const back = this.text(independent ? ['К предметам', 'Objects'] : ['В комнату', 'Back to room']);
    document.getElementById('objectBackIcon')!.setAttribute('href', '#i-back');
    this.label('objectBack', back);
    this.label('objectReset', this.text(['Начать этот предмет заново', 'Reset this object']));
    for (const c of it.design.controls) this.keys.get(c.id)?.setAttribute('aria-label', this.text(c.label));
    this.status();
  }
  close() {
    this.cancel();
    this.encounter?.close();
    this.encounter = null;
    this.playback = null;
    this.instrument = null;
    this.wheels = null;
    this.tiles = null;
    this.pickup?.close();
    this.pickup = null;
    if (this.postSound) this.sound.stopPostTravel();
    this.postSound = null;
    this.walk.close();
    this.item = null;
    this.guide(false);
    el('objectFocus').hidden = true;
    el('objectHandles').replaceChildren();
    this.keys.clear();
    this.canvas.style.cursor = '';
    this.canvas.setAttribute('aria-label', 'Room Shift');
  }
  private guide(visible: boolean) {
    if (visible === this.tipWasVisible && el('objectGuide').hasAttribute('hidden') === !visible) return;
    this.tipWasVisible = visible;
    el('objectGuide').toggleAttribute('hidden', !visible);
  }
  private status() {
    const it = this.item;
    if (!it) return;
    this.reported = it.finished;
    const feedback = this.touched && it.design.feedback ? it.design.feedback(it.pose.value) : it.design.goal;
    const message = this.text(
      it.staged
        ? ['Механизм покажет исходный узор и перемешается.', 'Watch the assembled mechanism before it shuffles.']
        : it.keyTaken
          ? ['Ключ взят.', 'Key collected.']
          : it.keyAvailable
            ? ['Возьмите открывшийся ключ.', 'Take the exposed key.']
            : this.reported
              ? it.design.success
              : it.solved && it.design.working
                ? it.design.working
                : this.wheels?.selected
                  ? ['Выберите свободную ось для этого колеса.', 'Choose an empty spindle for this wheel.']
                  : feedback
    );
    if (this.chapter) {
      document.getElementById('objectBackIcon')!.setAttribute('href', '#i-pause');
      this.label('objectBack', this.text(['Пауза', 'Pause']));
    }
    if (this.statusTime <= 0) el('objectGoal').textContent = message;
    this.canvas.setAttribute('aria-label', this.text(it.design.name) + '. ' + message);
    el('objectGoal').classList.toggle('solved', this.reported);
    el('objectReset').hidden =
      (this.chapter && it.solved) || it.design.controls.every((c) => it.value(c.id) === c.start);
    if (this.instrument) return;
    for (const c of it.design.controls) {
      const b = this.keys.get(c.id)!;
      b.setAttribute('aria-disabled', String(!!it.design.latches && it.solved));
      if (it.design.placement) {
        if (it.design.placement.slide) {
          const target = it.slideTarget(c.id),
            seat = it.design.placement.seats[it.value(c.id)];
          b.setAttribute('aria-disabled', String(it.solved || target < 0));
          b.tabIndex = it.solved ? -1 : 0;
          const direction =
            target < 0
              ? ''
              : '. ' +
                this.text(['Сдвинуть в ', 'Slide to ']) +
                this.text(it.design.placement.seats[target].label);
          b.setAttribute('aria-label', this.text(c.label) + ' · ' + this.text(seat.label) + direction);
          continue;
        }
        const held = this.wheels?.selected;
        b.setAttribute('aria-pressed', String(held === c));
        b.tabIndex = held || it.solved ? -1 : 0;
        b.setAttribute(
          'aria-label',
          this.text(c.label) + ' · ' + this.text(it.design.placement.seats[it.value(c.id)].label)
        );
        continue;
      }
      if (it.design.slidingRails) {
        const horizontal = c.axis[0] !== 0,
          position = it.value(c.id);
        b.setAttribute('aria-orientation', horizontal ? 'horizontal' : 'vertical');
        b.setAttribute('aria-disabled', String(it.solved || ![-1, 1].some((d) => it.canSet(c.id, position + d))));
        b.tabIndex = it.solved ? -1 : 0;
      }
      b.setAttribute('aria-valuenow', String(it.value(c.id)));
      const position = it.value(c.id) - c.min + 1;
      b.setAttribute(
        'aria-valuetext',
        c.tapStep
          ? String((360 + (Math.round((c.step * it.value(c.id) * 180) / Math.PI) % 360)) % 360) + '°'
          : it.design.controls.length > 1
            ? this.text(['Положение ', 'Position ']) + position
            : it.value(c.id) === c.goal
              ? this.text(['На месте', 'In place'])
              : String(position)
      );
    }
  }
  private strike(c: Control, settle = false) {
    if (this.postSound) {
      if (settle) this.postSound.seat(c.id);
      else this.postSound.ratchet(c.id);
      haptic(settle ? 16 : 5);
      return;
    }
    if (this.item?.design.slidingRails) {
      const brass = c.id === this.item.design.pickup?.carrier;
      if (this.sound.enabled) {
        this.sound.puff(settle ? 0.065 : 0.095, settle ? 0.065 : 0.085, settle ? 1420 : 890);
        this.sound.note(settle ? 148 : 101, 0, settle ? 0.095 : 0.075, 0.065, 'triangle', settle ? 94 : 78);
        if (settle)
          this.sound.note(brass ? 660 : 407, 0.017, brass ? 0.16 : 0.08, 0.033, 'sine', brass ? 648 : 389);
      }
      haptic(settle ? 12 : 5);
      return;
    }
    const voice = c.voice || this.item?.design.voice || 'metal',
      f = frequencies[voice];
    if (this.sound.enabled) {
      this.sound.puff(
        settle ? 0.12 : 0.046,
        voice === 'paper' ? 0.095 : 0.077,
        voice === 'metal' || voice === 'glass' ? 1900 : 960
      );
      this.sound.note(
        f,
        0,
        settle ? 0.19 : 0.078,
        settle ? 0.086 : 0.045,
        voice === 'bell' || voice === 'glass' ? 'sine' : 'triangle',
        f * (settle ? 0.91 : 0.83)
      );
    }
    haptic(settle ? 12 : 5);
  }
  private changedAction(id: string, automatic = false) {
    if (!this.item) return;
    this.endDiagnostic();
    this.tested = false;
    this.encounter?.record(id);
    this.activeId = id;
    this.touched = true;
    this.idle = 0;
    this.statusTime = 0;
    this.hintTime = 0;
    this.completed = this.item.solved;
    this.plannedSound = this.completed;
    this.persist(this.item, id === 'rewind' ? 'reset' : automatic ? 'reply' : 'move');
    this.status();
    this.updateHintButton();
  }
  private changed(c: Control) {
    if (!this.item) return;
    this.endDiagnostic();
    this.tested = false;
    this.updateHintButton();
    this.statusTime = 0;
    this.touched = true;
    this.hintTime = 0;
    this.persist(this.item, 'move');
    this.strike(c, true);
    this.idle = 0;
    const freed = this.item.design.releaseCue?.(c.id, this.item.pose.value);
    if (freed && this.sound.enabled) {
      const right = new T.Vector3().setFromMatrixColumn(this.cam.matrixWorld, 0);
      const pan = clamp(this.item.anchor(freed).sub(this.cam.position).normalize().dot(right) * 1.45, -1, 1);
      this.sound.note(207, 0.08, 0.105, 0.11, 'triangle', 114, pan);
      this.sound.note(614, 0.092, 0.095, 0.048, 'sine', 458, pan);
    }
    if (this.item.solved && !this.completed && !this.postSound) this.plannedSound = true;
    if (!this.item.solved) this.plannedSound = false;
    this.completed = this.item.solved;
    if (
      !this.tiles &&
      !this.item.design.installation &&
      !this.item.design.slidingRails &&
      !this.completed &&
      this.item.value(c.id) === c.goal
    ) {
      const next = this.item.hint();
      if (next) this.activeId = next.id;
    }
    this.status();
  }
  private inFrame(point: T.Vector3, margin = 1) {
    point.project(this.cam);
    return point.z >= -1 && point.z <= 1 && Math.abs(point.x) < margin && Math.abs(point.y) < margin;
  }
  changeStation(direction: number) {
    if (
      this.sequence !== 'idle' ||
      !this.walk.active ||
      (this.item?.design.pickup && this.item.solved && !this.item.keyTaken)
    )
      return;
    this.cancel();
    this.walk.visit(this.walk.station + direction);
    this.hintTime = 0;
    this.guide(false);
    this.canvas.focus({ preventScroll: true });
  }
  requestHint() {
    const it = this.item;
    if (!it || !this.ready || it.solved) return;
    this.cancel();
    this.statusTime = 0;
    this.guide(false);
    this.sound.init();
    this.canvas.focus({ preventScroll: true });
    if (it.design.diagnose && !this.tested) {
      this.pendingDiagnostic = it.design.diagnose(it.pose.value);
      this.tested = true;
      this.heardStop = false;
      this.hintTime = 0;
      this.walk.visit(0);
      if (!it.design.placement) this.walk.framePoint(it.world(this.pendingDiagnostic.sample(0).point));
      this.updateHintButton();
      return;
    }
    if (this.instrument) {
      if (this.walk.active) {
        const move = it.design.instrument?.next(it.snapshot());
        if (move) this.frameMove({ action: move, target: move.target ?? 0 });
      }
      this.instrument.hint();
      return;
    }
    const hint = it.hint();
    if (!hint) return;
    this.status();
    this.activeId = hint.id;
    this.hintTime = 7;
    this.idle = 0;
    if (this.walk.active) {
      this.walk.showControl(hint.id);
      if (it.design.placement) this.walk.framePoint(it.anchor(hint.id).lerp(it.seatWorld(hint.target), 0.5));
    }
  }
  endDiagnostic() {
    if (!this.pendingDiagnostic && !this.item?.pose.diagnostic) return;
    this.pendingDiagnostic = null;
    this.item?.stopDiagnostic();
    this.statusTime = 0;
    this.status();
  }
  private updateDiagnostic(it: PlacedObject) {
    const pending = this.pendingDiagnostic;
    if (pending && !this.walk.moving) {
      const start = it.design.placement ? it.design.look : pending.sample(0).point;
      if (this.walk.active && !this.inFrame(it.world(start), 0.65)) return;
      this.pendingDiagnostic = null;
      it.startDiagnostic(pending);
      if (pending.message) {
        el('objectGoal').textContent = this.text(pending.message);
        this.statusTime = pending.duration + 1.2;
      }
      if (this.sound.enabled) {
        this.sound.puff(0.15, 0.12, 870);
        this.sound.note(it.design.placement ? 154 : 86, 0, 0.17, 0.09, 'triangle', 64);
      }
    }
    const sample = it.pose.diagnostic;
    if (!sample) return;
    const at = it.world(sample.point);
    if (!it.design.placement) this.walk.framePoint(at);
    if (sample.stage === 'stop' && !this.heardStop) {
      this.heardStop = true;
      if (this.sound.enabled) {
        const pan = clamp(at.project(this.cam).x, -1, 1);
        if (it.design.voice === 'air') this.sound.airLeak(pan);
        else {
          this.sound.note(179, 0, 0.15, 0.08, 'triangle', 112, pan);
          if (it.design.voice === 'metal') this.sound.note(720, 0.014, 0.12, 0.045, 'sine', 566, pan);
        }
      }
      haptic(it.design.placement ? 8 : 14);
    }
  }
  private forbidden(c: Control) {
    const it = this.item;
    if (!it?.design.blocked) return;
    const part = it.design.blockedPart?.(c.id, it.pose.value);
    if (part) it.pulse(part);
    this.hintTime = 0;
    this.statusTime = 3.9;
    el('objectGoal').textContent = this.text(it.design.blocked(c.id, it.pose.value));
    if (this.sound.enabled) this.sound.note(94, 0, 0.1, 0.07, 'triangle', 65);
    haptic(16);
  }
  private project(p: T.Vector3) {
    const q = p.clone().project(this.cam);
    return new T.Vector2(
      (q.x * 0.5 + 0.5) * this.canvas.clientWidth,
      (0.5 - q.y * 0.5) * this.canvas.clientHeight
    );
  }
  private rayAt(x: number, y: number) {
    this.ray.setFromCamera(
      new T.Vector2((2 * x) / this.canvas.clientWidth - 1, 1 - (2 * y) / this.canvas.clientHeight),
      this.cam
    );
    return this.ray;
  }
  private pick(x: number, y: number, pad: number) {
    const it = this.item!;
    this.rayAt(x, y);
    const cs = it.design.controls;
    const role = (hit: T.Intersection) => String(hit.object.userData.role).split('/')[2]?.split(':')[0];
    const hits = this.ray.intersectObjects(
      it.solids.filter((m) => m.visible),
      false
    );
    if (it.design.placement?.slide || it.design.slidingRails) {
      const front = hits[0] && role(hits[0]);
      const id = front === 'reward-key' ? it.design.pickup?.carrier : front;
      return cs.find((c) => c.id === id) ?? null;
    }
    const obstruction = it.design.installation ? this.surface(this.ray) : undefined;
    const depth = obstruction ? obstruction.distance + 0.34 : Infinity;
    for (const hit of hits) {
      if (hit.distance > depth) break;
      const control = cs.find((c) => c.id === role(hit));
      if (control && (it.design.installation || hit === hits[0] || control.tapStep !== undefined)) return control;
    }
    const mouse = new T.Vector2(x, y);
    let best: Control | null = null,
      nearest = pad;
    for (const c of cs) {
      const anchor = it.anchor(c.id);
      if (
        it.design.installation &&
        (anchor.distanceTo(this.cam.position) > depth + 0.22 || !this.inFrame(anchor.clone()))
      )
        continue;
      const d = this.project(anchor).distanceTo(mouse);
      if (d <= nearest || (!it.design.installation && hits.length && cs.length === 1)) {
        best = c;
        nearest = d;
      }
    }
    return best;
  }
  private axisStep(c: Control, value: number) {
    const it = this.item!;
    let unit = this.project(it.anchor(c.id, value + 1)).sub(this.project(it.anchor(c.id, value)));
    if (c.pivot) {
      unit = this.project(it.anchor(c.id, value + 0.12))
        .sub(this.project(it.anchor(c.id, value)))
        .multiplyScalar(1 / 0.12);
    }
    return unit;
  }
  private radialPoint(c: Control, x: number, y: number) {
    const { normal, pivot } = this.item!.plane(c);
    this.plane.setFromNormalAndCoplanarPoint(normal, pivot);
    const p = this.rayAt(x, y).ray.intersectPlane(this.plane, new T.Vector3());
    return p && p.sub(pivot).lengthSq() > 0.0001 ? p.normalize() : null;
  }
  private sliderPlane(c: Control, value: number, x: number, y: number): SliderPlane | null {
    const at = this.item!.anchor(c.id, value),
      step = this.item!.anchor(c.id, value + 1).sub(at);
    const length = step.lengthSq();
    if (length < 1e-8) return null;
    const normal = this.cam.position.clone().sub(at);
    normal.addScaledVector(step, -normal.dot(step) / length);
    if (normal.lengthSq() < 1e-5) return null;
    const plane = new T.Plane().setFromNormalAndCoplanarPoint(normal.normalize(), at);
    const origin = this.rayAt(x, y).ray.intersectPlane(plane, new T.Vector3());
    return origin ? { plane, origin, step } : null;
  }
  down(e: PointerEvent) {
    if (!this.ready || !this.item || this.gesture || this.walk.steering || this.walk.moving) return;
    if (this.pickup?.down(e)) return;
    if (this.instrument) {
      this.endDiagnostic();
      if (this.instrument.down(e)) {
        if (this.walk.active) this.walk.holdPosition();
      } else if (this.walk.active) this.walk.lookDown(e);
      return;
    }
    if (this.tiles) {
      this.tiles.down(e);
      return;
    }
    this.endDiagnostic();
    const live = !(this.item.design.latches && this.item.solved);
    if (this.wheels) {
      if (live && this.wheels.down(e)) return;
      if (!this.wheels.dragging) {
        if (e.button === 2) this.wheels.cancel();
        if (this.walk.active) this.walk.lookDown(e);
      }
      return;
    }
    const picked =
      live && (e.button === 0 || e.button === 2)
        ? this.pick(e.clientX, e.clientY, e.pointerType === 'touch' ? 39 : 22)
        : null;
    const point = e.button === 2 && (!picked?.wrap || !picked.tapStep) ? null : picked;
    if (!point) {
      if (this.walk.active) this.walk.lookDown(e);
      return;
    }
    if (this.walk.active) {
      this.walk.holdPosition();
      const movable = [-1, 1].some((n) => {
        const v = this.item!.value(point.id);
        const next = detent(point, v + n);
        return next !== v && this.item!.canSet(point.id, next);
      });
      if (!movable) {
        this.forbidden(point);
        e.preventDefault();
        return;
      }
    }
    e.preventDefault();
    this.sound.init();
    this.canvas.setPointerCapture(e.pointerId);
    this.canvas.focus({ preventScroll: true });
    const v = this.item.shown(point.id);
    this.item.begin(point.id);
    this.postSound?.grip(point.id);
    this.activeId = point.id;
    this.idle = 0;
    this.guide(false);
    this.gesture = {
      c: point,
      pointer: e.pointerId,
      origin: new T.Vector2(e.clientX, e.clientY),
      value: v,
      point: point.pivot ? this.radialPoint(point, e.clientX, e.clientY) : null,
      slider: point.pivot ? null : this.sliderPlane(point, v, e.clientX, e.clientY),
      angle: 0,
      track: this.axisStep(point, v),
      lastNotch: Math.round(v),
      travel: 0,
      reverse: e.button === 2 || e.shiftKey,
      blocked: false
    };
    this.canvas.style.cursor = 'grabbing';
  }
  move(e: PointerEvent) {
    if (!this.item || !this.ready) return;
    if (this.walk.steering) {
      this.walk.lookMove(e);
      return;
    }
    if (this.instrument) {
      this.instrument.move(e);
      return;
    }
    if (this.tiles) {
      this.tiles.move(e);
      return;
    }
    if (this.wheels?.move(e)) return;
    const g = this.gesture;
    if (!g && this.item.design.latches && this.item.solved) {
      this.canvas.style.cursor = 'default';
      return;
    }
    if (!g) {
      if (e.pointerType === 'mouse' && performance.now() - this.hoverTime > 65) {
        this.hoverTime = performance.now();
        this.canvas.style.cursor = this.pick(e.clientX, e.clientY, 21)
          ? 'grab'
          : this.walk.active
            ? 'move'
            : 'default';
      }
      return;
    }
    if (g.pointer !== e.pointerId) return;
    const dx = e.clientX - g.origin.x,
      dy = e.clientY - g.origin.y;
    g.travel = Math.max(g.travel, Math.hypot(dx, dy));
    let offset = (dx * g.track.x + dy * g.track.y) / Math.max(25, g.track.lengthSq());
    if (g.slider) {
      const hit = this.rayAt(e.clientX, e.clientY).ray.intersectPlane(g.slider.plane, new T.Vector3());
      if (hit) offset = hit.sub(g.slider.origin).dot(g.slider.step) / g.slider.step.lengthSq();
    }
    if (g.c.pivot && g.point) {
      const p = this.radialPoint(g.c, e.clientX, e.clientY);
      if (p) {
        const { normal } = this.item.plane(g.c);
        g.angle += Math.atan2(normal.dot(new T.Vector3().crossVectors(g.point, p)), g.point.dot(p));
        g.point = p;
      }
      offset = g.angle / g.c.step;
    }
    const requested = g.value + (g.c.wrap && g.c.tapStep && !g.c.continuousDial ? clamp(offset, -1, 1) : offset);
    this.item.drag(g.c.id, requested);
    if (this.item.design.canSet && !g.c.wrap && !this.item.design.placement) {
      const blocked = Math.abs(this.item.shown(g.c.id) - clamp(requested, g.c.min, g.c.max)) > 0.16;
      if (blocked && !g.blocked) this.forbidden(g.c);
      g.blocked = blocked;
    }
    const notch = Math.round(this.item.shown(g.c.id));
    if (notch !== g.lastNotch) {
      this.strike(g.c);
      g.lastNotch = notch;
    }
  }
  up(e: PointerEvent, abort = false) {
    if (this.pickup?.up(e, abort)) return;
    if (this.walk.steering) {
      this.walk.lookUp(e, abort);
      return;
    }
    if (this.instrument) {
      this.instrument.up(e, abort);
      return;
    }
    if (this.tiles) {
      this.tiles.up(e, abort);
      return;
    }
    if (this.wheels?.up(e, abort)) return;
    const g = this.gesture;
    if (!g || !this.item || e.pointerId !== g.pointer) return;
    if (!abort) this.move(e);
    const tap = !abort && g.travel <= (e.pointerType === 'touch' ? 9 : 5);
    const nudge = tap && (g.c.tapStep !== undefined || !!this.item.design.slidingRails);
    let changed = this.item.release(g.c.id, abort || nudge);
    if (tap && g.c.tapStep !== undefined) changed = this.item.step(g.c.id, (g.reverse ? -1 : 1) * g.c.tapStep);
    if (tap && this.item.design.slidingRails) changed = this.nudgeRail(g);
    this.gesture = null;
    if (this.canvas.hasPointerCapture(e.pointerId)) this.canvas.releasePointerCapture(e.pointerId);
    this.canvas.style.cursor = 'grab';
    if (changed) this.changed(g.c);
    else this.idle = g.travel < 7 ? 2.2 : 0;
  }
  private nudgeRail(g: Drag) {
    const item = this.item!,
      id = g.c.id,
      from = item.value(id);
    const center = this.project(item.anchor(id, from));
    const along = g.origin.clone().sub(center).dot(g.track) / Math.max(1, g.track.lengthSq());
    const forward = item.canSet(id, from + 1),
      back = item.canSet(id, from - 1);
    const direction = Math.abs(along) > 0.21 ? Math.sign(along) : forward === back ? 0 : forward ? 1 : -1;
    if (direction && item.step(id, direction)) return true;
    if (direction || (!forward && !back)) this.forbidden(g.c);
    return false;
  }
  cancel() {
    this.instrument?.cancel();
    this.endDiagnostic();
    this.walk.stopInput();
    this.wheels?.cancel();
    this.tiles?.cancel();
    this.pickup?.cancel();
    const g = this.gesture;
    if (!g) return;
    this.gesture = null;
    this.item?.release(g.c.id, true);
    if (this.canvas.hasPointerCapture(g.pointer)) this.canvas.releasePointerCapture(g.pointer);
    this.canvas.style.cursor = '';
  }
  putBack() {
    if (!this.wheels?.selected) return false;
    this.wheels.cancel();
    this.canvas.focus({ preventScroll: true });
    return true;
  }
  key(e: KeyboardEvent, chosen?: Control) {
    if (this.ready && this.pickup?.key(e)) return true;
    if (!this.item || !this.ready || (this.item.design.latches && this.item.solved)) return false;
    if (this.instrument) return this.instrument.key(e);
    if (!chosen && e.target !== this.canvas) return false;
    if (this.walk.active && !chosen && e.key.startsWith('Arrow')) return false;
    const plus = e.key === 'ArrowRight' || e.key === 'ArrowUp',
      minus = e.key === 'ArrowDown' || e.key === 'ArrowLeft';
    if (!plus && !minus && e.key !== 'Enter' && e.key !== ' ') return false;
    if (this.tiles) {
      if (e.repeat) {
        e.preventDefault();
        e.stopPropagation();
        return true;
      }
      const c =
        chosen || (!plus && !minus ? this.item.design.controls.find((c) => c.id === this.activeId) : undefined);
      if (this.tiles.key(e.key, c)) {
        e.preventDefault();
        e.stopPropagation();
        return true;
      }
      return false;
    }
    const c =
      chosen ||
      (this.walk.active
        ? this.pick(this.canvas.clientWidth / 2, this.canvas.clientHeight / 2, 30)
        : this.item.design.controls.find((c) => c.id === this.activeId));
    if (!c) return false;
    this.endDiagnostic();
    if (this.wheels) {
      if (plus || minus) return false;
      e.preventDefault();
      e.stopPropagation();
      this.sound.init();
      this.wheels.key(c);
      return true;
    }
    e.preventDefault();
    e.stopPropagation();
    this.sound.init();
    const u = this.axisStep(c, this.item.value(c.id));
    let sign = 1;
    if (plus || minus) {
      if (c.pivot) sign = plus ? 1 : -1;
      else {
        const horizontal = e.key === 'ArrowLeft' || e.key === 'ArrowRight',
          dir = horizontal ? u.x : -u.y;
        if (this.item.design.slidingRails && horizontal !== Math.abs(u.x) >= Math.abs(u.y)) return true;
        sign = (plus ? 1 : -1) * (Math.abs(dir) > 4 ? Math.sign(dir) : 1);
      }
    } else if (c.tapStep !== undefined) {
      sign = c.tapStep * (e.shiftKey ? -1 : 1);
    } else if (this.walk.active) {
      const v = this.item.value(c.id);
      sign = v >= c.max ? -1 : v <= c.min ? 1 : (this.strokes.get(c.id) ?? 1);
      this.strokes.set(c.id, sign);
    } else if (this.item.design.controls.length > 1) {
      const v = this.item.value(c.id),
        hint = this.hintTime > 0 ? this.item.hint() : null;
      if (hint?.id === c.id) sign = hint.target - v;
      else {
        const previous = this.strokes.get(c.id) ?? 1,
          forward = detent(c, v + previous);
        sign = forward !== v && this.item.canSet(c.id, forward) ? previous : -previous;
        this.strokes.set(c.id, sign);
      }
    } else {
      sign = Math.sign(difference(c, this.item.value(c.id), c.goal));
      if (!sign) return true;
    }
    const next = detent(c, this.item.value(c.id) + sign);
    if (!this.item.canSet(c.id, next)) this.forbidden(c);
    else if (this.item.step(c.id, sign)) this.changed(c);
    return true;
  }
  update(dt: number, ready: boolean) {
    const it = this.item;
    if (!it) return;
    this.age += dt;
    if (this.encounter?.tick(dt)) {
      this.ready = false;
      el('objectHandles').inert = true;
      el('installationActions').hidden = true;
      el('objectReset').hidden = true;
      this.guide(false);
      this.pickup?.update(dt, false);
      return;
    }
    this.playback?.tick(
      dt,
      ready && !(this.walk.moving && (it.design.installation?.walkway || (it.staged && this.age < 1.3)))
    );
    this.ready = ready && this.sequence === 'idle' && !it.moving && !it.response && !this.walk.moving;
    if (this.sequence !== 'idle') {
      el('objectHandles').inert = true;
      el('installationActions').hidden = true;
      el('objectReset').hidden = true;
      this.guide(false);
      this.pickup?.update(dt, false);
      return;
    }
    const receiving = !!it.design.rewardView?.reveal && it.solved && !it.keyTaken;
    const handles = el('objectHandles');
    if (receiving && handles.contains(document.activeElement)) this.canvas.focus({ preventScroll: true });
    handles.inert = !this.ready || !this.walk.atControls || receiving;
    el('installationActions').hidden = !(
      it.design.instrument ||
      it.design.installation ||
      it.design.controls.length > 1
    );
    const cue = it.design.rewardView?.reveal;
    if (!receiving) this.rewardSeated = false;
    else if (cue && !this.rewardSeated && it.phase >= cue.to) {
      this.rewardSeated = true;
      if (this.sound.enabled) {
        this.sound.note(829, 0, 0.11, 0.033, 'sine', 743);
        this.sound.note(1241, 0.012, 0.16, 0.016, 'sine', 1195);
      }
      haptic(8);
    }
    this.pickup?.update(dt, ready);
    const install = it.design.installation;
    const manualHint = !!it.design.instrument || !!install || it.design.controls.length > 1;
    this.hintTime = Math.max(0, this.hintTime - dt);
    if (this.statusTime > 0) {
      this.statusTime = Math.max(0, this.statusTime - dt);
      if (!this.statusTime) this.status();
    }
    if (manualHint) el('installationHint').hidden = it.solved;
    if (ready) this.updateDiagnostic(it);
    if (install) {
      const index = this.walk.station;
      if (index !== this.lastStation) {
        this.lastStation = index;
        const next = install.stations[(index + 1) % install.stations.length];
        this.label('stationNext', 'View · ' + this.text(next.label));
      }
      el('stationNext').hidden = install.stations.length < 2 || (!!it.design.pickup && it.solved && !it.keyTaken);
    }
    if (this.reported !== it.finished) {
      this.status();
    }
    this.postSound?.update(it.pose);
    el('installationHint').classList.toggle('testing', this.testing);
    if (this.plannedSound && (it.design.voice === 'air' ? it.phase >= 0.06 : it.done > 0.16)) {
      this.plannedSound = false;
      if (this.sound.enabled) {
        const voice = it.design.voice || 'metal';
        if (it.design.id === 'songbird') {
          this.sound.note(980, 0, 0.14, 0.057, 'sine', 1320);
          this.sound.note(1380, 0.16, 0.12, 0.052, 'sine', 1150);
          this.sound.note(1140, 0.31, 0.23, 0.06, 'sine', 1620);
        } else if (voice === 'bell') {
          if (!it.design.placement)
            [392, 587.33].forEach((f, i) => {
              this.sound.note(f, i * 0.22, 0.92, 0.13);
              this.sound.note(f * 2.01, i * 0.22, 0.36, 0.035);
            });
        } else if (voice === 'air') {
          this.sound.note(111, 0, 0.22, 0.024, 'sine', 84);
        } else if (voice === 'gear') {
          this.sound.note(172, 0, 0.11, 0.095, 'triangle', 96);
          this.sound.puff(0.09, 0.055, 1140);
        } else if (voice === 'water') {
          this.sound.puff(0.66, 0.17, 3150);
          this.sound.note(519, 0.33, 0.13, 0.042, 'sine', 410);
        } else if (voice === 'wheel') {
          for (let n = 0; n < 5; n++) this.sound.note(90 + n * 9, n * 0.12, 0.075, 0.074, 'triangle', 63);
          this.sound.note(113, 0.71, 0.16, 0.12, 'triangle', 51);
        } else if (voice === 'spark') {
          this.sound.puff(0.08, 0.22, 2800);
          this.sound.note(108, 0, 0.21, 0.12, 'triangle', 58);
        } else if (voice === 'glass') {
          this.sound.note(682, 0, 0.56, 0.09);
          this.sound.note(1022, 0.02, 0.38, 0.033);
        } else {
          this.sound.puff(0.16, 0.2, 920);
          this.sound.note(163, 0, 0.21, 0.1, 'triangle', 83);
        }
      }
      haptic(16);
    }
    if (this.instrument) {
      if (ready) this.instrument.update(dt);
      return;
    }
    for (const c of it.design.controls) {
      const a = it.anchor(c.id),
        b = this.keys.get(c.id)!;
      const visible = !install || this.inFrame(a.clone(), 0.99);
      const p = this.project(a);
      b.style.left = (visible ? p.x : 0) + 'px';
      b.style.top = (visible ? p.y : 0) + 'px';
      b.classList.toggle('outside', !visible);
    }
    this.wheels?.update();
    if (
      !ready ||
      it.solved ||
      this.gesture ||
      this.wheels?.dragging ||
      this.tiles?.dragging ||
      (manualHint && this.hintTime <= 0)
    ) {
      this.guide(false);
      return;
    }
    this.idle += dt;
    const hint = it.hint(),
      c = hint && it.design.controls.find((c) => c.id === hint.id);
    if (!c || !hint || (manualHint ? !this.inFrame(it.anchor(c.id)) : this.idle < 1.65)) {
      this.guide(false);
      return;
    }
    const from = it.shown(c.id),
      delta = difference(c, from, hint.target);
    const amount = c.wrap ? Math.sign(delta) * Math.min(1, Math.abs(delta)) : delta;
    const p = this.project(it.anchor(c.id)),
      end = this.project(it.design.placement ? it.seatWorld(hint.target) : it.anchor(c.id, from + amount));
    const middle = it.design.placement
      ? p.clone().lerp(end, 0.5)
      : this.project(it.anchor(c.id, from + amount * 0.5));
    const size = new T.Vector2(this.canvas.clientWidth, this.canvas.clientHeight);
    if (p.x < 0 || p.x > size.x || p.y < 38 || p.y > size.y - 42 || p.distanceTo(end) < 5) {
      this.guide(false);
      return;
    }
    el('objectGuide').setAttribute('viewBox', '0 0 ' + size.x + ' ' + size.y);
    const line =
      'M ' +
      p.x +
      ' ' +
      p.y +
      ' Q ' +
      (2 * middle.x - 0.5 * (p.x + end.x)) +
      ' ' +
      (2 * middle.y - 0.5 * (p.y + end.y)) +
      ' ' +
      end.x +
      ' ' +
      end.y;
    el('objectGuideLine').setAttribute('d', line);
    const t = (this.age % 2.15) / 2.15,
      travel = clamp((t - 0.11) / 0.62, 0, 1),
      n = travel * travel * (3 - 2 * travel);
    const cursor = it.design.placement ? p.clone().lerp(end, n) : this.project(it.anchor(c.id, from + amount * n));
    el('objectGuideTouch').setAttribute('transform', 'translate(' + cursor.x + ' ' + cursor.y + ')');
    this.guide(true);
  }
}
