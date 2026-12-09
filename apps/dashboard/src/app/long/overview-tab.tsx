/* eslint-disable @next/next/no-img-element */
"use client";

import {
  CircleDollarSign, Clock, Eye, Filter, Hourglass, MousePointerClick, Octagon, Rocket, Timer, TrendingUp, Trophy, UserPlus, Sparkles, Image as ImageIcon,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { HeroStat, VerdictBadge, Waiting } from "@/components/studio-parts";
import { Badge, Card, Segmented, Why } from "@/components/ui";
import { fmtCompact, fmtDayKey, fmtNum } from "@/lib/format";
import type { Long, LongDay, LongRow } from "@/lib/long-schema";

import { clock, dayYear, hours, pct, signed, storyLabel } from "./long-fmt";
import { FunnelBars, type FunnelStep, LaunchCurve, OverTimeChart, type PublishDot, StopBars, type StopBar, YppRings } from "./overview-charts";

type Jump = (tab: string) => void;

const METRICS = {
  views: { label: "Views", get: (x: LongDay) => x.views, fmt: fmtCompact, full: (v: number) => `${fmtNum(v)} views`, color: "var(--c1)" },
  watch: { label: "Watch hours", get: (x: LongDay) => x.watchMinutes / 60, fmt: (v: number) => v.toFixed(v < 10 ? 1 : 0), full: (v: number) => `${v.toFixed(1)} hours watched`, color: "var(--c7)" },
  impressions: { label: "Impressions", get: (x: LongDay) => x.impressions, fmt: fmtCompact, full: (v: number) => `${fmtNum(v)} impressions`, color: "var(--c6)" },
  ctr: { label: "CTR", get: (x: LongDay) => (x.ctr === null ? null : x.ctr * 100), fmt: (v: number) => `${v.toFixed(v < 10 ? 1 : 0)}%`, full: (v: number) => `${v.toFixed(1)}% click-through`, color: "var(--c2)" },
  subs: { label: "Subs", get: (x: LongDay) => x.subsGained - x.subsLost, fmt: (v: number) => `${v < 0 ? "−" : ""}${fmtCompact(Math.abs(v))}`, full: (v: number) => `${signed(v)} subscribers`, color: "var(--c3)" },
} as const;
type Metric = keyof typeof METRICS;

const RANGE_WORDS: Record<Long["range"], string> = { "7": "7 days", "28": "28 days", "90": "90 days", "365": "365 days", all: "lifetime" };
const REACH_WAIT = "Impressions and click-through come from the YouTube Reporting API, about two days behind. They fill in here as soon as the reach report arrives.";

/** A relative change in %, or undefined when there is nothing to compare with. */
const rel = (now: number | null | undefined, before: number | null | undefined) =>
  now === null || now === undefined || before === null || before === undefined || before === 0 ? undefined : (now / before - 1) * 100;

export function OverviewTab({ d, onJump }: { d: Long; onJump: Jump }) {
  return (
    <>
      <Headlines d={d} />
      <Chips d={d} />
      <div className="grid gap-4 lg:grid-cols-3">
        <OverTime d={d} className="lg:col-span-2" />
        <Ypp d={d} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Spotlight d={d} className="lg:col-span-2" />
        <FunnelCard d={d} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Best d={d} onJump={onJump} className="lg:col-span-2" />
        <StopRule d={d} />
      </div>
    </>
  );
}

// ---------------- headline cards ----------------

function Headlines({ d }: { d: Long }) {
  const t = d.totals, p = d.previous;
  const daily = d.daily;
  const imp = daily.map((x) => x.impressions).filter((v): v is number => v !== null);
  const ctr = daily.map((x) => x.ctr).filter((v): v is number => v !== null);
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 2xl:grid-cols-6">
      <HeroStat label="Views" icon={Eye} value={t.views} fmt={fmtCompact} prev={p?.views} spark={daily.map((x) => x.views)}
        sub={p ? `${fmtCompact(p.views)} the period before` : `${RANGE_WORDS[d.range]}, long videos only`} />
      <HeroStat label="Watch hours" icon={Clock} value={t.watchHours} fmt={(x) => x.toFixed(x < 100 ? 1 : 0)} prev={p?.watchHours} accent="var(--c7)"
        spark={daily.map((x) => x.watchMinutes)} sub="the hours that count toward monetization" />
      <HeroStat label="Impressions" icon={ImageIcon} value={t.impressions} fmt={fmtCompact} prev={t.impressions === null ? undefined : p?.impressions} accent="var(--c6)"
        spark={imp.length > 1 ? imp : undefined} sub={t.impressions === null ? "Waiting for the reach report" : "times a thumbnail was shown"} />
      <HeroStat label="Click-through" icon={MousePointerClick} value={t.ctr} fmt={(x) => `${(x * 100).toFixed(1)}%`} delta={rel(t.ctr, p?.ctr)} accent="var(--c2)"
        spark={ctr.length > 1 ? ctr : undefined}
        sub={t.ctr === null ? "Waiting for the reach report" : d.medians.ctr !== null ? `long median ${pct(d.medians.ctr, 1)}` : "views ÷ impressions"} />
      <HeroStat label="Avg view duration" icon={Timer} value={t.avgViewSec} fmt={clock} delta={rel(t.avgViewSec, p?.avgViewSec)} accent="var(--c4)"
        spark={daily.map((x) => x.avgViewSec)} sub={`${t.avgViewPct.toFixed(0)}% of the video on average`} />
      <HeroStat label="Subscribers" icon={UserPlus} value={t.subsGained - t.subsLost} fmt={signed} delta={p && p.subsGained - p.subsLost > 0 ? rel(t.subsGained - t.subsLost, p.subsGained - p.subsLost) : undefined} accent="var(--c3)"
        spark={daily.map((x) => x.subsGained - x.subsLost)} sub={`${fmtNum(t.subsGained)} gained · ${fmtNum(t.subsLost)} lost`} />
    </div>
  );
}

