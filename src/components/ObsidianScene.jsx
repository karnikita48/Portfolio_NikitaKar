import { useEffect, useRef } from "react";
import * as THREE from "three";

// Calm, clean, non-overlapping ambient atmospheric 3D background.
// Keeps foreground typography & framed images 100% crystal clear while
// preserving subtle drifting air/mist, falling rain, water ripples, and thunder flashes.

const ATMOSPHERE_BY_ELEMENT = {
  air: { fog: 0.075, mistOpacity: 0.34, rainOpacity: 0.0, rippleStrength: 0.08 },
  water: { fog: 0.072, mistOpacity: 0.28, rainOpacity: 0.08, rippleStrength: 0.65 },
  rain: { fog: 0.09, mistOpacity: 0.26, rainOpacity: 0.52, rippleStrength: 0.42 },
  thunder: { fog: 0.095, mistOpacity: 0.28, rainOpacity: 0.72, rippleStrength: 0.58 },
  chess: { fog: 0.08, mistOpacity: 0.22, rainOpacity: 0.0, rippleStrength: 0.06 },
  mist: { fog: 0.082, mistOpacity: 0.32, rainOpacity: 0.12, rippleStrength: 0.22 },
  stillness: { fog: 0.07, mistOpacity: 0.26, rainOpacity: 0.0, rippleStrength: 0.3 },
};

