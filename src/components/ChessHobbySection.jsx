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

export default function ChessHobbySection({ chessImage }) {
  const [board, setBoard] = useState(() => cloneBoard(INITIAL_BOARD));
  const [castling, setCastling] = useState({ ...INITIAL_CASTLING });
  const [enPassant, setEnPassant] = useState(null);
  const [turn, setTurn] = useState("w");
  const [selected, setSelected] = useState(null);
  const [lastMove, setLastMove] = useState(null);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState("White to move");
  const [gameOver, setGameOver] = useState(false);

  const aiTimerRef = useRef(null);
  const thinking = turn === "b" && !gameOver;

  // Compute all true legal moves for the current side to move
  const allLegalMoves = useMemo(
    () => getLegalMoves(board, turn, castling, enPassant),
    [board, turn, castling, enPassant]
  );

  // Map legal destination squares for the selected piece
  const selectedTargets = useMemo(() => {
    const map = new Map();
    if (!selected) return map;
    for (const mv of allLegalMoves) {
      if (mv.fr === selected[0] && mv.fc === selected[1]) {
        map.set(`${mv.tr},${mv.tc}`, mv);
      }
    }
    return map;
  }, [selected, allLegalMoves]);

  // Highlight king if currently in check
  const checkedKing = useMemo(() => {
    if (isInCheck(board, turn)) return findKing(board, turn);
    return null;
  }, [board, turn]);

  const commitMove = useCallback(
    (currBoard, mv, currCastling, currTurn) => {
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
      setHistory((h) => [...h, notation]);
      setTurn(nextTurn);

      if (isMate) {
        setGameOver(true);
        setStatus(
          currTurn === "b"
            ? "Checkmate — Engine wins"
            : "Checkmate — You win"
        );
      } else if (isStale) {
        setGameOver(true);
        setStatus("Draw — Stalemate");
      } else if (oppInCheck) {
        setStatus(nextTurn === "w" ? "Check — White to move" : "Check — Calculating...");
      } else {
        setStatus(nextTurn === "w" ? "White to move" : "Calculating...");
      }
    },
    []
  );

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
    const targetMove = selectedTargets.get(key);
    if (targetMove) {
      commitMove(board, targetMove, castling, "w");
      return;
    }

    const piece = board[r][c];
    if (piece && piece[0] === "w") {
      setSelected([r, c]);
    } else {
      setSelected(null);
    }
  };

  const handleReset = () => {
    clearTimeout(aiTimerRef.current);
    setBoard(cloneBoard(INITIAL_BOARD));
    setCastling({ ...INITIAL_CASTLING });
    setEnPassant(null);
    setTurn("w");
    setSelected(null);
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
      {/* Full-bleed animated monochrome chess cinema backdrop */}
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

        {/* RIGHT: Hard Mode Playable 8x8 Monochrome Chessboard */}
        <div className="chess-board-col">
          <div className="chess-board-card">
            <div className="board-toolbar">
              <div className="turn-status">
                <span className={`turn-indicator ${turn === "w" ? "white" : "black"}`} />
                <span>{status}</span>
              </div>

              <div className="board-actions">
                <span className="mini-pill active" title="Depth-3 Minimax with Alpha-Beta Pruning & Quiescence Search">
                  Hard Mode
                </span>
                <button type="button" className="mini-pill" onClick={handleReset}>
                  <FaRedo /> Reset
                </button>
              </div>
            </div>

            <div className="chess-board" role="grid" aria-label="Interactive hard monochrome chess board">
              {board.map((row, r) =>
                row.map((piece, c) => {
                  const isLight = (r + c) % 2 === 0;
                  const key = `${r},${c}`;
                  const isSelected = selected?.[0] === r && selected?.[1] === c;
                  const isTarget = selectedTargets.has(key);
                  const isCapture = isTarget && Boolean(piece);
                  const isChecked = checkedKing?.[0] === r && checkedKing?.[1] === c;
                  const isLast =
                    (lastMove?.from[0] === r && lastMove?.from[1] === c) ||
                    (lastMove?.to[0] === r && lastMove?.to[1] === c);

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSquareClick(r, c)}
                      className={[
                        "chess-square",
                        isLight ? "light" : "dark",
                        isSelected ? "selected" : "",
                        isLast ? "last-move" : "",
                        isChecked ? "in-check" : "",
                        isTarget ? (isCapture ? "target-capture" : "target-empty") : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      aria-label={`${FILES[c]}${8 - r}${piece ? ` ${piece}` : ""}`}
                    >
                      {c === 0 && <span className="coord-rank">{8 - r}</span>}
                      {r === 7 && <span className="coord-file">{FILES[c]}</span>}
                      {piece && <ChessPieceSvg code={piece} />}
                      {isTarget && !isCapture && <span className="move-dot" />}
                    </button>
                  );
                })
              )}
            </div>

            <div className="move-log">
              <span className="move-log-label">MOVES</span>
              {movePairs.length === 0 ? (
                <span className="move-log-empty">You play White. Good luck winning.</span>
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
