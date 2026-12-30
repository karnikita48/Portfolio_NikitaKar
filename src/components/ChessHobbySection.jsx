import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaRedo } from "react-icons/fa";
import { ChessPieceSvg } from "./ChessPieces";
import {
  INITIAL_BOARD,
  INITIAL_CASTLING,
  applyMove,
  cloneBoard,
  findBestMove,
  findKing,
  formatAlgebraic,
  getLegalMoves,
  isInCheck,
} from "../utils/chessEngine";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const START_COUNTS = { P: 8, R: 2, N: 2, B: 2, Q: 1 };
const CAPTURE_ORDER = ["Q", "R", "B", "N", "P"];
const PIECE_VALUE = { P: 1, N: 3, B: 3, R: 5, Q: 9 };

function computeCaptured(board) {
  const counts = {
    w: { P: 0, R: 0, N: 0, B: 0, Q: 0 },
    b: { P: 0, R: 0, N: 0, B: 0, Q: 0 },
  };
  let whiteScore = 0;
  let blackScore = 0;

  for (const row of board) {
    for (const cell of row) {
      if (!cell) continue;
      const side = cell[0];
      const type = cell[1];
      if (type !== "K") {
        counts[side][type] += 1;
        if (side === "w") whiteScore += PIECE_VALUE[type];
        else blackScore += PIECE_VALUE[type];
      }
    }
  }

  const whiteLost = [];
  const blackLost = [];
  for (const t of CAPTURE_ORDER) {
    for (let i = 0; i < START_COUNTS[t] - counts.w[t]; i++) whiteLost.push(`w${t}`);
    for (let i = 0; i < START_COUNTS[t] - counts.b[t]; i++) blackLost.push(`b${t}`);
  }

  return {
    whiteCaptured: blackLost,
    blackCaptured: whiteLost,
    diff: whiteScore - blackScore,
  };
}