export default function ObsidianScene({ element = "air", lightningPulse = 0, theme = "dark" }) {
  const containerRef = useRef(null);
  const elementRef = useRef(element);
  const themeRef = useRef(theme);
  const lightningRef = useRef(0);

  useEffect(() => {
    elementRef.current = element;
  }, [element]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (lightningPulse > 0) {
      lightningRef.current = 1.0;
    }
  }, [lightningPulse]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x050507, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050507, 0.075);

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      50
    );
    camera.position.set(0, 0.4, 7.5);

    // Subtle concentric water-ripple plane along bottom edge
    const rippleUniforms = {
      uTime: { value: 0 },
      uStrength: { value: 0.15 },
    };
    const waterGeo = new THREE.PlaneGeometry(36, 36, 1, 1);
    const waterMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: rippleUniforms,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uStrength;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * 14.0;
          float d1 = length(p - vec2(-1.6, 0.4));
          float d2 = length(p - vec2(1.8, -0.3));
          float r1 = sin(d1 * 4.4 - uTime * 2.0) * exp(-d1 * 0.34);
          float r2 = sin(d2 * 5.0 - uTime * 1.7 + 1.8) * exp(-d2 * 0.38);
          float line = smoothstep(0.78, 0.99, max(r1, r2));
          float fade = smoothstep(7.2, 1.0, length(p));
          float alpha = line * fade * uStrength * 0.24;
          gl_FragColor = vec4(vec3(0.88, 0.9, 0.93), alpha);
        }
      `,
    });
    const waterPlane = new THREE.Mesh(waterGeo, waterMat);
    waterPlane.rotation.x = -Math.PI / 2;
    waterPlane.position.y = -2.35;
    scene.add(waterPlane);

    // Subtle far-off hairline silver halo ring drifting calmly at the top-right edge
    const ringGeo = new THREE.TorusGeometry(4.2, 0.008, 12, 140);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.06,
    });
    const distantRing = new THREE.Mesh(ringGeo, ringMat);
    distantRing.position.set(2.4, 0.6, -5.5);
    distantRing.rotation.set(0.45, -0.3, 0.2);
    scene.add(distantRing);

    // Soft monochrome drifting air / mist particles
    const mistCount = 190;
    const mistPos = new Float32Array(mistCount * 3);
    const mistSpeed = new Float32Array(mistCount);
    for (let i = 0; i < mistCount; i++) {
      mistPos[i * 3] = (Math.random() - 0.5) * 22;
      mistPos[i * 3 + 1] = (Math.random() - 0.5) * 11;
      mistPos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 3;
      mistSpeed[i] = 0.08 + Math.random() * 0.16;
    }
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute("position", new THREE.BufferAttribute(mistPos, 3));

    const spriteCanvas = document.createElement("canvas");
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sCtx = spriteCanvas.getContext("2d");
    const grad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,0.55)");
    grad.addColorStop(0.5, "rgba(200,205,212,0.12)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 64, 64);
    const mistTex = new THREE.CanvasTexture(spriteCanvas);

    const mistMat = new THREE.PointsMaterial({
      color: 0xe8eaee,
      size: 0.16,
      map: mistTex,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mistPoints = new THREE.Points(mistGeo, mistMat);
    scene.add(mistPoints);

    // Delicate 3D falling rain streaks
    const rainCount = 460;
    const rainPos = new Float32Array(rainCount * 6);
    const rainVel = new Float32Array(rainCount);
    for (let i = 0; i < rainCount; i++) {
      const x = (Math.random() - 0.5) * 22;
      const y = (Math.random() - 0.5) * 14;
      const z = (Math.random() - 0.5) * 12 - 2;
      const len = 0.28 + Math.random() * 0.42;
      rainPos[i * 6] = x;
      rainPos[i * 6 + 1] = y;
      rainPos[i * 6 + 2] = z;
      rainPos[i * 6 + 3] = x - 0.04;
      rainPos[i * 6 + 4] = y - len;
      rainPos[i * 6 + 5] = z;
      rainVel[i] = 7.2 + Math.random() * 4.5;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xdce0e6,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const rainLines = new THREE.LineSegments(rainGeo, rainMat);
    scene.add(rainLines);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    let elapsed = 0;
    let prev = performance.now();
    let curRainOp = 0;
    let curMistOp = 0.3;
    let curRipple = 0.1;
    let rafId = 0;

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - prev) * 0.001, 0.05);
      prev = now;
      elapsed += dt;

      const preset = ATMOSPHERE_BY_ELEMENT[elementRef.current] || ATMOSPHERE_BY_ELEMENT.air;
      const k = 1 - Math.exp(-dt * 1.5);

      scene.fog.density += (preset.fog - scene.fog.density) * k;
      curMistOp += (preset.mistOpacity - curMistOp) * k;
      curRainOp += (preset.rainOpacity - curRainOp) * k;
      curRipple += (preset.rippleStrength - curRipple) * k;

      mistMat.opacity = curMistOp;
      rainMat.opacity = curRainOp * 0.36;
      rippleUniforms.uTime.value = elapsed;
      rippleUniforms.uStrength.value = curRipple;

      // Subtle slow halo ring drift
      distantRing.rotation.z += dt * 0.05;
      distantRing.rotation.y = -0.3 + Math.sin(elapsed * 0.12) * 0.12;

      // Switch background, fog, mist & rain cleanly between Dark and Light monochrome themes
      const isLight = themeRef.current === "light";
      const baseHex = isLight ? 0xf2f3f6 : 0x050507;
      scene.fog.color.setHex(baseHex);
      mistMat.color.setHex(isLight ? 0x1e222a : 0xe8eaee);
      mistMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
      rainMat.color.setHex(isLight ? 0x2a2f3a : 0xdce0e6);
      ringMat.color.setHex(isLight ? 0x111318 : 0xffffff);

      // Gentle lightning brightening of background clear color
      if (lightningRef.current > 0.01) {
        if (isLight) {
          const lum = 0.95 + lightningRef.current * 0.05;
          renderer.setClearColor(new THREE.Color(lum, lum, lum), 1);
        } else {
          const lum = 0.02 + lightningRef.current * 0.12;
          renderer.setClearColor(new THREE.Color(lum, lum, lum + 0.01), 1);
        }
        lightningRef.current *= Math.exp(-dt * 4.5);
      } else {
        renderer.setClearColor(baseHex, 1);
      }

      // Mist drift
      const mArr = mistGeo.attributes.position.array;
      for (let i = 0; i < mistCount; i++) {
        mArr[i * 3] += dt * mistSpeed[i] * 0.5;
        if (mArr[i * 3] > 11) mArr[i * 3] = -11;
      }
      mistGeo.attributes.position.needsUpdate = true;

      // Rain fall
      if (curRainOp > 0.02) {
        const rArr = rainGeo.attributes.position.array;
        for (let i = 0; i < rainCount; i++) {
          const d = dt * rainVel[i];
          rArr[i * 6 + 1] -= d;
          rArr[i * 6 + 4] -= d;
          rArr[i * 6] -= d * 0.07;
          rArr[i * 6 + 3] -= d * 0.07;
          if (rArr[i * 6 + 1] < -6) {
            const nx = (Math.random() - 0.5) * 22;
            const ny = 7.5 + Math.random() * 2;
            const len = 0.28 + Math.random() * 0.42;
            rArr[i * 6] = nx;
            rArr[i * 6 + 1] = ny;
            rArr[i * 6 + 3] = nx - 0.04;
            rArr[i * 6 + 4] = ny - len;
          }
        }
        rainGeo.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      waterGeo.dispose();
      waterMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      mistTex.dispose();
      rainGeo.dispose();
      rainMat.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="obsidian-webgl-canvas" aria-hidden="true" />;
}
