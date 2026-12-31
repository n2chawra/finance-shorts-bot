"use client";

import { ArrowRight, Bot, Clapperboard, Layers, Lightbulb, Rocket, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Tracker, type TrackerTone } from "@/components/charts";
import { PagePulse } from "@/components/facebook/pulse";
import { type Accent, Badge, Card, Empty, ErrorNote, IconTile, Loading, Meter, Num, PageHeader, Stagger, Stat, Thumb, type Tone, VideoLink } from "@/components/ui";
import { animTone, fmtAnim, storyTone } from "@/lib/animation";
import { fmtDateTime, fmtDayKey, fmtRelative, istDay } from "@/lib/format";
import { lastNight } from "@/lib/last-night";
import { useAgents, useOverview, useRuns, useSettings } from "@/lib/queries";
import { AGENTS, type Run } from "@/lib/schemas";

/** Shorts the routine makes a day before settings load (the setting `dailyVideoTarget`: 3). */
const DEFAULT_TARGET = 3;
const DAY_MS = 86_400_000;

const MODES: Record<string, { label: string; tone: Tone }> = {
  video: { label: "Making videos", tone: "good" },
  template_work: { label: "Template work", tone: "info" },
  idle: { label: "Idle", tone: "neutral" },
  paused: { label: "Paused", tone: "warning" },
};

/** Each agent's colour on the "last night" board (the same as on the Agents page). */
const AGENT_ACCENT: Record<string, Accent> = {
  auditor: "sky", research: "grape", improver: "lime", dashboard: "pink", scout: "sun", studio: "tang", monthly: "mint", reviewer: "mint",
};

/** "02 : 14 : 09" until `iso`, ticking every second, each unit in its own tile. */
function Countdown({ iso }: { iso: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const s = Math.max(0, Math.floor((Date.parse(iso) - now) / 1000));
  if (s === 0) return <span className="text-3xl font-semibold tracking-tight">Due now</span>;
  const pad = (n: number) => String(n).padStart(2, "0");
  const parts: [string, string][] = [
    ...(s >= 86400 ? [[String(Math.floor(s / 86400)), "days"] as [string, string]] : []),
    [pad(Math.floor((s % 86400) / 3600)), "hours"], [pad(Math.floor((s % 3600) / 60)), "minutes"], [pad(s % 60), "seconds"],
  ];
  return (
    <span className="flex items-start gap-2">
      {parts.map(([v, unit], i) => (
        <span key={unit} className="flex items-start gap-2">
          {i > 0 && <span aria-hidden className="pt-2 text-2xl font-light text-muted md:pt-3 md:text-3xl">:</span>}
          <span className="flex flex-col items-center">
            <span className="min-w-[64px] rounded-xl border border-ring bg-surface px-2.5 py-2 text-center text-[32px] font-semibold leading-none tracking-[-0.03em] tabular-nums shadow-xs md:min-w-[78px] md:text-[42px]">{v}</span>
            <span className="mt-1.5 text-[11px] text-muted">{unit}</span>
          </span>
        </span>
      ))}
    </span>
  );
}

/** "Good morning" by the hour in IST. */
function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false }).format(new Date()));
  return h < 5 ? "Working late" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

/** Shipped and failed Short runs per IST day, for the last `n` days (long videos have their own weekly target). */
function dailyOutput(runs: Run[] | undefined, n: number, target = DEFAULT_TARGET) {
  const today = istDay(new Date());
  return Array.from({ length: n }, (_, i) => {
    const day = istDay(new Date(Date.now() - (n - 1 - i) * DAY_MS));
    const mine = (runs ?? []).filter((r) => r.kind === "video" && r.format !== "long" && istDay(r.startedAt) === day);
    const shipped = mine.filter((r) => r.status === "ok").length;
    const failed = mine.length - shipped;
    // a channel with Shorts off (target 0) never "met" a target it doesn't have
    const tone: TrackerTone = target > 0 && shipped >= target ? "good" : shipped > 0 ? "warning" : mine.length ? "critical" : "empty";
    return { day, shipped, failed, tone, isToday: day === today };
  });
}

const More = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[12.5px] font-medium text-ink2 transition-colors hover:bg-surface-3 hover:text-ink">{children}<ArrowRight aria-hidden className="size-3.5" /></Link>
);

