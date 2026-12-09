/* eslint-disable @next/next/no-img-element */
"use client";

import { Compass, ExternalLink, Image as ImageIcon, Lightbulb, MousePointerClick, Repeat2, Search, SquarePlay, TrendingUp } from "lucide-react";
import Link from "next/link";
import { motion } from "motion/react";

import { RankList } from "@/components/studio-charts";
import { Waiting } from "@/components/studio-parts";
import { Card } from "@/components/ui";
import { fmtCompact, fmtDayKey, fmtNum } from "@/lib/format";
import { viewedPct } from "@/lib/labels";
import type { Long } from "@/lib/long-schema";
import type { Slice } from "@/lib/studio-schema";

import { median, ReachOverTime, ShownVsClicked } from "./long-charts";

const share = (x: number) => `${(x * 100).toFixed(x < 0.1 ? 1 : 0)}%`;

export function ReachTab({ d }: { d: Long }) {
  const r = d.reach;
  const hasReach = r.scatter.length > 0 || r.thumbs.length > 0 || r.daily.some((x) => x.impressions !== null);
  return (
    <>
      {hasReach ? (
        <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
          <ScatterCard d={d} />
          <TrafficCard d={d} />
        </div>
      ) : (
        <>
          <Waiting icon={MousePointerClick} title="Waiting for the reach report">
            Impressions and click-through come from the YouTube Reporting API, 1-2 days behind.
          </Waiting>
          <TrafficCard d={d} />
        </>
      )}
      {hasReach && (
        <Card title="Impressions and click-through over time" icon={TrendingUp}
          description={`How often YouTube showed the long videos' thumbnails, and how often that turned into a view${d.refreshed.reachThrough ? ` · reach report through ${fmtDayKey(d.refreshed.reachThrough)}` : ""}`}>
          <ReachOverTime days={r.daily} />
        </Card>
      )}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="YouTube search terms" icon={Search} description="What people typed before watching a long video">
          {r.search.length ? <RankList slices={r.search} max={10} /> : <Waiting icon={Search} title="No search views yet">Terms appear once people find a long video by searching; long videos are found by search far more than Shorts.</Waiting>}
        </Card>
        <Card title="Suggested next to" icon={Lightbulb} description="Videos YouTube showed ours beside">
          {r.suggested.length ? <SuggestedList slices={r.suggested} d={d} /> : <Waiting icon={Lightbulb} title="Nothing suggested yet">Shown when YouTube recommends a long video next to another one.</Waiting>}
        </Card>
        <Card title="External sites and apps" icon={ExternalLink} description="Links to the long videos outside YouTube">
          {r.external.length ? <RankList slices={r.external} max={10} /> : <Waiting icon={ExternalLink} title="No outside traffic yet">WhatsApp, Google and other links appear here once someone shares one.</Waiting>}
        </Card>
      </div>
      {hasReach && <ThumbsCard d={d} />}
    </>
  );
}

// ---------------- shown vs clicked ----------------

function ScatterCard({ d }: { d: Long }) {
  const dots = d.reach.scatter;
  const ctrMed = d.medians.ctr ?? median(dots.map((x) => x.ctr));
  const impMed = median(dots.map((x) => x.impressions));
  return (
    <Card title="Shown vs clicked" icon={MousePointerClick} description="Each dot a long video, split at our long medians · where it sits says what to fix">
      {dots.length && ctrMed !== null && impMed !== null ? (
        <ShownVsClicked dots={dots} ctrMedian={ctrMed} impMedian={impMed} />
      ) : (
        <Waiting icon={MousePointerClick} title="No video has a full reach report yet">Each long video gets a dot once the Reporting API has its impressions, 1-2 days after it goes out.</Waiting>
      )}
    </Card>
  );
}

// ---------------- traffic + bridge + end screens ----------------

function TrafficCard({ d }: { d: Long }) {
  const t = d.reach.traffic;
  const max = Math.max(...t.map((s) => s.share), 0.0001);
  const { bridge, endScreens } = d.reach;
  return (
    <Card title="Where views come from" icon={Compass} description="Traffic sources for long videos · share of views and average % viewed">
      {t.length ? (
        <div className="flex flex-col gap-4">
          <ul className="space-y-2" aria-label="Traffic sources">
            <li aria-hidden className="flex items-center gap-2.5 text-[11px] font-medium text-muted">
              <span className="w-[120px] shrink-0 sm:w-[150px]" /><span className="flex-1" /><span className="w-12 text-right">Views</span><span className="w-12 text-right">Avg %</span>
            </li>
            {t.slice(0, 8).map((s, i) => (
              <li key={s.key} className="flex items-center gap-2.5 text-[12.5px]">
                <span className="w-[120px] shrink-0 truncate text-ink2 sm:w-[150px]" title={s.label}>{s.label}</span>
                <span className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-wash">
                  <motion.span className="block h-full rounded-full" style={{ background: i === 0 ? "var(--c1)" : "color-mix(in oklab, var(--c1) 60%, transparent)" }}
                    initial={{ width: 0 }} animate={{ width: `${(s.share / max) * 100}%` }} transition={{ duration: 0.7, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }} />
                </span>
                <span className="w-12 text-right font-semibold tabular-nums" title={`${fmtNum(s.views)} views`}>{share(s.share)}</span>
                <span className="w-12 text-right tabular-nums text-muted" title={s.avgViewPct === null ? undefined : viewedPct(s.avgViewPct).title}>{s.avgViewPct === null ? "—" : viewedPct(s.avgViewPct).text}</span>
              </li>
            ))}
          </ul>
          <div className="grid gap-2 sm:grid-cols-2">
            <Callout icon={Repeat2} tone="brand" title="Shorts → long bridge"
              value={bridge.views > 0 ? `${fmtNum(bridge.views)} views · ${share(bridge.share)}` : "None yet"}>
              {bridge.views > 0 ? "came from our Shorts (related video and links)" : "Link a long video from a Short (related video) to start the bridge"}
            </Callout>
            <Callout icon={SquarePlay} tone="violet" title="End screens"
              value={endScreens.views > 0 ? `${fmtNum(endScreens.views)} views · ${share(endScreens.share)}` : "None yet"}>
              {endScreens.views > 0 ? "came from another video's end screen" : "Views from end screens show here once one is clicked"}
            </Callout>
          </div>
        </div>
      ) : (
        <Waiting icon={Compass} title="No traffic sources yet">The nightly deep stats job reads where long-video views came from, 2-3 days behind YouTube.</Waiting>
      )}
    </Card>
  );
}

