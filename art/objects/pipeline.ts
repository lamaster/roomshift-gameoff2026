import * as T from 'three';
import type { Builder } from '../../src/geometry';
import type { HouseObject, XYZ } from '../../src/objects/types';

const tau = 2 * Math.PI;
const supply = -0.29,
  receiver = -0.073,
  sleeveStart = -0.607,
  trunkY = 0.655,
  tubeZ = -0.105;
const plantRoot: XYZ = [0.626, 0.355, 0.105],
  flowerCenter: XYZ = [0.666, 0.879, 0.149];
const spout: XYZ = [0.39, 0.76, 0.087],
  dripBase: XYZ = [supply, trunkY - 0.031, tubeZ];
const petals = 6,
  potX = 0.589,
  potZ = 0.112;
function materialSet(a: Builder) {
  a.material('glasshouseCopper', { color: '#ae765a', metalness: 0.55, roughness: 0.4 }).userData.spec = 0.57;
  a.material('glasshouseNipple', { color: '#916051', metalness: 0.46, roughness: 0.48 }).userData.spec = 0.46;
  a.material('glasshouseCopperRim', { color: '#cdb085', metalness: 0.61, roughness: 0.35 }).userData.spec = 0.68;
  a.material('glasshouseFlow', {
    color: '#abc4d2',
    roughness: 0.21,
    metalness: 0.27,
    emissive: '#86abc2',
    emissiveIntensity: 0.49
  }).userData.spec = 0.65;
  a.material('glasshouseFoam', {
    color: '#e4e1cd',
    roughness: 0.23,
    emissive: '#c0cfcb',
    emissiveIntensity: 0.33
  }).userData.spec = 0.61;
  a.material('glasshouseGland', { color: '#924a43', roughness: 0.42, metalness: 0.32 }).userData.spec = 0.44;
  a.material('glasshouseWetEarth', { color: '#41332c', roughness: 0.41 }).userData.spec = 0.27;
  a.material('glasshousePetal', { color: '#fff2df', roughness: 0.62, side: T.DoubleSide }).userData.spec = 0.22;
  a.material('glasshouseLeaf', { color: '#d7b5b7', roughness: 0.58, side: T.DoubleSide }).userData.spec = 0.21;
  a.material('glasshousePistil', { color: '#e6b34f', roughness: 0.4 }).userData.spec = 0.31;
  a.material('glasshouseAnther', { color: '#453548', roughness: 0.69 });
}
function pathTube(a: Builder, coords: XYZ[], radius: number, mat: string) {
  const p = coords.map((q) => new T.Vector3(...q)),
    curve = new T.CurvePath<T.Vector3>();
  let last = p[0];
  for (let i = 1; i < p.length - 1; i++) {
    const u = p[i],
      v = p[i + 1],
      back = last.clone().sub(u),
      front = v.clone().sub(u);
    const inset = Math.min(back.length() * 0.38, front.length() * 0.38, Math.max(radius * 2.25, 0.048));
    const left = u.clone().addScaledVector(back.normalize(), inset),
      right = u.clone().addScaledVector(front.normalize(), inset);
    curve.add(new T.LineCurve3(last, left));
    curve.add(new T.QuadraticBezierCurve3(left, u, right));
    last = right;
  }
  curve.add(new T.LineCurve3(last, p[p.length - 1]));
  a.add(new T.TubeGeometry(curve, Math.max(12, coords.length * 4), radius, 10, false), mat, new T.Matrix4());
}
function turned(a: Builder, at: XYZ, to: XYZ, profile: number[][], material: string, count = 20) {
  const g = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    count
  );
  const rotation = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...to).normalize());
  const m = new T.Matrix4().compose(new T.Vector3(...at), rotation, new T.Vector3(1, 1, 1));
  a.add(g, material, m, true);
}
function xPipe(a: Builder, start: number, end: number, r: number) {
  const l = end - start,
    h = 0.013;
  turned(
    a,
    [start, trunkY, tubeZ],
    [1, 0, 0],
    [
      [r - h, 0],
      [r, 0],
      [r, l],
      [r - h, l],
      [r - h, 0]
    ],
    'glasshouseCopper'
  );
  const x = end < 0 ? end : start;
  turned(
    a,
    [x - 0.009, trunkY, tubeZ],
    [1, 0, 0],
    [
      [r - h, 0],
      [r + 0.007, 0],
      [r + 0.009, 0.013],
      [r + 0.002, 0.021],
      [r - h, 0.021]
    ],
    'glasshouseCopperRim'
  );
}
function circleHardware(a: Builder, x: number, at: number, z: number, r: number) {
  a.torus(x, at, z, r, 0.01, 'glasshouseCopperRim', Math.PI / 2);
}
function supplyLine(a: Builder) {
  pathTube(
    a,
    [
      [-0.425, -0.944, -2.562],
      [-0.186, -0.944, -2.47],
      [-0.13, -1.035, -2.284],
      [-0.13, -1.035, -1.77],
      [-0.841, -1.035, -1.24],
      [-0.841, -1.035, -0.105],
      [-0.841, 0.623, -0.105],
      [-0.787, trunkY, tubeZ],
      [-0.757, trunkY, tubeZ]
    ],
    0.052,
    'glasshouseCopper'
  );
  for (const y of [-0.94, -0.72, -0.23, 0.29, 0.47]) {
    a.cyl(-0.841, y, tubeZ, 0.074, 0.072, 0.035, 'glasshouseNipple', 13);
    circleHardware(a, -0.841, y + 0.018, tubeZ, 0.065);
  }
  for (const z of [-1.13, -0.39]) {
    a.box(-0.84, -1.126, z, 0.214, 0.068, 0.106, 'gardenIron');
    a.torus(-0.841, -1.035, z, 0.055, 0.015, 'gardenBrass');
  }
}
function flowerPot(a: Builder) {
  const x = potX,
    z = potZ;
  a.lathe(
    x,
    -0.138,
    z,
    [
      [0.23, 0],
      [0.269, 0.009],
      [0.283, 0.04],
      [0.301, 0.084],
      [0.312, 0.105],
      [0.304, 0.124],
      [0.281, 0.124],
      [0.263, 0.076],
      [0.078, 0.056],
      [0, 0.056]
    ],
    'gardenTerra',
    28
  );
  a.lathe(
    x,
    -0.01,
    z,
    [
      [0.127, 0],
      [0.157, 0],
      [0.17, 0.025],
      [0.165, 0.053],
      [0.183, 0.079],
      [0.228, 0.253],
      [0.252, 0.271],
      [0.259, 0.297],
      [0.258, 0.345],
      [0.245, 0.367],
      [0.221, 0.367],
      [0.213, 0.326],
      [0.161, 0.088],
      [0.13, 0.05],
      [0.127, 0]
    ],
    'gardenTerra',
    28
  );
  a.torus(x, 0.286, z, 0.255, 0.011, 'gardenPotLip', Math.PI / 2);
  a.torus(x, 0.34, z, 0.249, 0.008, 'gardenPotLip', Math.PI / 2);
  for (let i = 0; i < 12; i++) {
    const t = (i * tau) / 12;
    a.rod(
      [x + Math.cos(t) * 0.181, 0.079, z + Math.sin(t) * 0.181],
      [x + Math.cos(t) * 0.222, 0.248, z + Math.sin(t) * 0.222],
      0.005,
      'gardenPotLip',
      0.008,
      5
    );
  }
  a.cyl(x, 0.313, z, 0.227, 0.203, 0.03, 'gardenSoil', 26);
}
function planterStand(a: Builder) {
  const x = potX,
    z = potZ;
  a.torus(x, -0.118, z, 0.243, 0.035, 'gardenIron', Math.PI / 2);
  for (let i = 0; i < 3; i++) {
    const az = (i * tau) / 3 + 0.42,
      dx = Math.cos(az),
      dz = Math.sin(az);
    const around = (r: number, h: number): XYZ => [x + dx * r, h, z + dz * r];
    pathTube(
      a,
      [
        around(0.249, -0.123),
        around(0.196, -0.19),
        around(0.099, -0.324),
        around(0.102, -0.548),
        around(0.227, -0.847),
        around(0.292, -1.091)
      ],
      0.026,
      'gardenIron'
    );
    a.ball(...around(0.29, -1.115), 0.058, 0.046, 0.059, 'gardenBronze', 10);
    pathTube(
      a,
      [
        around(0.19, -0.201),
        around(0.255, -0.22),
        around(0.271, -0.266),
        around(0.246, -0.318),
        around(0.16, -0.323)
      ],
      0.015,
      'gardenBrass'
    );
  }
  a.torus(x, -0.342, z, 0.102, 0.02, 'gardenPatina', Math.PI / 2);
  a.torus(x, -0.823, z, 0.205, 0.015, 'gardenPatina', Math.PI / 2);
}
function overflowBowl(a: Builder) {
  const x = -0.163,
    z = tubeZ;
  a.lathe(
    x,
    -0.022,
    z,
    [
      [0, 0],
      [0.092, 0],
      [0.101, 0.013],
      [0.068, 0.043],
      [0.115, 0.066],
      [0.195, 0.102],
      [0.218, 0.147],
      [0.215, 0.164],
      [0.202, 0.164],
      [0.188, 0.129],
      [0.105, 0.086],
      [0.047, 0.075],
      [0, 0.075]
    ],
    'gardenBronze',
    24
  );
  a.torus(x, 0.142, z, 0.211, 0.012, 'glasshouseCopperRim', Math.PI / 2);
  a.cyl(x, 0.093, z, 0.151, 0.14, 0.008, 'gardenWater', 22);
  pathTube(
    a,
    [
      [x, 0.014, z],
      [x, -0.12, z],
      [x, -0.152, -0.31],
      [-0.7, -0.152, -0.31],
      [-0.841, -0.102, -0.105]
    ],
    0.02,
    'gardenBronze'
  );
  for (const s of [-1, 1]) {
    a.rod([-0.827, -0.238, tubeZ], [x + s * 0.092, 0.021, z + 0.033 * s], 0.016, 'gardenIron', 0.021, 8);
  }
}
function pipeWork(a: Builder) {
  xPipe(a, -0.775, supply, 0.057);
  xPipe(a, receiver, 0.25, 0.061);
  pathTube(
    a,
    [
      [0.246, trunkY, tubeZ],
      [0.299, trunkY, tubeZ],
      [0.355, 0.716, -0.101],
      [0.355, 0.855, -0.085],
      [0.393, 0.905, -0.018],
      [0.391, 0.899, 0.047],
      [0.391, 0.854, 0.087],
      [0.39, 0.786, 0.087]
    ],
    0.045,
    'glasshouseCopper'
  );
  turned(
    a,
    [spout[0], spout[1] + 0.027, spout[2]],
    [0, -1, 0],
    [
      [0.032, 0],
      [0.059, 0],
      [0.055, 0.029],
      [0.043, 0.036],
      [0.033, 0.036],
      [0.032, 0]
    ],
    'glasshouseCopperRim',
    18
  );
  for (const x of [-0.774, 0.194]) {
    turned(
      a,
      [x, trunkY, tubeZ],
      [1, 0, 0],
      [
        [0.059, 0],
        [0.079, 0],
        [0.08, 0.023],
        [0.062, 0.034]
      ],
      'glasshouseNipple',
      16
    );
  }
  pathTube(
    a,
    [
      [0.17, trunkY - 0.064, tubeZ],
      [0.17, 0.484, tubeZ],
      [0.2, 0.429, tubeZ],
      [0.49, 0.273, tubeZ],
      [0.546, 0.216, -0.078]
    ],
    0.015,
    'gardenIron'
  );
}
function slidingSleeve(a: Builder) {
  const x = sleeveStart,
    r = 0.108;
  turned(
    a,
    [x, trunkY, tubeZ],
    [1, 0, 0],
    [
      [0.065, -0.214],
      [0.109, -0.214],
      [0.114, -0.198],
      [0.109, -0.178],
      [0.093, -0.165],
      [0.093, -0.13],
      [r, -0.111],
      [r, 0.102],
      [0.096, 0.119],
      [0.097, 0.155],
      [0.113, 0.171],
      [0.12, 0.195],
      [0.113, 0.215],
      [0.066, 0.215],
      [0.066, -0.214]
    ],
    'glasshouseCopperRim',
    24
  );
  turned(
    a,
    [x, trunkY, tubeZ],
    [1, 0, 0],
    [
      [r, -0.103],
      [0.111, -0.099],
      [0.111, 0.096],
      [r, 0.103]
    ],
    'glasshouseGland',
    22
  );
  for (let j = 0; j < 14; j++) {
    const t = (tau * j) / 14,
      co = Math.cos(t),
      si = Math.sin(t);
    a.rod(
      [x - 0.097, trunkY + 0.111 * co, tubeZ + 0.111 * si],
      [x + 0.092, trunkY + 0.111 * co, tubeZ + 0.111 * si],
      0.008,
      'glasshouseNipple',
      0.008,
      6
    );
  }
}
function sheet(
  a: Builder,
  rows: number,
  cols: number,
  material: string,
  evaluate: (u: number, v: number) => [T.Vector3, T.Color]
) {
  const positions: number[] = [],
    colors: number[] = [],
    tex: number[] = [],
    indices: number[] = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const u = j / rows,
        v = (2 * i) / cols - 1,
        [pos, col] = evaluate(u, v);
      positions.push(pos.x, pos.y, pos.z);
      colors.push(col.r, col.g, col.b);
      tex.push((v + 1) / 2, u);
      if (i < cols && j < rows) {
        const at = j * (cols + 1) + i,
          down = at + cols + 1;
        indices.push(at, down, at + 1, at + 1, down, down + 1);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(tex, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  a.add(g, material, new T.Matrix4());
}
function lanceLeaf(a: Builder, base: XYZ, tip: XYZ, width: number, vein: string) {
  const start = new T.Vector3(...base),
    delta = new T.Vector3(...tip).sub(start),
    side = new T.Vector3(delta.z, 0, -delta.x).normalize();
  const deep = new T.Color('#574650'),
    lit = new T.Color('#ab8583');
  sheet(a, 7, 4, 'glasshouseLeaf', (u, v) => {
    const spread = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.81);
    const lift = spread * 0.047 + 0.016 * Math.sin(u * Math.PI * 2);
    const pos = start
      .clone()
      .addScaledVector(delta, u)
      .addScaledVector(side, width * spread * v);
    pos.y += lift + spread * 0.025 * (1 - Math.abs(v));
    const c = deep.clone().lerp(lit, 0.46 + 0.29 * (1 - Math.abs(v)) + 0.14 * u);
    return [pos, c];
  });
  const mid = start.clone().lerp(new T.Vector3(...tip), 0.5);
  mid.y += 0.071;
  pathTube(a, [base, mid.toArray(), tip], 0.004, vein);
}
function flowerStem(a: Builder) {
  const start = plantRoot,
    head = flowerCenter;
  pathTube(
    a,
    [start, [0.63, 0.455, 0.101], [0.593, 0.578, 0.086], [0.618, 0.73, 0.119], head],
    0.012,
    'gardenStalk'
  );
  pathTube(
    a,
    [
      [0.604, 0.563, 0.091],
      [0.733, 0.637, 0.053],
      [0.793, 0.748, 0.025],
      [0.787, 0.799, 0.037]
    ],
    0.007,
    'gardenStalk'
  );
  a.ball(0.786, 0.808, 0.039, 0.032, 0.055, 0.034, 'gardenRachis', 10);
  const leaves: [XYZ, XYZ, number][] = [
    [[0.627, 0.41, 0.1], [0.421, 0.421, 0.236], 0.066],
    [[0.608, 0.468, 0.093], [0.897, 0.526, 0.137], 0.052],
    [[0.597, 0.593, 0.089], [0.452, 0.665, -0.012], 0.042],
    [[0.621, 0.717, 0.112], [0.747, 0.761, 0.211], 0.027]
  ];
  for (const [root, tip, r] of leaves) lanceLeaf(a, root, tip, r, 'gardenStalk');
  const heart = new T.Vector3(...head);
  const face = new T.Vector3(0.04, 0.56, 0.83).normalize(),
    dirX = new T.Vector3(1, 0, -0.048).normalize(),
    dirY = face.clone().cross(dirX).normalize();
  const pod = heart.clone().addScaledVector(face, -0.012);
  a.ball(...pod.toArray(), 0.045, 0.04, 0.037, 'gardenRachis', 10);
  const disk = heart.clone().addScaledVector(face, 0.015);
  a.ball(...disk.toArray(), 0.05, 0.041, 0.044, 'glasshouseAnther', 12);
  for (let i = 0; i < 13; i++) {
    const ang = (tau * i) / 13,
      side = dirX.clone().multiplyScalar(Math.cos(ang)).addScaledVector(dirY, Math.sin(ang));
    const root = heart.clone().addScaledVector(side, 0.032),
      tip = heart
        .clone()
        .addScaledVector(side, 0.061)
        .addScaledVector(face, 0.048 + 0.007 * Math.sin(3 * ang));
    a.rod(root.toArray(), tip.toArray(), 0.0033, 'glasshousePistil', 0.003, 6);
    a.ball(...tip.toArray(), 0.008, 0.009, 0.01, 'glasshousePistil', 7);
  }
}
const head = new T.Vector3(...flowerCenter),
  axisFace = new T.Vector3(0.04, 0.56, 0.83).normalize(),
  petalX = new T.Vector3(1, 0, -0.048).normalize(),
  petalY = axisFace.clone().cross(petalX).normalize();
const petalAxes: XYZ[] = [];
for (let i = 0; i < petals; i++) {
  const phi = (i * tau) / petals + 0.18;
  petalAxes.push(
    petalX.clone().multiplyScalar(-Math.sin(phi)).addScaledVector(petalY, Math.cos(phi)).normalize().toArray()
  );
}
function flowerPetal(a: Builder, index: number) {
  const angle = (tau * index) / petals + 0.18,
    radial = petalX.clone().multiplyScalar(Math.cos(angle)).addScaledVector(petalY, Math.sin(angle)),
    cross = new T.Vector3(...petalAxes[index]);
  const basal = new T.Color('#672f40'),
    edge = new T.Color(index % 2 ? '#e47879' : '#f29a8a'),
    main = new T.Color(index % 2 ? '#c85a66' : '#d66967');
  const length = index % 2 ? 0.17 : 0.197;
  sheet(a, 9, 8, 'glasshousePetal', (u, v) => {
    const envelope = Math.pow(Math.max(0.002, Math.sin(Math.PI * Math.pow(u, 1.34))), 0.63);
    const width = 0.11 * envelope * (index % 2 ? 0.86 : 1);
    const r = 0.022 + length * u + (Math.cos(v * Math.PI) * 0.004 + 0.004 * Math.cos(v * 13 + u * 2.6)) * u * u;
    const arch =
      0.01 + 0.082 * u - 0.064 * u * u + 0.027 * envelope * v * v + 0.008 * Math.cos(v * 10 + u * 3.5) * u * u;
    const pos = head
      .clone()
      .addScaledVector(radial, r)
      .addScaledVector(cross, width * v)
      .addScaledVector(axisFace, arch);
    const pigment = basal
      .clone()
      .lerp(main, Math.min(1, u * 2.65))
      .lerp(edge, 0.6 * u * u + 0.15 * Math.abs(v));
    pigment.multiplyScalar(0.91 + 0.09 * Math.sin(v * 16 + u * 0.7));
    return [pos, pigment];
  });
}

function waterJet(a: Builder) {
  const wall: T.Vector3[] = [],
    color: number[] = [],
    indices: number[] = [],
    rings = 18,
    sides = 12;
  const moon = new T.Color('#e2ece6'),
    shadow = new T.Color('#526c7e'),
    edge = new T.Color('#a6c5cc');
  for (let j = 0; j <= rings; j++) {
    const u = j / rings,
      r = (0.028 - 0.015 * Math.sqrt(u)) * (1 + 0.072 * Math.sin(u * 26));
    const x = spout[0] + 0.028 * u * u,
      y = spout[1] - 0.435 * u,
      z = spout[2] + 0.045 * u * u;
    for (let i = 0; i < sides; i++) {
      const t = (i * tau) / sides + u * 0.57,
        co = Math.cos(t),
        si = Math.sin(t);
      wall.push(new T.Vector3(x + r * co, y, z + r * si));
      const reflection = Math.pow(0.5 + 0.5 * Math.cos(t * 3.0 - u * 4.2), 2);
      const tint = shadow.clone().lerp(edge, 0.2 + 0.78 * reflection);
      tint.lerp(moon, 0.51 * Math.pow(Math.max(0, si), 4));
      color.push(tint.r, tint.g, tint.b);
      if (j < rings) {
        const at = j * sides + i,
          next = j * sides + ((i + 1) % sides),
          down = at + sides;
        indices.push(at, next, down, next, next + sides, down);
      }
    }
  }
  const g = new T.BufferGeometry().setFromPoints(wall);
  g.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  a.add(g, 'glasshouseFlow', new T.Matrix4());
}

const root = new T.Vector3(...plantRoot),
  matrix = new T.Matrix4(),
  plant = new T.Matrix4(),
  twist = new T.Matrix4(),
  translate = new T.Matrix4(),
  axisX = new T.Vector3(1, 0, 0),
  axis = new T.Vector3();
function pivot(m: T.Matrix4, where: T.Vector3, direction: T.Vector3, angle: number) {
  m.makeTranslation(where.x, where.y, where.z)
    .multiply(twist.makeRotationAxis(direction, angle))
    .multiply(translate.makeTranslation(-where.x, -where.y, -where.z));
  return m;
}
export const pipeline: HouseObject = {
  id: 'pipeline',
  room: 'garden',
  name: ['Полив цветка', 'Water the bloom'],
  goal: [
    'Сдвиньте широкую муфту на щель в трубе, чтобы полить цветок.',
    'Slide the brass sleeve over the gap to water the flower.'
  ],
  success: ['Вода дошла до горшка. Цветок поднялся.', 'Water reaches the pot. The bloom lifts its head.'],
  origin: [1.2, -3.64, 1.2],
  eye: [0.14, 1.1, 2.05],
  look: [0.014, 0.435, 0],
  width: 2.38,
  height: 1.56,
  voice: 'water',
  controls: [
    {
      id: 'sleeve',
      label: ['Муфта на трубе', 'Pipe sleeve'],
      point: [sleeveStart, trunkY + 0.03, tubeZ + 0.089],
      min: 0,
      max: 2,
      start: 0,
      goal: 2,
      step: 0.19,
      axis: [1, 0, 0],
      voice: 'metal',
      radius: 0.159
    }
  ],
  build({ a, part }) {
    materialSet(a);
    part('support', () => {
      supplyLine(a);
      planterStand(a);
    });
    part('base', () => {
      pipeWork(a);
      overflowBowl(a);
      flowerPot(a);
    });
    part('sleeve', () => slidingSleeve(a));
    part('plant', () => flowerStem(a));
    for (let i = 0; i < petals; i++) part('petal' + i, () => flowerPetal(a, i));
    part('leak', () => {
      pathTube(
        a,
        [
          dripBase,
          [-0.265, 0.613, tubeZ],
          [-0.225, 0.556, tubeZ],
          [-0.193, 0.434, tubeZ],
          [-0.165, 0.266, tubeZ],
          [-0.144, 0.105, tubeZ]
        ],
        0.012,
        'glasshouseFlow'
      );
      pathTube(
        a,
        [
          [-0.282, 0.627, tubeZ + 0.006],
          [-0.238, 0.565, tubeZ + 0.007],
          [-0.208, 0.456, tubeZ + 0.008]
        ],
        0.0037,
        'glasshouseFoam'
      );
    });
    part('inlet', () => {
      waterJet(a);
      pathTube(
        a,
        [
          [0.408, 0.746, 0.1],
          [0.405, 0.708, 0.101],
          [0.407, 0.665, 0.101],
          [0.405, 0.631, 0.105]
        ],
        0.0031,
        'glasshouseFoam'
      );
    });
    part('wet', () => a.ball(0.442, 0.329, 0.134, 0.069, 0.006, 0.057, 'glasshouseWetEarth', 12));
    for (let i = 0; i < 2; i++) {
      part('drip' + i, () => a.ball(0.405, 0.512, 0.102, 0.008, 0.016, 0.008, 'glasshouseFoam', 8));
      part('ripple' + i, () => a.torus(-0.144, 0.1, tubeZ, 0.09, 0.004, 'glasshouseFlow', Math.PI / 2));
    }
  },
  pose(p) {
    const flow = p.done,
      opened = Math.max(0, Math.min(1, (flow - 0.24) / 0.76));
    const outfall = Math.max(0, Math.min(0.076, sleeveStart + 0.215 + 0.19 * p.shown('sleeve') - supply));
    p.visible('leak', flow < 0.27);
    p.shift('leak', outfall, 0, 0);
    p.visible('inlet', flow > 0.015);
    p.scale('inlet', spout, [1, Math.min(1, flow / 0.3), 1]);
    p.visible('wet', flow > 0.21);
    p.scale('wet', [0.442, 0.329, 0.134], [0.18 + 0.84 * opened, 1, 0.18 + 0.84 * opened]);
    for (let i = 0; i < 2; i++) {
      const t = (p.time * 2.18 + i * 0.48) % 1;
      p.visible('drip' + i, flow > 0.33);
      p.shift('drip' + i, -0.01 + 0.014 * t, 0.19 - 0.374 * t, 0.021 * t);
      const r = (p.time * 0.85 + i * 0.5) % 1;
      const spread = 0.34 + 0.94 * r;
      matrix.makeScale(spread, 1, spread).setPosition(-0.144 * (1 - spread) + outfall, 0, tubeZ * (1 - spread));
      p.visible('ripple' + i, flow < 0.23 && r < 0.92);
      p.matrix('ripple' + i, matrix);
    }
    const droop = (1 - opened) * 0.88;
    pivot(plant, root, axisX, droop);
    p.matrix('plant', plant);
    for (let i = 0; i < petals; i++) {
      pivot(matrix, head, axis.fromArray(petalAxes[i]), -(1 - opened) * 0.98);
      matrix.premultiply(plant);
      p.matrix('petal' + i, matrix);
    }
  }
};
