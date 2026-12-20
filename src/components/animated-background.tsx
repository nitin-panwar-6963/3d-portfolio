"use client";
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useTheme } from "next-themes";
import { Skill, SKILLS } from "@/data/constants";
import { TECH_LOGOS } from "@/data/tech-logos";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePreloader } from "./preloader";
import { useSounds } from "./realtime/hooks/use-sounds";
import { buildTree, groundAt } from "./tree/build-tree";

type SectionId = "hero" | "skills" | "experience" | "projects" | "contact";

// px/py: centre of the tree as a fraction of half-width / half-height.
// s: max scale (always shrunk further so the whole tree fits on screen).
type Pose = { px: number; py: number; s: number; node: number; op: number };
const P = (px: number, py: number, s: number, node: number, op: number): Pose => ({ px, py, s, node, op });
const POSES: Record<SectionId, { d: Pose; m: Pose }> = {
  hero: { d: P(0.42, -0.04, 1, 0.9, 1), m: P(0, -0.46, 0.45, 1.5, 1) },
  skills: { d: P(-0.2, -0.1, 0.8, 1, 1), m: P(0, 0.06, 0.75, 1.4, 1) },
  experience: { d: P(0.78, 0, 0.55, 0.8, 0.45), m: P(0, 0.6, 0.45, 1.2, 0.2) },
  projects: { d: P(0.74, 0, 0.6, 0.8, 0.5), m: P(0, 0.6, 0.45, 1.2, 0.2) },
  contact: { d: P(0.6, 0, 0.8, 0.9, 0.55), m: P(0, 0.6, 0.5, 1.2, 0.4) },
};

const CATEGORIES = [
  { name: "Languages & APIs", color: "#a78bfa" },
  { name: "Cloud & OS", color: "#fbbf24" },
  { name: "Containers", color: "#38bdf8" },
  { name: "CI/CD & IaC", color: "#34d399" },
  { name: "Security & Quality", color: "#fb7185" },
  { name: "Observability", color: "#fb923c" },
  { name: "Data", color: "#2dd4bf" },
];
const EXTENT = 5.4; // half-height of the tree incl. ground, used to keep it on screen
const TREE_OFFSET = new THREE.Vector3(0.45, -1.0, 0);
const GRAVITY = 1.0; // slow, floaty fall (lower = slower)
const MAX_FALL = 1.6; // top falling speed
const hangTime = () => 14 + Math.random() * 30; // seconds a fruit stays on the tree (lower = more drops)

const fixColor = (c: string) => (c.toLowerCase() === "#000000" ? "#e5e7eb" : c);
const luminance = (hex: string) => {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((x) => x + x).join("");
  const n = parseInt(h, 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};
const easeOutBack = (x: number) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);

