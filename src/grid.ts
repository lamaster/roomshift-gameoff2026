export type GridSize = 3 | 4 | 5;
export const cellWidth = 2.4;
export const originalRoomWidth = 3 * cellWidth;

export class RoomGrid {
  readonly radius: number;
  readonly cellWidth = cellWidth;
  readonly halfCell = cellWidth / 2;
  readonly gap = 0.092;
  readonly halfExtent: number;
  readonly wallOffset: number;
  readonly aoExtent: number;
  readonly levels: number[];
  readonly cuts: number[];

  constructor(readonly size: GridSize) {
    this.radius = (size - 1) / 2;
    this.halfExtent = size * this.halfCell;
    this.wallOffset = (size - 3) * this.halfCell;
    this.aoExtent = this.halfExtent + 0.24;
    this.levels = Array.from({ length: size }, (_, i) => i - this.radius);
    this.cuts = this.levels.slice(0, -1).map((layer) => (layer + 0.5) * this.cellWidth);
  }
  layerAt(position: number) {
    const cell = Math.floor(position / this.cellWidth + this.size / 2);
    return Math.max(0, Math.min(this.size - 1, cell)) - this.radius;
  }
  hasLayer(layer: number) {
    return Number.isInteger(layer + this.radius) && Math.abs(layer) <= this.radius;
  }
  index(x: number, y: number, z: number) {
    const r = this.radius;
    return ((x + r) * this.size + y + r) * this.size + z + r;
  }
  coordinates(id: number): [number, number, number] {
    const n = this.size,
      r = this.radius;
    return [Math.floor(id / (n * n)) - r, (Math.floor(id / n) % n) - r, (id % n) - r];
  }
  onCut(position: number, tolerance = 0.00007) {
    const plane = Math.round(position / this.cellWidth + this.size / 2);
    return plane > 0 && plane < this.size && Math.abs(position - this.cuts[plane - 1]) < tolerance;
  }
}
export const grids = { 3: new RoomGrid(3), 4: new RoomGrid(4), 5: new RoomGrid(5) };
