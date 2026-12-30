"use client";

import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { Tip } from "./ui";

export type Point = { label: string; value: number; estimated?: boolean; /** not over yet: shaded like an estimate, but a real count */ open?: boolean };

function useWidth(): [React.RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement | null>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/** Round ticks from 0 to just above max (at most ~4 intervals). */
export function niceTicks(max: number): number[] {
  if (max <= 0) return [0, 1];
  const mag = 10 ** Math.floor(Math.log10(max));
  const step = [0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => max / s <= 4) ?? mag * 10;
  const out: number[] = [];
  for (let v = 0; v < max + step - 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

const PAD = { top: 12, right: 8, bottom: 26, left: 44 };

function ChartTooltip({ x, y, width, label, value, detail }: { x: number; y: number; width: number; label: string; value: string; detail?: React.ReactNode }) {
  const left = Math.min(Math.max(x, 64), width - 64);
  return (
    <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-ring bg-surface px-3 py-2 text-xs shadow-pop"
      style={{ left, top: Math.max(y - 12, 36) }}>
      <div className="text-muted">{label}</div>
      <div className="mt-0.5 text-[13px] font-semibold tabular-nums text-ink">{value}</div>
      {detail}
    </div>
  );
}

function Axes({ w, h, ticks, y, fmt }: { w: number; h: number; ticks: number[]; y: (v: number) => number; fmt: (n: number) => string }) {
  return (
    <>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={w - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth={1} strokeDasharray={t === 0 ? undefined : "3 4"} />
          <text x={PAD.left - 10} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="var(--muted)" style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(t)}</text>
        </g>
      ))}
      <line x1={PAD.left} x2={w - PAD.right} y1={h - PAD.bottom} y2={h - PAD.bottom} stroke="var(--axis)" strokeWidth={1} />
    </>
  );
}

/** A labelled dashed horizontal line (a target, the median, 100%). */
export type RefLine = { value: number; label: string; color?: string };

/** Single-series area over time with a crosshair tooltip. With `href`, every point is a link:
 * click it, or focus the chart and use ←/→ then Enter. */
