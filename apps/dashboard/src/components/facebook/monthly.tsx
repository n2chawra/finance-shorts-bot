"use client";

import { CalendarDays, ChartColumn } from "lucide-react";
import { useState } from "react";

import { niceTicks } from "@/components/charts";
import { MONTH_DAYS, monthlyViews, type MonthViews } from "@/components/facebook/range";
import { Tooltip, useWidth } from "@/components/studio-charts";
import { Card, Num } from "@/components/ui";
import type { FbPulse } from "@/lib/facebook";
import { fmtCompact, fmtNum } from "@/lib/format";

/*
 * Views by month (owner, 2027-01-02): this month's average a day, what 30 days at that pace come to, and the views so far; then
 * every month's total and average a day. The two are drawn apart: on one scale the average would be a flat line.
 */

const long = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", month: "long", year: "numeric" });
const short = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", month: "short", year: "2-digit" });
const named = (f: Intl.DateTimeFormat, month: string) => f.format(new Date(`${month}-01T00:00:00Z`));
const plural = (n: number) => `${n} full day${n === 1 ? "" : "s"}`;

type Bar = { month: string; value: number | null; /** still running */ open: boolean; /** where the running month is heading */ estimate?: number | null };

/** One bar a month with its number on top; the running month is lighter, its estimate a dashed outline. */
function Bars({ title, bars, color, unit, hover, onHover, height = 200 }: {
  title: string; bars: Bar[]; color: string; unit: string; hover: string | null; onHover: (month: string | null) => void; height?: number;
}) {
  const [ref, w] = useWidth();
  const ticks = niceTicks(Math.max(0, ...bars.map((b) => Math.max(b.value ?? 0, b.estimate ?? 0)))), top = ticks.at(-1)!;
  const pad = { l: 46, r: 4, t: 22, b: 24 }, plot = height - pad.t - pad.b, band = Math.max(1, w - pad.l - pad.r) / bars.length;
  const bw = Math.min(44, band * 0.56), x = (i: number) => pad.l + band * (i + 0.5), y = (v: number) => pad.t + plot * (1 - v / top);
  const every = Math.max(1, Math.ceil(48 / band)), at = bars.findIndex((b) => b.month === hover), h = bars[at];
  /** a bar with a rounded top, flat on the baseline */
  const shape = (i: number, v: number) => {
    const r = Math.min(5, y(0) - y(v)), l = x(i) - bw / 2;
    return `M${l},${y(0)} V${y(v) + r} Q${l},${y(v)} ${l + r},${y(v)} H${l + bw - r} Q${l + bw},${y(v)} ${l + bw},${y(v) + r} V${y(0)} Z`;
  };
  return (
    <div className="min-w-0">
      <h3 className="mb-1 flex items-center gap-2 text-[12.5px] font-medium text-ink2"><span aria-hidden className="size-2 rounded-full" style={{ background: color }} />{title}</h3>
      <div ref={ref} className="relative w-full touch-pan-y select-none" style={{ height }}>
        {w > 0 && (
          <svg width={w} height={height} role="img" onPointerLeave={() => onHover(null)}
            aria-label={`${title}: ${bars.map((b) => `${named(long, b.month)}${b.open ? " so far" : ""} ${b.value === null ? "not known yet" : fmtNum(b.value)}`).join(", ")}`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke={t ? "var(--line)" : "var(--axis)"} strokeDasharray={t ? "3 4" : undefined} />
                <text x={pad.l - 10} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="var(--muted)">{fmtCompact(t)}</text>
              </g>
            ))}
            {bars.map((b, i) => {
              const ghost = b.estimate != null && b.estimate > (b.value ?? 0) ? b.estimate : null;
              return (
                <g key={b.month} onPointerEnter={() => onHover(b.month)} onPointerDown={() => onHover(b.month)}>
                  <rect x={x(i) - band / 2} y={pad.t} width={band} height={plot} rx={6} fill={hover === b.month ? "var(--wash-2)" : "transparent"} />
                  {ghost !== null && <path d={shape(i, ghost)} fill={color} fillOpacity={0.07} stroke={color} strokeOpacity={0.6} strokeDasharray="4 3" />}
                  {b.value !== null && b.value > 0 && <path d={shape(i, b.value)} fill={color} fillOpacity={b.open && ghost === null ? 0.55 : 1} />}
                  {band > 40 && b.value !== null && <text x={x(i)} y={y(b.value) - 7} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="var(--ink)">{fmtCompact(b.value)}</text>}
                  {(bars.length - 1 - i) % every === 0 && <text x={x(i)} y={height - 5} textAnchor="middle" fontSize={11} fill="var(--muted)">{named(short, b.month)}</text>}
                </g>
              );
            })}
          </svg>
        )}
        {h && w > 0 && (
          <Tooltip x={x(at)} y={y(Math.max(h.value ?? 0, h.estimate ?? 0))} width={w}>
            <div className="whitespace-nowrap text-muted">{named(long, h.month)}{h.open ? " so far" : ""}</div>
            <div className="mt-0.5 whitespace-nowrap font-semibold tabular-nums text-ink">{h.value === null ? "No full day yet" : `${fmtNum(h.value)} ${unit}`}</div>
            {h.estimate != null && <div className="mt-0.5 whitespace-nowrap tabular-nums text-ink2">Estimate {fmtNum(h.estimate)}</div>}
          </Tooltip>
        )}
      </div>
    </div>
  );
}

