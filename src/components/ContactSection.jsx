import { useState } from "react";
import {
  FaCheck,
  FaCopy,
  FaEnvelope,
  FaGithub,
  FaLinkedinIn,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaPhoneAlt,
} from "react-icons/fa";
import { profileInfo } from "../data/portfolioData";

const LETTERS = ["C", "o", "n", "t", "a", "c", "t"];

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const [sentNote, setSentNote] = useState("");
  const [litIndex, setLitIndex] = useState(null);

  const email = profileInfo.email;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback unavailable
    }
  };

  const handleQuickSend = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    const subject = encodeURIComponent("Portfolio Message — Nikita Kar");
    const body = encodeURIComponent(message.trim());
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    setMessage("");
    setSentNote("Opened in your email client.");
    setTimeout(() => setSentNote(""), 4000);
  };

  return (
    <section id="contact" className="story-section contact-classic-section">
      <div className="contact-classic-inner">
        {/* TOP 2-COLUMN LAYOUT */}
        <div className="contact-classic-top">
          <div className="contact-classic-links">
            <a
              href={profileInfo.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-classic-link"
            >
              <FaLinkedinIn />
              <span>LinkedIn</span>
            </a>

            <a
              href={profileInfo.github}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-classic-link"
            >
              <FaGithub />
              <span>GitHub</span>
            </a>

            <a
              href={`tel:${profileInfo.phone.replace(/\s+/g, "")}`}
              className="contact-classic-link"
            >
              <FaPhoneAlt />
              <span>{profileInfo.phone}</span>
            </a>

            <div className="contact-classic-link location-line">
              <FaMapMarkerAlt />
              <span>Bangalore, India</span>
            </div>
          </div>

          <div className="contact-classic-right">
            <h2>I’d like to hear from you.</h2>
            <a href={`mailto:${email}`} className="contact-classic-email">
              {email}
            </a>

            <div className="contact-classic-btns">
              <a href={`mailto:${email}`} className="btn-obsidian-primary contact-rect-btn">
                <FaEnvelope />
                <span>Email me</span>
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="btn-obsidian-ghost contact-rect-btn"
              >
                <span>{copied ? "Copied!" : "Copy"}</span>
                {copied ? <FaCheck /> : <FaCopy />}
              </button>
            </div>

            {/* Small compact message box */}
            <form className="contact-mini-msg-box" onSubmit={handleQuickSend}>
              <input
                type="text"
                placeholder="Write a quick message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                aria-label="Quick message"
              />
              <button type="submit" className="contact-mini-send" aria-label="Send message">
                <FaPaperPlane />
              </button>
            </form>
            {sentNote && <p className="contact-mini-note">{sentNote}</p>}
          </div>
        </div>

        {/* CLEAN GIANT "Contact" — NO LINES, INDIVIDUAL LETTER-BY-LETTER GLOW */}
        <div
          className="contact-letters-row"
          aria-label="Contact"
          onPointerLeave={() => setLitIndex(null)}
        >
          {LETTERS.map((char, idx) => (
            <span
              key={idx}
              className={`contact-letter ${litIndex === idx ? "lit" : ""}`}
              onPointerEnter={() => setLitIndex(idx)}
              onPointerDown={() => setLitIndex(idx)}
              onClick={() => setLitIndex(idx)}
            >
              {char}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
