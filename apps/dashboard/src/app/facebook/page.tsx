"use client";

import { Clock, Crown, ExternalLink, Eye, Heart, KeyRound, MessageCircle, Repeat2, Share2, ThumbsUp, Timer, TrendingUp, UserPlus, Users } from "lucide-react";

import { LineChart, Sparkline } from "@/components/charts";
import { Badge, Card, Empty, ErrorNote, Loading, Meter, PageHeader, Stagger, Stat, Thumb, VideoLink } from "@/components/ui";
import { type FbReel, nextSlot } from "@/lib/facebook";
import { fmtCompact, fmtDayKey, fmtRelative } from "@/lib/format";
import { useFacebook } from "@/lib/queries";

/*
 * Facebook (owner, 2026-12-14): how the channel's Reels do on its Facebook Page. Plays, reach, watch time,
 * reactions and follows come from Facebook every few hours (workers/facebook-stats.ts); the YouTube views of the
 * same Short sit next to them.
 */

const num = (v: number | null | undefined) => (v === null || v === undefined ? "—" : fmtCompact(v));
const pct = (v: number | null) => (v === null ? "—" : `${Math.round(v * 100)}%`);
const secs = (v: number | null) => (v === null ? "—" : `${v.toFixed(1)}s`);
const thumb = (id: string) => `/api/media/${id}/thumbnail`;

function FbLink({ r, children = "Open" }: { r: FbReel; children?: React.ReactNode }) {
  return (
    <a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[12px] text-brand-text hover:underline">
      {children}<ExternalLink aria-hidden className="size-3" />
    </a>
  );
}

