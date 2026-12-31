"use client";

import { KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import SectionWrapper from "../ui/section-wrapper";
import { SectionHeader } from "./section-header";

type Day = { date: string; contributionCount: number; level: number };
type Data = { username: string; year: number | null; authenticated: boolean; total: number; weeks: Day[][] };
type Tip = { text: string; x: number; y: number };

const COLORS = [
  "bg-slate-200/80 dark:bg-white/[0.07]",
  "bg-emerald-200 dark:bg-emerald-900",
  "bg-emerald-400 dark:bg-emerald-700",
  "bg-emerald-600 dark:bg-emerald-500",
  "bg-emerald-800 dark:bg-emerald-300",
];
const CELL = "h-3 w-3 rounded-[3px]";

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });

const describe = (d: Day) =>
  `${d.contributionCount || "No"} contribution${d.contributionCount === 1 ? "" : "s"} on ${format(d.date, {
    month: "long",
    day: "numeric",
    year: "numeric",
  })}`;

// Label a column when its month differs from the previous column's.
const monthLabels = (weeks: Day[][]) => {
  const names = weeks.map((w) => format(w[w.length - 1].date, { month: "short" }));
  return names.map((name, i) => {
    if (i > 0) return name !== names[i - 1] ? name : "";
    return name === names[2] ? name : ""; // avoid overlapping labels at the left edge
  });
};

// The snake walks to the nearest remaining contribution, one cell per step.
const snakePath = (levels: number[]) => {
  const left = new Set(levels.flatMap((level, n) => (level > 0 ? [n] : [])));
  const path: number[] = [];
  let col = 0;
  let row = 0;
  const distance = (n: number) => Math.abs(Math.floor(n / 7) - col) + Math.abs((n % 7) - row);
  while (left.size) {
    const target = Array.from(left).reduce((a, b) => (distance(b) < distance(a) ? b : a));
    while (col * 7 + row !== target) {
      const goal = Math.floor(target / 7);
      if (col !== goal) col += Math.sign(goal - col);
      else row += Math.sign((target % 7) - row);
      path.push(col * 7 + row);
      left.delete(col * 7 + row);
    }
    left.delete(target);
  }
  return path;
};

const LENGTH = 4;

function useSnake(levels: number[]) {
  const path = useMemo(() => snakePath(levels), [levels]);
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
    if (!path.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % (path.length + LENGTH + 10)), 150);
    return () => clearInterval(timer);
  }, [path]);

  return {
    body: path.slice(Math.max(0, step - LENGTH), step), // tail first, head last
    eaten: new Set(path.slice(0, step)),
  };
}

