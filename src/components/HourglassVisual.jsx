import { useEffect, useRef, useState } from "react";

// Original photorealistic monochrome obsidian-and-glass hourglass floating cleanly
// with no border, outline, or card frame. Triggers a full 360° rotation the moment
// the cursor touches it.
export default function HourglassVisual({ src }) {
  const canvasRef = useRef(null);
  const spinningRef = useRef(false);
  const spinTimerRef = useRef(null);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    return () => clearTimeout(spinTimerRef.current);
  }, []);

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

      // Subtle falling white sand thread aligned cleanly to the glass waist
      const grad = ctx.createLinearGradient(0, h * 0.485, 0, h * 0.735);
      grad.addColorStop(0, "rgba(255,255,255,0.58)");
      grad.addColorStop(0.8, "rgba(240,242,246,0.28)");
      grad.addColorStop(1, "rgba(240,242,246,0)");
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
        ctx.fillStyle = `rgba(255,255,255,${g.alpha})`;
        ctx.fill();
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleTouchRotate = () => {
    if (spinningRef.current) return;
    spinningRef.current = true;
    setRotation((deg) => deg + 360);
    clearTimeout(spinTimerRef.current);
    spinTimerRef.current = setTimeout(() => {
      spinningRef.current = false;
    }, 1250);
  };

  const handleTransitionEnd = (e) => {
    if (e.propertyName === "transform") {
      clearTimeout(spinTimerRef.current);
      spinningRef.current = false;
    }
  };

  return (
    <div className="realistic-hourglass-stage">
      <div
        className="realistic-hourglass-wrap"
        onPointerEnter={handleTouchRotate}
        onTransitionEnd={handleTransitionEnd}
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <img
          src={src}
          alt="Photorealistic monochrome obsidian and glass hourglass"
          className="realistic-hourglass-img"
          draggable={false}
        />
        <canvas ref={canvasRef} className="realistic-hourglass-sand" aria-hidden="true" />
      </div>
    </div>
  );
}
