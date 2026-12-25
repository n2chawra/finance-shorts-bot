"use client";

import { Clock, KeyRound, ThumbsUp } from "lucide-react";

import { GrowthTiles, PlaysCard, VerdictCard } from "@/components/facebook/growth";
import { JudgeCard } from "@/components/facebook/judge";
import { ReelsCard } from "@/components/facebook/reels";
import { SocialCard } from "@/components/facebook/social";
import { WorksCard } from "@/components/facebook/works";
import { Badge, Card, Empty, ErrorNote, Loading, PageHeader, Stagger } from "@/components/ui";
import { nextSlot } from "@/lib/facebook";
import { useFacebook } from "@/lib/queries";

/*
 * Analytics (owner, 2026-12-25: Facebook only, no YouTube; it was the Facebook tab): is this channel's Page growing, and why. The numbers come from
 * Facebook every few hours (workers/facebook-stats.ts) and are judged in lib/facebook.ts; the cards are in components/facebook.
 */
export default function AnalyticsPage() {
  const q = useFacebook();
  const d = q.data;
  const header = <PageHeader title="Analytics" sub="Is this channel's Page growing, and which Reels break out. Facebook's numbers refresh every few hours." />;
  if (q.isLoading) return <>{header}<Loading rows={4} /></>;
  if (q.error) return <>{header}<ErrorNote error={q.error} /></>;
  if (!d) return null;
  if (!d.hasPage) return <>{header}<Card><Empty icon={ThumbsUp} title="No Facebook Page for this channel">Pick a channel that posts to Facebook in the channel switcher, or add a Page in config/facebook.json.</Empty></Card></>;

  const next = d.page ? nextSlot(d.page.times) : null;

  return (
    <Stagger>
      {header}
      <div className="space-y-5">
        {!d.insights && (
          <div className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning-soft px-4 py-3 text-[13px] text-warning-text">
            <KeyRound aria-hidden className="mt-0.5 size-4 shrink-0" />
            <p>{d.statsAt ? "Likes and comments are in. Plays, reach and watch time need Facebook's read_insights permission: make a new token in Graph API Explorer with it ticked and run npm run fb-token once." : "Waiting for the first Facebook reading. It runs every hour with the Facebook workflow."}</p>
          </div>
        )}

        <GrowthTiles d={d} />
        {d.judge && <JudgeCard j={d.judge} />}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.6fr_1fr]">
          <PlaysCard d={d} />
          <VerdictCard d={d} />
        </div>
        <WorksCard d={d} />
        <ReelsCard reels={d.reels} statsAt={d.statsAt} />
        <SocialCard s={d.social} />

        {d.page && (
          <Card title="When Reels go out" icon={Clock} description="One ready Short per slot, the newest made in the last 2 days">
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              {d.page.times.map((tm) => <Badge key={tm} tone="neutral">{tm} IST</Badge>)}
              {next && <span className="text-ink2">Next: <span className="font-medium text-ink">{next}</span></span>}
            </div>
          </Card>
        )}
      </div>
    </Stagger>
  );
}
