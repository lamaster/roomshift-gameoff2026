import type { Builder } from '../src/geometry';
import type { Point3 } from './era-craft';

export function cloth(
  a: Builder,
  columns: number,
  rows: number,
  point: (u: number, v: number) => Point3,
  material: string
) {
  const positions: number[] = [],
    uvs: number[] = [],
    indices: number[] = [];
  for (let row = 0; row <= rows; row++)
    for (let col = 0; col <= columns; col++) {
      const u = col / columns,
        v = row / rows;
      positions.push(...point(u, v));
      uvs.push(u, v);
      if (row < rows && col < columns) {
        const q = row * (columns + 1) + col;
        indices.push(q, q + 1, q + columns + 1, q + 1, q + columns + 2, q + columns + 1);
      }
    }
  const mesh = new a.T.BufferGeometry();
  mesh.setAttribute('position', new a.T.Float32BufferAttribute(positions, 3));
  mesh.setAttribute('uv', new a.T.Float32BufferAttribute(uvs, 2));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  a.mesh(mesh, material);
}
