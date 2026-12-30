// Clean, flat 2D Neo-style monochrome chess pieces inspired by classic tournament boards.
// Crisp solid two-tone shading (strictly black, charcoal, silver, and white) with bold
// outlines so every piece is unmistakably clear on both light and dark squares.

export function ChessPieceSvg({ code }) {
  const isWhite = code[0] === "w";
  const type = code[1];

  const fill = isWhite ? "#f7f8fa" : "#22252b";
  const shade = isWhite ? "#d6dbe3" : "#444a54";
  const stroke = isWhite ? "#252930" : "#0b0d10";
  const detail = isWhite ? "#252930" : "#cfd5df";

  const pieces = {
    P: (
      <>
        {/* Pawn head */}
        <circle cx="22.5" cy="12.5" r="5.6" fill={fill} stroke={stroke} strokeWidth="2.2" />
        {/* Pawn collar */}
        <path
          d="M15.8 19.6c0-1.4 3-2.1 6.7-2.1s6.7.7 6.7 2.1c0 1.4-1.3 2.5-3.4 2.8-1.1.2-2.2.3-3.3.3s-2.2-.1-3.3-.3c-2.1-.3-3.4-1.4-3.4-2.8z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Pawn body */}
        <path
          d="M18.2 22.3c-.6 4.8-2.4 9-5.3 12.1-.9 1-1.3 2-1.3 3.1v1.7c0 1.1.9 2 2 2h17.8c1.1 0 2-.9 2-2v-1.7c0-1.1-.4-2.1-1.3-3.1-2.9-3.1-4.7-7.3-5.3-12.1H18.2z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Flat two-tone side shading */}
        <path
          d={
            isWhite
              ? "M25.6 22.9c.7 4.7 2.4 8.8 5.2 11.7.8.8 1.2 1.7 1.2 2.8v1.4h-5.6c.3-3.5-.1-8.5-1.6-15.9h.8z"
              : "M19.4 22.9c-.7 4.7-2.4 8.8-5.2 11.7-.8.8-1.2 1.7-1.2 2.8v1.4h4.8c-.3-3.5.1-8.5 1.6-15.9h0z"
          }
          fill={shade}
          stroke="none"
          opacity={isWhite ? "0.95" : "0.65"}
        />
        <line x1="12.5" y1="36.2" x2="32.5" y2="36.2" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      </>
    ),

    R: (
      <>
        {/* Rook battlements & turret */}
        <path
          d="M11 8.5h5.2v4.3h3.6V8.5h5.4v4.3h3.6V8.5H34v9.2l-3.6 3.1v10.2l3.8 4.4v3.8c0 1.1-.9 2-2 2H12.8c-1.1 0-2-.9-2-2v-3.8l3.8-4.4V20.8L11 17.7V8.5z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Flat two-tone side shading */}
        <path
          d={
            isWhite
              ? "M26.5 20.5h2.6v10.8l3.7 4.2v3.6h-6.3V20.5z"
              : "M15.8 20.5h3v18.6h-6.8v-3.6l3.8-4.2V20.5z"
          }
          fill={shade}
          stroke="none"
          opacity={isWhite ? "0.95" : "0.6"}
        />
        <line x1="11.8" y1="17.5" x2="33.2" y2="17.5" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        <line x1="14.5" y1="20.8" x2="30.5" y2="20.8" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" />
        <line x1="14.5" y1="31" x2="30.5" y2="31" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" />
        <line x1="11.8" y1="36.2" x2="33.2" y2="36.2" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      </>
    ),

    N: (
      <>
        {/* Knight rounded Neo profile */}
        <path
          d="M12.4 39.2v-2.4c0-1.1.4-2.1 1.2-2.9l2.9-3c1.6-1.7 2.4-3.9 2.4-6.2v-.8c-1.7 1.3-3.8 2.2-5.9 2.2-1.8 0-3-1-3-2.5 0-1.2.6-2.2 1.6-3.1l4.8-4.3c.4-3.2 2.4-5.9 5.5-7.2l-1.1-3.3c3.5.3 6.2 2 7.8 4.4 4.1 1.4 6.9 5.4 6.9 10.6 0 4.3-1.4 8.8-4.1 12.6l1.8 2.3c.6.8.9 1.7.9 2.6v2c0 1.1-.9 2-2 2H14.4c-1.1 0-2-.9-2-2z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Flat two-tone mane / shadow */}
        <path
          d={
            isWhite
              ? "M27 10.7c4.2 1.6 7.3 5.5 7.3 10.4 0 4.2-1.3 8.5-3.9 12.1l1.5 2v3h-5.6c2.6-4.5 3.6-10.2 3.1-15.6-.3-3.4-1.3-6.6-2.4-9.1v-2.8z"
              : "M19.5 14c-1.2 1.2-2.2 2.7-2.8 4.4l-4.5 4c-.7.6-1 1.2-1 1.8 0 .8.6 1.2 1.7 1.2 2 0 4.2-1.2 6.6-3.4v2.6c0 2.5-.9 4.9-2.6 6.8l-3.1 3.2v3.6h5.5l.8-6.2c2.1-3.3 3-7 2.8-10.5-.1-2.7-1.1-5.2-3.4-7.5z"
          }
          fill={shade}
          stroke="none"
          opacity={isWhite ? "0.95" : "0.55"}
        />
        {/* Eye & nostril */}
        <circle cx="19.2" cy="15.8" r="1.5" fill={detail} stroke="none" />
        <path d="M12.6 22.8c.8.1 1.4-.2 1.8-.8" stroke={detail} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        {/* Pedestal */}
        <rect x="11" y="35.2" width="23" height="6" rx="2.2" fill={fill} stroke={stroke} strokeWidth="2.2" />
      </>
    ),

    B: (
      <>
        {/* Top knob */}
        <circle cx="22.5" cy="7.6" r="2.9" fill={fill} stroke={stroke} strokeWidth="2.2" />
        {/* Mitre body */}
        <path
          d="M22.5 10.6c-4.7 3.2-7.8 7.6-7.8 12.1 0 3.7 1.7 6.5 4.4 8l-2.6 4.5h12l-2.6-4.5c2.7-1.5 4.4-4.3 4.4-8 0-4.5-3.1-8.9-7.8-12.1z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Flat two-tone side shading */}
        <path
          d={
            isWhite
              ? "M23.5 11.9c3.7 3.1 5.7 6.8 5.7 10.8 0 3.3-1.4 5.8-3.8 7.1l1.9 4.5h-4.2c1.2-3.3 1.7-7.7.4-22.4z"
              : "M21.5 11.9c-3.7 3.1-5.7 6.8-5.7 10.8 0 3.3 1.4 5.8 3.8 7.1l-1.9 4.5h4.2c-1.2-3.3-1.7-7.7-.4-22.4z"
          }
          fill={shade}
          stroke="none"
          opacity={isWhite ? "0.95" : "0.6"}
        />
        {/* Mitre cross slit */}
        <path d="M19.5 21.8h6M22.5 18.8v6" stroke={detail} strokeWidth="2.1" strokeLinecap="round" fill="none" />
        {/* Diagonal slash detail */}
        <path d="M24.2 13.6l3.2 4.3" stroke={stroke} strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Pedestal */}
        <path
          d="M11 38.2c0-2.1 2.2-3.4 5.5-3.4h12c3.3 0 5.5 1.3 5.5 3.4v1c0 1.1-.9 2-2 2H13c-1.1 0-2-.9-2-2v-1z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </>
    ),

    Q: (
      <>
        {/* Queen crown body */}
        <path
          d="M7.6 15.2l5.6 15.6 1 4.4h16.6l1-4.4 5.6-15.6-9.1 8.5-5.8-12.5-5.8 12.5-9.1-8.5z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Flat two-tone side shading */}
        <path
          d={
            isWhite
              ? "M25.5 22.8l10.1-5.8-4.7 13.2-1 4.3h-5.3c.6-3.6.9-7.5.9-11.7z"
              : "M19.5 22.8L9.4 17l4.7 13.2 1 4.3h5.3c-.6-3.6-.9-7.5-.9-11.7z"
          }
          fill={shade}
          stroke="none"
          opacity={isWhite ? "0.95" : "0.58"}
        />
        {/* 5 crown orbs */}
        <circle cx="7.4" cy="14" r="2.7" fill={fill} stroke={stroke} strokeWidth="2.1" />
        <circle cx="15" cy="9.8" r="2.7" fill={fill} stroke={stroke} strokeWidth="2.1" />
        <circle cx="22.5" cy="8.2" r="2.9" fill={fill} stroke={stroke} strokeWidth="2.1" />
        <circle cx="30" cy="9.8" r="2.7" fill={fill} stroke={stroke} strokeWidth="2.1" />
        <circle cx="37.6" cy="14" r="2.7" fill={fill} stroke={stroke} strokeWidth="2.1" />
        {/* Band & base */}
        <path
          d="M12.2 33.4c3.4-1.5 17.2-1.5 20.6 0v5.8c0 1.1-.9 2-2 2H14.2c-1.1 0-2-.9-2-2v-5.8z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line x1="13" y1="36.2" x2="32" y2="36.2" stroke={detail} strokeWidth="1.9" strokeLinecap="round" />
      </>
    ),

    K: (
      <>
        {/* Top cross */}
        <path d="M22.5 5.4v7.6M18.6 8.8h7.8" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" fill="none" />
        {/* Rounded twin lobes & body */}
        <path
          d="M22.5 16.5c-2.6-3.2-6.6-4.4-9.8-2.8-3.8 1.9-5.2 6.8-3.3 11.4 1.3 3.1 3.7 5.6 5.4 7.5v2.6h15.4v-2.6c1.7-1.9 4.1-4.4 5.4-7.5 1.9-4.6.5-9.5-3.3-11.4-3.2-1.6-7.2-.4-9.8 2.8z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Flat two-tone side shading */}
        <path
          d={
            isWhite
              ? "M29.4 14.3c3.5 1.2 5.4 5.5 3.9 10.1-1.1 3.3-3.2 5.7-4.8 7.6v2.2h-4.7c1.9-4.4 3.4-11.2 5.6-19.9z"
              : "M15.6 14.3c-3.5 1.2-5.4 5.5-3.9 10.1 1.1 3.3 3.2 5.7 4.8 7.6v2.2h4.7c-1.9-4.4-3.4-11.2-5.6-19.9z"
          }
          fill={shade}
          stroke="none"
          opacity={isWhite ? "0.95" : "0.58"}
        />
        {/* Center seam */}
        <path d="M22.5 16.8v14.8" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" fill="none" />
        {/* Band & base */}
        <path
          d="M12.2 33.4c3.4-1.4 17.2-1.4 20.6 0v5.8c0 1.1-.9 2-2 2H14.2c-1.1 0-2-.9-2-2v-5.8z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line x1="13" y1="36.2" x2="32" y2="36.2" stroke={detail} strokeWidth="1.9" strokeLinecap="round" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 45 45"
      className={`chess-piece-svg ${isWhite ? "piece-white" : "piece-black"}`}
      aria-hidden="true"
    >
      {pieces[type]}
    </svg>
  );
}
