import { useState } from "react";
import { FaArrowLeft, FaArrowRight, FaExternalLinkAlt, FaGithub } from "react-icons/fa";
import { mediaAssets, worksData } from "../data/portfolioData";
import StormOcean3D from "./StormOcean3D";
import powerbiImg from "../assets/projects/powerbi.jpg";
import marksImg from "../assets/projects/marks.jpg";
import tasksImg from "../assets/projects/tasks.jpg";
import calorieImg from "../assets/projects/calorie.jpg";
import clockImg from "../assets/projects/clock.jpg";

// Exact theme-matched monochrome visual for every single project
const PROJECT_ART = [
  mediaAssets.backend3d, // 01: No-Code Block Builder (Acodash)
  powerbiImg,            // 02: Power BI & Excel Analytics Dashboard
  marksImg,              // 03: Student Marks & Calculation Portal
  tasksImg,              // 04: Smart Task & Lifecycle Organizer
  calorieImg,            // 05: Calorie Deficit Calculator (Food / Nutrition)
  clockImg,              // 06: Global Time Zone Clock (Clock Dial)
];

export default function WorksShowcase3D({ onInspect }) {
  const projects = worksData.projects;
  const total = projects.length;
  const [activeIdx, setActiveIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const prevIdx = (activeIdx - 1 + total) % total;
  const nextIdx = (activeIdx + 1) % total;
  const active = projects[activeIdx];

  const goPrev = () => setActiveIdx((i) => (i - 1 + total) % total);
  const goNext = () => setActiveIdx((i) => (i + 1) % total);

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 8, ry: px * 10 });
  };

  const handleLeave = () => setTilt({ rx: 0, ry: 0 });

  const getRelativeOffset = (idx) => {
    if (idx === activeIdx) return "center";
    if (idx === prevIdx) return "left";
    if (idx === nextIdx) return "right";
    return "hidden";
  };

  return (
    <section id="works" className="story-section fullbleed-section works-3d-section">
      {/* Stormy monochrome cloud sky + Live rolling 3D Ocean Waves & Forked Lightning */}
      <div className="section-bg-photo" aria-hidden="true">
        <img src={mediaAssets.storm} alt="" />
      </div>
      <StormOcean3D />
      <div className="section-bg-scrim scrim-works" aria-hidden="true" />

      <div className="works-3d-wrapper">
        {/* Open Top Header */}
        <div className="works-3d-header">
          <div>
            <span className="chapter-eyebrow">{worksData.eyebrow}</span>
            <h2 className="chapter-title">{worksData.title}</h2>
          </div>

          <div className="works-nav-arrows">
            <button type="button" className="mini-pill" onClick={goPrev} aria-label="Previous project">
              <FaArrowLeft />
            </button>
            <span className="works-counter">
              <strong>{active.index}</strong> / 0{total}
            </span>
            <button type="button" className="mini-pill" onClick={goNext} aria-label="Next project">
              <FaArrowRight />
            </button>
          </div>
        </div>

        {/* 3D Perspective Cover-Flow Stage */}
        <div className="coverflow-stage">
          {projects.map((proj, idx) => {
            const role = getRelativeOffset(idx);
            const isCenter = role === "center";

            return (
              <div
                key={proj.index}
                role="button"
                tabIndex={role === "hidden" ? -1 : 0}
                className={`coverflow-slide pos-${role}`}
                style={
                  isCenter
                    ? {
                        transform: `translate(-50%, -50%) perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(40px)`,
                      }
                    : undefined
                }
                onMouseMove={isCenter ? handleMove : undefined}
                onMouseLeave={isCenter ? handleLeave : undefined}
                onClick={() => {
                  if (isCenter) onInspect(proj);
                  else setActiveIdx(idx);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (isCenter) onInspect(proj);
                    else setActiveIdx(idx);
                  }
                }}
                aria-label={proj.title}
              >
                <img
                  src={PROJECT_ART[idx % PROJECT_ART.length]}
                  alt={proj.title}
                  className="coverflow-img"
                />
                <div className="coverflow-shade" />
                <span className="coverflow-big-num">{proj.index}</span>
                {isCenter && (
                  <span className="coverflow-cta-hint">Click to inspect</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Box-Free Open Editorial Details Below the Active 3D Frame */}
        <div key={active.index} className="works-open-caption">
          <div className="works-caption-meta">
            <span>{active.index}</span>
            <span className="works-meta-dot" />
            <span>{active.category}</span>
          </div>
          <h3>{active.title}</h3>
          <p>{active.description}</p>

          <div className="works-inline-stack">
            {active.stack.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>

          <div className="works-caption-actions">
            <button
              type="button"
              className="btn-obsidian-primary"
              onClick={() => onInspect(active)}
            >
              Inspect Project
            </button>
            <a
              href={active.link}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-obsidian-ghost"
            >
              <FaGithub /> GitHub <FaExternalLinkAlt />
            </a>
          </div>
        </div>

        {/* Clean Hairline Index Selector */}
        <div className="works-index-bar" role="tablist" aria-label="Select project">
          {projects.map((p, idx) => (
            <button
              key={p.index}
              type="button"
              role="tab"
              aria-selected={idx === activeIdx}
              className={`works-index-item ${idx === activeIdx ? "active" : ""}`}
              onClick={() => setActiveIdx(idx)}
            >
              <span className="w-idx-num">{p.index}</span>
              <span className="w-idx-bar" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
