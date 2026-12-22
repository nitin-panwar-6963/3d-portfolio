"use client";

import { RefObject, useEffect, useRef } from "react";

const PERIOD = 3; // seconds between two big waves
const TRAVEL = 2.7; // seconds a wave takes to reach the ship

const VERTEX = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uDpr, uTime, uDark, uFront, uHorizon, uWater, uShip, uSwell;
uniform float uHitX, uHitH, uBackX, uBackH, uSince, uBow;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

// every swell heads to the right, at slightly different angles
float height(vec2 q, float detail) {
  float h = 0.0, amp = 0.34, freq = 1.1;
  for (int i = 0; i < 6; i++) {
    float ang = 0.65 * sin(float(i) * 2.4 + 0.4);
    vec2 dir = vec2(cos(ang), sin(ang));
    float warp = noise((q - vec2(uTime * 0.7, 0.0)) * freq * 0.7) * 2.2;
    float s = sin(dot(q, dir) * freq + warp - uTime * (1.2 + freq * 0.45));
    float peak = pow(max(1.0 - abs(s), 0.0), 1.7);
    h += amp * peak * (i < 3 ? 1.0 : detail);
    amp *= 0.62;
    freq *= 1.75;
  }
  return h;
}

// a single rolling wave: steep face, long back
float roller(float x, float center, float width) {
  float u = (x - center) / width;
  u *= u > 0.0 ? 2.2 : 0.8;
  return exp(-u * u);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x / uDpr, uRes.y - gl_FragCoord.y / uDpr);
  float d = clamp((p.y - uHorizon) / (uRes.y - uHorizon), 0.0, 1.0);
  float z = 1.0 / (d + 0.12);
  float fromShip = (p.x - uRes.x * 0.5) / uShip;
  vec2 q = vec2(fromShip * z * 4.0, z * 5.0);
  vec2 flow = q - vec2(uTime * 1.1, 0.0);

  float detail = smoothstep(0.05, 0.5, d);
  float e = 0.05;
  float h = height(q, detail);
  vec3 n = normalize(vec3(
    -(height(q + vec2(e, 0), detail) - h) / e * 0.55,
    1.0,
    -(height(q + vec2(0, e), detail) - h) / e * 0.55));

  vec3 v = normalize(vec3(0.0, 0.22 + d * 0.75, -1.0));
  vec3 r = reflect(-v, n);
  float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(n, v), 0.0), 5.0);

  vec3 deep = mix(vec3(0.008, 0.45, 0.72), vec3(0.008, 0.024, 0.09), uDark);
  vec3 body = mix(vec3(0.031, 0.569, 0.698), vec3(0.047, 0.29, 0.43), uDark);
  vec3 skyLow = mix(vec3(0.86, 0.95, 1.0), vec3(0.09, 0.22, 0.38), uDark);
  vec3 skyHigh = mix(vec3(0.36, 0.66, 0.93), vec3(0.015, 0.04, 0.12), uDark);
  vec3 sky = mix(skyLow, skyHigh, clamp(r.y * 1.8, 0.0, 1.0));

  vec3 col = mix(deep, body, clamp(h * 1.3 + n.x * 0.3, 0.0, 1.0));
  col = mix(col, sky, clamp(fresnel * 1.4, 0.0, 0.85));
  col += mix(vec3(0.05, 0.35, 0.3), vec3(0.0, 0.14, 0.2), uDark) * smoothstep(0.35, 0.85, h);

  // sun or moon glints
  vec3 light = normalize(vec3(0.3, 0.38, 0.9));
  float spec = pow(max(dot(r, light), 0.0), 90.0);
  float sparkle = step(0.72, noise(flow * 22.0));
  col += mix(vec3(1.0, 0.97, 0.86), vec3(0.55, 0.85, 1.0), uDark) * (spec * 0.9 + spec * sparkle * 1.8);

  float c = 1.0 - abs(noise(flow * 3.0) - noise(flow * 3.0 + 7.0)) * 3.0;
  col += vec3(0.25, 0.5, 0.45) * pow(clamp(c, 0.0, 1.0), 6.0) * (1.0 - uDark) * detail * 0.45;

  // waterline along the hull, including the incoming and the bounced wave
  float scale = max(uShip / 900.0, 0.55);
  float wx = p.x / scale;
  float incoming = uHitH * roller(p.x, uHitX, 75.0 * scale);
  float u = (p.x - uBackX) / (55.0 * scale);
  float bounced = uBackH * exp(-u * u);
  float big = incoming + bounced;
  float wl = uWater - uSwell * 4.0 * scale - big
    - scale * (5.0 * pow(1.0 - abs(sin(wx * 0.017 - uTime * 1.9)), 2.0)
    + 3.0 * sin(wx * 0.041 - uTime * 2.7)
    + 4.0 * (noise(vec2(wx * 0.05 - uTime * 2.2, uTime * 0.4)) - 0.5));
  float hull = 1.0 - smoothstep(0.36, 0.46, abs(fromShip + 0.02));

  // broken reflection of the blue whale
  float below = p.y - wl;
  float ripple = noise(vec2(p.x * 0.025 - uTime * 1.6 + n.x * 3.0, p.y * 0.22));
  float mirror = hull * smoothstep(0.0, 8.0, below) * (1.0 - smoothstep(10.0, 75.0 * scale, below));
  col = mix(col, mix(vec3(0.09, 0.41, 0.85), vec3(0.04, 0.2, 0.5), uDark), mirror * smoothstep(0.25, 0.75, ripple) * 0.75);

  // foam
  float grain = noise(vec2(p.x * 0.11 - uTime * 6.0, p.y * 0.3)) * 0.6 + noise(p * 0.45 - vec2(uTime * 14.0, 0.0)) * 0.4;
  float crest = smoothstep(0.52, 0.8, h) * smoothstep(0.45, 0.72, grain) * detail;
  float froth = hull * exp(-abs(below - 5.0) / (7.0 * scale)) * smoothstep(0.34, 0.68, grain);
  float cap = uFront * smoothstep(6.0 * scale, 30.0 * scale, big)
    * exp(-abs(below - 4.0) / (9.0 * scale)) * smoothstep(0.25, 0.6, grain);
  float foam = clamp(crest * 0.8 + froth + cap * 1.3, 0.0, 1.0);
  vec3 foamColor = mix(vec3(0.97, 0.99, 1.0), vec3(0.6, 0.77, 0.9), uDark);
  col = mix(col, foamColor, foam);

  float alpha = smoothstep(uHorizon, uHorizon + (uRes.y - uHorizon) * 0.35, p.y);
  if (uFront > 0.5) {
    alpha = smoothstep(-1.5, 1.5, below) * mix(0.72, 1.0, smoothstep(0.0, 30.0, below));
  }
  alpha *= 1.0 - smoothstep(uRes.y - 45.0, uRes.y, p.y);

  // spray thrown up and back when the wave hits the bow
  if (uFront > 0.5 && uSince < 1.2) {
    float drops = 0.0;
    for (int i = 0; i < 36; i++) {
      float a = hash(vec2(float(i), 1.0)), b = hash(vec2(float(i), 7.0));
      vec2 vel = vec2(40.0 - 170.0 * a, -80.0 - 170.0 * b);
      vec2 pos = vec2(uBow + b * 25.0 * scale, uWater - 10.0 * scale)
        + (vel * uSince + vec2(0.0, 190.0) * uSince * uSince) * scale;
      float size = (1.2 + 2.4 * a) * scale;
      drops = max(drops, 1.0 - smoothstep(size - 1.0, size + 1.0, length(p - pos)));
    }
    drops *= 1.0 - uSince / 1.2;
    col = mix(col, foamColor, drops);
    alpha = max(alpha, drops);
  }

  gl_FragColor = vec4(col * alpha, alpha);
}
`;

const UNIFORMS = ["uRes", "uDpr", "uTime", "uDark", "uFront", "uHorizon", "uWater", "uShip", "uSwell", "uHitX", "uHitH", "uBackX", "uBackH", "uSince", "uBow"];

export default function Sea({ front = false, shipRef }: { front?: boolean; shipRef?: RefObject<HTMLDivElement> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = canvas.getContext("webgl");
    // phones and tablets: the sea shader is heavy, so draw fewer pixels at about 30 fps
    const light = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    let painted = 0;

    const program = gl?.createProgram() ?? null;
    const buffer = gl?.createBuffer() ?? null;
    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    if (gl && program) {
      ([[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const).forEach(([type, source]) => {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      });
      gl.linkProgram(program);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(program, "a");
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      UNIFORMS.forEach((name) => {
        uniforms[name] = gl.getUniformLocation(program, name);
      });
    }

    // spring state of the ship: push (x), lift (y), tilt
    const body = { x: 0, vx: 0, y: 0, vy: 0, a: 0, va: 0 };
    let raf = 0, last = 0, calm = 1, hits = -1;

    const draw = (ms: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min((ms - last) / 1000, 0.033);
      last = ms;
      const box = canvas.getBoundingClientRect();
      if (box.bottom < -100 || box.top > window.innerHeight + 100) return;

      const t = still ? 0 : ms / 1000;
      const swell = Math.sin((t * Math.PI * 2) / 5.5);
      const ship = Math.min(900, window.innerWidth, window.innerHeight * 1.25);
      const scale = Math.max(ship / 900, 0.55);
      const W = canvas.clientWidth, H = canvas.clientHeight;
      const bow = W / 2 - ship * 0.43;

      // the big wave: travels in from the left, hits the bow, rolls back
      const cycle = t % PERIOD;
      const since = (t - TRAVEL + PERIOD) % PERIOD;
      const progress = Math.min(cycle / TRAVEL, 1);
      const hitX = cycle < TRAVEL ? -120 + (bow + 120) * progress : bow;
      const hitH = still ? 0 : 36 * scale * (cycle < TRAVEL ? Math.min(progress * 2, 1) : Math.exp(-since * 9));
      const rebound = !still && cycle >= TRAVEL;
      const backX = bow - since * 150 * scale;
      const backH = rebound ? 26 * scale * Math.min(since * 6, 1) * Math.exp(-since * 1.6) : 0;

      const hullEl = shipRef?.current;
      if (front && hullEl && !still) {
        const count = Math.floor((t - TRAVEL) / PERIOD);
        if (hits !== -1 && count !== hits) {
          body.vx += 75 * scale;
          body.vy -= 70 * scale;
          body.va += 10;
        }
        hits = count;
        body.vx += (-22 * body.x - 3 * body.vx) * dt;
        body.vy += (-24 * body.y - 3.2 * body.vy) * dt;
        body.va += (-20 * body.a - 2.8 * body.va) * dt;
        body.x += body.vx * dt;
        body.y += body.vy * dt;
        body.a += body.va * dt;

        const target = hullEl.matches(":hover, :focus-within") ? 0.2 : 1;
        calm += (target - calm) * 0.08;
        const bob = -swell * 7 * scale;
        hullEl.style.transform = `translate3d(${body.x * calm}px, ${(bob + body.y) * calm}px, 0) rotate(${(body.a + swell * 0.5) * calm}deg)`;
      }

      if (!gl || !program) return;
      if (light && ms - painted < 30) return;
      painted = ms;
      const dpr = Math.min(window.devicePixelRatio, light ? 0.75 : 1.25);
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      const values: Record<string, number> = {
        uDpr: dpr,
        uTime: t,
        uDark: document.documentElement.classList.contains("dark") ? 1 : 0,
        uFront: front ? 1 : 0,
        uHorizon: H - 70 - 0.17 * ship,
        uWater: H - 70 - 0.045 * ship,
        uShip: ship,
        uSwell: swell,
        uHitX: hitX,
        uHitH: hitH,
        uBackX: backX,
        uBackH: backH,
        uSince: rebound ? since : 9,
        uBow: bow,
      };
      gl.uniform2f(uniforms.uRes, W, H);
      Object.entries(values).forEach(([name, value]) => gl.uniform1f(uniforms[name], value));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      gl?.deleteProgram(program);
      gl?.deleteBuffer(buffer);
    };
  }, [front, shipRef]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 w-full ${front ? "z-20" : "z-0"}`}
      style={{ height: "calc(110px + var(--w) * 0.18)" }}
    />
  );
}

