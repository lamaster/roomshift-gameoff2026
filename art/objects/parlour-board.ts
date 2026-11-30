import { Matrix4 } from 'three';
import { maskFootlight, poseBoardRows } from './harlequin-orchestra';
import { poseHarlequin } from './harlequin-performance';
import type {
  Control,
  HouseObject,
  InstrumentHandle,
  InstrumentMove,
  Pose,
  ReadControl,
  Words,
  XYZ
} from '../../src/objects/types';
import {
  applyBoardMove,
  boardFields,
  boardMaxima,
  boardShowcase,
  boardStart,
  crownsIndex,
  drawn,
  ebony,
  ebonyWins,
  ivory,
  ivoryWins,
  legalBoardMoves,
  noPiece,
  offBoard,
  pieceCount,
  piecesPerSide,
  rackSlot,
  sideIndex,
  takenIndex,
  validBoardState,
  type BoardMove
} from './parlour-rules';
import { hintBoardMove, opponentBoardMove } from './parlour-rival';
import { demonstrationMove, type DemonstrationOutcome } from './parlour-demonstration';
import {
  boardSquare,
  boardTop,
  buildParlourBoard,
  controlHeight,
  pitch,
  gearCentre,
  pieceRest,
  prizeGrip,
  prizeHand,
  prizeKey,
  prizeLatch,
  rewindPoint,
  takenSeat,
  wristHome
} from './parlour-board-craft';
import { tiltStand } from './key-stand';

const english = (message: string): Words => [message, message];
const boardRead = (read: ReadControl) => boardFields.map((id) => read(id));
const opening = boardStart(),
  showcase = boardShowcase();
const controls: Control[] = boardFields.map((id, i) => ({
  id,
  label: english(i < pieceCount ? 'Draught' : 'Automaton'),
  point: i < pieceCount ? pieceRest(i) : [0, boardTop, 0.02],
  min: 0,
  max: boardMaxima[i],
  start: opening[i],
  goal: showcase[i],
  axis: [0, 1, 0],
  step: 0
}));
const nameOf = (square: number) => String.fromCharCode(97 + (square & 7)) + String((square >> 3) + 1);
function layout(values: number[]) {
  const captured = [0, 0];
  return Array.from({ length: pieceCount }, (_, i) => {
    if (values[i] !== offBoard) return boardSquare(values[i]);
    const colour = Number(i >= piecesPerSide),
      fallback = captured[colour]++,
      seat = rackSlot(values, i);
    return takenSeat(i, seat >= 0 ? seat : fallback);
  });
}
function grip(read: ReadControl, piece: number): XYZ {
  const square = read('man' + piece),
    point = square === offBoard ? takenSeat(piece) : boardSquare(square);
  return [point[0], point[1] + controlHeight, point[2]];
}
let legalSignature = '',
  cachedLegal: ReturnType<typeof legalBoardMoves> = [];
function manualMoves(values: number[]) {
  const key = values.slice(0, takenIndex + 1).join(',');
  if (key !== legalSignature) {
    legalSignature = key;
    cachedLegal = legalBoardMoves(values);
  }
  return cachedLegal;
}
const playerHandle = (piece: number): InstrumentHandle => ({
  id: 'man' + piece,
  label: english('Ivory draught ' + (piece + 1)),
  labelAt: (read) =>
    english(
      'Ivory ' + (read('crowns') & (1 << piece) ? 'king' : 'draught') + ' on ' + nameOf(read('man' + piece))
    ),
  targetLabel: (square) => english('Move to ' + nameOf(square)),
  kind: 'drop',
  planeNormal: [0, 1, 0],
  tone: 218 + 4 * piece,
  point: (read) => grip(read, piece),
  acceptsDrop: ([x, , z], [squareX, , squareZ]) =>
    Math.abs(x - squareX) < pitch / 2 && Math.abs(z - squareZ) < pitch / 2,
  available: (read) => read('side') === ivory && manualMoves(boardRead(read)).some((move) => move.piece === piece),
  targets: (read) =>
    manualMoves(boardRead(read))
      .filter((move) => move.piece === piece)
      .map((move) => {
        const point = boardSquare(move.to);
        return { value: move.to, point: [point[0], point[1] + controlHeight, point[2]] };
      })
});
const handles: InstrumentHandle[] = [
  ...Array.from({ length: piecesPerSide }, (_, piece) => playerHandle(piece)),
  {
    id: 'rewind',
    kind: 'tap',
    label: english('Wind the key for a new match'),
    tone: 162,
    point: () => rewindPoint,
    available: (read) =>
      (read('side') === ivory || read('side') === drawn) &&
      opening.some((value, i) => read(boardFields[i]) !== value)
  }
];

