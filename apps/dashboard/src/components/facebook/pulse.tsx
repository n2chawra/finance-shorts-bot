"use client";

import { ArrowRight, Eye, TrendingUp, UserPlus, Users } from "lucide-react";
import Link from "next/link";

import { signed } from "@/components/facebook/growth";
import { MonthlyViews } from "@/components/facebook/monthly";
import { isOpen, MONTH_DAYS, netFollows, totalOf, windowOf } from "@/components/facebook/range";
import { HeroStat } from "@/components/studio-parts";
import { ErrorNote } from "@/components/ui";
import type { FbPulse } from "@/lib/facebook";
import { fmtCompact, fmtDayKey, fmtNum } from "@/lib/format";
import { useFacebookPulse } from "@/lib/queries";

type Day = FbPulse["days"][number];
const views = (d: Day) => d.views;
const known = (rows: Day[], get: (d: Day) => number | null) => rows.flatMap((d) => { const v = get(d); return v === null ? [] : [v]; });

/** The Page's follower count on each day, worked back from today's count. */
function followerLine(now: number | null, days: Day[]): number[] {
  if (now === null) return [];
  let at = now;
  return known(days, netFollows).reverse().map((net) => { const v = at; at -= net; return v; }).reverse();
}

/**
 * Views and followers of the channel's Facebook Page (owner, 2026-12-31: "to get an understanding of how things are
 * going"). Whole days only, each against the same number of days before, so an unfinished day never looks like a drop.
 */
export function PagePulse() {
  const { data, error, isLoading } = useFacebookPulse();
  if (isLoading) return <div className="skeleton mb-5 h-[196px]" />;
  if (error) return <div className="mb-5"><ErrorNote error={error} /></div>;
  if (!data) return null;   // no Facebook Page on this channel
  const days = data.days.filter((d) => !isOpen(d.day));
  const week = windowOf(days, 7), month = windowOf(days, MONTH_DAYS);
  const v7 = week && totalOf(week, views), v30 = month && totalOf(month, views);
  const f7 = week && totalOf(week, netFollows), f30 = month && totalOf(month, netFollows);
  const line = followerLine(data.followers, month?.now ?? []), base = Math.min(...line);
  const span = (w: typeof week) => (w ? `${fmtDayKey(w.from)} to ${fmtDayKey(w.to)}` : "No daily numbers yet");
  return (
    <section aria-label="Facebook views and followers" data-testid="page-pulse" className="mb-5">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <h2 className="text-[13px] font-medium text-ink2">Facebook, against the days before</h2>
        <Link href="/analytics" className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[12.5px] font-medium text-ink2 transition-colors hover:bg-surface-3 hover:text-ink">Analytics<ArrowRight aria-hidden className="size-3.5" /></Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <HeroStat label="Views, 7 days" icon={Eye} value={v7?.now ?? null} prev={v7?.prev} fmt={fmtCompact} spark={known(week?.now ?? [], views)} sub={span(week)} />
        <HeroStat label="Views, 30 days" icon={TrendingUp} value={v30?.now ?? null} prev={v30?.prev} fmt={fmtCompact} spark={known(month?.now ?? [], views)} accent="var(--c3)" sub={span(month)} />
        <HeroStat label="Followers" icon={Users} value={data.followers} fmt={fmtNum} spark={line.map((x) => x - base)} accent="var(--c7)"
          sub={f30?.now == null ? "In total" : `${signed(f30.now)} in 30 days`} />
        <HeroStat label="New followers, 7 days" icon={UserPlus} value={f7?.now ?? null} prev={f7?.prev} fmt={signed} deltaFmt={fmtCompact} spark={known(week?.now ?? [], netFollows)} accent="var(--c6)" sub="Follows less unfollows" />
      </div>
      <MonthlyViews data={data} />
    </section>
  );
}
