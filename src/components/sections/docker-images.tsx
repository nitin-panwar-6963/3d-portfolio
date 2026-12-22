"use client";

import { CSSProperties, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { config } from "@/data/config";
import { DOCKER_IMAGES, DockerImage } from "@/data/docker-images";
import SectionWrapper from "../ui/section-wrapper";
import { SectionHeader } from "./section-header";
import Sea from "./docker-sea";
import Ship3D from "./docker-ship-3d";

function DockerWhaleIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <rect x="9.8" y="4.2" width="2.5" height="2.3" rx="0.4" />
      <rect x="4.0" y="7.1" width="2.5" height="2.3" rx="0.4" />
      <rect x="6.9" y="7.1" width="2.5" height="2.3" rx="0.4" />
      <rect x="9.8" y="7.1" width="2.5" height="2.3" rx="0.4" />
      <rect x="1.2" y="10.0" width="2.3" height="2.3" rx="0.4" />
      <rect x="4.0" y="10.0" width="2.5" height="2.3" rx="0.4" />
      <rect x="6.9" y="10.0" width="2.5" height="2.3" rx="0.4" />
      <rect x="9.8" y="10.0" width="2.5" height="2.3" rx="0.4" />
      <rect x="12.7" y="10.0" width="2.5" height="2.3" rx="0.4" />
      <path d="M22.4 11.4c-.8-.5-2.3-.6-3.3-.3-.2-1.2-.9-2.1-1.9-2.6-.4 1.1-.3 2.4.4 3.3-.7.6-1.8.8-2.9.8H.5c-.1 2 .5 4 1.9 5.4 1.5 1.6 3.7 2.4 6.3 2.4 5 0 8.6-2.3 10.2-6.6 1 .1 2.2-.3 2.9-1.6.1-.3-.1-.6-.4-.8Z" />
    </svg>
  );
}

const DockerImagesSection = () => {
  const [images, setImages] = useState<DockerImage[]>(DOCKER_IMAGES);
  const [status, setStatus] = useState("Checking Docker Hub");

  const ref = useRef<HTMLDivElement>(null);
  const shipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = async () => {
      try {
        const res = await fetch("/api/docker-images");
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const data: { images: DockerImage[]; syncedAt: string | null } = await res.json();
        setImages((current) =>
          data.images.map((next) =>
            next.live ? next : current.find((c) => c.name === next.name && c.live) ?? next
          )
        );
        setStatus(
          data.syncedAt && data.images.every((i) => i.live)
            ? `Synced at ${new Date(data.syncedAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}`
            : "Some counts may be out of date"
        );
      } catch {
        setStatus("Some counts may be out of date");
      }
    };
    sync();
    const timer = setInterval(sync, 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const tree = document.querySelector<HTMLCanvasElement>("canvas.fixed.inset-0");
    if (!tree || !ref.current) return;
    tree.style.transition = "opacity 0.5s";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (document.documentElement.dataset.menuOpen === "true") return;
        tree.style.opacity = entry.isIntersecting ? "0" : "";
      },
      { rootMargin: "-25% 0px -25% 0px" }
    );
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      tree.style.opacity = "";
    };
  }, []);

  return (
    <SectionWrapper
      id="docker-images"
      className="relative isolate z-10 flex min-h-screen w-full flex-col justify-center overflow-hidden bg-transparent pt-10 pb-0 text-slate-900 dark:text-white"
    >
      {/* Light mode: seamless transparent sky tint */}
      <div
        className="pointer-events-none absolute inset-0 z-0 dark:hidden"
        style={{
          background:
            "radial-gradient(ellipse 85% 55% at 50% 62%, rgba(125, 211, 252, 0.24) 0%, rgba(186, 230, 253, 0.12) 55%, rgba(255, 255, 255, 0) 92%)",
        }}
        aria-hidden="true"
      />

      {/* Dark mode: seamless transparent horizon tint */}
      <div
        className="pointer-events-none absolute inset-0 z-0 hidden dark:block"
        style={{
          background:
            "radial-gradient(ellipse 80% 52% at 50% 66%, rgba(16, 56, 98, 0.34) 0%, rgba(5, 17, 32, 0.18) 55%, rgba(2, 5, 10, 0) 92%)",
        }}
        aria-hidden="true"
      />

      <div
        ref={ref}
        className="pointer-events-auto relative z-10 flex w-full flex-col items-center"
        style={{ "--w": "min(1040px, 98vw, 134vh)" } as CSSProperties}
      >
        <SectionHeader
          id="docker-images"
          title="Containers I Didn't Break"
          className="static mt-0 mb-1 px-4 text-slate-900 dark:text-white"
        />

        <p className="mb-1.5 px-4 text-center text-sm font-medium text-slate-700 dark:text-slate-300">
          Top Docker images — click on a container to open on Docker Hub.
        </p>

        <p
          className="mb-1 text-center text-[13px] font-medium tracking-[0.01em] text-slate-600 tabular-nums dark:text-slate-400"
          aria-live="polite"
        >
          {status}
        </p>

        <div className="relative flex w-full flex-col items-center pb-[72px] sm:pb-[82px]">
          <Sea />

          <div
            ref={shipRef}
            className="relative z-10 mx-auto -mt-[2.5vw] w-full max-w-[1040px] px-1 will-change-transform sm:-mt-[1.8rem] sm:px-3"
            style={{ width: "var(--w)", transformOrigin: "50% 88%" }}
          >
            <Ship3D images={images} />
          </div>

          <Sea front shipRef={shipRef} />

          <a
            href={config.social.dockerhub}
            target="_blank"
            rel="noopener noreferrer"
            className="group absolute bottom-5 left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-xl border border-sky-300/70 bg-white/95 px-6 py-3 font-sans text-sm font-semibold text-slate-900 shadow-lg backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:border-sky-200/22 dark:bg-[#061322]/85 dark:text-white dark:shadow-[0_10px_32px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.12)] dark:hover:border-sky-300/45 dark:hover:bg-[#0a1d33]/95"
          >
            <DockerWhaleIcon className="h-4 w-4 text-sky-600 transition-transform duration-200 group-hover:scale-110 dark:text-sky-400" />
            <span>See More Docker Images</span>
            <ArrowRight
              className="h-4 w-4 text-slate-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-slate-900 dark:text-slate-300 dark:group-hover:text-white"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </SectionWrapper>
  );
};

export default DockerImagesSection;
