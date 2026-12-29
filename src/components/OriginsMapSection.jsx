import { useEffect, useRef, useState } from "react";
import {
  FaBriefcase,
  FaGraduationCap,
  FaMapMarkerAlt,
  FaSchool,
} from "react-icons/fa";
import { INDIA_VIEWBOX, indiaStates } from "../data/indiaMapPaths";

const JOURNEY_STOPS = [
  {
    id: "arunachal",
    step: "01",
    stateId: "ar",
    state: "Arunachal Pradesh",
    tag: "Schooling",
    city: "Naharlagun · Itanagar",
    timeline: "Class 10 & 12",
    title: "Kendriya Vidyalaya No. 1, Itanagar",
    address: "Sector-E, Naharlagun / Itanagar, Arunachal Pradesh 791111",
    summary:
      "Born in Naharlagun, Arunachal Pradesh. Completed Class 10 & 12 (CBSE) at KV No. 1, Itanagar — building strong foundations in science, mathematics, and analytical thinking.",
    highlights: [
      "Born in Naharlagun, Arunachal Pradesh",
      "Class 10 & 12 (CBSE) at KV No. 1, Itanagar",
      "Early foundations in logic & problem solving",
    ],
    x: 526,
    y: 244,
    cam: { scale: 1.12, tx: -8, ty: 5 },
    icon: FaSchool,
  },
  {
    id: "sikkim",
    step: "02",
    stateId: "sk",
    state: "Sikkim",
    tag: "College",
    city: "Majitar, Rangpo",
    timeline: "2022 – 2026",
    title: "Sikkim Manipal Institute of Technology (SMIT)",
    address: "Majitar, Rangpo, East Sikkim, Sikkim 737136",
    summary:
      "B.Tech in Computer Science & Engineering at SMIT. Built modular web apps, data dashboards, and served as an Event Management Team Member at Enactus India (SMIT chapter).",
    highlights: [
      "B.Tech in Computer Science & Engineering (2022–2026)",
      "Hands-on Python, web architecture & data visualization",
      "Event Management Team Member — Enactus India",
    ],
    x: 425,
    y: 237,
    cam: { scale: 1.16, tx: -2, ty: 6 },
    icon: FaGraduationCap,
  },
  {
    id: "kolkata",
    step: "03",
    stateId: "wb",
    state: "West Bengal",
    tag: "Internship",
    city: "Kolkata",
    timeline: "June – July 2024",
    title: "TechnoHacks EduTech",
    address: "Kolkata, West Bengal, India",
    summary:
      "Web Development Intern crafting responsive, accessible web interfaces and landing pages with strong focus on semantic structure, layout clarity, and DOM performance.",
    highlights: [
      "Web Development Intern (June 2024 – July 2024)",
      "Responsive interfaces with clean HTML5, CSS3 & JS",
      "Strengthened frontend engineering discipline",
    ],
    x: 419,
    y: 345,
    cam: { scale: 1.15, tx: -3, ty: 1 },
    icon: FaBriefcase,
  },
  {
    id: "bangalore",
    step: "04",
    stateId: "ka",
    state: "Karnataka",
    tag: "Current Work",
    city: "BTM Layout, Bengaluru",
    timeline: "Currently Working",
    title: "Acowale Technologies",
    address: "BTM Layout 1st Stage, Bengaluru, Karnataka 560076",
    summary:
      "Currently working in Bengaluru contributing to the No-Code Block Builder inside Acodash — an AI-powered business operating system — engineering reusable components and configuration workflows.",
    highlights: [
      "Currently working at Acowale Technologies",
      "Building features for the Acodash No-Code Block Builder",
      "Designing editable live previews & property panels",
    ],
    x: 187,
    y: 557,
    cam: { scale: 1.16, tx: 9, ty: -8 },
    icon: FaMapMarkerAlt,
  },
];

const ROUTE_SEGMENTS = [
  "M 526 244 Q 478 210 425 237",
  "M 425 237 Q 445 292 419 345",
  "M 419 345 Q 325 462 187 557",
];

