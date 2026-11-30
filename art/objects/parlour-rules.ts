export const piecesPerSide = 12,
  pieceCount = 24,
  offBoard = 64,
  noPiece = 24;
export const ivory = 0,
  ebony = 1,
  ivoryWins = 2,
  ebonyWins = 3,
  drawn = 4;
export const crownsIndex = pieceCount,
  sideIndex = 25,
  forcedIndex = 26,
  takenIndex = 27;
const quietIndex = 28,
  materialIndex = 29,
  loneIndex = 30,
  diagonalIndex = 31,
  historyIndex = 32;
const historyWords = 10,
  rackIndex = historyIndex + historyWords,
  rackWords = 4,
  pieceMask = (1 << pieceCount) - 1;

export const boardFields = [
  ...Array.from({ length: pieceCount }, (_, i) => 'man' + i),
  'crowns',
  'side',
  'forced',
  'taken',
  'quiet',
  'materialClock',
  'loneClock',
  'diagonalClock',
  ...Array.from({ length: historyWords }, (_, i) => 'history' + i),
  ...Array.from({ length: rackWords }, (_, i) => 'rack' + i)
];
export const boardMaxima = [
  ...Array<number>(pieceCount).fill(offBoard),
  pieceMask,
  drawn,
  noPiece,
  pieceMask,
  30,
  120,
  15,
  6,
  ...Array<number>(historyWords).fill(0x3fffffff),
  ...Array<number>(rackWords).fill(0xffffff)
];

export type BoardMove = { piece: number; to: number };
export type LegalMove = BoardMove & { victim: number };
export const owner = (piece: number) => (piece < piecesPerSide ? ivory : ebony);

export function initialSquare(piece: number) {
  const rank = Math.floor(piece / 4) + (piece < piecesPerSide ? 0 : 2);
  return rank * 8 + (rank & 1) + 2 * (piece % 4);
}

export function boardStart() {
  const values = Array<number>(boardFields.length).fill(0);
  for (let i = 0; i < pieceCount; i++) values[i] = initialSquare(i);
  values[forcedIndex] = noPiece;
  return values;
}

export function rackSlot(values: number[], piece: number) {
  return ((values[rackIndex + Math.floor(piece / 6)] >>> ((piece % 6) * 4)) & 15) - 1;
}

function setRackSlot(values: number[], piece: number, index: number) {
  const word = rackIndex + Math.floor(piece / 6),
    shift = (piece % 6) * 4;
  values[word] = (values[word] & ~(15 << shift)) | ((index + 1) << shift);
}

export function boardShowcase() {
  const values = boardStart();
  values.fill(offBoard, 0, pieceCount);
  for (const [piece, square] of [
    [0, 32],
    [1, 29],
    [2, 4],
    [3, 6],
    [4, 16],
    [7, 50],
    [9, 41],
    [15, 15]
  ])
    values[piece] = square;
  for (const order of [
    [8, 10, 5, 11, 6],
    [13, 18, 17, 14, 16, 23, 20, 12, 19, 21, 22]
  ])
    order.forEach((piece, index) => setRackSlot(values, piece, index));
  values[crownsIndex] = 1 << 7;
  values[sideIndex] = ivoryWins;
  return values;
}

const directions = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1]
];
const rays = Array.from({ length: 64 }, (_, at) =>
  directions.map(([dx, dy]) => {
    const squares: number[] = [];
    for (let x = (at & 7) + dx, y = (at >> 3) + dy; x >= 0 && x < 8 && y >= 0 && y < 8; x += dx, y += dy)
      squares.push(y * 8 + x);
    return squares;
  })
);

function occupants(values: number[]) {
  const squares = new Int8Array(64).fill(-1);
  for (let i = 0; i < pieceCount; i++) if (values[i] < offBoard) squares[values[i]] = i;
  return squares;
}

function capturesFrom(
  squares: Int8Array,
  at: number,
  piece: number,
  king: boolean,
  taken: number,
  filterLandings: boolean
): LegalMove[] {
  const hits: LegalMove[] = [];
  for (const ray of rays[at]) {
    let step = 0;
    if (king) while (step < ray.length && squares[ray[step]] < 0) step++;
    if (step + 1 >= ray.length) continue;
    const victim = squares[ray[step]];
    if (victim < 0 || owner(victim) === owner(piece) || taken & (1 << victim)) continue;
    const start = hits.length;
    for (let i = step + 1; i < ray.length && squares[ray[i]] === -1; i++) {
      hits.push({ piece, to: ray[i], victim });
      if (!king) break;
    }
    if (!filterLandings || !king || hits.length - start < 2) continue;
    const onward: LegalMove[] = [];
    squares[at] = -1;
    for (let i = start; i < hits.length; i++) {
      const move = hits[i];
      squares[move.to] = piece;
      if (capturesFrom(squares, move.to, piece, true, taken | (1 << victim), false).length) onward.push(move);
      squares[move.to] = -1;
    }
    squares[at] = piece;
    if (onward.length) hits.splice(start, hits.length - start, ...onward);
  }
  return hits;
}

