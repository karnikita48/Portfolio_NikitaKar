import { useState } from "react";
import {
  SiCss,
  SiDjango,
  SiDocker,
  SiFastapi,
  SiFlask,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiPostgresql,
  SiPython,
  SiReact,
  SiSqlalchemy,
  SiTailwindcss,
} from "react-icons/si";
import { FaChartBar, FaDatabase, FaFileExcel, FaServer } from "react-icons/fa";
import Starfield3D from "./Starfield3D";

const PYTHON_CORE = {
  id: "python",
  name: "Python",
  group: "Core Language",
  icon: SiPython,
  tone: "chrome",
  ring: true,
  desc: "Core Python, OOP, scripting, automation, data structures, and scalable backend systems.",
};

const SKILL_ROWS = [
  {
    id: "backend",
    label: "Backend",
    items: [
      { id: "django", name: "Django", icon: SiDjango, tone: "obsidian", desc: "Full-stack web apps, MVT architecture, ORM, authentication & DRF." },
      { id: "flask", name: "Flask", icon: SiFlask, tone: "lunar", desc: "Lightweight WSGI web apps, Blueprints, Jinja2 templates & microservices." },
      { id: "fastapi", name: "FastAPI", icon: SiFastapi, tone: "chrome", desc: "High-speed async APIs with Pydantic validation & auto OpenAPI docs." },
      { id: "rest", name: "REST APIs", icon: FaServer, tone: "slate", desc: "RESTful API architecture, JSON serialization & clean endpoint design." },
    ],
  },
  {
    id: "database",
    label: "Database & ORM",
    items: [
      { id: "postgresql", name: "PostgreSQL", icon: SiPostgresql, tone: "lunar", ring: true, desc: "Relational schema design, indexing, complex joins & transactions." },
      { id: "sql", name: "SQL", icon: FaDatabase, tone: "obsidian", desc: "Structured querying, aggregations, relational modeling & integrity." },
      { id: "sqlalchemy", name: "SQLAlchemy", icon: SiSqlalchemy, tone: "slate", desc: "Python SQL toolkit and ORM for clean abstractions & migrations." },
      { id: "django-orm", name: "Django ORM", icon: SiDjango, tone: "chrome", desc: "Model relationships, expressive queries & schema management." },
    ],
  },
  {
    id: "tools",
    label: "Tools & Infra",
    items: [
      { id: "git", name: "Git", icon: SiGit, tone: "obsidian", desc: "Branch workflows, clean commits & conflict resolution." },
      { id: "github", name: "GitHub", icon: SiGithub, tone: "lunar", desc: "Collaborative pull requests, repositories & code reviews." },
      { id: "docker", name: "Docker", icon: SiDocker, tone: "chrome", ring: true, desc: "Containerized Python & web services with Compose stacks." },
      { id: "powerbi", name: "Power BI", icon: FaChartBar, tone: "slate", desc: "KPI dashboards, DAX formulas, slicers & executive data visuals." },
      { id: "excel", name: "Excel", icon: FaFileExcel, tone: "lunar", desc: "PivotTable modeling, formulas & structured analytical reports." },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    items: [
      { id: "react", name: "React.js", icon: SiReact, tone: "chrome", ring: true, desc: "Component architecture, custom hooks & responsive web apps." },
      { id: "js", name: "JavaScript", icon: SiJavascript, tone: "obsidian", desc: "ES6+, async/await, Promises & interactive DOM logic." },
      { id: "html", name: "HTML5", icon: SiHtml5, tone: "slate", desc: "Semantic document structure & accessible web markup." },
      { id: "css", name: "CSS3", icon: SiCss, tone: "lunar", desc: "Responsive flexbox/grid layouts, fluid scaling & motion." },
      { id: "tailwind", name: "Tailwind", icon: SiTailwindcss, tone: "obsidian", desc: "Utility-first responsive systems & monochrome dark theming." },
    ],
  },
];

export default function SkillsSpace3D({ spaceBg }) {
  const [selected, setSelected] = useState(PYTHON_CORE);

  return (
    <section id="skills" className="story-section fullbleed-section skills-full-cosmos">
      {/* Authentic Monochrome Deep-Space Backdrop + Live Moving 3D Starfield */}
      {spaceBg && (
        <div className="section-bg-photo space-bg-photo" aria-hidden="true">
          <img src={spaceBg} alt="" />
        </div>
      )}
      <Starfield3D />
      <div className="space-bg-scrim" aria-hidden="true" />

      {/* Full-width edge-to-edge layout — ZERO wasted side space */}
      <div className="cosmos-full-wrapper">
        {/* TOP HEADER + CENTRAL PYTHON HERO PLANET */}
        <div className="cosmos-hero-bar">
          <div className="cosmos-title-col">
            <span className="chapter-eyebrow">CHAPTER V · SKILLS &amp; TECHNOLOGIES</span>
            <h2 className="chapter-title">The Python Universe</h2>
            <p className="chapter-narration">
              Every language, framework, and tool I work with — each sphere rotating
              calmly on its own axis with zero overlap.
            </p>
          </div>

          {/* Center-Right Rotating Python Hero Planet */}
          <div className="cosmos-python-center">
            <button
              type="button"
              className={`planet-showcase core-planet tone-chrome ${selected.id === "python" ? "active" : ""}`}
              onMouseEnter={() => setSelected(PYTHON_CORE)}
              onClick={() => setSelected(PYTHON_CORE)}
              aria-label="Python core skill"
            >
              <span className="planet-ring-tilt" aria-hidden="true" />
              <span className="rotating-globe" aria-hidden="true">
                <span className="globe-texture-spin" />
                <span className="globe-shading" />
              </span>
              <SiPython className="planet-showcase-icon core-size" />
            </button>
            <div className="cosmos-active-info" key={selected.id}>
              <span className="cosmos-active-group">{selected.group}</span>
              <h3>{selected.name}</h3>
              <p>{selected.desc}</p>
            </div>
          </div>
        </div>

        {/* FULL-WIDTH, HUGE, CRYSTAL-CLEAR ROTATING PLANET CONSTELLATIONS */}
        <div className="cosmos-rows">
          {SKILL_ROWS.map((row) => (
            <div key={row.id} className="cosmos-row">
              <div className="cosmos-row-label">
                <span>{row.label}</span>
              </div>

              <div className="cosmos-row-planets">
                {row.items.map((skill, idx) => {
                  const Icon = skill.icon;
                  const isActive = selected.id === skill.id;
                  // Subtle staggered spin speeds so every planet rotates organically
                  const spinSec = 18 + ((idx * 5 + row.label.length) % 14);

                  return (
                    <button
                      key={skill.id}
                      type="button"
                      className={`planet-entry ${isActive ? "active" : ""}`}
                      onMouseEnter={() => setSelected({ ...skill, group: row.label })}
                      onFocus={() => setSelected({ ...skill, group: row.label })}
                      onClick={() => setSelected({ ...skill, group: row.label })}
                    >
                      <span className={`planet-showcase tone-${skill.tone}`}>
                        {skill.ring && <span className="planet-ring-tilt" aria-hidden="true" />}
                        <span className="rotating-globe" aria-hidden="true">
                          <span
                            className="globe-texture-spin"
                            style={{ animationDuration: `${spinSec}s` }}
                          />
                          <span className="globe-shading" />
                        </span>
                        <Icon className="planet-showcase-icon" />
                      </span>
                      <span className="planet-entry-name">{skill.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
