import * as T from 'three';
import { SectionPlane, partitionSection, type SectionFace } from './sections';
import { grids, type RoomGrid } from './grid';

type V = [number, number, number];
type Vertex = number[];
type MaterialRef = string | T.MeshStandardMaterial;
interface Part {
  g: T.BufferGeometry;
  mat: T.MeshStandardMaterial;
  m: T.Matrix4;
  kind: string;
  convex: boolean;
  shadow: number;
  keyOrigin?: T.Matrix4;
  cutMaterial?: T.MeshStandardMaterial;
  crossCut?: T.MeshStandardMaterial;
  grainAxis?: number;
}
export interface Cell {
  home: T.Vector3;
  coord: T.Vector3;
  q: T.Quaternion;
  group: T.Group;
  id: number;
}
export const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const doorKeyRole = 'item/exit-door/key';
export const arrivalKeyRole = 'kinetic-arrivalKey';
const square = new T.BoxGeometry();
const orb = new Map<number, T.SphereGeometry>();
function transform(
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  rz: number,
  sx: number,
  sy: number,
  sz: number
) {
  return new T.Matrix4().compose(
    vec(x, y, z),
    new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
    vec(sx, sy, sz)
  );
}
export function makeBuilder(grid: RoomGrid = grids[3], fixtures: readonly V[] = []) {
  const parts: Part[] = [],
    mats = new Map<string, T.MeshStandardMaterial>();
  const lights = fixtures.map((p) => vec(...p));
  function place(matrix: T.Matrix4, build: () => void) {
    const start = parts.length;
    build();
    for (let i = start; i < parts.length; i++) parts[i].m.premultiply(matrix);
  }
  const api = {
    T,
    parts,
    mats,
    grid,
    lights,
    kind: 'body',
    cast: 1,
    anchored(x: number, y: number, z: number, build: () => void, lightIndices: readonly number[] = []) {
      if (!grid.wallOffset) {
        build();
        return;
      }
      const translation = new T.Matrix4().makeTranslation(
        x * grid.wallOffset,
        y * grid.wallOffset,
        z * grid.wallOffset
      );
      place(translation, build);
      for (const i of lightIndices) lights[i].applyMatrix4(translation);
    },
    fitStructure(build: () => void) {
      const scale = grid.size / 3;
      place(new T.Matrix4().makeScale(scale, scale, scale), build);
    },
    material(name: string, options: any = {}) {
      if (mats.has(name)) return mats.get(name)!;
      const mat = new T.MeshStandardMaterial(options);
      mat.name = name;
      mats.set(name, mat);
      return mat;
    },
    canvasMat(
      name: string,
      w: number,
      h: number,
      draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
      options: any = {}
    ) {
      if (mats.has(name)) return mats.get(name)!;
      const el = document.createElement('canvas');
      el.width = w;
      el.height = h;
      draw(el.getContext('2d')!, w, h);
      const tex = new T.CanvasTexture(el);
      tex.colorSpace = T.SRGBColorSpace;
      const mat = api.material(name, { map: tex, ...options });
      return mat;
    },
    add(g: T.BufferGeometry, mat: MaterialRef, m: T.Matrix4, convex = false) {
      const material = typeof mat === 'string' ? mats.get(mat) : mat;
      if (!material) throw Error('Material ' + mat + ' is missing');
      parts.push({ g, mat: material, m: m.clone(), convex, kind: api.kind, shadow: api.cast });
      return g;
    },
    mesh(
      g: T.BufferGeometry,
      mat: MaterialRef,
      x = 0,
      y = 0,
      z = 0,
      rx = 0,
      ry = 0,
      rz = 0,
      sx = 1,
      sy = 1,
      sz = 1
    ) {
      return api.add(g, mat, transform(x, y, z, rx, ry, rz, sx, sy, sz));
    },
    box(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      mat: MaterialRef,
      rx = 0,
      ry = 0,
      rz = 0
    ) {
      return api.add(square, mat, transform(x, y, z, rx, ry, rz, w, h, d), true);
    },
    cyl(
      x: number,
      y: number,
      z: number,
      rt: number,
      rb: number,
      h: number,
      mat: MaterialRef,
      n = 12,
      rx = 0,
      ry = 0,
      rz = 0
    ) {
      return api.add(new T.CylinderGeometry(rt, rb, h, n), mat, transform(x, y, z, rx, ry, rz, 1, 1, 1), true);
    },
    ball(x: number, y: number, z: number, sx: number, sy: number, sz: number, mat: MaterialRef, n = 14) {
      if (!orb.has(n)) orb.set(n, new T.SphereGeometry(1, n, Math.max(4, Math.floor(n * 0.65))));
      return api.add(orb.get(n)!, mat, transform(x, y, z, 0, 0, 0, sx, sy, sz), true);
    },
    rod(p: V, q: V, r: number, mat: MaterialRef, r2 = r, n = 8) {
      const v = vec(...p),
        u = vec(...q).sub(v);
      const len = u.length();
      if (len < 0.0001) return;
      const m = new T.Matrix4().compose(
        v.addScaledVector(u, 0.5),
        new T.Quaternion().setFromUnitVectors(vec(0, 1, 0), u.normalize()),
        vec(1, 1, 1)
      );
      return api.add(new T.CylinderGeometry(r2, r, len, n), mat, m, true);
    },
    lathe(x: number, y: number, z: number, profile: number[][], mat: MaterialRef, n = 16) {
      return api.add(
        new T.LatheGeometry(
          profile.map(([r, h]) => new T.Vector2(r, h)),
          n
        ),
        mat,
        new T.Matrix4().makeTranslation(x, y, z),
        true
      );
    },
    torus(
      x: number,
      y: number,
      z: number,
      r: number,
      tube: number,
      mat: MaterialRef,
      rx = 0,
      ry = 0,
      rz = 0,
      arc = Math.PI * 2
    ) {
      const g = new T.TorusGeometry(r, tube, 6, Math.max(12, Math.ceil((32 * arc) / (Math.PI * 2))), arc);
      return api.add(g, mat, transform(x, y, z, rx, ry, rz, 1, 1, 1), Math.abs(arc - Math.PI * 2) < 0.00001);
    }
  };
  return api;
}
export type Builder = ReturnType<typeof makeBuilder>;
interface Stamp {
  x: number;
  y: number;
  w: number;
  h: number;
}
function makeAtlas(parts: Part[]) {
  const used = [
    ...new Set(
      parts
        .flatMap((p) => [p.mat.map?.image, p.cutMaterial?.map?.image, p.crossCut?.map?.image])
        .filter(Boolean) as HTMLCanvasElement[]
    )
  ];
  used.sort((a, b) => b.height - a.height);
  let size = 1024,
    scale = 1,
    placements = new Map<HTMLCanvasElement, Stamp>();
  for (;;) {
    placements = new Map();
    let x = 4,
      y = 12,
      row = 0,
      ok = true;
    for (const c of used) {
      const w = Math.max(2, Math.round(c.width * scale)),
        h = Math.max(2, Math.round(c.height * scale));
      if (x + w + 4 > size) {
        x = 4;
        y += row + 8;
        row = 0;
      }
      if (y + h + 4 > size || w + 8 > size) {
        ok = false;
        break;
      }
      placements.set(c, { x, y, w, h });
      x += w + 8;
      row = Math.max(row, h);
    }
    if (ok) break;
    if (size < 2048) {
      size *= 2;
    } else {
      scale *= 0.81;
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, size, size);
  for (const [c, { x, y, w, h }] of placements) {
    ctx.drawImage(c, x, y, w, h);
    ctx.drawImage(c, 0, 0, c.width, 1, x, y - 3, w, 3);
    ctx.drawImage(c, 0, c.height - 1, c.width, 1, x, y + h, w, 3);
    ctx.drawImage(c, 0, 0, 1, c.height, x - 3, y, 3, h);
    ctx.drawImage(c, c.width - 1, 0, 1, c.height, x + w, y, 3, h);
  }
  const tex = new T.CanvasTexture(canvas);
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.anisotropy = 4;
  return { tex, placements, size };
}
const interpolate = (a: Vertex, b: Vertex, t: number) => a.map((v, i) => v + (b[i] - v) * t);
function clip(poly: Vertex[], ax: number, bound: number, sign: number) {
  const out: Vertex[] = [];
  let a = poly[poly.length - 1],
    da = (a[ax] - bound) * sign;
  for (const b of poly) {
    const db = (b[ax] - bound) * sign;
    if (da * db < 0) {
      const hit = interpolate(a, b, da / (da - db));
      hit[ax] = bound;
      out.push(hit);
    }
    if (db >= 0) out.push(b);
    a = b;
    da = db;
  }
  return out;
}
type Bucket = {
  vertices: WeakMap<Vertex, number>;
  indices: number[];
  p: number[];
  n: number[];
  uv: number[];
  color: number[];
  fx: number[];
  twoSidedFaces: number[];
  kind: string;
  i: number;
};
type SectionGroup = { bin: Bucket; axis: number; faces: SectionFace[] };
type CutContact = { kind: string; u0: number; v0: number; u1: number; v1: number };
const seamFinishWidth = 0.012,
  independentSectionInset = 0.00085;

function sectionRecesses(parts: Part[], grid: RoomGrid) {
  const contacts = Array.from({ length: 3 }, () => grid.cuts.map(() => [] as CutContact[]));
  const bounds = new T.Box3();
  for (const { g, m, kind } of parts) {
    if (kind === 'hall') continue;
    if (!g.boundingBox) g.computeBoundingBox();
    bounds.copy(g.boundingBox!).applyMatrix4(m);
    for (let axis = 0; axis < 3; axis++) {
      const lo = bounds.min.getComponent(axis),
        hi = bounds.max.getComponent(axis),
        u = (axis + 1) % 3,
        v = (axis + 2) % 3;
      grid.cuts.forEach((at, n) => {
        if (lo <= at + 0.000001 && hi >= at - 0.000001)
          contacts[axis][n].push({
            kind,
            u0: bounds.min.getComponent(u),
            v0: bounds.min.getComponent(v),
            u1: bounds.max.getComponent(u),
            v1: bounds.max.getComponent(v)
          });
      });
    }
  }
  return contacts.map((axis) =>
    axis.map((plane) => {
      const neighbors = new Map<string, Set<string>>();
      const connect = (a: string, b: string) => {
        let list = neighbors.get(a);
        if (!list) {
          list = new Set();
          neighbors.set(a, list);
        }
        list.add(b);
      };
      plane.sort((a, b) => a.u0 - b.u0);
      for (let i = 0; i < plane.length; i++) {
        const a = plane[i];
        for (let j = i + 1; j < plane.length && plane[j].u0 < a.u1 - 0.000001; j++) {
          const b = plane[j];
          if (a.kind === b.kind || a.v0 >= b.v1 - 0.000001 || a.v1 <= b.v0 + 0.000001) continue;
          connect(a.kind, b.kind);
          connect(b.kind, a.kind);
        }
      }
      const depth = new Map<string, number>();
      const sorted = [...neighbors.keys()].sort((a, b) =>
        a === 'body'
          ? -1
          : b === 'body'
            ? 1
            : neighbors.get(b)!.size - neighbors.get(a)!.size || a.localeCompare(b)
      );
      for (const kind of sorted) {
        const used = new Set([...neighbors.get(kind)!].map((other) => depth.get(other)));
        let slot = 0;
        while (used.has(slot)) slot++;
        depth.set(kind, slot);
      }
      return depth;
    })
  );
}
export function bake(api: Builder, shader: T.ShaderMaterial, grid: RoomGrid = grids[3]) {
  const { tex, placements, size } = makeAtlas(api.parts);
  shader.uniforms.atlas.value = tex;
  const bins = new Map<string, Bucket>(),
    keyOrigins = new Map<string, T.Matrix4>();
  const cells: Cell[] = Array.from({ length: grid.size ** 3 }, (_, i) => {
    const h = vec(...grid.coordinates(i));
    return { home: h, coord: h.clone(), q: new T.Quaternion(), group: new T.Group(), id: i };
  });
  const root = new T.Group(),
    doors: T.Mesh[] = [],
    hall: T.Mesh[] = [],
    doorKeys: T.Mesh[] = [];
  for (const c of cells) root.add(c.group);
  const actualBounds = (low: number, high: number) => {
    if (high - low < 0.000005) return [grid.layerAt((low + high) / 2), grid.layerAt((low + high) / 2)];
    return [grid.layerAt(low + 0.000001), grid.layerAt(high - 0.000001)];
  };
  const recesses = sectionRecesses(api.parts, grid),
    sections = new Map<string, SectionGroup>();
  let triangles = 0,
    capCount = 0;
  function write(bin: Bucket, a: Vertex, b: Vertex, c: Vertex, twoSided: boolean) {
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = c[0] - a[0],
      vy = c[1] - a[1],
      vz = c[2] - a[2];
    const nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    if (nx * nx + ny * ny + nz * nz < 1e-22) return false;
    if (twoSided) bin.twoSidedFaces.push(bin.indices.length / 3);
    for (const s of [a, b, c]) {
      // Share the original vertex, including its normals, UVs and material. Cut faces keep their own vertices.
      const previous = bin.vertices.get(s);
      if (previous !== undefined) {
        bin.indices.push(previous);
        continue;
      }
      const index = bin.p.length / 3;
      bin.vertices.set(s, index);
      bin.indices.push(index);
      bin.p.push(s[0], s[1], s[2]);
      bin.n.push(s[3], s[4], s[5]);
      bin.uv.push(s[6], s[7]);
      bin.color.push(s[8], s[9], s[10]);
      bin.fx.push(s[11], s[12], s[13], s[14]);
    }
    triangles++;
    return true;
  }
  for (const part of api.parts) {
    const { g, mat, m, kind } = part;
    if (part.keyOrigin) keyOrigins.set(kind, new T.Matrix4().multiplyMatrices(m, part.keyOrigin));
    const pos = g.getAttribute('position');
    if (!pos) continue;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const nor = g.getAttribute('normal'),
      uv = g.getAttribute('uv'),
      col = g.getAttribute('color'),
      normalM = new T.Matrix3().getNormalMatrix(m);
    const im = mat.map?.image as HTMLCanvasElement,
      rect = placements.get(im);
    const spec =
      mat.userData.spec ??
      Math.min(0.8, (mat.metalness || 0) * 0.85 + Math.pow(1 - (mat.roughness ?? 1), 2) * 0.35);
    const isGlass = mat.userData.windowGlass === true;
    const em = mat.emissive || new T.Color(0),
      power = mat.emissiveIntensity ?? 1;
    const emission = isGlass ? 1.2 : Math.min(3.6, Math.max(em.r, em.g, em.b) * power + (mat.userData.glow || 0));
    const dye = mat.color || new T.Color(1, 1, 1);
    const rgb = [dye.r, dye.g, dye.b].map((value, i) =>
      Math.max(value, [em.r, em.g, em.b][i] * Math.min(1, power) * 0.72)
    );
    const bounds = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    const v = vec(),
      n = vec();
    const verts = Array.from({ length: pos.count }, (_, i) => {
      v.fromBufferAttribute(pos, i).applyMatrix4(m);
      n.fromBufferAttribute(nor, i).applyNormalMatrix(normalM);
      const u = uv?.getX(i) || 0,
        w = uv?.getY(i) || 0;
      const entry = [
        v.x,
        v.y,
        v.z,
        n.x,
        n.y,
        n.z,
        rect ? (rect.x + 0.5 + u * (rect.w - 1)) / size : 2 / size,
        rect ? 1 - (rect.y + 0.5 + (1 - w) * (rect.h - 1)) / size : 1 - 2 / size,
        rgb[0] * (col ? col.getX(i) : 1),
        rgb[1] * (col ? col.getY(i) : 1),
        rgb[2] * (col ? col.getZ(i) : 1),
        emission,
        spec,
        part.shadow,
        mat.userData.observingSky ? -3 : isGlass ? (mat.userData.roofGlazing ? -2 : -1) : mat.userData.fire ? 1 : 0
      ];
      for (let k = 0; k < 3; k++) {
        bounds[k] = Math.min(bounds[k], entry[k]);
        bounds[k + 3] = Math.max(bounds[k + 3], entry[k]);
      }
      return entry;
    });
    function append(i: number, a: Vertex, b: Vertex, c: Vertex, cutAxis: number) {
      const key = kind + '_' + i;
      let bin = bins.get(key);
      if (!bin) {
        bin = {
          vertices: new WeakMap(),
          indices: [],
          p: [],
          n: [],
          uv: [],
          color: [],
          fx: [],
          twoSidedFaces: [],
          kind,
          i
        };
        bins.set(key, bin);
      }
      let axis = cutAxis;
      if (axis < 0)
        for (let k = 0; k < 3; k++) {
          if (Math.abs(a[k] - b[k]) < 1e-8 && Math.abs(a[k] - c[k]) < 1e-8 && grid.onCut(a[k], seamFinishWidth)) {
            axis = k;
            break;
          }
        }
      const twoSided = cutAxis < 0 && mat.side === T.DoubleSide;
      if (axis < 0) {
        write(bin, a, b, c, twoSided);
        return;
      }
      const u = (axis + 1) % 3,
        v = (axis + 2) % 3,
        area = (b[u] - a[u]) * (c[v] - a[v]) - (b[v] - a[v]) * (c[u] - a[u]);
      if (Math.abs(area) < 1e-11) return;
      const sectionKey = key + '/' + axis + '/' + Math.fround(a[axis]) + '/' + Math.sign(area);
      let group = sections.get(sectionKey);
      if (!group) {
        group = { bin, axis, faces: [] };
        sections.set(sectionKey, group);
      }
      group.faces.push({ vertices: [a, b, c], skin: cutAxis < 0, twoSided });
    }
    const xr = actualBounds(bounds[0], bounds[3]),
      yr = actualBounds(bounds[1], bounds[4]),
      zr = actualBounds(bounds[2], bounds[5]);
    const single = xr[0] === xr[1] && yr[0] === yr[1] && zr[0] === zr[1] ? grid.index(xr[0], yr[0], zr[0]) : -1;
    const partRanges = [xr, yr, zr];
    function dispatch(a: Vertex, b: Vertex, c: Vertex, forcedAxis = -1, forcedCell = 0) {
      if (single >= 0) {
        append(single, a, b, c, forcedAxis);
        return;
      }
      const ranges = partRanges.map((range, k) => {
        if (k === forcedAxis) return [forcedCell, forcedCell];
        if (range[0] === range[1]) return range;
        return actualBounds(Math.min(a[k], b[k], c[k]), Math.max(a[k], b[k], c[k]));
      });
      const [xs, ys, zs] = ranges;
      if (xs[0] === xs[1] && ys[0] === ys[1] && zs[0] === zs[1]) {
        append(grid.index(xs[0], ys[0], zs[0]), a, b, c, forcedAxis);
        return;
      }
      for (let x = xs[0]; x <= xs[1]; x++)
        for (let y = ys[0]; y <= ys[1]; y++)
          for (let z = zs[0]; z <= zs[1]; z++) {
            const ids = [x, y, z];
            let poly = [a, b, c];
            for (let k = 0; k < 3 && poly.length; k++) {
              if (ranges[k][0] === ranges[k][1]) continue;
              if (ids[k] > -grid.radius) poly = clip(poly, k, (ids[k] - 0.5) * grid.cellWidth, 1);
              if (poly.length && ids[k] < grid.radius) poly = clip(poly, k, (ids[k] + 0.5) * grid.cellWidth, -1);
            }
            for (let j = 1; j < poly.length - 1; j++)
              append(grid.index(x, y, z), poly[0], poly[j], poly[j + 1], forcedAxis);
          }
    }
    const count = g.index?.count || pos.count,
      idx = g.index?.array;
    const planes: { section: SectionPlane; boundary: number; outward: number }[] = [];
    const interior: SectionPlane[] = [];
    if (
      part.convex &&
      single < 0 &&
      kind !== 'hall' &&
      Math.min(bounds[3] - bounds[0], bounds[4] - bounds[1], bounds[5] - bounds[2]) > 0.000001
    ) {
      for (let ax = 0; ax < 3; ax++)
        grid.cuts.forEach((d, n) => {
          if (bounds[ax] >= d - 0.0000003 || bounds[ax + 3] <= d + 0.0000003) return;
          const inset = (recesses[ax][n].get(kind) ?? 0) * independentSectionInset;
          if (!inset) {
            planes.push({ section: new SectionPlane(ax, d), boundary: d, outward: 0 });
            return;
          }
          interior.push(new SectionPlane(ax, d));
          for (const outward of [1, -1]) {
            const available = outward > 0 ? d - bounds[ax] : bounds[ax + 3] - d;
            const at = d - outward * Math.min(inset, available * 0.38);
            planes.push({ section: new SectionPlane(ax, at), boundary: d, outward });
          }
        });
    }
    for (let k = 0; k < count; k += 3) {
      const a = verts[idx ? idx[k] : k],
        b = verts[idx ? idx[k + 1] : k + 1],
        c = verts[idx ? idx[k + 2] : k + 2];
      let onCut = false;
      for (const plane of interior) if (plane.coplanar(a, b, c)) onCut = true;
      for (const { section, outward } of planes) if (section.cut(a, b, c) && !outward) onCut = true;
      if (!onCut) dispatch(a, b, c);
    }
    if (planes.length && g instanceof T.LatheGeometry) {
      const { points, segments } = g.parameters,
        rows = points.length,
        last = rows - 1;
      const rim = (i: number, row: number) => verts[i * rows + row];
      const addEnd = (a: Vertex, b: Vertex, c: Vertex) => {
        for (const { section } of planes) section.cut(a, b, c);
      };
      if (Math.abs(points[0].y - points[last].y) < 0.0000002) {
        if (Math.abs(points[0].x - points[last].x) > 0.0000002)
          for (let i = 0; i < segments; i++) {
            addEnd(rim(i, 0), rim(i + 1, 0), rim(i + 1, last));
            addEnd(rim(i, 0), rim(i + 1, last), rim(i, last));
          }
      } else
        for (const row of [0, last]) {
          if (Math.abs(points[row].x) > 0.0000002)
            for (let i = 1; i < segments - 1; i++) addEnd(rim(0, row), rim(i, row), rim(i + 1, row));
        }
    }
    for (const { section: plane, boundary, outward: side } of planes) {
      const { axis, at, u, v } = plane;
      const finish = part.grainAxis === axis ? part.crossCut || part.cutMaterial : part.cutMaterial;
      const cutRect = finish?.map ? placements.get(finish.map.image as HTMLCanvasElement) : undefined;
      const capVertex = (point: [number, number], outward: number): Vertex => {
        const r = verts[0].slice();
        r[axis] = at;
        r[u] = point[0];
        r[v] = point[1];
        r[3] = r[4] = r[5] = 0;
        r[3 + axis] = outward;
        r[6] = 2 / size;
        r[7] = 1 - 2 / size;
        if (finish) {
          if (cutRect) {
            let su = (point[0] - bounds[u]) / Math.max(0.001, bounds[u + 3] - bounds[u]);
            let sv = (point[1] - bounds[v]) / Math.max(0.001, bounds[v + 3] - bounds[v]);
            if (part.grainAxis === v) [su, sv] = [sv, su];
            r[6] = (cutRect.x + 0.5 + su * (cutRect.w - 1)) / size;
            r[7] = 1 - (cutRect.y + 0.5 + (1 - sv) * (cutRect.h - 1)) / size;
          }
          r[8] = finish.color.r;
          r[9] = finish.color.g;
          r[10] = finish.color.b;
          r[12] = finish.userData.spec ?? 0.09;
        } else {
          r[8] = Math.max(0.055, Math.min(0.42, r[8] * 0.68 + 0.06));
          r[9] = Math.max(0.029, Math.min(0.24, r[9] * 0.57 + 0.027));
          r[10] = Math.max(0.018, Math.min(0.13, r[10] * 0.52 + 0.013));
        }
        r[11] = 0;
        r[14] = -0.25;
        return r;
      };
      plane.forEachFace((a, b, c, outward) => {
        const cell = grid.layerAt(boundary - outward * grid.halfCell);
        dispatch(capVertex(a, outward), capVertex(b, outward), capVertex(c, outward), axis, cell);
      }, side);
    }
  }
  for (const { bin, axis, faces } of sections.values())
    partitionSection(faces, axis, (face, a, b, c) => {
      if (write(bin, a, b, c, face.twoSided) && !face.skin) capCount++;
    });
  let draws = 0;
  for (const bin of bins.values()) {
    if (!bin.p.length) continue;
    draws++;
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(bin.p, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(bin.n, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(bin.uv, 2));
    geo.setAttribute('tint', new T.Float32BufferAttribute(bin.color, 3));
    geo.setAttribute('response', new T.Float32BufferAttribute(bin.fx, 4));
    geo.setIndex(bin.indices);
    geo.computeBoundingSphere();
    const mesh = new T.Mesh(geo, shader);
    mesh.userData.cell = bin.i;
    mesh.userData.role = bin.kind;
    if (bin.twoSidedFaces.length) {
      const sides = new Uint8Array(bin.indices.length / 3);
      for (const face of bin.twoSidedFaces) sides[face] = 1;
      mesh.userData.twoSidedFaces = sides;
    }
    if (keyOrigins.has(bin.kind)) mesh.userData.keyFrame = keyOrigins.get(bin.kind);
    if (bin.kind === arrivalKeyRole) {
      mesh.visible = false;
      mesh.matrixAutoUpdate = false;
    }
    if (bin.kind === 'hall') {
      hall.push(mesh);
      mesh.visible = false;
    }
    if (bin.kind === 'leaf') doors.push(mesh);
    if (bin.kind === doorKeyRole) {
      doorKeys.push(mesh);
      mesh.visible = false;
      mesh.matrixAutoUpdate = false;
    }
    cells[bin.i].group.add(mesh);
  }
  api.parts.length = 0;
  return { root, cells, doors, hall, doorKeys, triangles, capCount, grid, atlas: size, draws };
}
