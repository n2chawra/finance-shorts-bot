/* eslint-disable @next/next/no-img-element */
"use client";

import { motion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { niceTicks } from "@/components/charts";
import { CAT } from "@/components/studio-charts";
import { fmtCompact, fmtDayKey, fmtNum } from "@/lib/format";
import type { Drop } from "@/lib/studio-schema";

/*
 * Charts only the Long videos page draws (owner, 2026-12-09; docs/plans/long-videos-tab.md):
 * several retention curves at once, impressions against click-through, and the two-axis reach line.
 * Built on the dashboard's tokens (--c1…--c8, --line, --muted), light and dark.
 */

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

function Tip({ x, y, width, children, below }: { x: number; y: number; width: number; children: React.ReactNode; below?: boolean }) {
  return (
    <div className={`pointer-events-none absolute z-20 w-max max-w-[260px] -translate-x-1/2 rounded-lg border border-ring bg-surface px-3 py-2 text-xs shadow-pop ${below ? "" : "-translate-y-full"}`}
      style={{ left: Math.min(Math.max(x, 130), Math.max(width - 130, 130)), top: below ? y + 12 : Math.max(y - 10, 40) }}>
      {children}
    </div>
  );
}

/** "3:10" from seconds. */
export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** The ratio at a share of the video, read off a curve by straight lines between its points. */
export function at(curve: [number, number][], share: number): number | null {
  if (!curve.length) return null;
  if (share <= curve[0]![0]) return curve[0]![1];
  for (let i = 1; i < curve.length; i++) {
    const [a0, b0] = curve[i - 1]!, [a1, b1] = curve[i]!;
    if (share <= a1) return a1 === a0 ? b1 : b0 + ((b1 - b0) * (share - a0)) / (a1 - a0);
  }
  return null;   // past the end of this curve
}

// ---------------- compare retention ----------------

export type CompareSeries = { key: string; label: string; color: string; durationSec: number; curve: [number, number][]; drop: Drop | null; dashed?: boolean };

/**
 * Up to four retention curves over the typical one. `unit` "min" puts each curve on its own length in
 * minutes; "pct" stretches every curve over 0-100% of its video. A ring marks each curve's steepest drop;
 * hover or focus it (Tab) for the spoken line there.
 */
export function CompareCurves({ series, unit, height = 260 }: { series: CompareSeries[]; unit: "min" | "pct"; height?: number }) {
  const [ref, w] = useWidth();
  const [hover, setHover] = useState<number | null>(null);   // x in domain units
  const [pin, setPin] = useState<string | null>(null);       // a drop marker's series key
  const pad = { l: 40, r: 12, t: 14, b: 24 };
  const xMax = unit === "pct" ? 1 : Math.max(1, ...series.map((s) => s.durationSec / 60));
  const yMax = Math.max(1, ...series.flatMap((s) => s.curve.map((p) => p[1])));
  const top = Math.ceil(yMax * 4) / 4;
  const iw = Math.max(1, w - pad.l - pad.r), ih = height - pad.t - pad.b;
  const dx = (s: CompareSeries, share: number) => (unit === "pct" ? share : (share * s.durationSec) / 60);
  const x = (v: number) => pad.l + (iw * v) / xMax;
  const y = (v: number) => pad.t + ih * (1 - v / top);
  const path = (s: CompareSeries) => s.curve.map(([a, b], i) => `${i ? "L" : "M"}${x(dx(s, a))},${y(b)}`).join(" ");
  const yTicks = Array.from({ length: Math.round(top / 0.25) + 1 }, (_, i) => i * 0.25);
  const xTicks = unit === "pct" ? [0, 0.25, 0.5, 0.75, 1] : niceTicks(xMax).filter((t) => t <= xMax + 1e-9);
  const xLabel = (v: number) => (unit === "pct" ? `${Math.round(v * 100)}%` : mmss(v * 60));
  const onMove = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    setHover(Math.min(xMax, Math.max(0, ((e.clientX - r.left - pad.l) / iw) * xMax)));
  };
  const shareAt = (s: CompareSeries, v: number) => (unit === "pct" ? v : (v * 60) / s.durationSec);
  const drops = series.filter((s) => s.drop && !s.dashed);
  const active = drops.find((s) => s.key === pin) ?? null;
  const dropPos = (s: CompareSeries) => {
    const share = s.drop!.at / s.durationSec;
    return { cx: x(dx(s, share)), cy: y(at(s.curve, share) ?? (s.drop!.from + s.drop!.to) / 2) };
  };
  return (
    <div ref={ref} className="relative w-full select-none" style={{ height }}>
      {w > 0 && (
        <svg width={w} height={height} role="img" aria-label={`Retention of ${series.filter((s) => !s.dashed).map((s) => s.label).join(", ")} against the typical long video`}
          onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)} className="touch-pan-y">
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeDasharray={t ? "3 4" : undefined} />
              <text x={pad.l - 8} y={y(t)} fontSize={10.5} textAnchor="end" dominantBaseline="middle" fill="var(--muted)" className="tabular-nums">{Math.round(t * 100)}%</text>
            </g>
          ))}
          {xTicks.map((t, i) => (
            <text key={t} x={x(t)} y={height - 6} fontSize={10.5} fill="var(--muted)" className="tabular-nums"
              textAnchor={i === 0 ? "start" : i === xTicks.length - 1 && x(t) > w - pad.r - 20 ? "end" : "middle"}>{xLabel(t)}</text>
          ))}
          {series.map((s, i) => s.dashed ? (
            // a dashed line can't also draw itself in (motion's pathLength takes over the dash array)
            <motion.path key={`${s.key}${unit}`} d={path(s)} fill="none" stroke="var(--ink2)" strokeWidth={2} strokeDasharray="5 4" strokeOpacity={0.7}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} />
          ) : (
            <motion.path key={`${s.key}${unit}`} d={path(s)} fill="none" stroke={s.color} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round"
              opacity={pin && pin !== s.key ? 0.35 : 1}
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: i * 0.06, ease: EASE }} />
          ))}
          {hover !== null && (
            <g pointerEvents="none">
              <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={y(0)} stroke="var(--ring-strong)" />
              {series.map((s) => {
                const v = at(s.curve, shareAt(s, hover));
                return v === null ? null : <circle key={s.key} cx={x(hover)} cy={y(v)} r={4} fill={s.color} stroke="var(--surface)" strokeWidth={2} />;
              })}
            </g>
          )}
          {drops.map((s) => {
            const { cx, cy } = dropPos(s);
            const d = s.drop!;
            return (
              <g key={`d${s.key}`} tabIndex={0} role="button" className="cursor-pointer outline-none [&:focus-visible>circle:first-child]:stroke-[var(--ring-strong)]"
                aria-label={`${s.label}: steepest drop, ${Math.round(d.drop * 100)}% left at ${mmss(d.at)}. Line: ${d.near || d.line}`}
                onPointerEnter={() => setPin(s.key)} onPointerLeave={() => setPin(null)} onFocus={() => setPin(s.key)} onBlur={() => setPin(null)}>
                <circle cx={cx} cy={cy} r={11} fill="transparent" stroke="transparent" strokeWidth={2} />
                <circle cx={cx} cy={cy} r={pin === s.key ? 6.5 : 5} fill="var(--surface)" stroke="var(--critical)" strokeWidth={2.5} />
                <circle cx={cx} cy={cy} r={2} fill={s.color} />
              </g>
            );
          })}
        </svg>
      )}
      {active && w > 0 && (() => {
        const { cx, cy } = dropPos(active);
        const d = active.drop!;
        return (
          <Tip x={cx} y={cy} width={w} below={cy < 110}>
            <div className="flex items-center gap-1.5 font-semibold text-ink"><span aria-hidden className="size-2 rounded-full" style={{ background: active.color }} /><span className="truncate">{active.label}</span></div>
            <div className="mt-0.5 tabular-nums"><b className="text-critical-text">−{Math.round(d.drop * 100)}%</b> <span className="text-muted">at {mmss(d.at)}{d.beat ? ` · ${d.beat}` : ""}</span></div>
            <p className="mt-1 whitespace-normal text-ink2">“{d.near || d.line}”</p>
          </Tip>
        );
      })()}
      {hover !== null && !active && w > 0 && (
        <Tip x={x(hover)} y={pad.t + 30} width={w} below>
          <div className="text-muted">{unit === "pct" ? `${Math.round(hover * 100)}% of the video` : mmss(hover * 60)}</div>
          {series.map((s) => {
            const v = at(s.curve, shareAt(s, hover));
            return (
              <div key={s.key} className="mt-1 flex items-center gap-2">
                <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: s.color }} />
                <span className="min-w-0 flex-1 truncate text-ink2">{s.label}</span>
                <span className="ml-2 font-semibold tabular-nums text-ink">{v === null ? "ended" : `${Math.round(v * 100)}%`}</span>
              </div>
            );
          })}
        </Tip>
      )}
    </div>
  );
}

