import * as T from 'three';
import { clockParts } from './clock-tower';

type Tone = (frequency: number, delay: number, length: number, gain: number) => void;
type Kinetics = { update: (dt: number, mode: string, tone?: Tone, rate?: number | boolean) => void };

function tower(root: T.Group): Kinetics {
  let pallet: T.Mesh | undefined, hammer: T.Mesh | undefined;
  root.traverse((node) => {
    if (!(node instanceof T.Mesh)) return;
    if (node.userData.role === 'item/geartrain/pallet') pallet = node;
    if (node.userData.role === 'item/geartrain/hammer') hammer = node;
  });
  let lastAngle = NaN,
    sign = 0,
    oldHammer = 0;
  return {
    update(dt, mode, tone) {
      if (dt <= 0 || !pallet || !hammer) return;
      const audible = mode === 'play' || mode === 'object' || mode === 'restore' || mode === 'exit';
      const fork = Math.atan2(pallet.matrix.elements[1], pallet.matrix.elements[0]),
        direction = Math.sign(fork - lastAngle);
      if (Number.isFinite(lastAngle) && direction && sign && direction !== sign && audible)
        tone?.(direction === 1 ? 820 : 668, 0, 0.055, 0.035);
      if (direction) sign = direction;
      lastAngle = fork;
      const struck = Math.atan2(hammer.matrix.elements[1], hammer.matrix.elements[0]);
      const contact = clockParts.hammerContact + 0.0002;
      if (struck <= contact && oldHammer > contact && audible) {
        tone?.(206.1, 0, 1.64, 0.082);
        tone?.(415.4, 0, 0.91, 0.036);
        tone?.(550.7, 0.001, 0.63, 0.021);
      }
      oldHammer = struck;
    }
  };
}
export function createRoomKinetics(key: string, root: T.Group): Kinetics | null {
  if (key === 'tower') return tower(root);
  return null;
}
