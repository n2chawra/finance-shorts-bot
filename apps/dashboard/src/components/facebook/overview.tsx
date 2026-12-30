"use client";

import { Clock, ExternalLink, Eye, TrendingUp, Trophy, UserPlus, Users } from "lucide-react";
import { useMemo, useState } from "react";

import { LineChart } from "@/components/charts";
import { GainLossBars } from "@/components/facebook/gain-loss";
import { GrowthTiles, signed, VerdictCard } from "@/components/facebook/growth";
import { JudgeCard } from "@/components/facebook/judge";
import { followerShare, isOpen, netFollows, pacificDay, totalOf, type Window } from "@/components/facebook/range";
import { ViewsSoFar } from "@/components/facebook/views";
import { HeroStat, MiniStat } from "@/components/studio-parts";
import { Card, Empty, Segmented, VideoLink } from "@/components/ui";
import type { Facebook, FbPageDay, FbReel } from "@/lib/facebook";
import { fmtCompact, fmtDayKey, fmtNum } from "@/lib/format";

const hours = (x: number) => (x > 0 && x < 100 ? x.toFixed(1) : fmtCompact(x));
const compact = (v: number | null) => (v === null ? "—" : fmtCompact(v));

type Metric = { label: string; get: (d: FbPageDay) => number | null; fmt: (n: number) => string; full: (n: number) => string; color: string };
const METRICS = {
  views: { label: "Views", get: (d) => d.views, fmt: fmtCompact, full: (x) => `${fmtNum(x)} views`, color: "var(--c1)" },
  reach: { label: "Reach", get: (d) => d.reach, fmt: fmtCompact, full: (x) => `${fmtNum(x)} people reached`, color: "var(--c3)" },
  watch: { label: "Watch time", get: (d) => (d.watchMin === null ? null : d.watchMin / 60), fmt: (x) => `${hours(x)} h`, full: (x) => `${hours(x)} hours watched`, color: "var(--c7)" },
  followers: { label: "Net followers", get: netFollows, fmt: signed, full: (x) => `${signed(x)} followers`, color: "var(--c6)" },
  views30s: { label: "30 s views", get: (d) => d.views30s, fmt: fmtCompact, full: (x) => `${fmtNum(x)} views of 30 seconds or more`, color: "var(--c2)" },
  reactions: { label: "Reactions", get: (d) => d.reactions, fmt: fmtCompact, full: (x) => `${fmtNum(x)} reactions`, color: "var(--c5)" },
} satisfies Record<string, Metric>;
type MetricKey = keyof typeof METRICS;

/** The Reels that went out on the hovered day. */
function Posted({ reels }: { reels: FbReel[] | undefined }) {
  if (!reels?.length) return null;
  return (
    <div className="mt-1.5 max-w-60 space-y-0.5 border-t border-line pt-1.5">
      <div className="text-[11px] text-muted">Posted that day</div>
      {reels.slice(0, 4).map((r) => <div key={r.id} className="truncate text-ink2">{r.title}</div>)}
      {reels.length > 4 && <div className="text-muted">{reels.length - 4} more</div>}
    </div>
  );
}

function OverTime({ w, reels }: { w: Window; reels: FbReel[] }) {
  const [metric, setMetric] = useState<MetricKey>("views");
  const m: Metric = METRICS[metric];
  const posted = useMemo(() => {
    const by = new Map<string, FbReel[]>();
    for (const r of reels) if (r.postedAt) { const day = pacificDay(r.postedAt); by.set(day, [...(by.get(day) ?? []), r]); }
    return by;
  }, [reels]);
  const points = w.now.flatMap((d) => { const v = m.get(d); return v === null ? [] : [{ day: d.day, value: v }]; });
  const label = `${m.label} per day, ${fmtDayKey(w.from)} to ${fmtDayKey(w.to)}`;
  return (
    <Card title="Over time" icon={TrendingUp} description="Hover a day to see which Reels went out that day"
      action={<Segmented label="Metric" value={metric} onChange={setMetric} options={(Object.keys(METRICS) as MetricKey[]).map((k) => ({ value: k, label: METRICS[k].label }))} />}>
      {points.length < 2 ? <p className="text-[13px] text-muted">Facebook has given fewer than two days of this number so far.</p>
        : metric === "followers"
          ? <GainLossBars height={260} ariaLabel={label} data={points.map((p) => ({ day: p.day, up: Math.max(0, p.value), down: Math.max(0, -p.value) }))}
              detail={(i) => <><div className="mt-0.5 font-semibold tabular-nums text-ink">{m.full(points[i]!.value)}</div><Posted reels={posted.get(points[i]!.day)} /></>} />
          : <LineChart height={260} ariaLabel={label} data={points.map((p) => ({ label: fmtDayKey(p.day), value: p.value, open: isOpen(p.day) }))} fmt={m.fmt} fmtFull={m.full} color={m.color}
              detail={(i) => (points[i] ? <>{isOpen(points[i].day) && <div className="mt-0.5 text-muted">Day not over yet</div>}<Posted reels={posted.get(points[i].day)} /></> : null)} />}
    </Card>
  );
}

