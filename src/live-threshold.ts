import type { GameGPU } from './gpu/renderer';
import * as T from 'three';
import { RoomAir, type AdjoiningFrame } from './atmosphere';
import { rooms } from './campaign';
import type { DustField } from './dust';
import { fissure, lighting, practical, shader } from './light';
import { createHouseObjects } from './objects/estate';
import { buildRoom, releaseRoom } from './rooms';
import { SoftwareView } from './software';
import { originalRoomWidth } from './grid';
import { poseDoorKey } from './door-key';
import {
  doorZ,
  forwardRoom,
  hingeZ,
  inboundDoor,
  poseArrivalDoor,
  swingDoor,
  throughDoorTransform
} from './thresholds';

type World = ReturnType<typeof buildRoom>;
type Light = ReturnType<typeof lighting>;
type Neighbour = {
  world: World;
  light: Light;
  scene: T.Scene;
  objects?: ReturnType<typeof createHouseObjects>;
  update?: (delta: number) => void;
};
type View = { gpu?: AdjoiningFrame; software?: SoftwareView };

export class LiveThreshold {
  readonly stats = { rooms: 1, neighbour: -1, prepared: 0, promoted: 0, drawn: 0 };
  private other?: Neighbour;
  private forward = false;
  private facing = new T.Quaternion();
  private transform = new T.Matrix4();
  private gateway = new T.Box3();
  private nearSide = new T.Plane();
  private pastHinge = new T.Vector3();
  private pastLeaf = new T.Matrix4();
  private pastKey = false;
  private frustum = new T.Frustum();
  private matrix = new T.Matrix4();
  private camera = new T.PerspectiveCamera();
  private lastTime = 0;
  private gpuAir?: RoomAir;
  private target?: T.WebGLRenderTarget;
  private software?: SoftwareView;
  constructor(
    private renderer: GameGPU | SoftwareView,
    private low: boolean,
    private air: boolean,
    private motes: DustField
  ) {}