export default function ChessHobbySection({ chessImage }) {
  const [board, setBoard] = useState(() => cloneBoard(INITIAL_BOARD));
  const [castling, setCastling] = useState({ ...INITIAL_CASTLING });
  const [enPassant, setEnPassant] = useState(null);
  const [turn, setTurn] = useState("w");
  const [selected, setSelected] = useState(null);
  const [dragFrom, setDragFrom] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [lastMove, setLastMove] = useState(null);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState("White to move");
  const [gameOver, setGameOver] = useState(false);

  const aiTimerRef = useRef(null);
  const thinking = turn === "b" && !gameOver;

  // All legal moves for the current side to move
  const allLegalMoves = useMemo(
    () => getLegalMoves(board, turn, castling, enPassant),
    [board, turn, castling, enPassant]
  );

  // Map legal destination squares for the selected or dragged piece
  const activeOrigin = selected || dragFrom;
  const activeTargets = useMemo(() => {
    const map = new Map();
    if (!activeOrigin) return map;
    for (const mv of allLegalMoves) {
      if (mv.fr === activeOrigin[0] && mv.fc === activeOrigin[1]) {
        map.set(`${mv.tr},${mv.tc}`, mv);
      }
    }
    return map;
  }, [activeOrigin, allLegalMoves]);

  // Highlight king if currently in check
  const checkedKing = useMemo(() => {
    if (isInCheck(board, turn)) return findKing(board, turn);
    return null;
  }, [board, turn]);

  const captured = useMemo(() => computeCaptured(board), [board]);

  const commitMove = useCallback((currBoard, mv, currCastling, currTurn) => {
    const piece = currBoard[mv.fr][mv.fc];
    const res = applyMove(currBoard, mv, currCastling);
    const nextTurn = currTurn === "w" ? "b" : "w";

    const oppInCheck = isInCheck(res.board, nextTurn);
    const oppLegal = getLegalMoves(res.board, nextTurn, res.castling, res.enPassant);
    const isMate = oppInCheck && oppLegal.length === 0;
    const isStale = !oppInCheck && oppLegal.length === 0;

    const notation = formatAlgebraic(piece, mv, res.captured, oppInCheck, isMate);

    setBoard(res.board);
    setCastling(res.castling);
    setEnPassant(res.enPassant);
    setLastMove({ from: [mv.fr, mv.fc], to: [mv.tr, mv.tc] });
    setSelected(null);
    setDragFrom(null);
    setDragOver(null);
    setHistory((h) => [...h, notation]);
    setTurn(nextTurn);

    if (isMate) {
      setGameOver(true);
      setStatus(currTurn === "b" ? "Checkmate — Engine wins" : "Checkmate — You win");
    } else if (isStale) {
      setGameOver(true);
      setStatus("Draw — Stalemate");
    } else if (oppInCheck) {
      setStatus(nextTurn === "w" ? "Check — White to move" : "Check — Calculating...");
    } else {
      setStatus(nextTurn === "w" ? "White to move" : "Calculating...");
    }
  }, []);

  // Ruthless Minimax + Alpha-Beta (Depth 3 + Quiescence Search) for Black
  useEffect(() => {
    if (turn !== "b" || gameOver) return;

    aiTimerRef.current = setTimeout(() => {
      const best = findBestMove(board, "b", castling, enPassant, 3);
      if (best) {
        commitMove(board, best, castling, "b");
      }
    }, 180);

    return () => clearTimeout(aiTimerRef.current);
  }, [turn, gameOver, board, castling, enPassant, commitMove]);

  const handleSquareClick = (r, c) => {
    if (gameOver || thinking || turn !== "w") return;

    const key = `${r},${c}`;
    const targetMove = activeTargets.get(key);
    if (selected && targetMove) {
      commitMove(board, targetMove, castling, "w");
      return;
    }

    const piece = board[r][c];
    if (piece && piece[0] === "w") {
      if (selected && selected[0] === r && selected[1] === c) {
        setSelected(null);
      } else {
        setSelected([r, c]);
      }
    } else {
      setSelected(null);
    }
  };

  // Drag-and-drop support alongside click-to-move
  const handleDragStart = (e, r, c) => {
    if (gameOver || thinking || turn !== "w") {
      e.preventDefault();
      return;
    }
    const piece = board[r][c];
    if (!piece || piece[0] !== "w") {
      e.preventDefault();
      return;
    }
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", `${r},${c}`);
    setSelected([r, c]);
    setDragFrom([r, c]);
  };

  const handleDragOver = (e, r, c) => {
    if (!dragFrom) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (!dragOver || dragOver[0] !== r || dragOver[1] !== c) {
      setDragOver([r, c]);
    }
  };

  const handleDrop = (e, r, c) => {
    e.preventDefault();
    if (gameOver || thinking || turn !== "w") return;
    const key = `${r},${c}`;
    const mv = activeTargets.get(key);
    if (mv) {
      commitMove(board, mv, castling, "w");
    } else {
      setDragFrom(null);
      setDragOver(null);
    }
  };

  const handleDragEnd = () => {
    setDragFrom(null);
    setDragOver(null);
  };

  const handleReset = () => {
    clearTimeout(aiTimerRef.current);
    setBoard(cloneBoard(INITIAL_BOARD));
    setCastling({ ...INITIAL_CASTLING });
    setEnPassant(null);
    setTurn("w");
    setSelected(null);
    setDragFrom(null);
    setDragOver(null);
    setLastMove(null);
    setHistory([]);
    setGameOver(false);
    setStatus("White to move");
  };

  const movePairs = useMemo(() => {
    const pairs = [];
    for (let i = 0; i < history.length; i += 2) {
      pairs.push({
        num: Math.floor(i / 2) + 1,
        white: history[i] || "",
        black: history[i + 1] || "",
      });
    }
    return pairs.slice(-5);
  }, [history]);

  return (
    <section id="hobbies" className="story-section fullbleed-section chess-section">
      {/* Full-bleed monochrome chess cinema backdrop */}
      <div className="section-bg-photo" aria-hidden="true">
        <img src={chessImage} alt="" />
      </div>
      <div className="section-bg-scrim scrim-strong" aria-hidden="true" />
      <div className="chess-bg-pattern" aria-hidden="true" />

      <div className="section-container chess-grid">
        {/* LEFT: Clean Hobbies Narrative */}
        <div className="chess-info-col">
          <span className="chapter-eyebrow">CHAPTER VII · HOBBIES</span>
          <h2 className="chapter-title">Chess &amp; Quiet Strategy</h2>
          <p className="chapter-narration">
            Outside of code, I love playing chess. Every match sharpens the same
            discipline I bring to Python engineering — patience, pattern recognition,
            and calculating several moves ahead. Try beating the board.
          </p>
        </div>

        {/* RIGHT: Clean Flat 2D Monochrome Playable 8x8 Chessboard */}
        <div className="chess-board-col">
          <div className="chess-board-card">
            <div className="board-toolbar">
              <div className="turn-status">
                <span className={`turn-indicator ${turn === "w" ? "white" : "black"} ${thinking ? "pulsing" : ""}`} />
                <span>{status}</span>
              </div>

              <div className="board-actions">
                <span
                  className="mini-pill active"
                  title="Depth-3 Minimax with Alpha-Beta Pruning & Quiescence Search"
                >
                  Hard Mode
                </span>
                <button type="button" className="mini-pill" onClick={handleReset}>
                  <FaRedo /> Reset
                </button>
              </div>
            </div>

            {/* Captured pieces (Black's tray) */}
            <div className="captured-strip" aria-label="Captured white pieces">
              <span className="captured-side-label">BLACK</span>
              <div className="captured-pieces">
                {captured.blackCaptured.length === 0 ? (
                  <span className="captured-empty">—</span>
                ) : (
                  captured.blackCaptured.map((code, idx) => (
                    <span key={`${code}-${idx}`} className="captured-mini">
                      <ChessPieceSvg code={code} />
                    </span>
                  ))
                )}
              </div>
              {captured.diff < 0 && (
                <span className="material-badge">+{Math.abs(captured.diff)}</span>
              )}
            </div>

            {/* Flat 2D 8x8 Board */}
            <div className="chess-2d-wrap">
              <div className="chess-board" role="grid" aria-label="Interactive 2D black and white chess board">
                {board.map((row, r) =>
                  row.map((piece, c) => {
                    const isLight = (r + c) % 2 === 0;
                    const key = `${r},${c}`;
                    const isSelected = selected?.[0] === r && selected?.[1] === c;
                    const isDragTarget = dragOver?.[0] === r && dragOver?.[1] === c;
                    const isTarget = activeTargets.has(key);
                    const isCapture =
                      isTarget && (Boolean(piece) || Boolean(activeTargets.get(key)?.isEnPassant));
                    const isChecked = checkedKing?.[0] === r && checkedKing?.[1] === c;
                    const isLast =
                      (lastMove?.from[0] === r && lastMove?.from[1] === c) ||
                      (lastMove?.to[0] === r && lastMove?.to[1] === c);
                    const canDrag = !gameOver && !thinking && turn === "w" && piece?.[0] === "w";

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleSquareClick(r, c)}
                        onDragOver={(e) => handleDragOver(e, r, c)}
                        onDrop={(e) => handleDrop(e, r, c)}
                        className={[
                          "chess-square",
                          isLight ? "light" : "dark",
                          isSelected ? "selected" : "",
                          isLast ? "last-move" : "",
                          isChecked ? "in-check" : "",
                          isDragTarget && isTarget ? "drag-hover" : "",
                          isTarget ? (isCapture ? "target-capture" : "target-empty") : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        aria-label={`${FILES[c]}${8 - r}${piece ? ` ${piece}` : ""}`}
                      >
                        {c === 0 && <span className="coord-rank">{8 - r}</span>}
                        {r === 7 && <span className="coord-file">{FILES[c]}</span>}
                        {piece && (
                          <span
                            className={`chess-piece-wrap ${canDrag ? "draggable" : ""}`}
                            draggable={canDrag}
                            onDragStart={(e) => handleDragStart(e, r, c)}
                            onDragEnd={handleDragEnd}
                          >
                            <ChessPieceSvg code={piece} />
                          </span>
                        )}
                        {isTarget && !isCapture && <span className="move-dot" />}
                        {isCapture && <span className="capture-ring" />}
                      </button>
                    );
                  })
                )}
              </div>

              {gameOver && (
                <div className="chess-gameover-overlay" role="status">
                  <div className="chess-gameover-card">
                    <span className="chapter-eyebrow">MATCH COMPLETE</span>
                    <p className="chess-gameover-title">{status}</p>
                    <button type="button" className="mini-pill active" onClick={handleReset}>
                      <FaRedo /> Play Again
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Captured pieces (White's tray) */}
            <div className="captured-strip bottom" aria-label="Captured black pieces">
              <span className="captured-side-label">WHITE</span>
              <div className="captured-pieces">
                {captured.whiteCaptured.length === 0 ? (
                  <span className="captured-empty">—</span>
                ) : (
                  captured.whiteCaptured.map((code, idx) => (
                    <span key={`${code}-${idx}`} className="captured-mini">
                      <ChessPieceSvg code={code} />
                    </span>
                  ))
                )}
              </div>
              {captured.diff > 0 && (
                <span className="material-badge">+{captured.diff}</span>
              )}
            </div>

            <div className="move-log">
              <span className="move-log-label">MOVES</span>
              {movePairs.length === 0 ? (
                <span className="move-log-empty">Click or drag White pieces to play.</span>
              ) : (
                <div className="move-pairs">
                  {movePairs.map((mp) => (
                    <span key={mp.num} className="move-pair">
                      <b>{mp.num}.</b> {mp.white} {mp.black}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