/** Reels posted in the range, or since it ended, by plays. */
function TopReels({ reels, w }: { reels: FbReel[]; w: Window }) {
  const top = reels.filter((r) => r.postedAt && r.plays !== null && pacificDay(r.postedAt) >= w.from).sort((a, b) => b.plays! - a.plays!).slice(0, 6);
  return (
    <Card title="Top Reels" icon={Trophy} accent="sun" description={`Posted since ${fmtDayKey(w.from)}, by plays so far`}>
      {top.length ? (
        <ol className="space-y-1">
          {top.map((r, i) => (
            <li key={r.id} className="flex items-center gap-3 rounded-lg px-1 py-1.5 hover:bg-wash">
              <span aria-hidden className={`grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${i === 0 ? "bg-primary text-white" : "bg-surface-3 text-ink2"}`}>{i + 1}</span>
              <span className="min-w-0 flex-1">
                <VideoLink id={r.id} className="line-clamp-1 text-[13px] font-medium">{r.title}</VideoLink>
                <span className="text-[11.5px] text-muted">{fmtDayKey(r.postedAt!)}{r.follows ? ` · ${signed(r.follows)} followers` : ""}</span>
              </span>
              <span className="shrink-0 text-[13px] font-semibold tabular-nums">{fmtCompact(r.plays!)}<span className="sr-only"> plays</span></span>
              <a href={r.url} target="_blank" rel="noreferrer" aria-label={`Open “${r.title}” on Facebook`} className="shrink-0 rounded p-1 text-muted hover:text-ink"><ExternalLink aria-hidden className="size-3.5" /></a>
            </li>
          ))}
        </ol>
      ) : <Empty icon={Trophy} title="No Reel with plays in this range">Pick a longer range, or wait for the next reading.</Empty>}
    </Card>
  );
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="pt-1"><h2 className="text-[15px] font-semibold">{title}</h2><p className="mt-0.5 text-[12.5px] text-muted">{children}</p></div>
);

export function Overview({ d, w }: { d: Facebook; w: Window | null }) {
  return (
    <>
      {w ? <PageNumbers d={d} w={w} /> : (
        <Card><Empty icon={TrendingUp} title="No daily Page numbers yet">Views, reach, watch time and followers per day show after Facebook&apos;s next daily reading.</Empty></Card>
      )}
      <Section title="Reels">Counted in plays, for our videos only. Facebook counts plays and Page views in different ways, so the two never add up.</Section>
      <GrowthTiles d={d} />
      <div className={w ? "grid grid-cols-1 gap-5 lg:grid-cols-2" : ""}>
        <VerdictCard d={d} />
        {w && <TopReels reels={d.reels} w={w} />}
      </div>
      {d.judge && <JudgeCard j={d.judge} />}
    </>
  );
}

function PageNumbers({ d, w }: { d: Facebook; w: Window }) {
  const views = totalOf(w, METRICS.views.get), reach = totalOf(w, METRICS.reach.get), watch = totalOf(w, METRICS.watch.get), net = totalOf(w, netFollows);
  const s30 = totalOf(w, METRICS.views30s.get), reactions = totalOf(w, METRICS.reactions.get), visits = totalOf(w, (x) => x.visits), share = followerShare(w);
  const spark = (get: Metric["get"]) => w.now.flatMap((x) => { const v = get(x); return v === null ? [] : [v]; });
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <HeroStat label="Page views" icon={Eye} value={views.now} prev={views.prev} fmt={fmtCompact} spark={spark(METRICS.views.get)} sub="Everything on the Page" />
        <HeroStat label="Reach" icon={Users} value={reach.now} prev={reach.prev} fmt={fmtCompact} spark={spark(METRICS.reach.get)} accent="var(--c3)" sub="People each day, added up" />
        <HeroStat label="Watch time" icon={Clock} value={watch.now} prev={watch.prev} fmt={(x) => `${hours(x)} h`} spark={spark(METRICS.watch.get)} accent="var(--c7)" sub="Hours of video watched" />
        <HeroStat label="Net followers" icon={UserPlus} value={net.now} prev={net.prev} fmt={signed} deltaFmt={fmtCompact} spark={spark(netFollows)} accent="var(--c6)"
          sub={d.page?.followers != null ? `${fmtNum(d.page.followers)} followers now` : "Follows less unfollows"} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <MiniStat label="30-second views" value={compact(s30.now)} now={s30.now} prev={s30.prev} hint="Video views of at least 30 seconds" />
        <MiniStat label="Reactions" value={compact(reactions.now)} now={reactions.now} prev={reactions.prev} />
        <MiniStat label="Page visits" value={compact(visits.now)} now={visits.now} prev={visits.prev} hint="Times someone opened the Page itself" />
        <MiniStat label="Views by followers" value={share.now === null ? "—" : `${share.now.toFixed(1)}%`} now={share.now} prev={share.prev} fmt={(x) => `${x.toFixed(1)} pts`} neutral
          hint="Share of Page views by people who already follow it" />
      </div>
      <OverTime w={w} reels={d.reels} />
      <ViewsSoFar key={d.page?.name} pages={[{ key: "page", label: d.page?.name ?? "This Page", color: "var(--c1)", views: d.views }]} />
    </>
  );
}