export default function OverviewPage() {
  const { data, error, isLoading } = useOverview();
  const runs = useRuns();
  const settings = useSettings();
  const DAILY_TARGET = settings.data?.dailyVideoTarget ?? DEFAULT_TARGET;
  const agents = useAgents();
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorNote error={error} />;
  const g = data.generation;
  const days = dailyOutput(runs.data, 14, DAILY_TARGET);
  const today = days[days.length - 1];
  const shipped14 = days.reduce((a, d) => a + d.shipped, 0);
  const metDays = days.filter((d) => d.tone === "good").length;
  // dailyVideoTarget 0 pauses a channel's Shorts (CLAUDE.md): say so instead of "0 / 0" and "target met 14/14"
  const shortsOff = DAILY_TARGET === 0;
  const { day: lastDay, byAgent } = lastNight(agents.data?.activity ?? []);
  const decided = { acted: "Made a change", waited: "Waited", blocked: "Blocked", nothing: "Nothing to do" } as const;
  const decidedTone = { acted: "good", waited: "info", blocked: "critical", nothing: "neutral" } as const;

  return (
    <Stagger>
      <PageHeader title="Overview" sub={<>{greeting()}. {new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" }).format(new Date())} · here&apos;s how the channel is doing today.</>}>
        <Badge tone={data.uploadsPaused ? "warning" : "good"} dot>{data.uploadsPaused ? "Uploads paused" : "Uploads on"}</Badge>
        <Badge tone={MODES[g.mode].tone} dot>{MODES[g.mode].label}</Badge>
      </PageHeader>

      <PagePulse />

      {/* only what the owner asked for (2026-12-25, views and followers 2026-12-31): made today, backlog, next upload, daily output, agents */}
      <div data-testid="overview-stats" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {shortsOff ? (
          <Stat label="Made today" icon={Clapperboard} accent="sun" href="/videos" value={<span data-testid="shorts-off">Shorts off</span>}
            sub="Long videos only on this channel" chart={<div aria-hidden className="h-1.5" />} />
        ) : <Stat label="Made today" icon={Clapperboard} accent="sun" href="/videos" value={<><Num value={today.shipped} fmt={(n) => String(Math.round(n))} /><span className="ml-1 text-lg font-medium text-muted">/ {DAILY_TARGET}</span></>}
          sub={today.failed ? `${today.failed} failed attempt${today.failed === 1 ? "" : "s"}` : "Shorts · daily target"}
          chart={<Meter value={today.shipped} max={DAILY_TARGET} label="Shorts made today" tone={today.shipped >= DAILY_TARGET ? "good" : "warning"} />} />}
        <Stat label="Backlog" icon={Layers} accent="grape" href="/queue" value={<><Num value={data.backlog} fmt={(n) => String(Math.round(n))} /><span className="ml-1 text-lg font-medium text-muted">/ {data.backlogCap}</span></>}
          sub={`≈ ${Math.floor(data.backlog / (settings.data?.uploadTimes.length ?? 1))} days of uploads`} chart={<Meter value={data.backlog} max={data.backlogCap} label="Backlog" tone="series" />} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-12">
        <Card title="Next upload" icon={Rocket} accent="lime" className="hero-glow xl:col-span-7" action={<More href="/queue">Queue</More>}>
          {data.nextUpload ? (
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <span className="text-[12.5px] font-medium text-ink2">{data.uploadsPaused ? "On hold while uploads are paused" : "Goes live in"}</span>
                <div className="mt-2.5">{data.uploadsPaused ? <span className="text-3xl font-semibold tracking-tight text-muted">Paused</span> : <Countdown iso={data.nextUpload.publishAt} />}</div>
                <VideoLink id={data.nextUpload.videoId} className="mt-5 block text-[17px] font-semibold leading-snug tracking-[-0.01em]">{data.nextUpload.title}</VideoLink>
                <div className="mt-1 text-[13px] text-muted">{fmtDateTime(data.nextUpload.publishAt)} IST · {fmtRelative(data.nextUpload.publishAt)}</div>
              </div>
              <Thumb src={data.nextUpload.thumbnailUrl} alt="" className="w-[112px] self-center rounded-xl shadow-lift md:w-[124px]" />
            </div>
          ) : <Empty icon={Rocket} title="Nothing scheduled">{data.backlog ? "The next publish run picks the top of the queue." : "The queue is empty."}</Empty>}
        </Card>

        <Card title="Daily output" description={shortsOff ? "Shorts shipped per day, last 14 days · Shorts are off now" : `Shorts shipped per day, last 14 days · target ${DAILY_TARGET}`} className="xl:col-span-5"
          action={<span className="text-right"><span data-testid="output-total" className="block text-[15px] font-semibold tabular-nums">{shipped14} Shorts</span>{!shortsOff && <span className="text-xs text-muted">target met {metDays}/14 days</span>}
            {data.animation && <span className="mt-1 block" title={`The animator's mean beat score over the last ${data.animation.count} graded Shorts`}><Badge tone={animTone(data.animation.score)}>Anim {fmtAnim(data.animation.score)} avg</Badge></span>}
            {data.story && <span data-testid="story-avg" className="mt-1 block" title={`The story editor's mean score over the last ${data.story.count} scored Shorts${data.story.under ? `; ${data.story.under} shipped under the 8 target` : ""}`}><Badge tone={storyTone(data.story.score)}>Story {fmtAnim(data.story.score)} avg{data.story.under ? ` · ${data.story.under} under` : ""}</Badge></span>}</span>}>
          {runs.isLoading ? <div className="skeleton h-10" /> : (
            <Tracker height={40} items={days.map((d) => ({
              key: d.day, tone: d.tone,
              tip: `${fmtDayKey(d.day)}${d.isToday ? " (today)" : ""}: ${d.shipped} shipped${d.failed ? `, ${d.failed} failed` : ""}`,
            }))} />
          )}
          <div className="mt-2 flex justify-between text-[11.5px] text-muted"><span>{fmtDayKey(days[0].day)}</span><span>Today</span></div>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-ink2">
            {([["bg-good", "Target met"], ["bg-warning", "Below target"], ["bg-critical", "Only failures"], ["bg-surface-3", "No runs"]] as const).map(([cls, l]) => (
              <span key={l} className="flex items-center gap-1.5"><span aria-hidden className={`size-2.5 rounded-[3px] ${cls}`} />{l}</span>
            ))}
          </div>
        </Card>
      </div>

      {/* what the next video run will most likely make (owner, 2026-12-31) */}
      {data.nextTopics && !shortsOff && (
        <Card title="Next 2 topics" icon={Lightbulb} accent="sun" className="mt-5" action={<More href="/analytics">What is working</More>}
          description={`Most likely made next. New results and nightly research can change them. Updated ${fmtRelative(data.nextTopics.at)}.`}>
          {data.nextTopics.picks.length ? (
            <ol data-testid="next-topics" className="grid gap-3 md:grid-cols-2">
              {data.nextTopics.picks.map((t) => (
                <li key={t.feedId} className="min-w-0 rounded-xl border border-ring bg-surface-2 p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="min-w-0 break-words text-[12.5px] text-muted">{t.kindName ?? "New kind of topic"}</span>
                    {t.review != null && <Badge tone={t.review >= 7 ? "good" : t.review >= 5 ? "neutral" : "warning"}>Reviewer {t.review}/10</Badge>}
                  </div>
                  <p className="mt-1.5 break-words text-[14px] font-medium leading-snug">{t.title}</p>
                  {t.why && <p className="mt-1.5 break-words text-[12.5px] leading-relaxed text-ink2">{t.why}</p>}
                </li>
              ))}
            </ol>
          ) : <Empty icon={Lightbulb} title="No topic is ready">Research adds topics at night.</Empty>}
        </Card>
      )}

      {/* last night's agents */}
      <Card title="Agents last night" icon={Sparkles} accent="lime" className="mt-5" description={lastDay ? "What each agent did on its latest run" : "The self-improving agents report here after their first night."}
        action={<More href="/agents">All agents</More>}>
        {byAgent.size > 0 && (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {AGENTS.map((k) => {
              const a = byAgent.get(k);
              return (
                <li key={k} data-testid={`last-night-${k}`} className={`flex flex-col rounded-xl border p-3.5 ${a ? "border-ring bg-surface-2" : "border-dashed border-ring"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-[13.5px] font-medium">
                      <IconTile icon={Bot} accent={a ? AGENT_ACCENT[k] ?? "lime" : "surface"} size="sm" />
                      {k[0].toUpperCase() + k.slice(1)}
                    </span>
                    {a ? <Badge tone={decidedTone[a.decision]}>{decided[a.decision]}</Badge> : <span className="text-xs text-muted">no report</span>}
                  </div>
                  {a && <p className="mt-2.5 line-clamp-3 text-[13px] leading-relaxed text-ink2">{a.summary}</p>}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

    </Stagger>
  );
}