function Figure({ label, value, sub, testid }: { label: string; value: number | null; sub: string; testid: string }) {
  return (
    <div data-testid={testid} className="min-w-0 py-4 first:pt-0 last:pb-0">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-medium text-ink2">{label}</span>
        <span className="text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums">{value === null ? <span className="text-muted">—</span> : <Num value={value} fmt={fmtCompact} />}</span>
      </div>
      <p className="mt-1.5 text-[12.5px] leading-snug text-muted">{sub}</p>
    </div>
  );
}

export function MonthlyViews({ data }: { data: FbPulse }) {
  const [hover, setHover] = useState<string | null>(null);
  if (!data.months.length) return null;
  const { past, current: c } = monthlyViews(data), name = named(long, c.month).split(" ")[0];
  const share = c.estimate ? Math.min(100, (c.total / c.estimate) * 100) : 0;
  const months: (MonthViews & { open: boolean })[] = [...past.map((m) => ({ ...m, open: false })), { ...c, perDay: c.borrowed ? null : c.perDay, open: true }];
  return (
    <div data-testid="monthly-views" className="mt-3 grid gap-3 sm:mt-4 sm:gap-4 xl:grid-cols-12">
      <Card title={named(long, c.month)} icon={CalendarDays} accent="sky" className="xl:col-span-4" description="Facebook Page views this month">
        <div className="divide-y divide-line">
          <Figure testid="month-average" label="Average a day" value={c.perDay} sub={c.perDay === null ? "Shows after the first full day" : c.borrowed ? `Pace of the last ${plural(c.days)}, until ${name} has a full day` : `Over ${plural(c.days)} of ${name}`} />
          <Figure testid="month-estimate" label="Estimated month" value={c.estimate} sub={`Average a day × ${MONTH_DAYS} days`} />
          <Figure testid="month-total" label="Actual so far" value={c.total} sub={c.estimate ? `${share < 1 && c.total > 0 ? "Under 1" : Math.round(share)}% of the estimate, today included` : "Today included"} />
        </div>
        <div aria-hidden className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-3"><div className="h-full rounded-full bg-[var(--c1)] transition-[width] duration-700" style={{ width: `${share}%` }} /></div>
      </Card>
      <Card title="Views by month" icon={ChartColumn} accent="grape" className="xl:col-span-8" description={`Each month's total and its average a day. Dashed: where ${name} is heading over ${MONTH_DAYS} days.`}>
        <div className="grid gap-6 sm:grid-cols-2">
          <Bars title="Total views" unit="views" color="var(--c1)" hover={hover} onHover={setHover} bars={months.map((m) => ({ month: m.month, value: m.total, open: m.open, estimate: m.open ? c.estimate : null }))} />
          <Bars title="Average a day" unit="views a day" color="var(--c7)" hover={hover} onHover={setHover} bars={months.map((m) => ({ month: m.month, value: m.perDay, open: m.open }))} />
        </div>
      </Card>
    </div>
  );
}