  private light(world: World) {
    return lighting(
      this.renderer instanceof SoftwareView ? null : this.renderer,
      world.root,
      world.cells,
      this.low,
      world.grid
    );
  }
  private bind(world: World, light: Light): Neighbour {
    const scene = new T.Scene();
    scene.add(world.root);
    this.stats.rooms = 2;
    this.stats.neighbour = world.stage;
    return { world, light, scene };
  }
  closeBehind(openness: number) {
    if (this.forward || !this.other) return false;
    const { world } = this.other;
    swingDoor(this.pastLeaf, this.pastHinge, openness * 1.54);
    for (const mesh of world.doors) {
      if (mesh.matrix.equals(this.pastLeaf)) continue;
      mesh.matrix.copy(this.pastLeaf);
      mesh.matrixWorldNeedsUpdate = true;
    }
    if (this.pastKey) poseDoorKey(world, 1, this.pastLeaf);
    return true;
  }
  private dropBuffers() {
    this.target?.dispose();
    this.target = undefined;
    this.gpuAir?.dispose();
    this.gpuAir = undefined;
    this.software = undefined;
  }
  clear() {
    if (this.other) {
      this.other.light.dispose();
      releaseRoom(this.other.world);
    }
    this.other = undefined;
    this.forward = false;
    this.lastTime = 0;
    this.stats.rooms = 1;
    this.stats.neighbour = -1;
    this.dropBuffers();
  }
  prepare(stage: number, current: World, orientation: T.Quaternion, resolutionScale: number) {
    const destination = forwardRoom(rooms[stage].key);
    if (!destination) return;
    const targetStage = rooms.findIndex((room) => room.key === destination);
    const prepared = this.forward && this.other?.world.stage === targetStage;
    if (prepared && Math.abs(this.facing.dot(orientation)) > 1 - 1e-9) return;
    if (!prepared) this.clear();
    this.facing.copy(orientation);
    const entry = inboundDoor(destination, rooms[targetStage].grid);
    if (!entry) return;
    const rotation = new T.Matrix4().makeRotationFromQuaternion(orientation);
    const h = originalRoomWidth / 2;
    this.gateway.min.set(-h - 1.65, -h - 0.08, doorZ - 1.05);
    this.gateway.max.set(-h + 0.23, -h + 3.72, doorZ + 1.05);
    this.nearSide.setFromNormalAndCoplanarPoint(
      current.exit.inward.clone().applyQuaternion(orientation),
      current.exit.sill.clone().applyQuaternion(orientation)
    );
    this.gateway.applyMatrix4(current.exit.model).applyMatrix4(rotation);
    this.transform.copy(throughDoorTransform(current.grid, entry)).multiply(rotation.invert());
    if (prepared) return;
    let world: World | undefined, light: Light | undefined;
    try {
      world = buildRoom(targetStage);
      const objects = createHouseObjects(destination, world.root, world.cells, world.grid);
      for (const object of objects.values()) object.stageAssembled();
      poseArrivalDoor(world.root, destination, world.grid, 1, false, false);
      fissure(0, 0, null, 4);
      practical.power.value = 0;
      light = this.light(world);
      light.shadows.setResolutionScale(resolutionScale);
      this.other = this.bind(world, light);
      this.other.objects = objects;
      if (!(this.renderer instanceof SoftwareView)) {
        this.renderer.initTexture(world.atlasTexture);
        this.renderer.initTexture(world.occlusionTexture);
        world.root.updateMatrixWorld(true);
        this.other.light.shadows.update();
      }
      this.other.update = (delta) => {
        for (const object of objects.values()) {
          object.update(object.design.inertialMount ? delta : 0);
          const bulb = object.design.practical;
          if (!bulb) continue;
          const cue = bulb.cue?.(object.pose),
            source = cue ?? bulb;
          practical.position.value.copy(object.world(source.point));
          practical.color.value.set(...source.color);
          practical.power.value = cue ? cue.power : bulb.power * object.done;
        }
      };
      this.forward = true;
      this.stats.prepared++;
    } catch (error) {
      if (this.other) this.clear();
      else {
        light?.dispose();
        if (world) releaseRoom(world);
      }
      throw error;
    } finally {
      current.activate();
    }
  }
  enter(stage: number, current: World, light: Light) {
    const incoming = this.other;
    if (incoming && this.forward && incoming.world.stage === stage) {
      incoming.world.root.removeFromParent();
      this.gateway.applyMatrix4(this.transform);
      this.transform.invert();
      this.forward = false;
      this.lastTime = 0;
      this.software = undefined;
      this.pastHinge.set(-3.51, 0, hingeZ).applyMatrix4(current.exit.model);
      this.pastKey = current.doorKeys.some((mesh) => mesh.visible);
      this.other = this.bind(current, light);
      this.stats.promoted++;
      incoming.world.activate();
      return { world: incoming.world, light: incoming.light, objects: incoming.objects };
    }
    this.clear();
    let world: World | undefined;
    try {
      world = buildRoom(stage);
      const nextLight = this.light(world);
      light.dispose();
      releaseRoom(current);
      return { world, light: nextLight, objects: undefined };
    } catch (error) {
      if (world) releaseRoom(world);
      current.activate();
      throw error;
    }
  }
  frame(camera: T.PerspectiveCamera, time: number, current: World, visible: boolean): View | undefined {
    const other = this.other;
    if (!visible || !other) return;
    this.frustum.setFromProjectionMatrix(
      this.matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    );
    if (
      !this.frustum.intersectsBox(this.gateway) &&
      (!this.forward || this.nearSide.distanceToPoint(camera.position) >= 0)
    )
      return;
    this.camera.copy(camera, false);
    this.matrix
      .multiplyMatrices(this.transform, camera.matrixWorld)
      .decompose(this.camera.position, this.camera.quaternion, this.camera.scale);
    this.camera.updateMatrixWorld();
    const { world, scene, light } = other;
    world.activate();
    try {
      other.update?.(this.lastTime ? Math.min(0.1, Math.max(0, time - this.lastTime)) : 0);
      this.lastTime = time;
      scene.updateMatrixWorld(true);
      light.update(time, this.camera.position);
      light.portals.update(this.camera);
      this.stats.drawn++;
      if (this.renderer instanceof SoftwareView) {
        if (!this.software) {
          this.software = new SoftwareView(document.createElement('canvas'));
          this.software.prepare(
            world.root,
            shader,
            light.shadows,
            light.layers,
            light.portals.software!,
            this.motes,
            this.air,
            this.low,
            world.grid
          );
        }
        this.software.setSize(this.renderer.width, this.renderer.height, false);
        this.software.render(scene, this.camera, false, undefined, false);
        return { software: this.software };
      }
      this.gpuAir ??= new RoomAir(this.renderer, this.low, this.air);
      this.target ??= new T.WebGLRenderTarget(1, 1, {
        depthBuffer: false,
        minFilter: T.NearestFilter,
        magFilter: T.NearestFilter
      });
      const canvas = this.renderer.domElement;
      this.target.setSize(canvas.width, canvas.height);
      return { gpu: this.gpuAir.render(scene, this.camera, time, undefined, this.target) };
    } finally {
      current.activate();
    }
  }
}
