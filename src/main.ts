import { icon, objectIcon } from './pictograms';
import { SoftwareView } from './software';
import { createRenderer } from './renderer';
import { WebGPUView } from './gpu/renderer';
import * as T from 'three';
import { vec, type Cell } from './geometry';
import { doorZ, hingeZ } from './shell';
import { arrivalPose, chapterEntry, exitPose, poseArrivalDoor, swingDoor, thresholdSpeed } from './thresholds';
import { towerStandingY } from '../art/clock-tower';
import { CarriedKey, doorKeyhole, poseDoorKey } from './door-key';
import { shader, lighting, fissure, practical } from './light';
import { RoomAir } from './atmosphere';
import { Sound, axes, haptic } from './feedback';
import { dust } from './dust';
import { SeamDust } from './seam-dust';
import { buildRoom } from './rooms';
import { LiveThreshold } from './live-threshold';
import { jamStages, rooms } from './campaign';
import { chapterHour } from './time-of-day';
import { HouseMusic } from './house-music';
import { ObjectView } from './objects/view';
import type { DemoGoal } from './objects/object-playback';
import { RoomWalk } from './objects/room-walk';
import { createHouseObjects, objectId, difference, type PlacedObject } from './objects/estate';
import { houseObjects } from './objects/catalog';
import { createRoomKinetics } from '../art/room-kinetics';
import { buildRoomCards } from './room-cards';
import { bindFullscreen } from './fullscreen';
import { RoomComparison } from './room-comparison';
import { LookInertia } from './look-inertia';
import { Puzzle, inverse, sameTurn, type Turn } from './puzzle';
declare const __DEBUG_CONTROLS__: boolean;

const copy = {
  resume: 'Continue',
  roomList: 'Room selection',
  cleared: 'Completed',
  lesson: 'Tutorial',
  lessonFirst: 'Drag the marked row along the arrow and release.',
  lessonSecond: 'Bring the second layer back along the new arrow.',
  lessonWait: 'The key turns in the lock.',
  lessonDoor: 'The door swings open.',
  lessonWrong: 'Drag any part of the marked layer along the arrow.',
  mute: 'Mute sound',
  unmute: 'Enable sound',
  settings: 'Settings',
  autoFovTitle: 'Restore the default field of view',
  pause: 'Pause',
  hint: 'Show a move',
  undo: 'Undo move',
  showAssembled: 'Show the assembled room',
  backToPuzzle: 'Return to the current puzzle',
  first: 'Drag part of the room to turn a layer.',
  guide: 'Drag the marked layer along the arrow.',
  guideKey: 'Drag the marked layer along the arrow or press Enter.',
  lookOn: 'Look mode · drag to look around',
  turnOn: 'Shift mode · drag a piece of the room',
  again: 'Restart chapter',
  home: 'Title screen',
  close: 'Back',
  final: 'The End',
  replay: 'Play again',
  error: 'This room needs WebGPU or WebGL 2. Enable hardware acceleration in your browser and reload.'
};
const get = (key: string) => document.getElementById(key)!;
const btn = (key: string) => get(key) as HTMLButtonElement;
const show = (key: string, on: boolean) => {
  get(key).toggleAttribute('hidden', !on);
};
const set = (key: string, v: string) => {
  get(key).textContent = v;
};
const label = (id: string, value: string) => get(id).setAttribute('aria-label', value);
const fullscreenButton = btn('fullscreen');
const fullscreenKey = bindFullscreen(fullscreenButton);
const roomList = get('roomList');
const roomCards = buildRoomCards(roomList);
const objectCards = houseObjects.map((design) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'object-card';
  button.dataset.object = design.id;
  button.disabled = true;
  button.innerHTML =
    '<span class="photo" aria-hidden="true"></span><span class="card-emblem" aria-hidden="true">' +
    icon(objectIcon(design.id)) +
    '</span><span class="room-status" aria-hidden="true" hidden></span>';
  get('objectList').append(button);
  const index = rooms.findIndex((room) => room.key === design.room);
  return { design, button, index, status: button.querySelector<HTMLElement>('.room-status')! };
});
const storagePrefix = 'vesper-room-v1-';
function read(key: string) {
  try {
    return JSON.parse(localStorage.getItem(storagePrefix + key) || 'null');
  } catch {
    return null;
  }
}
function save(key: string, val: any) {
  try {
    localStorage.setItem(storagePrefix + key, JSON.stringify(val));
  } catch {}
}
const coarsePointer = matchMedia('(pointer:coarse)');
const small = coarsePointer.matches;
for (const event of ['selectstart', 'contextmenu', 'dblclick']) {
  document.addEventListener(event, (e) => {
    if (coarsePointer.matches) e.preventDefault();
  });
}
const low = small && ((navigator as any).deviceMemory || 4) <= 4;
const settings = read('preferences') || {};
const sound = new Sound();
sound.enabled = settings.sound !== false;
const houseMusic = new HouseMusic();
type ChapterLayer = 'room' | 'mechanism' | 'key' | 'door';
const milestone = (index: number) => 'restored-room-' + rooms[index].key;
const clearedRooms = new Set(jamStages.filter((index) => read(milestone(index)) === true));
const finalStage = jamStages[jamStages.length - 1];
function roomAvailable(index: number) {
  const rank = jamStages.indexOf(index);
  return rank >= 0 && (rank === 0 || clearedRooms.has(index) || clearedRooms.has(jamStages[rank - 1]));
}
function updateCard(
  button: HTMLButtonElement,
  status: HTMLElement,
  index: number,
  name: string,
  complete = false
) {
  const locked = !roomAvailable(index);
  const badge = locked ? 'lock' : complete ? 'check' : '';
  button.disabled = !ready || locked;
  button.classList.toggle('locked', locked);
  button.setAttribute('aria-label', name + (locked ? ' · Locked' : complete ? ' · ' + copy.cleared : ''));
  if (status.dataset.badge !== badge) {
    status.dataset.badge = badge;
    status.hidden = !badge;
    status.innerHTML = badge ? icon(badge) : '';
  }
}
try {
  localStorage.removeItem('vesper-room-v1-progress');
  localStorage.removeItem('vesper-room-v1-objects-v2');
} catch {}
type Mode =
  | 'menu'
  | 'workshop'
  | 'object'
  | 'arrival'
  | 'intro'
  | 'play'
  | 'reference'
  | 'rejoin'
  | 'restore'
  | 'exit'
  | 'end';
let mode: Mode = 'menu',
  sheet: 'settings' | 'pause' | 'end' | null = null,
  stage = jamStages[0],
  ready = false;
let chapterLayer: ChapterLayer = 'room',
  objectMoves = 0;
let lessonActive = false,
  lessonStep = 0;
let modalReturn: 'pause' | null = null,
  lookMode = false,
  captionTill = 0,
  elapsed = 0,
  localTime = 0,
  film = 0;
