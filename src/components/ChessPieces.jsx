// Crisp, high-contrast monochrome Staunton-style SVG chess pieces.
// Works identically on macOS, Windows, Linux, and mobile browsers.

export function ChessPieceSvg({ code }) {
  const isWhite = code[0] === "w";
  const type = code[1];

  const fill = isWhite ? "#f4f5f7" : "#0b0d11";
  const stroke = isWhite ? "#111318" : "#d8dce3";
  const detail = isWhite ? "#252932" : "#aeb4bf";

  const paths = {
    P: (
      <>
        <circle cx="22.5" cy="12" r="5" />
        <path d="M16.5 22c0-3.2 2.7-5 6-5s6 1.8 6 5c0 2.1-1.1 3.7-2.7 4.6L29 34H16l3.2-7.4C17.6 25.7 16.5 24.1 16.5 22z" />
        <rect x="12" y="34" width="21" height="4.5" rx="2" />
      </>
    ),
    R: (
      <>
        <path d="M11 10h5v4h4v-4h5v4h4v-4h5v7l-3 3v12l3 3v3.5H11V35l3-3V20l-3-3z" />
        <line x1="14" y1="20" x2="31" y2="20" stroke={detail} strokeWidth="1.6" />
        <line x1="14" y1="32" x2="31" y2="32" stroke={detail} strokeWidth="1.6" />
      </>
    ),
    N: (
      <>
        <path d="M14 35l2-9c0-5 2.5-10 7.5-13l-1.5-4c3 1 5.5 2.8 7 5.2l3 1.3c1.6.7 2.5 2.3 2 4l-1.5 5c-.3 1-1.3 1.7-2.4 1.5l-3.6-.7c-1.8 1.5-2.5 3.6-2 6l1.5 3.7H14z" />
        <circle cx="25.5" cy="16.5" r="1.4" fill={detail} stroke="none" />
        <rect x="11.5" y="34.5" width="22" height="4" rx="2" />
      </>
    ),
    B: (
      <>
        <circle cx="22.5" cy="7.5" r="2.6" />
        <path d="M22.5 10.5c-4.8 3.2-7.5 7.4-7.5 11.5 0 3.2 1.7 5.5 4.2 6.8L16 34.5h13l-3.2-5.7c2.5-1.3 4.2-3.6 4.2-6.8 0-4.1-2.7-8.3-7.5-11.5z" />
        <line x1="19" y1="20.5" x2="26" y2="20.5" stroke={detail} strokeWidth="1.7" />
        <line x1="22.5" y1="17" x2="22.5" y2="24" stroke={detail} strokeWidth="1.7" />
        <rect x="12" y="34.5" width="21" height="4" rx="2" />
      </>
    ),
    Q: (
      <>
        <circle cx="9.5" cy="13" r="2.3" />
        <circle cx="16" cy="9.5" r="2.3" />
        <circle cx="22.5" cy="8" r="2.5" />
        <circle cx="29" cy="9.5" r="2.3" />
        <circle cx="35.5" cy="13" r="2.3" />
        <path d="M10.5 15.5l4.2 12.5 1.8 6.5h12l1.8-6.5 4.2-12.5L28 22l-5.5-11-5.5 11z" />
        <path d="M14 29h17" stroke={detail} strokeWidth="1.5" fill="none" />
        <rect x="12" y="34.5" width="21" height="4" rx="2" />
      </>
    ),
    K: (
      <>
        <path d="M22.5 6v6.5M19 9.2h7" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M15.5 29c-3.8-2.4-6-6.2-5-10 1-3.8 4.8-5.5 8.5-3.8l3.5 2.3 3.5-2.3c3.7-1.7 7.5 0 8.5 3.8 1 3.8-1.2 7.6-5 10L29 34.5H16z" />
        <path d="M15 29.5h15" stroke={detail} strokeWidth="1.6" fill="none" />
        <rect x="12" y="34.5" width="21" height="4" rx="2" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 45 45"
      className={`chess-piece-svg ${isWhite ? "piece-white" : "piece-black"}`}
      fill={fill}
      stroke={stroke}
      strokeWidth="1.8"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[type]}
    </svg>
  );
}
