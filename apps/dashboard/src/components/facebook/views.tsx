"use client";

import { Eye } from "lucide-react";
import { useState } from "react";

import { MultiLineChart, niceTicks } from "@/components/charts";
import { isOpen } from "@/components/facebook/range";
import { Tooltip, useWidth } from "@/components/studio-charts";
import { Card, Segmented } from "@/components/ui";
import { type FbViews, runningTotal, viewsTotal } from "@/lib/facebook";
import { fmtCompact, fmtDayKey, fmtNum } from "@/lib/format";

/*
 * Page views so far (owner, 2026-12-30): per day, per month and the running total, of one Page or of all of them. Always
 * Facebook's own count (lib/facebook.ts FbViews), never Reel plays, so a day reads the same on every page.
 */

export type PageViews = { key: string; label: string; color: string; views: FbViews };
type Mode = "day" | "month" | "total";

const monthName = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", month: "short", year: "numeric" });
const fmtMonth = (month: string) => monthName.format(new Date(`${month}-01T00:00:00Z`));
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const Dot = ({ color }: { color: string }) => <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: color }} />;

/** One bar a month, each Page a piece of it, the month's total on top. */
function MonthBars({ pages, months, open, height = 240 }: { pages: PageViews[]; months: string[]; open: (month: string) => boolean; height?: number }) {
  const [ref, w] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const bars = months.map((month) => {
    const parts = pages.map((p) => ({ ...p, value: p.views.months.find((m) => m.month === month)?.views ?? 0 }));
    return { month, parts, total: add(parts.map((p) => p.value)) };
  });
  const ticks = niceTicks(Math.max(0, ...bars.map((b) => b.total))), top = ticks.at(-1)!;
  const pad = { l: 44, r: 8, t: 22, b: 26 }, plot = height - pad.t - pad.b, band = Math.max(1, w - pad.l - pad.r) / Math.max(1, bars.length);
  const bw = Math.min(72, band * 0.6), x = (i: number) => pad.l + band * (i + 0.5), y = (v: number) => pad.t + plot * (1 - v / top);
  const every = Math.max(1, Math.ceil(64 / band)), h = hover === null ? undefined : bars[hover];
  return (
    <div ref={ref} className="relative w-full touch-pan-y select-none" style={{ height }}>
      {w > 0 && (
        <svg width={w} height={height} role="img" aria-label={`Page views per month: ${bars.map((b) => `${fmtMonth(b.month)} ${fmtNum(b.total)}`).join(", ")}`} onPointerLeave={() => setHover(null)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke={t ? "var(--line)" : "var(--axis)"} strokeDasharray={t ? "3 4" : undefined} />
              <text x={pad.l - 10} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="var(--muted)">{fmtCompact(t)}</text>
            </g>
          ))}
          {bars.map((b, i) => {
            let below = 0;
            return (
              <g key={b.month} onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)}>
                <rect x={x(i) - band / 2} y={pad.t} width={band} height={plot} fill={hover === i ? "var(--wash)" : "transparent"} />
                {b.parts.map((p) => {
                  const from = below;
                  below += p.value;
                  // the surface-coloured edge keeps neighbouring pieces apart
                  return p.value > 0 && <rect key={p.key} x={x(i) - bw / 2} y={y(below)} width={bw} height={y(from) - y(below)} fill={p.color} stroke="var(--surface)" strokeWidth={pages.length > 1 ? 1 : 0} />;
                })}
                {band > 44 && <text x={x(i)} y={y(b.total) - 7} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="var(--ink)">{fmtCompact(b.total)}</text>}
                {(bars.length - 1 - i) % every === 0 && <text x={x(i)} y={height - 6} textAnchor="middle" fontSize={11} fill="var(--muted)">{fmtMonth(b.month)}{open(b.month) && band > 110 ? " so far" : ""}</text>}
              </g>
            );
          })}
        </svg>
      )}
      {h && w > 0 && (
        <Tooltip x={x(hover!)} y={y(h.total)} width={w}>
          <div className="whitespace-nowrap text-muted">{fmtMonth(h.month)}{open(h.month) ? " so far" : ""}</div>
          <div className="mt-0.5 whitespace-nowrap font-semibold tabular-nums text-ink">{fmtNum(h.total)} views</div>
          {pages.length > 1 && h.parts.map((p) => (
            <div key={p.key} className="mt-1 flex items-center gap-2 whitespace-nowrap"><Dot color={p.color} /><span className="flex-1 text-ink2">{p.label}</span><span className="ml-3 tabular-nums">{fmtNum(p.value)}</span></div>
          ))}
        </Tooltip>
      )}
    </div>
  );
}

