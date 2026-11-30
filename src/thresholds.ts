import { Group, Matrix4, Mesh, Vector3 } from 'three';
import jam from './jam.json';
import { rooms, type RoomKey } from './campaign';
import { originalRoomWidth, type RoomGrid } from './grid';
import { arrivalKeyRole } from './geometry';
import { seatedDoorKey } from './door-key';

export const doorZ = 0.48;
export const hingeZ = doorZ - 0.79;
export const wallThickness = 0.36;
export const arrivalLeafRole = 'kinetic-arrivalDoor';
const eyeHeight = 1.83;
export const handoffInset = 0.3;
export const thresholdSpeed = 1.04;
type DoorSlot = { wall: 'west' | 'south' | 'east' | 'north'; u: number; keyCameraBend?: [number, number, number] };
const arrivals: Partial<Record<RoomKey, DoorSlot>> = {
  study: { wall: 'south', u: 0 },
  nursery: { wall: 'south', u: 0 },
  library: { wall: 'south', u: 1.15 },
  post: { wall: 'south', u: -1 },
  tower: { wall: 'south', u: -0.7 },
  observatory: { wall: 'east', u: 2.35 },
  theatre: { wall: 'south', u: 0 },
  gamesroom: { wall: 'south', u: 0.85 }
};
const exits: Partial<Record<RoomKey, DoorSlot>> = {
  library: { wall: 'east', u: -3.56, keyCameraBend: [1.9, -2.7, 0.16] },
  gamesroom: { wall: 'east', u: 3.42 }
};
const westExit: DoorSlot = { wall: 'west', u: -doorZ };
const frameYawByWall = { west: 0, south: Math.PI / 2, east: Math.PI, north: -Math.PI / 2 };
const modelEdge = originalRoomWidth / 2;
const templateSill = new Vector3(-modelEdge, -modelEdge, doorZ);
const otherSide = new Matrix4()
  .makeRotationY(Math.PI)
  .setPosition(-originalRoomWidth - wallThickness, 0, 2 * doorZ);
const order = jam.map((chapter) => chapter.room);
export const lastRoom = order.at(-1) as RoomKey;
export function previousRoom(key: RoomKey) {
  return order[order.indexOf(key) - 1] as RoomKey | undefined;
}
export function forwardRoom(key: RoomKey) {
  const i = order.indexOf(key);
  return i >= 0 ? (order[i + 1] as RoomKey | undefined) : undefined;
}
function doorFrame(room: RoomKey, grid: RoomGrid, slot: DoorSlot) {
  const frameYaw = frameYawByWall[slot.wall];
  const inward = new Vector3(Math.round(Math.cos(frameYaw)), 0, -Math.round(Math.sin(frameYaw)));
  const across = new Vector3(inward.z, 0, -inward.x);
  const sill = inward.clone().multiplyScalar(-grid.halfExtent).addScaledVector(across, slot.u);
  sill.y = -grid.halfExtent;
  const model = new Matrix4().makeRotationY(frameYaw);
  model.setPosition(sill.clone().sub(templateSill.clone().applyMatrix4(model)));
  const hinge = sill
    .clone()
    .addScaledVector(inward, -wallThickness - 0.09)
    .addScaledVector(across, -0.79);
  return { ...slot, room, sill, inward, across, hinge, model, inverseModel: model.clone().invert() };
}
type Doorway = ReturnType<typeof doorFrame>;
export function outboundDoor(key: RoomKey, grid: RoomGrid) {
  return doorFrame(key, grid, exits[key] ?? westExit);
}
export function inboundDoor(key: RoomKey, grid: RoomGrid) {
  const plan = arrivals[key];
  return plan && order.indexOf(key) > 0 ? doorFrame(key, grid, plan) : null;
}
export function chapterEntry(key: RoomKey, grid: RoomGrid) {
  const plan = arrivals[key];
  if (!plan) return null;
  const door = doorFrame(key, grid, plan);
  const eye = door.sill.clone().addScaledVector(door.inward, 1.05);
  eye.y += eyeHeight;
  return eye;
}
export function exitPose(grid: RoomGrid, key: RoomKey = 'study') {
  const door = outboundDoor(key, grid);
  const eye = door.sill.clone().addScaledVector(door.inward, -wallThickness - handoffInset);
  eye.y += eyeHeight;
  return { eye, aim: eye.clone().addScaledVector(door.inward, -3) };
}
export function arrivalLeafTransform(door: Doorway) {
  return door.model.clone().multiply(otherSide);
}
export function throughDoorTransform(from: RoomGrid, to: Doorway) {
  const previous = order[order.indexOf(to.room) - 1] as RoomKey;
  return arrivalLeafTransform(to).multiply(outboundDoor(previous, from).inverseModel);
}
export function arrivalPose(key: RoomKey, grid: RoomGrid) {
  const door = inboundDoor(key, grid);
  if (!door) return null;
  const previous = rooms.find((room) => room.key === order[order.indexOf(key) - 1]);
  if (!previous) return null;
  const transform = throughDoorTransform(previous.grid, door);
  const { eye, aim } = exitPose(previous.grid, previous.key);
  eye.applyMatrix4(transform);
  aim.applyMatrix4(transform);
  return { eye, inward: door.inward, aim, landing: eye.clone().addScaledVector(door.inward, 1.5 - handoffInset) };
}

export function swingDoor(result: Matrix4, hinge: Vector3, angle: number) {
  result.makeRotationY(-angle);
  rotatedHinge.copy(hinge).applyMatrix4(result);
  return result.setPosition(rotatedHinge.subVectors(hinge, rotatedHinge));
}
const rotatedHinge = new Vector3();
const entryMeshes = new WeakMap<
  Group,
  { leaf: Mesh[]; keys: Mesh[]; hinge: Vector3; mount: Matrix4; angle: number }
>();
const entryMatrix = new Matrix4(),
  entryKeyMatrix = new Matrix4();
export function poseArrivalDoor(
  root: Group,
  key: RoomKey,
  grid: RoomGrid,
  openness: number,
  unlocked = false,
  draw = true
) {
  let cached = entryMeshes.get(root);
  if (!cached) {
    const door = inboundDoor(key, grid);
    if (!door) return;
    const leaf: Mesh[] = [],
      keys: Mesh[] = [];
    root.traverse((node) => {
      if (node instanceof Mesh) {
        if (node.userData.role === arrivalLeafRole) leaf.push(node);
        else if (node.userData.role === arrivalKeyRole) keys.push(node);
      }
    });
    const model = arrivalLeafTransform(door);
    cached = { leaf, keys, hinge: door.hinge, mount: seatedDoorKey(model), angle: NaN };
    entryMeshes.set(root, cached);
  }
  const { leaf, keys, hinge, mount } = cached;
  const angle = Math.min(1, Math.max(0, openness)) * 1.54;
  if (angle !== cached.angle) {
    cached.angle = angle;
    swingDoor(entryMatrix, hinge, angle);
    entryKeyMatrix.multiplyMatrices(entryMatrix, mount);
    for (const m of leaf) {
      m.matrixAutoUpdate = false;
      m.matrix.copy(entryMatrix);
      m.matrixWorldNeedsUpdate = true;
    }
    for (const m of keys) {
      m.matrixAutoUpdate = false;
      m.matrix.copy(entryKeyMatrix);
      m.matrixWorldNeedsUpdate = true;
    }
  }
  for (const m of leaf) m.visible = draw;
  for (const m of keys) m.visible = draw && unlocked;
}
