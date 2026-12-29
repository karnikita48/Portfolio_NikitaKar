// Full-rules Chess Engine with Minimax, Alpha-Beta Pruning, Quiescence Search,
// Move Ordering & Piece-Square Tables (tuned so casual players face a formidable opponent).

export const INITIAL_BOARD = [
  ["bR", "bN", "bB", "bQ", "bK", "bB", "bN", "bR"],
  ["bP", "bP", "bP", "bP", "bP", "bP", "bP", "bP"],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ["wP", "wP", "wP", "wP", "wP", "wP", "wP", "wP"],
  ["wR", "wN", "wB", "wQ", "wK", "wB", "wN", "wR"],
];

export const INITIAL_CASTLING = { wK: true, wQ: true, bK: true, bQ: true };

const PIECE_VALUES = { P: 100, N: 320, B: 335, R: 500, Q: 900, K: 20000 };

// Classic positional piece-square tables from White's perspective (row 0 = rank 8)
const PST = {
  P: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5, 5, 10, 28, 28, 10, 5, 5],
    [0, 0, 0, 24, 24, 0, 0, 0],
    [5, -5, -10, 0, 0, -10, -5, 5],
    [5, 10, 10, -22, -22, 10, 10, 5],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  N: [
    [-50, -40, -30, -30, -30, -30, -40, -50],
    [-40, -20, 0, 0, 0, 0, -20, -40],
    [-30, 0, 14, 18, 18, 14, 0, -30],
    [-30, 5, 18, 24, 24, 18, 5, -30],
    [-30, 0, 18, 24, 24, 18, 0, -30],
    [-30, 5, 12, 16, 16, 12, 5, -30],
    [-40, -20, 0, 5, 5, 0, -20, -40],
    [-50, -40, -30, -30, -30, -30, -40, -50],
  ],
  B: [
    [-20, -10, -10, -10, -10, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 8, 12, 12, 8, 0, -10],
    [-10, 6, 8, 12, 12, 8, 6, -10],
    [-10, 0, 12, 12, 12, 12, 0, -10],
    [-10, 10, 10, 10, 10, 10, 10, -10],
    [-10, 8, 0, 0, 0, 0, 8, -10],
    [-20, -10, -10, -10, -10, -10, -10, -20],
  ],
  R: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [6, 12, 12, 12, 12, 12, 12, 6],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [0, 0, 0, 6, 6, 0, 0, 0],
  ],
  Q: [
    [-20, -10, -10, -5, -5, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 5, 5, 5, 5, 0, -10],
    [-5, 0, 5, 5, 5, 5, 0, -5],
    [0, 0, 5, 5, 5, 5, 0, -5],
    [-10, 5, 5, 5, 5, 5, 0, -10],
    [-10, 0, 5, 0, 0, 0, 0, -10],
    [-20, -10, -10, -5, -5, -10, -10, -20],
  ],
  K: [
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-20, -30, -30, -40, -40, -30, -30, -20],
    [-10, -20, -20, -20, -20, -20, -20, -10],
    [20, 20, 0, 0, 0, 0, 20, 20],
    [20, 32, 12, 0, 0, 12, 32, 20],
  ],
};

export function cloneBoard(board) {
  return board.map((r) => r.slice());
}

const inBounds = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

export function findKing(board, color) {
  const target = `${color}K`;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === target) return [r, c];
    }
  }
  return null;
}

export function isSquareAttacked(board, row, col, byColor) {
  // Pawn attacks
  const pawnDir = byColor === "w" ? 1 : -1;
  for (const dc of [-1, 1]) {
    const pr = row + pawnDir;
    const pc = col + dc;
    if (inBounds(pr, pc) && board[pr][pc] === `${byColor}P`) return true;
  }

  // Knight attacks
  const knightJumps = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightJumps) {
    const nr = row + dr;
    const nc = col + dc;
    if (inBounds(nr, nc) && board[nr][nc] === `${byColor}N`) return true;
  }

  // King attacks
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (inBounds(nr, nc) && board[nr][nc] === `${byColor}K`) return true;
    }
  }

  // Diagonal sliding (Bishop / Queen)
  for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    let nr = row + dr;
    let nc = col + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p[0] === byColor && (p[1] === "B" || p[1] === "Q")) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // Straight sliding (Rook / Queen)
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    let nr = row + dr;
    let nc = col + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p[0] === byColor && (p[1] === "R" || p[1] === "Q")) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return false;
}

export function isInCheck(board, color) {
  const king = findKing(board, color);
  if (!king) return false;
  return isSquareAttacked(board, king[0], king[1], color === "w" ? "b" : "w");
}

