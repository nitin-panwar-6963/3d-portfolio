"use client";

import { ArrowLeft, ArrowRight, ZoomIn } from "lucide-react";
import Image from "next/image";
import { PointerEvent, useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import RoadGuardZoom from "./roadguard-zoom";

export type CarouselSlide = { src: string; alt: string };

const SWIPE_THRESHOLD = 40; // px of horizontal travel that counts as a swipe

const arrowClass =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-neutral-700 text-neutral-200 transition-colors hover:border-neutral-300 hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-white";

const RoadGuardCarousel = ({ slides }: { slides: CarouselSlide[] }) => {
  const [index, setIndex] = useState(0);
  // Images that fail to load are left out instead of showing a broken slide
  const [missing, setMissing] = useState<string[]>([]);
  const [zoomed, setZoomed] = useState(false);
  const closeZoom = useCallback(() => setZoomed(false), []);
  const start = useRef<{ x: number; y: number } | null>(null);

  const visible = slides.filter((slide) => !missing.includes(slide.src));
  const count = visible.length;
  const active = Math.min(index, Math.max(count - 1, 0));

  const step = useCallback(
    (delta: number) => {
      if (count < 2) return;
      setIndex((current) => (Math.min(current, count - 1) + delta + count) % count);
    },
    [count]
  );

  // Mounted only while the modal is open, so the listener lives just as long
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    start.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    start.current = null;
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1);
    } else if (Math.hypot(dx, dy) < 8) {
      setZoomed(true); // a tap or click, not a swipe
    }
  };

  if (count === 0) return null;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="RoadGuard AI screenshots"
      className="my-6 w-full rounded-2xl bg-neutral-950 p-3 md:p-5"
    >
      {/* Frame with offset shadow */}
      <div className="relative mr-2 overflow-hidden rounded-xl border border-neutral-700 bg-black shadow-[8px_8px_0_0_rgba(255,255,255,0.12)]">
        <div
          className="flex cursor-zoom-in touch-pan-y select-none transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${active * 100}%)` }}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (start.current = null)}
        >
          {visible.map((slide, i) => (
            <div
              key={slide.src}
              className="relative aspect-[16/10] w-full min-w-0 shrink-0"
              aria-hidden={i !== active}
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                sizes="(min-width: 768px) 800px, 100vw"
                quality={90}
                loading="eager"
                draggable={false}
                className="pointer-events-none object-contain"
                onError={() =>
                  setMissing((list) =>
                    list.includes(slide.src) ? list : [...list, slide.src]
                  )
                }
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setZoomed(true)}
          aria-label="Zoom image"
          className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
      </div>

      {/* Bottom navigation */}
      <div className="mt-5 flex items-center justify-between gap-3">
        <button type="button" onClick={() => step(-1)} aria-label="Previous slide" className={arrowClass}>
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex flex-wrap items-center justify-center">
          {visible.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}: ${slide.alt}`}
              aria-current={i === active}
              className="group flex h-6 items-center px-1 focus:outline-none"
            >
              <span
                className={cn(
                  "block h-2 rounded-full transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-white",
                  i === active ? "w-7 bg-white" : "w-2 bg-neutral-600 group-hover:bg-neutral-400"
                )}
              />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => step(1)} aria-label="Next slide" className={arrowClass}>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <RoadGuardZoom slide={visible[active]} open={zoomed} onClose={closeZoom} onStep={step} />
    </div>
  );
};

export default RoadGuardCarousel;