export function legalBoardMoves(values: number[]): LegalMove[] {
  const side = values[sideIndex],
    forced = values[forcedIndex];
  if (side !== ivory && side !== ebony) return [];
  const squares = occupants(values),
    walks: LegalMove[] = [],
    hits: LegalMove[] = [];
  const first = forced === noPiece ? side * piecesPerSide : forced;
  const last = forced === noPiece ? first + piecesPerSide : first + 1;
  for (let piece = first; piece < last; piece++) {
    const at = values[piece];
    if (at === offBoard) continue;
    const king = !!(values[crownsIndex] & (1 << piece));
    hits.push(...capturesFrom(squares, at, piece, king, values[takenIndex], true));
    if (forced !== noPiece || hits.length) continue;
    for (let direction = 0; direction < 4; direction++) {
      if (!king && direction < 2 !== (side === ebony)) continue;
      for (const to of rays[at][direction]) {
        if (squares[to] >= 0) break;
        walks.push({ piece, to, victim: -1 });
        if (!king) break;
      }
    }
  }
  return hits.length || forced !== noPiece ? hits : walks;
}

function cellIndex(square: number) {
  return (square >> 3) * 4 + ((square & 7) >> 1);
}
function boardSquare(cell: number) {
  return (cell >> 2) * 8 + ((cell >> 2) & 1) + (cell & 3) * 2;
}

function repeatedThreeTimes(values: number[]) {
  const count = values[quietIndex];
  if (count < 8) return false;
  const pieces = Array<number>(64).fill(0);
  for (let i = 0; i < pieceCount; i++)
    if (values[i] !== offBoard) pieces[values[i]] = 1 + owner(i) + (values[crownsIndex] & (1 << i) ? 2 : 0);
  const original = pieces.slice();
  let found = 1,
    differences = 0;
  const write = (square: number, piece: number) => {
    differences += Number(piece !== original[square]) - Number(pieces[square] !== original[square]);
    pieces[square] = piece;
  };
  for (let n = count - 1; n >= 0; n--) {
    const packed = values[historyIndex + Math.floor(n / 3)];
    const step = (packed >>> ((n % 3) * 10)) & 1023,
      from = boardSquare(step >> 5),
      to = boardSquare(step & 31);
    write(from, pieces[to]);
    write(to, 0);
    if ((count - n) % 2 === 0 && differences === 0 && ++found === 3) return true;
  }
  return false;
}

function updateQuietHistory(values: number[], from: number, move: LegalMove, quietKing: boolean) {
  if (!quietKing) {
    if (values[quietIndex]) values.fill(0, historyIndex, rackIndex);
    values[quietIndex] = 0;
    return;
  }
  const count = values[quietIndex],
    step = (cellIndex(from) << 5) | cellIndex(move.to);
  values[historyIndex + Math.floor(count / 3)] |= step << ((count % 3) * 10);
  values[quietIndex]++;
}

function endgameDraw(values: number[], played: number, changed: boolean) {
  const men = [0, 0],
    kings = [0, 0],
    kingSquare = [-1, -1];
  for (let i = 0; i < pieceCount; i++) {
    if (values[i] === offBoard) continue;
    const side = owner(i);
    if (values[crownsIndex] & (1 << i)) {
      kings[side]++;
      kingSquare[side] = values[i];
    } else men[side]++;
  }
  const total = men[0] + men[1] + kings[0] + kings[1];
  const limitedMaterial = kings[0] > 0 && kings[1] > 0 && total >= 4 && total <= 7;
  values[materialIndex] = limitedMaterial && !changed ? values[materialIndex] + 1 : 0;
  if (limitedMaterial && values[materialIndex] >= (total <= 5 ? 60 : 120)) return true;
  const white = men[0] + kings[0],
    black = men[1] + kings[1];
  const strong = white >= black ? ivory : ebony,
    weak = 1 - strong;
  const lone = kings[weak] === 1 && men[weak] === 0 && kings[strong] > 0;
  const small = lone && men[strong] + kings[strong] <= 2;
  const manyKings = lone && kings[strong] >= 3;
  const strongerMoved = played === strong;
  const count = Number(strongerMoved);
  const oneKingEach = lone && white === 1 && black === 1;
  values[loneIndex] = !changed && (manyKings || small) ? values[loneIndex] + (oneKingEach ? 1 : count) : 0;
  if ((small && values[loneIndex] >= (oneKingEach ? 9 : 5)) || (manyKings && values[loneIndex] >= 15)) return true;
  const square = kingSquare[weak];
  const threeAgainstOne = lone && men[strong] + kings[strong] === 3;
  const established = threeAgainstOne && (square & 7) === square >> 3;
  if (!threeAgainstOne || changed) values[diagonalIndex] = established ? 1 : 0;
  else if (values[diagonalIndex]) values[diagonalIndex] += count;
  else if (established) values[diagonalIndex] = 1;
  return values[diagonalIndex] >= 6;
}