function getPseudoMovesForSquare(board, r, c, castling, enPassant) {
  const piece = board[r][c];
  if (!piece) return [];
  const color = piece[0];
  const type = piece[1];
  const opp = color === "w" ? "b" : "w";
  const moves = [];

  if (type === "P") {
    const dir = color === "w" ? -1 : 1;
    const startRow = color === "w" ? 6 : 1;
    const nr = r + dir;
    if (inBounds(nr, c) && !board[nr][c]) {
      moves.push({ fr: r, fc: c, tr: nr, tc: c });
      if (r === startRow && !board[r + dir * 2][c]) {
        moves.push({ fr: r, fc: c, tr: r + dir * 2, tc: c, isDoublePawn: true });
      }
    }
    for (const dc of [-1, 1]) {
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      if (board[nr][nc]?.[0] === opp) {
        moves.push({ fr: r, fc: c, tr: nr, tc: nc });
      } else if (enPassant && enPassant[0] === nr && enPassant[1] === nc) {
        moves.push({ fr: r, fc: c, tr: nr, tc: nc, isEnPassant: true });
      }
    }
  } else if (type === "N") {
    for (const [dr, dc] of [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc) && board[nr][nc]?.[0] !== color) {
        moves.push({ fr: r, fc: c, tr: nr, tc: nc });
      }
    }
  } else if (type === "B" || type === "R" || type === "Q") {
    const dirs = [];
    if (type === "B" || type === "Q") dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    if (type === "R" || type === "Q") dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        const target = board[nr][nc];
        if (!target) {
          moves.push({ fr: r, fc: c, tr: nr, tc: nc });
        } else {
          if (target[0] === opp) moves.push({ fr: r, fc: c, tr: nr, tc: nc });
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  } else if (type === "K") {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && board[nr][nc]?.[0] !== color) {
          moves.push({ fr: r, fc: c, tr: nr, tc: nc });
        }
      }
    }
    // Castling
    const homeRow = color === "w" ? 7 : 0;
    if (castling && r === homeRow && c === 4 && !isSquareAttacked(board, homeRow, 4, opp)) {
      if (
        castling[`${color}K`] &&
        board[homeRow][7] === `${color}R` &&
        !board[homeRow][5] &&
        !board[homeRow][6] &&
        !isSquareAttacked(board, homeRow, 5, opp) &&
        !isSquareAttacked(board, homeRow, 6, opp)
      ) {
        moves.push({ fr: homeRow, fc: 4, tr: homeRow, tc: 6, isCastle: "K" });
      }
      if (
        castling[`${color}Q`] &&
        board[homeRow][0] === `${color}R` &&
        !board[homeRow][1] &&
        !board[homeRow][2] &&
        !board[homeRow][3] &&
        !isSquareAttacked(board, homeRow, 3, opp) &&
        !isSquareAttacked(board, homeRow, 2, opp)
      ) {
        moves.push({ fr: homeRow, fc: 4, tr: homeRow, tc: 2, isCastle: "Q" });
      }
    }
  }

  return moves;
}

export function applyMove(board, move, castling) {
  const next = cloneBoard(board);
  const nextCastling = { ...castling };
  const piece = next[move.fr][move.fc];
  let captured = next[move.tr][move.tc];

  if (move.isEnPassant) {
    captured = next[move.fr][move.tc];
    next[move.fr][move.tc] = null;
  }

  // Handle promotion (always promote to Queen for strength)
  let placed = piece;
  if (piece === "wP" && move.tr === 0) placed = "wQ";
  if (piece === "bP" && move.tr === 7) placed = "bQ";

  next[move.tr][move.tc] = placed;
  next[move.fr][move.fc] = null;

  // Handle castling rook shift
  if (move.isCastle === "K") {
    next[move.fr][5] = next[move.fr][7];
    next[move.fr][7] = null;
  } else if (move.isCastle === "Q") {
    next[move.fr][3] = next[move.fr][0];
    next[move.fr][0] = null;
  }

  // Update castling rights
  if (piece === "wK") { nextCastling.wK = false; nextCastling.wQ = false; }
  if (piece === "bK") { nextCastling.bK = false; nextCastling.bQ = false; }
  if (move.fr === 7 && move.fc === 0) nextCastling.wQ = false;
  if (move.fr === 7 && move.fc === 7) nextCastling.wK = false;
  if (move.fr === 0 && move.fc === 0) nextCastling.bQ = false;
  if (move.fr === 0 && move.fc === 7) nextCastling.bK = false;
  if (move.tr === 7 && move.tc === 0) nextCastling.wQ = false;
  if (move.tr === 7 && move.tc === 7) nextCastling.wK = false;
  if (move.tr === 0 && move.tc === 0) nextCastling.bQ = false;
  if (move.tr === 0 && move.tc === 7) nextCastling.bK = false;

  const nextEnPassant = move.isDoublePawn
    ? [(move.fr + move.tr) / 2, move.fc]
    : null;

  return { board: next, castling: nextCastling, enPassant: nextEnPassant, captured };
}

export function getLegalMoves(board, color, castling, enPassant) {
  const legal = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c]?.[0] !== color) continue;
      const pseudo = getPseudoMovesForSquare(board, r, c, castling, enPassant);
      for (const mv of pseudo) {
        const res = applyMove(board, mv, castling);
        if (!isInCheck(res.board, color)) {
          legal.push(mv);
        }
      }
    }
  }
  return legal;
}

