import type { Builder } from '../src/geometry';

export type Point3 = [number, number, number];
export type Point2 = [number, number];
export type Brush = CanvasRenderingContext2D;
export const tau = 2 * Math.PI;

export function finish(a: Builder, name: string, colour: string, metal = 0.08, roughness = 0.68, glow = 0) {
  const material = a.material(name, { color: colour, metalness: metal, roughness });
  if (glow) material.userData.glow = glow;
  return material;
}
export function roomPaint(a: Builder, key: string, source: string) {
  const material = a.mats.get(source);
  if (material) a.mats.set(key, material);
}
export function role(a: Builder, name: string, build: () => void) {
  const previous = a.kind;
  a.kind = 'kinetic-' + name;
  build();
  a.kind = previous;
}
export function place(a: Builder, origin: Point3, yaw: number, draw: () => void) {
  const start = a.parts.length;
  draw();
  const m = new a.T.Matrix4().makeRotationY(yaw);
  m.setPosition(...origin);
  for (let i = start; i < a.parts.length; i++) a.parts[i].m.premultiply(m);
}
export function solid(
  a: Builder,
  points: Point2[],
  z: number,
  depth: number,
  material: string,
  holes: Point2[][] = []
) {
  const shape = new a.T.Shape();
  shape.moveTo(...points[0]);
  for (const p of points.slice(1)) shape.lineTo(...p);
  shape.closePath();
  for (const h of holes) {
    const path = new a.T.Path();
    path.moveTo(...h[0]);
    for (const p of h.slice(1)) path.lineTo(...p);
    path.closePath();
    shape.holes.push(path);
  }
  const g = new a.T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 2 });
  if (a.mats.get(material)?.map) {
    g.computeBoundingBox();
    const bounds = g.boundingBox!,
      low = bounds.min,
      size = bounds.getSize(new a.T.Vector3());
    const position = g.getAttribute('position'),
      normal = g.getAttribute('normal'),
      uv = g.getAttribute('uv');
    for (let i = 0; i < position.count; i++) {
      const x = (position.getX(i) - low.x) / Math.max(size.x, 0.0001),
        y = (position.getY(i) - low.y) / Math.max(size.y, 0.0001);
      if (Math.abs(normal.getZ(i)) > 0.5) uv.setXY(i, x, y);
      else
        uv.setXY(
          i,
          Math.abs(normal.getX(i)) > Math.abs(normal.getY(i)) ? y : x,
          (position.getZ(i) - low.z) / size.z
        );
    }
  }
  a.add(g, material, new a.T.Matrix4().makeTranslation(0, 0, z), true);
}
export function ribbon(a: Builder, path: Point3[], radius: number, material: string, segments = 7) {
  for (let i = 1; i < path.length; i++) a.rod(path[i - 1], path[i], radius, material, radius, segments);
}
export function circle(x: number, y: number, r: number, n = 36): Point2[] {
  return Array.from({ length: n }, (_, i) => [x + r * Math.cos((i * tau) / n), y + r * Math.sin((i * tau) / n)]);
}
export function panel(
  a: Builder,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  material: string
) {
  a.mesh(new a.T.PlaneGeometry(width, height), material, x, y, z);
}
export function ellipse(c: Brush, x: number, y: number, rx: number, ry: number, ink: string) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  c.fillStyle = ink;
  c.fill();
}
export function stroke(c: Brush, pts: Point2[], ink: string, width = 1) {
  c.beginPath();
  c.moveTo(...pts[0]);
  for (const p of pts.slice(1)) c.lineTo(...p);
  c.strokeStyle = ink;
  c.lineWidth = width;
  c.stroke();
}
export function patch(c: Brush, pts: Point2[], ink: string) {
  c.beginPath();
  c.moveTo(...pts[0]);
  for (const p of pts.slice(1)) c.lineTo(...p);
  c.closePath();
  c.fillStyle = ink;
  c.fill();
}
export function litGlass(a: Builder, x: number, y: number, z: number, r: number, material: string, mount: string) {
  a.lathe(
    x,
    y - 0.12,
    z,
    [
      [0.03, 0],
      [r * 0.77, 0.009],
      [r * 0.66, 0.052],
      [r * 0.57, 0.08],
      [r * 0.4, 0.11]
    ],
    mount,
    12
  );
  a.ball(x, y + r * 0.68, z, r, r * 1.16, r, material, 10);
}
