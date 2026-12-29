import { useEffect, useRef } from "react";
import * as THREE from "three";

// Realistic real-time Three.js rolling monochrome ocean waves + forked lightning bolts
// behind the Works section. Adapts cleanly to Dark and Light themes.
export default function StormOcean3D() {
  const hostRef = useRef(null);
  const boltCanvasRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const boltCanvas = boltCanvasRef.current;
    if (!host || !boltCanvas) return;

    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;

    // 2D overlay canvas solely for crisp branching forked lightning bolts
    const bCtx = boltCanvas.getContext("2d");
    const resizeBolt = (w, h) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      boltCanvas.width = Math.floor(w * dpr);
      boltCanvas.height = Math.floor(h * dpr);
      bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeBolt(width, height);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050507, 0.032);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 120);
    camera.position.set(0, 3.6, 17);
    camera.lookAt(0, -1.0, -10);

    // Dramatic monochrome moonlight & lightning flash lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.25);
    scene.add(ambient);

    const moonLight = new THREE.DirectionalLight(0xe4e8f0, 2.2);
    moonLight.position.set(-8, 12, -16);
    scene.add(moonLight);

    const flashLight = new THREE.PointLight(0xffffff, 0, 90, 1.1);
    flashLight.position.set(0, 14, -18);
    scene.add(flashLight);

    // Rolling 3D ocean surface mesh
    const oceanGeo = new THREE.PlaneGeometry(78, 56, 76, 48);
    oceanGeo.rotateX(-Math.PI / 2);
    const basePos = oceanGeo.attributes.position.array.slice();

    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x0b0d12,
      metalness: 0.92,
      roughness: 0.24,
      transparent: true,
      opacity: 0.94,
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.set(0, -3.4, -8);
    scene.add(ocean);

    // Subtle driving rain streaks across the stormy horizon
    const rainCount = 320;
    const rainPos = new Float32Array(rainCount * 6);
    const rainVel = new Float32Array(rainCount);
    for (let i = 0; i < rainCount; i++) {
      const x = (Math.random() - 0.5) * 44;
      const y = Math.random() * 20 - 4;
      const z = (Math.random() - 0.5) * 26 - 4;
      const len = 0.75 + Math.random() * 0.9;
      rainPos[i * 6] = x;
      rainPos[i * 6 + 1] = y;
      rainPos[i * 6 + 2] = z;
      rainPos[i * 6 + 3] = x - 0.14;
      rainPos[i * 6 + 4] = y - len;
      rainPos[i * 6 + 5] = z;
      rainVel[i] = 16 + Math.random() * 9;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xe2e6ee,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const rain = new THREE.LineSegments(rainGeo, rainMat);
    scene.add(rain);

    // Build a realistic branching jagged lightning bolt polyline
    const createBolt = (w, h) => {
      const startX = w * (0.18 + Math.random() * 0.64);
      const startY = 0;
      const targetY = h * (0.56 + Math.random() * 0.14);
      const segments = [];

      const subdivide = (x1, y1, x2, y2, jitter, depth) => {
        if (depth === 0) {
          segments.push({ x1, y1, x2, y2, width: depth + 1 });
          return;
        }
        const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * jitter;
        const my = (y1 + y2) / 2 + (Math.random() - 0.5) * jitter * 0.22;
        subdivide(x1, y1, mx, my, jitter * 0.56, depth - 1);
        subdivide(mx, my, x2, y2, jitter * 0.56, depth - 1);
        // Occasional side branch
        if (depth >= 2 && Math.random() < 0.42) {
          const bx = mx + (Math.random() - 0.5) * jitter * 1.45;
          const by = my + (y2 - y1) * (0.35 + Math.random() * 0.35);
          subdivide(mx, my, bx, by, jitter * 0.4, depth - 2);
        }
      };

      const endX = startX + (Math.random() - 0.5) * w * 0.14;
      subdivide(startX, startY, endX, targetY, w * 0.085, 4);
      return { segments, startX };
    };

    let bolt = null;
    let boltLife = 0;
    let flashPower = 0;
    let nextStrike = 2.4 + Math.random() * 2.5;
    let elapsed = 0;
    let prev = performance.now();
    let rafId = 0;

    const triggerLightning = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      bolt = createBolt(w, h);
      boltLife = 1.0;
      flashPower = 1.0;
      flashLight.position.x = ((bolt.startX / w) - 0.5) * 38;
    };

    const ro = new ResizeObserver(() => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      resizeBolt(w, h);
    });
    ro.observe(host);

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - prev) * 0.001, 0.05);
      prev = now;
      elapsed += dt;

      // Displace ocean surface with multi-directional rolling swells
      const p = oceanGeo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const bx = basePos[i * 3];
        const bz = basePos[i * 3 + 2];
        const wave1 = Math.sin(bx * 0.22 + elapsed * 1.35) * 0.72;
        const wave2 = Math.cos(bz * 0.31 + elapsed * 1.65) * 0.62;
        const wave3 = Math.sin((bx * 0.45 - bz * 0.38) + elapsed * 2.15) * 0.3;
        const chop = Math.cos(bx * 0.72 + bz * 0.58 - elapsed * 2.9) * 0.14;
        p.setY(i, wave1 + wave2 + wave3 + chop);
      }
      p.needsUpdate = true;
      oceanGeo.computeVertexNormals();

      // Rain streaks
      const rArr = rainGeo.attributes.position.array;
      for (let i = 0; i < rainCount; i++) {
        const drop = dt * rainVel[i];
        rArr[i * 6 + 1] -= drop;
        rArr[i * 6 + 4] -= drop;
        rArr[i * 6] -= drop * 0.14;
        rArr[i * 6 + 3] -= drop * 0.14;
        if (rArr[i * 6 + 1] < -6) {
          const nx = (Math.random() - 0.5) * 44;
          const ny = 14 + Math.random() * 6;
          const len = 0.75 + Math.random() * 0.9;
          rArr[i * 6] = nx;
          rArr[i * 6 + 1] = ny;
          rArr[i * 6 + 3] = nx - 0.14;
          rArr[i * 6 + 4] = ny - len;
        }
      }
      rainGeo.attributes.position.needsUpdate = true;

      // Schedule periodic realistic thunder/lightning strikes
      nextStrike -= dt;
      if (nextStrike <= 0) {
        triggerLightning();
        nextStrike = 4.6 + Math.random() * 4.0;
      }

      // Update wave flash illumination & draw forked bolt
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      bCtx.clearRect(0, 0, w, h);

      if (flashPower > 0.01) {
        // Double flicker like authentic lightning
        const flicker = boltLife > 0.65 && boltLife < 0.78 ? 0.35 : 1.0;
        flashLight.intensity = flashPower * flicker * 120;
        moonLight.intensity = 2.2 + flashPower * flicker * 3.5;

        if (bolt && boltLife > 0.02) {
          const alpha = Math.min(1, boltLife * 1.15) * flicker;
          // Soft sky flash glow around strike origin
          const glow = bCtx.createRadialGradient(
            bolt.startX,
            h * 0.18,
            10,
            bolt.startX,
            h * 0.18,
            w * 0.42
          );
          glow.addColorStop(0, `rgba(235,242,255,${alpha * 0.38})`);
          glow.addColorStop(1, "rgba(235,242,255,0)");
          bCtx.fillStyle = glow;
          bCtx.fillRect(0, 0, w, h);

          // Draw jagged glowing lightning segments
          bCtx.save();
          bCtx.lineCap = "round";
          bCtx.strokeStyle = `rgba(248,251,255,${alpha})`;
          bCtx.shadowColor = "rgba(220,235,255,0.95)";
          bCtx.shadowBlur = 18;
          for (const seg of bolt.segments) {
            bCtx.lineWidth = Math.max(1, seg.width * 1.15);
            bCtx.beginPath();
            bCtx.moveTo(seg.x1, seg.y1);
            bCtx.lineTo(seg.x2, seg.y2);
            bCtx.stroke();
          }
          bCtx.restore();
        }

        boltLife -= dt * 1.9;
        flashPower *= Math.exp(-dt * 3.8);
      } else {
        flashLight.intensity = 0;
        moonLight.intensity = 2.2;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.dispose();
      oceanGeo.dispose();
      oceanMat.dispose();
      rainGeo.dispose();
      rainMat.dispose();
      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="storm-ocean-layer" aria-hidden="true">
      <div ref={hostRef} className="storm-ocean-webgl" />
      <canvas ref={boltCanvasRef} className="storm-lightning-canvas" />
    </div>
  );
}
