"use client";

import { Globe2, Heart, Info, MonitorSmartphone, Tv, Users } from "lucide-react";

import { MirrorBars, RankList, WorldMap } from "@/components/studio-charts";
import { Waiting } from "@/components/studio-parts";
import { Card } from "@/components/ui";
import { fmtNum } from "@/lib/format";
import { viewedPct } from "@/lib/labels";
import type { Long } from "@/lib/long-schema";
import type { Slice } from "@/lib/studio-schema";

import { StackedShare } from "./long-charts";

/** TV gets its own colour (violet): it matters far more for long videos than for Shorts. */
const DEVICE: Record<string, { label: string; color: string }> = {
  MOBILE: { label: "Phone", color: "var(--c1)" },
  TV: { label: "TV", color: "var(--c7)" },
  DESKTOP: { label: "Computer", color: "var(--c6)" },
  TABLET: { label: "Tablet", color: "var(--c2)" },
  GAME_CONSOLE: { label: "Game console", color: "var(--c4)" },
};

const hours = (min: number) => `${fmtNum(min / 60)} h`;

/** "the last 365 days" from a stored breakdown scope such as "channel:long:365". */
function scopeWords(scope: string): string | null {
  const days = scope.split(":").at(-1);
  return days && /^\d+$/.test(days) ? `the last ${days} days` : null;
}

export function AudienceTab({ d }: { d: Long }) {
  const a = d.audience;
  const scopeDays = d.breakdownScope?.split(":").at(-1) ?? null;
  const scopeNote = d.breakdownScope && scopeDays !== d.range ? scopeWords(d.breakdownScope) : null;
  return (
    <>
      {scopeNote && (
        <p className="panel-sm flex items-start gap-2 bg-info-soft px-3.5 py-2.5 text-[12.5px] text-info-text">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>These breakdowns cover {scopeNote}: YouTube&apos;s audience reports are stored for 7, 28, 90 and 365 days, and that is the closest to the range picked.</span>
        </p>
      )}
      <DevicesCard slices={a.device} />
      <Card title="Where viewers are" icon={Globe2} description="Long-video views by country; deeper blue means more views. Each row shows its average % viewed.">
        {a.country.length ? (
          <>
            <WorldMap slices={a.country} />
            {/* one list (bars on one scale), flowing down two columns from md up */}
            <div className="mt-4 md:[&>ul]:grid md:[&>ul]:grid-flow-col md:[&>ul]:grid-rows-6 md:[&>ul]:gap-x-6">
              <RankList slices={a.country} kind="country" max={12} />
            </div>
          </>
        ) : <Waiting icon={Globe2} title="No country data yet">The nightly deep stats job reads countries once long videos have views, 2-3 days behind YouTube.</Waiting>}
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <SubscribedCard slices={a.subscribed} />
        <Card title="Age and gender" icon={Users} description="Share of signed-in viewers of long videos">
          {a.ageGender.length ? <MirrorBars slices={a.ageGender} /> : <Waiting icon={Users} title="Not enough viewers yet">YouTube shows age and gender once long videos pass its privacy threshold.</Waiting>}
        </Card>
      </div>
      <Card title="Operating systems" icon={MonitorSmartphone} description="Views by operating system">
        {a.os.length ? <div className="md:[&>ul]:grid md:[&>ul]:grid-flow-col md:[&>ul]:grid-rows-4 md:[&>ul]:gap-x-6"><RankList slices={a.os} max={8} /></div>
          : <Waiting icon={MonitorSmartphone} title="No operating systems yet">Filled by the nightly deep stats job.</Waiting>}
      </Card>
    </>
  );
}

function DevicesCard({ slices }: { slices: Slice[] }) {
  const byTime = [...slices].sort((x, y) => y.watchMinutes - x.watchMinutes);
  const tv = slices.find((s) => s.key === "TV");
  const total = slices.reduce((s, x) => s + x.watchMinutes, 0);
  return (
    <Card title="Devices by watch time" icon={Tv} accent="grape"
      description={tv && total ? `TV is ${Math.round((tv.watchMinutes / total) * 100)}% of long-video watch time: big-screen viewers watch longer` : "Where long videos are watched, by minutes watched"}>
      {byTime.length && total > 0 ? (
        <StackedShare label="Watch time by device" parts={byTime.map((s, i) => ({
          key: s.key, label: DEVICE[s.key]?.label ?? s.label, value: s.watchMinutes,
          color: DEVICE[s.key]?.color ?? (i > 3 ? "var(--muted)" : "var(--c8)"),
          sub: `${hours(s.watchMinutes)}${s.avgViewPct !== null ? ` · ${viewedPct(s.avgViewPct).text} viewed` : ""}`,
        }))} />
      ) : <Waiting icon={Tv} title="No device data yet">The nightly deep stats job reads devices once long videos have watch time.</Waiting>}
    </Card>
  );
}

function SubscribedCard({ slices }: { slices: Slice[] }) {
  const name = (s: Slice) => (s.key === "SUBSCRIBED" ? "Subscribers" : s.key === "UNSUBSCRIBED" ? "Not subscribed" : s.label);
  return (
    <Card title="Subscribed or not" icon={Heart} description="Each group's share of long-video views, and how much of the video it watches">
      {slices.length ? (
        <ul className="space-y-5">
          {slices.map((s) => (
            <li key={s.key}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px]">
                <span className="font-semibold">{name(s)}</span>
                <span className="tabular-nums text-muted">
                  <b className="text-ink">{(s.share * 100).toFixed(0)}%</b> of views · {s.avgViewPct === null ? "—" : <b className="text-ink" title={viewedPct(s.avgViewPct).title}>{viewedPct(s.avgViewPct).text}</b>} viewed
                </span>
              </div>
              <div className="mt-1.5 h-4 overflow-hidden rounded-lg border border-ring bg-wash">
                <div className="h-full" style={{ width: `${Math.max(s.share * 100, 1)}%`, background: s.key === "SUBSCRIBED" ? "var(--c5)" : "var(--c1)" }} />
              </div>
            </li>
          ))}
        </ul>
      ) : <Waiting icon={Heart} title="No subscriber split yet">Filled by the nightly deep stats job.</Waiting>}
    </Card>
  );
}
