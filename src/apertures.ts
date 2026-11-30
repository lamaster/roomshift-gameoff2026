import * as T from 'three';
import { vec, type Cell } from './geometry';
import { grids, type RoomGrid } from './grid';
import { studyFixtures, type RoomKey } from './campaign';
import { glazing, maxPanes, type Opening } from './window-design';

import { roomTime } from './time-of-day';
import { telescopeMount } from './observing-axis';

export { glassX, windowCenters, windowHalfWidth, windowLow, windowHigh, maxPanes } from './window-design';
let current: RoomKey = 'study';
export const activeTime = () => roomTime(current);
export function selectGlazing(key: RoomKey) {
  current = key;
  const cue = activeTime();
  daylight.groundLight.value.copy(cue.floor);
  daylight.overheadLight.value.copy(cue.ceiling);
  daylight.directLight.value.copy(cue.beam);
  daylight.skyFill.value.copy(cue.skylight);
  daylight.shaftLight.value.copy(cue.airborne);
  daylight.fixtureGain.value.copy(cue.lamps);
  daylight.landscapeTint.value.copy(cue.outside);
  daylight.litWindows.value = cue.windowlight;
  daylight.beamPower.value = cue.beamPower;
  daylight.hazeDensity.value = cue.hour >= 21 ? 0.03 : cue.hour >= 18 ? 0.22 : 0.34;
}
export function windowApertures() {
  return glazing(current);
}
export const paneVectors = () => Array.from({ length: maxPanes }, () => new T.Vector3());
const ranges = () => Array.from({ length: maxPanes }, () => new T.Vector4());
export const daylight = {
  wCount: { value: 0 },
  sunDirection: { value: activeTime().ray.clone() },
  celestialFrame: { value: new T.Matrix4() },
  groundLight: { value: activeTime().floor.clone() },
  overheadLight: { value: activeTime().ceiling.clone() },
  directLight: { value: activeTime().beam.clone() },
  skyFill: { value: activeTime().skylight.clone() },
  shaftLight: { value: activeTime().airborne.clone() },
  fixtureGain: { value: activeTime().lamps.clone() },
  landscapeTint: { value: activeTime().outside.clone() },
  litWindows: { value: activeTime().windowlight },
  beamPower: { value: activeTime().beamPower },
  hazeDensity: { value: 0.34 },
  wPos: { value: paneVectors() },
  wU: { value: paneVectors() },
  wV: { value: paneVectors() },
  wNormal: { value: paneVectors() },
  wEye: { value: paneVectors() },
  wRange: { value: ranges() },
  wPattern: { value: ranges() },
  wProjection: { value: ranges() }
};
export { studyFixtures };
export const fixtureOrigins = { value: studyFixtures.map((p) => vec(...p)) };
export const fires = { value: fixtureOrigins.value.map((p) => p.clone()) };
const zero = vec();
export function setFixtures(points: readonly T.Vector3[]) {
  for (let i = 0; i < fixtureOrigins.value.length; i++)
    fixtureOrigins.value[i].copy(points[i] ?? points[0] ?? zero);
}
const delta = vec(),
  alongFacade = vec(0, 0, 1);
function addPane(opening: Opening, piece: ReturnType<typeof windowApertures>[number]['whole'], matrix: T.Matrix4) {
  const i = daylight.wCount.value++;
  daylight.wPos.value[i].copy(piece.origin).applyMatrix4(matrix);
  const u = daylight.wU.value[i].copy(opening.horizontal ?? alongFacade).transformDirection(matrix);
  const v = daylight.wV.value[i].copy(opening.vertical).transformDirection(matrix);
  const n = daylight.wNormal.value[i].crossVectors(u, v);
  daylight.wRange.value[i].copy(piece.bounds);
  daylight.wPattern.value[i].set(
    opening.halfW,
    opening.halfH,
    opening.bare ? -1 : opening.columns ? (opening.halfW * 2) / opening.columns : 0,
    opening.rows ? (opening.halfH * 2) / opening.rows : 0
  );
  const sunDirection = daylight.sunDirection.value;
  const incidence = n.dot(sunDirection),
    inverse = 1 / Math.max(0.035, incidence);
  daylight.wProjection.value[i].set(
    -u.dot(sunDirection) * inverse,
    -v.dot(sunDirection) * inverse,
    T.MathUtils.smoothstep(incidence, 0.035, 0.19) * opening.transmission * activeTime().beamPower,
    opening.transmission
  );
}
export function positionLights(cells: Cell[], grid: RoomGrid = grids[3]) {
  const ray = daylight.sunDirection.value.copy(activeTime().ray);
  const frame = daylight.celestialFrame.value.identity();
  if (current === 'observatory') {
    const [x, y, z] = telescopeMount;
    const mount = cells[grid.index(grid.layerAt(x), grid.layerAt(y), grid.layerAt(z))].group.matrixWorld;
    frame.extractRotation(mount);
    ray.transformDirection(frame);
    frame.transpose();
  }
  daylight.wCount.value = 0;
  for (const w of windowApertures()) {
    const first = cells[w.whole.cell].group.matrixWorld;
    if (w.slices.every((s) => first.equals(cells[s.cell].group.matrixWorld))) addPane(w.opening, w.whole, first);
    else for (const piece of w.slices) addPane(w.opening, piece, cells[piece.cell].group.matrixWorld);
  }
  for (let i = 0; i < fixtureOrigins.value.length; i++) {
    const f = fixtureOrigins.value[i];
    fires.value[i]
      .copy(f)
      .applyMatrix4(cells[grid.index(grid.layerAt(f.x), grid.layerAt(f.y), grid.layerAt(f.z))].group.matrixWorld);
  }
}
export function positionViewer(eye: T.Vector3) {
  for (let i = 0; i < daylight.wCount.value; i++) {
    delta.subVectors(eye, daylight.wPos.value[i]);
    const d = delta.dot(daylight.wNormal.value[i]),
      p = daylight.wProjection.value[i];
    daylight.wEye.value[i].set(
      delta.dot(daylight.wU.value[i]) + p.x * d,
      delta.dot(daylight.wV.value[i]) + p.y * d,
      d
    );
  }
}
export const apertureUniformsGLSL = `
uniform int wCount;
uniform vec3 groundLight,overheadLight,directLight,skyFill,shaftLight,fixtureGain;
uniform vec3 sunDirection,wPos[${maxPanes}],wU[${maxPanes}],wV[${maxPanes}],wNormal[${maxPanes}];
uniform vec4 wRange[${maxPanes}],wPattern[${maxPanes}],wProjection[${maxPanes}];
`;