/** `daily`: with the per-day lines too, first (Analytics draws its own days above this card). */
export function ViewsSoFar({ pages, daily = false }: { pages: PageViews[]; daily?: boolean }) {
  const [mode, setMode] = useState<Mode>(daily ? "day" : "total");
  const read = pages.filter((p) => p.views.months.length);
  const days = [...new Set(read.flatMap((p) => p.views.days.map((d) => d.day)))].sort();
  const months = [...new Set(read.flatMap((p) => p.views.months.map((m) => m.month)))].sort();
  const total = add(read.map((p) => viewsTotal(p.views) ?? 0)), since = read.map((p) => p.views.months[0]!.from).sort()[0];
  const running = read.map((p) => ({ key: p.key, label: p.label, color: p.color, values: runningTotal(p.views, days) }));
  const series = mode === "day"
    ? read.map((p) => { const by = new Map(p.views.days.map((d) => [d.day, d.views])); return { key: p.key, label: p.label, color: p.color, values: days.map((d) => by.get(d) ?? null) }; })
    : read.length > 1 ? [{ key: "_all", label: "All Pages", color: "var(--ink)", values: days.map((_, i) => add(running.map((s) => s.values[i] ?? 0))) }, ...running] : running;
  const last = days.at(-1), openMonth = (month: string) => last !== undefined && month === last.slice(0, 7);
  const options = [...(daily ? [{ value: "day" as const, label: "Per day" }] : []), { value: "month" as const, label: "Per month" }, { value: "total" as const, label: "Total so far" }];
  return (
    <Card title={daily ? "Page views" : "Page views so far"} icon={Eye} accent="lime" action={<Segmented label="Page views" value={mode} onChange={setMode} options={options} />}
      description="Everything on the Page, as Facebook counts it, on its US Pacific days. The newest days can still grow.">
      {!read.length ? <p className="text-[13px] text-muted">Views show after Facebook&apos;s first daily reading.</p> : (
        <>
          <p className="mb-4 flex flex-wrap items-baseline gap-x-2">
            <span className="text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums">{fmtNum(total)}</span>
            <span className="text-[12.5px] text-muted">views so far, since {fmtDayKey(since!)}</span>
          </p>
          {mode === "month" ? <MonthBars pages={read} months={months} open={openMonth} />
            : days.length < 2 ? <p className="text-[13px] text-muted">The line starts after two days of numbers.</p>
              : <MultiLineChart height={240} labels={days.map((d) => (isOpen(d) ? `${fmtDayKey(d)} so far` : fmtDayKey(d)))} series={series} fmt={fmtCompact} fmtFull={(v) => `${fmtNum(v)} views`} />}
          {read.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px] text-ink2">
              {mode === "total" && <span className="flex items-center gap-1.5"><Dot color="var(--ink)" />All Pages</span>}
              {read.map((p) => <span key={p.key} className="flex items-center gap-1.5"><Dot color={p.color} />{p.label}{mode !== "day" && <span className="tabular-nums text-muted">{fmtCompact(viewsTotal(p.views) ?? 0)} so far</span>}</span>)}
            </div>
          )}
        </>
      )}
    </Card>
  );
}
