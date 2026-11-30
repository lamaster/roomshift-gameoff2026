import type { Builder } from '../../src/geometry';
import type { XYZ } from '../../src/objects/types';

export function barrel(
  a: Builder,
  point: XYZ,
  axis: XYZ,
  rim: readonly (readonly [number, number])[],
  mat: string,
  sides = 30
) {
  const profile = rim.map(([along, radius]) => new a.T.Vector2(radius, along));
  const geometry = new a.T.LatheGeometry(profile, sides);
  const rotation = new a.T.Quaternion().setFromUnitVectors(
    new a.T.Vector3(0, 1, 0),
    new a.T.Vector3(...axis).normalize()
  );
  const frame = new a.T.Matrix4().compose(new a.T.Vector3(...point), rotation, new a.T.Vector3(1, 1, 1));
  a.add(geometry, mat, frame);
}

export function panelShape(a: Builder, points: readonly [number, number][], atZ: number, mat: string) {
  const outline = new a.T.Shape();
  points.forEach(([x, y], i) => (i ? outline.lineTo(x, y) : outline.moveTo(x, y)));
  outline.closePath();
  a.mesh(new a.T.ShapeGeometry(outline), mat, 0, 0, atZ);
}

export function pin(
  a: Builder,
  x: number,
  y: number,
  z: number,
  r: number,
  mat: string,
  slot = 'ebony',
  angle = 0.36
) {
  a.cyl(x, y, z, r, r, 0.012, mat, 10, Math.PI / 2);
  a.box(x, y, z + 0.0062, r * 1.16, 0.0023, 0.0015, slot, 0, 0, angle);
}