// ---------------- chips ----------------

function Chips({ d }: { d: Long }) {
  const c = d.counts, t = d.totals;
  const chips: { label: string; value: string; hint: string }[] = [
    { label: "Long videos out", value: fmtNum(c.videosOut), hint: `Long videos published in the last ${RANGE_WORDS[d.range]}` },
    { label: "Views per video", value: c.medianViews === null ? "—" : fmtNum(c.medianViews), hint: "Median views of the long videos out in this range" },
    { label: "Engaged views", value: pct(c.engagedRatio), hint: "Engaged views ÷ views" },
    { label: "Likes per 1K views", value: c.likesPer1k === null ? "—" : c.likesPer1k.toFixed(c.likesPer1k < 10 ? 1 : 0), hint: "Likes for every thousand views" },
    { label: "Comments", value: fmtNum(t.comments), hint: "Comments on long videos in this range" },
    { label: "Shares", value: fmtNum(t.shares), hint: "Shares of long videos in this range" },
    { label: "Playlist adds", value: fmtNum(c.playlistAdds), hint: "Times viewers saved a long video to a playlist" },
  ];
  return (
    <ul aria-label="More numbers" className="flex flex-wrap gap-2">
      {chips.map((x) => (
        <li key={x.label} title={x.hint} className="inline-flex items-baseline gap-1.5 rounded-full border border-ring bg-surface px-3.5 py-1.5 text-[12.5px] text-ink2 shadow-xs">
          {x.label}<b className="font-semibold tabular-nums text-ink">{x.value}</b>
        </li>
      ))}
    </ul>
  );
}

// ---------------- over time ----------------

