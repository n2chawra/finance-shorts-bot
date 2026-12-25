"use client";

import { Clock, Clapperboard, ExternalLink, Images, KeyRound, LayoutGrid, ThumbsUp, Users, Wand2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Audience } from "@/components/facebook/audience";
import { PlaysCard } from "@/components/facebook/growth";
import { Overview } from "@/components/facebook/overview";
import { type RangeDays, RANGES, type Window, windowOf } from "@/components/facebook/range";
import { ReelsCard } from "@/components/facebook/reels";
import { SocialCard } from "@/components/facebook/social";
import { WorksCard } from "@/components/facebook/works";
import { Tabs } from "@/components/studio-parts";
import { Badge, Card, Empty, ErrorNote, Loading, PageHeader, Segmented, Stagger } from "@/components/ui";
import { type Facebook, nextSlot } from "@/lib/facebook";
import { fmtDayKey } from "@/lib/format";
import { useFacebook } from "@/lib/queries";

/*
 * Analytics (owner, 2026-12-25: Facebook only, no YouTube): is this channel's Page growing, and why. Tabs with hash links
 * (/analytics#audience). The numbers come from Facebook every few hours (workers/facebook-stats.ts) and are judged in
 * lib/facebook.ts; the parts are in components/facebook.
 */
const TABS = [
  { value: "overview", label: "Overview", icon: LayoutGrid },
  { value: "reels", label: "Reels", icon: Clapperboard },
  { value: "audience", label: "Audience", icon: Users },
  { value: "works", label: "What works", icon: Wand2 },
  { value: "posts", label: "Posts & Stories", icon: Images },
] as const;
type Tab = (typeof TABS)[number]["value"];

export default function AnalyticsPage() {
  const q = useFacebook();
  const d = q.data;
  const [tab, setTabState] = useState<Tab>("overview");
  const [range, setRange] = useState<RangeDays>("28");
  useEffect(() => {
    // on load and on every hash change, so a link to /analytics#audience (or Back) while already here switches the tab
    const read = () => { const t = TABS.find((x) => x.value === window.location.hash.slice(1)); if (t) setTabState(t.value); };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const setTab = (t: Tab) => {
    setTabState(t);
    try { window.history.replaceState(null, "", `#${t}`); } catch { /* the tab still switches */ }
  };
  const w = useMemo(() => (d ? windowOf(d.history, Number(range)) : null), [d, range]);

  const ranged = (tab === "overview" || tab === "audience") && w !== null;
  const link = d?.hasPage ? d.page?.link : null;
  const header = (
    <PageHeader title="Analytics" sub="Is this channel's Page growing, and which Reels break out. Facebook's numbers refresh every few hours.">
      {link && <a href={link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 whitespace-nowrap text-[13px] font-medium text-brand-text hover:underline">Open Page<ExternalLink aria-hidden className="size-3.5" /></a>}
      {ranged && <Segmented label="Range" value={range} onChange={setRange} options={RANGES.map((r) => ({ value: r, label: `${r} days` }))} />}
    </PageHeader>
  );
  if (q.isLoading) return <>{header}<Loading rows={4} /></>;
  if (q.error) return <>{header}<ErrorNote error={q.error} /></>;
  if (!d) return null;
  if (!d.hasPage) return <>{header}<Card><Empty icon={ThumbsUp} title="No Facebook Page for this channel">Pick a channel that posts to Facebook in the channel switcher, or add a Page in config/facebook.json.</Empty></Card></>;

  return (
    <div>
      {header}
      <Tabs value={tab} onChange={setTab} tabs={[...TABS]} />
      {!d.insights && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-warning/40 bg-warning-soft px-4 py-3 text-[13px] text-warning-text">
          <KeyRound aria-hidden className="mt-0.5 size-4 shrink-0" />
          <p>{d.statsAt ? "Likes and comments are in. Plays, reach and watch time need Facebook's read_insights permission: make a new token in Graph API Explorer with it ticked and run npm run fb-token once." : "Waiting for the first Facebook reading. It runs every hour with the Facebook workflow."}</p>
        </div>
      )}
      <div role="tabpanel" aria-label={TABS.find((t) => t.value === tab)!.label}>
        {ranged && <Dates w={w} />}
        <Stagger key={tab} className="space-y-5">
          {tab === "overview" && <Overview d={d} w={w} />}
          {tab === "reels" && <><PlaysCard d={d} /><ReelsCard reels={d.reels} statsAt={d.statsAt} /></>}
          {tab === "audience" && <Audience d={d} w={w} />}
          {tab === "works" && <WorksCard d={d} />}
          {tab === "posts" && <><SocialCard s={d.social} /><ReelTimes page={d.page} /></>}
        </Stagger>
      </div>
    </div>
  );
}

/** Which days the Page numbers cover, and why the newest ones are missing. */
function Dates({ w }: { w: Window }) {
  return (
    <p className="mb-4 text-[12px] text-muted">
      Page numbers for {fmtDayKey(w.now[0]?.day ?? w.from)} to {fmtDayKey(w.to)}{w.now.length < w.days && ` (${w.now.length} of ${w.days} days so far)`}.
      Facebook&apos;s days run on US Pacific time and arrive one or two days late.{w.prev.length < w.days && " No comparison: the days before aren't all there."}
    </p>
  );
}

function ReelTimes({ page }: { page: Facebook["page"] }) {
  if (!page) return null;
  const next = nextSlot(page.times);
  return (
    <Card title="When Reels go out" icon={Clock} description="One ready Short per slot, the newest made in the last 2 days">
      <div className="flex flex-wrap items-center gap-2 text-[13px]">
        {page.times.map((tm) => <Badge key={tm} tone="neutral">{tm} IST</Badge>)}
        {next && <span className="text-ink2">Next: <span className="font-medium text-ink">{next}</span></span>}
      </div>
    </Card>
  );
}