// ---------------- shown vs clicked ----------------

export type ScatterDot = { videoId: string; title: string; thumbnailUrl: string; impressions: number; ctr: number; views: number };

const QUADS = [
  { key: "clicked", label: "Clicked, not shown: give it time", pos: "left-0 top-0", tone: "var(--warning)", text: "text-warning-text" },
  { key: "working", label: "Working: make more", pos: "right-0 top-0 text-right", tone: "var(--good)", text: "text-good-text" },
  { key: "neither", label: "Not shown, not clicked", pos: "left-0 bottom-0", tone: "var(--critical)", text: "text-critical-text" },
  { key: "shown", label: "Shown, not clicked: fix the thumbnail", pos: "right-0 bottom-0 text-right", tone: "var(--c1)", text: "text-brand-text" },
] as const;

/** Impressions (x, log) against click-through (y), split at the long medians into four corners that say what to do. */
export function ShownVsClicked({ dots, ctrMedian, impMedian, height = 300 }: { dots: ScatterDot[]; ctrMedian: number; impMedian: number; height?: number }) {
  const [ref, w] = useWidth();
  const [hover, setHover] = useState<string | null>(null);
  const pad = { l: 44, r: 14, t: 12, b: 26 };
  const iw = Math.max(1, w - pad.l - pad.r), ih = height - pad.t - pad.b;
  const lo = Math.max(1, Math.min(...dots.map((d) => d.impressions), impMedian) * 0.6);
  const hi = Math.max(...dots.map((d) => d.impressions), impMedian) * 1.6;
  const llo = Math.log10(lo), lhi = Math.log10(Math.max(hi, lo * 10));
  const yTop = Math.max(...dots.map((d) => d.ctr), ctrMedian * 1.6, 0.01) * 1.15;
  const x = (v: number) => pad.l + (iw * (Math.log10(Math.max(v, lo)) - llo)) / (lhi - llo);
  const y = (v: number) => pad.t + ih * (1 - v / yTop);
  const maxViews = Math.max(...dots.map((d) => d.views), 1);
  const r = (v: number) => 5 + 7 * Math.sqrt(v / maxViews);
  const mx = x(impMedian), my = y(ctrMedian);
  const xTicks = useMemo(() => {
    const out: number[] = [];
    for (let e = Math.floor(llo); e <= Math.ceil(lhi); e++) for (const m of [1, 3]) { const v = m * 10 ** e; if (v >= lo && v <= hi) out.push(v); }
    return out;
  }, [llo, lhi, lo, hi]);
  const yTicks = niceTicks(yTop).filter((t) => t <= yTop);
  const quadOf = (d: ScatterDot) => (d.ctr >= ctrMedian ? (d.impressions >= impMedian ? "working" : "clicked") : d.impressions >= impMedian ? "shown" : "neither");
  const counts = Object.fromEntries(QUADS.map((q) => [q.key, dots.filter((d) => quadOf(d) === q.key).length]));
  const focus = dots.find((d) => d.videoId === hover);
  const rects = { clicked: [pad.l, pad.t, mx - pad.l, my - pad.t], working: [mx, pad.t, w - pad.r - mx, my - pad.t], neither: [pad.l, my, mx - pad.l, y(0) - my], shown: [mx, my, w - pad.r - mx, y(0) - my] } as const;
  return (
    <div>
      <div ref={ref} className="relative w-full select-none" style={{ height }}>
        {w > 0 && (
          <svg width={w} height={height} role="group" aria-label="Long videos by impressions and click-through rate; each dot opens its video">
            {QUADS.map((q) => {
              const [rx, ry, rw, rh] = rects[q.key];
              return <rect key={q.key} x={rx} y={ry} width={Math.max(0, rw)} height={Math.max(0, rh)} fill={`color-mix(in oklab, ${q.tone} 8%, transparent)`} />;
            })}
            {yTicks.map((t) => (
              <text key={t} x={pad.l - 8} y={y(t)} fontSize={10.5} textAnchor="end" dominantBaseline="middle" fill="var(--muted)" className="tabular-nums">{(t * 100).toFixed(t < 0.1 && t > 0 ? 1 : 0)}%</text>
            ))}
            {xTicks.map((t) => <text key={t} x={x(t)} y={height - 7} fontSize={10.5} textAnchor="middle" fill="var(--muted)" className="tabular-nums">{fmtCompact(t)}</text>)}
            <line x1={pad.l} x2={w - pad.r} y1={y(0)} y2={y(0)} stroke="var(--axis)" />
            <line x1={mx} x2={mx} y1={pad.t} y2={y(0)} stroke="var(--ring-strong)" strokeDasharray="4 4" />
            <line x1={pad.l} x2={w - pad.r} y1={my} y2={my} stroke="var(--ring-strong)" strokeDasharray="4 4" />
            {[...dots].sort((a, b) => b.views - a.views).map((d, i) => (
              <a key={d.videoId} href={`/videos/${d.videoId}`} aria-label={`${d.title}: ${fmtNum(d.impressions)} impressions, ${(d.ctr * 100).toFixed(1)}% click-through, ${fmtNum(d.views)} views`}
                onPointerEnter={() => setHover(d.videoId)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(d.videoId)} onBlur={() => setHover(null)}
                className="outline-none [&:focus-visible>circle]:stroke-[var(--ink)]">
                <motion.circle cx={x(d.impressions)} cy={y(d.ctr)} r={hover === d.videoId ? r(d.views) + 2 : r(d.views)} fill="var(--c1)" fillOpacity={hover && hover !== d.videoId ? 0.45 : 0.9}
                  stroke="var(--surface)" strokeWidth={2} initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ transformOrigin: `${x(d.impressions)}px ${y(d.ctr)}px` }}
                  transition={{ delay: 0.2 + i * 0.03, type: "spring", stiffness: 380, damping: 20 }} />
              </a>
            ))}
          </svg>
        )}
        {w > 0 && QUADS.map((q) => {
          const [, , rw] = rects[q.key];
          return (
            <span key={q.key} className={`pointer-events-none absolute m-1.5 rounded-md bg-surface/80 px-1.5 py-0.5 text-[11px] font-semibold leading-tight ${q.text} ${q.pos}`}
              style={{ maxWidth: Math.max(90, rw - 8), ...(q.pos.includes("left-0") ? { left: pad.l } : { right: pad.r }), ...(q.pos.includes("top-0") ? { top: pad.t } : { bottom: pad.b }) }}>
              {q.label} <span className="font-medium tabular-nums opacity-70">· {counts[q.key]}</span>
            </span>
          );
        })}
        {focus && w > 0 && (
          <Tip x={x(focus.impressions)} y={y(focus.ctr)} width={w} below={y(focus.ctr) < 130}>
            <div className="flex items-center gap-2">
              <img src={focus.thumbnailUrl} alt="" className="aspect-video w-16 shrink-0 rounded-md border border-ring object-cover" />
              <span className="line-clamp-2 whitespace-normal font-semibold text-ink">{focus.title}</span>
            </div>
            <div className="mt-1.5 grid grid-cols-3 gap-2 tabular-nums">
              <span><span className="block text-[10.5px] text-muted">Impressions</span><b className="text-ink">{fmtCompact(focus.impressions)}</b></span>
              <span><span className="block text-[10.5px] text-muted">CTR</span><b className="text-ink">{(focus.ctr * 100).toFixed(1)}%</b></span>
              <span><span className="block text-[10.5px] text-muted">Views</span><b className="text-ink">{fmtCompact(focus.views)}</b></span>
            </div>
          </Tip>
        )}
      </div>
      <div className="mt-1 flex flex-wrap justify-between gap-2 text-[11px] text-muted">
        <span>Impressions → (log scale) · split at the medians: {fmtCompact(impMedian)} impressions, {(ctrMedian * 100).toFixed(1)}% CTR</span>
        <span>Dot size: views · Tab to a dot, Enter opens it</span>
      </div>
    </div>
  );
}

