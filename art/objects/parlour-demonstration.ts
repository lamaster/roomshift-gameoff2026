import {
  boardStart,
  crownsIndex,
  drawn,
  ebony,
  ebonyWins,
  ivory,
  ivoryWins,
  legalBoardMoves,
  offBoard,
  pieceCount,
  piecesPerSide,
  playLegalMove,
  sideIndex,
  type LegalMove
} from './parlour-rules';
import { hintBoardMove, opponentBoardMove } from './parlour-rival';

export type DemonstrationOutcome = typeof ivoryWins | typeof ebonyWins;
type Line = Map<string, LegalMove>;
interface Forecast {
  board: number[];
  key: string;
  moves: Line;
  status: 'searching' | 'finished' | 'rewind';
}
interface Demonstration {
  opening: Line;
  forecast?: Forecast;
}
const ivoryGame =
  'a3b4 d6c5 b4d6 e7c5 b2a3 c7d6 a1b2 b6a5 e3d4 c5e3 d2f4 a7b6 f2e3 b6c5 c1d2 b8c7 c3d4 c7b6 f4e5 d6f4 g3e5 h6g5 b2c3 g7h6 e5g7 h8f6 h2g3 g5h4 g3f4 f6g5 f4e5 d8e7 e5d6 h4g3 d6b4 g5f4 e3g5 h6f4 b4c5 g3h2 c5a7 a5b4 c3a5 f4e3 d2f4 e7d6 a7b8 d6c5 d4b6 f8e7 b8e5 e7d6 e5c7';
const harlequinGame =
  'a3b4 d6c5 b4d6 e7c5 c3b4 c5a3 b2c3 c7d6 c1b2 a3c1 e3d4 c1e3 e3c5 f2e3 c5f2 f2h4 e1f2 h4e1 e1b4 a1b2 b6c5 b2c3 b4e1 g1f2 e1h4 h2g3 h4f2';
const demonstrations = new Map<DemonstrationOutcome, Demonstration>();
const square = (name: string) => name.charCodeAt(0) - 97 + 8 * (Number(name[1]) - 1);

function demonstration(outcome: DemonstrationOutcome) {
  let record = demonstrations.get(outcome);
  if (record) return record;
  const opening: Line = new Map(),
    notation = outcome === ebonyWins ? harlequinGame : ivoryGame;
  let board = boardStart();
  for (const step of notation.split(' ')) {
    const source = square(step.slice(0, 2)),
      target = square(step.slice(2));
    const move = legalBoardMoves(board).find((m) => board[m.piece] === source && m.to === target);
    if (!move) throw new Error('Illegal draughts demonstration move: ' + step);
    opening.set(board.join(','), move);
    board = playLegalMove(board, move);
  }
  if (board[sideIndex] !== outcome) throw new Error('Incomplete draughts demonstration');
  record = { opening };
  demonstrations.set(outcome, record);
  return record;
}

function offerPiece(board: number[]) {
  let least = Infinity,
    choice: LegalMove | null = null;
  for (const move of legalBoardMoves(board)) {
    const next = playLegalMove(board, move, false),
      file = move.to & 7,
      rank = move.to >> 3;
    let cost = board[crownsIndex] & (1 << move.piece) ? 1 : rank === 7 ? 1.5 : 0;
    let nearest = 15;
    for (let i = piecesPerSide; i < pieceCount; i++) {
      const at = next[i];
      if (at !== offBoard) nearest = Math.min(nearest, Math.abs((at & 7) - file) + Math.abs((at >> 3) - rank));
    }
    cost += nearest * 0.56 + rank * 0.12;
    if (!file || file === 7 || !rank) cost += 0.3;
    if (next[sideIndex] === ivory) cost += 1;
    else {
      let gift = 0;
      for (const reply of legalBoardMoves(next)) {
        if (reply.victim < 0) break;
        gift = Math.max(gift, reply.victim === move.piece ? 10 : 8);
        if (playLegalMove(next, reply, false)[sideIndex] === ebony) gift = Math.max(gift, 13);
        if (board[crownsIndex] & (1 << reply.victim)) gift = 16;
      }
      cost -= gift;
    }
    if (cost < least) {
      least = cost;
      choice = move;
    }
  }
  return choice;
}

function forecastMove(start: number[], key: string, outcome: DemonstrationOutcome, record: Demonstration) {
  let forecast = record.forecast;
  if (!forecast || (forecast.key !== key && !forecast.moves.has(key))) {
    forecast = { board: start, key, moves: new Map(), status: 'searching' };
    record.forecast = forecast;
  }
  const deadline = performance.now() + 3.5;
  while (forecast.status === 'searching') {
    const board = forecast.board,
      side = board[sideIndex];
    if (side === outcome || record.opening.has(forecast.key)) {
      forecast.status = 'finished';
      break;
    }
    if (side > ebony || forecast.moves.has(forecast.key) || forecast.moves.size >= 80) {
      forecast.status = 'rewind';
      break;
    }
    const move =
      side === ebony ? opponentBoardMove(board) : outcome === ebonyWins ? offerPiece(board) : hintBoardMove(board);
    if (!move) {
      forecast.status = 'rewind';
      break;
    }
    forecast.moves.set(forecast.key, move);
    forecast.board = playLegalMove(board, move);
    forecast.key = forecast.board.join(',');
    if (forecast.board[sideIndex] <= ebony && performance.now() >= deadline) break;
  }
  return forecast.status === 'rewind' ? null : forecast.moves.get(key);
}

export function demonstrationMove(board: number[], outcome: DemonstrationOutcome): LegalMove | 'rewind' | null {
  const side = board[sideIndex];
  if (side === outcome || side === ivoryWins) return null;
  if (side === ebonyWins || side === drawn) return 'rewind';
  const record = demonstration(outcome),
    key = board.join(',');
  const move = record.opening.get(key) ?? forecastMove(board, key, outcome, record);
  if (!move) return 'rewind';
  if (side === ivory) return move;
  const reply = opponentBoardMove(board);
  return reply && reply.piece === move.piece && reply.to === move.to ? reply : 'rewind';
}
