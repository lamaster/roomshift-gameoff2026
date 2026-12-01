import * as T from 'three';
import type { PlacedObject } from './estate';
import { LookInertia } from '../look-inertia';

const clamp = T.MathUtils.clamp;
const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
const lookKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

type Aisle = (from: T.Vector3, to: T.Vector3) => boolean;

export class RoomWalk {
  station = 0;
  private item: PlacedObject | null = null;
  private eye = new T.Vector3();
  private destination = new T.Vector3();
  private stationEye = new T.Vector3();
  private route: T.Vector3[] = [];
  private routeFacing = new T.Vector3();
  private objectFrame = false;
  private frameAspect = 1;
  private lookingAt = new T.Vector3();
  private followAt = new T.Vector3();
  private candidate = new T.Vector3();
  private horizontal = new T.Vector3();
  private rotate = new T.Euler(0, 0, 0, 'YXZ');
  private yaw = 0;
  private pitch = 0;
  private aimYaw = 0;
  private aimPitch = 0;
  private halfSize = 4;
  private framing = 0;
  private arrivalFov: number | null = null;
  private minHorizontalFov = 0;
  private walking = false;
  private tracking = false;
  private wasSolved = false;
  private rewardStart = new T.Vector3();
  private rewardRotation = new T.Quaternion();
  private rewardFov = 80;
  private rewardAspect = 0;
  private rewardFrame: ReturnType<PlacedObject['camera']> | null = null;
  private lookDrag: { id: number; x: number; y: number } | null = null;
  private lookInertia = new LookInertia();
  private keys = new Set<string>();

  constructor(
    private cam: T.PerspectiveCamera,
    private canvas: HTMLCanvasElement,
    private clear: Aisle
  ) {}
  get active() {
    return !!this.item;
  }
  get steering() {
    return !!this.lookDrag;
  }
  get moving() {
    return this.walking;
  }
  get following() {
    return this.tracking;
  }
  get atControls() {
    const installation = this.item?.design.installation;
    if (!installation?.walkway) return true;
    return (
      !this.walking &&
      installation.stations[this.station].controls.length > 0 &&
      this.eye.distanceToSquared(this.stationEye) < 2.8
    );
  }
  private get rewardCamera() {
    const design = this.item?.design;
    if (design?.installation?.walkway || design?.rewardView?.reveal) return design.rewardView;
  }
  get angles() {
    return [this.yaw, this.pitch];
  }
  private get receiving() {
    return !!this.item?.design.pickup && !this.item.staged && this.item.solved && !this.item.keyTaken;
  }