export function LineChart({ data, height = 220, fmt, fmtFull = fmt, color = "var(--series)", detail, refLines = [], href, ariaLabel }: {
  data: Point[]; height?: number; fmt: (n: number) => string; fmtFull?: (n: number) => string; color?: string;
  /** more for the tooltip of point i (e.g. the videos published that day) */
  detail?: (i: number) => React.ReactNode;
  refLines?: RefLine[];
  /** where point i opens (e.g. its video) */
  href?: (i: number) => string;
  ariaLabel?: string;
}) {
  const [ref, w] = useWidth();
  const router = useRouter();
  const [hover, setHover] = useState<number | null>(null);
  const ticks = niceTicks(Math.max(...data.map((d) => d.value), ...refLines.map((r) => r.value), 0));
  const top = ticks[ticks.length - 1];
  const innerW = Math.max(w - PAD.left - PAD.right, 1);
  const x = (i: number) => PAD.left + (data.length > 1 ? (innerW * i) / (data.length - 1) : innerW / 2);
  const y = (v: number) => PAD.top + (height - PAD.top - PAD.bottom) * (1 - v / top);
  const every = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(innerW / 64))));
  const gradId = `area${useId().replace(/:/g, "")}`;
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.value)}`).join(" ");
  const est = data.findIndex((d) => d.estimated || d.open);
  const onMove = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - rect.left - PAD.left) / innerW) * (data.length - 1));
    setHover(Math.min(data.length - 1, Math.max(0, i)));
  };
  const open = (i: number | null) => { if (href && i !== null && data[i]) router.push(href(i)); };
  const onKey = (e: React.KeyboardEvent) => {
    if (!href || !data.length) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const d = e.key === "ArrowRight" ? 1 : -1;
      setHover((h) => Math.min(data.length - 1, Math.max(0, h === null ? (d > 0 ? 0 : data.length - 1) : h + d)));
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault(); setHover(e.key === "Home" ? 0 : data.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault(); open(hover);
    }
  };
  return (
    <div ref={ref} className="relative w-full touch-pan-y select-none" style={{ height }}>
      {w > 0 && data.length > 0 && (
        <svg width={w} height={height} role={href ? "listbox" : "img"} aria-label={ariaLabel}
          aria-activedescendant={href && hover !== null ? `${gradId}-p${hover}` : undefined}
          tabIndex={href ? 0 : undefined} onKeyDown={href ? onKey : undefined} onBlur={href ? () => setHover(null) : undefined}
          className={href ? "cursor-pointer rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring-strong" : undefined}
          onClick={href ? () => open(hover) : undefined}
          onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
          <Axes w={w} h={height} ticks={ticks} y={y} fmt={fmt} />
          {refLines.map((r) => (
            <g key={r.label} pointerEvents="none">
              <line x1={PAD.left} x2={w - PAD.right} y1={y(r.value)} y2={y(r.value)} stroke={r.color ?? "var(--ink2)"} strokeWidth={1.25} strokeDasharray="6 4" opacity={0.75} />
              <text x={w - PAD.right - 2} y={y(r.value) - 4} textAnchor="end" fontSize={10.5} fontWeight={600} fill={r.color ?? "var(--ink2)"}
                stroke="var(--surface)" strokeWidth={3} paintOrder="stroke">{r.label}</text>
            </g>
          ))}
          {data.map((d, i) => (i % every === 0 || i === data.length - 1) && (i === data.length - 1 || data.length - 1 - i >= every * 0.6) && (
            <text key={d.label + i} x={x(i)} y={height - 6} textAnchor={i === data.length - 1 ? "end" : i === 0 ? "start" : "middle"} fontSize={11} fill="var(--muted)">{d.label}</text>
          ))}
          <defs>
            <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <motion.path key={`a${data.length}`} d={`${line} L${x(data.length - 1)},${height - PAD.bottom} L${x(0)},${height - PAD.bottom} Z`} fill={`url(#${gradId})`}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.35 }} />
          <motion.path key={`l${data.length}`} d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
          {/* days YouTube Analytics hasn't reached yet: shaded, the line dashed (estimated from live counts) */}
          {est >= 0 && <>
            <rect x={x(Math.max(0, est - 0.5))} y={PAD.top} width={x(data.length - 1) - x(Math.max(0, est - 0.5))} height={height - PAD.top - PAD.bottom}
              fill="var(--ring)" opacity={0.25} />
            <path d={data.slice(Math.max(0, est - 1)).map((d, j) => `${j ? "L" : "M"}${x(Math.max(0, est - 1) + j)},${y(d.value)}`).join(" ")}
              fill="none" stroke="var(--surface)" strokeWidth={2.5} strokeDasharray="4 4" />
          </>}
          {href && data.map((d, i) => (
            <circle key={`p${i}`} id={`${gradId}-p${i}`} role="option" aria-selected={hover === i}
              aria-label={`${d.label}: ${fmtFull(d.value)}`} cx={x(i)} cy={y(d.value)} r={data.length > 40 ? 2 : 3}
              fill={color} stroke="var(--surface)" strokeWidth={1.5} />
          ))}
          {hover !== null && (
            <>
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={height - PAD.bottom} stroke="var(--ring-strong)" strokeWidth={1} />
              <circle cx={x(hover)} cy={y(data[hover].value)} r={5} fill={color} stroke="var(--surface)" strokeWidth={2.5} />
            </>
          )}
        </svg>
      )}
      {hover !== null && w > 0 && <ChartTooltip x={x(hover)} y={y(data[hover].value)} width={w} label={data[hover].estimated ? `${data[hover].label} (est.)` : data[hover].label} value={fmtFull(data[hover].value)}
        detail={<>{detail?.(hover)}{href && <div className="mt-1 text-[11px] text-muted">Click or Enter to open</div>}</>} />}
    </div>
  );
}

/** Tiny trend line for a KPI card: no axes, no labels. */
export function Sparkline({ values, height = 36, color = "var(--series)" }: { values: number[]; height?: number; color?: string }) {
  const [ref, w] = useWidth();
  const gradId = `spark${useId().replace(/:/g, "")}`;
  const max = Math.max(...values, 1);
  const x = (i: number) => (values.length > 1 ? (w * i) / (values.length - 1) : w / 2);
  const y = (v: number) => 2 + (height - 4) * (1 - v / max);
  const line = values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  return (
    <div ref={ref} aria-hidden className="w-full" style={{ height }}>
      {w > 0 && values.length > 1 && (
        <svg width={w} height={height}>
          <defs>
            <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.18} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={`${line} L${w},${height} L0,${height} Z`} fill={`url(#${gradId})`} />
          <motion.path d={line} fill="none" stroke={color} strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} />
        </svg>
      )}
    </div>
  );
}

export type TrackerTone = "good" | "warning" | "critical" | "empty";
const TRACK: Record<TrackerTone, string> = { good: "bg-good", warning: "bg-warning", critical: "bg-critical", empty: "bg-surface-3" };

/** A row of day blocks coloured by outcome (Tremor-style tracker). Every block has a tooltip. */
export function Tracker({ items, height = 32 }: { items: { key: string; tone: TrackerTone; tip: React.ReactNode }[]; height?: number }) {
  return (
    <div className="flex w-full gap-[3px]" style={{ height }}>
      {items.map((it, i) => (
        <Tip key={it.key} label={it.tip}>
          <motion.span tabIndex={0} aria-label={typeof it.tip === "string" ? it.tip : undefined}
            className={`h-full flex-1 rounded-[4px] outline-offset-1 transition-opacity hover:opacity-75 ${TRACK[it.tone]}`}
            initial={{ scaleY: 0.2, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }} transition={{ duration: 0.3, delay: i * 0.02 }} />
        </Tip>
      ))}
    </div>
  );
}

