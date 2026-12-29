import { useEffect, useRef } from "react";
import * as THREE from "three";

// Calm, cinematic Three.js 3D Starfield moving gracefully in depth behind Skills.
// Gently steers with mouse movement for genuine 3D sky parallax in both Dark & Light themes.
export default function Starfield3D() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;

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
    const camera = new THREE.PerspectiveCamera(62, width / height, 0.1, 120);
    camera.position.z = 26;

    // Soft natural pinpoint star sprite (no harsh squares)
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.24, "rgba(240,244,250,0.88)");
    g.addColorStop(0.55, "rgba(180,188,200,0.16)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const starTex = new THREE.CanvasTexture(c);

    // Layer 1: Primary drifting 3D deep-space stars
    const count1 = 1500;
    const pos1 = new Float32Array(count1 * 3);
    const vel1 = new Float32Array(count1);
    for (let i = 0; i < count1; i++) {
      pos1[i * 3] = (Math.random() - 0.5) * 95;
      pos1[i * 3 + 1] = (Math.random() - 0.5) * 65;
      pos1[i * 3 + 2] = (Math.random() - 0.5) * 90;
      vel1[i] = 1.4 + Math.random() * 2.2;
    }
    const geo1 = new THREE.BufferGeometry();
    geo1.setAttribute("position", new THREE.BufferAttribute(pos1, 3));
    const mat1 = new THREE.PointsMaterial({
      color: 0xf4f6fa,
      size: 0.34,
      map: starTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const layer1 = new THREE.Points(geo1, mat1);
    scene.add(layer1);

    // Layer 2: Larger bright foreground parallax stars
    const count2 = 220;
    const pos2 = new Float32Array(count2 * 3);
    const vel2 = new Float32Array(count2);
    for (let i = 0; i < count2; i++) {
      pos2[i * 3] = (Math.random() - 0.5) * 75;
      pos2[i * 3 + 1] = (Math.random() - 0.5) * 52;
      pos2[i * 3 + 2] = (Math.random() - 0.5) * 75;
      vel2[i] = 2.6 + Math.random() * 2.6;
    }
    const geo2 = new THREE.BufferGeometry();
    geo2.setAttribute("position", new THREE.BufferAttribute(pos2, 3));
    const mat2 = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.68,
      map: starTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const layer2 = new THREE.Points(geo2, mat2);
    scene.add(layer2);

    // Mouse steering for real 3D sky depth
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const ro = new ResizeObserver(() => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(host);

    let prev = performance.now();
    let rafId = 0;

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - prev) * 0.001, 0.05);
      prev = now;

      pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 2.5));
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 2.5));

      // Gentle 3D camera steering & roll
      camera.position.x = pointer.x * 4.5;
      camera.position.y = -pointer.y * 3.0;
      camera.lookAt(0, 0, -20);

      // Slow majestic forward drift through 3D stars
      const a1 = geo1.attributes.position.array;
      for (let i = 0; i < count1; i++) {
        a1[i * 3 + 2] += dt * vel1[i];
        if (a1[i * 3 + 2] > 32) {
          a1[i * 3 + 2] = -58;
          a1[i * 3] = (Math.random() - 0.5) * 95;
          a1[i * 3 + 1] = (Math.random() - 0.5) * 65;
        }
      }
      geo1.attributes.position.needsUpdate = true;

      const a2 = geo2.attributes.position.array;
      for (let i = 0; i < count2; i++) {
        a2[i * 3 + 2] += dt * vel2[i];
        if (a2[i * 3 + 2] > 32) {
          a2[i * 3 + 2] = -48;
          a2[i * 3] = (Math.random() - 0.5) * 75;
          a2[i * 3 + 1] = (Math.random() - 0.5) * 52;
        }
      }
      geo2.attributes.position.needsUpdate = true;

      layer1.rotation.z += dt * 0.014;
      layer2.rotation.z -= dt * 0.008;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      ro.disconnect();
      renderer.dispose();
      geo1.dispose();
      mat1.dispose();
      geo2.dispose();
      mat2.dispose();
      starTex.dispose();
      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={hostRef} className="skills-starfield-3d" aria-hidden="true" />;
}
