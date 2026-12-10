"use client";

import { Activity, CalendarClock, Compass, Film, Info, LayoutGrid, MonitorPlay, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { StudioSkeleton, Tabs } from "@/components/studio-parts";
import { Empty, ErrorNote, Loading, PageHeader, Segmented, Stagger, buttonClass } from "@/components/ui";
import { fmtDayKey, fmtRelative } from "@/lib/format";
import { LONG_RANGES, LONG_TABS, type Long, type LongRange, type LongTab } from "@/lib/long-schema";
import { useLong } from "@/lib/queries";
import { STATS_AGE_CLASS, statsAge } from "@/lib/stats-age";

import { AudienceTab } from "./audience-tab";
import { OverviewTab } from "./overview-tab";
import { PipelineTab } from "./pipeline-tab";
import { ReachTab } from "./reach-tab";
import { RetentionTab } from "./retention-tab";
import { VideosTab } from "./videos-tab";

/*
 * Long videos (owner, 2026-12-09; docs/plans/long-videos-tab.md): are the long videos working, and
 * what do I fix? One request per range (useLong); tabs only change what is drawn. Tab and range live
 * in the URL (?tab=reach&range=90) so a link or Back lands on the same view.
 */

const TABS: { value: LongTab; label: string; icon: typeof LayoutGrid }[] = [
  { value: "overview", label: "Overview", icon: LayoutGrid },
  { value: "videos", label: "Videos", icon: Film },
  { value: "retention", label: "Retention", icon: Activity },
  { value: "reach", label: "Reach", icon: Compass },
  { value: "audience", label: "Audience", icon: Users },
  { value: "pipeline", label: "Pipeline", icon: CalendarClock },
];

const RANGE_OPTIONS: { value: LongRange; label: string }[] = [
  { value: "7", label: "7 d" }, { value: "28", label: "28 d" }, { value: "90", label: "90 d" }, { value: "365", label: "365 d" }, { value: "all", label: "Lifetime" },
];

const DEFAULT_TAB: LongTab = "overview";
const DEFAULT_RANGE: LongRange = "28";

function LongPage() {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const qTab = params.get("tab") ?? "";
  const qRange = params.get("range") ?? "";
  const tab: LongTab = (LONG_TABS as readonly string[]).includes(qTab) ? (qTab as LongTab) : DEFAULT_TAB;
  const range: LongRange = (LONG_RANGES as readonly string[]).includes(qRange) ? (qRange as LongRange) : DEFAULT_RANGE;
  const { data, error, isLoading } = useLong(range);

  const set = (key: "tab" | "range", value: string, fallback: string) => {
    const next = new URLSearchParams(params);
    if (value && value !== fallback) next.set(key, value); else next.delete(key);
    router.replace(`${path}${next.size ? `?${next}` : ""}`, { scroll: false });
  };
  const setTab = (t: string) => {
    set("tab", t, DEFAULT_TAB);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <PageHeader title="Long videos" sub={data ? <Freshness d={data} /> : "Views, watch time, reach and retention of the long videos"}>
        <Segmented label="Range" value={range} onChange={(v) => set("range", v, DEFAULT_RANGE)} options={RANGE_OPTIONS} />
      </PageHeader>
      {data && !data.hasLong ? <NoLong /> : (
        <>
          <Tabs value={tab} onChange={setTab} tabs={TABS} />
          {error ? <ErrorNote error={error} /> : isLoading || !data ? <StudioSkeleton /> : (
            <Stagger key={`${tab}${range}`} className="space-y-5">
              {data.missing.length > 0 && <Missing notes={data.missing} />}
              {tab === "overview" && <OverviewTab d={data} onJump={setTab} />}
              {tab === "videos" && <VideosTab d={data} />}
              {tab === "retention" && <RetentionTab d={data} />}
              {tab === "reach" && <ReachTab d={data} />}
              {tab === "audience" && <AudienceTab d={data} />}
              {tab === "pipeline" && <PipelineTab d={data} />}
            </Stagger>
          )}
        </>
      )}
    </div>
  );
}

function Freshness({ d }: { d: Long }) {
  const age = statsAge(d.refreshed.through);
  // No Analytics day at all (statsAge's "in 28 days" is the Shorts pages' window, not this page's): normal for a first
  // long video in its first 4 days (YouTube lags 2-3 days), a stopped stats job after that.
  const tone = d.refreshed.through ? age.tone : d.latest && d.latest.ageHours < 96 ? "fine" : "critical";
  return (
    <span>
      <span data-testid="stats-age" data-tone={tone} className={STATS_AGE_CLASS[tone]}>
        {d.refreshed.through ? `YouTube Analytics through ${fmtDayKey(d.refreshed.through)}` : "No YouTube Analytics for the long videos yet"}
      </span>
      {" · "}{d.refreshed.reachThrough ? `reach report through ${fmtDayKey(d.refreshed.reachThrough)}` : "reach report not in yet"}
      {d.refreshed.daily && <> · daily numbers {fmtRelative(d.refreshed.daily)}</>}
      {d.refreshed.deep && <> · sources and audience {fmtRelative(d.refreshed.deep)}</>}
    </span>
  );
}

/** What isn't arriving yet, as one calm note rather than a warning per card. */
function Missing({ notes }: { notes: string[] }) {
  return (
    <div role="note" className="flex items-start gap-2.5 rounded-xl border border-ring bg-surface-2 px-4 py-3 text-[13px] leading-relaxed text-ink2">
      <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-muted" />
      {notes.length === 1 ? <p>{notes[0]}</p> : (
        <ul className="space-y-1">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
      )}
    </div>
  );
}

function NoLong() {
  return (
    <div className="panel bg-surface">
      <Empty icon={MonitorPlay} title="This channel doesn't make long videos yet">
        Long videos are set per channel: give it long videos a week and their days in Settings, and this page fills in from the first one that goes out.
      </Empty>
      <div className="-mt-4 flex justify-center pb-8"><Link href="/settings" className={buttonClass("default")}>Open Settings</Link></div>
    </div>
  );
}

export default function LongVideosPage() {
  return <Suspense fallback={<Loading />}><LongPage /></Suspense>;
}