// ---------- procedural textures ----------
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat = false) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
const barkTexture = () => canvasTex(256, 256, (g) => {
  g.fillStyle = "#8a6a49"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 256, y = Math.random() * 256, h = 30 + Math.random() * 150, dark = Math.random() < 0.65;
    g.strokeStyle = dark ? `rgba(30,18,9,${0.2 + Math.random() * 0.45})` : `rgba(205,175,135,${0.1 + Math.random() * 0.25})`;
    g.lineWidth = 1 + Math.random() * 3.5;
    g.beginPath(); g.moveTo(x, y);
    g.bezierCurveTo(x + (Math.random() - 0.5) * 8, y + h / 3, x + (Math.random() - 0.5) * 8, y + (2 * h) / 3, x + (Math.random() - 0.5) * 6, y + h);
    g.stroke();
  }
  for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.25})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
}, true);
const leafTexture = () => canvasTex(128, 128, (g) => {
  const gr = g.createLinearGradient(0, 8, 0, 122);
  gr.addColorStop(0, "#9be36a"); gr.addColorStop(1, "#2f7a2f");
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(64, 6); g.bezierCurveTo(116, 30, 116, 100, 64, 122); g.bezierCurveTo(12, 100, 12, 30, 64, 6); g.fill();
  g.strokeStyle = "rgba(220,255,190,.55)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(64, 10); g.lineTo(64, 118); g.stroke();
  g.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) { const y = 30 + i * 18; g.beginPath(); g.moveTo(64, y + 10); g.lineTo(28 + i * 2, y - 4); g.moveTo(64, y + 10); g.lineTo(100 - i * 2, y - 4); g.stroke(); }
});
const moundTexture = () => canvasTex(128, 128, (g) => {
  g.fillStyle = "#1c3318"; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 700; i++) { g.fillStyle = `hsla(${90 + Math.random() * 40},50%,${14 + Math.random() * 18}%,.7)`; g.fillRect(Math.random() * 128, Math.random() * 128, 2, 3); }
}, true);
const auraTexture = () => canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128);
  gr.addColorStop(0, "rgba(80,220,200,0)"); gr.addColorStop(0.55, "rgba(90,230,210,.35)"); gr.addColorStop(0.75, "rgba(150,110,255,.22)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const backdropTexture = () => canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(120,200,255,.5)"); gr.addColorStop(0.4, "rgba(140,110,255,.22)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const sunTexture = () => canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,253,240,1)"); gr.addColorStop(0.17, "rgba(255,246,196,.98)"); gr.addColorStop(0.22, "rgba(255,230,150,.6)");
  gr.addColorStop(0.5, "rgba(255,216,125,.22)"); gr.addColorStop(1, "rgba(255,216,125,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const cloudTexture = () => canvasTex(256, 128, (g) => {
  for (let i = 0; i < 16; i++) {
    const x = 44 + Math.random() * 168, y = 50 + Math.random() * 30, r = 20 + Math.random() * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
});
const birdTexture = () => canvasTex(128, 64, (g) => {
  g.strokeStyle = "rgba(30,41,59,.85)"; g.lineWidth = 5; g.lineCap = "round";
  g.beginPath(); g.moveTo(10, 30); g.quadraticCurveTo(36, 6, 64, 34); g.quadraticCurveTo(92, 6, 118, 30); g.stroke();
});
const glowDot = () => canvasTex(64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(190,255,200,.6)"); gr.addColorStop(1, "rgba(150,255,200,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

// a fruit = dark round tile with the real logo, a ring in its domain colour and two little leaves on top
function fruitTexture(skill: Skill, ring: string) {
  return canvasTex(256, 256, (g) => {
    const cx = 128, cy = 150, r = 84;
    const halo = g.createRadialGradient(cx, cy, r - 6, cx, cy, 126);
    halo.addColorStop(0, ring + "66"); halo.addColorStop(1, ring + "00");
    g.fillStyle = halo; g.fillRect(0, 0, 256, 256);
    const bg = g.createRadialGradient(cx, cy - 26, 8, cx, cy, r + 10);
    bg.addColorStop(0, "#1b2440"); bg.addColorStop(1, "#05080f");
    g.shadowColor = ring; g.shadowBlur = 24; g.fillStyle = bg;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.shadowBlur = 0; g.lineWidth = 7; g.strokeStyle = ring; g.stroke();
    const logo = TECH_LOGOS[skill.name];
    if (logo) {
      g.save(); g.translate(cx, cy); const sc = 92 / 24; g.scale(sc, sc); g.translate(-12, -12);
      g.shadowColor = logo.color; g.shadowBlur = 5; g.fillStyle = logo.color; g.fill(new Path2D(logo.path)); g.restore();
    } else {
      g.fillStyle = fixColor(skill.color); g.font = "800 54px Inter, system-ui, sans-serif";
      g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(skill.label.slice(0, 3), cx, cy + 3);
    }
    [-1, 1].forEach((d) => {
      g.save(); g.translate(128, 64); g.scale(d, 1);
      const lg = g.createLinearGradient(0, -20, 50, 4); lg.addColorStop(0, "#8fe05a"); lg.addColorStop(1, "#2f8a35");
      g.fillStyle = lg; g.strokeStyle = "rgba(200,255,170,.6)"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(10, -24, 40, -30, 54, -14); g.bezierCurveTo(42, 4, 16, 10, 0, 0); g.fill(); g.stroke(); g.restore();
    });
    g.strokeStyle = "#5c8f3a"; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 64); g.lineTo(128, cy - r + 4); g.stroke();
  });
}

type Fruit = {
  sprite: THREE.Sprite; stem: THREE.Line; skill: Skill; anchor: THREE.Vector3; top: THREE.Vector3; pos: THREE.Vector3;
  phase: 0 | 1 | 2 | 3; t: number; hang: number; vy: number; k: number;
};

const AnimatedBackground = () => {
  const { bypassLoading } = usePreloader();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const { playPressSound, playReleaseSound } = useSounds();
  const { resolvedTheme } = useTheme();
  // only trust the theme after mount, so the first client render matches the server HTML
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isLight = mounted && resolvedTheme === "light";
  const dayTargetRef = useRef(0);
  dayTargetRef.current = isLight ? 1 : 0;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeSection, setActiveSection] = useState<SectionId>("hero");
  const [selected, setSelected] = useState<Skill | null>(null);
  const [focusCat, setFocusCat] = useState<string | null>(null);
  const focusRef = useRef<string | null>(null);
  focusRef.current = focusCat;

  const sectionRef = useRef<SectionId>("hero");
  const mobileRef = useRef(isMobile);
  const selectedRef = useRef<string | null>(null);
  const soundRef = useRef({ playPressSound, playReleaseSound });
  soundRef.current = { playPressSound, playReleaseSound };
  mobileRef.current = isMobile;
  useEffect(() => { sectionRef.current = activeSection; }, [activeSection]);

  // which section is on screen
  useEffect(() => {
    let raf = 0;
    const detect = () => {
      raf = 0;
      const vh = window.innerHeight;
      const top = (id: string) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;
      let s: SectionId = "hero";
      if (top("contact") < vh * 0.3) s = "contact";
      else if (top("projects") < vh * 0.7) s = "projects";
      else if (top("experience") < vh * 0.6) s = "experience";
      else if (top("skills") < vh * 0.5) s = "skills";
      setActiveSection((prev) => (prev === s ? prev : s));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(detect); };
    detect();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const hash = activeSection === "hero" ? "#" : `#${activeSection}`;
    window.history.replaceState(null, "", "/" + hash);
    if (activeSection !== "skills") { selectedRef.current = null; setSelected(null); setFocusCat(null); }
  }, [activeSection]);

  // the 3D scene
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      bypassLoading();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.25 : 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    const shadows = window.innerWidth >= 768;
    if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
    camera.position.set(0, 0.6, 10);

    // lighting: warm key, cool rim, violet under-glow
    const hemi = new THREE.HemisphereLight(0x9fb0ff, 0x2a3a1a, 1.25); scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffdcb0, 3.4); scene.add(key); scene.add(key.target);
    if (shadows) {
      key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
      Object.assign(key.shadow.camera, { left: -9, right: 9, top: 10, bottom: -8, near: 1, far: 40 });
      key.shadow.bias = -0.0006; key.shadow.normalBias = 0.04; key.shadow.radius = 3;
    }
    const fill = new THREE.DirectionalLight(0x9cc8ff, 1.2); fill.position.set(6, 2, 8); scene.add(fill);
    const rim = new THREE.PointLight(0x6fe6ff, 70, 40); rim.position.set(7, 3, -5); scene.add(rim);
    const under = new THREE.PointLight(0x9b6bff, 40, 25); under.position.set(-3, -3, 4); scene.add(under);

    const root = new THREE.Group(); scene.add(root);
    const tilt = new THREE.Group(); tilt.rotation.x = 0.1; tilt.position.copy(TREE_OFFSET); root.add(tilt);
    const spinGroup = new THREE.Group(); tilt.add(spinGroup);

    // --- the tree ---
    const data = buildTree(11, 24);
    const barkTex = barkTexture();
    barkTex.repeat.set(1, 1);
    const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkTex, bumpScale: 1.6, roughness: 0.92, metalness: 0, vertexColors: true });
    const barkMesh = new THREE.Mesh(data.bark, barkMat);
    barkMesh.castShadow = barkMesh.receiveShadow = true;
    spinGroup.add(barkMesh);

    const leafMat = new THREE.MeshStandardMaterial({ map: leafTexture(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7, emissive: 0x0a2a10, emissiveIntensity: 0.5 });
    const leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.27, 0.27), leafMat, data.leafMatrices.length);
    data.leafMatrices.forEach((m, i) => { leaves.setMatrixAt(i, m); leaves.setColorAt(i, data.leafColors[i]); });
    leaves.castShadow = leaves.receiveShadow = true;
    // gentle wind: every leaf sways a little around its own position
    const leafTime = { value: 0 };
    const leafWind = { value: 1 };
    leafMat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = leafTime; sh.uniforms.uWind = leafWind;
      sh.vertexShader = "uniform float uTime; uniform float uWind;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        float wv = smoothstep(-2.0, 4.0, ip.y);
        transformed += vec3(sin(uTime * 1.6 + ip.x * 2.1 + ip.y), sin(uTime * 1.3 + ip.z * 2.3), cos(uTime * 1.5 + ip.x * 1.7 + ip.z)) * 0.045 * uWind * wv;`);
    };
    const leafBase = data.leafBase, leafExtra = data.leafMatrices.length - data.leafBase;
    let leafQ = window.innerWidth < 768 ? 0.6 : 1; // lighter on phones
    spinGroup.add(leaves);

    // ground mound + grass + glowing aura
    const prof: THREE.Vector2[] = [];
    for (let r = 0; r <= 3.6; r += 0.2) prof.push(new THREE.Vector2(r, groundAt(r) - 0.02 - (r > 2.3 ? 0.4 * (r - 2.3) * (r - 2.3) : 0)));
    prof.push(new THREE.Vector2(3.6, -4.45));
    const mTex = moundTexture(); mTex.repeat.set(5, 3);
    const moundMat = new THREE.MeshStandardMaterial({ map: mTex, roughness: 1, color: 0xb8d4a0, side: THREE.DoubleSide, vertexColors: true, emissive: 0x5a4430, emissiveIntensity: 0 });
    const moundGeo = new THREE.LatheGeometry(prof, 64);
    {
      const mp = moundGeo.getAttribute("position") as THREE.BufferAttribute, mc = new Float32Array(mp.count * 3);
      for (let i = 0; i < mp.count; i++) { const f = 1 - 0.85 * THREE.MathUtils.smoothstep(Math.hypot(mp.getX(i), mp.getZ(i)), 2.2, 3.3); mc[i * 3] = mc[i * 3 + 1] = mc[i * 3 + 2] = f; }
      moundGeo.setAttribute("color", new THREE.BufferAttribute(mc, 3));
    }
    const moundMesh = new THREE.Mesh(moundGeo, moundMat); moundMesh.receiveShadow = true; spinGroup.add(moundMesh);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x3f7a2c, roughness: 0.9, emissive: 0x0b2a0a, emissiveIntensity: 0.5 });
    const GR = 900, grass = new THREE.InstancedMesh(new THREE.ConeGeometry(0.018, 0.2, 3), grassMat, GR);
    const gm = new THREE.Matrix4(), gq = new THREE.Quaternion(), ge = new THREE.Euler(), gs = new THREE.Vector3();
    for (let i = 0; i < GR; i++) {
      const rr = 0.9 + Math.sqrt(Math.random()) * 1.95, a = Math.random() * Math.PI * 2, s = 0.5 + Math.random() * 1.1;
      ge.set((Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4); gq.setFromEuler(ge); gs.set(s, s, s);
      gm.compose(new THREE.Vector3(Math.cos(a) * rr, groundAt(rr) + 0.1 * s, Math.sin(a) * rr), gq, gs);
      grass.setMatrixAt(i, gm);
    }
    spinGroup.add(grass);
    // mossy rocks around the base
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6d7468, roughness: 1, flatShading: true });
    for (let i = 0; i < 9; i++) {
      const g = new THREE.IcosahedronGeometry(0.22 + Math.random() * 0.3, 1), pa = g.getAttribute("position") as THREE.BufferAttribute;
      for (let k = 0; k < pa.count; k++) pa.setXYZ(k, pa.getX(k) * (0.8 + Math.random() * 0.45), pa.getY(k) * (0.55 + Math.random() * 0.3), pa.getZ(k) * (0.8 + Math.random() * 0.45));
      g.computeVertexNormals();
      const rock = new THREE.Mesh(g, rockMat), a = (i / 9) * Math.PI * 2 + Math.random() * 0.5, rr = 1.9 + Math.random() * 0.9;
      rock.position.set(Math.cos(a) * rr, groundAt(rr) + 0.04, Math.sin(a) * rr); rock.rotation.y = Math.random() * 6; rock.castShadow = rock.receiveShadow = true;
      spinGroup.add(rock);
    }
    const auraMat = new THREE.MeshBasicMaterial({ map: auraTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const aura = new THREE.Mesh(new THREE.RingGeometry(1.2, 3.9, 96), auraMat);
    aura.rotation.x = -Math.PI / 2; aura.position.y = -3.1; tilt.add(aura);

    const backdrop = new THREE.Sprite(new THREE.SpriteMaterial({ map: backdropTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.3 }));
    backdrop.scale.set(15, 15, 1); backdrop.position.set(0, 1.5, -4); root.add(backdrop);

    // day scenery: sun and drifting clouds (they fade in when the light theme is on)
    const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTexture(), transparent: true, depthWrite: false, opacity: 0 }));
    sun.scale.set(8, 8, 1); sun.position.set(-4.6, 4.8, -6); root.add(sun);
    const cloudTex = cloudTexture();
    const clouds = Array.from({ length: 5 }, (_, i) => {
      const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0 }));
      const sz = 4 + Math.random() * 3;
      c.scale.set(sz * 1.9, sz, 1); c.position.set(-13 + i * 6 + Math.random() * 2, 0.5 + Math.random() * 5.5, -7 - Math.random() * 3);
      c.userData.sp = 0.12 + Math.random() * 0.2; root.add(c); return c;
    });
    const birdTex = birdTexture();
    const birds = [0, 1, 2].map((i) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: birdTex, transparent: true, depthWrite: false, opacity: 0 }));
      sp.scale.set(0.9, 0.5, 1); root.add(sp);
      return { sp, x: -15 - i * 2.4, y: 4.2 + i * 0.55, v: 1.3 + Math.random() * 0.6, ph: i * 1.3 };
    });
    const FF_NIGHT = new THREE.Color(0xc8ffd0), FF_DAY = new THREE.Color(0xfff0a8);
    const NIGHT = { sky: new THREE.Color(0x9fb0ff), ground: new THREE.Color(0x2a3a1a), key: new THREE.Color(0xffdcb0), fill: new THREE.Color(0x9cc8ff), mound: new THREE.Color(0xb8d4a0) };
    const DAY = { sky: new THREE.Color(0xd4ecff), ground: new THREE.Color(0x7a9a52), key: new THREE.Color(0xfff1cf), fill: new THREE.Color(0xc8e0ff), mound: new THREE.Color(0xe2f2c0) };

    // --- fruits: hang, fall, splash, regrow ---
    const skills = Object.values(SKILLS);
    const fruits: Fruit[] = skills.map((skill, i) => {
      const cat = CATEGORIES.find((c) => c.name === skill.category)!;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: fruitTexture(skill, cat.color), transparent: true, depthWrite: false }));
      sprite.userData.name = skill.name;
      sprite.scale.setScalar(0.001);
      spinGroup.add(sprite);
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
      const stem = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x5c8f3a, transparent: true }));
      stem.frustumCulled = false; spinGroup.add(stem);
      const anchor = data.anchors[i], hang = hangTime();
      return { sprite, stem, skill, anchor, top: data.stemTops[i], pos: anchor.clone(), phase: 1, t: Math.random() * hang * 0.8, hang, vy: 0, k: 1 };
    });

    // fireflies and drifting leaves (world space, do not spin)
    const FF = 160, fp = new Float32Array(FF * 3), fs = new Float32Array(FF * 3);
    for (let i = 0; i < FF; i++) { fp[i * 3] = (Math.random() - 0.5) * 11; fp[i * 3 + 1] = -3 + Math.random() * 8; fp[i * 3 + 2] = (Math.random() - 0.5) * 8; fs[i * 3] = Math.random() * 6.28; fs[i * 3 + 1] = 0.12 + Math.random() * 0.25; fs[i * 3 + 2] = 0.3 + Math.random(); }
    const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(fp, 3));
    const flies = new THREE.Points(fg, new THREE.PointsMaterial({ map: glowDot(), color: 0xc8ffd0, size: 0.28, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    flies.frustumCulled = false;
    tilt.add(flies);
    const FL = 26, fall = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: leafMat.map, alphaTest: 0.5, side: THREE.DoubleSide, color: 0x9be36a }), FL);
    const fl = Array.from({ length: FL }, () => ({ x: (Math.random() - 0.5) * 8, y: -3 + Math.random() * 8, z: (Math.random() - 0.5) * 6, sp: 0.35 + Math.random() * 0.5, ph: Math.random() * 6.28, rot: Math.random() * 6.28 }));
    fall.frustumCulled = false;
    tilt.add(fall);

    // --- fading the whole tree when other sections are on screen ---
    const treeMats: THREE.Material[] = [barkMat, leafMat, moundMat, grassMat, rockMat];
    const setTreeOpacity = (o: number) => {
      const tr = o < 0.99;
      treeMats.forEach((m) => { if (m.transparent !== tr) { m.transparent = tr; m.depthWrite = !tr; m.needsUpdate = true; } m.opacity = o; });
    };

    // --- interaction ---
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2(9, 9);
    let mx = 0, my = 0, hovered: string | null = null;
    const pick = () => {
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(fruits.filter((f) => f.sprite.visible && f.phase !== 3).map((f) => f.sprite))[0];
      return hit ? (hit.object.userData.name as string) : null;
    };
    const select = (name: string | null) => {
      if (!name || name === selectedRef.current) return;
      const f = fruits.find((x) => x.skill.name === name);
      if (!f) return;
      selectedRef.current = name;
      soundRef.current.playPressSound();
      setSelected(f.skill);
    };
    const onMove = (e: PointerEvent) => {
      ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      mx = ndc.x; my = ndc.y;
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      if (sectionRef.current !== "skills") return;
      const name = pick();
      if (!name) return;
      select(name);
      const f = fruits.find((x) => x.skill.name === name)!;
      if (f.phase === 1) { f.phase = 2; f.vy = 0; } // harvest: shake it loose
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    const resize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", resize);
    resize();

    // --- loop ---
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // if the device struggles, quietly lower the quality (?hq in the URL turns this off)
    const adaptive = !new URLSearchParams(window.location.search).has("hq");
    let level = 0, avgMs = 16, slowT = 0, frameN = 0;
    const applyQuality = (lvl: number) => {
      if (lvl >= 1) {
        renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; key.castShadow = false;
        [barkMat, leafMat, moundMat, rockMat].forEach((m) => { m.needsUpdate = true; });
        resize();
      }
      if (lvl >= 2) { leafQ *= 0.55; grass.count = 450; }
    };
    const cur = { x: 0, y: 0, s: 0.01, node: 0.9, op: 1, day: document.documentElement.classList.contains("dark") ? 0 : 1 };
    const clock = new THREE.Clock();
    const tmp = new THREE.Vector3(), dummy = new THREE.Object3D();
    const SZ = -2;
    let raf = 0, revealed = 0, started = false;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
      if (document.documentElement.classList.contains("doc-open")) return; // resume / certificate pop-up is open: stop drawing
      frameN++;
      if (adaptive && t > 5 && level < 2) {
        avgMs += (dt * 1000 - avgMs) * 0.05;
        slowT = avgMs > 32 ? slowT + dt : 0;
        if (slowT > 2) { level++; slowT = 0; avgMs = 16; applyQuality(level); }
      }
      if (shadows && renderer.shadowMap.enabled && frameN % 3 === 0) renderer.shadowMap.needsUpdate = true;
      const sec = sectionRef.current;
      const pose = mobileRef.current ? POSES[sec].m : POSES[sec].d;
      const a = 1 - Math.exp(-dt * 3);
      revealed = Math.min(1, revealed + dt * 0.7);

      // keep the whole tree inside the screen
      const D = camera.position.z - SZ;
      const hh = Math.tan((camera.fov * Math.PI) / 360) * D, hw = hh * camera.aspect;
      const fit = Math.min((0.82 * hw * (1 - Math.abs(pose.px))) / EXTENT, (0.82 * hh * (1 - Math.abs(pose.py))) / EXTENT);
      const sT = Math.max(0.05, Math.min(pose.s, fit)) * revealed;
      cur.x += (pose.px * hw - cur.x) * a; cur.y += (pose.py * hh - cur.y) * a; cur.s += (sT - cur.s) * a;
      cur.node += (pose.node - cur.node) * a; cur.op += (pose.op - cur.op) * a;
      root.position.set(cur.x + mx * 0.25, cur.y - my * 0.15, SZ);
      root.scale.setScalar(cur.s);
      setTreeOpacity(cur.op);

      // day / night: every light, the scenery and the glow blend smoothly between the two moods
      cur.day += (dayTargetRef.current - cur.day) * (1 - Math.exp(-dt * 2.2));
      const d = cur.day;
      hemi.color.copy(NIGHT.sky).lerp(DAY.sky, d); hemi.groundColor.copy(NIGHT.ground).lerp(DAY.ground, d); hemi.intensity = 1.25 + 0.55 * d;
      key.color.copy(NIGHT.key).lerp(DAY.key, d); key.intensity = 3.4 - 0.5 * d;
      fill.color.copy(NIGHT.fill).lerp(DAY.fill, d); fill.intensity = 1.2 - 0.3 * d;
      rim.intensity = 70 * (1 - d); under.intensity = 40 * (1 - d);
      renderer.toneMappingExposure = 1.15 - 0.1 * d;
      moundMat.color.copy(NIGHT.mound).lerp(DAY.mound, d);
      moundMat.emissiveIntensity = 0.7 * d; // lifts the dark edge of the island into earthy brown in daylight
      sun.material.opacity = d * cur.op * (0.9 + 0.1 * Math.sin(t * 0.7));
      clouds.forEach((c) => {
        c.position.x += (c.userData.sp as number) * dt * (reduce ? 0.2 : 1);
        if (c.position.x > 14) c.position.x = -14;
        c.material.opacity = d * cur.op * 0.75;
      });
      leaves.count = Math.floor((leafBase + leafExtra * cur.day) * leafQ); // the light theme grows a fuller canopy
      leafWind.value = 1 + (1.3 + 0.5 * Math.sin(t * 0.4)) * d; // a breeze in daylight, stronger in gusts
      tilt.rotation.z = Math.sin(t * 0.5) * 0.012 * (1 + 1.5 * d);
      birds.forEach((bd) => {
        bd.x += bd.v * dt * (reduce ? 0.2 : 1);
        if (bd.x > 16) { bd.x = -16 - Math.random() * 4; bd.y = 3.8 + Math.random() * 2.4; }
        bd.sp.position.set(bd.x, bd.y + Math.sin(t * 0.8 + bd.ph) * 0.25, -5);
        bd.sp.scale.set(0.9, 0.12 + 0.45 * Math.abs(Math.sin(t * 5 + bd.ph)), 1);
        bd.sp.material.opacity = d * cur.op * 0.7;
        bd.sp.visible = d * cur.op > 0.03;
      });
      leafTime.value = t;
      backdrop.material.opacity = 0.26 * cur.op * (1 - cur.day);
      key.position.set(root.position.x - 5, root.position.y + 8, root.position.z + 7);
      key.target.position.copy(root.position); key.target.updateMatrixWorld();

      // the tree turns slowly
      spinGroup.rotation.y += dt * (reduce ? 0.02 : sec === "skills" ? 0.09 : 0.16);
      leafMat.emissiveIntensity = (0.45 + 0.1 * Math.sin(t * 0.8)) * (1 - 0.75 * cur.day);
      auraMat.opacity = cur.op * (0.75 + 0.25 * Math.sin(t * 1.2)) * (1 - 0.9 * cur.day);
      aura.visible = cur.op > 0.03;

      // fruits
      hovered = sec === "skills" ? pick() : null;
      if (hovered) select(hovered);
      const sel = selectedRef.current, focus = focusRef.current;
      fruits.forEach((f) => {
        const isHover = f.skill.name === hovered;
        if (f.phase === 0) { f.t += dt / 1.4; if (f.t >= 1) { f.phase = 1; f.t = 0; } }
        else if (f.phase === 1) { if (!isHover) f.t += dt; if (f.t >= f.hang) { f.phase = 2; f.vy = 0; } }
        else if (f.phase === 2) {
          f.vy = Math.min(f.vy + GRAVITY * dt, MAX_FALL); f.pos.y -= f.vy * dt;
          if (f.pos.y <= groundAt(Math.hypot(f.pos.x, f.pos.z)) + 0.2) { f.phase = 3; f.t = 0; }
        } else {
          f.t += dt / 0.6;
          if (f.t >= 1) { f.phase = 0; f.t = 0; f.hang = hangTime(); f.pos.copy(f.anchor); }
        }
        if (f.phase < 2) f.pos.copy(f.anchor);
        const sway = f.phase < 2 ? Math.sin(t * 1.3 + f.anchor.x * 3) * 0.04 : 0;
        f.sprite.position.set(f.pos.x + sway, f.pos.y, f.pos.z);

        const grow = f.phase === 0 ? easeOutBack(Math.min(f.t, 1)) : f.phase === 3 ? 1 + 0.35 * f.t : 1;
        const fade = f.phase === 3 ? 1 - f.t : 1;
        const want = (isHover ? 1.3 : f.skill.name === sel && sec === "skills" ? 1.15 : 1) * cur.node;
        f.k += (want - f.k) * (1 - Math.exp(-dt * 10));
        f.sprite.getWorldPosition(tmp);
        f.sprite.scale.setScalar(Math.max(0.001, 1.3 * f.k * Math.max(grow, 0.001) * (tmp.distanceTo(camera.position) / 12)));
        const dim = focus && focus !== f.skill.category;
        f.sprite.material.opacity = cur.op * fade * (dim ? 0.18 : 1);
        f.sprite.visible = cur.op > 0.03;

        // stem from the branch tip to the fruit while it still hangs
        const sp = f.stem.geometry.attributes.position as THREE.BufferAttribute;
        sp.setXYZ(0, f.top.x, f.top.y, f.top.z); sp.setXYZ(1, f.sprite.position.x, f.sprite.position.y + 0.38 * f.k, f.sprite.position.z); sp.needsUpdate = true;
        f.stem.visible = f.phase < 2 && f.sprite.visible;
        (f.stem.material as THREE.LineBasicMaterial).opacity = cur.op * (dim ? 0.2 : 1);
      });

      // fireflies + falling leaves
      for (let i = 0; i < FF; i++) {
        fp[i * 3 + 1] += fs[i * 3 + 1] * dt; if (fp[i * 3 + 1] > 5) fp[i * 3 + 1] = -3.2;
        fp[i * 3] += Math.sin(t * fs[i * 3 + 2] + fs[i * 3]) * 0.004;
      }
      fg.attributes.position.needsUpdate = true;
      (flies.material as THREE.PointsMaterial).color.copy(FF_NIGHT).lerp(FF_DAY, cur.day); // fireflies at night, pollen by day
      (flies.material as THREE.PointsMaterial).opacity = (0.85 - 0.2 * cur.day) * cur.op;
      fl.forEach((l, i) => {
        l.y -= l.sp * dt * (1 + 0.8 * cur.day); l.rot += dt * 1.4;
        if (l.y < -3.1) { l.y = 3 + Math.random() * 3; l.x = (Math.random() - 0.5) * 8; l.z = (Math.random() - 0.5) * 6; }
        dummy.position.set(l.x + Math.sin(t * 0.7 + l.ph) * (0.5 + 0.6 * cur.day), l.y, l.z);
        dummy.rotation.set(l.rot, l.rot * 0.7, l.ph); dummy.updateMatrix(); fall.setMatrixAt(i, dummy.matrix);
      });
      fall.instanceMatrix.needsUpdate = true;
      fall.visible = cur.op > 0.5;

      camera.position.x += (mx * 0.3 - camera.position.x) * 0.05;
      camera.position.y += (0.6 - my * 0.2 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      if (!started) { started = true; bypassLoading(); }
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", resize);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => { (x as THREE.MeshStandardMaterial).map?.dispose?.(); x.dispose(); });
      });
      renderer.dispose();
    };
  }, []);

  const showSkill = activeSection === "skills";
  const selCat = selected ? CATEGORIES.find((c) => c.name === selected.category) : null;
  const logo = selected ? TECH_LOGOS[selected.name] : null;
  const baseTitle = selected ? logo?.color ?? fixColor(selected.color) : undefined;
  const titleColor = baseTitle && isLight && luminance(baseTitle) > 0.62 ? "#0f172a" : baseTitle;
  return (
    <>
      <canvas ref={canvasRef} className="w-full h-full fixed inset-0" aria-hidden="true" />
      <div
        className={`fixed inset-x-0 bottom-4 z-20 flex flex-col items-center gap-2 px-4 pointer-events-none transition-all duration-300 md:inset-x-auto md:right-10 md:bottom-auto md:top-1/2 md:w-[420px] md:-translate-y-1/2 md:items-stretch md:px-0 ${showSkill ? "opacity-100" : "opacity-0 translate-y-4"}`}
      >
        <div className={`${showSkill ? "pointer-events-auto" : ""} flex max-w-full gap-2 overflow-x-auto py-1 md:flex-wrap md:overflow-visible`} style={{ scrollbarWidth: "none" }} role="group" aria-label="Filter skills by domain">
          {[{ name: "All", color: "#e5e7eb" }, ...CATEGORIES].map((c) => {
            const active = (c.name === "All" && !focusCat) || c.name === focusCat;
            const col = c.name === "All" && isLight ? "#334155" : c.color;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => setFocusCat(c.name === "All" || c.name === focusCat ? null : c.name)}
                className="shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors"
                style={{ color: col, borderColor: active ? col : isLight ? "rgba(15,23,42,.22)" : "rgba(255,255,255,.18)", background: active ? `${col}26` : isLight ? "rgba(255,255,255,.9)" : "rgba(2,6,16,.78)", boxShadow: active ? `0 0 14px ${col}55` : "none" }}
              >
                <span style={{ filter: isLight ? "brightness(0.7) saturate(1.3)" : undefined }}>{c.name}</span>
              </button>
            );
          })}
        </div>
        <div className="relative mt-9 w-[min(92vw,520px)] min-h-[150px] md:w-full" aria-live="polite">
          <div
            className={`absolute inset-0 rounded-2xl border px-6 pt-12 pb-5 text-center transition-all duration-300 ${selected ? "opacity-100" : "opacity-0"}`}
            style={{ background: isLight ? "rgba(255,255,255,.94)" : "rgba(3,8,20,.88)", borderColor: selCat?.color ?? "transparent", boxShadow: selCat ? `0 0 28px ${selCat.color}40, inset 0 0 22px ${selCat.color}18` : "none" }}
          >
            {selected && selCat && (
              <>
                <div className="absolute -top-9 left-1/2 -translate-x-1/2 w-[72px] h-[72px] rounded-full flex items-center justify-center border-2 bg-[#070c1a]" style={{ borderColor: selCat.color, boxShadow: `0 0 22px ${selCat.color}66` }}>
                  {logo ? (
                    <svg viewBox="0 0 24 24" className="w-9 h-9" aria-hidden="true"><path d={logo.path} fill={logo.color} /></svg>
                  ) : (
                    <span className="text-xl font-bold text-white">{selected.label.slice(0, 2)}</span>
                  )}
                </div>
                <span className="absolute left-4 top-3 text-xs font-medium" style={{ color: selCat.color }}>{selected.category}</span>
                <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight" style={{ color: titleColor }}>{selected.label}</h3>
                <p className={`mt-1 text-sm md:text-base ${isLight ? "text-slate-700" : "text-slate-300"}`}>{selected.shortDescription}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AnimatedBackground;