function OverTime({ d, className = "" }: { d: Long; className?: string }) {
  const [metric, setMetric] = useState<Metric>("views");
  const m = METRICS[metric];
  const values = d.daily.map(m.get);
  const prev = d.previousDaily.length === d.daily.length ? d.previousDaily.map(m.get) : [];
  const dots = useMemo(() => {
    const at = new Map(d.daily.map((x, i) => [x.day, i]));
    const out = new Map<number, PublishDot[]>();
    for (const p of d.publishDays) {
      const i = at.get(p.day);
      if (i !== undefined) out.set(i, [...(out.get(i) ?? []), p]);
    }
    return out;
  }, [d.daily, d.publishDays]);
  const empty = values.every((v) => v === null);
  const desc = "Hover a day, or focus the chart and use ←/→, to see the long videos out that day";
  return (
    <Card className={className} title="Over time" icon={TrendingUp} accent="sky" description={desc}
      action={<Segmented label="Over time metric" value={metric} onChange={setMetric} options={Object.entries(METRICS).map(([k, v]) => ({ value: k as Metric, label: v.label }))} />}>
      {empty ? (
        <Waiting icon={Hourglass} title={metric === "impressions" || metric === "ctr" ? "Waiting for the reach report" : "No days in this range yet"}>
          {metric === "impressions" || metric === "ctr" ? REACH_WAIT : "Daily totals arrive with the stats job every 3 hours, about 2 days behind YouTube."}
        </Waiting>
      ) : (
        <OverTimeChart labels={d.daily.map((x) => fmtDayKey(x.day))} values={values} prev={prev} dots={dots} fmt={m.fmt} full={m.full} color={m.color} height={290}
          ariaLabel={`Daily ${m.label.toLowerCase()} of long videos over ${RANGE_WORDS[d.range]}, with ${d.publishDays.length} publish days marked`} />
      )}
      {!empty && (
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted">
          <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-0.5 w-4 rounded-full" style={{ background: m.color }} />{RANGE_WORDS[d.range] === "lifetime" ? "Lifetime" : `Last ${RANGE_WORDS[d.range]}`}</span>
          {prev.some((v) => v !== null) && <span className="inline-flex items-center gap-1.5"><span aria-hidden className="w-4 border-t-2 border-dashed border-ring-strong" />Period before</span>}
          {dots.size > 0 && <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full border-2 border-[var(--c2)] bg-surface" />Long video out</span>}
        </div>
      )}
    </Card>
  );
}

// ---------------- monetization ----------------

function Ypp({ d }: { d: Long }) {
  const y = d.ypp;
  const eta = (at: string | null, done: boolean) => (done ? "reached" : at ? `≈ ${dayYear(at)}` : "not at this pace");
  return (
    <Card title="Road to monetization" icon={CircleDollarSign} accent="mint"
      description="YouTube Partner Program: 4,000 public watch hours in 365 days and 1,000 subscribers. Shorts-feed hours don't count."
      action={<Badge tone="warning">Estimate</Badge>}>
      {!y ? (
        <Waiting icon={Hourglass} title="The estimate needs a year of daily totals">It appears after the next stats run (every 3 hours) has the channel&apos;s daily watch time.</Waiting>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-5">
            <YppRings hours={y.watchHours} goalHours={y.goalHours} subs={y.subscribers} goalSubs={y.goalSubs} size={124} />
            <dl className="min-w-[130px] flex-1 space-y-3">
              <div>
                <dt className="flex items-center gap-1.5 text-[12px] text-muted"><span aria-hidden className="size-2.5 rounded-[3px] bg-[var(--c1)]" />Watch hours</dt>
                <dd className="mt-0.5 text-[17px] font-semibold tabular-nums tracking-tight">{fmtNum(y.watchHours)} <span className="text-[13px] font-normal text-muted">/ {fmtNum(y.goalHours)}</span></dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[12px] text-muted"><span aria-hidden className="size-2.5 rounded-[3px] bg-[var(--c3)]" />Subscribers</dt>
                <dd className="mt-0.5 text-[17px] font-semibold tabular-nums tracking-tight">
                  {y.subscribers === null ? <span className="text-[13px] font-normal text-muted">waiting for the live counter</span> : <>{fmtNum(y.subscribers)} <span className="text-[13px] font-normal text-muted">/ {fmtNum(y.goalSubs)}</span></>}
                </dd>
              </div>
            </dl>
          </div>
          <div className="rounded-[10px] bg-surface-2 px-3 py-2.5 text-[12.5px] text-ink2">
            <p>At the last 28 days&apos; pace <span className="text-muted">({hours(y.hoursPerDay)} a day{y.subsPerDay !== null ? `, ${signed(y.subsPerDay)} subs a day` : ""})</span></p>
            <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
              <dt className="text-muted">Hours</dt><dd className="font-semibold text-ink">{eta(y.etaHours, y.watchHours >= y.goalHours)}</dd>
              <dt className="text-muted">Subscribers</dt><dd className="font-semibold text-ink">{y.subscribers === null ? "—" : eta(y.etaSubs, y.subscribers >= y.goalSubs)}</dd>
            </dl>
          </div>
          <p className="text-[12px] text-muted">
            From long videos <b className="font-semibold text-ink2 tabular-nums">{fmtNum(y.longHours)} h</b> · from Shorts outside the feed <b className="font-semibold text-ink2 tabular-nums">{fmtNum(y.otherHours)} h</b>.
            {" "}YouTube&apos;s own figure is in Studio → Earn.
          </p>
        </div>
      )}
    </Card>
  );
}

// ---------------- latest video ----------------

function LengthPill({ sec, className = "" }: { sec: number; className?: string }) {
  return <span className={`absolute bottom-1.5 right-1.5 rounded-[5px] bg-[#0e1726]/85 px-1.5 py-px text-[11px] font-semibold tabular-nums text-white ${className}`}>{clock(sec)}</span>;
}

export function Poster({ row, className = "", children }: { row: Pick<LongRow, "thumbnailUrl" | "durationSec">; className?: string; children?: React.ReactNode }) {
  return (
    <div className={`relative aspect-video overflow-hidden rounded-xl border border-ring bg-surface-3 ${className}`}>
      <img src={row.thumbnailUrl} alt="" loading="lazy" className="size-full object-cover" />
      {children}
      <LengthPill sec={row.durationSec} />
    </div>
  );
}

function Spotlight({ d, className = "" }: { d: Long; className?: string }) {
  const l = d.latest;
  if (!l) {
    return (
      <Card className={className} title="Latest long video" icon={Rocket} accent="tang">
        <Waiting icon={Rocket} title="No long video is out yet">The newest long video shows here from the hour it goes public, with its launch against our typical one.</Waiting>
      </Card>
    );
  }
  const r = l.row;
  const day = Math.floor(l.ageHours / 24) + 1;
  const nums: { label: string; value: string; hint?: string }[] = [
    { label: "Views", value: fmtNum(r.views) },
    { label: "CTR", value: pct(r.ctr, 1), hint: r.ctr === null ? "Waiting for the reach report" : undefined },
    { label: "Avg view", value: r.avgViewSec === null ? "—" : clock(r.avgViewSec), hint: r.avgViewPct === null ? undefined : `${r.avgViewPct.toFixed(0)}% of the video` },
    { label: "Held 30 s", value: pct(r.hookHold), hint: "Share still watching 30 seconds in" },
  ];
  return (
    <Card className={className}>
      <div className="flex flex-wrap gap-5">
        <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-2.5">
          <div className="eyebrow text-brand-text">Latest long video · {l.ageHours < 24 ? `${Math.max(1, Math.round(l.ageHours))} h` : `day ${day}`}</div>
          <Link href={`/videos/${r.videoId}`} className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
            <Poster row={r} className="transition-shadow group-hover:shadow-lift" />
            <span className="mt-2.5 line-clamp-2 block text-[15px] font-semibold leading-snug text-ink group-hover:underline">{r.title}</span>
          </Link>
          <div className="flex flex-wrap items-center gap-1.5">
            {r.verdict && <VerdictBadge verdict={r.verdict} />}
            {r.vs48 !== null && <Badge tone={r.vs48 >= 1.1 ? "good" : r.vs48 <= 0.9 ? "critical" : "neutral"}>{r.vs48.toFixed(1)}× typical at 48 h</Badge>}
            <Badge>{storyLabel(r.story)}</Badge>
          </div>
        </div>
        <div className="flex min-w-0 flex-[1.3_1_300px] flex-col gap-3">
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {nums.map((n) => (
              <div key={n.label} title={n.hint} className="rounded-[10px] bg-surface-2 px-3 py-2.5">
                <dt className="text-[11.5px] text-muted">{n.label}</dt>
                <dd className="mt-0.5 text-[17px] font-semibold tabular-nums tracking-tight">{n.value}</dd>
              </div>
            ))}
          </dl>
          <div>
            <p className="text-[12.5px] font-medium text-ink2">Launch: total views by hour since publish, against our typical long video (dashed)</p>
            {l.launch.length > 1
              ? <div className="mt-1"><LaunchCurve launch={l.launch} typical={l.typicalLaunch} /></div>
              : <p className="pattern-empty mt-2 rounded-lg border border-dashed border-ring px-3 py-4 text-center text-[12.5px] text-ink2">The launch curve fills from the hourly counter snapshots during its first 72 hours.</p>}
          </div>
          {l.ai && (
            <p className="rounded-[10px] bg-violet-soft px-3 py-2.5 text-[12.5px] leading-relaxed text-ink2">
              <span className="mr-1 inline-flex items-center gap-1 font-semibold text-violet-text"><Sparkles aria-hidden className="size-3.5" />Auditor:</span>{l.ai.headline}
              {l.ai.next && <span className="text-muted">{/[.!?]\s*$/.test(l.ai.headline) ? " " : ". "}Next time: {l.ai.next}</span>}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

// ---------------- funnel ----------------

function FunnelCard({ d }: { d: Long }) {
  const f = d.funnel;
  const rate = (now: number | null, before: number | null, words = "") => (now === null || !before ? null : `${(now / before * 100).toFixed(now / before < 0.1 ? 1 : 0)}%${words}`);
  const clicks = f.viewsFromImpressions;
  const steps: FunnelStep[] = [
    { label: "Impressions", value: f.impressions, waiting: "Waiting for the reach report", color: "var(--c1)" },
    clicks !== null
      ? { label: "Views from impressions", value: clicks, rate: rate(clicks, f.impressions), color: "var(--c1)" }
      : { label: "Views", value: f.views, color: "var(--c1)" },
    { label: "Still watching at 30 s", value: f.held30, rate: rate(f.held30, f.views, " of views"), waiting: "after the retention report", color: "var(--c7)" },
    { label: "Reached the end", value: f.reachedEnd, rate: rate(f.reachedEnd, f.held30 ?? f.views), waiting: "after the retention report", color: "var(--c6)" },
    { label: "Subscribed", value: f.subscribed, rate: rate(f.subscribed, f.views, " of views"), color: "var(--c3)" },
  ];
  return (
    <Card title="From impression to subscriber" icon={Filter} accent="grape" description={`Each step against the one before · ${RANGE_WORDS[d.range]}`}>
      {f.views === 0 && f.impressions === null
        ? <Waiting icon={Filter} title="No views in this range yet">The funnel fills in once a long video gets its first views.</Waiting>
        : <>
          <FunnelBars steps={steps} />
          <Why className="mt-4" label="How to read it">
            <p>Bars are on a log scale: impressions run about a hundred times the views, so a straight scale would leave every later step a sliver.</p>
            {f.impressions === null && <p>{REACH_WAIT}</p>}
          </Why>
        </>}
    </Card>
  );
}

// ---------------- best videos ----------------

function Best({ d, onJump, className = "" }: { d: Long; onJump: Jump; className?: string }) {
  return (
    <Card className={className} title="Best long videos in this range" icon={Trophy} accent="sun"
      action={<button type="button" onClick={() => onJump("videos")} className="shrink-0 rounded-md px-2 py-1 text-[13px] font-medium text-brand-text hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">All long videos →</button>}>
      {d.top.length === 0 ? (
        <Waiting icon={Trophy} title="No long video had views in this range">Pick a longer range, or check back after the next long video goes out.</Waiting>
      ) : (
        <ol className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {d.top.slice(0, 4).map((r, i) => (
            <li key={r.videoId} className="min-w-0">
              <Link href={`/videos/${r.videoId}`} className="group flex flex-col gap-1.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                <Poster row={r} className="transition-shadow group-hover:shadow-lift">
                  <span className={`absolute left-1.5 top-1.5 rounded-md px-1.5 py-px text-[11.5px] font-semibold ${i === 0 ? "bg-primary text-white" : "bg-surface text-ink"}`}>#{i + 1}</span>
                </Poster>
                <span className="line-clamp-2 text-[13px] font-semibold leading-snug text-ink group-hover:underline">{r.title}</span>
                <span className="text-[12px] tabular-nums text-ink2">
                  {fmtCompact(r.viewsRange)} views · {r.ctr === null ? "CTR —" : `${pct(r.ctr, 1)} CTR`} · {r.avgViewSec === null ? "—" : clock(r.avgViewSec)}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

// ---------------- stop rule ----------------

const STOP_NOTE = { safe: "bg-good-soft text-good-text", at_risk: "bg-warning-soft text-warning-text", paused: "bg-critical-soft text-critical-text", off: "bg-surface-3 text-ink2" } as const;
const STOP_WORD = { safe: "Safe", at_risk: "At risk", paused: "Paused", off: "Off" } as const;

function StopRule({ d }: { d: Long }) {
  const s = d.stopRule;
  if (!s) {
    return (
      <Card title="Long stop rule" icon={Octagon} accent="red">
        <Waiting icon={Octagon} title="No long stop rule on this channel">The channel&apos;s research/formats.json has no longStop, so long videos are never paused for low views.</Waiting>
      </Card>
    );
  }
  const now = Date.now();
  const bars: StopBar[] = s.videos.slice(0, s.first).map((v) => {
    const age = Math.max(1, Math.floor((now - Date.parse(v.publishAt)) / 86_400_000) + 1);
    const judged = v.judged && v.views7 !== null;
    return {
      key: v.videoId, label: v.title, href: `/videos/${v.videoId}`,
      value: judged ? v.views7 : v.views,
      text: judged ? fmtNum(v.views7!) : `day ${Math.min(age, s.days)}`,
      tone: judged ? (v.views7! >= s.minViews7d ? "good" : s.status === "paused" ? "critical" : "warning") : "pending",
    };
  });
  for (let i = bars.length; i < s.first; i++) bars.push({ key: `open${i}`, label: "Not out yet", value: null, text: "—", tone: "pending" });
  return (
    <Card title="Long stop rule" icon={Octagon} accent="red"
      description={`First ${s.first} long videos since ${fmtDayKey(s.since)}: all under ${fmtNum(s.minViews7d)} views at ${s.days} days pauses long videos`}
      action={s.override ? <Badge tone="violet">Override on</Badge> : undefined}>
      <StopBars bars={bars} min={s.minViews7d}
        renderLabel={(b) => (b.href ? <Link href={b.href} className="hover:text-ink hover:underline">{b.label}</Link> : <span className="text-muted">{b.label}</span>)} />
      <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-muted"><span aria-hidden className="h-3 w-0.5 rounded-full bg-ink" />the {fmtNum(s.minViews7d)}-view line · grey bars are still inside their first {s.days} days</p>
      <p role="status" className={`mt-3 rounded-[10px] px-3 py-2 text-[12.5px] font-medium ${STOP_NOTE[s.status]}`}>
        <b className="font-semibold">{STOP_WORD[s.status]}:</b> {s.note}
      </p>
    </Card>
  );
}
