import { Matrix4, Vector3, type PerspectiveCamera, type Raycaster, type Intersection } from 'three';
import type { PlacedObject } from './estate';

export class KeyPickup {
  private button: HTMLButtonElement;
  private sinceProbe = 1;
  private clear = false;
  private visible = false;
  private readonly keyRole: string;
  private readonly keyMeshes: PlacedObject['solids'];
  private clipFromWorld = new Matrix4();
  private clipFromMesh = new Matrix4();
  private lastProjection: Matrix4[] = [];
  private vertex = new Vector3();
  private bounds = { left: 0, top: 0, right: 0, bottom: 0 };
  private viewportWidth = 0;
  private viewportHeight = 0;
  private press: { id: number; x: number; y: number } | null = null;
  constructor(
    private item: PlacedObject,
    private canvas: HTMLCanvasElement,
    private cam: PerspectiveCamera,
    container: HTMLElement,
    private rayAt: (x: number, y: number) => Raycaster,
    private surface: (ray: Raycaster) => Intersection | undefined,
    private picked: () => void
  ) {
    this.button = document.createElement('button');
    this.button.id = 'takeKey';
    this.button.type = 'button';
    this.button.className = 'pickup-key';
    this.button.hidden = true;
    this.keyRole = 'item/' + item.design.id + '/reward-key';
    this.keyMeshes = item.solids.filter((mesh) => mesh.userData.role === this.keyRole);
    this.button.classList.toggle('physical-reward', !!item.design.rewardView?.reveal);
    this.button.setAttribute('aria-label', 'Take the key');
    this.button.onclick = (e) => {
      e.preventDefault();
      if (!this.visible) return;
      if (
        item.design.rewardView?.reveal &&
        e.detail > 0 &&
        !this.nearKey(e.clientX, e.clientY, (e as PointerEvent).pointerType === 'touch' ? 22 : 8)
      )
        return;
      this.take();
    };
    container.append(this.button);
  }
  private take() {
    if (!this.item.takeKey()) return;
    this.visible = false;
    this.button.hidden = true;
    this.canvas.focus({ preventScroll: true });
    this.picked();
  }
  update(dt: number, ready: boolean) {
    const reward = this.item.design.pickup!;
    if (!ready || !this.item.keyAvailable) {
      this.visible = false;
      this.button.hidden = true;
      this.sinceProbe = 1;
      return;
    }
    if (this.item.design.rewardView?.reveal) {
      this.updateModelTarget(dt);
      return;
    }
    const world = this.item.world(reward.point),
      at = world.clone().project(this.cam);
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight;
    const x = (at.x + 1) * 0.5 * w,
      y = (1 - at.y) * 0.5 * h;
    const onScreen = at.z >= -1 && at.z < 1 && x >= 8 && x <= w - 8 && y >= 8 && y <= h - 8;
    const distance = world.distanceTo(this.cam.position);
    this.sinceProbe += dt;
    if (onScreen && this.sinceProbe >= 0.16) {
      this.sinceProbe = 0;
      const hit = this.surface(this.rayAt(x, y));
      this.clear = !hit || hit.distance >= distance - reward.radius * 0.7 || this.isKey(hit);
    }
    this.visible = onScreen && this.clear;
    this.button.hidden = !this.visible;
    if (!this.visible) return;
    const span = (reward.radius * h) / (Math.max(0.1, distance) * Math.tan((this.cam.fov * Math.PI) / 360));
    this.button.style.width = Math.min(120, Math.max(44, span)) + 'px';
    this.button.style.height = Math.min(76, Math.max(44, span * 0.74)) + 'px';
    this.button.style.left = x + 'px';
    this.button.style.top = y + 'px';
  }
  private updateModelTarget(dt: number) {
    const width = this.canvas.clientWidth,
      height = this.canvas.clientHeight;
    this.clipFromWorld.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse);
    const changed =
      this.viewportWidth !== width ||
      this.viewportHeight !== height ||
      this.keyMeshes.some(
        (mesh, i) =>
          !this.lastProjection[i]?.equals(this.clipFromMesh.multiplyMatrices(this.clipFromWorld, mesh.matrixWorld))
      );
    if (changed) {
      this.viewportWidth = width;
      this.viewportHeight = height;
      let left = Infinity,
        top = Infinity,
        right = -Infinity,
        bottom = -Infinity;
      for (const [i, mesh] of this.keyMeshes.entries()) {
        const clip = this.lastProjection[i] ?? (this.lastProjection[i] = new Matrix4());
        clip.multiplyMatrices(this.clipFromWorld, mesh.matrixWorld);
        if (!mesh.visible) continue;
        const positions = mesh.geometry.getAttribute('position');
        for (let n = 0; n < positions.count; n++) {
          const v = this.vertex.fromBufferAttribute(positions, n).applyMatrix4(clip);
          if (v.z < -1 || v.z >= 1) continue;
          const x = (v.x + 1) * width * 0.5,
            y = (1 - v.y) * height * 0.5;
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
      }
      this.bounds = { left, top, right, bottom };
    }
    const { left, top, right, bottom } = this.bounds;
    const onScreen = right > 0 && left < width && bottom > 0 && top < height;
    this.sinceProbe += dt;
    if (onScreen && (changed || this.sinceProbe >= 0.36)) {
      this.sinceProbe = 0;
      const anchor = this.item.world(this.item.design.pickup!.point).project(this.cam);
      const midX = (left + right) * 0.5,
        midY = (top + bottom) * 0.5;
      this.clear =
        this.keyAt((1 + anchor.x) * width * 0.5, (1 - anchor.y) * height * 0.5) || this.keyAt(midX, midY);
      if (!this.clear) {
        for (const f of [0.25, 0.75]) {
          if (this.keyAt(left + (right - left) * f, midY) || this.keyAt(midX, top + (bottom - top) * f)) {
            this.clear = true;
            break;
          }
        }
      }
    }
    const wasVisible = this.visible;
    this.visible = onScreen && this.clear;
    this.button.hidden = !this.visible;
    if (!this.visible) return;
    if (changed || !wasVisible) {
      this.button.style.left = (left + right) * 0.5 + 'px';
      this.button.style.top = (top + bottom) * 0.5 + 'px';
      this.button.style.width = Math.max(44, right - left + 12) + 'px';
      this.button.style.height = Math.max(44, bottom - top + 12) + 'px';
    }
    if (!wasVisible && document.activeElement === this.canvas && this.canvas.matches(':focus-visible'))
      this.button.focus({ preventScroll: true });
  }
  private isKey(hit: Intersection) {
    return hit.object.userData.role === this.keyRole;
  }
  private keyAt(x: number, y: number) {
    const ray = this.rayAt(x, y);
    const key = ray.intersectObjects(this.keyMeshes, false).find((hit) => hit.object.visible);
    if (!key) return false;
    const front = this.surface(ray);
    return !front || this.isKey(front) || front.distance >= key.distance - 0.003;
  }
  private nearKey(x: number, y: number, pad: number) {
    if (this.keyAt(x, y)) return true;
    for (const radius of [pad * 0.5, pad]) {
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        if (this.keyAt(x + radius * Math.cos(angle), y + radius * Math.sin(angle))) return true;
      }
    }
    return false;
  }
  private hits(x: number, y: number) {
    if (!this.visible || !this.item.keyAvailable) return false;
    const probe = this.rayAt(x, y);
    const first = probe.intersectObjects(
      this.item.solids.filter((o) => o.visible),
      false
    )[0];
    if (!first || !this.isKey(first)) return false;
    const front = this.surface(probe);
    return !front || front.distance >= first.distance - 0.015;
  }
  down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0 || !this.hits(e.clientX, e.clientY)) return false;
    this.press = { id: e.pointerId, x: e.clientX, y: e.clientY };
    this.canvas.setPointerCapture(e.pointerId);
    e.preventDefault();
    return true;
  }
  up(e: PointerEvent, aborted: boolean) {
    const p = this.press;
    if (!p || p.id !== e.pointerId) return false;
    this.cancel();
    if (!aborted && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 10 && this.hits(e.clientX, e.clientY))
      this.take();
    return true;
  }
  cancel() {
    const p = this.press;
    this.press = null;
    if (p && this.canvas.hasPointerCapture(p.id)) this.canvas.releasePointerCapture(p.id);
  }
  close() {
    this.cancel();
    this.button.remove();
  }
  key(e: KeyboardEvent) {
    if (!this.visible || e.repeat || e.target !== this.canvas || (e.key !== 'Enter' && e.key !== ' '))
      return false;
    e.preventDefault();
    e.stopPropagation();
    this.take();
    return true;
  }
}
