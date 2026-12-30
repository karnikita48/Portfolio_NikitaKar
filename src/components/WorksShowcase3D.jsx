import { useState } from "react";
import { FaExternalLinkAlt, FaGithub } from "react-icons/fa";
import { mediaAssets, worksData } from "../data/portfolioData";
import StormOcean3D from "./StormOcean3D";
import powerbiImg from "../assets/projects/powerbi.jpg";
import marksImg from "../assets/projects/marks.jpg";
import tasksImg from "../assets/projects/tasks.jpg";
import calorieImg from "../assets/projects/calorie.jpg";
import clockImg from "../assets/projects/clock.jpg";

// Exact theme-matched monochrome visual for every project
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
  const [hoveredIdx, setHoveredIdx] = useState(null);

  return (
    <section id="works" className="story-section fullbleed-section works-eye-section">
      {/* Stormy monochrome cloud sky + Live rolling 3D Ocean Waves & Forked Lightning */}
      <div className="section-bg-photo" aria-hidden="true">
        <img src={mediaAssets.storm} alt="" />
      </div>
      <StormOcean3D />
      <div className="section-bg-scrim scrim-works" aria-hidden="true" />

      <div className="works-eye-wrapper">
        {/* Clean Editorial Header */}
        <div className="works-eye-header">
          <div>
            <span className="chapter-eyebrow">{worksData.eyebrow}</span>
            <h2 className="chapter-title">{worksData.title}</h2>
          </div>
        </div>

        {/* All 6 works shown directly in one single horizontal expanding row */}
        <div className="eye-works-row revealed">
          {projects.map((proj, idx) => {
            const isExpanded = hoveredIdx === idx;
            const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;

            return (
              <article
                key={proj.index}
                role="button"
                tabIndex={0}
                className={[
                  "eye-work-strip",
                  isExpanded ? "expanded" : "",
                  isDimmed ? "dimmed" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onInspect(proj)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onInspect(proj);
                  }
                }}
                aria-label={`Inspect ${proj.title}`}
              >
                <img
                  src={PROJECT_ART[idx % PROJECT_ART.length]}
                  alt={proj.title}
                  className="eye-work-img"
                  loading="lazy"
                />
                <div className="eye-work-scrim" aria-hidden="true" />

                <div className="eye-work-top">
                  <span className="eye-work-index">{proj.index}</span>
                  <span className="eye-work-cat">{proj.category}</span>
                </div>

                <div className="eye-work-bottom">
                  <h3 className="eye-work-title">{proj.title}</h3>

                  <div className="eye-work-extra">
                    <p className="eye-work-desc">{proj.description}</p>
                    <div className="eye-work-tags">
                      {proj.stack.slice(0, 3).map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                    <div className="eye-work-actions">
                      <span className="eye-work-inspect-lbl">Inspect →</span>
                      <a
                        href={proj.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="eye-work-gh"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`${proj.title} on GitHub`}
                      >
                        <FaGithub /> <FaExternalLinkAlt />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
