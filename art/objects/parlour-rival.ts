import {
  crownsIndex,
  drawn,
  ebony,
  forcedIndex,
  ivory,
  ivoryWins,
  ebonyWins,
  legalBoardMoves,
  noPiece,
  offBoard,
  owner,
  pieceCount,
  playLegalMove,
  sideIndex,
  type LegalMove
} from './parlour-rules';

const rim = [0, 1, 2, 3, 3, 2, 1, 0];
const manSquares = [ivory, ebony].map((side) =>
  Array.from({ length: 64 }, (_, at) => {
    const file = at & 7,
      rank = at >> 3,
      advance = side === ivory ? rank : 7 - rank;
    return (
      100 +
      advance * 3 +
      (advance >= 5 ? (advance - 4) * 8 : 0) +
      (advance === 0 ? 8 : 0) +
      rim[file] +
      (rim[file] + rim[rank]) * 2
    );
  })
);
const crownSquares = Array.from(
  { length: 64 },
  (_, at) => 285 + rim[at & 7] * 2 + rim[at >> 3] * 2 + ((at & 7) === at >> 3 ? 8 : 0)
);

function evaluate(values: number[]) {
  let score = 0;
  for (let i = 0; i < pieceCount; i++) {
    const at = values[i];
    if (at === offBoard) continue;
    const side = owner(i),
      amount = values[crownsIndex] & (1 << i) ? crownSquares[at] : manSquares[side][at];
    score += side === ivory ? amount : -amount;
  }
  return score;
}

function priority(values: number[], move: LegalMove) {
  const side = owner(move.piece),
    king = !!(values[crownsIndex] & (1 << move.piece));
  const placement = king ? crownSquares : manSquares[side];
  const promotion = !king && move.to >> 3 === (side === ivory ? 7 : 0) ? 160 : 0;
  const capture = move.victim >= 0 ? (values[crownsIndex] & (1 << move.victim) ? 500 : 240) : 0;
  return capture + promotion + placement[move.to] - placement[values[move.piece]];
}

const winScore = 10000;
function searchMove(values: number[], depth: number, limit: number) {
  const moves = legalBoardMoves(values);
  if (moves.length < 2) return moves[0] ?? null;
  const sorted = (position: number[], legal: LegalMove[]) =>
    legal.sort((a, b) => priority(position, b) - priority(position, a));
  sorted(values, moves);
  let nodes = 0,
    exhausted = false;
  const visit = (position: number[], depthLeft: number, alpha: number, beta: number, distance: number): number => {
    if (++nodes > limit) {
      exhausted = true;
      return evaluate(position);
    }
    const side = position[sideIndex];
    if (side === ivoryWins) return winScore - distance;
    if (side === ebonyWins) return distance - winScore;
    if (side === drawn) return 0;
    const legal = legalBoardMoves(position);
    if (!legal.length) return side === ivory ? distance - winScore : winScore - distance;
    const forced = position[forcedIndex] !== noPiece;
    if (depthLeft <= 0 && !forced && (legal[0].victim < 0 || depthLeft <= -3)) return evaluate(position);
    const white = side === ivory;
    let best = white ? -Infinity : Infinity;
    for (const move of sorted(position, legal)) {
      const next = playLegalMove(position, move, false);
      const score = visit(next, depthLeft - Number(next[sideIndex] !== side), alpha, beta, distance + 1);
      if (white) {
        best = Math.max(best, score);
        alpha = Math.max(alpha, best);
      } else {
        best = Math.min(best, score);
        beta = Math.min(beta, best);
      }
      if (beta <= alpha || exhausted) break;
    }
    return best;
  };
  const white = values[sideIndex] === ivory;
  let answer = moves[0];
  for (let horizon = 1; horizon <= depth; horizon++) {
    if (horizon > 1) moves.splice(0, 0, moves.splice(moves.indexOf(answer), 1)[0]);
    let best = white ? -Infinity : Infinity,
      selected = answer;
    for (const move of moves) {
      const next = playLegalMove(values, move);
      const score = visit(
        next,
        horizon - Number(next[sideIndex] !== values[sideIndex]),
        white ? best : -Infinity,
        white ? Infinity : best,
        1
      );
      if (exhausted) break;
      if (white ? score > best : score < best) {
        best = score;
        selected = move;
      }
    }
    if (exhausted) break;
    answer = selected;
    if (Math.abs(best) > winScore - 80) break;
  }
  return answer;
}

const machineCache = new Map<string, LegalMove | null>(),
  coachCache = new Map<string, LegalMove | null>();
function remember(table: Map<string, LegalMove | null>, key: string, move: LegalMove | null) {
  if (table.size >= 192) table.delete(table.keys().next().value!);
  table.set(key, move);
  return move;
}

export function opponentBoardMove(values: number[]) {
  if (values[sideIndex] !== ebony) return null;
  const key = values.join('.');
  if (machineCache.has(key)) return machineCache.get(key)!;
  return remember(machineCache, key, searchMove(values, 2, 300));
}

export function hintBoardMove(values: number[]) {
  if (values[sideIndex] !== ivory) return null;
  const key = values.join('.');
  if (coachCache.has(key)) return coachCache.get(key)!;
  return remember(coachCache, key, searchMove(values, 4, 1450));
}
