import { Vector3, Vector4 } from 'three';
import { jamStages, rooms, type RoomKey } from './campaign';
import type { RoomGrid } from './grid';
import { observatoryDome } from './observing-axis';

export const glassX = 3.555;
export const windowCenters = [-1.62, 1.38];
export const windowHalfWidth = 0.86,
  windowLow = -2.04,
  windowHigh = 1.72;
export const sunDirection = new Vector3(-1, -0.67, -0.62).normalize();
const eastUp = new Vector3(0, 1, 0),
  alongFacade = new Vector3(0, 0, 1);
export const roofRibs = { first: 15, last: 21, total: 26 };

export interface Opening {
  type: 'east' | 'roof';
  center: Vector3;
  horizontal?: Vector3;
  vertical: Vector3;
  bare?: boolean;
  halfW: number;
  halfH: number;
  columns: number;
  rows: number;
  transmission: number;
}
function upright(
  centerZ: number,
  halfW: number,
  low: number,
  high: number,
  columns: number,
  rows: number,
  grid: RoomGrid
): Opening {
  return {
    type: 'east',
    center: new Vector3(glassX + grid.wallOffset, (low + high) / 2, centerZ),
    vertical: eastUp,
    halfW,
    halfH: (high - low) / 2,
    columns,
    rows,
    transmission: columns > 0 ? 0.71 : 1
  };
}
function gardenRibbon(grid: RoomGrid): Opening {
  const scale = grid.size / 3;
  function vault(index: number) {
    const theta = (Math.PI * index) / roofRibs.total;
    return new Vector3(-3.455 * Math.cos(theta), 1.73 + 1.65 * Math.sin(theta), 0).multiplyScalar(scale);
  }
  const bottom = vault(roofRibs.last),
    top = vault(roofRibs.first);
  const height = bottom.distanceTo(top);
  return {
    type: 'roof',
    center: bottom.clone().lerp(top, 0.5),
    vertical: top.sub(bottom).normalize(),
    halfW: 3.54 * scale,
    halfH: height * 0.5,
    columns: 8,
    rows: 2,
    transmission: 0.62
  };
}
function observatoryShutter(): Opening[] {
  const { radius, rise, base, shutterEdge, shutterEnd } = observatoryDome;
  const halfW = radius * Math.sin(shutterEdge) - 0.058;
  const meanCrossfall = Math.cos(shutterEdge * 0.55);
  const sweep = [0.035, 0.54, 1.05, 1.56, shutterEnd - 0.027].map(
    (angle) =>
      new Vector3(0, base + rise * meanCrossfall * Math.sin(angle), -radius * meanCrossfall * Math.cos(angle))
  );
  return sweep.slice(1).map((top, index) => {
    const bottom = sweep[index],
      tangent = top.clone().sub(bottom);
    return {
      type: 'roof',
      horizontal: new Vector3(1, 0, 0),
      vertical: tangent.clone().normalize(),
      center: bottom.clone().lerp(top, 0.5),
      halfW,
      halfH: tangent.length() * 0.5,
      columns: 0,
      rows: 0,
      transmission: 0.91,
      bare: true
    };
  });
}
function openings(key: RoomKey, grid: RoomGrid): Opening[] {
  if (key === 'observatory') return observatoryShutter();
  if (key === 'theatre') return [];
  const offset = grid.wallOffset;
  const windows =
    key === 'garden'
      ? [upright(0, 3.97, -grid.halfExtent + 1.64, 2.04, 6, 3, grid)]
      : key === 'tower'
        ? [upright(0, 3.4, -grid.halfExtent + 4.2, 3.5, 6, 3, grid)]
        : key === 'studio'
          ? [upright(-0.016, 3.04, -1.94, 2.66, 5, 3, grid)]
          : key === 'nursery'
            ? [upright(-0.08, 2.94, -2.12, 2.31, 5, 3, grid)]
            : key === 'coachhouse'
              ? [upright(-2.36, 1.52, -0.72, 3.16, 3, 3, grid), upright(1.62, 1.52, -0.72, 3.16, 3, 3, grid)]
              : key === 'anatomy'
                ? [upright(0, 4.58, -grid.halfExtent + 1.72, 2.12, 8, 3, grid)]
                : (key === 'library' ? [1.5, 3.66] : windowCenters).map((z) =>
                    upright(z, windowHalfWidth, windowLow - offset, windowHigh - offset, 0, 0, grid)
                  );
  if (key === 'studio')
    windows.push({
      type: 'roof',
      center: new Vector3(0, 3.47, 0),
      vertical: new Vector3(-1, 0, 0),
      halfW: 2.03,
      halfH: 1.16,
      columns: 5,
      rows: 3,
      transmission: 0.66
    });
  if (key === 'garden') windows.push(gardenRibbon(grid));
  return windows;
}

function intervals(center: Vector3, axis: Vector3, half: number, grid: RoomGrid) {
  const stops = [-half, half];
  for (let coordinate = 0; coordinate < 3; coordinate++) {
    const step = axis.getComponent(coordinate);
    if (Math.abs(step) < 1e-7) continue;
    for (const plane of grid.cuts) {
      const at = (plane - center.getComponent(coordinate)) / step;
      if (at > -half + 0.00001 && at < half - 0.00001) stops.push(at);
    }
  }
  return stops.sort((a, b) => a - b);
}
function split(opening: Opening, grid: RoomGrid) {
  const horizontal = opening.horizontal || alongFacade;
  function piece(left: number, right: number, bottom: number, top: number) {
    const u = (left + right) * 0.5,
      v = (bottom + top) * 0.5;
    const origin = opening.center.clone().addScaledVector(horizontal, u).addScaledVector(opening.vertical, v);
    const cell = grid.index(grid.layerAt(origin.x), grid.layerAt(origin.y), grid.layerAt(origin.z));
    return { origin, bounds: new Vector4((right - left) * 0.5, (top - bottom) * 0.5, u, v), cell };
  }
  const us = intervals(opening.center, horizontal, opening.halfW, grid),
    vs = intervals(opening.center, opening.vertical, opening.halfH, grid);
  const slices = [];
  for (let j = 1; j < vs.length; j++)
    for (let i = 1; i < us.length; i++) slices.push(piece(us[i - 1], us[i], vs[j - 1], vs[j]));
  const whole = piece(-opening.halfW, opening.halfW, -opening.halfH, opening.halfH);
  whole.cell = slices[0].cell;
  return { opening, slices, whole };
}
const designs = new Map(
  jamStages.map((index) => {
    const { key, grid } = rooms[index];
    return [key, openings(key, grid).map((opening) => split(opening, grid))];
  })
);
export const glazing = (key: RoomKey) => designs.get(key)!;
export const maxPanes = Math.max(
  ...Array.from(designs.values(), (windows) => windows.reduce((n, w) => n + w.slices.length, 0))
);
