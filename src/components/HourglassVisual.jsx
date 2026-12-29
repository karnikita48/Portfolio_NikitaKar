import { useEffect, useRef } from "react";

// Photorealistic monochrome obsidian-and-glass hourglass with a delicate
// real-time falling silver-sand stream overlay inside the glass waist.
export default function HourglassVisual({ src, theme = "dark" }) {
  const canvasRef = useRef(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const w = 360;
    const h = 450;
    canvas.width = w;
    canvas.height = h;

    const grains = Array.from({ length: 48 }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 4,
      y: h * 0.49 + Math.random() * (h * 0.24),
      vy: 1.4 + Math.random() * 1.9,
      r: 0.7 + Math.random() * 1.0,
      alpha: 0.35 + Math.random() * 0.55,
    }));

    let rafId = 0;
    const draw = () => {
      rafId = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, w, h);

      const isLight = themeRef.current === "light";
      const rgb = isLight ? "18,22,28" : "255,255,255";

      // Subtle falling sand thread aligned cleanly to the glass waist
      const grad = ctx.createLinearGradient(0, h * 0.485, 0, h * 0.735);
      grad.addColorStop(0, `rgba(${rgb},${isLight ? 0.68 : 0.58})`);
      grad.addColorStop(0.8, `rgba(${rgb},${isLight ? 0.34 : 0.28})`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(w / 2 - 0.65, h * 0.485, 1.3, h * 0.25);

      for (const g of grains) {
        g.y += g.vy;
        const spread = Math.max(0, (g.y - h * 0.5) / (h * 0.24));
        g.x += (Math.random() - 0.5) * 0.42 * (0.2 + spread);

        if (g.y > h * 0.73) {
          g.y = h * 0.488 + Math.random() * 6;
          g.x = w / 2 + (Math.random() - 0.5) * 3.0;
        }

        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb},${g.alpha})`;
        ctx.fill();
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="realistic-hourglass-wrap">
      <img
        src={src}
        alt="Photorealistic monochrome obsidian and glass hourglass"
        className="realistic-hourglass-img"
      />
      <canvas ref={canvasRef} className="realistic-hourglass-sand" aria-hidden="true" />
      <div className="realistic-hourglass-vignette" aria-hidden="true" />
    </div>
  );
}
