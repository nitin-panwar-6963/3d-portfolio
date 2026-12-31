"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Minus, Plus, X } from "lucide-react";
import { PointerEvent, useCallback, useEffect, useRef, useState } from "react";

import type { CarouselSlide } from "./roadguard-carousel";

const MAX_SCALE = 5;
const START = { scale: 1, x: 0, y: 0 };
const buttonClass =
  "flex h-11 w-11 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900 text-white hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-40";

type Point = { x: number; y: number };

const ZoomStage = ({ slide, onSwipe }: { slide: CarouselSlide; onSwipe: (delta: number) => void }) => {
  const stage = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const down = useRef<Point | null>(null);
  const lastTap = useRef(0);
  const [view, setView] = useState(START);

  // Zoom around a screen point (cx, cy), then pan by (dx, dy), keeping the image in bounds
  const transform = useCallback((factor: number, cx?: number, cy?: number, dx = 0, dy = 0) => {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    const px = cx === undefined ? 0 : cx - box.left - box.width / 2;
    const py = cy === undefined ? 0 : cy - box.top - box.height / 2;
    setView((v) => {
      const scale = Math.min(MAX_SCALE, Math.max(1, v.scale * factor));
      const ratio = scale / v.scale;
      const clamp = (value: number, size: number) => {
        const limit = (size * (scale - 1)) / 2;
        return Math.min(limit, Math.max(-limit, value));
      };
      return {
        scale,
        x: clamp(px - (px - v.x) * ratio + dx, box.width),
        y: clamp(py - (py - v.y) * ratio + dy, box.height),
      };
    });
  }, []);

  // Mouse wheel and trackpad pinch (needs a non-passive listener)
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      transform(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY);
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [transform]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    down.current = pointers.current.size === 1 ? { x: e.clientX, y: e.clientY } : null;
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const previous = pointers.current.get(e.pointerId);
    if (!previous) return;
    const next = { x: e.clientX, y: e.clientY };
    const other = Array.from(pointers.current).find(([id]) => id !== e.pointerId)?.[1];
    pointers.current.set(e.pointerId, next);
    if (!other) {
      transform(1, undefined, undefined, next.x - previous.x, next.y - previous.y);
      return;
    }
    // Two fingers: pinch to zoom
    const before = Math.hypot(previous.x - other.x, previous.y - other.y);
    const after = Math.hypot(next.x - other.x, next.y - other.y);
    if (before > 0) {
      transform(
        after / before,
        (previous.x + other.x) / 2,
        (previous.y + other.y) / 2,
        (next.x - previous.x) / 2,
        (next.y - previous.y) / 2
      );
    }
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    const first = down.current;
    down.current = null;
    if (!first) return;
    const dx = e.clientX - first.x;
    const dy = e.clientY - first.y;
    if (Math.hypot(dx, dy) < 8) {
      // Double tap or double click toggles zoom
      if (e.timeStamp - lastTap.current < 300) {
        if (view.scale > 1) setView(START);
        else transform(2.5, e.clientX, e.clientY);
        lastTap.current = 0;
      } else {
        lastTap.current = e.timeStamp;
      }
    } else if (view.scale === 1 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      onSwipe(dx < 0 ? 1 : -1);
    }
  };

  return (
    <>
      <div
        ref={stage}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={(e) => {
          pointers.current.delete(e.pointerId);
          down.current = null;
        }}
        className={`relative min-h-0 flex-1 touch-none select-none overflow-hidden ${
          view.scale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={slide.src}
          alt={slide.alt}
          draggable={false}
          className="pointer-events-none h-full w-full object-contain"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        />
      </div>
      <div className="flex justify-center gap-3 pt-3">
        <button type="button" className={buttonClass} aria-label="Zoom out" disabled={view.scale === 1} onClick={() => transform(1 / 1.5)}>
          <Minus className="h-5 w-5" />
        </button>
        <button type="button" className={buttonClass} aria-label="Zoom in" disabled={view.scale === MAX_SCALE} onClick={() => transform(1.5)}>
          <Plus className="h-5 w-5" />
        </button>
      </div>
    </>
  );
};

const RoadGuardZoom = ({
  slide,
  open,
  onClose,
  onStep,
}: {
  slide: CarouselSlide;
  open: boolean;
  onClose: () => void;
  onStep: (delta: number) => void;
}) => {
  // Capture phase, so Escape closes only the zoom view and not the project modal behind it
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, onClose]);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          data-lenis-prevent
          aria-describedby={undefined}
          className="fixed inset-0 z-[10000] flex h-[100dvh] flex-col bg-black p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <Dialog.Title className="sr-only">{slide.alt}</Dialog.Title>
          <div className="flex items-center justify-between pb-3">
            <button type="button" className={buttonClass} aria-label="Previous image" onClick={() => onStep(-1)}>
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button type="button" className={buttonClass} aria-label="Next image" onClick={() => onStep(1)}>
              <ArrowRight className="h-5 w-5" />
            </button>
            <Dialog.Close className={buttonClass} aria-label="Close zoom view">
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
          <ZoomStage key={slide.src} slide={slide} onSwipe={onStep} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default RoadGuardZoom;

