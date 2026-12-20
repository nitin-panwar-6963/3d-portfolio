"use client";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

/**
 * Day / night switch. The knob turns between a sun and a moon, the track fades between a
 * night sky and a day sky, and the whole page (including the 3D scene) is revealed through a
 * circular wipe that grows out of the button.
 */
export default function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const night = !mounted || resolvedTheme !== "light";

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = night ? "light" : "dark";
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(next);
      return;
    }
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = doc.startViewTransition(() => {
      flushSync(() => setTheme(next));
    });
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }
      );
    });
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={!night}
      aria-label={night ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      className={cn("relative h-8 w-[62px] shrink-0 overflow-hidden rounded-full border border-white/20 shadow-inner outline-none focus-visible:ring-2 focus-visible:ring-cyan-400", className)}
    >
      {/* night sky */}
      <span className="absolute inset-0 bg-gradient-to-br from-[#0b1026] via-[#1b1650] to-[#312e81] transition-opacity duration-500" style={{ opacity: night ? 1 : 0 }} />
      {/* day sky */}
      <span className="absolute inset-0 bg-gradient-to-br from-sky-300 via-sky-200 to-amber-100 transition-opacity duration-500" style={{ opacity: night ? 0 : 1 }} />
      {/* stars (night) */}
      <span className="absolute inset-0 transition-opacity duration-500" style={{ opacity: night ? 1 : 0 }}>
        {[[12, 9, 2], [20, 20, 1.5], [30, 8, 1.5], [26, 23, 1], [8, 20, 1]].map(([l, t, s], i) => (
          <span key={i} className="absolute rounded-full bg-white animate-pulse" style={{ left: l, top: t, width: s, height: s, animationDelay: `${i * 0.3}s` }} />
        ))}
      </span>
      {/* clouds (day) */}
      <span className="absolute inset-0 transition-opacity duration-500" style={{ opacity: night ? 0 : 1 }}>
        <span className="absolute left-[8px] top-[18px] h-[7px] w-[18px] rounded-full bg-white/90" />
        <span className="absolute left-[14px] top-[14px] h-[8px] w-[10px] rounded-full bg-white/90" />
        <span className="absolute left-[30px] top-[8px] h-[6px] w-[14px] rounded-full bg-white/80" />
      </span>
      {/* knob */}
      <motion.span
        className="absolute left-[3px] top-[3px] flex h-[24px] w-[24px] items-center justify-center rounded-full shadow-md"
        animate={{ x: night ? 0 : 30, backgroundColor: night ? "#e5e7eb" : "#fbbf24" }}
        transition={{ type: "spring", stiffness: 380, damping: 26 }}
      >
        {night ? (
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="#e5e7eb" />
            <circle cx="8.5" cy="9" r="2.2" fill="#cbd5e1" />
            <circle cx="14.5" cy="14.5" r="3" fill="#cbd5e1" />
            <circle cx="15" cy="7.5" r="1.3" fill="#cbd5e1" />
          </svg>
        ) : (
          <motion.svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 14, ease: "linear" }}>
            <circle cx="12" cy="12" r="5" fill="#fff7d6" />
            {Array.from({ length: 8 }).map((_, i) => (
              <line key={i} x1="12" y1="2" x2="12" y2="4.6" stroke="#fff7d6" strokeWidth="1.8" strokeLinecap="round" transform={`rotate(${i * 45} 12 12)`} />
            ))}
          </motion.svg>
        )}
      </motion.span>
    </button>
  );
}
