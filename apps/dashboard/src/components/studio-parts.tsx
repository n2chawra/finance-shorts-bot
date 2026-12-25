/* eslint-disable @next/next/no-img-element */
"use client";

import { AlertTriangle, Sparkles, ThumbsDown, ThumbsUp, Minus, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import { Sparkline } from "@/components/charts";
import { type Accent, Delta, IconTile, Num, tabClass } from "@/components/ui";
import { fmtCompact, fmtDate, fmtRelative } from "@/lib/format";
import type { AiVideo } from "@/lib/studio-schema";
import { onTabListKeyDown, tabIndexFor } from "@/lib/tab-keys";

// ---------------- tabs ----------------

export function Tabs<T extends string>({ value, onChange, tabs }: { value: T; onChange: (v: T) => void; tabs: { value: T; label: string; icon: LucideIcon }[] }) {
  return (
    <div role="tablist" aria-label="Analytics sections" onKeyDown={onTabListKeyDown} className="no-scrollbar scroll-fade-x -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1.5 md:mx-0 md:px-0">
      {tabs.map((t) => {
        const on = t.value === value;
        return (
          <button key={t.value} role="tab" aria-selected={on} tabIndex={tabIndexFor(on)} type="button" onClick={() => onChange(t.value)} data-state={on ? "active" : "inactive"} className={tabClass}>
            <t.icon aria-hidden className={`size-4 ${on ? "text-brand" : ""}`} />{t.label}
          </button>
        );
      })}
    </div>
  );
}

// ---------------- hero ----------------

/** Past this, a percentage stops meaning anything (the previous period was near zero): show the absolute change. */
const MAX_PCT = 500;
const PILL = { good: "bg-good-soft text-good-text", critical: "bg-critical-soft text-critical-text", neutral: "bg-surface-3 text-ink2", brand: "bg-brand-soft text-brand-text" } as const;

/**
 * The change badge for a KPI. With `now` and `prev` it decides itself: "New" when the previous
 * period had nothing, the absolute change ("+17.8K") when the percentage would be silly (> +500%
 * or a previous value too small to compare), else the percentage. With only `delta` it caps big
 * rises as "×N". `neutral` always shows the absolute change, in grey: for a value where neither way is better.
 */
function KpiDelta({ delta, now, prev, fmt, upIsGood = true, neutral }: { delta?: number | null; now?: number | null; prev?: number | null; fmt?: (n: number) => string; upIsGood?: boolean; neutral?: boolean }) {
  const pill = (tone: keyof typeof PILL, text: string, title?: string) => (
    <span title={title} className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums ${PILL[tone]}`}>{text}</span>
  );
  if (now !== undefined && now !== null && prev !== undefined) {
    const diff = now - (prev ?? 0);
    // a change too small to show ("0.0 pts") is no change: no sign and no colour, never "−0.0"
    const shown = (d: number) => (fmt ?? fmtCompact)(Math.abs(d));
    const zero = (d: number) => !/[1-9]/.test(shown(d));
    const tone = (d: number): keyof typeof PILL => (zero(d) ? "neutral" : d > 0 === upIsGood ? "good" : "critical");
    const abs = (d: number) => `${zero(d) ? "" : d > 0 ? "+" : "−"}${shown(d)}`;
    if (neutral) return pill("neutral", abs(diff), `${abs(diff)} against the previous period`);
    if (prev === null || prev <= 0) {
      if (now > 0 && (prev === null || prev === 0)) return pill("brand", "New", "Nothing in the previous period");
      return diff === 0 ? null : pill(tone(diff), abs(diff), `${abs(diff)} against the previous period`);
    }
    const p = (diff / prev) * 100;
    if (p > MAX_PCT || prev < 5) return pill(tone(diff), abs(diff), `${abs(diff)} against the previous period (${fmtCompact(prev)} before)`);
    return <Delta value={p} upIsGood={upIsGood} />;
  }
  if (delta === undefined || delta === null) return null;
  if (delta > MAX_PCT) return pill(upIsGood ? "good" : "critical", `${(1 + delta / 100).toFixed(0)}×`, `+${delta.toFixed(0)}% against the previous period`);
  return <Delta value={delta} upIsGood={upIsGood} />;
}

const EASE = [0.16, 1, 0.3, 1] as const;

/** The chart colours map onto the flat fills. */
const FILL: Record<string, Accent> = { "var(--c1)": "sky", "var(--c3)": "mint", "var(--c7)": "grape", "var(--c6)": "lime", "var(--c2)": "tang", "var(--c4)": "sun", "var(--c5)": "pink" };

/** A big number with its change and a trend line along the bottom. */
export function HeroStat({ label, value, fmt, prev, deltaFmt = fmt, spark, sub, icon: Icon, accent = "var(--c1)" }: {
  label: string; value: number | null; fmt: (n: number) => string;
  /** the previous period's value; leave out when there is nothing to compare with */
  prev?: number | null;
  /** how a change is written when it isn't a percentage; without a sign of its own */
  deltaFmt?: (n: number) => string;
  spark?: number[]; sub?: React.ReactNode; icon: LucideIcon; accent?: string;
}) {
  // the trend line starts at zero, so days that lost more than they won lift the rest
  const low = Math.min(0, ...(spark ?? []));
  return (
    <motion.div variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.32, ease: EASE }}
      className="panel relative min-w-0 overflow-hidden bg-surface p-4 sm:p-5">
      {spark && spark.length > 1 && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0"><Sparkline values={spark.map((v) => v - low)} height={44} color={accent} /></div>
      )}
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-[13px] font-medium text-ink2"><IconTile icon={Icon} accent={FILL[accent] ?? "sky"} size="sm" />{label}</span>
          {prev !== undefined && <KpiDelta now={value} prev={prev} fmt={deltaFmt} />}
        </div>
        <div className="mt-3.5 text-[26px] font-semibold leading-none tracking-[-0.03em] sm:text-[30px] md:text-[32px]">
          {value === null ? <span className="text-muted">—</span> : <Num value={value} fmt={fmt} />}
        </div>
        {sub && <div className="mt-2 text-[12.5px] text-muted">{sub}</div>}
        <div className="h-10" />
      </div>
    </motion.div>
  );
}

/** A small number row under the hero: label, value, change. */
export function MiniStat({ label, value, delta, now, prev, fmt, upIsGood = true, neutral, hint }: {
  label: string; value: React.ReactNode; delta?: number | null;
  /** the raw value now and in the previous period: the badge then shows "New" or the absolute change when a percentage would be silly */
  now?: number | null; prev?: number | null; fmt?: (n: number) => string;
  upIsGood?: boolean; neutral?: boolean; hint?: string;
}) {
  return (
    <div className="panel min-w-0 bg-surface px-4 py-3.5" title={hint}>
      <div className="truncate text-[12px] text-muted">{label}</div>
      <div className="mt-1.5 flex items-baseline justify-between gap-2">
        <span className="truncate text-[18px] font-semibold tabular-nums tracking-tight">{value}</span>
        {prev !== undefined ? <KpiDelta now={now} prev={prev} fmt={fmt} upIsGood={upIsGood} neutral={neutral} /> : delta !== undefined && <KpiDelta delta={delta} upIsGood={upIsGood} />}
      </div>
    </div>
  );
}

// ---------------- AI ----------------

const VERDICT = {
  hit: { label: "Hit", icon: ThumbsUp, cls: "bg-tint-green" },
  okay: { label: "Okay", icon: Minus, cls: "bg-tint-amber" },
  miss: { label: "Miss", icon: ThumbsDown, cls: "bg-tint-red" },
} as const;

export function VerdictBadge({ verdict, size = "sm" }: { verdict: "hit" | "okay" | "miss"; size?: "sm" | "lg" }) {
  const v = VERDICT[verdict];
  return (
    <span className={`inline-flex items-center gap-1 border border-ring font-semibold text-ink ${v.cls} ${size === "lg" ? "px-3 py-1 text-sm" : "px-1.5 py-px text-[11px]"} rounded-lg`}>
      <v.icon aria-hidden className={size === "lg" ? "size-4" : "size-3"} />{v.label}
    </span>
  );
}

export function AiTag({ at }: { at?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-violet-soft px-2 py-0.5 text-[11px] font-medium text-violet-text">
      <Sparkles aria-hidden className="size-3" />AI analysis{at ? <span className="font-normal opacity-80"> · {fmtRelative(at)}</span> : null}
    </span>
  );
}

type Ev = { text: string; tab: string | null };
function EvidenceList({ items, onJump, tone }: { items: Ev[]; onJump?: (tab: string) => void; tone: "good" | "critical" | "info" }) {
  const dot = tone === "good" ? "bg-tint-green" : tone === "critical" ? "bg-tint-red" : "bg-tint-blue";
  return (
    <ul className="space-y-2">
      {items.map((e, i) => (
        <li key={i} className="flex gap-2 text-[13px] font-medium leading-snug text-ink">
          <span aria-hidden className={`mt-1 size-2.5 shrink-0 border border-ring ${dot} rounded-lg`} />
          <span className="min-w-0">
            {e.text}
            {e.tab && onJump && <button type="button" onClick={() => onJump(e.tab!)} className="ml-1.5 bg-surface px-1.5 text-[11px] font-semibold text-ink hover:bg-tint-brand rounded-md">see chart →</button>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** AI text older than this is flagged stale: the auditor writes nightly, so two days means it missed runs. */
const STALE_MS = 2 * 86_400_000;
const isStale = (at?: string) => !!at && Date.now() - Date.parse(at) > STALE_MS;

function StaleBadge({ at }: { at?: string }) {
  if (!isStale(at)) return null;
  const days = Math.floor((Date.now() - Date.parse(at!)) / 86_400_000);
  return (
    <span title={`Written ${days} days ago; the nightly auditor normally rewrites it every night`} className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning-text">
      <AlertTriangle aria-hidden className="size-3" />Stale · {days} d
    </span>
  );
}

/** One video's verdict: badge, headline, why (with numbers), what viewers said, what to change. */
export function AiVideoCard({ ai, title, thumbnailUrl, href }: { ai: AiVideo; title?: string; thumbnailUrl?: string; href?: string }) {
  const body = (
    <>
      <div className="flex items-start gap-3">
        {thumbnailUrl && <img src={thumbnailUrl} alt="" className="h-16 w-9 shrink-0 border border-ring object-cover rounded-lg" loading="lazy" />}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><VerdictBadge verdict={ai.verdict} /><AiTag at={ai.writtenAt} /><StaleBadge at={ai.writtenAt} /></div>
          {title && <div className="mt-1 truncate text-xs text-muted">{title}</div>}
          <p className="mt-1.5 text-[14.5px] font-semibold leading-snug">{ai.headline}</p>
        </div>
      </div>
      {ai.why.length > 0 && <div className="mt-3"><EvidenceList items={ai.why} tone={ai.verdict === "miss" ? "critical" : ai.verdict === "hit" ? "good" : "info"} /></div>}
      {ai.viewersSaid.length > 0 && (
        <div className="mt-3 border border-dashed border-ring bg-wash p-2.5 text-xs font-medium text-ink2"><span className="font-semibold text-ink">Viewers said: </span>{ai.viewersSaid.join(" · ")}</div>
      )}
      {ai.next && <p className="mt-3 text-[13px]"><span className="font-semibold text-ink font-semibold">Next time: </span>{ai.next}</p>}
    </>
  );
  const cls = "panel block bg-surface p-4";
  return href ? <Link href={href} className={`${cls} hover-raise`}>{body}</Link> : <div className={cls}>{body}</div>;
}

/** Placeholder while a part of the data hasn't arrived: says when it will. */
export function Waiting({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <div className="pattern-empty flex flex-col items-center justify-center border border-dashed border-ring px-6 py-10 text-center">
      <span className="panel-sm grid size-12 place-items-center bg-tint-amber text-ink"><Icon aria-hidden className="size-5" /></span>
      <p className="mt-3.5 text-[14px] font-semibold">{title}</p>
      <p className="mt-1.5 max-w-sm text-[13px] font-medium text-ink2">{children}</p>
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}

export { fmtDate };