// ---------------- impressions and CTR over time ----------------

/** Impressions as bars on the left axis, click-through as a line on the right. Days the reach report hasn't covered stay empty. */
export function ReachOverTime({ days, height = 240 }: { days: { day: string; impressions: number | null; ctr: number | null }[]; height?: number }) {
  const [ref, w] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const pad = { l: 44, r: 44, t: 12, b: 26 };
  const n = days.length;
  const iw = Math.max(1, w - pad.l - pad.r), ih = height - pad.t - pad.b;
  const iTicks = niceTicks(Math.max(0, ...days.map((d) => d.impressions ?? 0)));
  const iTop = iTicks.at(-1)!;
  const cMax = Math.max(0, ...days.map((d) => d.ctr ?? 0));
  const cTicks = niceTicks(cMax * 100).map((t) => t / 100);
  const cTop = cTicks.at(-1)!;
  const band = iw / Math.max(n, 1);
  const bx = (i: number) => pad.l + i * band;
  const cx = (i: number) => bx(i) + band / 2;
  const yi = (v: number) => pad.t + ih * (1 - v / iTop);
  const yc = (v: number) => pad.t + ih * (1 - v / cTop);
  const line = days.map((d, i) => (d.ctr === null ? "" : `${i && days[i - 1]!.ctr !== null ? "L" : "M"}${cx(i)},${yc(d.ctr)}`)).join(" ");
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(iw / 64))));
  const gid = `ro${useId().replace(/:/g, "")}`;
  const onMove = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    setHover(Math.min(n - 1, Math.max(0, Math.floor((e.clientX - r.left - pad.l) / band))));
  };
  const h = hover !== null ? days[hover] : null;
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-4 text-[12px] text-ink2">
        <span className="flex items-center gap-1.5"><i aria-hidden className="size-2.5 rounded-[3px] bg-[var(--c1)] opacity-60" />Impressions (left)</span>
        <span className="flex items-center gap-1.5"><i aria-hidden className="h-[3px] w-3.5 rounded-full bg-[var(--c2)]" />Click-through rate (right)</span>
      </div>
      <div ref={ref} className="relative w-full touch-pan-y select-none" style={{ height }}>
        {w > 0 && n > 0 && (
          <svg width={w} height={height} role="img" aria-label="Impressions per day and click-through rate" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
            <defs>
              <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--c1)" stopOpacity={0.7} /><stop offset="100%" stopColor="var(--c1)" stopOpacity={0.35} /></linearGradient>
            </defs>
            {iTicks.map((t, k) => (
              <g key={t}>
                <line x1={pad.l} x2={w - pad.r} y1={yi(t)} y2={yi(t)} stroke="var(--line)" strokeDasharray={t ? "3 4" : undefined} />
                <text x={pad.l - 8} y={yi(t)} fontSize={10.5} textAnchor="end" dominantBaseline="middle" fill="var(--muted)" className="tabular-nums">{fmtCompact(t)}</text>
                {cTicks.length === iTicks.length && <text x={w - pad.r + 8} y={yi(t)} fontSize={10.5} dominantBaseline="middle" fill="var(--c2)" className="tabular-nums">{(cTicks[k]! * 100).toFixed(cTop < 0.05 ? 1 : 0)}%</text>}
              </g>
            ))}
            {cTicks.length !== iTicks.length && cTicks.map((t) => (
              <text key={t} x={w - pad.r + 8} y={yc(t)} fontSize={10.5} dominantBaseline="middle" fill="var(--c2)" className="tabular-nums">{(t * 100).toFixed(cTop < 0.05 ? 1 : 0)}%</text>
            ))}
            {days.map((d, i) => d.impressions !== null && (
              <motion.rect key={d.day} x={bx(i) + Math.min(1, band * 0.1)} width={Math.max(1, band - Math.min(2, band * 0.2))} y={yi(d.impressions)} height={Math.max(0, yi(0) - yi(d.impressions))}
                fill={`url(#${gid})`} rx={Math.min(3, band / 4)} opacity={hover === null || hover === i ? 1 : 0.55}
                style={{ transformBox: "fill-box", transformOrigin: "bottom" }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5, delay: i * 0.006, ease: EASE }} />
            ))}
            <motion.path d={line} fill="none" stroke="var(--c2)" strokeWidth={2.25} strokeLinejoin="round" strokeLinecap="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: 0.2, ease: EASE }} />
            {days.map((d, i) => (i % every === 0 || i === n - 1) && (i === n - 1 || n - 1 - i >= every * 0.6) && (
              <text key={`l${d.day}`} x={cx(i)} y={height - 7} fontSize={10.5} fill="var(--muted)" textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}>{fmtDayKey(d.day)}</text>
            ))}
            {hover !== null && h?.ctr !== null && h && <circle cx={cx(hover)} cy={yc(h.ctr!)} r={4.5} fill="var(--c2)" stroke="var(--surface)" strokeWidth={2} />}
          </svg>
        )}
        {h && w > 0 && (
          <Tip x={cx(hover!)} y={pad.t + 20} width={w} below>
            <div className="text-muted">{fmtDayKey(h.day)}</div>
            <div className="mt-0.5 tabular-nums text-ink"><b>{h.impressions === null ? "not reported yet" : fmtNum(h.impressions)}</b>{h.impressions !== null && " impressions"}</div>
            <div className="tabular-nums text-ink2">{h.ctr === null ? "click-through not reported yet" : `${(h.ctr * 100).toFixed(1)}% click-through`}</div>
          </Tip>
        )}
      </div>
    </div>
  );
}