  open(item: PlacedObject, halfSize: number, instant: boolean) {
    this.close();
    this.item = item;
    this.halfSize = halfSize;
    this.eye.copy(this.cam.position);
    this.rotate.setFromQuaternion(this.cam.quaternion, 'YXZ');
    this.yaw = this.rotate.y;
    this.pitch = this.rotate.x;
    this.wasSolved = !item.staged && item.solved;
    this.tracking =
      this.wasSolved &&
      (!item.finished || item.keyAvailable) &&
      !!(item.design.installation?.follow || item.design.installation?.arrivalView || this.rewardCamera);
    this.go(0, undefined, instant);
    if (this.tracking) {
      this.walking = false;
      if (this.readyForRewardShot()) this.startRewardShot();
      else this.followCapsule(1, true);
    }
  }
  close() {
    this.stopInput();
    this.item = null;
    this.walking = false;
    this.tracking = false;
    this.route.length = 0;
    this.objectFrame = false;
    this.rewardFrame = null;
  }
  stopInput() {
    this.lookInertia.stop();
    this.keys.clear();
    const drag = this.lookDrag;
    this.lookDrag = null;
    if (drag && this.canvas.hasPointerCapture(drag.id)) this.canvas.releasePointerCapture(drag.id);
  }
  private aim(point: T.Vector3, instant = false) {
    const ray = this.horizontal.copy(point).sub(this.eye);
    if (ray.lengthSq() < 0.0001) return;
    this.aimYaw = Math.atan2(-ray.x, -ray.z);
    this.aimPitch = clamp(Math.atan2(ray.y, Math.hypot(ray.x, ray.z)), -1.45, 1.45);
    if (instant) {
      this.yaw = this.aimYaw;
      this.pitch = this.aimPitch;
    }
  }
  private stepsTo(destination: T.Vector3) {
    const it = this.item!,
      authored = it.design.installation?.walkway;
    if (!authored || authored.length < 2) return [];
    const points = authored.map((point) => it.world(point));
    if (it.design.installation?.stations[0].objectView) points[0].copy(it.camera(this.cam.aspect).position);
    let end = 0;
    for (let i = 1; i < points.length; i++)
      if (points[i].distanceToSquared(destination) < points[end].distanceToSquared(destination)) end = i;
    const foot = new T.Vector3(),
      segment = new T.Line3(),
      closest = new T.Vector3();
    let best = Infinity,
      index = 0;
    for (let i = 1; i < points.length; i++) {
      segment.set(points[i - 1], points[i]);
      segment.closestPointToPoint(this.eye, true, foot);
      const distance = foot.distanceToSquared(this.eye);
      if (distance < best && (distance < 0.01 || this.clear(this.eye, foot))) {
        best = distance;
        index = i - 1;
        closest.copy(foot);
      }
    }
    if (!Number.isFinite(best)) return [];
    const route = [closest];
    if (end <= index) {
      for (let i = index; i >= end; i--) route.push(points[i]);
    } else {
      for (let i = index + 1; i <= end; i++) route.push(points[i]);
    }
    return route;
  }
  go(index: number, control?: string, instant = false, alongAisle = false) {
    const it = this.item,
      stations = it?.design.installation?.stations;
    if (!it || !stations?.length) return;
    this.arrivalFov = null;
    this.station = ((index % stations.length) + stations.length) % stations.length;
    const s = stations[this.station],
      objectCamera = s.objectView ? it.camera(this.cam.aspect) : null;
    this.stationEye.copy(objectCamera?.position ?? it.world(s.eye));
    this.destination.copy(this.stationEye);
    this.lookingAt.copy(control ? it.anchor(control) : it.world(s.look));
    this.framing = (objectCamera?.fov ?? s.fov ?? 80) - 80;
    this.minHorizontalFov = s.minHorizontalFov ?? 0;
    this.objectFrame = !!objectCamera;
    this.frameAspect = this.cam.aspect;
    this.route =
      alongAisle && !instant && this.eye.distanceToSquared(this.destination) > 0.05
        ? this.stepsTo(this.destination)
        : [];
    this.walking = !instant && this.eye.distanceToSquared(this.destination) > 0.00036;
    if (instant) this.eye.copy(this.destination);
    this.aim(this.lookingAt, instant);
  }
  visit(index: number, control?: string) {
    this.tracking = false;
    this.stopInput();
    this.go(index, control, false, true);
  }
  showControl(id: string) {
    const it = this.item;
    if (!it) return;
    const to = it.design.installation!.stations.findIndex((s) => s.controls.includes(id));
    this.visit(to < 0 ? this.station : to, id);
  }
  framePoint(point: T.Vector3) {
    if (!this.item) return;
    this.lookInertia.stop();
    this.tracking = false;
    this.lookingAt.copy(point);
    this.aim(point);
  }
  holdPosition() {
    if (this.walking) return;
    this.stopInput();
    this.tracking = false;
    this.aimYaw = this.yaw;
    this.aimPitch = this.pitch;
  }
  lookDown(e: PointerEvent) {
    if (!this.item || this.walking || this.lookDrag || this.receiving || (e.button !== 0 && e.button !== 2))
      return;
    this.holdPosition();
    this.lookInertia.begin(e.timeStamp);
    this.lookDrag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    this.canvas.setPointerCapture(e.pointerId);
    this.canvas.focus({ preventScroll: true });
    e.preventDefault();
    this.canvas.style.cursor = 'grabbing';
  }
  lookMove(e: PointerEvent) {
    const g = this.lookDrag;
    if (!g || g.id !== e.pointerId) return;
    const k = clamp(1.73 / this.canvas.clientHeight, 0.00175, 0.0059);
    const dx = (e.clientX - g.x) * k,
      previousPitch = this.pitch;
    this.yaw = wrap(this.yaw + dx);
    this.pitch = clamp(this.pitch + (e.clientY - g.y) * k, -1.45, 1.45);
    this.lookInertia.move(e.timeStamp, dx, this.pitch - previousPitch);
    this.aimYaw = this.yaw;
    this.aimPitch = this.pitch;
    g.x = e.clientX;
    g.y = e.clientY;
    this.writeCamera();
  }
  lookUp(e: PointerEvent, abort: boolean) {
    const g = this.lookDrag;
    if (!g || g.id !== e.pointerId) return;
    if (abort || reducedMotion.matches) this.lookInertia.stop();
    else this.lookInertia.release(e.type === 'pointermove' ? performance.now() : e.timeStamp);
    this.lookDrag = null;
    if (this.canvas.hasPointerCapture(g.id)) this.canvas.releasePointerCapture(g.id);
    this.canvas.style.cursor = 'grab';
  }
  key(code: string, down: boolean) {
    if (!this.item || !lookKeys.has(code)) return false;
    if (!down) this.keys.delete(code);
    else if (!this.receiving && !this.walking) {
      this.lookInertia.stop();
      this.keys.add(code);
    }
    return true;
  }
  private confine(v: T.Vector3) {
    const margin = this.halfSize - 0.62;
    v.x = clamp(v.x, -margin, margin);
    v.z = clamp(v.z, -margin, margin);
  }
  private travel(step: T.Vector3) {
    this.candidate.copy(this.eye).add(step);
    this.confine(this.candidate);
    if (this.clear(this.eye, this.candidate)) {
      this.eye.copy(this.candidate);
      return true;
    }
    const x = this.candidate.x;
    this.candidate.x = this.eye.x;
    if (Math.abs(this.candidate.z - this.eye.z) > 0.001 && this.clear(this.eye, this.candidate)) {
      this.eye.copy(this.candidate);
      return true;
    }
    this.candidate.set(x, this.eye.y, this.eye.z);
    if (Math.abs(x - this.eye.x) > 0.001 && this.clear(this.eye, this.candidate)) {
      this.eye.copy(this.candidate);
      return true;
    }
    return false;
  }
  private readyForRewardShot() {
    const item = this.item,
      cue = this.rewardCamera?.reveal;
    return !!item && !!cue && (!item.design.installation?.follow || item.phase >= cue.from);
  }
  private startRewardShot() {
    const item = this.item!;
    this.rewardAspect = this.cam.aspect;
    this.rewardFrame = item.rewardFocus(this.rewardAspect);
    this.rewardStart.copy(this.cam.position);
    this.rewardRotation.copy(this.cam.quaternion);
    this.rewardFov = this.cam.fov;
    if (
      this.station !== 0 &&
      !item.design.installation?.follow &&
      this.rewardFrame &&
      !reducedMotion.matches &&
      !this.clear(this.rewardStart, this.rewardFrame.position)
    ) {
      const front = item.camera(this.rewardAspect);
      this.rewardStart.copy(front.position);
      this.rewardRotation.copy(front.quaternion);
      this.rewardFov = front.fov;
    }
  }
  private showRewardShot() {
    const item = this.item!;
    if (this.rewardAspect !== this.cam.aspect) {
      this.rewardAspect = this.cam.aspect;
      this.rewardFrame = item.rewardFocus(this.rewardAspect);
    }
    const frame = this.rewardFrame;
    if (!frame) return;
    const t = item.rewardFramingProgress(reducedMotion.matches);
    this.eye.lerpVectors(this.rewardStart, frame.position, t);
    this.cam.position.copy(this.eye);
    this.cam.quaternion.slerpQuaternions(this.rewardRotation, frame.quaternion, t);
    this.rotate.setFromQuaternion(this.cam.quaternion, 'YXZ');
    this.yaw = this.aimYaw = this.rotate.y;
    this.pitch = this.aimPitch = this.rotate.x;
    const fov = T.MathUtils.lerp(this.rewardFov, frame.fov, t);
    if (Math.abs(this.cam.fov - fov) > 0.001) {
      this.cam.fov = fov;
      this.cam.updateProjectionMatrix();
    }
    this.cam.updateMatrixWorld();
  }
  private followCapsule(dt: number, instant = false) {
    const it = this.item!;
    const install = it.design.installation!,
      p = install.follow?.(it.pose.value, it.phase);
    if (!p) {
      const reward = this.rewardCamera;
      if (reward && (!install.arrivalView || !reward.reveal)) {
        const frame = it.camera(this.cam.aspect, reward);
        this.arrivalFov = frame.fov;
        this.eye.lerp(frame.position, instant ? 1 : 1 - Math.exp(-dt * 3.7));
        this.aim(it.world(reward.look), instant);
      } else if (install.arrivalView) {
        const shot = install.arrivalView;
        this.arrivalFov = shot.fov ?? null;
        this.eye.lerp(it.world(shot.eye), instant ? 1 : 1 - Math.exp(-dt * 3.7));
        this.aim(it.world(shot.look), instant);
      }
      return;
    }
    this.arrivalFov = null;
    this.followAt.copy(it.world(p));
    const center = this.candidate.set(this.followAt.x * 0.18, this.eye.y, this.followAt.z * 0.18);
    this.eye.lerp(center, instant ? 1 : 1 - Math.exp(-dt * 1.9));
    this.aim(this.followAt, instant);
  }
  private writeCamera() {
    this.cam.position.copy(this.eye);
    this.cam.quaternion.setFromEuler(this.rotate.set(this.pitch, this.yaw, 0, 'YXZ'));
    this.cam.updateMatrixWorld();
  }
  render(dt: number, baseFov: number, testing = false) {
    const it = this.item;
    if (!it) return;
    if (this.objectFrame && this.cam.aspect !== this.frameAspect) {
      this.frameAspect = this.cam.aspect;
      const frame = it.camera(this.frameAspect);
      if (!this.walking && !this.tracking && this.eye.distanceToSquared(this.stationEye) < 0.025)
        this.eye.copy(frame.position);
      this.stationEye.copy(frame.position);
      this.framing = frame.fov - 80;
      if (this.walking) this.destination.copy(this.stationEye);
    }
    const released = !it.staged && it.solved;
    if (released && !this.wasSolved) {
      this.tracking = !!(
        it.design.installation?.follow ||
        it.design.installation?.arrivalView ||
        this.rewardCamera
      );
      this.route.length = 0;
      this.walking = false;
      this.stopInput();
      this.rewardFrame = null;
    }
    if (!released) {
      if (this.wasSolved && it.staged && this.rewardCamera?.reveal) this.go(0, undefined, true);
      this.tracking = false;
      this.rewardFrame = null;
    }
    this.wasSolved = released;
    if (this.tracking && this.readyForRewardShot()) {
      if (!this.rewardFrame) this.startRewardShot();
      this.showRewardShot();
      return;
    }
    if (this.tracking) this.followCapsule(dt);
    if (this.walking) {
      while (this.route.length && this.eye.distanceToSquared(this.route[0]) < 0.0004) this.route.shift();
      const stop = this.route[0] ?? this.destination;
      this.horizontal.copy(stop).sub(this.eye);
      const dist = this.horizontal.length(),
        n = Math.min(1, (dt * 3.85) / Math.max(0.001, dist));
      this.horizontal.multiplyScalar(n);
      if (dist < 0.019) {
        this.eye.copy(stop);
        this.walking = false;
      } else if (dt > 0 && !this.travel(this.horizontal)) {
        this.walking = false;
        this.route.length = 0;
      }
      if (this.route.length && this.walking) {
        this.routeFacing.copy(stop).sub(this.eye);
        this.routeFacing.y = 0;
        if (this.routeFacing.lengthSq() > 0.015) {
          this.routeFacing.setLength(2).add(this.eye);
          this.routeFacing.y += clamp(stop.y - this.eye.y, -0.44, 0.3) - 0.14;
          this.aim(this.routeFacing);
        }
      } else this.aim(this.lookingAt);
    }
    if (!this.lookDrag && !this.walking && !this.tracking && !this.keys.size) {
      const step = this.lookInertia.advance(dt);
      if (step) {
        this.yaw = this.aimYaw = wrap(this.yaw + step.x);
        this.pitch = this.aimPitch = clamp(this.pitch + step.y, -1.45, 1.45);
      }
    }
    if (this.keys.size && !this.walking && !this.tracking) {
      const held = (a: string, b: string) => Number(this.keys.has(a) || this.keys.has(b));
      const horizontal = held('KeyA', 'ArrowLeft') - held('KeyD', 'ArrowRight');
      const vertical = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown');
      this.aimYaw = wrap(this.aimYaw + dt * 1.55 * horizontal);
      this.aimPitch = clamp(this.aimPitch + dt * 1.25 * vertical, -1.45, 1.45);
    }
    const mix = 1 - Math.exp(-dt * (this.tracking ? 8.5 : 12));
    this.yaw = wrap(this.yaw + wrap(this.aimYaw - this.yaw) * mix);
    this.pitch += (this.aimPitch - this.pitch) * mix;
    let fov = this.arrivalFov ?? clamp((this.objectFrame ? 80 : baseFov) + this.framing, 29, 110);
    if (this.arrivalFov === null && this.minHorizontalFov && this.cam.aspect < 1) {
      const horizontal = T.MathUtils.degToRad(clamp(this.minHorizontalFov + baseFov - 80, 28, 90));
      const vertical = 2 * Math.atan(Math.tan(horizontal / 2) / this.cam.aspect);
      fov = Math.max(fov, Math.min(106, T.MathUtils.radToDeg(vertical)));
    }
    if (testing && it.design.placement) {
      const vertical = 2 * Math.atan(Math.tan(T.MathUtils.degToRad(31)) / this.cam.aspect);
      fov = Math.max(fov, 65, Math.min(120, T.MathUtils.radToDeg(vertical)));
    }
    const next = dt > 0 ? this.cam.fov + (fov - this.cam.fov) * mix : fov;
    if (Math.abs(next - this.cam.fov) > 0.002) {
      this.cam.fov = next;
      this.cam.updateProjectionMatrix();
    }
    this.writeCamera();
  }
}
