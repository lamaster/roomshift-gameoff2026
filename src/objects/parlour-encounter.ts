import { MathUtils, PerspectiveCamera } from 'three';
import { lossDuration } from '../../art/objects/harlequin-orchestra';
import { playLostMeasure } from '../../art/objects/parlour-foley';
import { ebonyWins } from '../../art/objects/parlour-rules';
import { haptic, type Sound } from '../feedback';
import type { PlacedObject } from './estate';

type Stage = 'play' | 'lastMove' | 'attack' | 'offer' | 'retreat' | 'board';
type Step = { id: string; before: number[] };

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const easing = MathUtils.smoothstep;

export class ParlourEncounter {
  stage: Stage = 'play';
  private readonly moves: Step[] = [];
  private readonly offer = document.getElementById('parlourOffer')!;
  private readonly button = document.getElementById('matchRewind') as HTMLButtonElement;
  private readonly start: number[];
  private cursor = 0;
  private secondsPerStep = 0.085;
  private aspect = 0;
  private shutter = -1;
  private proscenium?: ReturnType<PlacedObject['camera']>;
  private quiet?: ReturnType<PlacedObject['camera']>;
  private closeup?: ReturnType<PlacedObject['camera']>;
  constructor(
    private item: PlacedObject,
    private sound: Sound,
    private lock: () => void,
    private resume: () => void
  ) {
    this.start = item.design.controls.map((c) => c.start);
  }
  get active() {
    return this.stage !== 'play';
  }
  record(id: string) {
    if (id === 'rewind' || id === 'deal') {
      this.moves.length = 0;
      return;
    }
    const before = this.item.pose.act?.before;
    if (before && (id.startsWith('man') || id.startsWith('rival')))
      this.moves.push({ id, before: before.slice() });
  }
  rewind() {
    const scene = this.item.pose.parlour;
    if (this.stage !== 'offer' || !scene) return false;
    this.sound.init();
    this.offer.hidden = true;
    this.stage = 'retreat';
    scene.beat = 'rewind';
    this.cursor = this.moves.length;
    this.secondsPerStep = MathUtils.clamp(
      (scene.reduceMotion ? 1.65 : 3.5) / Math.max(1, this.cursor),
      0.04,
      0.15
    );
    if (this.sound.enabled) this.sound.note(146, 0, 0.25, 0.09, 'triangle', 338, 0.23);
    return true;
  }
  close() {
    this.offer.hidden = true;
    document.body.classList.remove('parlour-scene');
    document.body.style.removeProperty('--marotte-shutter');
    this.shutter = -1;
    this.item.pose.parlour = undefined;
    this.item.pose.hovered = undefined;
  }
  tick(dt: number) {
    if (this.stage === 'play') {
      if (this.item.staged || this.item.value('side') !== ebonyWins) return false;
      this.stage = 'lastMove';
      this.lock();
      document.body.classList.add('parlour-scene');
    }
    if (this.stage === 'lastMove') {
      if (this.item.moving) return true;
      this.item.pose.parlour = { beat: 'loss', time: 0, reduceMotion: motionPreference.matches };
      this.stage = 'attack';
      if (this.sound.enabled) this.sound.note(616, 0, 0.095, 0.075, 'triangle', 344, -0.11);
      return true;
    }
    const scene = this.item.pose.parlour!;
    if (this.stage === 'attack') {
      const old = scene.time;
      scene.time = Math.min(lossDuration, scene.time + dt * (scene.reduceMotion ? 1.68 : 1));
      playLostMeasure(this.sound, old, scene.time, scene.reduceMotion);
      if (old < 3.18 && scene.time >= 3.18 && !scene.reduceMotion) haptic(18);
      if (scene.time >= lossDuration) {
        this.offer.hidden = false;
        this.stage = 'offer';
        this.button.focus({ preventScroll: true });
      }
    } else if (this.stage === 'retreat') {
      scene.time = Math.max(0, scene.time - dt * (scene.reduceMotion ? 4.1 : 2.8));
      if (scene.time === 0) this.stage = 'board';
    } else if (this.stage === 'board' && !this.item.moving) {
      if (this.cursor > 0) {
        const step = this.moves[--this.cursor];
        if (!this.item.rewindMatchMove(step.id, step.before, this.secondsPerStep))
          throw new Error('The match history could not be rewound.');
        if (this.sound.enabled && this.cursor % 3 === 0)
          this.sound.note(289 + (this.cursor % 5) * 27, 0, 0.061, 0.047, 'triangle', 172, 0.18);
      } else {
        this.close();
        this.moves.length = 0;
        this.item.restore(this.start, 0);
        this.stage = 'play';
        this.aspect = 0;
        if (this.sound.enabled) this.sound.note(182, 0, 0.21, 0.09, 'triangle', 110);
        this.resume();
      }
    }
    if (this.item.pose.parlour) {
      const shutter = Math.round(100 * (scene.reduceMotion ? 0.7 : 1) * easing(scene.time, 0.72, 2.54));
      if (shutter !== this.shutter) {
        this.shutter = shutter;
        document.body.style.setProperty('--marotte-shutter', String(shutter / 100));
      }
    }
    return true;
  }
  camera(camera: PerspectiveCamera) {
    const scene = this.item.pose.parlour;
    if (!scene || scene.time <= 0) return;
    const t = scene.time;
    if (this.aspect !== camera.aspect || !this.proscenium || !this.closeup || !this.quiet) {
      this.aspect = camera.aspect;
      this.proscenium = this.item.camera(camera.aspect, {
        eye: [0.015, 3.46, 2.82],
        look: [0.035, 2.41, -0.95],
        width: 2.2,
        height: 1.98
      });
      this.closeup = this.item.camera(camera.aspect, {
        eye: [0.13, 3.14, 1.94],
        look: [0.075, 2.988, -0.07],
        width: 1.98,
        height: 1.38
      });
      this.quiet = this.item.camera(camera.aspect, {
        eye: this.item.design.eye,
        look: [0.025, 2.35, -0.66],
        width: 3.23,
        height: 2.98
      });
    }
    if (scene.reduceMotion) {
      const focus = easing(t, 0.31, 1.9);
      camera.quaternion.slerp(this.quiet.quaternion, focus);
    } else {
      const upstage = easing(t, 0.6, 2.31),
        near = easing(t, 2.6, 3.57);
      camera.position.lerp(this.proscenium.position, upstage);
      camera.quaternion.slerp(this.proscenium.quaternion, upstage);
      camera.fov = MathUtils.lerp(camera.fov, this.proscenium.fov, upstage);
      camera.position.lerp(this.closeup.position, near);
      camera.quaternion.slerp(this.closeup.quaternion, near);
      camera.fov = MathUtils.lerp(camera.fov, this.closeup.fov, near);
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
}