// ---------------- a whole split into parts ----------------

/** One bar split into parts, each labelled inside when it has room; a legend underneath carries every number. */
export function StackedShare({ parts, label }: { parts: { key: string; label: string; value: number; color: string; sub?: string }[]; label: string }) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  return (
    <div>
      <div role="img" aria-label={`${label}: ${parts.map((p) => `${p.label} ${Math.round((p.value / total) * 100)}%`).join(", ")}`}
        className="flex h-9 w-full overflow-hidden rounded-lg border border-ring bg-wash">
        {parts.map((p, i) => {
          const s = p.value / total;
          return (
            <motion.div key={p.key} className="flex h-full min-w-0 items-center overflow-hidden border-r border-[var(--edge)] last:border-r-0 px-2 text-[11.5px] font-semibold text-white"
              style={{ background: p.color }} initial={{ width: 0 }} animate={{ width: `${s * 100}%` }} transition={{ duration: 0.7, delay: i * 0.06, ease: EASE }}>
              {s >= 0.12 && <span className="truncate">{p.label} {Math.round(s * 100)}%</span>}
            </motion.div>
          );
        })}
      </div>
      <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 text-[13px] sm:grid-cols-2">
        {parts.map((p) => (
          <li key={p.key} className="flex items-center gap-2">
            <span aria-hidden className="size-2.5 shrink-0 rounded-[3px]" style={{ background: p.color }} />
            <span className="min-w-0 flex-1 truncate">{p.label}</span>
            {p.sub && <span className="text-xs tabular-nums text-muted">{p.sub}</span>}
            <span className="w-11 text-right font-semibold tabular-nums">{((p.value / total) * 100).toFixed(p.value / total < 0.1 ? 1 : 0)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Colours for compared series, in order (the typical curve is drawn in --muted). */
export const SERIES = [CAT[0]!, CAT[1]!, CAT[5]!, CAT[6]!];