export default function OriginsMapSection({ theme = "dark" }) {
  const isLight = theme === "light";
  const [activeIdx, setActiveIdx] = useState(0);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [scrollShift, setScrollShift] = useState(0);

  const sectionRef = useRef(null);
  const dragStartRef = useRef(null);
  const movedRef = useRef(false);

  const active = JOURNEY_STOPS[activeIdx];
  const visitedStates = new Set(JOURNEY_STOPS.slice(0, activeIdx + 1).map((s) => s.stateId));

  // Smooth passive parallax when scrolling the page normally
  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.max(-1, Math.min(1, (vh * 0.5 - (rect.top + rect.height * 0.5)) / vh));
      setScrollShift(progress * 38);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const selectStop = (idx) => {
    setActiveIdx(idx);
    setDragOffset({ x: 0, y: 0 });
  };

  // Drag strictly with a 6px threshold so clicks on Internship/states always work cleanly
  const handleMapPointerDown = (e) => {
    if (e.target.closest("button, a")) return;
    movedRef.current = false;
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: dragOffset.x,
      originY: dragOffset.y,
    };
  };

  const handleMapPointerMove = (e) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.startX;
    const dy = e.clientY - dragStartRef.current.startY;
    if (!movedRef.current && Math.hypot(dx, dy) > 6) {
      movedRef.current = true;
      setIsDragging(true);
    }
    if (movedRef.current) {
      const nx = Math.max(-220, Math.min(220, dragStartRef.current.originX + dx));
      const ny = Math.max(-160, Math.min(160, dragStartRef.current.originY + dy));
      setDragOffset({ x: nx, y: ny });
    }
  };

  const handleMapPointerUp = () => {
    dragStartRef.current = null;
    if (isDragging) setIsDragging(false);
  };

  const stopByStateId = (id) => JOURNEY_STOPS.findIndex((s) => s.stateId === id);

  const mapTransform = `translate3d(${dragOffset.x}px, ${dragOffset.y + scrollShift}px, 0) scale(${active.cam.scale}) translate(${active.cam.tx}%, ${active.cam.ty}%)`;

  return (
    <section
      id="origins"
      ref={sectionRef}
      className={`story-section fullbleed-section origins-fullmap-section ${isDragging ? "dragging" : ""}`}
      onPointerDown={handleMapPointerDown}
      onPointerMove={handleMapPointerMove}
      onPointerUp={handleMapPointerUp}
      onPointerLeave={handleMapPointerUp}
    >
      {/* FULL-BLEED MOVABLE INDIA MAP */}
      <div className="origins-bg-map-layer" aria-hidden="true">
        <svg
          viewBox={INDIA_VIEWBOX}
          className={`origins-bg-map-svg ${isDragging ? "no-transition" : ""}`}
          style={{ transform: mapTransform }}
        >
          <defs>
            <filter id="whiteLoopGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g>
            {indiaStates.map((st) => {
              const idx = stopByStateId(st.id);
              const isJourney = idx !== -1;
              const isActive = st.id === active.stateId;
              const isVisited = visitedStates.has(st.id);

              let fill = isLight ? "rgba(30, 34, 42, 0.08)" : "rgba(148, 156, 170, 0.13)";
              let stroke = isLight ? "rgba(20, 24, 32, 0.32)" : "rgba(196, 204, 218, 0.34)";
              let strokeWidth = "1.05";

              if (isJourney) {
                if (isLight) {
                  fill = isActive
                    ? "rgba(17, 19, 24, 0.28)"
                    : isVisited
                    ? "rgba(30, 34, 42, 0.17)"
                    : "rgba(30, 34, 42, 0.11)";
                  stroke = isActive ? "#111318" : "rgba(17, 19, 24, 0.65)";
                } else {
                  fill = isActive
                    ? "rgba(202, 208, 220, 0.36)"
                    : isVisited
                    ? "rgba(176, 184, 198, 0.22)"
                    : "rgba(165, 172, 186, 0.16)";
                  stroke = isActive ? "#e8ecf2" : "rgba(220, 226, 236, 0.62)";
                }
                strokeWidth = isActive ? "2" : "1.45";
              }

              return (
                <path
                  key={st.id}
                  d={st.path}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                  className={isJourney ? "india-state-interactive bg-clickable" : ""}
                  onClick={() => {
                    if (!movedRef.current && idx !== -1) selectStop(idx);
                  }}
                />
              );
            })}
          </g>

          <g>
            {ROUTE_SEGMENTS.map((d, i) => (
              <path
                key={`bg-base-${i}`}
                d={d}
                fill="none"
                stroke={isLight ? "rgba(17, 19, 24, 0.28)" : "rgba(220, 226, 236, 0.28)"}
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />
            ))}
          </g>

          <g filter={isLight ? undefined : "url(#whiteLoopGlow)"}>
            {ROUTE_SEGMENTS.slice(0, activeIdx).map((d, i) => (
              <path
                key={`bg-lit-${i}-${activeIdx}`}
                d={d}
                fill="none"
                stroke={isLight ? "#111318" : "#e8ecf2"}
                strokeWidth="2.4"
                strokeLinecap="round"
                className="route-draw"
              />
            ))}
          </g>

          <g>
            {JOURNEY_STOPS.map((stop, idx) => {
              const isActive = idx === activeIdx;
              const isVisited = idx <= activeIdx;
              return (
                <g
                  key={stop.id}
                  transform={`translate(${stop.x}, ${stop.y})`}
                  className="map-pin-group bg-clickable"
                  onClick={() => {
                    if (!movedRef.current) selectStop(idx);
                  }}
                >
                  {isActive && (
                    <circle
                      r="18"
                      className="pin-pulse-ring"
                      fill="none"
                      stroke={isLight ? "#111318" : "#e8ecf2"}
                      strokeWidth="1.6"
                    />
                  )}
                  <circle
                    r={isActive ? 8 : 5}
                    fill={
                      isLight
                        ? isActive
                          ? "#111318"
                          : isVisited
                          ? "#4b515e"
                          : "#c5cad3"
                        : isActive
                        ? "#f0f2f5"
                        : isVisited
                        ? "#b8c0cc"
                        : "#252932"
                    }
                    stroke={isLight ? "#f4f5f7" : "#07080b"}
                    strokeWidth="2"
                  />
                  <text
                    y={isActive ? -16 : -12}
                    textAnchor={stop.id === "arunachal" ? "end" : "middle"}
                    className={`pin-label ${isActive ? "active" : ""}`}
                  >
                    {stop.tag}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Glare-free soft side scrim */}
      <div className="origins-map-scrim" aria-hidden="true" />

      {/* BALANCED SPATIAL LAYOUT AROUND THE INDIA MAP */}
      <div className="section-container origins-spatial-layout">
        {/* TOP ROW: Title left (Jammu & Kashmir side) · Clickable Tabs top-right (Northeast side) */}
        <div className="origins-top-row">
          <div className="origins-jk-heading">
            <span className="chapter-eyebrow">CHAPTER II · JOURNEY ACROSS INDIA</span>
            <h2 className="chapter-title">Four cities that shaped the builder.</h2>
            <p className="chapter-narration origins-sub-line">
              Drag the map gently to explore across India.
            </p>
          </div>

          <div className="origins-ne-tabs" role="tablist" aria-label="Journey stops">
            {JOURNEY_STOPS.map((stop, idx) => (
              <button
                key={stop.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                className={`journey-step-pill ${idx === activeIdx ? "active" : ""}`}
                onClick={() => selectStop(idx)}
              >
                <span>{stop.step}</span>
                <span>{stop.tag}</span>
              </button>
            ))}
          </div>
        </div>

        {/* BOTTOM-RIGHT OPEN SPACE: Clean readable details (NO box, NO top line) */}
        <div className="origins-bottom-row">
          <article key={active.id} className="journey-open-details origins-detail-block">
            <div className="popup-header">
              <div className="popup-badge">
                <active.icon />
                <span>{active.tag} · {active.state}</span>
              </div>
              <span className="popup-time">{active.timeline}</span>
            </div>

            <h3>{active.title}</h3>
            <p className="popup-address">
              <FaMapMarkerAlt /> {active.address}
            </p>
            <p className="popup-summary">{active.summary}</p>

            <ul className="popup-highlights">
              {active.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
