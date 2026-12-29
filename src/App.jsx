import { useEffect, useRef, useState } from "react";
import {
  FaArrowDown,
  FaArrowUp,
  FaBars,
  FaEnvelope,
  FaExternalLinkAlt,
  FaGithub,
  FaLinkedinIn,
  FaMapMarkerAlt,
  FaMoon,
  FaPhoneAlt,
  FaSun,
  FaTimes,
} from "react-icons/fa";
import ObsidianScene from "./components/ObsidianScene";
import OriginsMapSection from "./components/OriginsMapSection";
import HourglassVisual from "./components/HourglassVisual";
import WorksShowcase3D from "./components/WorksShowcase3D";
import SkillsSpace3D from "./components/SkillsSpace3D";
import ChessHobbySection from "./components/ChessHobbySection";
import {
  chapterNav,
  craftData,
  mediaAssets,
  profileInfo,
} from "./data/portfolioData";
import "./App.css";

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("portfolio-theme") || "dark";
    } catch {
      return "dark";
    }
  });
  const [activeId, setActiveId] = useState("home");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Ignore storage restrictions
    }
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  const [lightningPulse, setLightningPulse] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [formStatus, setFormStatus] = useState("");

  // Temporarily lock active tab during smooth scroll after clicking a nav link
  const clickLockRef = useRef({ id: null, until: 0 });
  const activeChapter = chapterNav.find((c) => c.id === activeId) || chapterNav[0];

  // Deterministic scroll-spy anchored to viewport reading line — never skips tall sections like Skills
  useEffect(() => {
    let rafId = 0;

    const updateActiveSection = () => {
      if (Date.now() < clickLockRef.current.until && clickLockRef.current.id) {
        return;
      }

      const scrollY = window.scrollY;
      const vh = window.innerHeight || 800;
      const docHeight = document.documentElement.scrollHeight;

      // At the very bottom of the page, highlight the final section (Hobbies)
      if (scrollY + vh >= docHeight - 40) {
        setActiveId(chapterNav[chapterNav.length - 1].id);
        return;
      }

      // Reading line ~30% down from top of viewport (below fixed 70px navbar)
      const scrollLine = scrollY + Math.max(120, vh * 0.3);
      let current = chapterNav[0].id;

      for (const item of chapterNav) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.offsetTop <= scrollLine) {
          current = item.id;
        }
      }

      setActiveId(current);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActiveSection);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateActiveSection();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Subtle quiet visual lightning glow while viewing Works
  useEffect(() => {
    if (activeChapter.element !== "thunder") return;
    const id = setInterval(() => setLightningPulse((n) => n + 1), 7200);
    return () => clearInterval(id);
  }, [activeChapter.element]);

  useEffect(() => {
    if (!selectedProject) return;
    const onKey = (e) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedProject]);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    setActiveId(id);
    clickLockRef.current = { id, until: Date.now() + 950 };
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${formData.name}`);
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
    );
    window.location.href = `mailto:${profileInfo.email}?subject=${subject}&body=${body}`;
    setFormStatus("Prepared in your email client.");
    setFormData({ name: "", email: "", message: "" });
    setTimeout(() => setFormStatus(""), 4500);
  };

  return (
    <div className="app-shell">
      {/* Persistent ambient 3D atmosphere */}
      <ObsidianScene element={activeChapter.element} lightningPulse={lightningPulse} theme={theme} />

      {/* Subtle monochrome film grain */}
      <div className="cinema-grain" aria-hidden="true" />

      {/* Subtle lightning glow overlay */}
      <div
        key={`flash-${lightningPulse}`}
        className={`lightning-flash ${lightningPulse > 0 ? "pulse" : ""}`}
        aria-hidden="true"
      />

      {/* CLEAN TOP NAVIGATION BAR */}
      <header className="top-nav">
        <button className="nav-brand" onClick={() => scrollToSection("home")}>
          <span className="brand-dot" />
          <span>NIKITA KAR</span>
          <span className="brand-sep">/</span>
          <span className="brand-py">PY</span>
        </button>

        <nav className="nav-links" aria-label="Portfolio sections">
          {chapterNav.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-link ${activeId === item.id ? "active" : ""}`}
              onClick={() => scrollToSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="nav-right">
          <button
            type="button"
            className="hud-pill theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            title={theme === "dark" ? "Light theme" : "Dark theme"}
          >
            {theme === "dark" ? <FaSun /> : <FaMoon />}
            <span className="theme-btn-text">{theme === "dark" ? "Light" : "Dark"}</span>
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          {chapterNav.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-item ${activeId === item.id ? "active" : ""}`}
              onClick={() => scrollToSection(item.id)}
            >
              <span className="mobile-num">{item.numeral}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Subtle vertical side thread linking all chapters */}
      <div className="story-thread-rail" aria-hidden="true">
        {chapterNav.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`thread-node ${activeId === item.id ? "active" : ""}`}
            onClick={() => scrollToSection(item.id)}
            title={item.label}
          />
        ))}
      </div>

      <main className="story-flow">
        {/* CHAPTER I: HOME — FULL-BLEED ANIMATED PORTRAIT */}
        <section id="home" className="hero-fullbleed">
          <div className="section-bg-photo hero-photo-pos" aria-hidden="true">
            <img
              src={mediaAssets.portrait}
              alt="Monochrome portrait of Nikita Kar with silver halo ring"
            />
          </div>
          <div className="hero-photo-scrim" aria-hidden="true" />

          <div className="section-container hero-overlay-content">
            <div className="hero-text-col">
              <span className="chapter-eyebrow">HOME · BENGALURU, INDIA</span>
              <h1 className="hero-title">{profileInfo.name}</h1>
              <p className="hero-subtitle">{profileInfo.role}</p>
              <p className="chapter-narration">
                In the quiet space between raw logic and living software, I build
                clarity out of complexity — one clean line of Python at a time.
              </p>
              <div className="meta-chip-row">
                <span className="meta-chip">B.Tech CSE · 2026</span>
                <span className="meta-chip">Python · Django · FastAPI</span>
              </div>
              <div className="hero-actions">
                <button
                  type="button"
                  className="btn-obsidian-primary"
                  onClick={() => scrollToSection("origins")}
                >
                  Explore Journey <FaArrowDown />
                </button>
                <button
                  type="button"
                  className="btn-obsidian-ghost"
                  onClick={() => scrollToSection("contact")}
                >
                  Contact
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER II: ORIGINS — FULL-BLEED BORDERLESS TRAVELING INDIA MAP */}
        <OriginsMapSection theme={theme} />

        {/* CHAPTER III: EXPERIENCE — FULL-BLEED RAIN + PHOTOREALISTIC HOURGLASS */}
        <section id="experience" className="story-section fullbleed-section">
          <div className="section-bg-photo" aria-hidden="true">
            <img src={mediaAssets.rain} alt="" />
          </div>
          <div className="section-bg-scrim scrim-strong" aria-hidden="true" />

          <div className="section-container experience-grid">
            <div className="experience-3d-col">
              <HourglassVisual src={mediaAssets.hourglass} theme={theme} />
            </div>

            <div className="experience-content-col">
              <span className="chapter-eyebrow">CHAPTER III · EXPERIENCE</span>
              <h2 className="chapter-title">{craftData.title}</h2>
              <p className="chapter-narration">{craftData.narration}</p>

              {/* Box-free flowing sand-thread timeline synced visually with the Hourglass */}
              <div className="sand-timeline">
                <div className="sand-timeline-line" aria-hidden="true">
                  <span className="sand-flow-spark" />
                </div>

                {craftData.cards.map((item, idx) => (
                  <article key={item.title} className="sand-milestone">
                    <span className="sand-node" aria-hidden="true" />
                    <div className="sand-milestone-body">
                      <div className="sand-meta-row">
                        <span className="sand-index">0{idx + 1}</span>
                        <span className="sand-tag">{item.tag}</span>
                      </div>
                      <h3>{item.title}</h3>
                      <p>{item.detail}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER IV: WORKS — INTERACTIVE 3D PERSPECTIVE SHOWCASE (NO BOXES) */}
        <WorksShowcase3D onInspect={setSelectedProject} />

        {/* CHAPTER V: SKILLS — FULL-WIDTH SELF-ROTATING PLANETS */}
        <SkillsSpace3D spaceBg={mediaAssets.spaceBg} />

        {/* CHAPTER VI: SIMPLE, CLEAN CONTACT SECTION (NO IMAGE) */}
        <section id="contact" className="story-section contact-section">
          <div className="section-container">
            <div className="contact-grid">
              <div className="contact-info-col">
                <span className="chapter-eyebrow">CHAPTER VI · CONTACT</span>
                <h2 className="chapter-title">Let&apos;s build something enduring.</h2>
                <p className="chapter-narration">
                  Open to Python Developer and software engineering roles. If you are
                  building backend systems, data tools, or thoughtful products — let&apos;s connect.
                </p>

                <div className="contact-links">
                  <a href={`mailto:${profileInfo.email}`} className="contact-line">
                    <FaEnvelope />
                    <span>{profileInfo.email}</span>
                  </a>
                  <a
                    href={`tel:${profileInfo.phone.replace(/\s+/g, "")}`}
                    className="contact-line"
                  >
                    <FaPhoneAlt />
                    <span>{profileInfo.phone}</span>
                  </a>
                  <div className="contact-line muted">
                    <FaMapMarkerAlt />
                    <span>{profileInfo.location}</span>
                  </div>
                </div>

                <div className="contact-socials">
                  <a
                    href={profileInfo.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                  >
                    <FaGithub />
                  </a>
                  <a
                    href={profileInfo.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                  >
                    <FaLinkedinIn />
                  </a>
                  <button
                    type="button"
                    className="btn-obsidian-ghost small"
                    onClick={() => scrollToSection("home")}
                  >
                    <FaArrowUp /> Back to Home
                  </button>
                </div>
              </div>

              <form className="obsidian-form" onSubmit={handleFormSubmit}>
                <span className="card-tag">SEND A MESSAGE</span>
                <input
                  type="text"
                  placeholder="Your name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
                <input
                  type="email"
                  placeholder="Your email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
                <textarea
                  rows="5"
                  placeholder="Tell me about the role, project, or idea..."
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
                <button type="submit" className="btn-obsidian-primary full">
                  Send Message
                </button>
                {formStatus && <p className="form-feedback">{formStatus}</p>}
              </form>
            </div>
          </div>
        </section>

        {/* CHAPTER VII (LAST): HOBBIES — HARD-MODE CHESS BOARD */}
        <ChessHobbySection chessImage={mediaAssets.chess} />

        <footer className="site-footer">
          <span>© 2026 Nikita Kar · Python Developer</span>
          <span>Monochrome 3D Portfolio</span>
        </footer>
      </main>

      {/* PROJECT DETAIL MODAL */}
      {selectedProject && (
        <div
          className="project-modal-backdrop"
          onClick={() => setSelectedProject(null)}
        >
          <div className="project-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelectedProject(null)}
              aria-label="Close project detail"
            >
              <FaTimes />
            </button>
            <span className="card-tag">
              PROJECT {selectedProject.index} · {selectedProject.category}
            </span>
            <h3>{selectedProject.title}</h3>
            <p>{selectedProject.description}</p>
            <div className="stack-tokens">
              {selectedProject.stack.map((s) => (
                <span key={s} className="stack-token">
                  {s}
                </span>
              ))}
            </div>
            <div className="modal-actions">
              <a
                href={selectedProject.link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-obsidian-primary"
              >
                <FaGithub /> View on GitHub <FaExternalLinkAlt />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