export default function GithubContributionsSection({ year }: { year?: number }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setError(null);
    const params = new URLSearchParams();
    const username = process.env.NEXT_PUBLIC_GITHUB_USERNAME;
    if (username) params.set("username", username);
    if (year) params.set("year", String(year));
    try {
      const res = await fetch(`/api/github-contributions?${params}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setData(json);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Could not load contributions.");
    }
  }, [year]);

  useEffect(() => {
    load();
  }, [load]);

  // On narrow screens, start at the most recent weeks.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && data) el.scrollLeft = el.scrollWidth;
  }, [data]);

  const show = (el: HTMLElement, day: Day) => {
    const card = cardRef.current;
    if (!card) return;
    const c = card.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const scale = c.width / card.offsetWidth || 1; // SectionWrapper scales its content
    const x = (r.left + r.width / 2 - c.left) / scale;
    setTip({
      text: describe(day),
      x: Math.min(Math.max(x, 120), card.offsetWidth - 120),
      y: (r.top - c.top) / scale,
    });
  };

  const days = useMemo(() => data?.weeks.flat() ?? [], [data]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    scrollRef.current?.querySelector<HTMLButtonElement>(`[data-i="${i + step}"]`)?.focus();
  };

  const offset = days.length ? new Date(days[0].date).getUTCDay() : 0;
  const cells: (Day | null)[] = [...Array(offset).fill(null), ...days];
  const levels = useMemo(() => {
    const pad = days.length ? new Date(days[0].date).getUTCDay() : 0;
    return [...Array<number>(pad).fill(0), ...days.map((d) => d.level)];
  }, [days]);
  const snake = useSnake(levels);
  const empty = data !== null && data.total === 0;

  return (
    <SectionWrapper id="github" className="z-10 flex w-full flex-col items-center px-3 py-24 md:py-32">
      <SectionHeader id="github" title="GitHub activity" className="static mb-10" />

      <div
        ref={cardRef}
        className="pointer-events-auto relative mx-auto w-full max-w-4xl rounded-2xl border-2 border-slate-900 bg-white/95 p-5 font-sans text-slate-900 shadow-[6px_6px_0_#0f172a] backdrop-blur dark:border-white/20 dark:bg-slate-950/85 dark:text-slate-100 dark:shadow-[0_0_40px_-8px_rgba(52,211,153,0.3)] md:p-8"
      >
        {error ? (
          <div role="alert" className="py-8 text-center">
            <p className="mb-4 text-sm">{error}</p>
            <button onClick={load} className="rounded-md border border-current px-4 py-1.5 text-sm font-semibold">
              Try again
            </button>
          </div>
        ) : !data ? (
          <div role="status" aria-label="Loading contributions" className="animate-pulse space-y-4">
            <div className="h-6 w-64 max-w-full rounded bg-slate-200 dark:bg-white/10" />
            <div className="h-[121px] rounded bg-slate-200 dark:bg-white/10" />
            <div className="h-4 w-40 rounded bg-slate-200 dark:bg-white/10" />
          </div>
        ) : (
          <>
            <h3 className="text-lg font-bold md:text-2xl">
              {data.total.toLocaleString("en-US")} contribution{data.total === 1 ? "" : "s"}{" "}
              {data.year ? `in ${data.year}` : "in the last year"}
            </h3>
            {!data.authenticated && (
              <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                Unauthenticated: read from the public GitHub profile.
              </p>
            )}
            {empty && <p className="mt-1 text-sm text-muted-foreground">No contributions in this period.</p>}

            <div
              ref={scrollRef}
              onScroll={() => setTip(null)}
              onMouseLeave={() => setTip(null)}
              className="pointer-events-auto mt-4 overflow-x-auto pb-2"
            >
              <div className="mx-auto w-max text-xs text-slate-500 dark:text-slate-400">
                <div className="ml-9 flex h-5 gap-[3px]">
                  {monthLabels(data.weeks).map((label, i) => (
                    <span key={i} className="w-3 whitespace-nowrap">{label}</span>
                  ))}
                </div>
                <div className="flex">
                  <div className="grid w-9 grid-rows-[repeat(7,12px)] gap-[3px] leading-3">
                    <span className="row-start-2">Mon</span>
                    <span className="row-start-4">Wed</span>
                    <span className="row-start-6">Fri</span>
                  </div>
                  <div className="relative grid grid-flow-col grid-rows-[repeat(7,12px)] gap-[3px]">
                    {cells.map((day, n) => {
                      const i = n - offset;
                      return day ? (
                        <button
                          key={day.date}
                          type="button"
                          data-i={i}
                          tabIndex={i === days.length - 1 ? 0 : -1}
                          aria-label={describe(day)}
                          onMouseEnter={(e) => show(e.currentTarget, day)}
                          onFocus={(e) => show(e.currentTarget, day)}
                          onClick={(e) => show(e.currentTarget, day)}
                          onBlur={() => setTip(null)}
                          onKeyDown={(e) => onKeyDown(e, i)}
                          className={cn(CELL, COLORS[snake.eaten.has(n) ? 0 : day.level], "hover:ring-1 hover:ring-current focus-visible:ring-2 focus-visible:ring-current")}
                        />
                      ) : (
                        <span key={`pad-${n}`} className={CELL} />
                      );
                    })}
                    {snake.body.map((n, i) => (
                      <div
                        key={i}
                        aria-hidden="true"
                        style={{
                          left: Math.floor(n / 7) * 15,
                          top: (n % 7) * 15,
                          opacity: (i + 1) / snake.body.length,
                        }}
                        className={cn(CELL, "pointer-events-none absolute bg-violet-500 transition-all duration-100 ease-linear dark:bg-violet-400")}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <a
                href={`https://github.com/${data.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-4"
              >
                {data.username}
              </a>
              <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <span className="mr-1">Less</span>
                {COLORS.map((color) => (
                  <span key={color} className={cn(CELL, color)} />
                ))}
                <span className="ml-1">More</span>
              </div>
            </div>
          </>
        )}

        {tip && (
          <div
            aria-hidden="true"
            style={{ left: tip.x, top: tip.y }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[calc(100%+8px)] whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-lg dark:bg-white dark:text-slate-900"
          >
            {tip.text}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}

