import type { Sound } from '../../src/feedback';
import { rowSounds } from './harlequin-orchestra';
import type { Pose } from '../../src/objects/types';
import { crownsIndex, offBoard, pieceCount, takenIndex } from './parlour-rules';

export function playDraught(sound: Sound, pose: Pose, id: string, duration: number) {
  if (id === 'deal' || id === 'rewind') {
    sound.puff(0.19, 0.084, 780);
    for (const beat of [0.07, 0.17, 0.29, 0.44, 0.61, 0.8])
      sound.note(525, beat * duration, 0.058, 0.069, 'triangle', 310, 0.22);
    sound.note(111, duration * 0.92, 0.15, 0.16, 'triangle', 81);
    return;
  }
  const rival = id.startsWith('rival'),
    piece = Number(id.slice(rival ? 5 : 3));
  if (!Number.isInteger(piece) || piece < 0 || piece >= pieceCount) return;
  const before = pose.act?.before,
    square = pose.value('man' + piece);
  const pan = ((square % 8) / 7 - 0.5) * 0.72,
    land = duration * (rival ? 0.73 : 0.58);
  if (rival) {
    for (const beat of [0.08, 0.17, 0.25]) sound.note(583, duration * beat, 0.044, 0.036, 'triangle', 352, 0.2);
  }
  sound.note(rival ? 242 : 346, land, 0.078, 0.125, 'triangle', 145, pan);
  sound.note(109 + (square >> 3) * 2, land + 0.012, 0.09, 0.093, 'sine', 78, pan);
  if (!before) return;
  const crown = (pose.value('crowns') & ~before[crownsIndex] & (1 << piece)) !== 0;
  let captured = pose.value('taken') !== before[takenIndex];
  for (let i = 0; i < pieceCount && !captured; i++)
    captured = before[i] !== offBoard && pose.value('man' + i) === offBoard;
  if (captured) {
    sound.note(382, land + 0.07, 0.066, 0.116, 'triangle', 196, -pan);
    sound.note(192, land + 0.123, 0.075, 0.079, 'triangle', 103, -pan);
  }
  if (crown) {
    sound.note(783.99, land + 0.15, 0.31, 0.079, 'sine', 781, pan);
    sound.note(1174.66, land + 0.22, 0.43, 0.046, 'sine', 1170, pan);
  }
}

const combNotes = [220, 261.6, 329.6, 392, 415.3, 329.6, 311.1, 220];
export function playLostMeasure(sound: Sound, previous: number, time: number, reduced: boolean) {
  if (!sound.enabled) return;
  rowSounds(
    previous,
    time,
    (rank) => {
      const pitch = combNotes[rank],
        pan = (rank % 2 ? 1 : -1) * 0.43;
      sound.note(pitch, 0, 0.23, 0.05, 'triangle', pitch * 0.998, pan);
      sound.note(pitch * 2.71, 0.007, 0.096, 0.023, 'sine', pitch * 2.68, pan);
      sound.note(112, 0, 0.055, 0.076, 'triangle', 68, pan * 0.55);
    },
    reduced
  );
  if (previous < 1.14 && time >= 1.14) {
    sound.note(349, 0, 0.23, 0.062, 'triangle', 277, -0.54);
    sound.note(701, 0.046, 0.25, 0.025, 'sine', 556, -0.51);
  }
  if (previous < 1.71 && time >= 1.71) {
    sound.note(277, 0, 0.24, 0.069, 'triangle', 343, 0.52);
    sound.note(418, 0.045, 0.29, 0.035, 'sine', 516, 0.46);
  }
  if (previous < 2.38 && time >= 2.38) {
    sound.note(185, 0, 0.52, 0.11, 'sine', 173);
    sound.note(390, 0.06, 0.56, 0.045, 'sine', 346);
  }
  if (previous < 2.92 && time >= 2.92) {
    sound.puff(0.32, reduced ? 0.056 : 0.125, 810);
    sound.note(112, 0.035, 0.37, reduced ? 0.092 : 0.15, 'triangle', 52);
    sound.note(1050, 0.15, 0.39, 0.02, 'sine', 1039, 0.14);
  }
  if (previous < 3.51 && time >= 3.51) {
    sound.note(173, 0, 0.66, 0.067, 'sine', 172);
    sound.note(348, 0.012, 0.69, 0.028, 'sine', 345, -0.08);
  }
}
