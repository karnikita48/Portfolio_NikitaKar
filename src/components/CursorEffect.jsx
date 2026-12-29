import { useEffect, useRef, useState } from "react";

// Ethereal smoky cloud & delicate stardust mouseover trail (NO rings/Saturn).
// Desktop fine-pointer devices only; adapts seamlessly to Dark & Light themes.
export default function CursorEffect() {
  const [enabled] = useState(() => {
    if (typeof window === "undefined") return false;
    const finePointer = window.matchMedia?.("(pointer: fine)");
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    return Boolean(finePointer?.matches && !reduced?.matches);
  });

  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const clouds = [];
    const stars = [];
    let lastX = -999;
    let lastY = -999;
    let rafId = 0;

    const spawnPuff = (x, y, vx, vy) => {
      if (clouds.length > 75) clouds.shift();
      clouds.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        r: 22 + Math.random() * 26,
        maxR: 68 + Math.random() * 58,
        vx: vx * 0.09 + (Math.random() - 0.5) * 0.55,
        vy: vy * 0.09 - 0.35 - Math.random() * 0.45,
        alpha: 0.14 + Math.random() * 0.1,
        life: 1.0,
        decay: 0.013 + Math.random() * 0.008,
      });

      // Occasional delicate pinpoint star drifting out of the smoke
      if (Math.random() < 0.48) {
        if (stars.length > 48) stars.shift();
        stars.push({
          x: x + (Math.random() - 0.5) * 26,
          y: y + (Math.random() - 0.5) * 26,
          size: 1.2 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 0.9,
          vy: -0.5 - Math.random() * 0.9,
          life: 1.0,
          decay: 0.02 + Math.random() * 0.015,
          cross: Math.random() < 0.4,
        });
      }
    };

    const onMove = (e) => {
      const x = e.clientX;
      const y = e.clientY;
      if (lastX < -500) {
        lastX = x;
        lastY = y;
      }
      const dx = x - lastX;
      const dy = y - lastY;
      const dist = Math.hypot(dx, dy);
      if (dist > 4) {
        spawnPuff(x, y, dx, dy);
        lastX = x;
        lastY = y;
      }
    };

    const onClick = (e) => {
      for (let i = 0; i < 6; i++) {
        spawnPuff(
          e.clientX + (Math.random() - 0.5) * 24,
          e.clientY + (Math.random() - 0.5) * 24,
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 8
        );
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onClick, { passive: true });

    const draw = () => {
      rafId = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, width, height);

      const rgb = "235, 240, 248";

      // Soft billowing smoky cloud wisps
      for (let i = clouds.length - 1; i >= 0; i--) {
        const p = clouds[i];
        p.x += p.vx;
        p.y += p.vy;
        p.r += (p.maxR - p.r) * 0.032;
        p.life -= p.decay;

        if (p.life <= 0) {
          clouds.splice(i, 1);
          continue;
        }

        const a = p.alpha * p.life;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        grad.addColorStop(0, `rgba(${rgb}, ${a})`);
        grad.addColorStop(0.45, `rgba(${rgb}, ${a * 0.42})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Delicate twinkling stars drifting through the mist
      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= s.decay;

        if (s.life <= 0) {
          stars.splice(i, 1);
          continue;
        }

        const sa = s.life * 0.92;
        ctx.fillStyle = `rgba(${rgb}, ${sa})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.65, 0, Math.PI * 2);
        ctx.fill();

        if (s.cross) {
          const arm = s.size * 3.1;
          ctx.strokeStyle = `rgba(${rgb}, ${sa * 0.72})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y);
          ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
        }
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onClick);
    };
  }, [enabled]);

  if (!enabled) return null;

  return <canvas ref={canvasRef} className="cursor-smoke-canvas" aria-hidden="true" />;
}