const viewport = () => ({ width: window.innerWidth, height: window.innerHeight });
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const quarterTurn = Math.PI / 2;
function resistedTurnAngle(angle: number) {
  const excess = Math.abs(angle) - quarterTurn;
  if (excess <= 0) return angle;
  // Match the drag speed at the stop, then approach the original 4.5° of play.
  const limit = 0.05 * quarterTurn;
  return Math.sign(angle) * (quarterTurn + (limit * excess) / (limit + excess));
}
const smooth = (t: number) => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};
const soft = (t: number) => Math.sin((clamp(t, 0, 1) * Math.PI) / 2);
function message(s: string, seconds = 3) {
  set('caption', s);
  get('caption').style.opacity = s ? '1' : '0';
  captionTill = elapsed + seconds;
}
function refresh() {
  const catalogue = mode === 'menu' || mode === 'workshop',
    objects = mode === 'workshop';
  get('menuPanel').inert = !catalogue || !!sheet;
  get('view').inert = catalogue || !!sheet;
  show('roomList', !objects);
  show('objectList', objects);
  btn('benchEntry').disabled = btn('roomTab').disabled = !ready;
  const objectLabel = 'Objects';
  label('benchEntry', objectLabel);
  label('roomTab', 'Rooms');
  label('objectList', objectLabel);
  btn('benchEntry').setAttribute('aria-pressed', String(objects));
  btn('roomTab').setAttribute('aria-pressed', String(!objects));
  if (catalogue) {
    for (const { button, design, index, status } of objectCards) {
      updateCard(button, status, index, rooms[index].name + ' · ' + design.name);
    }
    roomList.setAttribute('aria-label', copy.roomList);
    roomCards.forEach((card) => {
      updateCard(card.button, card.status, card.index, rooms[card.index].name, clearedRooms.has(card.index));
    });
  }
  const teaching = lessonActive && lessonStep > 0 && (mode === 'play' || mode === 'rejoin' || mode === 'restore');
  show('lessonCount', teaching);
  if (teaching) {
    label('lessonCount', copy.lesson + ' ' + lessonStep + '/3');
    [...get('lessonCount').children].forEach((dot, i) => {
      dot.classList.toggle('past', i + 1 < lessonStep);
      dot.classList.toggle('current', i + 1 === lessonStep);
    });
  }
  document.body.classList.toggle('later-room', stage > 0);
  const room = rooms[stage];
  if (!catalogue && mode !== 'object') label('room', room.name);
  label('sound', sound.enabled ? copy.mute : copy.unmute);
  get('soundIcon').setAttribute('href', sound.enabled ? '#i-audio' : '#i-mute');
  btn('sound').setAttribute('aria-pressed', String(sound.enabled));
  label('settings', copy.settings);
  label('pause', copy.pause);
  label('hint', copy.hint);
  label('undo', copy.undo);
  label('reloadGame', 'Reload');
  const inspecting = mode === 'reference';
  btn('assembled').setAttribute('aria-pressed', String(inspecting));
  label('assembled', inspecting ? copy.backToPuzzle : copy.showAssembled);
  document.body.classList.toggle('assembled-view', inspecting);
  show('undo', mode === 'play' && chapterLayer === 'room');
  show('hint', mode === 'play' && chapterLayer === 'room');
  show('actions', chapterLayer === 'room' && (mode === 'intro' || mode === 'play' || inspecting));
  show('settings', catalogue);
  show('sound', mode !== 'object' && mode !== 'end');
  show('pause', !['menu', 'end', 'arrival', 'exit', 'workshop', 'object'].includes(mode));
  show('hudName', teaching);
  if (sheet || !['play', 'reference', 'restore'].includes(mode)) show('roomObjectTag', false);
  if (__DEBUG_CONTROLS__ && (catalogue || sheet || !['intro', 'play', 'object'].includes(mode))) {
    show('autoAssemble', false);
    show('autoLose', false);
  }
  document.body.classList.toggle('menu', catalogue);
  document.body.classList.toggle('object-open', mode === 'object');
  document.body.classList.toggle('modal', !!sheet);
  document.body.classList.toggle('settings-open', sheet === 'settings');
}
refresh();
window.addEventListener('storage', (event) => {
  if (event.key !== null && !event.key.startsWith(storagePrefix + 'restored-room-')) return;
  for (const index of jamStages) {
    if (read(milestone(index)) === true) clearedRooms.add(index);
    else clearedRooms.delete(index);
  }
  if (mode === 'menu' || mode === 'workshop') refresh();
});
async function boot() {
  const renderer = await createRenderer(get('room') as HTMLCanvasElement);
  const canvas = renderer instanceof SoftwareView ? renderer.canvas : renderer.domElement;
  const backend =
    renderer instanceof WebGPUView ? 'webgpu' : renderer instanceof SoftwareView ? 'software' : 'webgl2';
  document.body.dataset.renderer = backend;
  document.body.classList.toggle('cpu', renderer instanceof SoftwareView);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.setClearColor(0x181924, 1);
  const defaultFov = 80;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(defaultFov, 1, 0.055, 32);
  cam.rotation.order = 'YXZ';
  let roomStage = stage,
    world = buildRoom(stage),
    puzzle = new Puzzle(world.cells, world.grid);
  function mountObjects() {
    const list = createHouseObjects(rooms[roomStage].key, world.root, world.cells, world.grid);
    for (const it of list.values()) it.stageAssembled();
    return list;
  }
  let mounted = mountObjects();
  let kinetics = createRoomKinetics(rooms[stage].key, world.root);
  const chapterBoard = () => {
    const id = rooms[roomStage].mechanism;
    return id ? mounted.get(id) : undefined;
  };
  scene.add(world.root);
  const diagnostics = new URLSearchParams(location.search);
  const airEnabled = !(diagnostics.has('inspect') && diagnostics.get('air') === '0');
  const gpu = renderer instanceof SoftwareView ? null : renderer;
  let light = lighting(gpu, world.root, world.cells, low, world.grid);
  const atmosphere = gpu ? new RoomAir(gpu, low, airEnabled) : null;
  if (gpu) gpu.info.autoReset = false;
  const motes = dust(scene, low, world.grid);
  let seamDust = new SeamDust(world.cells, world.grid);
  const adjacent = new LiveThreshold(renderer, low, airEnabled, motes);
  motes.points.visible = !(diagnostics.has('inspect') && diagnostics.get('dust') === '0');
  if (renderer instanceof SoftwareView)
    renderer.prepare(
      world.root,
      shader,
      light.shadows,
      light.layers,
      light.portals.software!,
      motes,
      airEnabled,
      low,
      world.grid
    );
  const starRng = (() => {
    let s = 81;
    return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  })();
  const starPos = new Float32Array(240 * 3);
  for (let n = 0; n < 240; n++) {
    const v = vec(starRng() - 0.5, starRng() - 0.5, starRng() - 0.5)
      .normalize()
      .multiplyScalar(13 + starRng() * 8);
    v.toArray(starPos, n * 3);
  }
  const stars = new T.BufferGeometry();
  stars.setAttribute('position', new T.BufferAttribute(starPos, 3));
  scene.add(
    new T.Points(stars, new T.PointsMaterial({ color: 0x8c806c, size: 0.023, transparent: true, opacity: 0.65 }))
  );
  const startPos = vec(),
    startAim = vec(),
    playPos = vec();
  const introEye = startPos.clone(),
    focusPoint = vec();
  type ObjectSource = 'workshop' | 'play' | 'reference' | 'restore';
  let objectSource: ObjectSource = 'workshop',
    fromPause = false,
    temporaryAssembly = false,
    parkedStage = stage,
    focusTime = 0,
    previousCaption = '0',
    tagCheck = 0;
  const focusStart = vec(),
    focusRotation = new T.Quaternion();
  let focusFov = defaultFov,
    focusAspect = 0;
  let focusTarget: ReturnType<PlacedObject['camera']> | null = null;
  let departureRoll = 0;
  let rewardTarget: ReturnType<PlacedObject['camera']> | null = null;
  const walkingRay = new T.Raycaster(),
    aisleDirection = vec(),
    aisleOrigin = vec();
  const nearestSurface = (probe: T.Raycaster) =>
    probe.intersectObjects(world.selectable, false).find((h) => h.object.visible);
  function clearAisle(from: T.Vector3, to: T.Vector3) {
    const delta = aisleDirection.copy(to).sub(from),
      length = delta.length();
    if (length < 0.001) return true;
    delta.divideScalar(length);
    walkingRay.far = length + 0.19;
    for (const height of [0.03, -0.74]) {
      aisleOrigin.copy(from);
      aisleOrigin.y += height;
      walkingRay.set(aisleOrigin, delta);
      if (nearestSurface(walkingRay)) return false;
    }
    return true;
  }
  const roomWalk = new RoomWalk(cam, canvas, clearAisle);
  function prepareNextWhenIdle(item: PlacedObject) {
    if (stage === finalStage) return;
    const source = world,
      sourceStage = roomStage;
    const prepare = () => {
      if (world !== source || mode !== 'object' || objectView.item !== item || document.hidden) return;
      adjacent.prepare(sourceStage, source, source.cells[0].q, renderScale);
    };
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(prepare);
    else window.setTimeout(prepare, 240);
  }
  const objectView = new ObjectView(
    canvas,
    cam,
    sound,
    (item, event) => {
      if (event === 'ready' && item === chapterBoard()) prepareNextWhenIdle(item);
      if (objectSource === 'play' && chapterLayer === 'mechanism' && item === chapterBoard()) {
        if (event === 'reset') objectMoves = 0;
        if (event === 'move') objectMoves++;
      }
    },
    () => leaveObject(),
    roomWalk,
    nearestSurface,
    onKeyTaken
  );
  let referenceFrom: 'intro' | 'play' = 'play';
  let inbound: ReturnType<typeof arrivalPose> = null;
  let completedHouse = false,
    streetBellRung = false;
  const courtyardSight = vec(),
    arcadeSight = vec();
  let practiceExit: string | null = null;
  let eye = startPos.clone(),
    aimYaw = 0,
    aimPitch = 0,
    yaw = 0,
    pitch = 0,
    clock = 0,
    shock = 0,
    flash = 0;
  const entryAim = vec(),
    lockApproach = vec(),
    lockView = vec(),
    lockBend = vec(),
    lockTarget = vec(),
    liftTarget = vec();
  let travelSeconds = 1,
    departureFov = 80,
    roomAuto = false,
    roomBeat = 0;
  let controlState = '';
  let doorAngle = 0,
    doorFocus = new T.Quaternion(),
    entryStart = vec(),
    exitEnd = vec(),
    exitAim = vec(),
    introIndex = 0,
    introCracked = false,
    autoHint = 0,
    hoverX = -1,
    hoverY = -1;
  const doorMat = new T.Matrix4(),
    hinge = vec(-3.51, 0, hingeZ),
    exitDirection = vec();
  const carriedKey = new CarriedKey();
  const crossingFrame = new T.Matrix4(),
    crossingRotation = new T.Quaternion(),
    crossingUp = vec(0, 1, 0);
  const ray = new T.Raycaster(),
    ndc = new T.Vector2(),
    screenVec = vec();
  const turnDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.54 : 0.83;
  type Animation = {
    turn: Turn;
    from: number;
    to: number;
    t: number;
    duration: number;
    source: 'player' | 'undo' | 'shuffle' | 'cancel' | 'auto';
  };
  let tween: Animation | null = null,
    manualTarget = 0,
    hintTurn: Turn | null = null,
    hintPoint = vec(),
    guideX = 0,
    guideY = 0,
    guideDX = 1,
    guideDY = 0,
    lastDust = 0;
  type Hit = { point: T.Vector3; cell: Cell; role: string };
  type Pointer = {
    id: number;
    x: number;
    y: number;
    hit: Hit | null;
    style: 'pending' | 'guided' | 'turn' | 'look' | 'blocked';
    chosen: Turn | null;
    dx: number;
    dy: number;
    snap: number;
    threshold: number;
    guidedScreen: T.Vector2 | null;
  };
  let drag: Pointer | null = null;
  const canvasPointers = new Map<number, PointerEvent>(),
    fingers = new Map<number, { x: number; y: number }>(),
    keys = new Set<string>();
  const lookInertia = new LookInertia();
  let lastTime = 0,
    renderH = 1,
    doorAimTime = 0;
  const scalePicker = get('renderScale') as HTMLSelectElement;
  const preference = read('render-scale');
  let renderScale = preference === 0.75 || preference === 0.5 ? preference : 1;
  scalePicker.value = String(renderScale);
  const glContext = gpu instanceof T.WebGLRenderer ? gpu.getContext() : null;
  const maximumEdge = glContext
    ? Math.min(gpu!.capabilities.maxTextureSize, glContext.getParameter(glContext.MAX_RENDERBUFFER_SIZE))
    : (gpu?.capabilities.maxTextureSize ?? 16384);
  function face(target: T.Vector3, immediate = false) {
    lookInertia.stop();
    const d = target.clone().sub(eye).normalize();
    aimYaw = Math.atan2(-d.x, -d.z);
    aimPitch = Math.asin(d.y);
    if (immediate) {
      yaw = aimYaw;
      pitch = aimPitch;
    }
  }
  function positionRoomCamera() {
    const offset = world.grid.wallOffset;
    startPos.copy(rooms[stage].entry);
    startPos.y -= offset;
    startPos.z += offset;
    startAim.copy(rooms[stage].aim);
    startAim.y -= offset;
    playPos.set(-0.02, rooms[stage].key === 'tower' ? towerStandingY : -0.84 - offset, 0.67);
    hinge.set(-3.51, -3.6, hingeZ).applyMatrix4(world.exit.model);
  }
  positionRoomCamera();
  function selectRoom() {
    if (roomStage === stage) return;
    const next = adjacent.enter(stage, world, light);
    world = next.world;
    light = next.light;
    roomStage = stage;
    mounted = next.objects ?? mountObjects();
    kinetics = createRoomKinetics(rooms[stage].key, world.root);
    scene.add(world.root);
    light.shadows.setResolutionScale(renderScale);
    puzzle = new Puzzle(world.cells, world.grid);
    seamDust = new SeamDust(world.cells, world.grid);
    motes.clearBursts();
    if (renderer instanceof SoftwareView)
      renderer.prepare(
        world.root,
        shader,
        light.shadows,
        light.layers,
        light.portals.software!,
        motes,
        airEnabled,
        low,
        world.grid
      );
    positionRoomCamera();
    motes.changeRoom(world.grid);
  }
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const comparison = new RoomComparison(get('roomComparison') as HTMLCanvasElement);
  let comparisonQueued = false;
  function updateCam(dt = 0) {
    if (mode === 'object' && roomWalk.active) {
      roomWalk.render(dt, preferredFov ?? defaultFov, objectView.testing);
      return;
    }
    if (mode === 'object' && objectView.item) {
      const it = objectView.item;
      if (!focusTarget || cam.aspect !== focusAspect) {
        focusTarget = it.camera(cam.aspect);
        focusAspect = cam.aspect;
        rewardTarget = it.rewardFocus(cam.aspect);
      }
      const pose = focusTarget,
        t = reduceMotion.matches ? 1 : smooth(focusTime / 0.65);
      cam.position.lerpVectors(focusStart, pose.position, t);
      cam.quaternion.slerpQuaternions(focusRotation, pose.quaternion, t);
      let fov = focusFov + (pose.fov - focusFov) * t;
      if (rewardTarget && !it.staged) {
        const reveal = it.rewardFramingProgress(reduceMotion.matches) * t;
        cam.position.lerp(rewardTarget.position, reveal);
        cam.quaternion.slerp(rewardTarget.quaternion, reveal);
        fov += (rewardTarget.fov - fov) * reveal;
      }
      if (Math.abs(cam.fov - fov) > 0.001) {
        cam.fov = fov;
        cam.updateProjectionMatrix();
      }
      objectView.directCamera(cam);
      cam.updateMatrixWorld();
      return;
    }
    const kick = mode === 'reference' ? 0 : shock * (reduceMotion.matches ? 0.12 : 1);
    cam.position.copy(eye);
    const roll =
      mode === 'restore' && chapterLayer === 'key' ? departureRoll * (1 - smooth(localTime / travelSeconds)) : 0;
    cam.rotation.set(
      pitch + Math.sin(elapsed * 29) * kick * 0.0045,
      yaw,
      roll + Math.sin(elapsed * 24) * kick * 0.005,
      'YXZ'
    );
    if (mode === 'exit' || mode === 'end') {
      crossingFrame.lookAt(cam.position, exitAim, crossingUp);
      crossingRotation.setFromRotationMatrix(crossingFrame);
      const streetStill = completedHouse && reduceMotion.matches && eye.distanceToSquared(exitEnd) < 1e-8;
      if (streetStill) cam.quaternion.copy(crossingRotation);
      else cam.quaternion.slerp(crossingRotation, smooth(localTime / 1.35));
    }
    cam.updateMatrixWorld();
  }
  const fovRange = get('fovRange') as HTMLInputElement;
  const minFov = Number(fovRange.min),
    maxFov = Number(fovRange.max);
  const savedFov = read('fov');
  let preferredFov: number | null =
    Number.isInteger(savedFov) && savedFov >= minFov && savedFov <= maxFov ? savedFov : null;
  let menuFrameDirty = true;
  function updateFieldOfView() {
    cam.fov = preferredFov ?? defaultFov;
    cam.updateProjectionMatrix();
    menuFrameDirty = true;
    document.body.classList.toggle('manual-fov', preferredFov !== null);
    fovRange.value = String(cam.fov);
    fovRange.setAttribute('aria-valuetext', cam.fov + '°');
    fovRange.style.setProperty('--fill', (100 * (cam.fov - minFov)) / (maxFov - minFov) + '%');
    const halfAngle = (cam.fov * Math.PI) / 360,
      dx = 47 * Math.sin(halfAngle),
      top = 47 - 47 * Math.cos(halfAngle);
    get('fovCone').setAttribute('d', `M65 47 L${65 - dx} ${top} A47 47 0 0 1 ${65 + dx} ${top} Z`);
    label('fovAuto', copy.autoFovTitle + ' · ' + defaultFov + '°');
    btn('fovAuto').setAttribute('aria-pressed', String(preferredFov === null));
  }
  fovRange.oninput = () => {
    preferredFov = fovRange.valueAsNumber;
    updateFieldOfView();
  };
  fovRange.onchange = () => save('fov', preferredFov);
  btn('fovAuto').onclick = () => {
    preferredFov = null;
    save('fov', null);
    updateFieldOfView();
  };
  function resize() {
    comparison.clear();
    const { width, height } = viewport();
    cam.aspect = width / Math.max(1, height);
    updateFieldOfView();
    const deviceRatio = Math.max(0.25, window.devicePixelRatio || 1);
    const density = coarsePointer.matches ? Math.min(1, deviceRatio) : deviceRatio;
    const pixelRatio = Math.min(density * renderScale, maximumEdge / Math.max(1, width, height));
    light.shadows.setResolutionScale(renderScale);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    renderH = canvas.height;
    set('renderSize', canvas.width + ' × ' + canvas.height);
  }
  scalePicker.onchange = () => {
    renderScale = Number(scalePicker.value);
    save('render-scale', renderScale);
    resize();
  };
  function watchScreenDensity() {
    const display = matchMedia('(resolution: ' + window.devicePixelRatio + 'dppx)');
    display.addEventListener(
      'change',
      () => {
        resize();
        watchScreenDensity();
      },
      { once: true }
    );
  }
  watchScreenDensity();
  coarsePointer.addEventListener('change', resize);
  const width = () => canvas.clientWidth,
    height = () => canvas.clientHeight;
  function screen(p: T.Vector3) {
    screenVec.copy(p).project(cam);
    return { x: (screenVec.x * 0.5 + 0.5) * width(), y: (0.5 - screenVec.y * 0.5) * height(), z: screenVec.z };
  }
  function tangent(point: T.Vector3, a: number) {
    const p = screen(point),
      q = screen(point.clone().applyAxisAngle(axes[a], 0.065));
    const dx = q.x - p.x,
      dy = q.y - p.y,
      len = Math.hypot(dx, dy);
    return { dx: dx / Math.max(0.001, len), dy: dy / Math.max(0.001, len), len };
  }
  function aimRay(x: number, y: number) {
    ndc.set((2 * x) / width() - 1, 1 - (2 * y) / height());
    ray.setFromCamera(ndc, cam);
    return ray;
  }
  function hit(x: number, y: number): Hit | null {
    const h = aimRay(x, y)
      .intersectObjects(world.selectable, false)
      .find((h) => h.object.visible);
    if (!h) return null;
    return { cell: world.cells[h.object.userData.cell], point: h.point, role: h.object.userData.role };
  }
  const roomBounds = new T.Box3();
  function roomGrip(x: number, y: number): Hit | null {
    const surface = hit(x, y),
      grid = world.grid,
      edge = grid.halfExtent + grid.radius * puzzle.gap;
    if (
      surface &&
      Math.max(Math.abs(surface.point.x), Math.abs(surface.point.y), Math.abs(surface.point.z)) <= edge + 0.22
    )
      return surface;
    roomBounds.min.setScalar(-edge);
    roomBounds.max.setScalar(edge);
    const point = ray.ray.intersectBox(roomBounds, vec());
    if (!point) return surface;
    const scale = grid.cellWidth / (grid.cellWidth + puzzle.gap);
    const cx = grid.layerAt(point.x * scale),
      cy = grid.layerAt(point.y * scale),
      cz = grid.layerAt(point.z * scale);
    const cell = world.cells.find((c) => c.coord.x === cx && c.coord.y === cy && c.coord.z === cz);
    return cell ? { cell, point, role: 'body' } : surface;
  }
  function removeGuide() {
    hintTurn = null;
    show('guide', false);
    get('guide').classList.remove('door-guide');
    btn('hint').classList.remove('active');
  }
  function expectedTurn() {
    const last = puzzle.trail.at(-1);
    return last ? inverse(last) : null;
  }
  function syncAutoControl() {
    if (!__DEBUG_CONTROLS__) return;
    const object = mode === 'object' ? objectView.item : null;
    const room = chapterLayer === 'room' && (mode === 'intro' || mode === 'play');
    const match = !!object?.design.instrument?.lossHint;
    const visible = !sheet && !objectView.inCutscene && (room || (!!object && (object.staged || !object.solved)));
    const win = btn('autoAssemble'),
      lose = btn('autoLose');
    if (win.hidden === visible) win.hidden = !visible;
    if (lose.hidden === (visible && match)) lose.hidden = !(visible && match);
    if (!visible) return;
    const winning = room ? roomAuto : objectView.sequence === 'solve',
      losing = match && objectView.sequence === 'lose';
    win.disabled = room
      ? mode !== 'play' || !!drag || (!!tween && !winning)
      : match
        ? !objectView.canDirectMatch
        : !winning && !objectView.ready;
    if (match) lose.disabled = !objectView.canDirectMatch;
    const state = [room, match, winning, losing].join('/');
    if (controlState !== state) {
      controlState = state;
      win.classList.toggle('match-demo', match);
      win.setAttribute('aria-pressed', String(winning));
      lose.setAttribute('aria-pressed', String(losing));
      get('assemblyIcon').setAttribute('href', match ? '#i-demo-win' : '#i-auto-assemble');
      if (match) {
        win.querySelector('span')!.textContent = winning ? 'Stop' : 'Play to win';
        lose.querySelector('span')!.textContent = losing ? 'Stop' : 'Play to lose';
        label('autoAssemble', winning ? 'Stop playing to win' : 'Play to win');
        label('autoLose', losing ? 'Stop playing to lose' : 'Play to lose');
      } else
        label(
          'autoAssemble',
          winning
            ? 'Stop automatic assembly'
            : room
              ? 'Assemble the room move by move'
              : 'Assemble the mechanism move by move'
        );
    }
  }
  function toggleAuto(goal: DemoGoal = 'solve') {
    if (sheet) return;
    sound.init();
    if (mode === 'object') objectView.toggleAssembly(goal);
    else if (goal === 'solve' && mode === 'play' && chapterLayer === 'room' && !drag && (roomAuto || !tween)) {
      roomAuto = !roomAuto;
      roomBeat = 0;
      keys.clear();
      removeGuide();
      message('', 0);
    }
    syncAutoControl();
    canvas.focus({ preventScroll: true });
  }
  function autoRoomTick(dt: number) {
    if (!roomAuto || tween) return;
    roomBeat -= dt;
    if (roomBeat > 0) return;
    const turn = expectedTurn();
    if (!turn) {
      roomAuto = false;
      return;
    }
    animate(turn, 'auto');
    sound.grip();
    roomBeat = 0.55;
  }
  function lessonCaption() {
    if (chapterLayer === 'mechanism') return 'Slide the portrait tiles into place.';
    if (chapterLayer === 'key') return 'Key collected. Approaching the door.';
    if (mode === 'restore') return doorAimTime === 2 ? copy.lessonDoor : copy.lessonWait;
    return lessonStep === 1 ? copy.lessonFirst : copy.lessonSecond;
  }
  function syncLesson() {
    if (!lessonActive) return;
    lessonStep = chapterLayer !== 'room' ? 3 : Math.max(1, Math.min(2, 3 - puzzle.trail.length));
    refresh();
    message(lessonCaption(), Infinity);
  }
  function placeHint() {
    const expected = expectedTurn();
    if (mode !== 'play' || chapterLayer !== 'room' || roomAuto || sheet || tween || drag || !expected) return;
    if (lookMode) {
      lookMode = false;
      refresh();
    }
    removeGuide();
    hintTurn = expected;
    const fwd = cam.getWorldDirection(vec()),
      points: T.Vector3[] = [];
    for (const axis of [2, 0, 1]) {
      if (axis === expected.a) continue;
      const across = 3 - axis - expected.a;
      for (const side of [-1, 1])
        for (const offset of [-0.55, 0.58, -1.45, 1.48]) {
          const v = vec();
          v.setComponent(axis, side * (world.grid.halfExtent - 0.1));
          v.setComponent(expected.a, expected.l * (world.grid.cellWidth + puzzle.gap));
          v.setComponent(across, offset);
          points.push(v);
        }
    }
    const score = (p: T.Vector3) =>
      p.clone().sub(eye).normalize().dot(fwd) - Math.max(0, Math.abs(p.y - eye.y) - 2) * 0.09;
    points.sort((a, b) => score(b) - score(a));
    hintPoint.copy(points[0]);
    world.root.updateMatrixWorld(true);
    for (const point of points) {
      ray.set(cam.position, point.clone().sub(cam.position).normalize());
      const surface = ray.intersectObjects(world.selectable, false).find((h) => h.object.visible);
      if (surface && world.cells[surface.object.userData.cell].coord.getComponent(expected.a) === expected.l) {
        hintPoint.copy(surface.point);
        break;
      }
    }
    face(hintPoint);
    btn('hint').classList.add('active');
    autoHint = 0;
    message(lessonActive ? lessonCaption() : small ? copy.guide : copy.guideKey, lessonActive ? Infinity : 8);
  }
  function drawGuide() {
    const el = get('guide');
    if (sheet || drag || tween || !hintTurn || mode !== 'play' || chapterLayer !== 'room') {
      show('guide', false);
      return;
    }
    const point = hintPoint,
      p = screen(point),
      t = tangent(point, hintTurn.a);
    if (p.z > 1 || p.z < 0 || p.x < 33 || p.x > width() - 33 || p.y < 50 || p.y > height() - 56 || t.len < 0.1) {
      show('guide', false);
      return;
    }
    guideX = p.x;
    guideY = p.y;
    guideDX = t.dx * hintTurn.s;
    guideDY = t.dy * hintTurn.s;
    const angle = Math.atan2(guideDY, guideDX);
    el.style.transform = 'translate(' + (p.x - 30) + 'px,' + (p.y - 30) + 'px) rotate(' + angle + 'rad)';
    show('guide', true);
  }
  function inspectChapterBoard() {
    const board = chapterBoard();
    if (!board || chapterLayer !== 'mechanism') return;
    mode = 'play';
    film = 0;
    message('', 0);
    if (board.finished && (board.keyTaken || !board.design.pickup)) {
      presentDoor(board.keyTaken ? 'key' : 'door');
      return;
    }
    openObject(board, 'play');
  }
  function completeRoom() {
    roomAuto = false;
    doorFocus.copy(world.cells[0].q);
    if (!chapterBoard()) {
      presentDoor('door');
      return;
    }
    chapterLayer = 'mechanism';
    mode = 'rejoin';
    localTime = 0;
    removeGuide();
    sound.settle();
    shock = 0.32;
    flash = 0.48;
    if (lessonActive) syncLesson();
    refresh();
  }
  function rejoinTick() {
    const board = chapterBoard();
    if (!board) return;
    const duration = reduceMotion.matches ? 0.28 : 1.05;
    puzzle.gap = world.grid.gap * (1 - smooth(localTime / duration));
    puzzle.pose();
    if (localTime > duration * 0.32) face(board.world(board.design.look));
    if (localTime >= duration) {
      puzzle.gap = 0;
      puzzle.pose();
      world.root.updateMatrixWorld(true);
      inspectChapterBoard();
    }
  }
  function entry(menu = false, throughDoor = false) {
    comparisonQueued = false;
    comparison.clear();
    if (mode === 'object' && objectView.item) objectView.close();
    updateFieldOfView();
    chapterLayer = 'room';
    objectMoves = 0;
    roomAuto = false;
    roomBeat = 0;
    const fromMenu = mode === 'menu' && roomStage === stage;
    if (!throughDoor) adjacent.clear();
    if (!menu) selectRoom();
    houseMusic.enter(menu ? null : rooms[roomStage].key);
    introEye.copy(
      menu ? startPos : (chapterEntry(rooms[roomStage].key, world.grid) ?? (fromMenu ? eye : startPos))
    );
    entryAim.copy(startAim);
    if (rooms[roomStage].key === 'post') entryAim.set(3, -1.52, 1.67);
    menuFrameDirty = true;
    tween = null;
    cancelDrag();
    keys.clear();
    removeGuide();
    puzzle.reset();
    if (!throughDoor || !chapterBoard()?.staged) chapterBoard()?.stageAssembled();
    motes.clearBursts();
    sound.hush();
    resetDoor();
    localTime = 0;
    clock = 0;
    doorAngle = 0;
    autoHint = 0;
    shock = flash = 0;
    doorAimTime = 0;
    lastDust = 0;
    manualTarget = 0;
    lookMode = false;
    inbound = throughDoor ? arrivalPose(rooms[roomStage].key, world.grid) : null;
    poseArrivalDoor(
      world.root,
      rooms[roomStage].key,
      world.grid,
      inbound ? 1 : 0,
      !!inbound,
      !inbound || !adjacent.closeBehind(1)
    );
    completedHouse = false;
    streetBellRung = false;
    practiceExit = null;
    film = 0;
    lessonActive = !menu && stage === 0 && !clearedRooms.has(jamStages[0]);
    lessonStep = 0;
    eye.copy(inbound?.eye ?? (menu ? startPos : introEye));
    face(inbound?.aim ?? (menu ? startAim : entryAim), true);
    mode = menu ? 'menu' : inbound ? 'arrival' : 'intro';
    introIndex = 0;
    introCracked = false;
    message('', 0);
    showSheet(null);
    refresh();
    btn('undo').disabled = true;
  }
  function leaveRun() {
    stage = jamStages[0];
    entry(true);
  }
  function startChapter(throughDoor = false) {
    sound.init();
    entry(false, throughDoor);
  }
  function enterPlay() {
    mode = 'play';
    eye.copy(playPos);
    updateCam();
    localTime = 0;
    btn('undo').disabled = !puzzle.undo.length;
    if (lessonActive) {
      syncLesson();
      placeHint();
    } else message(copy.first, 3.9);
    refresh();
  }
  function animate(m: Turn, source: Animation['source'], from = 0, goal = m.s * quarterTurn) {
    lookInertia.stop();
    if (!puzzle.action) {
      puzzle.start(m);
      prepareDust(m);
    }
    tween = {
      turn: { ...m },
      from,
      to: goal,
      t: 0,
      duration:
        source === 'shuffle'
          ? turnDuration
          : source === 'auto'
            ? 0.42
            : source === 'cancel'
              ? 0.23
              : 0.22 + (0.27 * Math.abs(goal - from)) / quarterTurn,
      source
    };
    removeGuide();
    autoHint = 0.3;
  }
  function presentDoor(layer: 'key' | 'door') {
    chapterLayer = layer;
    mode = 'restore';
    doorFocus.copy(world.cells[0].q);
    adjacent.prepare(roomStage, world, doorFocus, renderScale);
    localTime = 0;
    doorAimTime = 0;
    lockView.copy(doorWorld(-2.29, -1.77, doorZ - 0.18));
    if (layer === 'key') {
      lockApproach.copy(eye);
      departureFov = cam.fov;
      cam.getWorldDirection(liftTarget).multiplyScalar(2.6).add(eye);
      const length = lockApproach.distanceTo(lockView);
      if (world.exit.keyCameraBend) lockBend.fromArray(world.exit.keyCameraBend).applyQuaternion(doorFocus);
      else
        lockBend
          .lerpVectors(lockApproach, lockView, 0.5)
          .lerp(doorWorld(0.12, -0.64, 0.35), clamp((length - 1.8) * 0.16, 0, 0.64));
      travelSeconds = reduceMotion.matches ? 0.48 : clamp(1.1 + length * 0.16, 1.35, 2.35);
      lockTarget.copy(doorWorld(...doorKeyhole));
    }
    removeGuide();
    if (lessonActive) syncLesson();
    if (layer === 'door') {
      if (chapterBoard()?.design.pickup) poseDoorKey(world, 0, doorMat);
      sound.unlock();
    }
    refresh();
  }
  function useDoorKey() {
    if (mode !== 'restore' || sheet || chapterLayer !== 'key' || !chapterBoard()?.keyTaken) return;
    presentDoor('door');
    sound.note(275, 0, 0.12, 0.055, 'triangle', 169);
    haptic(18);
    canvas.focus({ preventScroll: true });
  }
  function onKeyTaken(item: PlacedObject) {
    if (item !== chapterBoard() || !item.keyTaken || !puzzle.solved()) return;
    if (objectSource === 'workshop') {
      practiceExit = item.design.id;
    } else if (chapterLayer !== 'mechanism') return;
    if (temporaryAssembly) {
      const assembledRotation = world.cells[0].q;
      puzzle.pose();
      world.root.updateMatrixWorld(true);
      cam.position.applyQuaternion(assembledRotation);
      cam.quaternion.premultiply(assembledRotation);
      cam.updateMatrixWorld(true);
    }
    eye.copy(cam.position);
    const rotation = new T.Euler().setFromQuaternion(cam.quaternion, 'YXZ');
    const reward = item.solids.find(
      (mesh) => mesh.userData.role.endsWith('/reward-key') && mesh.userData.keyFrame
    );
    carriedKey.take(world, reward, doorMat);
    departureRoll = rotation.z;
    temporaryAssembly = false;
    yaw = aimYaw = rotation.y;
    pitch = aimPitch = rotation.x;
    objectView.close();
    presentDoor('key');
    canvas.focus({ preventScroll: true });
  }
  function tickTurn(dt: number) {
    const a = tween;
    if (!a) return;
    a.t += dt;
    const p = clamp(a.t / a.duration, 0, 1),
      old = puzzle.angle;
    const k =
      p < 0.78
        ? smooth(p / 0.83) * 0.998 + Math.sin(p * Math.PI) * 0.013
        : 1 - (1 - p) * 0.043 + Math.sin(((p - 0.78) / 0.22) * Math.PI * 2) * (1 - p) * 0.07;
    const ang = a.from + (a.to - a.from) * (p === 1 ? 1 : k);
    puzzle.show(ang);
    feedback(ang - old, dt);
    if (p < 1) return;
    tween = null;
    if (a.source === 'cancel') {
      puzzle.cancel();
      sound.hush();
      return;
    }
    seamDust.emit(motes, a.to, a.turn.s * 0.57, low ? 3 : 5, true);
    puzzle.commit(a.turn, a.source === 'auto' ? 'player' : a.source);
    sound.settle();
    haptic(a.source === 'shuffle' ? 8 : 20);
    shock = 0.75;
    flash = 0.69;
    if (a.source === 'shuffle') {
      introIndex++;
      clock = 0.26;
      return;
    }
    btn('undo').disabled = !puzzle.undo.length;
    if (puzzle.solved()) {
      completeRoom();
      return;
    }
    if (lessonActive) {
      syncLesson();
      if (!roomAuto) placeHint();
    }
  }
  function prepareDust(m: Turn) {
    if (drag?.hit) focusPoint.copy(drag.hit.point);
    else if (hintTurn) focusPoint.copy(hintPoint);
    else cam.getWorldDirection(focusPoint).multiplyScalar(3.05).add(cam.position);
    seamDust.prepare(m, puzzle.gap, focusPoint, cam.position);
  }
  function feedback(delta: number, dt: number) {
    const omega = delta / Math.max(0.001, dt),
      speed = Math.abs(omega);
    sound.motion(speed);
    if (!puzzle.action || speed < 0.13 || elapsed - lastDust < (low ? 0.093 : 0.066)) return;
    lastDust = elapsed;
    seamDust.emit(motes, puzzle.angle, omega, low ? 2 : 3);
  }
  function arriveTick() {
    if (!inbound) return;
    const duration = reduceMotion.matches ? 0.6 : 1.35,
      closing = reduceMotion.matches ? 0.35 : 0.72;
    const p = clamp(localTime / duration, 0, 1);
    const distance = inbound.eye.distanceTo(inbound.landing);
    const stride = smooth(p) + ((thresholdSpeed * duration) / distance) * p * (1 - p) * (1 - p);
    eye.lerpVectors(inbound.eye, inbound.landing, stride);
    face(focusPoint.lerpVectors(inbound.aim, entryAim, smooth((p - 0.35) / 0.65)), reduceMotion.matches);
    const openness = 1 - smooth((localTime - duration) / closing);
    const past = adjacent.closeBehind(openness);
    poseArrivalDoor(world.root, rooms[roomStage].key, world.grid, openness, true, !past);
    if (localTime < duration + closing) return;
    poseArrivalDoor(world.root, rooms[roomStage].key, world.grid, 0, true);
    adjacent.clear();
    inbound = null;
    introEye.copy(eye);
    localTime = 0;
    mode = 'intro';
    refresh();
  }
  function introTick(dt: number) {
    const t = localTime - (stage > 0 ? 1.65 : 0);
    if (t < 1.8) {
      const progress = smooth((t - 0.25) / 1.55);
      eye.lerpVectors(introEye, playPos, progress);
      face(focusPoint.lerpVectors(entryAim, startAim, progress));
      puzzle.gap = world.grid.gap * smooth((t - 0.51) / 1.02);
      puzzle.pose();
      if (t > 0.56 && !introCracked) {
        introCracked = true;
        sound.crack();
        flash = 1;
        shock = 0.56;
        prepareDust(rooms[stage].turns[0]);
        seamDust.emit(motes, 0, 0.29, low ? 4 : 7, true);
      }
    } else if (!tween) {
      clock -= dt;
      if (clock <= 0) {
        if (introIndex < rooms[stage].turns.length) {
          animate(rooms[stage].turns[introIndex], 'shuffle');
          sound.grip();
        } else enterPlay();
      }
    }
  }
  function doorWorld(x: number, y: number, z: number) {
    return vec(x, y, z).applyMatrix4(world.exit.model).applyQuaternion(doorFocus);
  }
  function setDoor(angle: number) {
    doorAngle = angle;
    swingDoor(doorMat, hinge, angle);
    for (const m of world.doors) {
      m.matrixAutoUpdate = false;
      m.matrix.copy(doorMat);
      m.matrixWorldNeedsUpdate = true;
    }
  }
  function resetDoor() {
    world.hall.forEach((m) => (m.visible = false));
    setDoor(0);
    poseDoorKey(world, -1, doorMat);
  }
  function cinematicFov(value: number) {
    if (Math.abs(cam.fov - value) > 0.002) {
      cam.fov = value;
      cam.updateProjectionMatrix();
    }
  }
  function restoreTick() {
    const t = localTime,
      physical = !!chapterBoard()?.design.pickup;
    if (chapterLayer === 'key') {
      const liftTime = reduceMotion.matches ? 0.08 : 0.28,
        walkTime = travelSeconds - liftTime;
      const p = smooth((t - liftTime) / walkTime),
        q = 1 - p;
      eye
        .copy(lockApproach)
        .multiplyScalar(q * q)
        .addScaledVector(lockBend, 2 * p * q)
        .addScaledVector(lockView, p * p);
      face(
        focusPoint.lerpVectors(liftTarget, lockTarget, smooth((t - liftTime) / (walkTime * 0.74))),
        reduceMotion.matches
      );
      cinematicFov(
        departureFov +
          (Math.min(preferredFov ?? defaultFov, 62) - departureFov) * smooth(t / Math.min(travelSeconds, 0.9))
      );
      if (t >= travelSeconds + 0.12) useDoorKey();
      return;
    }
    puzzle.gap = chapterBoard() ? 0 : world.grid.gap * (1 - smooth(t / 0.81));
    puzzle.pose();
    if (t > 0.54) world.hall.forEach((m) => (m.visible = true));
    if (t > (physical ? 0.88 : 0.54)) face(doorWorld(-3.55, -1.83, doorZ));
    if (t > 0.88 && doorAimTime === 0) {
      doorAimTime = 1;
      sound.door();
    }
    if (t > 0.88 && t < 2.38) setDoor(soft((t - 0.88) / 1.5) * 1.54);
    if (t >= 2.38 && doorAimTime !== 2) {
      setDoor(1.54);
      doorAimTime = 2;
    }
    if (physical) {
      poseDoorKey(world, t, doorMat);
      const normal = preferredFov ?? defaultFov,
        close = Math.min(normal, 62);
      cinematicFov(close + (normal - close) * smooth((t - 0.86) / 1.18));
    }
    if (doorAimTime === 2 && t >= 2.58) exitRoom();
  }
  function exitRoom() {
    const board = chapterBoard();
    if (
      mode !== 'restore' ||
      chapterLayer !== 'door' ||
      doorAimTime !== 2 ||
      !puzzle.solved() ||
      (board && (!board.finished || (board.design.pickup && !board.keyTaken)))
    )
      return;
    if (practiceExit === null) {
      if (!clearedRooms.has(stage)) {
        clearedRooms.add(stage);
        save(milestone(stage), true);
      }
      completedHouse = stage === finalStage;
    }
    setDoor(1.54);
    removeGuide();
    mode = 'exit';
    localTime = 0;
    entryStart = eye.clone();
    crossingUp.set(0, 1, 0).applyQuaternion(doorFocus);
    if (completedHouse) {
      exitEnd.copy(doorWorld(-9.36, -1.78, doorZ + 0.24));
      courtyardSight.copy(doorWorld(-14.6, -1.63, doorZ));
      arcadeSight.copy(doorWorld(-21.8, -0.1, doorZ - 0.5));
      exitAim.copy(courtyardSight);
    } else if (stage === finalStage) {
      exitEnd.copy(doorWorld(-5.72, -1.62, doorZ));
      exitAim.copy(doorWorld(-8.23, -1.53, doorZ));
    } else {
      const threshold = exitPose(world.grid, world.key);
      exitDirection.copy(world.exit.inward).negate().applyQuaternion(doorFocus);
      exitEnd.copy(threshold.eye).applyQuaternion(doorFocus);
      exitAim.copy(threshold.aim).applyQuaternion(doorFocus);
    }
    message('', 0);
    sound.note(196, 0, 0.85, 0.06);
    refresh();
  }
  function finish(overshoot: number) {
    if (practiceExit !== null) {
      const index = houseObjects.findIndex((it) => it.id === practiceExit);
      practiceExit = null;
      mode = 'workshop';
      film = 0;
      chapterLayer = 'room';
      const next = objectCards[index + 1];
      navigateObject(next && roomAvailable(next.index) ? next.design.id : '');
      return;
    }
    if (completedHouse) {
      mode = 'end';
      film = 0;
      menuFrameDirty = true;
      houseMusic.enter(null);
      refresh();
      showSheet('end');
      return;
    }
    stage = jamStages[jamStages.indexOf(stage) + 1];
    startChapter(true);
    if (overshoot > 0) {
      localTime = overshoot;
      arriveTick();
    }
  }
  function restart(s: number) {
    if (practiceExit !== null) {
      const id = practiceExit;
      practiceExit = null;
      mode = 'workshop';
      film = 0;
      chapterLayer = 'room';
      showSheet(null);
      navigateObject(id);
      return;
    }
    stage = s;
    entry();
    sound.init();
  }
  function undoMove() {
    if (mode !== 'play' || chapterLayer !== 'room' || roomAuto || tween || drag || !puzzle.undo.length) return;
    animate(inverse(puzzle.undo[puzzle.undo.length - 1]), 'undo');
    sound.grip();
    message('', 0);
  }
  function rotateCamera(dx: number, dy: number) {
    aimYaw += dx;
    aimPitch = clamp(aimPitch + dy, -1.46, 1.46);
    yaw = aimYaw;
    pitch = aimPitch;
  }
  function cancelDrag() {
    lookInertia.stop();
    canvasPointers.clear();
    if (drag) {
      if (puzzle.action && !tween) puzzle.cancel();
      drag = null;
      manualTarget = 0;
      canvas.classList.remove('drag');
      sound.hush();
    }
    for (const id of fingers.keys()) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    fingers.clear();
  }
  function down(e: PointerEvent) {
    if (sheet) return;
    if (mode === 'object') {
      objectView.down(e);
      return;
    }
    if (roomAuto || (mode !== 'play' && mode !== 'reference') || (e.button !== 0 && e.button !== 2)) return;
    lookInertia.begin(e.timeStamp);
    if (tween && mode !== 'reference') {
      if (
        (tween.source !== 'player' && tween.source !== 'cancel' && tween.source !== 'undo') ||
        Math.abs(tween.to - puzzle.angle) > 0.14
      )
        return;
      tickTurn(tween.duration - tween.t + 0.001);
      if (mode !== 'play') return;
    }
    canvas.focus({ preventScroll: true });
    sound.init();
    e.preventDefault();
    const x = e.clientX,
      y = e.clientY,
      touch = e.pointerType === 'touch';
    fingers.set(e.pointerId, { x, y });
    canvas.setPointerCapture(e.pointerId);
    if (fingers.size === 2 && drag) {
      if (mode !== 'reference') {
        if (puzzle.action) puzzle.cancel();
        removeGuide();
      }
      manualTarget = 0;
      drag.style = 'look';
      drag.hit = null;
      drag.chosen = null;
      return;
    }
    if (drag) return;
    const look = mode === 'reference' || chapterLayer !== 'room' || e.button === 2 || lookMode;
    const grip = look ? (e.button === 0 ? hit(x, y) : null) : roomGrip(x, y);
    const arrowVisible = !!hintTurn && !get('guide').hidden;
    const onArrow = arrowVisible && Math.hypot(x - guideX, y - guideY) < (touch ? 47 : 32);
    const expected = !look && (lessonActive ? expectedTurn() : onArrow ? hintTurn : null);
    const guided =
      expected && (onArrow || grip?.cell.coord.getComponent(expected.a) === expected.l) ? expected : null;
    const axis = guided && grip ? tangent(grip.point, guided.a) : null;
    const useArrow = !!guided && onArrow;
    drag = {
      id: e.pointerId,
      x,
      y,
      hit: grip,
      style: look ? 'look' : guided ? 'guided' : expected ? 'blocked' : 'pending',
      chosen: guided,
      dx: useArrow ? guideDX * guided!.s : (axis?.dx ?? 0),
      dy: useArrow ? guideDY * guided!.s : (axis?.dy ?? 0),
      guidedScreen: guided && arrowVisible ? new T.Vector2(guideDX, guideDY) : null,
      snap: 0,
      threshold: touch ? 18 : 14
    };
    aimYaw = yaw;
    aimPitch = pitch;
    if (look && mode !== 'reference') removeGuide();
  }
  function updateRoomPointer(e: PointerEvent) {
    const finger = fingers.get(e.pointerId);
    if (!finger || !drag) return;
    const dx = e.clientX - finger.x,
      dy = e.clientY - finger.y;
    finger.x = e.clientX;
    finger.y = e.clientY;
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y,
      length = Math.hypot(x, y);
    if (drag.style === 'look') {
      if (length > 5) drag.hit = null;
      if (dx || dy) {
        const scale = clamp(1.7 / height(), 0.0019, 0.0055) / fingers.size;
        const previousPitch = pitch;
        rotateCamera(dx * scale, dy * scale);
        lookInertia.move(e.timeStamp, dx * scale, pitch - previousPitch);
        removeGuide();
        autoHint = 0.7;
        canvas.classList.add('drag');
      }
      return;
    }
    if (e.pointerId !== drag.id || drag.style === 'blocked') return;
    if (drag.style !== 'turn') {
      if (length < (e.pointerType === 'touch' ? 12 : 10)) return;
      if (drag.style === 'guided') {
        const turn = drag.chosen!,
          along = (x * drag.dx + y * drag.dy) * turn.s;
        const arrow = drag.guidedScreen,
          alongArrow = arrow ? x * arrow.x + y * arrow.y : 0;
        if (lessonActive && along < length * 0.55) {
          if (!arrow || alongArrow < length * 0.72) return;
          drag.dx = arrow.x * turn.s;
          drag.dy = arrow.y * turn.s;
        }
      } else {
        const h = drag.hit;
        if (!h) return;
        const point = h.point,
          absolute = [Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)];
        const normal = absolute.indexOf(Math.max(...absolute));
        const choices = axes
          .map((_, a) => ({ ...tangent(point, a), a }))
          .filter((t) => (e.altKey ? t.a === normal : t.a !== normal) && t.len > 1);
        const score = (t: { dx: number; dy: number }) => Math.abs(x * t.dx + y * t.dy);
        choices.sort((a, b) => score(b) - score(a));
        const t = choices[0];
        if (
          !t ||
          score(t) < length * 0.44 ||
          (choices[1] && length < drag.threshold && score(t) - score(choices[1]) < length * 0.13)
        )
          return;
        drag.chosen = { a: t.a, l: h.cell.coord.getComponent(t.a), s: 1 };
        drag.dx = t.dx;
        drag.dy = t.dy;
      }
      puzzle.start(drag.chosen!);
      prepareDust(drag.chosen!);
      drag.style = 'turn';
      canvas.classList.add('drag');
      sound.grip();
      haptic(7);
      message('', 0);
      removeGuide();
      autoHint = 0;
    }
    const along = x * drag.dx + y * drag.dy;
    const sign = Math.sign(along),
      allowed = !lessonActive || sign === drag.chosen!.s;
    if (allowed && Math.abs(along) >= drag.threshold) drag.snap = sign;
    else if (!allowed || drag.snap !== sign || Math.abs(along) <= drag.threshold * 0.45) drag.snap = 0;
    const travel = clamp(Math.min(width(), height()) * 0.24, 75, 152);
    manualTarget = allowed ? resistedTurnAngle((along / travel) * quarterTurn) : 0;
  }
  function move(e: PointerEvent) {
    if (mode === 'object') {
      objectView.move(e);
      return;
    }
    hoverX = e.clientX;
    hoverY = e.clientY;
    updateRoomPointer(e);
  }
  function up(e: PointerEvent, abort = false) {
    if (mode === 'object') {
      objectView.up(e, abort);
      return;
    }
    if (!fingers.has(e.pointerId)) return;
    // Once the preview is closer to the next stop, only a move while held can pull it back.
    const pastMidpoint = drag?.style === 'turn' && Math.abs(manualTarget) >= quarterTurn / 2;
    if (!abort && !pastMidpoint && drag?.style !== 'look') updateRoomPointer(e);
    if (abort) lookInertia.stop();
    fingers.delete(e.pointerId);
    if (!drag) return;
    if (drag.style === 'look' && fingers.size) {
      const [id, p] = [...fingers][0];
      drag.id = id;
      drag.x = p.x;
      drag.y = p.y;
      drag.hit = null;
      return;
    }
    const tapped =
      !abort &&
      e.button === 0 &&
      (drag.style === 'look' || drag.style === 'pending') &&
      Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < (e.pointerType === 'touch' ? 9 : 6) &&
      objectId(drag.hit?.role);
    if (tapped && mounted.has(tapped) && canInspect(mounted.get(tapped)!)) {
      drag = null;
      fingers.clear();
      canvas.classList.remove('drag');
      inspectRoomObject(mounted.get(tapped)!);
      return;
    }
    if (drag.style === 'look' && !abort && !reduceMotion.matches) {
      lookInertia.release(e.type === 'pointermove' ? performance.now() : e.timeStamp);
    } else if (drag.style === 'turn' && puzzle.action) {
      const sign = abort ? 0 : drag.snap,
        m = { ...puzzle.action, s: sign || Math.sign(manualTarget) || 1 };
      animate(m, sign ? 'player' : 'cancel', puzzle.angle, sign * quarterTurn);
      manualTarget = 0;
    } else if (!abort && !lookMode && lessonActive && drag.style !== 'look') {
      message(drag.style === 'blocked' ? copy.lessonWrong : lessonCaption(), Infinity);
      if (!hintTurn) autoHint = 0.15;
    }
    drag = null;
    canvas.classList.remove('drag');
  }
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  // Capture can transfer to another element before pointerup. Finish the same gesture at the window.
  function endPointer(e: PointerEvent) {
    if (canvasPointers.delete(e.pointerId)) up(e, e.type === 'pointercancel');
  }
  canvas.addEventListener('pointerdown', (e) => {
    down(e);
    if (canvas.hasPointerCapture(e.pointerId)) canvasPointers.set(e.pointerId, e);
  });
  window.addEventListener(
    'pointermove',
    (e) => {
      const last = canvasPointers.get(e.pointerId);
      if (last) {
        // If the mouse was released outside the player, finish at its last held position.
        if (e.pointerType === 'mouse' && !e.buttons) {
          endPointer(last);
          return;
        }
        canvasPointers.set(e.pointerId, e);
      }
      if (last || e.target === canvas) move(e);
    },
    true
  );
  canvas.addEventListener('pointerleave', () => {
    if (mode === 'object') objectView.leaveHover();
  });
  window.addEventListener('pointerup', endPointer, true);
  window.addEventListener('pointercancel', endPointer, true);
  function canCompare() {
    return (
      !sheet &&
      !roomAuto &&
      chapterLayer === 'room' &&
      (mode === 'reference' || ((mode === 'intro' || mode === 'play') && !drag))
    );
  }
  function toggleAssembled() {
    if (canCompare()) comparisonQueued = !comparisonQueued;
  }
  function switchRoomPose() {
    lookInertia.stop();
    if (mode === 'reference') {
      cancelDrag();
      mode = referenceFrom;
      puzzle.pose();
      if (puzzle.action) puzzle.show(puzzle.angle);
    } else if (mode === 'intro' || mode === 'play') {
      referenceFrom = mode;
      mode = 'reference';
      aimYaw = yaw;
      aimPitch = pitch;
      puzzle.showAssembled();
      sound.hush();
      show('guide', false);
    }
    world.root.updateMatrixWorld(true);
    refresh();
    syncAutoControl();
  }
  function toolLook() {
    if (mode !== 'play' || chapterLayer !== 'room' || tween || drag) return;
    lookInertia.stop();
    lookMode = !lookMode;
    removeGuide();
    autoHint = 0;
    refresh();
    message(lookMode ? copy.lookOn : copy.turnOn);
  }
  function toggleSound() {
    sound.init();
    sound.setting(!sound.enabled);
    save('preferences', { ...settings, sound: sound.enabled });
    refresh();
  }
  function workshopFragment() {
    const match = /^#workshop(?:\/([a-z]+))?$/.exec(location.hash);
    return match ? match[1] || '' : null;
  }
  function navigateObject(id: string | null) {
    const next = id === null ? '' : id ? '#workshop/' + id : '#workshop';
    if (location.hash !== next) {
      try {
        history.pushState({ parentRoomRoute: location.hash }, '', location.pathname + location.search + next);
      } catch {
        location.hash = next;
      }
    }
    applyRoute(id);
  }
  function backToCatalogue(id: '' | null) {
    const destination = id === null ? '' : '#workshop';
    if (location.hash === destination) {
      applyRoute(id);
      return;
    }
    if (history.state?.parentRoomRoute === destination) {
      history.back();
      return;
    }
    try {
      history.replaceState(null, '', location.pathname + location.search + destination);
    } catch {
      location.hash = destination;
    }
    applyRoute(id);
  }
  function openObject(item: PlacedObject, source: ObjectSource, paused = false) {
    cancelDrag();
    keys.clear();
    sound.hush();
    fromPause = paused;
    objectSource = source;
    temporaryAssembly = false;
    focusTarget = null;
    if (
      source !== 'workshop' &&
      source !== 'reference' &&
      !(item.design.usesHomeLighting || item.design.installation?.walkway ? item.atHome() : item.aligned())
    ) {
      temporaryAssembly = true;
      puzzle.showAssembled();
    }
    if (sheet) showSheet(null);
    world.root.updateMatrixWorld(true);
    focusStart.copy(cam.position);
    focusRotation.copy(cam.quaternion);
    focusFov = cam.fov;
    if (source === 'workshop' && !item.design.installation) {
      const p = item.camera(cam.aspect),
        look = item.world(item.design.look),
        out = p.position.clone().sub(look).normalize();
      focusStart.copy(p.position).addScaledVector(out, 0.55);
      focusRotation.copy(p.quaternion);
      focusFov = Math.min(83, p.fov + 10);
    }
    previousCaption = get('caption').style.opacity;
    get('caption').style.opacity = '0';
    show('guide', false);
    focusTime = 0;
    if (source === 'workshop') houseMusic.enter(rooms[roomStage].key);
    mode = 'object';
    refresh();
    if (item.design.installation)
      roomWalk.open(item, world.grid.halfExtent, source === 'workshop' || reduceMotion.matches);
    objectView.open(
      item,
      rooms[roomStage].name,
      source === 'workshop',
      source !== 'workshop' && item === chapterBoard()
    );
    updateCam();
  }
  function canInspect(item: PlacedObject) {
    return item === chapterBoard() && mode === 'play' && chapterLayer === 'mechanism';
  }
  function inspectRoomObject(item: PlacedObject) {
    if (mode !== 'play' && mode !== 'reference' && mode !== 'restore') return;
    if (!canInspect(item) || tween) return;
    sound.init();
    openObject(item, mode, sheet === 'pause');
  }
  function leaveObject() {
    if (mode !== 'object') return;
    if (objectSource === 'workshop') {
      backToCatalogue('');
      return;
    }
    if (objectSource === 'play' && objectView.item === chapterBoard()) {
      objectView.cancel();
      showSheet('pause');
      return;
    }
    objectView.close();
    mode = objectSource;
    if (temporaryAssembly) {
      puzzle.pose();
      if (puzzle.action) puzzle.show(puzzle.angle);
    }
    temporaryAssembly = false;
    get('caption').style.opacity = previousCaption;
    updateFieldOfView();
    updateCam();
    world.root.updateMatrixWorld(true);
    tagCheck = 0;
    refresh();
    if (fromPause) showSheet('pause');
    else canvas.focus({ preventScroll: true });
  }
  function applyRoute(target: string | null) {
    if (practiceExit !== null && !sheet) {
      practiceExit = null;
      mode = 'workshop';
      film = 0;
      chapterLayer = 'room';
    }
    if (
      sheet ||
      !['menu', 'workshop', 'object'].includes(mode) ||
      (mode === 'object' && objectSource !== 'workshop')
    )
      return;
    if (target === null && mode === 'menu') return;
    adjacent.clear();
    if (target) {
      const replacement: Record<string, string> = {
        railway: 'dispatch',
        radial: 'geartrain',
        darkroomsafe: 'lantern',
        platelock: 'lantern',
        stagechain: 'dollhouse'
      };
      const requested = target;
      const card = objectCards.find((c) => c.design.id === (replacement[requested] ?? requested));
      target = card && roomAvailable(card.index) ? card.design.id : '';
      if (target !== requested)
        try {
          history.replaceState(history.state, '', '#workshop' + (target ? '/' + target : ''));
        } catch {}
    }
    const last = objectView.item?.design.id;
    if (mode === 'menu') parkedStage = stage;
    if (mode === 'object') {
      if (last === target) return;
      objectView.close();
      updateFieldOfView();
    }
    if (target === null) {
      stage = parkedStage;
      entry(true);
      btn('roomTab').focus({ preventScroll: true });
      return;
    }
    mode = 'workshop';
    sound.hush();
    keys.clear();
    get('caption').style.opacity = '0';
    const design = houseObjects.find((item) => item.id === target);
    if (!design) {
      refresh();
      document.body.classList.remove('loading');
      (objectCards.find((c) => c.design.id === last)?.button || btn('benchEntry')).focus({ preventScroll: true });
      return;
    }
    stage = rooms.findIndex((r) => r.key === design.room);
    selectRoom();
    puzzle.reset();
    resetDoor();
    world.root.updateMatrixWorld(true);
    const item = mounted.get(design.id)!;
    item.stageAssembled();
    openObject(item, 'workshop');
  }
  function updateRoomTag(dt: number) {
    if (
      sheet ||
      drag ||
      (chapterLayer === 'room' && lessonActive) ||
      chapterLayer === 'key' ||
      !['play', 'restore', 'reference'].includes(mode) ||
      (mode !== 'reference' && tween)
    ) {
      show('roomObjectTag', false);
      tagCheck = 0;
      return;
    }
    tagCheck -= dt;
    if (tagCheck > 0) return;
    tagCheck = 0.11;
    const tag = btn('roomObjectTag');
    tag.hidden = true;
    let nearest = Infinity;
    for (const it of mounted.values()) {
      if (!canInspect(it)) continue;
      const p = screen(it.anchor(it.design.controls[0].id));
      if (p.z < -1 || p.z > 1 || p.x < 28 || p.x > width() - 28 || p.y < 78 || p.y > height() - 81) continue;
      if (hintTurn && !get('guide').hidden && Math.hypot(p.x - guideX, p.y - guideY) < 80) continue;
      const distance = Math.hypot((p.x - width() * 0.5) / width(), (p.y - height() * 0.5) / height());
      if (distance >= nearest) continue;
      if (objectId(hit(p.x, p.y)?.role) !== it.design.id) continue;
      nearest = distance;
      tag.style.left = p.x + 'px';
      tag.style.top = p.y + 'px';
      tag.setAttribute('aria-label', 'Inspect · ' + it.design.name);
      tag.onclick = () => inspectRoomObject(it);
      tag.hidden = false;
    }
  }
  if (__DEBUG_CONTROLS__) {
    btn('autoAssemble').onclick = () => toggleAuto('solve');
    btn('autoLose').onclick = () => toggleAuto('lose');
  }
  btn('benchEntry').onclick = () => {
    sound.init();
    navigateObject('');
  };
  btn('roomTab').onclick = () => backToCatalogue(null);
  objectCards.forEach(
    ({ button, design }) =>
      (button.onclick = () => {
        sound.init();
        navigateObject(design.id);
      })
  );
  window.addEventListener('hashchange', () => applyRoute(workshopFragment()));
  roomCards.forEach(({ button, index }) => {
    button.onclick = () => launchRoom(index);
  });
  btn('sound').onclick = toggleSound;
  btn('undo').onclick = undoMove;
  btn('hint').onclick = () => {
    if (hintTurn && !lessonActive) {
      removeGuide();
      message('', 0);
    } else placeHint();
  };
  btn('assembled').onclick = (e) => {
    toggleAssembled();
    if (e.detail > 0) canvas.focus({ preventScroll: true });
  };
  function modalButton(name: string, symbol: string, action: () => void, primary = false) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = primary ? 'plate-button primary' : 'plate-button';
    button.setAttribute('aria-label', name);
    button.innerHTML = icon(symbol);
    if (sheet === 'end') {
      const caption = document.createElement('span');
      caption.textContent = name;
      button.append(caption);
    }
    button.onclick = action;
    get('sheetButtons').append(button);
  }
  function launchRoom(index: number) {
    if (mode !== 'menu' || sheet || !ready || !roomAvailable(index)) return;
    stage = index;
    startChapter();
  }
  function showSheet(kind: typeof sheet) {
    if (kind) {
      comparisonQueued = false;
      comparison.clear();
      get('sheetDisplay').append(fullscreenButton);
    } else if (fullscreenButton.parentElement !== get('tools')) get('tools').prepend(fullscreenButton);
    if (kind) {
      cancelDrag();
      objectView.cancel();
      keys.clear();
      sound.hush();
    }
    get('objectFocus').inert = !!kind;
    sheet = kind;
    show('sheet', !!sheet);
    show('fovControls', kind === 'settings');
    refresh();
    if (!kind) {
      syncAutoControl();
      const resumeFocus = mode === 'object' && objectView.matchScene === 'offer' ? btn('matchRewind') : canvas;
      (mode === 'menu'
        ? (roomCards.find((c) => c.index === stage) ?? roomCards[0]).button
        : mode === 'workshop'
          ? btn('benchEntry')
          : resumeFocus
      ).focus({ preventScroll: true });
      return;
    }
    const body = get('sheetBody');
    body.replaceChildren();
    get('sheetButtons').replaceChildren();
    show('guide', false);
    get('sheet').dataset.kind = kind;
    if (kind === 'settings') {
      set('sheetTitle', copy.settings);
      updateFieldOfView();
      modalButton(copy.close, 'check', closeSettings, true);
    } else if (kind === 'pause') {
      set('sheetTitle', copy.pause);
      modalButton(copy.resume, 'play', () => showSheet(null), true);
      if ((mode === 'reference' || !tween) && (mode === 'play' || mode === 'reference' || mode === 'restore')) {
        for (const it of mounted.values())
          if (canInspect(it))
            modalButton('Inspect · ' + it.design.name, objectIcon(it.design.id), () => inspectRoomObject(it));
      }
      modalButton(copy.settings, 'settings', openSettings);
      modalButton(copy.again, 'reset', () => restart(stage));
      modalButton(copy.home, 'home', () => {
        if (practiceExit !== null) {
          showSheet(null);
          navigateObject('');
          return;
        }
        leaveRun();
      });
    } else {
      set('sheetTitle', copy.final);
      const tally = document.createElement('p');
      tally.textContent = clearedRooms.size + ' of ' + jamStages.length + ' rooms restored';
      body.append(tally);
      modalButton(copy.replay, 'reset', () => restart(jamStages[0]), true);
      modalButton('Choose a room', 'rooms', leaveRun);
    }
    requestAnimationFrame(() => {
      if (sheet !== kind) return;
      const first = kind === 'settings' ? fovRange : get('sheetButtons').querySelector('button');
      first?.focus({ preventScroll: true });
    });
  }
  function openSettings() {
    if (mode === 'menu' && roomStage !== stage) {
      selectRoom();
      entry(true);
    }
    if (mode === 'workshop') {
      eye.copy(startPos);
      face(startAim, true);
      menuFrameDirty = true;
    }
    modalReturn = sheet === 'pause' ? 'pause' : null;
    showSheet('settings');
  }
  function closeSettings() {
    showSheet(modalReturn);
    if (!modalReturn) btn('settings').focus({ preventScroll: true });
  }
  btn('settings').onclick = openSettings;
  btn('pause').onclick = () => showSheet('pause');
  function escape() {
    if (sheet === 'settings') closeSettings();
    else if (sheet === 'pause') showSheet(null);
    else if (!sheet && mode === 'reference') toggleAssembled();
    else if (!sheet && ['intro', 'play', 'rejoin', 'restore'].includes(mode)) showSheet('pause');
  }
  window.addEventListener('keydown', (e) => {
    if (fullscreenKey(e) || (e.code === 'Enter' && e.target === fullscreenButton)) return;
    if (!sheet && mode === 'object') {
      if (e.code === 'Escape') {
        e.preventDefault();
        if (!objectView.putBack()) leaveObject();
        return;
      }
      if (e.code === 'KeyH') {
        e.preventDefault();
        if (!e.repeat) objectView.requestHint();
        return;
      }
      if (objectView.sequence !== 'idle') return;
      if (roomWalk.active) {
        if ((e.code === 'KeyQ' || e.code === 'KeyE') && !e.repeat) {
          e.preventDefault();
          objectView.changeStation(e.code === 'KeyQ' ? -1 : 1);
          return;
        }
        if ((e.target === canvas || e.code.startsWith('Key')) && roomWalk.key(e.code, true)) {
          objectView.endDiagnostic();
          e.preventDefault();
          return;
        }
      }
      objectView.key(e);
      return;
    }
    if (!sheet && mode === 'workshop') {
      if (e.code === 'Escape') {
        e.preventDefault();
        backToCatalogue(null);
      }
      return;
    }
    if (e.code === 'Escape') {
      escape();
      return;
    }
    if (sheet) {
      if (e.code === 'Tab') {
        const nodes = [
          ...get('sheet').querySelectorAll<HTMLElement>('button:enabled,input:enabled,select:enabled')
        ].filter((el) => el.getClientRects().length);
        if (!nodes.length) return;
        const at = nodes.indexOf(document.activeElement as HTMLButtonElement);
        if ((e.shiftKey && at === 0) || (!e.shiftKey && at === nodes.length - 1)) {
          e.preventDefault();
          nodes[e.shiftKey ? nodes.length - 1 : 0].focus();
        }
      }
      return;
    }
    if (mode === 'menu' && e.code === 'Enter' && document.activeElement?.tagName !== 'BUTTON') {
      e.preventDefault();
      startChapter();
      return;
    }
    if (e.code === 'Enter' && e.target === btn('roomObjectTag')) return;
    if (mode !== 'play' && mode !== 'reference') return;
    if (
      e.target === btn('matchRewind') ||
      (__DEBUG_CONTROLS__ && (roomAuto || e.target === btn('autoAssemble') || e.target === btn('autoLose')))
    )
      return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS'].includes(e.code)) {
      keys.add(e.code);
      lookInertia.stop();
      e.preventDefault();
    }
    if (
      chapterLayer === 'mechanism' &&
      chapterBoard() &&
      mode === 'play' &&
      e.code === 'Enter' &&
      e.target === canvas
    ) {
      e.preventDefault();
      inspectRoomObject(chapterBoard()!);
      return;
    }
    if (
      mode === 'reference' ||
      chapterLayer !== 'room' ||
      e.repeat ||
      (e.code === 'Enter' && e.target === btn('assembled'))
    )
      return;
    if (e.code === 'KeyH') placeHint();
    if (e.code === 'KeyZ') undoMove();
    if (e.code === 'KeyV') toolLook();
    if (e.code === 'Enter' && hintTurn && !tween && !drag) {
      e.preventDefault();
      animate(hintTurn, 'player');
      sound.grip();
      message('', 0);
    }
    if ((e.code === 'KeyQ' || e.code === 'KeyE') && !tween && !drag) {
      const h = roomGrip(hoverX > 0 ? hoverX : width() / 2, hoverY > 0 ? hoverY : height() / 2);
      if (h) {
        const p = h.point,
          ns = [Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)],
          a = ns.indexOf(Math.max(...ns));
        const m = { a, l: h.cell.coord.getComponent(a), s: e.code === 'KeyQ' ? -1 : 1 };
        const expected = expectedTurn();
        if (!lessonActive || (expected && sameTurn(m, expected))) {
          animate(m, 'player');
          sound.grip();
        } else {
          removeGuide();
          message(copy.lessonWrong, 1.05);
          autoHint = 1.0;
        }
      }
    }
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    roomWalk.key(e.code, false);
  });
  window.addEventListener('blur', () => {
    objectView.cancel();
    keys.clear();
    cancelDrag();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      objectView.cancel();
      cancelDrag();
      if (!sheet && ['intro', 'play', 'reference', 'restore'].includes(mode)) showSheet('pause');
      sound.hush();
    } else lastTime = 0;
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) location.reload();
  });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    show('fallback', true);
    set('errorMsg', copy.error);
    sound.hush();
  });
  window.addEventListener('resize', () => {
    objectView.cancel();
    cancelDrag();
    resize();
  });
  function tick(now: number) {
    requestAnimationFrame(tick);
    const real = lastTime ? (now - lastTime) / 1000 : 1 / 60;
    lastTime = now;
    if (document.hidden) return;
    if (
      ((mode === 'menu' || mode === 'workshop') && sheet !== 'settings') ||
      (mode === 'end' && !menuFrameDirty)
    ) {
      document.body.classList.remove('loading');
      return;
    }
    const dt = Math.min(0.135, Math.max(0.001, real));
    if (mode === 'object' && !sheet) {
      focusTime += dt;
      elapsed += dt;
      captionTill += dt;
      motes.tick(dt, elapsed, renderH);
    }
    if (
      !sheet &&
      !objectView.inCutscene &&
      mode !== 'menu' &&
      mode !== 'workshop' &&
      mode !== 'end' &&
      mode !== 'exit'
    )
      houseMusic.tick(dt, sound);
    if (!sheet && mode !== 'object') {
      elapsed += dt;
      if (mode === 'reference') captionTill += dt;
      else localTime += dt;
      shock *= Math.exp(-6.6 * dt);
      flash *= Math.exp(-3.65 * dt);
      if (mode === 'menu') {
        face(startAim);
        if (!reduceMotion.matches) {
          const px = hoverX < 0 ? 0 : clamp((2 * hoverX) / width() - 1, -1, 1),
            py = hoverY < 0 ? 0 : clamp(1 - (2 * hoverY) / height(), -1, 1);
          aimYaw -= px * 0.036 + Math.sin(elapsed * 0.3) * 0.008;
          aimPitch += py * 0.015;
        }
      }
      if (mode === 'arrival') arriveTick();
      else if (mode === 'intro') introTick(dt);
      if (mode === 'play') {
        if (__DEBUG_CONTROLS__ && chapterLayer === 'room') autoRoomTick(dt);
        if (
          !roomAuto &&
          chapterLayer === 'room' &&
          lessonActive &&
          !lookMode &&
          !hintTurn &&
          !drag &&
          !tween &&
          !keys.size
        ) {
          autoHint -= dt;
          if (autoHint <= 0) placeHint();
        }
        if (drag?.style === 'turn' && puzzle.action) {
          const old = puzzle.angle;
          const follow = 1 - Math.exp(-21 * dt);
          const target = old + (manualTarget - old) * follow;
          puzzle.show(target);
          feedback(target - old, dt);
        }
      }
      if ((mode === 'play' || mode === 'reference') && !drag && !keys.size && !tween) {
        const turn = lookInertia.advance(dt);
        if (turn) rotateCamera(turn.x, turn.y);
      }
      if ((mode === 'play' || mode === 'reference') && keys.size && !drag) {
        const h =
          (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0) -
          (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0);
        const v =
          (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0) - (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0);
        if (h || v) {
          aimYaw += h * dt * 1.38;
          aimPitch = clamp(aimPitch + v * dt * 1.24, -1.46, 1.46);
          removeGuide();
          autoHint = 0.7;
        }
      }
      if (tween && mode !== 'reference') tickTurn(dt);
      else if (!drag || drag.style !== 'turn') sound.motion(0);
      if (mode === 'rejoin') rejoinTick();
      if (mode === 'restore') restoreTick();
      if (mode === 'exit') {
        const quietCrossing = completedHouse && reduceMotion.matches;
        const duration = completedHouse ? (quietCrossing ? 0.68 : 4.6) : 1.85;
        const hold = completedHouse ? (quietCrossing ? 1 : 1.55) : 0;
        const progress = smooth(localTime / duration);
        if (completedHouse) {
          if (quietCrossing) {
            film = 1 - smooth(Math.abs(localTime - duration * 0.5) / (duration * 0.5));
            if (localTime >= duration * 0.5) {
              eye.copy(exitEnd);
              exitAim.copy(arcadeSight);
            }
          } else {
            eye.lerpVectors(entryStart, exitEnd, progress);
            exitAim.lerpVectors(courtyardSight, arcadeSight, smooth((progress - 0.28) / 0.64));
          }
          if (!streetBellRung && progress >= 0.66) {
            streetBellRung = true;
            if (sound.enabled) sound.streetBell();
          }
        } else {
          eye.lerpVectors(entryStart, exitEnd, progress);
          if (stage !== finalStage) {
            const t = clamp(localTime / duration, 0, 1);
            eye.addScaledVector(exitDirection, thresholdSpeed * duration * t * t * (t - 1));
          }
        }
        face(exitAim, quietCrossing);
        if (localTime >= duration + hold) finish(localTime - duration - hold);
      }
      const diff = Math.atan2(Math.sin(aimYaw - yaw), Math.cos(aimYaw - yaw)),
        sc = 1 - Math.exp(-6.8 * dt);
      yaw += diff * sc;
      pitch += (aimPitch - pitch) * sc;
      if (elapsed > captionTill) get('caption').style.opacity = '0';
      motes.tick(dt, elapsed, renderH);
    }
    practical.power.value = 0;
    for (const it of mounted.values()) {
      it.update(sheet || (it.staged && mode !== 'object' && !it.design.inertialMount) ? 0 : dt);
      const bulb = it.design.practical;
      if (bulb) {
        const cue = bulb.cue?.(it.pose),
          source = cue ?? bulb;
        practical.position.value.copy(it.world(source.point));
        practical.color.value.set(...source.color);
        practical.power.value = cue ? cue.power : bulb.power * it.done;
      }
    }
    const board = chapterBoard();
    if (mode === 'object' && !sheet) {
      const item = objectView.item!;
      if (
        item === board &&
        objectSource === 'play' &&
        chapterLayer === 'mechanism' &&
        item.finished &&
        !item.design.pickup
      ) {
        eye.copy(cam.position);
        const facing = new T.Euler().setFromQuaternion(cam.quaternion, 'YXZ');
        yaw = aimYaw = facing.y;
        pitch = aimPitch = facing.x;
        objectView.close();
        updateFieldOfView();
        presentDoor('door');
      }
    }
    kinetics?.update(
      sheet ? 0 : dt,
      mode,
      (hz, delay, length, gain) => {
        if (!sheet && (mode === 'play' || mode === 'restore' || mode === 'object'))
          sound.note(hz, delay, length, gain);
      },
      board?.design.operating ? board.design.operating(board.pose.shown) : board && !board.solved ? 0 : 1
    );
    updateCam(sheet ? 0 : dt);
    if (mode === 'restore' && chapterLayer === 'key')
      carriedKey.pose(world, cam, clamp(localTime / travelSeconds, 0, 1));
    world.root.updateMatrixWorld(true);
    if (mode === 'object' && !sheet)
      objectView.update(dt, roomWalk.active || focusTime >= 0.65 || reduceMotion.matches);
    btn('hint').disabled = roomAuto;
    btn('assembled').disabled = roomAuto;
    if (mode === 'play') btn('undo').disabled = roomAuto || !puzzle.undo.length;
    syncAutoControl();
    if (gpu) gpu.info.reset();
    const nearby = adjacent.frame(
      cam,
      elapsed,
      world,
      (mode === 'restore' && doorAngle > 0.001) || mode === 'exit' || mode === 'arrival'
    );
    light.update(elapsed, cam.position);
    if (
      mode === 'reference' ||
      (mode === 'object' && (objectSource === 'workshop' || objectSource === 'reference' || temporaryAssembly))
    )
      fissure(0, 0, null, 4);
    else {
      const focused = puzzle.action || hintTurn;
      fissure(puzzle.gap / world.grid.gap, flash, focused ? axes[focused.a] : null, focused?.l ?? 4);
    }
    drawGuide();
    updateRoomTag(dt);
    get('film').style.opacity = String(mode === 'reference' || mode === 'object' ? 0 : film);
    if (renderer instanceof SoftwareView) {
      if (mode !== 'menu' || menuFrameDirty || renderer.needsMenuBackground(cam, elapsed)) {
        light.portals.update(cam);
        renderer.render(scene, cam, mode === 'menu', nearby?.software);
      } else renderer.renderDustOverMenu(elapsed);
    } else {
      light.portals.update(cam);
      atmosphere!.render(scene, cam, elapsed, nearby?.gpu);
    }
    if (comparisonQueued && canCompare()) {
      comparison.capture(canvas);
      switchRoomPose();
    } else comparison.reveal(reduceMotion.matches);
    comparisonQueued = false;
    menuFrameDirty = false;
    if (document.body.classList.contains('loading')) document.body.classList.remove('loading');
  }
  if (new URLSearchParams(location.search).has('inspect')) {
    (window as any).objectInspect = () => {
      const it = objectView.item;
      return {
        mode,
        layer: chapterLayer,
        sequence: objectView.sequence,
        matchScene: objectView.matchScene,
        performanceTime: it?.pose.parlour?.time,
        selection: it?.pose.selected,
        gaze: it?.pose.hovered,
        staged: it?.staged,
        cover: it?.pose.previewCover,
        origin: it ? objectSource : null,
        ready: objectView.ready,
        room: rooms[roomStage].key,
        id: it?.design.id,
        installation: roomWalk.active
          ? {
              station: roomWalk.station,
              atControls: roomWalk.atControls,
              stations: it?.design.installation?.stations.map((s) => ({
                id: s.id,
                controls: s.controls,
                eye: s.eye
              })),
              moving: roomWalk.moving,
              following: roomWalk.following,
              angles: roomWalk.angles,
              rate: it?.design.operating?.(it.pose.value),
              follow: it?.design.installation?.follow?.(it.pose.value, it.phase),
              revision: it?.design.revision
            }
          : null,
        solved: it?.solved,
        finished: it?.finished,
        phase: it?.phase,
        keyAvailable: it?.keyAvailable,
        keyTaken: it?.keyTaken,
        keyPoint: it?.design.pickup ? screen(it.world(it.design.pickup.point)) : null,
        hint: it?.hint(),
        done: it?.done,
        light: practical.power.value,
        mounted: Array.from(mounted.values(), (o) => ({
          id: o.design.id,
          state: o.snapshot(),
          aligned: o.aligned(),
          world: o.anchor(o.design.controls[0].id).toArray(),
          position: screen(o.anchor(o.design.controls[0].id))
        })),
        instrument: it?.design.instrument?.handles.map((h) => ({
          id: h.id,
          kind: h.kind ?? 'tap',
          rotate: !!h.rotate,
          point: screen(it.world(it.handlePoint(h))),
          dial: h.dial ? { center: screen(it.world(h.dial.pivot)), detents: h.dial.detents } : undefined,
          targets: h.targets?.(it.pose.value).map((t) => ({ value: t.value, point: screen(it.world(t.point)) }))
        })),
        seats: it?.design.placement?.seats.map((_, index) => ({
          index,
          point: screen(it.seatWorld(index)),
          occupied: it.occupant(index)?.id ?? null
        })),
        capsuleVisible: it?.design.id === 'dispatch' ? it.partVisible('mailCartridge') : undefined,
        diagnostic: it?.pose.diagnostic ?? null,
        diagnosticScreen: it?.pose.diagnostic ? screen(it.world(it.pose.diagnostic.point)) : null,
        capsuleScreen: (() => {
          const p = it?.design.installation?.follow?.(it.pose.value, it.phase);
          return p ? screen(it!.world(p)) : null;
        })(),
        controls: it?.design.controls.map((c) => {
          const start = it.value(c.id),
            delta = difference(c, start, c.goal);
          return {
            id: c.id,
            center: it.anchor(c.id).toArray(),
            point: screen(it.anchor(c.id)),
            notches:
              !it.design.instrument && !c.pivot && !it.design.placement
                ? Array.from({ length: c.max - c.min + 1 }, (_, j) => screen(it.anchor(c.id, c.min + j)))
                : undefined,
            next: screen(it.anchor(c.id, start + 1)),
            previous: screen(it.anchor(c.id, start - 1)),
            value: start,
            goal: c.goal,
            min: c.min,
            max: c.max,
            tapStep: c.tapStep,
            wrap: !!c.wrap,
            track: Array.from({ length: 13 }, (_, i) => screen(it.anchor(c.id, start + (delta * i) / 12)))
          };
        })
      };
    };
    (window as any).roomInspect = () => ({
      mode,
      stage,
      cleared: clearedRooms.size,
      arriving: inbound
        ? { eye: inbound.eye.toArray(), landing: inbound.landing.toArray(), inward: inbound.inward.toArray() }
        : null,
      exitTarget: exitEnd.toArray(),
      layer: chapterLayer,
      auto: roomAuto,
      mechanismStaged: chapterBoard()?.staged,
      keyInLock:
        chapterLayer === 'door' &&
        (mode !== 'restore' || localTime >= 0.47) &&
        world.doorKeys.some((key) => key.visible),
      objectMoves,
      keyTaken: chapterBoard()?.keyTaken ?? false,
      lockPoint: chapterLayer === 'key' ? screen(doorWorld(...doorKeyhole)) : null,
      room: rooms[roomStage].key,
      hour: chapterHour(rooms[roomStage].key),
      jam: jamStages.map((i) => rooms[i].key),
      apparatus: chapterBoard()
        ? {
            id: chapterBoard()!.design.id,
            phase: chapterBoard()!.phase,
            values: chapterBoard()!.snapshot(),
            finished: chapterBoard()!.finished
          }
        : null,
      gridSize: world.grid.size,
      cellWidth: world.grid.cellWidth,
      roomWidth: 2 * world.grid.halfExtent,
      cellCount: world.cells.length,
      selectedCount: puzzle.selected.length,
      assembledPose: world.cells.every(
        (c) => c.group.position.lengthSq() < 1e-12 && Math.abs(c.group.quaternion.w) > 1 - 1e-9
      ),
      rift: shader.uniforms.rift.value,
      cuts: world.grid.cuts,
      scrambleCount: rooms[stage].turns.length,
      introIndex,
      tutorial: { active: lessonActive, step: lessonStep, done: !!clearedRooms.has(jamStages[0]) },
      doorPoint: doorAimTime === 2 ? screen(doorWorld(-3.52, -1.64, doorZ)) : null,
      sheet,
      ready,
      fov: cam.fov,
      projectionY: cam.projectionMatrix.elements[5],
      renderer: backend,
      software: renderer instanceof SoftwareView,
      trail: puzzle.trail,
      undo: puzzle.undo,
      moves: puzzle.moves,
      solved: puzzle.solved(),
      signature: puzzle.signature(),
      turn: puzzle.action,
      angle: puzzle.angle,
      gap: puzzle.gap,
      doorAngle,
      guide: hintTurn ? { x: guideX, y: guideY, dx: guideDX, dy: guideDY, turn: hintTurn } : null,
      orientation: [yaw, pitch],
      liveLight: light.uniforms.wPos.value.slice(0, light.uniforms.wCount.value).map((v) => v.toArray()),
      shadow: { ...light.shadows.stats },
      panes: light.uniforms.wCount.value,
      windowDepths: light.layers.map((l) => l.depth),
      eye: cam.position.toArray(),
      airResolution:
        atmosphere?.resolution ?? (renderer instanceof SoftwareView ? renderer.airResolution : undefined),
      airEnabled,
      windowScene: { ...light.portals.stats },
      dust: { ...motes.stats },
      triangles: world.triangles,
      capCount: world.capCount,
      drawCalls: renderer.info.render.calls,
      shaderErrors: renderer.info.programs?.filter((v: any) => v.diagnostics?.runnable === false).length,
      threshold: { ...adjacent.stats },
      film,
      frameScale: renderScale,
      resolution: [canvas.width, canvas.height]
    });
  }
  ready = true;
  resize();
  entry(true);
  requestAnimationFrame(tick);
  const initialObject = workshopFragment();
  if (initialObject !== null) applyRoute(initialObject);
}
requestAnimationFrame(() =>
  setTimeout(() => {
    boot().catch((error) => {
      console.error(error);
      show('fallback', true);
      set('errorMsg', copy.error);
    });
  }, 0)
);