/** The same numbers as a table, for readers who prefer or need one. */
export function DataTable({ head, rows }: { head: [string, string]; rows: [string, string][] }) {
  return (
    <details className="group mt-3 text-sm">
      <summary className="cursor-pointer list-none text-xs font-medium text-muted hover:text-ink2">
        <span className="group-open:hidden">Show as table</span><span className="hidden group-open:inline">Hide table</span>
      </summary>
      <table className="mt-2 w-full overflow-hidden rounded-lg border border-ring text-left text-xs">
        <thead>
          <tr className="border-b border-ring bg-surface-2 text-muted"><th className="px-2 py-1.5 font-semibold">{head[0]}</th><th className="px-2 py-1.5 text-right font-semibold">{head[1]}</th></tr>
        </thead>
        <tbody>
          {rows.map(([a, b], i) => (
            <tr key={a + i} className="border-b border-line last:border-0 odd:bg-wash"><td className="px-2 py-1.5">{a}</td><td className="px-2 py-1.5 text-right tabular-nums">{b}</td></tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

/**
 * Several series over the same days, one line each in its own colour, with a shared crosshair tooltip
 * listing every series. A null is a day with no data yet: the line breaks there.
 */
export function MultiLineChart({ labels, series, height = 240, fmt, fmtFull = fmt }: {
  labels: string[]; series: { key: string; label: string; color: string; values: (number | null)[] }[];
  height?: number; fmt: (n: number) => string; fmtFull?: (n: number) => string;
}) {
  const [ref, w] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const ticks = niceTicks(Math.max(0, ...series.flatMap((s) => s.values.filter((v): v is number => v !== null))));
  const top = ticks[ticks.length - 1];
  const innerW = Math.max(w - PAD.left - PAD.right, 1);
  const x = (i: number) => PAD.left + (labels.length > 1 ? (innerW * i) / (labels.length - 1) : innerW / 2);
  const y = (v: number) => PAD.top + (height - PAD.top - PAD.bottom) * (1 - v / top);
  const every = Math.max(1, Math.ceil(labels.length / Math.max(2, Math.floor(innerW / 64))));
  const path = (vals: (number | null)[]) => vals.map((v, i) => (v === null ? "" : `${i && vals[i - 1] !== null ? "L" : "M"}${x(i)},${y(v)}`)).join(" ");
  const onMove = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - rect.left - PAD.left) / innerW) * (labels.length - 1));
    setHover(Math.min(labels.length - 1, Math.max(0, i)));
  };
  return (
    <div ref={ref} className="relative w-full touch-pan-y select-none" style={{ height }}>
      {w > 0 && labels.length > 0 && (
        <svg width={w} height={height} role="img" aria-label={`Daily views: ${series.map((s) => s.label).join(", ")}`} onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
          <Axes w={w} h={height} ticks={ticks} y={y} fmt={fmt} />
          {labels.map((l, i) => (i % every === 0 || i === labels.length - 1) && (i === labels.length - 1 || labels.length - 1 - i >= every * 0.6) && (
            <text key={l + i} x={x(i)} y={height - 6} textAnchor={i === labels.length - 1 ? "end" : i === 0 ? "start" : "middle"} fontSize={11} fill="var(--muted)">{l}</text>
          ))}
          {series.map((s) => (
            <motion.path key={s.key + labels.length} d={path(s.values)} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
          ))}
          {hover !== null && (
            <>
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={height - PAD.bottom} stroke="var(--ring-strong)" strokeWidth={1} />
              {series.map((s) => s.values[hover] !== null && <circle key={s.key} cx={x(hover)} cy={y(s.values[hover]!)} r={4} fill={s.color} stroke="var(--surface)" strokeWidth={2} />)}
            </>
          )}
        </svg>
      )}
      {hover !== null && w > 0 && (
        <div className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-ring bg-surface px-3 py-2 text-xs shadow-pop"
          style={{ left: Math.min(Math.max(x(hover), 96), w - 96) }}>
          <div className="text-muted">{labels[hover]}</div>
          {series.map((s) => (
            <div key={s.key} className="mt-1 flex items-center gap-2">
              <span aria-hidden className="size-2 rounded-full" style={{ background: s.color }} />
              <span className="flex-1 text-ink2">{s.label}</span>
              <span className="ml-3 font-semibold tabular-nums text-ink">{s.values[hover] === null ? "no data" : fmtFull(s.values[hover]!)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