function actionOf(move: BoardMove, automatic: boolean): InstrumentMove {
  return { id: (automatic ? 'rival' : 'man') + move.piece, target: move.to };
}
function nextAutomatic(values: number[]) {
  const move = opponentBoardMove(values);
  return move ? actionOf(move, true) : null;
}
function nextPlay(values: number[]): InstrumentMove | null {
  if (values[sideIndex] === ebony) return nextAutomatic(values);
  if (values[sideIndex] === ebonyWins || values[sideIndex] === drawn) return { id: 'rewind' };
  const move = hintBoardMove(values);
  return move ? actionOf(move, false) : null;
}
function outcomeHint(values: number[], outcome: DemonstrationOutcome): InstrumentMove | null {
  const move = demonstrationMove(values, outcome);
  if (move === 'rewind') return { id: 'rewind' };
  return move ? actionOf(move, values[sideIndex] === ebony) : null;
}
function pieceId(id: string | undefined, prefix: string) {
  if (!id?.startsWith(prefix)) return -1;
  const n = Number(id.slice(prefix.length));
  return Number.isInteger(n) && n >= 0 && n < pieceCount && id === prefix + n ? n : -1;
}
function operate(values: number[], action: InstrumentMove) {
  const side = values[sideIndex];
  if (side === ivoryWins) return null;
  if (action.id === 'rewind') return boardStart();
  if (action.target === undefined) return null;
  const automatic = side === ebony,
    piece = pieceId(action.id, automatic ? 'rival' : 'man');
  if (piece < 0 || automatic !== piece >= piecesPerSide) return null;
  if (automatic) {
    const reply = opponentBoardMove(values);
    if (reply?.piece !== piece || reply.to !== action.target) return null;
  }
  return applyBoardMove(values, { piece, to: action.target });
}
function duration(action: InstrumentMove) {
  if (action.id === 'deal' || action.id === 'rewind') return 0.96;
  return action.id.startsWith('rival') ? 0.86 : 0.36;
}