export function playLegalMove(values: number[], move: LegalMove, adjudicate = true) {
  const next = values.slice(),
    piece = move.piece,
    from = values[piece],
    side = values[sideIndex];
  const wasKing = !!(values[crownsIndex] & (1 << piece));
  next[piece] = move.to;
  const promotion = !wasKing && move.to >> 3 === (side === ivory ? 7 : 0);
  if (promotion) next[crownsIndex] |= 1 << piece;
  if (move.victim >= 0) {
    if (adjudicate) {
      const first = owner(move.victim) * piecesPerSide;
      let slot = 0;
      for (let i = first; i < first + piecesPerSide; i++)
        if (values[i] === offBoard || values[takenIndex] & (1 << i)) slot++;
      setRackSlot(next, move.victim, slot);
    }
    next[takenIndex] |= 1 << move.victim;
    next[forcedIndex] = piece;
    if (capturesFrom(occupants(next), move.to, piece, wasKing || promotion, next[takenIndex], false).length) {
      if (adjudicate) updateQuietHistory(next, from, move, false);
      return next;
    }
    const captured = next[takenIndex];
    for (let i = 0; i < pieceCount; i++) if (captured & (1 << i)) next[i] = offBoard;
    next[crownsIndex] &= ~captured;
  }
  next[forcedIndex] = noPiece;
  next[takenIndex] = 0;
  next[sideIndex] = 1 - side;
  if (adjudicate) {
    updateQuietHistory(next, from, move, wasKing && move.victim < 0);
    if (!legalBoardMoves(next).length) next[sideIndex] = side === ivory ? ivoryWins : ebonyWins;
    else if (
      next[quietIndex] >= 30 ||
      repeatedThreeTimes(next) ||
      endgameDraw(next, side, move.victim >= 0 || promotion)
    )
      next[sideIndex] = drawn;
  }
  return next;
}

export function validBoardState(values: number[]) {
  if (!Array.isArray(values) || values.length !== boardFields.length) return false;
  if (values.some((v, i) => !Number.isInteger(v) || v < 0 || v > boardMaxima[i])) return false;
  const seen = new Set<number>();
  const pending = values[takenIndex],
    forced = values[forcedIndex],
    turn = values[sideIndex];
  if ((forced === noPiece) !== (pending === 0)) return false;
  if (forced !== noPiece && (turn !== owner(forced) || values[forced] === offBoard)) return false;
  for (let i = 0; i < pieceCount; i++) {
    const at = values[i],
      crown = values[crownsIndex] & (1 << i),
      captured = pending & (1 << i),
      slot = rackSlot(values, i);
    if (slot >= piecesPerSide || (slot >= 0 && at !== offBoard && !captured)) return false;
    if (at === offBoard) {
      if (crown || captured) return false;
      continue;
    }
    if ((at & 1) !== ((at >> 3) & 1) || seen.has(at)) return false;
    if (!crown && at >> 3 === (owner(i) === ivory ? 7 : 0)) return false;
    if (captured && owner(i) === turn) return false;
    seen.add(at);
  }
  if (turn === ivoryWins || turn === ebonyWins) {
    const position = values.slice();
    position[sideIndex] = turn === ivoryWins ? ebony : ivory;
    return !legalBoardMoves(position).length;
  }
  return true;
}

export function applyBoardMove(values: number[], move: BoardMove) {
  if (!validBoardState(values)) return null;
  const legal = legalBoardMoves(values).find((m) => m.piece === move.piece && m.to === move.to);
  return legal ? playLegalMove(values, legal) : null;
}
