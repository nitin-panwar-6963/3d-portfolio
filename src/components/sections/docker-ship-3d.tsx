"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { DOCKER_NAMESPACE, DockerImage } from "@/data/docker-images";

type ThemeKey = "blue" | "teal" | "purple" | "amber" | "green";
type SlotKey =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

type ShipImage = DockerImage & {
  namespace?: string;
  hubUrl?: string;
  pullLabel?: string;
  logoLetter?: string;
  logoSubtext?: string;
  theme?: ThemeKey;
  slot?: SlotKey;
};

interface Ship3DProps {
  images: ShipImage[];
}

const SLOT_ORDER: SlotKey[] = [
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const DEFAULT_META: Record<
  SlotKey,
  { theme: ThemeKey; logoLetter: string; logoSubtext: string }
> = {
  "top-left": { theme: "blue", logoLetter: "Z", logoSubtext: "ZyloCloud" },
  "top-right": { theme: "teal", logoLetter: "Z", logoSubtext: "ZyloCloud" },
  "bottom-left": { theme: "purple", logoLetter: "J", logoSubtext: "JURIX AI" },
  "bottom-center": { theme: "amber", logoLetter: "R", logoSubtext: "ROADGUARD" },
  "bottom-right": { theme: "green", logoLetter: "R", logoSubtext: "ROADGUARD" },
};

const formatCompactPulls = (n: number) => {
  if (n < 1000) return n.toLocaleString("en-US");
  return `${Math.floor(n / 100) / 10}K+`;
};

const CONTAINER_THEMES: Record<
  ThemeKey,
  {
    base: string;
    ribLight: string;
    ribDark: string;
    railTop: string;
    railBottom: string;
    postLeft: string;
    postRight: string;
    corner: string;
    border: string;
    badgeBg: string;
    badgeText: string;
    textScrim: string;
    shadow: string;
  }
> = {
  blue: {
    base: "linear-gradient(155deg, #4b82cf 0%, #3468b4 36%, #244f92 78%, #1a3b71 100%)",
    ribLight: "rgba(186, 224, 255, 0.16)",
    ribDark: "rgba(5, 18, 45, 0.32)",
    railTop: "linear-gradient(180deg, #5d95e0 0%, #2c5ca6 60%, #193b70 100%)",
    railBottom: "linear-gradient(180deg, #1b3d72 0%, #2b59a0 45%, #122a52 100%)",
    postLeft: "linear-gradient(90deg, #19396d 0%, #3a71bf 55%, #204681 100%)",
    postRight: "linear-gradient(90deg, #1f447d 0%, #3367b2 50%, #142f59 100%)",
    corner: "#1d4279",
    border: "rgba(130, 185, 255, 0.32)",
    badgeBg: "#f2f7ff",
    badgeText: "#1b4587",
    textScrim:
      "linear-gradient(180deg, rgba(8,22,48,0.44) 0%, rgba(7,19,42,0.62) 100%)",
    shadow:
      "0 18px 34px -8px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255,255,255,0.22)",
  },
  teal: {
    base: "linear-gradient(155deg, #35919e 0%, #257684 36%, #185a66 78%, #0f404a 100%)",
    ribLight: "rgba(178, 242, 248, 0.15)",
    ribDark: "rgba(4, 24, 30, 0.34)",
    railTop: "linear-gradient(180deg, #45a5b2 0%, #216d7a 60%, #10424c 100%)",
    railBottom: "linear-gradient(180deg, #11434d 0%, #1e6673 45%, #0c3138 100%)",
    postLeft: "linear-gradient(90deg, #0e3d47 0%, #2f8a98 55%, #14505b 100%)",
    postRight: "linear-gradient(90deg, #144d58 0%, #277987 50%, #0b2f36 100%)",
    corner: "#134752",
    border: "rgba(120, 224, 236, 0.3)",
    badgeBg: "#f1fbfc",
    badgeText: "#13525e",
    textScrim:
      "linear-gradient(180deg, rgba(6,28,34,0.44) 0%, rgba(5,22,28,0.64) 100%)",
    shadow:
      "0 18px 34px -8px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255,255,255,0.2)",
  },
  purple: {
    base: "linear-gradient(155deg, #7451b8 0%, #5b3c97 38%, #432b74 78%, #2e1d52 100%)",
    ribLight: "rgba(224, 206, 255, 0.15)",
    ribDark: "rgba(22, 10, 46, 0.35)",
    railTop: "linear-gradient(180deg, #8663ca 0%, #503488 60%, #311e58 100%)",
    railBottom: "linear-gradient(180deg, #2d1b51 0%, #4a307c 45%, #20133b 100%)",
    postLeft: "linear-gradient(90deg, #2c1b4f 0%, #6b4aad 55%, #3a2466 100%)",
    postRight: "linear-gradient(90deg, #3b2466 0%, #5c3d98 50%, #231540 100%)",
    corner: "#34205c",
    border: "rgba(196, 170, 255, 0.3)",
    badgeBg: "#f7f4ff",
    badgeText: "#3f2673",
    textScrim:
      "linear-gradient(180deg, rgba(22,11,44,0.44) 0%, rgba(16,8,34,0.64) 100%)",
    shadow:
      "0 16px 28px -8px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255,255,255,0.18)",
  },
  amber: {
    base: "linear-gradient(155deg, #dd8d3e 0%, #c17229 38%, #97541a 78%, #703c10 100%)",
    ribLight: "rgba(255, 224, 184, 0.17)",
    ribDark: "rgba(42, 19, 4, 0.34)",
    railTop: "linear-gradient(180deg, #eaa052 0%, #b16622 60%, #733d10 100%)",
    railBottom: "linear-gradient(180deg, #6b390f 0%, #a55f20 45%, #4e2809 100%)",
    postLeft: "linear-gradient(90deg, #68360e 0%, #d48436 55%, #844816 100%)",
    postRight: "linear-gradient(90deg, #834715 0%, #bf7128 50%, #562c0b 100%)",
    corner: "#763f12",
    border: "rgba(255, 206, 148, 0.32)",
    badgeBg: "#fff9f1",
    badgeText: "#7c410f",
    textScrim:
      "linear-gradient(180deg, rgba(36,16,3,0.44) 0%, rgba(28,12,2,0.64) 100%)",
    shadow:
      "0 16px 28px -8px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255,255,255,0.22)",
  },
  green: {
    base: "linear-gradient(155deg, #4ca35d 0%, #388548 38%, #286434 78%, #1a4723 100%)",
    ribLight: "rgba(196, 250, 206, 0.16)",
    ribDark: "rgba(8, 28, 12, 0.34)",
    railTop: "linear-gradient(180deg, #5eb46f 0%, #327a41 60%, #1d4e27 100%)",
    railBottom: "linear-gradient(180deg, #1b4824 0%, #2e703c 45%, #123318 100%)",
    postLeft: "linear-gradient(90deg, #194422 0%, #449955 55%, #23592e 100%)",
    postRight: "linear-gradient(90deg, #22582d 0%, #378347 50%, #13361a 100%)",
    corner: "#1f5029",
    border: "rgba(150, 238, 166, 0.28)",
    badgeBg: "#f2fbf4",
    badgeText: "#1f572a",
    textScrim:
      "linear-gradient(180deg, rgba(7,24,11,0.44) 0%, rgba(5,18,8,0.64) 100%)",
    shadow:
      "0 16px 28px -8px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255,255,255,0.2)",
  },
};

const SLOT_POSITIONS: Record<
  SlotKey,
  { left: string; top: string; width: string; height: string; zIndex: number }
> = {
  "top-left": { left: "18.8%", top: "21.6%", width: "30.4%", height: "25.4%", zIndex: 25 },
  "top-right": { left: "49.5%", top: "22.6%", width: "27.6%", height: "24.4%", zIndex: 24 },
  "bottom-left": { left: "16.8%", top: "46.8%", width: "23.8%", height: "24.8%", zIndex: 23 },
  "bottom-center": { left: "40.9%", top: "46.8%", width: "18.6%", height: "24.8%", zIndex: 22 },
  "bottom-right": { left: "59.8%", top: "46.8%", width: "18.8%", height: "24.8%", zIndex: 22 },
};

function ContainerLogoBadge({
  letter,
  subtext,
  bg,
  color,
  compact,
}: {
  letter: string;
  subtext: string;
  bg: string;
  color: string;
  compact: boolean;
}) {
  return (
    <div
      className="flex shrink-0 flex-col items-center justify-center rounded-[0.45cqw] shadow-[0_2px_6px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.95)]"
      style={{
        backgroundColor: bg,
        color,
        width: compact ? "4.1cqw" : "4.9cqw",
        height: compact ? "4.6cqw" : "5.5cqw",
      }}
    >
      <span
        className="font-sans font-extrabold leading-none tracking-[-0.04em]"
        style={{ fontSize: compact ? "2.25cqw" : "2.75cqw" }}
      >
        {letter}
      </span>
      <span
        className="mt-[0.2cqw] whitespace-nowrap font-sans font-bold leading-none tracking-[0.02em]"
        style={{ fontSize: compact ? "0.55cqw" : "0.68cqw" }}
      >
        {subtext}
      </span>
    </div>
  );
}

function CargoContainer({ image, slot }: { image: ShipImage; slot: SlotKey }) {
  const fallback = DEFAULT_META[slot];
  const themeKey: ThemeKey = image.theme ?? fallback.theme;
  const theme = CONTAINER_THEMES[themeKey];
  const pos = SLOT_POSITIONS[slot];
  const isCompact = slot === "bottom-center" || slot === "bottom-right";
  const isTop = slot === "top-left" || slot === "top-right";
  const namespace = image.namespace ?? DOCKER_NAMESPACE;
  const pullLabel = image.pullLabel ?? formatCompactPulls(image.pullCount);
  const logoLetter = image.logoLetter ?? fallback.logoLetter;
  const logoSubtext = image.logoSubtext ?? fallback.logoSubtext;
  const hubUrl = image.hubUrl ?? `https://hub.docker.com/r/${namespace}/${image.name}`;

  const ribPitch = isCompact ? 7 : 10;
  const ribBackgroundImage = `repeating-linear-gradient(
    90deg,
    ${theme.ribDark} 0px,
    ${theme.ribDark} ${Math.max(2, ribPitch * 0.25)}px,
    transparent ${Math.max(2, ribPitch * 0.25)}px,
    transparent ${ribPitch * 0.55}px,
    ${theme.ribLight} ${ribPitch * 0.55}px,
    ${theme.ribLight} ${ribPitch * 0.72}px,
    ${theme.ribDark} ${ribPitch * 0.86}px,
    ${theme.ribDark} ${ribPitch}px
  )`;

  return (
    <a
      href={hubUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        left: pos.left,
        top: pos.top,
        width: pos.width,
        height: pos.height,
        zIndex: pos.zIndex,
        background: theme.base,
        boxShadow: theme.shadow,
        borderColor: theme.border,
      }}
      className="group absolute flex cursor-pointer flex-col justify-between overflow-hidden rounded-[0.35cqw] border text-left no-underline transition-all duration-200 ease-out hover:-translate-y-[0.35cqw] hover:brightness-[1.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
      aria-label={`Open Docker image ${namespace}/${image.name} (${pullLabel} downloads) on Docker Hub`}
    >
      {/* Corrugated vertical steel lines matching shipping containers */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          isCompact ? "corrugated-ribs-fine" : "corrugated-ribs"
        }`}
        style={{ backgroundImage: ribBackgroundImage }}
        aria-hidden="true"
      />

      {/* Contrast scrim so all text stays crisp over corrugated ribs */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: theme.textScrim }}
        aria-hidden="true"
      />

      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[0.95cqw] border-b border-black/30"
        style={{ background: theme.railTop }}
        aria-hidden="true"
      >
        <div className="flex h-full items-center justify-between px-[2.4cqw] opacity-30">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="h-[0.22cqw] w-[0.22cqw] rounded-full bg-white" />
          ))}
        </div>
      </div>

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[0.95cqw] border-t border-white/15"
        style={{ background: theme.railBottom }}
        aria-hidden="true"
      />

      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-[1.15cqw] border-r border-black/35"
        style={{ background: theme.postLeft }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-[1.15cqw] border-l border-black/35"
        style={{ background: theme.postRight }}
        aria-hidden="true"
      />

      {[
        "left-0 top-0",
        "right-0 top-0",
        "left-0 bottom-0",
        "right-0 bottom-0",
      ].map((cornerPos) => (
        <span
          key={cornerPos}
          className={`pointer-events-none absolute ${cornerPos} h-[1.35cqw] w-[1.45cqw] border border-white/15 shadow-inner`}
          style={{ backgroundColor: theme.corner }}
          aria-hidden="true"
        >
          <span className="absolute left-1/2 top-1/2 h-[0.4cqw] w-[0.6cqw] -translate-x-1/2 -translate-y-1/2 rounded-[0.12cqw] bg-black/55" />
        </span>
      ))}

      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/0 to-white/10 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        aria-hidden="true"
      />

      <div
        className="relative z-10 flex h-full w-full flex-col justify-between"
        style={{
          paddingLeft: isCompact ? "1.55cqw" : "1.9cqw",
          paddingRight: isCompact ? "1.45cqw" : "1.8cqw",
          paddingTop: isTop ? "1.55cqw" : "1.4cqw",
          paddingBottom: isTop ? "1.35cqw" : "1.85cqw",
        }}
      >
        <div className="flex items-start" style={{ gap: isCompact ? "0.75cqw" : "1.1cqw" }}>
          <ContainerLogoBadge
            letter={logoLetter}
            subtext={logoSubtext}
            bg={theme.badgeBg}
            color={theme.badgeText}
            compact={isCompact}
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-[0.5cqw] leading-none text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
              <span
                className="truncate font-semibold tracking-[0.01em]"
                style={{ fontSize: isCompact ? "0.78cqw" : "0.94cqw" }}
              >
                {namespace}/
              </span>
              {!isCompact && (
                <span
                  className="shrink-0 font-bold text-white"
                  style={{ fontSize: "0.86cqw" }}
                >
                  Docker Hub ↗
                </span>
              )}
            </div>

            <h3
              className="mt-[0.24cqw] truncate font-extrabold leading-[1.08] tracking-[-0.02em] text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.88)]"
              style={{ fontSize: isCompact ? "1.24cqw" : "1.72cqw" }}
            >
              {image.name}
            </h3>

            <p
              className="mt-[0.24cqw] line-clamp-3 font-semibold leading-[1.22] text-white/95 drop-shadow-[0_1px_5px_rgba(0,0,0,0.88)]"
              style={{ fontSize: isCompact ? "0.84cqw" : "1.04cqw" }}
            >
              {image.description}
            </p>
          </div>
        </div>

        <div
          className="flex flex-col"
          style={{
            gap: "0.38cqw",
            paddingLeft: isCompact
              ? "0.1cqw"
              : slot === "top-right"
              ? "2.8cqw"
              : "4.6cqw",
          }}
        >
          <div className="flex flex-wrap items-center" style={{ gap: "0.38cqw" }}>
            {image.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-[0.25cqw] border border-white/25 bg-slate-950/75 font-bold leading-none text-white shadow-[0_1px_3px_rgba(0,0,0,0.65)]"
                style={{
                  fontSize: isCompact ? "0.78cqw" : "0.9cqw",
                  padding: isCompact ? "0.22cqw 0.52cqw" : "0.26cqw 0.62cqw",
                }}
              >
                {tag}
              </span>
            ))}
          </div>

          <div
            className="flex items-center font-extrabold leading-none tracking-[-0.02em] text-white tabular-nums drop-shadow-[0_2px_7px_rgba(0,0,0,0.92)]"
            style={{
              gap: "0.3cqw",
              fontSize: isCompact ? "1.32cqw" : "1.7cqw",
            }}
          >
            <ArrowDown
              className="shrink-0 stroke-[3]"
              style={{
                width: isCompact ? "1.2cqw" : "1.55cqw",
                height: isCompact ? "1.2cqw" : "1.55cqw",
              }}
              aria-hidden="true"
            />
            <span className="whitespace-nowrap">{pullLabel} Downloads</span>
          </div>
        </div>
      </div>
    </a>
  );
}

/** 3D Blue Docker cube block peeking behind top containers */
function BlueCubeCrown() {
  const cubes = [
    { x: 423, y: 66, w: 50, h: 48 },
    { x: 344, y: 104, w: 50, h: 48 },
    { x: 398, y: 100, w: 50, h: 48 },
    { x: 452, y: 100, w: 50, h: 48 },
    { x: 514, y: 106, w: 50, h: 48 },
  ];

  return (
    <svg
      viewBox="0 0 1000 600"
      className="pointer-events-none absolute inset-0 z-[4] h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dockerCubeTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#69b8ff" />
          <stop offset="55%" stopColor="#2e83ec" />
          <stop offset="100%" stopColor="#1b5bc4" />
        </linearGradient>
        <linearGradient id="dockerCubeFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a7be8" />
          <stop offset="45%" stopColor="#1656c2" />
          <stop offset="100%" stopColor="#0c3482" />
        </linearGradient>
        <linearGradient id="dockerCubeSide" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1449ab" />
          <stop offset="100%" stopColor="#08245c" />
        </linearGradient>
        <filter id="cubeShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000" floodOpacity="0.65" />
        </filter>
      </defs>

      <g filter="url(#cubeShadow)">
        {cubes.map((c, idx) => {
          const skew = 8;
          return (
            <g key={idx}>
              <polygon
                points={`${c.x},${c.y} ${c.x + c.w},${c.y} ${c.x + c.w - skew},${c.y - 7} ${c.x + skew * 0.4},${c.y - 7}`}
                fill="url(#dockerCubeTop)"
              />
              <polygon
                points={`${c.x + c.w},${c.y} ${c.x + c.w + 7},${c.y + 4} ${c.x + c.w + 7},${c.y + c.h} ${c.x + c.w},${c.y + c.h}`}
                fill="url(#dockerCubeSide)"
              />
              <rect
                x={c.x}
                y={c.y}
                width={c.w}
                height={c.h}
                rx="2"
                fill="url(#dockerCubeFront)"
                stroke="#6bb8ff"
                strokeOpacity="0.35"
                strokeWidth="0.9"
              />
              <line
                x1={c.x + 2}
                y1={c.y + 1.5}
                x2={c.x + c.w - 2}
                y2={c.y + 1.5}
                stroke="#a6d8ff"
                strokeOpacity="0.6"
                strokeWidth="1.2"
              />
              <line x1={c.x + 14} y1={c.y + 4} x2={c.x + 14} y2={c.y + c.h - 4} stroke="#0a2868" strokeOpacity="0.35" strokeWidth="1.5" />
              <line x1={c.x + 25} y1={c.y + 4} x2={c.x + 25} y2={c.y + c.h - 4} stroke="#0a2868" strokeOpacity="0.35" strokeWidth="1.5" />
              <line x1={c.x + 36} y1={c.y + 4} x2={c.x + 36} y2={c.y + c.h - 4} stroke="#0a2868" strokeOpacity="0.35" strokeWidth="1.5" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/** Back layer of the sculpted 3D whale: inner deck rim + sweeping tail fluke */
function WhaleBackLayer() {
  return (
    <svg
      viewBox="0 0 1000 600"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="tailFlukeMain" x1="0.15" y1="0.1" x2="0.85" y2="0.95">
          <stop offset="0%" stopColor="#6ebcf5" />
          <stop offset="22%" stopColor="#3586ce" />
          <stop offset="56%" stopColor="#1b5996" />
          <stop offset="86%" stopColor="#0e3766" />
          <stop offset="100%" stopColor="#092140" />
        </linearGradient>

        <linearGradient id="tailLeftLobe" x1="0.2" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#85cbff" />
          <stop offset="28%" stopColor="#3a8ad1" />
          <stop offset="75%" stopColor="#184e87" />
          <stop offset="100%" stopColor="#0d315a" />
        </linearGradient>

        <linearGradient id="tailRightLobe" x1="0.8" y1="0" x2="0.1" y2="1">
          <stop offset="0%" stopColor="#77c2fa" />
          <stop offset="30%" stopColor="#2e7ec5" />
          <stop offset="75%" stopColor="#144579" />
          <stop offset="100%" stopColor="#0a284c" />
        </linearGradient>

        <linearGradient id="innerDeckDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b2847" />
          <stop offset="100%" stopColor="#051326" />
        </linearGradient>

        <radialGradient id="tailSpecular" cx="0.62" cy="0.25" r="0.55">
          <stop offset="0%" stopColor="#b8e4ff" stopOpacity="0.65" />
          <stop offset="45%" stopColor="#4c9ee6" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#113d6c" stopOpacity="0" />
        </radialGradient>
      </defs>

      <path
        d="M 118 418 C 118 408 130 403 146 403 L 792 403 C 814 403 824 416 824 432 L 824 452 L 118 452 Z"
        fill="url(#innerDeckDark)"
      />

      <path
        d="M 762 496
           C 796 462, 816 405, 822 350
           C 828 298, 836 266, 858 242
           C 868 232, 882 232, 889 246
           C 898 265, 898 308, 882 364
           C 864 426, 832 482, 774 522 Z"
        fill="url(#tailFlukeMain)"
      />

      <path
        d="M 862 246
           C 838 228, 810 198, 804 176
           C 800 162, 808 158, 819 164
           C 840 174, 857 195, 868 214
           C 871 220, 869 236, 862 246 Z"
        fill="url(#tailLeftLobe)"
      />

      <path
        d="M 866 218
           C 886 198, 922 186, 954 201
           C 964 206, 962 218, 951 227
           C 932 242, 906 254, 886 256
           C 874 257, 864 246, 866 218 Z"
        fill="url(#tailRightLobe)"
      />

      <path
        d="M 811 165 C 831 172, 852 191, 867 215 C 889 194, 922 188, 952 203 C 940 212, 916 219, 892 232 C 882 260, 876 310, 858 370 C 851 320, 845 274, 856 238 C 845 213, 828 189, 811 165 Z"
        fill="url(#tailSpecular)"
      />

      <path
        d="M 805 167 C 818 158, 844 176, 866 214 C 892 190, 928 186, 956 203"
        fill="none"
        stroke="#a5dcff"
        strokeOpacity="0.65"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M 822 365 C 828 308, 836 270, 858 242"
        fill="none"
        stroke="#7bc4f7"
        strokeOpacity="0.38"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <path
        d="M 867 214 C 864 228, 866 244, 872 256"
        fill="none"
        stroke="#0a284b"
        strokeOpacity="0.6"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Front layer of the sculpted 3D Docker whale hull wrapping the containers */
function WhaleFrontHull() {
  return (
    <svg
      viewBox="0 0 1000 600"
      className="pointer-events-none absolute inset-0 z-[20] h-full w-full drop-shadow-[0_14px_30px_rgba(0,0,0,0.68)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="whaleBodyGrad" x1="0.22" y1="0.05" x2="0.68" y2="0.98">
          <stop offset="0%" stopColor="#3586ce" />
          <stop offset="24%" stopColor="#266cb1" />
          <stop offset="56%" stopColor="#1b5491" />
          <stop offset="84%" stopColor="#123d6f" />
          <stop offset="100%" stopColor="#0a2749" />
        </linearGradient>

        <radialGradient id="whaleCheekLight" cx="0.46" cy="0.36" r="0.48">
          <stop offset="0%" stopColor="#69b8f5" stopOpacity="0.42" />
          <stop offset="55%" stopColor="#2b7bc4" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#0f345d" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="whaleBellyGrad" x1="0.2" y1="0" x2="0.55" y2="1">
          <stop offset="0%" stopColor="#5aa2d8" />
          <stop offset="32%" stopColor="#89c5ee" />
          <stop offset="70%" stopColor="#69addc" />
          <stop offset="100%" stopColor="#2b6da3" />
        </linearGradient>

        <linearGradient id="deckLipGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5eb0ed" />
          <stop offset="38%" stopColor="#2f7ec4" />
          <stop offset="85%" stopColor="#184b82" />
          <stop offset="100%" stopColor="#123966" />
        </linearGradient>

        <radialGradient id="waterBounceGlow" cx="0.42" cy="0.98" r="0.46">
          <stop offset="0%" stopColor="#9ce0ff" stopOpacity="0.52" />
          <stop offset="45%" stopColor="#3c94d4" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0b2d52" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="whaleEyeOrb" cx="0.36" cy="0.32" r="0.65">
          <stop offset="0%" stopColor="#3f5a75" />
          <stop offset="32%" stopColor="#122132" />
          <stop offset="78%" stopColor="#050b12" />
          <stop offset="100%" stopColor="#020408" />
        </radialGradient>

        <clipPath id="whaleBellyClip">
          <path d="M 122 446 C 142 468, 226 492, 294 504 C 384 520, 492 532, 578 525 C 506 558, 360 568, 260 546 C 186 528, 134 494, 122 446 Z" />
        </clipPath>

        <clipPath id="whaleBodyClip">
          <path d="M 116 418 C 118 408, 128 406, 139 418 C 150 430, 166 434, 190 434 L 748 434 C 776 434, 798 422, 814 398 C 836 365, 855 322, 868 274 C 874 294, 876 340, 860 398 C 840 468, 782 522, 682 544 C 556 572, 378 574, 262 548 C 174 528, 122 486, 116 418 Z" />
        </clipPath>
      </defs>

      <path
        d="M 116 418
           C 118 408, 128 406, 139 418
           C 150 430, 166 434, 190 434
           L 748 434
           C 776 434, 798 422, 814 398
           C 836 365, 855 322, 868 274
           C 874 294, 876 340, 860 398
           C 840 468, 782 522, 682 544
           C 556 572, 378 574, 262 548
           C 174 528, 122 486, 116 418 Z"
        fill="url(#whaleBodyGrad)"
      />

      <g clipPath="url(#whaleBodyClip)">
        <ellipse cx="450" cy="452" rx="340" ry="96" fill="url(#whaleCheekLight)" />

        <path
          d="M 118 446 C 142 468, 224 492, 294 504 C 378 518, 466 530, 560 526 C 482 562, 344 568, 250 546 C 178 528, 128 492, 118 446 Z"
          fill="url(#whaleBellyGrad)"
        />

        <g
          clipPath="url(#whaleBellyClip)"
          fill="none"
          stroke="#184b7c"
          strokeOpacity="0.48"
          strokeLinecap="round"
        >
          <path d="M 140 466 C 212 496, 310 518, 412 530" strokeWidth="2.2" />
          <path d="M 152 478 C 224 508, 316 530, 410 542" strokeWidth="2.1" />
          <path d="M 168 490 C 236 520, 318 540, 398 552" strokeWidth="2" />
          <path d="M 186 502 C 248 530, 318 548, 384 558" strokeWidth="1.9" />
          <path d="M 206 514 C 260 538, 314 554, 368 562" strokeWidth="1.8" />
          <path
            d="M 143 469 C 215 499, 312 521, 414 533"
            stroke="#bce6ff"
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
          <path
            d="M 155 481 C 227 511, 318 533, 412 545"
            stroke="#bce6ff"
            strokeOpacity="0.28"
            strokeWidth="1.1"
          />
          <path
            d="M 171 493 C 239 523, 320 543, 400 555"
            stroke="#bce6ff"
            strokeOpacity="0.24"
            strokeWidth="1.0"
          />
        </g>

        <ellipse cx="430" cy="566" rx="280" ry="50" fill="url(#waterBounceGlow)" />

        <path
          d="M 520 552 C 660 542, 775 492, 838 408 L 870 432 C 806 526, 686 572, 520 568 Z"
          fill="#081e3a"
          opacity="0.52"
        />

        <path
          d="M 122 428 C 145 439, 174 442, 200 442 L 752 442 C 782 442, 804 429, 822 406 L 826 420 C 806 443, 780 456, 748 456 L 194 456 C 166 456, 138 448, 120 436 Z"
          fill="#0b284a"
          opacity="0.46"
        />
      </g>

      <path
        d="M 116 418
           C 118 408, 128 406, 140 417
           C 151 428, 168 432, 194 432
           L 748 432
           C 776 432, 798 420, 816 394
           C 835 367, 850 332, 862 292
           L 866 306
           C 853 347, 837 382, 817 410
           C 797 436, 774 446, 744 446
           L 190 446
           C 162 446, 140 438, 123 424 Z"
        fill="url(#deckLipGrad)"
      />

      <path
        d="M 118 416
           C 122 409, 130 409, 140 418
           C 151 428, 168 432, 194 432
           L 748 432
           C 776 432, 798 420, 816 394
           C 835 367, 850 332, 862 292"
        fill="none"
        stroke="#a7ddff"
        strokeOpacity="0.62"
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      <path
        d="M 121 446 C 154 468, 224 491, 290 502 C 308 505, 318 503, 326 498"
        fill="none"
        stroke="#0f345d"
        strokeOpacity="0.68"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M 123 449 C 156 471, 224 494, 288 505"
        fill="none"
        stroke="#8ccdf5"
        strokeOpacity="0.42"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      <g transform="translate(320, 470)">
        <ellipse cx="0" cy="0" rx="19" ry="18.5" fill="#0d2e53" opacity="0.72" />
        <circle
          cx="0"
          cy="0"
          r="15.2"
          fill="none"
          stroke="#62b2ec"
          strokeOpacity="0.55"
          strokeWidth="1.8"
        />
        <circle cx="0" cy="0" r="13.5" fill="url(#whaleEyeOrb)" />
        <circle
          cx="0.6"
          cy="0.8"
          r="9.2"
          fill="none"
          stroke="#3c6791"
          strokeOpacity="0.4"
          strokeWidth="1.1"
        />
        <ellipse
          cx="-4.8"
          cy="-4.6"
          rx="3.8"
          ry="2.6"
          transform="rotate(-28 -4.8 -4.6)"
          fill="#e8f7ff"
          opacity="0.95"
        />
        <circle cx="4.5" cy="5.2" r="1.45" fill="#7fc8fa" opacity="0.68" />
      </g>

      <g transform="translate(415, 464) rotate(-1.5)">
        <g transform="scale(0.84)" fill="#f0f8ff">
          <rect x="44" y="4" width="12.5" height="11" rx="1.6" />
          <rect x="13" y="18" width="12.5" height="11" rx="1.6" />
          <rect x="28.5" y="18" width="12.5" height="11" rx="1.6" />
          <rect x="44" y="18" width="12.5" height="11" rx="1.6" />
          <rect x="0" y="32" width="11.5" height="11" rx="1.6" />
          <rect x="13.5" y="32" width="12" height="11" rx="1.6" />
          <rect x="28.5" y="32" width="12.5" height="11" rx="1.6" />
          <rect x="44" y="32" width="12.5" height="11" rx="1.6" />
          <rect x="59.5" y="32" width="12.5" height="11" rx="1.6" />
          <path d="M 99.6 38.6 C 95.8 36 88.2 35.8 83.2 37.2 C 82.4 31.2 78.6 26.8 73.6 24.4 C 71.8 29.8 72.4 36.2 75.8 40.6 C 72.2 43.4 66.8 44.6 61.6 44.6 L -4 44.6 C -4.6 54.4 -1.4 64.2 5.4 71.4 C 13 79.4 24.2 83 37.2 83 C 62 83 80.2 71.6 88.2 50 C 93.4 50.4 99.2 48.6 102.6 42.2 C 103.2 41 101.8 39.8 99.6 38.6 Z" />
          <circle cx="24" cy="61" r="2.7" fill="#174d84" />
        </g>

        <text
          x="102"
          y="63"
          fill="#f2f9ff"
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          fontSize="61"
          fontWeight="800"
          letterSpacing="-0.035em"
          style={{ filter: "drop-shadow(0 2px 6px rgba(6,28,56,0.38))" }}
        >
          docker
        </text>
      </g>
    </svg>
  );
}

export default function Ship3D({ images }: Ship3DProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (document.documentElement.dataset.menuOpen === "true") return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 3.2,
      ry: nx * 4.2,
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setTilt({ rx: 0, ry: 0 });
    }
  }, []);

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto w-full select-none [perspective:1400px]"
    >
      <div
        className="animate-ship-float relative aspect-[1000/600] w-full transition-transform duration-200 ease-out will-change-transform"
        style={{
          containerType: "inline-size",
          transformStyle: "preserve-3d",
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <WhaleBackLayer />
        <BlueCubeCrown />

        {images.slice(0, SLOT_ORDER.length).map((image, index) => {
          const slot = image.slot ?? SLOT_ORDER[index];
          return <CargoContainer key={image.name} image={image} slot={slot} />;
        })}

        <WhaleFrontHull />
      </div>
    </div>
  );
}