function Callout({ icon: Icon, tone, title, value, children }: { icon: typeof Repeat2; tone: "brand" | "violet"; title: string; value: string; children: React.ReactNode }) {
  return (
    <div className={`flex gap-2.5 rounded-[10px] px-3 py-2.5 text-[12.5px] ${tone === "brand" ? "bg-info-soft text-info-text" : "bg-violet-soft text-violet-text"}`}>
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">
        <div className="font-semibold">{title}: <span className="tabular-nums">{value}</span></div>
        <div className="mt-0.5 opacity-85">{children}</div>
      </div>
    </div>
  );
}

// ---------------- suggested ----------------

function SuggestedList({ slices, d }: { slices: Slice[]; d: Long }) {
  const ours = new Map(d.content.filter((c) => c.youtubeId).map((c) => [c.youtubeId!, c]));
  return (
    <ul className="space-y-1">
      {slices.slice(0, 10).map((s) => {
        const mine = ours.get(s.key);
        const yt = /^[A-Za-z0-9_-]{11}$/.test(s.key);
        const body = (
          <>
            {yt && <img src={`https://i.ytimg.com/vi/${s.key}/default.jpg`} alt="" loading="lazy" className="h-9 w-12 shrink-0 rounded-md border border-ring object-cover" />}
            <span className="min-w-0 flex-1">
              <span className="line-clamp-1 font-semibold">{mine?.title ?? (s.label && s.label !== s.key ? s.label : yt ? "YouTube video" : s.key)}</span>
              <span className="line-clamp-1 text-[11.5px] text-muted">{mine ? "Ours" : yt ? s.key : ""}</span>
            </span>
            <span className="font-semibold tabular-nums">{fmtNum(s.views)}</span>
          </>
        );
        return (
          <li key={s.key}>
            {yt ? (
              <a href={`https://www.youtube.com/watch?v=${s.key}`} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] hover:bg-wash focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring-strong">{body}</a>
            ) : <div className="flex items-center gap-2.5 px-2 py-1.5 text-[13px]">{body}</div>}
          </li>
        );
      })}
    </ul>
  );
}

// ---------------- thumbnails by CTR ----------------

function ThumbsCard({ d }: { d: Long }) {
  const th = d.reach.thumbs;
  const med = d.medians.ctr;
  return (
    <Card title="Thumbnails by click-through" icon={ImageIcon} description={`Best to worst${med !== null ? ` · green beats our long median of ${(med * 100).toFixed(1)}%` : ""}`}>
      {th.length ? (
        <ol className="no-scrollbar scroll-fade-x -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1">
          {th.map((t, i) => {
            const good = med !== null && t.ctr >= med;
            return (
              <li key={t.videoId} className="w-[200px] shrink-0 snap-start sm:w-[220px]">
                <Link href={`/videos/${t.videoId}`} className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring-strong">
                  <span className="relative block overflow-hidden rounded-xl border border-ring bg-surface-3">
                    <img src={t.thumbnailUrl} alt="" loading="lazy" className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                    <span className="absolute left-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-black/65 text-[11px] font-semibold text-white">{i + 1}</span>
                    <span className={`absolute bottom-1.5 right-1.5 rounded-md px-1.5 py-0.5 text-[12px] font-semibold tabular-nums ${good ? "bg-good-soft text-good-text" : "bg-surface/90 text-ink"}`}>{(t.ctr * 100).toFixed(1)}%</span>
                  </span>
                  <span className="mt-1.5 line-clamp-2 text-[12.5px] font-semibold leading-snug group-hover:underline">{t.title}</span>
                  <span className="text-[11.5px] tabular-nums text-muted">{fmtCompact(t.impressions)} impressions</span>
                </Link>
              </li>
            );
          })}
        </ol>
      ) : (
        <Waiting icon={ImageIcon} title="No thumbnail has a click-through yet">Thumbnails line up here once the reach report covers them, 1-2 days after they go out.</Waiting>
      )}
    </Card>
  );
}