const cap = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => {
  const t = cap(v);
  return t * t * (3 - 2 * t);
};
const interval = (t: number, low: number, high: number) => ease((t - low) / (high - low));
function mix(a: XYZ, b: XYZ, t: number): XYZ {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
type Readout = {
  action: Pose['act'];
  current: number[];
  before: number[];
  from: XYZ[];
  to: XYZ[];
  selected?: string;
  lights: Set<number>;
  guideActive: boolean;
  lampsDirty: boolean;
  updateTokens: boolean;
  drumFrom: number;
  drumTo: number;
  nextRival?: XYZ;
  dragged?: { piece: number; point: XYZ; time: number };
};
const readouts = new WeakMap<Pose, Readout>();
function readout(p: Pose) {
  let display = readouts.get(p);
  if (!display || p.act !== display.action || p.reset) {
    const current = boardRead(p.value);
    const before = p.act?.before ?? current;
    const to = layout(current);
    const turn = p.act?.before
      ? p.act.id === 'rewind' || p.act.id === 'deal'
        ? 2 * Math.PI
        : p.act.id.startsWith('rival')
          ? 0.7
          : 0.38
      : 0;
    const winding = p.act?.reverse ? -turn : turn;
    const drumFrom = p.act?.id === 'deal' ? -winding : p.reset ? 0 : (display?.drumTo ?? 0);
    display = {
      action: p.act,
      current,
      before,
      from: before === current ? to : layout(before),
      to,
      drumFrom,
      drumTo: drumFrom + winding,
      selected: undefined,
      lights: display?.lights ?? new Set<number>(),
      guideActive: false,
      lampsDirty: true,
      updateTokens: true,
      dragged: p.reset ? undefined : display?.dragged
    };
    if (current[sideIndex] === ebony) {
      const reply = opponentBoardMove(current);
      if (reply) display.nextRival = to[reply.piece];
    }
    readouts.set(p, display);
  }
  return display;
}
function targetLamps(p: Pose, d: Readout, ready: boolean) {
  if (d.guideActive === ready && d.selected === p.selected && !d.lampsDirty) return;
  const current = d.current,
    legal = ready ? manualMoves(current) : [];
  const chosen = pieceId(p.selected, 'man');
  const selected = chosen >= 0 && legal.some((move) => move.piece === chosen);
  const lights = new Set(
    selected
      ? legal.filter((move) => move.piece === chosen).map((move) => move.to)
      : legal.map((move) => current[move.piece])
  );
  for (const at of d.lights)
    if (!lights.has(at)) {
      p.visible('socket' + at, false);
      p.scale('socket' + at, boardSquare(at), [1, 1, 1]);
    }
  if (d.lampsDirty) for (let at = 0; at < 64; at++) p.visible('socket' + at, lights.has(at));
  else for (const at of lights) if (!d.lights.has(at)) p.visible('socket' + at, true);
  for (const at of lights) p.scale('socket' + at, boardSquare(at), selected ? [1, 1, 1] : [2.17, 1, 2.17]);
  d.selected = p.selected;
  d.lights = lights;
  d.guideActive = ready;
  d.lampsDirty = false;
  p.visible('selection', selected);
  if (selected) {
    const point = d.to[chosen],
      ref = pieceRest(0);
    p.shift('selection', point[0] - ref[0], 0, point[2] - ref[2]);
  } else p.shift('selection', 0, 0, 0);
}
const tokenPosition = new Matrix4(),
  tokenOnRow = new Matrix4();
function placeToken(p: Pose, i: number, point: XYZ, crowns: number, row?: Matrix4) {
  const home = pieceRest(i),
    dx = point[0] - home[0],
    dy = point[1] - home[1],
    dz = point[2] - home[2];
  if (row) {
    tokenOnRow.multiplyMatrices(row, tokenPosition.makeTranslation(dx, dy, dz));
    p.matrix('man' + i + ':disc', tokenOnRow);
    p.matrix('man' + i + ':crown', tokenOnRow);
  } else {
    p.shift('man' + i + ':disc', dx, dy, dz);
    p.shift('man' + i + ':crown', dx, dy, dz);
  }
  p.visible('man' + i + ':crown', !!(crowns & (1 << i)));
}

function boardPose(p: Pose) {
  const display = readout(p),
    { current, before } = display,
    side = current[sideIndex],
    action = p.act;
  const elapsed = action ? cap(action.t / Math.max(0.001, action.duration ?? 0.36)) : 1;
  const rival = !!action?.id.startsWith('rival'),
    manual = !!action?.id.startsWith('man');
  const moving = pieceId(action?.id, rival ? 'rival' : 'man');
  const laying = action?.id === 'rewind' || action?.id === 'deal';
  const backwards = !!action?.reverse && (rival || manual),
    moveTime = backwards ? 1 - elapsed : elapsed;
  const progress = rival ? interval(moveTime, 0.29, 0.67) : interval(moveTime, 0, 0.88),
    travel = backwards ? 1 - progress : progress;
  const selected = pieceId(p.selected, 'man'),
    hovered = pieceId(p.hovered, 'man'),
    occupied = elapsed < 1;
  const socket = p.hovered?.startsWith('square') ? Number(p.hovered.slice(6)) : -1;
  const target = hovered >= 0 ? hovered : selected;
  let gaze: XYZ | undefined = target >= 0 ? display.to[target] : undefined,
    machineContact: XYZ = wristHome;
  if (selected >= 0 && Number.isInteger(socket) && socket >= 0 && socket < 64) gaze = boardSquare(socket);
  let attention = gaze ? 1 : 0;
  const organRows = poseBoardRows(p);
  const animateTokens = organRows?.changed || display.updateTokens || occupied || !!p.drag || !!display.dragged;
  if (animateTokens)
    for (let i = 0; i < pieceCount; i++) {
      const from = display.from[i],
        to = display.to[i],
        picked = i === moving;
      const changed = from[0] !== to[0] || from[1] !== to[1] || from[2] !== to[2];
      const taken = backwards
        ? before[i] === offBoard && current[i] !== offBoard
        : current[i] === offBoard && before[i] !== offBoard;
      let fraction = 1;
      if (occupied && changed) {
        const capture = interval(progress, 0.48, 1);
        fraction = laying
          ? interval(elapsed, (i % 4) * 0.035, 0.8 + (i % 4) * 0.047)
          : picked
            ? travel
            : backwards
              ? 1 - capture
              : capture;
      }
      const tip = changed && fraction < 1 ? mix(from, to, fraction) : ([...to] as XYZ);
      if (changed && fraction > 0 && fraction < 1) {
        const jump = picked && Math.abs((before[i] >> 3) - (current[i] >> 3)) > 1;
        tip[1] += Math.sin(fraction * Math.PI) * (laying ? 0.19 : taken ? 0.16 : jump ? 0.11 : 0.043);
      }
      if (p.drag?.id === 'man' + i && side === ivory) {
        tip[0] += p.drag.delta[0];
        tip[1] += 0.061;
        tip[2] += p.drag.delta[2];
        display.dragged = { piece: i, point: [...tip], time: p.time };
      } else if (
        picked &&
        manual &&
        display.dragged?.piece === i &&
        Math.abs(p.time - (action?.t ?? 0) - display.dragged.time) < 0.09 &&
        occupied
      ) {
        const landed = mix(display.dragged.point, to, interval(elapsed, 0, 0.37));
        tip[0] = landed[0];
        tip[1] = landed[1];
        tip[2] = landed[2];
      }
      if (!p.drag && !occupied && display.dragged?.piece === i) {
        const landed = mix(display.dragged.point, to, interval(p.time - display.dragged.time, 0, 0.18));
        tip[0] = landed[0];
        tip[1] = landed[1];
        tip[2] = landed[2];
      }
      if (current[takenIndex] & (1 << i)) tip[1] += 0.026;
      if (p.drag?.id === 'man' + i) {
        gaze = tip;
        attention = 1;
      }
      placeToken(
        p,
        i,
        tip,
        occupied && fraction < 0.74 ? before[crownsIndex] : current[crownsIndex],
        current[i] === offBoard ? undefined : organRows?.rows[current[i] >> 3]
      );
      if (picked && occupied) {
        const scanning = interval(moveTime, 0.215, 0.57);
        gaze = rival ? mix(from, to, backwards ? 1 - scanning : scanning) : tip;
        attention = 1;
        if (rival) {
          const source = backwards ? to : from;
          const catchAt: XYZ = [source[0] + 0.016, source[1] + 0.049, source[2] - 0.059],
            hold: XYZ = [tip[0] + 0.016, tip[1] + 0.049, tip[2] - 0.059];
          if (moveTime < 0.29) {
            const reach = interval(moveTime, 0.012, 0.29);
            machineContact = mix(wristHome, catchAt, reach);
            machineContact[1] += 0.22 * Math.sin(Math.PI * reach);
          } else if (moveTime < 0.67) machineContact = hold;
          else {
            const back = interval(moveTime, 0.67, 0.99);
            machineContact = mix(hold, wristHome, back);
            machineContact[1] += 0.24 * Math.sin(Math.PI * back);
          }
        }
      }
    }
  if (!p.drag && display.dragged && p.time - display.dragged.time > 0.4) display.dragged = undefined;
  if (!backwards && display.nextRival && (!occupied || (manual && elapsed > 0.79))) {
    gaze = display.nextRival;
    attention = 1;
  } else if (!occupied && !gaze && rival && moving >= 0 && action && action.t < (action.duration ?? 0.86) + 0.5) {
    gaze = display.to[moving];
    attention = 0.8;
  }
  const loss = side === ebonyWins,
    tie = side === drawn,
    victory = side === ivoryWins ? p.phase : 0;
  const drum = display.drumFrom + (display.drumTo - display.drumFrom) * ease(elapsed);
  p.turn('drum', gearCentre, [0, 0, 1], drum);
  p.turn('escapement', [gearCentre[0], gearCentre[1], -0.37], [0, 0, 1], -drum * 2.25);
  p.turn(
    'rewind',
    rewindPoint,
    [0, 1, 0],
    (laying ? 2 * Math.PI * ease(elapsed) : 0) + (loss || tie ? 0.14 * Math.sin(p.time * 2.5) : 0)
  );
  for (let i = 0; i < 2; i++) p.shift('beat' + i, 0, side === i ? 0.05 : -0.065, 0);
  p.visible('lossFlag', loss);
  p.visible('drawFlag', tie);
  const reach = interval(victory, 0.01, 0.23),
    lever = 0.66 * interval(victory, 0.23, 0.37);
  const pull = interval(victory, 0.35, 0.72),
    rise = interval(victory, 0.6, 0.91);
  p.turn('prizeLever', prizeLatch, [1, 0, 0], lever);
  p.shift('keyDrawer', 0, 0, prizeHand.travel * pull);
  tiltStand(p, prizeHand, pull, rise);
  const issued = victory > 0.36;
  p.visible('keyStand', issued);
  p.visible('reward-key', issued && !p.keyTaken);
  p.visible('keyImpression', issued && !p.keyTaken);
  if (reach > 0) {
    const handle = prizeGrip(lever);
    machineContact = mix(machineContact, handle, reach * (1 - interval(victory, 0.51, 0.8)));
    gaze = mix(handle, prizeKey, interval(victory, 0.35, 0.71));
    attention = reach;
  }
  poseHarlequin(p, gaze, attention, machineContact, interval(victory, 0.34, 0.73));
  targetLamps(p, display, side === ivory && !occupied);
  display.updateTokens = occupied || !!p.drag;
}

export const parlourBoard: HouseObject = {
  id: 'tableautomaton',
  room: 'gamesroom',
  revision: 'midnight-russian-draughts-1',
  latches: true,
  name: english('The Harlequin’s Match'),
  goal: english(
    'Play ivory. Choose a lit draught, then a landing. Captures are compulsory. Reach the far edge to crown a king.'
  ),
  success: english('The Harlequin bows. Take the key from his prize drawer.'),
  working: english('The Harlequin releases the prize drawer.'),
  feedback: (read) => {
    const side = read('side');
    if (side === ebonyWins) return english('Rewind the match to play again.');
    if (side === drawn) return english('Draw. Turn the winding key for a new match.');
    if (side === ebony) return english('The Harlequin is moving.');
    if (read('forced') !== noPiece) return english('Keep jumping with the same draught.');
    return english('Ivory to move. Choose a lit draught.');
  },
  origin: [-0.92, -4.77, -1.36],
  eye: [0.035, 4.09, 3.12],
  look: [-0.035, 2.07, -0.105],
  width: 3.23,
  height: 3.12,
  rewardView: {
    eye: [-0.21, 2.19, 2.91],
    look: prizeKey,
    width: 0.94,
    height: 0.78,
    reveal: { from: 0.33, to: 0.87 }
  },
  controls,
  voice: 'wood',
  completionSeconds: 2.56,
  pickup: { point: prizeKey, radius: 0.21 },
  practical: { point: [-0.3, 1.85, 2.06], power: 0.32, color: [1, 0.74, 0.46], cue: maskFootlight },
  instrument: {
    handles,
    apply: operate,
    next: nextPlay,
    automatic: nextAutomatic,
    moveSeconds: duration,
    winHint: (values) => outcomeHint(values, ivoryWins),
    lossHint: (values) => outcomeHint(values, ebonyWins),
    setup: { assembled: boardShowcase, action: { id: 'deal' } },
    retain: (id, read) => read('forced') === pieceId(id, 'man')
  },
  validValues: (read) => validBoardState(boardRead(read)),
  isSolved: (read) => read('side') === ivoryWins,
  build: buildParlourBoard,
  pose: boardPose
};