/** The three best Reels by plays (or by reactions while plays aren't in yet). */
function Podium({ reels, byPlays }: { reels: FbReel[]; byPlays: boolean }) {
  const score = (r: FbReel) => (byPlays ? r.plays ?? 0 : (r.likes ?? 0) + (r.comments ?? 0) + (r.shares ?? 0));
  const top = [...reels].sort((a, b) => score(b) - score(a)).filter((r) => score(r) > 0).slice(0, 3);
  if (!top.length) return <p className="text-[13px] text-muted">No Reel has {byPlays ? "plays" : "reactions"} yet. The first numbers come in within a few hours of posting.</p>;
  const medal = ["text-warning", "text-muted", "text-warning-text"];
  return (
    <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {top.map((r, i) => (
        <li key={r.id} className="flex gap-3 rounded-xl border border-ring bg-surface-2 p-3">
          <Thumb src={thumb(r.id)} alt="" className="w-16" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold"><Crown aria-hidden className={`size-3.5 ${medal[i]}`} />#{i + 1}</div>
            <VideoLink id={r.id} className="mt-1 line-clamp-2 text-[12.5px] font-medium">{r.title}</VideoLink>
            <div className="mt-1.5 text-[20px] font-semibold tabular-nums leading-none">{fmtCompact(score(r))}</div>
            <div className="mt-0.5 text-[11.5px] text-muted">{byPlays ? "plays" : "reactions"}{r.watchShare !== null ? ` · ${pct(r.watchShare)} watched` : ""}</div>
            <div className="mt-1.5"><FbLink r={r}>On Facebook</FbLink></div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Facebook plays against YouTube views for each Short that has both. */
function Versus({ reels }: { reels: FbReel[] }) {
  const both = reels.filter((r) => r.plays !== null && r.ytViews !== null).slice(0, 6);
  if (!both.length) return <p className="text-[13px] text-muted">Shown once Reels have Facebook plays and their Shorts have YouTube views.</p>;
  const fb = both.reduce((a, r) => a + r.plays!, 0);
  const yt = both.reduce((a, r) => a + r.ytViews!, 0);
  const max = Math.max(1, ...both.flatMap((r) => [r.plays!, r.ytViews!]));
  return (
    <>
      <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-xl border border-ring bg-surface-2 px-4 py-3">
        <span className="text-[13px] text-ink2">Same {both.length} Shorts:</span>
        <span className="text-[15px] font-semibold tabular-nums">Facebook {fmtCompact(fb)}</span>
        <span className="text-muted">vs</span>
        <span className="text-[15px] font-semibold tabular-nums">YouTube {fmtCompact(yt)}</span>
        {yt > 0 && <Badge tone={fb >= yt ? "good" : "info"}>{fb >= yt ? `Facebook ${(fb / yt).toFixed(1)}×` : `Facebook is ${Math.round((fb / yt) * 100)}% of YouTube`}</Badge>}
      </div>
      <ul className="space-y-3">
        {both.map((r) => (
          <li key={r.id} className="text-[12.5px]">
            <VideoLink id={r.id} className="line-clamp-1 font-medium">{r.title}</VideoLink>
            <div className="mt-1 grid grid-cols-[64px_1fr_48px] items-center gap-x-2 gap-y-1">
              <span className="text-muted">Facebook</span><Meter value={r.plays!} max={max} label={`Facebook plays of ${r.title}`} tone="brand" /><span className="text-right tabular-nums">{fmtCompact(r.plays!)}</span>
              <span className="text-muted">YouTube</span><Meter value={r.ytViews!} max={max} label={`YouTube views of ${r.title}`} tone="series" /><span className="text-right tabular-nums">{fmtCompact(r.ytViews!)}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Table({ reels }: { reels: FbReel[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left text-[13px]">
        <thead className="border-b border-line text-[11.5px] font-medium uppercase tracking-wide text-muted">
          <tr>
            <th className="px-5 py-2.5">Reel</th>
            <th className="px-3 py-2.5">Posted</th>
            <th className="w-[150px] px-3 py-2.5">Plays</th>
            <th className="px-3 py-2.5 text-right">Reached</th>
            <th className="px-3 py-2.5 text-right">Avg watch</th>
            <th className="px-3 py-2.5 text-right"><Heart aria-label="Likes" className="ml-auto size-3.5" /></th>
            <th className="px-3 py-2.5 text-right"><MessageCircle aria-label="Comments" className="ml-auto size-3.5" /></th>
            <th className="px-3 py-2.5 text-right"><Share2 aria-label="Shares" className="ml-auto size-3.5" /></th>
            <th className="px-3 py-2.5 text-right"><UserPlus aria-label="Follows" className="ml-auto size-3.5" /></th>
            <th className="px-3 py-2.5 text-right">YouTube</th>
            <th className="px-5 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {reels.map((r) => (
            <tr key={r.id} className="align-middle">
              <td className="max-w-[300px] px-5 py-2.5">
                <div className="flex items-center gap-3">
                  <Thumb src={thumb(r.id)} alt="" className="w-9" />
                  <div className="min-w-0">
                    <VideoLink id={r.id} className="line-clamp-2 font-medium">{r.title}</VideoLink>
                    {r.manual && <Badge tone="neutral">Posted by hand</Badge>}
                  </div>
                </div>
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-ink2">{r.postedAt ? fmtRelative(r.postedAt) : "—"}</td>
              <td className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-11 font-semibold tabular-nums">{num(r.plays)}</span>
                  {r.spark.length > 1 && <div className="w-20"><Sparkline values={r.spark} height={22} /></div>}
                </div>
              </td>
              <td className="px-3 py-2.5 text-right tabular-nums">{num(r.reach)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{secs(r.avgWatchSec)}{r.watchShare !== null && <span className="text-muted"> · {pct(r.watchShare)}</span>}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{num(r.likes)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{num(r.comments)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{num(r.shares)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{num(r.follows)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums text-ink2">{num(r.ytViews)}</td>
              <td className="px-5 py-2.5 text-right"><FbLink r={r} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function FacebookPage() {
  const q = useFacebook();
  const d = q.data;
  const header = <PageHeader title="Facebook" sub="How this channel's Reels do on its Facebook Page: plays, watch time, reactions and follows, next to the same Short on YouTube. Facebook's numbers refresh every few hours." />;
  if (q.isLoading) return <>{header}<Loading rows={6} /></>;
  if (q.error) return <>{header}<ErrorNote error={q.error} /></>;
  if (!d) return null;
  if (!d.hasPage) return <>{header}<Card><Empty icon={ThumbsUp} title="No Facebook Page for this channel">Kaise Chalta Hai and India maps post to Facebook. Pick one of them in the channel switcher, or add a Page in config/facebook.json.</Empty></Card></>;

  const t = d.totals;
  const next = d.page ? nextSlot(d.page.times) : null;
  const avgPlays = t.plays !== null && t.reels ? t.plays / t.reels : null;

  return (
    <Stagger>
      {header}

      {!d.insights && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-warning/40 bg-warning-soft px-4 py-3 text-[13px] text-warning-text">
          <KeyRound aria-hidden className="mt-0.5 size-4 shrink-0" />
          <p>{d.statsAt ? "Likes and comments are in. Plays, reach and watch time need Facebook's read_insights permission: make a new token in Graph API Explorer with it ticked and run npm run fb-token once." : "Waiting for the first Facebook reading. It runs every hour with the Facebook workflow."}</p>
        </div>
      )}

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Page followers" icon={Users} accent="sky" value={<span className="tabular-nums">{num(d.page?.followers)}</span>}
          sub={d.page ? <>{d.page.name}{d.page.link && <> · <a href={d.page.link} target="_blank" rel="noreferrer" className="hover:underline">open Page</a></>}</> : "Not read yet"}
          chart={d.page && d.page.followerSeries.length > 1 ? <Sparkline values={d.page.followerSeries} /> : undefined} />
        <Stat label="Reel plays" icon={Eye} accent="lime" value={<span className="tabular-nums">{num(t.plays)}</span>}
          sub={`${t.reels} Reels${avgPlays !== null ? ` · ${fmtCompact(avgPlays)} each on average` : ""}${t.reach !== null ? ` · ${fmtCompact(t.reach)} people reached` : ""}`} />
        <Stat label="Average watch" icon={Timer} accent="grape" value={<span className="tabular-nums">{secs(t.avgWatchSec)}</span>}
          sub={t.watchShare !== null ? `${pct(t.watchShare)} of each Reel, on average` : "Watch time comes with insights"} />
        <Stat label="Reactions" icon={Heart} accent="pink" value={<span className="tabular-nums">{fmtCompact(t.likes + t.comments + t.shares)}</span>}
          sub={`${fmtCompact(t.likes)} likes · ${fmtCompact(t.comments)} comments · ${fmtCompact(t.shares)} shares${t.engagement !== null ? ` · ${pct(t.engagement)} of plays` : ""}${t.follows ? ` · ${t.follows} follows` : ""}`} />
      </div>

      <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card title="Plays over time" icon={TrendingUp} accent="lime" description="Every Reel's plays added up, at the end of each day">
          {d.daily.length > 1 && d.insights
            ? <LineChart data={d.daily.map((p) => ({ label: fmtDayKey(p.day), value: p.plays }))} fmt={fmtCompact} ariaLabel="Facebook plays over time" />
            : <p className="text-[13px] text-muted">The line starts after two days of readings with plays.</p>}
        </Card>
        <Card title="Facebook vs YouTube" icon={Repeat2} accent="sky" description="The same Shorts: Facebook plays against YouTube views">
          <Versus reels={d.reels} />
        </Card>
      </div>

      <Card className="mb-5" title="Best Reels" icon={Crown} accent="sun" description={d.insights ? "The three most played" : "The three with the most likes, comments and shares"}>
        <Podium reels={d.reels} byPlays={d.insights} />
      </Card>

      <Card flush title="Every Reel" icon={ThumbsUp} accent="pink" description={`${d.reels.length} Reels on the Page, newest first`}
        action={d.statsAt ? <span className="text-[12px] text-muted">Read {fmtRelative(d.statsAt)}</span> : undefined}>
        {d.reels.length ? <Table reels={d.reels} /> : <Empty icon={ThumbsUp} title="No Reels yet">The first one goes out at the next slot.</Empty>}
      </Card>

      {d.page && (
        <Card className="mt-5" title="When Reels go out" icon={Clock} description="One ready Short per slot, the newest made in the last 2 days">
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            {d.page.times.map((tm) => <Badge key={tm} tone="neutral">{tm} IST</Badge>)}
            {next && <span className="text-ink2">Next: <span className="font-medium text-ink">{next}</span></span>}
          </div>
        </Card>
      )}
    </Stagger>
  );
}
