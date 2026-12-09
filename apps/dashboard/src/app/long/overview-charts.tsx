/* eslint-disable @next/next/no-img-element */
"use client";

/*
 * The Long videos page's own chart pieces (docs/plans/long-videos-tab.md): the over-time area with the
 * previous period and publish-day dots, the monetization rings, the launch curve, the funnel bars, the
 * stop-rule bars and a mini retention line. Built on the dashboard's tokens so they work light and dark.
 */
import { motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

import { niceTicks } from "@/components/charts";
import { fmtCompact, fmtNum } from "@/lib/format";

const EASE = [0.16, 1, 0.3, 1] as const;

function useWidth(): [React.RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement | null>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e!.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/** A path through the points, broken where a value is null. */
const pathOf = (vals: (number | null)[], x: (i: number) => number, y: (v: number) => number) =>
  vals.map((v, i) => (v === null ? "" : `${i && vals[i - 1] !== null && vals[i - 1] !== undefined ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`)).join(" ");

// ---------------- over time ----------------

export type PublishDot = { videoId: string; title: string; thumbnailUrl: string; views7: number | null };

const PAD = { top: 14, right: 10, bottom: 26, left: 46 };

/**
 * Daily area of one metric, the previous period as a dashed line on the same days, and a ringed dot
 * on every day a long video went out. Hover (or focus the chart and use ←/→) shows the day, both
 * periods and the videos published that day.
 */
export function OverTimeChart({ labels, values, prev, dots, fmt, full, color, height = 260, ariaLabel }: {
  labels: string[]; values: (number | null)[]; prev: (number | null)[];
  dots: Map<number, PublishDot[]>; fmt: (n: number) => string; full: (n: number) => string; color: string; height?: number; ariaLabel: string;
}) {
  const [ref, w] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const gradId = `lt${useId().replace(/:/g, "")}`;
  const n = labels.length;
  const nums = [...values, ...prev].filter((v): v is number => v !== null);
  const lo = Math.min(0, ...nums);
  const ticks = niceTicks(Math.max(0, ...nums));
  const top = ticks[ticks.length - 1]!;
  const innerW = Math.max(w - PAD.left - PAD.right, 1);
  const x = (i: number) => PAD.left + (n > 1 ? (innerW * i) / (n - 1) : innerW / 2);
  const y = (v: number) => PAD.top + (height - PAD.top - PAD.bottom) * (1 - (v - lo) / Math.max(top - lo, 1e-9));
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(innerW / 70))));
  const line = pathOf(values, x, y);
  const firstI = values.findIndex((v) => v !== null);
  const lastI = values.length - 1 - [...values].reverse().findIndex((v) => v !== null);
  const area = firstI >= 0 && values.every((v, i) => i < firstI || i > lastI || v !== null)
    ? `${line} L${x(lastI)},${y(Math.max(lo, 0))} L${x(firstI)},${y(Math.max(lo, 0))} Z` : null;
  const onMove = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - rect.left - PAD.left) / innerW) * (n - 1));
    setHover(Math.min(n - 1, Math.max(0, i)));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (!n) return;
    const pubs = [...dots.keys()].sort((a, b) => a - b);
    let next: number | null = null;
    if (e.key === "ArrowRight") next = hover === null ? 0 : Math.min(n - 1, hover + 1);
    else if (e.key === "ArrowLeft") next = hover === null ? n - 1 : Math.max(0, hover - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "PageDown" || e.key === "]") next = pubs.find((p) => p > (hover ?? -1)) ?? hover;
    else if (e.key === "PageUp" || e.key === "[") next = [...pubs].reverse().find((p) => p < (hover ?? n)) ?? hover;
    else if (e.key === "Escape") { setHover(null); return; }
    if (next === null) return;
    e.preventDefault();
    setHover(next);
  };
  const h = hover !== null ? { v: values[hover] ?? null, p: prev[hover] ?? null, vids: dots.get(hover) ?? [] } : null;
  const tipLeft = hover !== null ? Math.min(Math.max(x(hover), 110), w - 110) : 0;
  return (
    <div ref={ref} className="relative w-full touch-pan-y select-none" style={{ height }}>
      {w > 0 && n > 0 && (
        <svg width={w} height={height} role="img" aria-label={ariaLabel} tabIndex={0} onKeyDown={onKey} onBlur={() => setHover(null)}
          className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring-strong"
          onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={w - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeDasharray={t === 0 ? undefined : "3 4"} />
              <text x={PAD.left - 10} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="var(--muted)" style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(t)}</text>
            </g>
          ))}
          <line x1={PAD.left} x2={w - PAD.right} y1={height - PAD.bottom} y2={height - PAD.bottom} stroke="var(--axis)" />
          {labels.map((l, i) => (i % every === 0 || i === n - 1) && (i === n - 1 || n - 1 - i >= every * 0.6) && (
            <text key={l + i} x={x(i)} y={height - 6} textAnchor={i === n - 1 ? "end" : i === 0 ? "start" : "middle"} fontSize={11} fill="var(--muted)">{l}</text>
          ))}
          <defs>
            <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.2} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          {prev.some((v) => v !== null) && (
            <path d={pathOf(prev, x, y)} fill="none" stroke="var(--ring-strong)" strokeWidth={1.6} strokeDasharray="5 5" strokeLinejoin="round" />
          )}
          {/* drawn left to right through a growing clip (a pathLength dash trick renders patchily in some Chromium captures) */}
          <clipPath id={`${gradId}c`}>
            <motion.rect key={`c${n}${color}`} x={0} y={0} width={w} height={height} style={{ originX: 0 }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, ease: EASE }} />
          </clipPath>
          <g clipPath={`url(#${gradId}c)`}>
            {area && <path d={area} fill={`url(#${gradId})`} />}
            <path d={line} fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
          </g>
          {[...dots.keys()].map((i) => values[i] !== null && values[i] !== undefined && (
            <circle key={`d${i}`} cx={x(i)} cy={y(values[i]!)} r={hover === i ? 6 : 4.5} fill="var(--surface)" stroke="var(--c2)" strokeWidth={2.4} pointerEvents="none" />
          ))}
          {hover !== null && (
            <>
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={height - PAD.bottom} stroke="var(--ring-strong)" />
              {values[hover] !== null && values[hover] !== undefined && !dots.has(hover) && <circle cx={x(hover)} cy={y(values[hover]!)} r={4.5} fill={color} stroke="var(--surface)" strokeWidth={2.2} />}
            </>
          )}
        </svg>
      )}
      {h && w > 0 && (
        <div role="status" className="pointer-events-none absolute top-0 z-10 w-max max-w-[220px] -translate-x-1/2 rounded-lg border border-ring bg-surface px-3 py-2 text-xs shadow-pop" style={{ left: tipLeft }}>
          <div className="text-muted">{labels[hover!]}</div>
          <div className="mt-0.5 text-[13px] font-semibold tabular-nums text-ink">{h.v === null ? "no data yet" : full(h.v)}</div>
          {h.p !== null && <div className="tabular-nums text-muted">previous period: {full(h.p)}</div>}
          {h.vids.length > 0 && (
            <div className="mt-1.5 space-y-1.5 border-t border-line pt-1.5">
              {h.vids.map((v) => (
                <div key={v.videoId} className="flex items-center gap-2">
                  <img src={v.thumbnailUrl} alt="" className="aspect-video w-14 shrink-0 rounded-md border border-ring object-cover" />
                  <span className="min-w-0">
                    <span className="line-clamp-2 whitespace-normal font-medium leading-snug text-ink">{v.title}</span>
                    <span className="text-muted">{v.views7 === null ? "first 7 days still running" : `${fmtNum(v.views7)} views in 7 days`}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------- monetization rings ----------------

/** Two concentric rings: watch hours (outer) and subscribers (inner), each against its goal. */
export function YppRings({ hours, goalHours, subs, goalSubs, size = 136 }: { hours: number; goalHours: number; subs: number | null; goalSubs: number; size?: number }) {
  const c = size / 2;
  const ring = (r: number, share: number, color: string, sw: number, delay: number) => {
    const len = 2 * Math.PI * r;
    return (
      <g transform={`rotate(-90 ${c} ${c})`}>
        <circle cx={c} cy={c} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={sw} />
        {share > 0 && (
          <motion.circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={len}
            initial={{ strokeDashoffset: len }} animate={{ strokeDashoffset: len * (1 - Math.min(1, share)) }} transition={{ duration: 1, delay, ease: EASE }} />
        )}
      </g>
    );
  };
  const hShare = goalHours > 0 ? hours / goalHours : 0;
  const sShare = subs !== null && goalSubs > 0 ? subs / goalSubs : 0;
  const label = `Watch hours ${fmtNum(hours)} of ${fmtNum(goalHours)} (${Math.round(hShare * 100)}%)${subs !== null ? `; subscribers ${fmtNum(subs)} of ${fmtNum(goalSubs)} (${Math.round(sShare * 100)}%)` : ""}`;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} className="shrink-0">
      {ring(size * 0.41, hShare, "var(--c1)", size * 0.1, 0)}
      {subs !== null && ring(size * 0.27, sShare, "var(--c3)", size * 0.075, 0.15)}
      <text x={c} y={c - 1} textAnchor="middle" fontSize={size * 0.15} fontWeight={600} fill="var(--ink)" style={{ fontVariantNumeric: "tabular-nums" }}>{Math.min(999, Math.round(hShare * 100))}%</text>
      <text x={c} y={c + size * 0.11} textAnchor="middle" fontSize={10.5} fill="var(--muted)">of hours</text>
    </svg>
  );
}

// ---------------- launch curve ----------------

/** Cumulative views by hour since publish (solid, with a "now" dot) against the typical long launch (dashed). */
export function LaunchCurve({ launch, typical, height = 150 }: { launch: number[]; typical: number[]; height?: number }) {
  const [ref, w] = useWidth();
  const clipId = `lc${useId().replace(/:/g, "")}`;
  const pad = { top: 12, right: 12, bottom: 22, left: 40 };
  const hours = Math.max(72, launch.length - 1, typical.length - 1);
  const ticks = niceTicks(Math.max(1, ...launch, ...typical));
  const top = ticks[ticks.length - 1]!;
  const innerW = Math.max(w - pad.left - pad.right, 1);
  const x = (hr: number) => pad.left + (innerW * hr) / hours;
  const y = (v: number) => pad.top + (height - pad.top - pad.bottom) * (1 - v / top);
  const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const last = launch.length - 1;
  const typNow = typical[Math.min(last, typical.length - 1)];
  const label = `Launch curve: ${fmtNum(launch[last] ?? 0)} views after ${last} hours${typNow !== undefined ? `, typical long video ${fmtNum(typNow)} at the same hour` : ""}`;
  return (
    <div ref={ref} className="w-full" style={{ height }}>
      {w > 0 && (
        <svg width={w} height={height} role="img" aria-label={label}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.left} x2={w - pad.right} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeDasharray={t === 0 ? undefined : "3 4"} />
              <text x={pad.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={10.5} fill="var(--muted)" style={{ fontVariantNumeric: "tabular-nums" }}>{fmtCompact(t)}</text>
            </g>
          ))}
          {[0, 24, 48, 72].filter((hr) => hr <= hours).map((hr) => (
            <text key={hr} x={x(hr)} y={height - 5} textAnchor={hr === 0 ? "start" : hr === 72 ? "end" : "middle"} fontSize={10.5} fill="var(--muted)">{hr} h</text>
          ))}
          {typical.length > 1 && <path d={path(typical)} fill="none" stroke="var(--ring-strong)" strokeWidth={1.8} strokeDasharray="5 4" />}
          <clipPath id={`${clipId}`}>
            <motion.rect x={0} y={0} width={w} height={height} style={{ originX: 0 }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, ease: EASE }} />
          </clipPath>
          {launch.length > 1 && (
            <path d={path(launch)} clipPath={`url(#${clipId})`} fill="none" stroke="var(--c1)" strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" />
          )}
          {last >= 0 && (
            <g>
              <circle cx={x(last)} cy={y(launch[last]!)} r={4.5} fill="var(--c1)" stroke="var(--surface)" strokeWidth={2} />
              <text x={x(last) + (x(last) > w - 50 ? -8 : 8)} y={y(launch[last]!) - 6} textAnchor={x(last) > w - 50 ? "end" : "start"} fontSize={11} fontWeight={600} fill="var(--brand-text)"
                stroke="var(--surface)" strokeWidth={3} paintOrder="stroke">now</text>
            </g>
          )}
          {typical.length > 1 && (
            <text x={w - pad.right} y={y(typical[typical.length - 1]!) + 14} textAnchor="end" fontSize={10.5} fill="var(--muted)" stroke="var(--surface)" strokeWidth={3} paintOrder="stroke">typical</text>
          )}
        </svg>
      )}
    </div>
  );
}

// ---------------- funnel ----------------

export type FunnelStep = { label: string; value: number | null; rate?: string | null; waiting?: string; color: string };

/**
 * Funnel bars on a log scale (impressions run 100× views, so a straight scale leaves every later step
 * a sliver); each step shows its count and its rate against the step before.
 */
export function FunnelBars({ steps }: { steps: FunnelStep[] }) {
  const first = steps.find((s) => s.value !== null && s.value > 0)?.value ?? 1;
  const width = (v: number) => Math.max(3, Math.min(100, 100 * (Math.log10(v + 1) / Math.log10(first + 1)) ** 2));
  return (
    <ol className="space-y-3.5" aria-label="From impression to subscriber">
      {steps.map((s, i) => (
        <li key={s.label} className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
            <span className="min-w-0 truncate text-ink2">{s.label}</span>
            {s.value === null
              ? <span className="shrink-0 text-[12px] text-muted">{s.waiting ?? "—"}</span>
              : <span className="shrink-0 tabular-nums"><b className="font-semibold text-ink">{fmtCompact(s.value)}</b>{s.rate && <span className="ml-1.5 text-muted">{s.rate}</span>}</span>}
          </div>
          <div className={`h-2.5 overflow-hidden rounded-full ${s.value === null ? "pattern-empty border border-dashed border-ring" : "bg-surface-3"}`}>
            {s.value !== null && (
              <motion.div className="h-full rounded-full" style={{ background: s.color }} initial={{ width: 0 }} animate={{ width: `${width(s.value)}%` }} transition={{ duration: 0.8, delay: i * 0.07, ease: EASE }} />
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

// ---------------- stop rule ----------------

export type StopBar = { key: string; label: string; href?: string; value: number | null; text: string; tone: "good" | "warning" | "critical" | "pending" };
const STOP_TONE = { good: "var(--good)", warning: "var(--warning)", critical: "var(--critical)", pending: "var(--ring-strong)" } as const;

/** One bar per counted video, scaled so the line (`min`) sits at about two thirds. */
export function StopBars({ bars, min, renderLabel }: { bars: StopBar[]; min: number; renderLabel?: (b: StopBar) => React.ReactNode }) {
  const scale = Math.max(min * 1.5, ...bars.map((b) => b.value ?? 0), 1);
  const at = (min / scale) * 100;
  return (
    <ul className="space-y-3">
      {bars.map((b, i) => (
        <li key={b.key} className="text-[12.5px]">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-ink2" title={b.label}>{renderLabel ? renderLabel(b) : b.label}</span>
            <span className="shrink-0 font-semibold tabular-nums">{b.text}</span>
          </div>
          <span className="relative mt-1.5 block h-2 rounded-full bg-surface-3">
            {b.value !== null && b.value > 0 && (
              <motion.span className="absolute inset-y-0 left-0 rounded-full" style={{ background: STOP_TONE[b.tone] }}
                initial={{ width: 0 }} animate={{ width: `${Math.max(2, (b.value / scale) * 100)}%` }} transition={{ duration: 0.8, delay: i * 0.06, ease: EASE }} />
            )}
            <span aria-hidden className="absolute -top-1 h-4 w-0.5 rounded-full bg-ink" style={{ left: `${at}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

// ---------------- mini retention ----------------

/** A tiny retention line (share still watching across the video), with the typical curve dashed behind. */
export function MiniCurve({ curve, typical, height = 40 }: { curve: [number, number][]; typical?: [number, number][]; height?: number }) {
  const [ref, w] = useWidth();
  const top = Math.max(1, ...curve.map((c) => c[1]), ...(typical ?? []).map((c) => c[1]));
  const x = (s: number) => 1 + (w - 2) * s;
  const y = (v: number) => 2 + (height - 4) * (1 - v / top);
  const path = (c: [number, number][]) => c.map(([s, v], i) => `${i ? "L" : "M"}${x(s).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return (
    <div ref={ref} aria-hidden className="w-full" style={{ height }}>
      {w > 0 && curve.length > 1 && (
        <svg width={w} height={height}>
          {typical && typical.length > 1 && <path d={path(typical)} fill="none" stroke="var(--ring-strong)" strokeWidth={1.3} strokeDasharray="3 3" />}
          <path d={path(curve)} fill="none" stroke="var(--c7)" strokeWidth={1.8} strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}
