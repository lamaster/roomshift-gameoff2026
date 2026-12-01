import { MathUtils, Matrix4, Vector3 } from 'three';
import type { Pose, ReadControl, XYZ } from '../../src/objects/types';
import { HangingChain, type ChainCabinet } from './hanging-chain';

interface ChainRig {
  readNode: (read: ReadControl) => number;
  nodePoint: (node: number) => XYZ;
  outlet: number;
  restingStud: XYZ;
  pivot: XYZ;
  anchor: XYZ;
  linkCount: number;
  chainLength: number;
  cabinet?: ChainCabinet;
}
export function makeChainRig({
  readNode,
  nodePoint,
  outlet,
  restingStud,
  pivot,
  anchor,
  linkCount,
  chainLength,
  cabinet
}: ChainRig) {
  const tangent = new Vector3(),
    width = new Vector3(),
    normal = new Vector3(),
    matrix = new Matrix4();
  const start = new Vector3(),
    end = new Vector3(),
    tip = new Vector3();
  const linkIds = Array.from({ length: linkCount }, (_, i) => 'chain-' + i);
  type StudMotion = {
    a: number;
    b: number;
    x: number;
    y: number;
    time: number;
    release: number;
    parked: boolean;
    free: boolean;
    recall?: XYZ;
  };
  const studs = new WeakMap<Pose, StudMotion>();
  const chains = new WeakMap<Pose, HangingChain>();
  const smooth = MathUtils.smoothstep;
  function studPosition(p: Pose, toward: ReadonlyMap<number, number>): XYZ {
    const target = readNode(p.value);
    let stud = studs.get(p);
    if (!stud || p.reset || p.time < stud.time) {
      const [x, y] = nodePoint(target);
      stud = {
        a: target,
        b: target,
        x,
        y,
        time: p.time,
        release: p.value('released'),
        parked: !!p.value('released'),
        free: false
      };
      studs.set(p, stud);
    }
    const dt = p.time - stud.time;
    stud.time = p.time;
    const disengaged = p.value('released') && stud.a === outlet && stud.b === outlet;
    if (!disengaged) {
      if (stud.free) {
        const chain = chains.get(p)!;
        tip.fromArray(chain.positions, linkCount * 3);
        stud.recall = [tip.x, tip.y + 0.074, tip.z - 0.013];
      }
      stud.free = false;
      stud.parked = false;
    }
    stud.release = MathUtils.clamp(stud.release + (disengaged ? 4.3 : -7.2) * dt, 0, 1);
    const drag = p.drag?.id === 'stud' && !p.value('released') ? p.drag : undefined;
    if (drag?.railTarget !== undefined) {
      const [x, y] = nodePoint(target);
      stud.a = target;
      stud.b = drag.railTarget;
      stud.x = x + drag.delta[0];
      stud.y = y + drag.delta[1];
    }
    let travel = stud.release === 0 && drag?.railTarget === undefined ? dt * 3.45 : 0;
    while (travel > 0) {
      if (stud.a === stud.b) {
        const next = toward.get(stud.a);
        if (next === undefined || next === stud.a) break;
        stud.b = next;
      }
      const node = toward.get(stud.a) === stud.b ? stud.b : stud.a;
      const [x, y] = nodePoint(node);
      const dx = x - stud.x,
        dy = y - stud.y,
        distance = Math.hypot(dx, dy);
      if (travel < distance) {
        stud.x += (dx * travel) / distance;
        stud.y += (dy * travel) / distance;
        break;
      }
      stud.x = x;
      stud.y = y;
      stud.a = node;
      stud.b = node;
      travel -= distance;
    }
    if (disengaged && !stud.parked && stud.release > 0.25) stud.free = true;
    if (stud.release === 0) stud.recall = undefined;
    const parked = stud.recall ?? restingStud;
    const lift = smooth(stud.release, 0, 0.33),
      fall = smooth(stud.release, 0.26, 1);
    return [
      MathUtils.lerp(stud.x, parked[0], fall),
      MathUtils.lerp(stud.y, parked[1], fall) + 0.115 * Math.sin(Math.PI * fall),
      MathUtils.lerp(nodePoint(target)[2], parked[2], fall) +
        0.084 * lift * (1 - fall) +
        0.119 * Math.sin(Math.PI * fall)
    ];
  }
  function draw(chain: HangingChain, p: Pose) {
    const positions = chain.positions;
    for (let i = 0; i < linkCount; i++) {
      start.fromArray(positions, i * 3);
      end.fromArray(positions, (i + 1) * 3);
      tangent.subVectors(end, start).normalize();
      width.set(0, 0, 1).addScaledVector(tangent, -tangent.z);
      if (width.lengthSq() < 0.001) width.set(1, 0, 0).addScaledVector(tangent, -tangent.x);
      width.normalize();
      normal.crossVectors(width, tangent);
      if (i % 2) {
        width.copy(normal);
        normal.crossVectors(width, tangent);
      }
      matrix.makeBasis(width, tangent, normal).setPosition(start.lerp(end, 0.5));
      p.matrix(linkIds[i], matrix);
    }
  }
  return function poseChainPanel(p: Pose, toward: ReadonlyMap<number, number>) {
    const previous = studs.get(p),
      dt = previous ? p.time - previous.time : 0;
    const button = studPosition(p, toward),
      stud = studs.get(p)!;
    const freed = smooth(stud.release, 0.72, 0.995);
    const open = smooth(p.phase, 0.055, 0.865) * freed,
      preview = 0.25 * (p.previewCover ?? 0);
    const angle = Math.max(preview, 1.53 * open);
    tip.set(button[0], button[1] - 0.074, button[2] + 0.013);
    let chain = chains.get(p);
    if (!chain || p.reset || dt < 0) {
      if (!chain) {
        chain = new HangingChain(linkCount, anchor, chainLength, cabinet);
        chains.set(p, chain);
      }
      chain.reset(tip, p.mountFrame, angle);
      draw(chain, p);
    } else if (chain.advance(dt, tip, p.mountFrame, angle, stud.free)) draw(chain, p);
    if (stud.free) {
      tip.fromArray(chain.positions, linkCount * 3);
      p.shift('stud', tip.x, tip.y + 0.074, tip.z - 0.013);
    } else p.shift('stud', ...button);
    for (const part of ['grip', 'grip:face']) p.turn(part, pivot, [0, 1, 0], angle);
    p.visible('reward-key', open > 0.11 && !p.keyTaken);
    return angle;
  };
}