// Evaluate board from Black's perspective (positive = Black is winning)
function evaluateBoard(board) {
  let score = 0;
  let blackBishops = 0;
  let whiteBishops = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const color = p[0];
      const type = p[1];
      const base = PIECE_VALUES[type];
      const pstRow = color === "w" ? r : 7 - r;
      const positional = PST[type][pstRow][c];

      if (color === "b") {
        score += base + positional;
        if (type === "B") blackBishops++;
      } else {
        score -= base + positional;
        if (type === "B") whiteBishops++;
      }
    }
  }

  // Bishop pair bonus
  if (blackBishops >= 2) score += 35;
  if (whiteBishops >= 2) score -= 35;

  return score;
}

// MVV-LVA move ordering for massive alpha-beta pruning speedups
function orderMoves(board, moves) {
  return moves.slice().sort((a, b) => {
    const capA = a.isEnPassant ? 100 : (board[a.tr][a.tc] ? PIECE_VALUES[board[a.tr][a.tc][1]] : 0);
    const capB = b.isEnPassant ? 100 : (board[b.tr][b.tc] ? PIECE_VALUES[board[b.tr][b.tc][1]] : 0);
    const atkA = board[a.fr][a.fc] ? PIECE_VALUES[board[a.fr][a.fc][1]] : 0;
    const atkB = board[b.fr][b.fc] ? PIECE_VALUES[board[b.fr][b.fc][1]] : 0;
    const promoA = (board[a.fr][a.fc]?.[1] === "P" && (a.tr === 0 || a.tr === 7)) ? 800 : 0;
    const promoB = (board[b.fr][b.fc]?.[1] === "P" && (b.tr === 0 || b.tr === 7)) ? 800 : 0;
    const scoreA = capA * 10 - atkA + promoA + (a.isCastle ? 120 : 0);
    const scoreB = capB * 10 - atkB + promoB + (b.isCastle ? 120 : 0);
    return scoreB - scoreA;
  });
}

// Quiescence search prevents horizon blunders on captures
function quiesce(board, color, castling, enPassant, alpha, beta, depthLeft) {
  const standPat = color === "b" ? evaluateBoard(board) : -evaluateBoard(board);
  if (standPat >= beta) return beta;
  if (standPat > alpha) alpha = standPat;
  if (depthLeft <= 0) return alpha;

  const legal = getLegalMoves(board, color, castling, enPassant).filter(
    (m) => Boolean(board[m.tr][m.tc]) || m.isEnPassant || (board[m.fr][m.fc]?.[1] === "P" && (m.tr === 0 || m.tr === 7))
  );
  const ordered = orderMoves(board, legal);
  const opp = color === "w" ? "b" : "w";

  for (const mv of ordered) {
    const res = applyMove(board, mv, castling);
    const score = -quiesce(res.board, opp, res.castling, res.enPassant, -beta, -alpha, depthLeft - 1);
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }
  return alpha;
}

function negamax(board, depth, alpha, beta, color, castling, enPassant) {
  const legal = getLegalMoves(board, color, castling, enPassant);

  if (legal.length === 0) {
    if (isInCheck(board, color)) {
      return -100000 - depth * 100; // Prefer faster mates, delay getting mated
    }
    return 0; // Stalemate
  }

  if (depth === 0) {
    return quiesce(board, color, castling, enPassant, alpha, beta, 3);
  }

  const ordered = orderMoves(board, legal);
  const opp = color === "w" ? "b" : "w";
  let best = -Infinity;

  for (const mv of ordered) {
    const res = applyMove(board, mv, castling);
    const score = -negamax(res.board, depth - 1, -beta, -alpha, opp, res.castling, res.enPassant);
    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }

  return best;
}

// Compute strongest move for Black (depth 3 + quiescence search — ruthless & fast)
export function findBestMove(board, color, castling, enPassant, depth = 3) {
  const legal = getLegalMoves(board, color, castling, enPassant);
  if (legal.length === 0) return null;

  const ordered = orderMoves(board, legal);
  const opp = color === "w" ? "b" : "w";
  let bestMove = ordered[0];
  let bestScore = -Infinity;
  let alpha = -Infinity;
  const beta = Infinity;

  for (const mv of ordered) {
    const res = applyMove(board, mv, castling);
    const score = -negamax(res.board, depth - 1, -beta, -alpha, opp, res.castling, res.enPassant);
    if (score > bestScore) {
      bestScore = score;
      bestMove = mv;
    }
    if (score > alpha) alpha = score;
  }

  return bestMove;
}

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

export function formatAlgebraic(piece, move, captured, givesCheck, isCheckmate) {
  if (move.isCastle === "K") return isCheckmate ? "O-O#" : givesCheck ? "O-O+" : "O-O";
  if (move.isCastle === "Q") return isCheckmate ? "O-O-O#" : givesCheck ? "O-O-O+" : "O-O-O";
  const type = piece[1] === "P" ? "" : piece[1];
  const dest = `${FILES[move.tc]}${8 - move.tr}`;
  const cap = captured ? (piece[1] === "P" ? `${FILES[move.fc]}×` : "×") : "";
  const promo = piece[1] === "P" && (move.tr === 0 || move.tr === 7) ? "=Q" : "";
  const suffix = isCheckmate ? "#" : givesCheck ? "+" : "";
  return `${type}${cap}${dest}${promo}${suffix}`;
}
