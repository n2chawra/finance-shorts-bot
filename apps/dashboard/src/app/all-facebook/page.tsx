"use client";

import { ArrowRight, Award, Clock, Crown, ExternalLink, Eye, Globe2, Heart, KeyRound, Scale, ThumbsUp, Timer, Users } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { MultiLineChart, Sparkline } from "@/components/charts";
import { Badge, Card, Empty, ErrorNote, Loading, PageHeader, Stagger, Stat, Thumb, VideoLink } from "@/components/ui";
import { channelBrand, channelColors } from "@/lib/channel-brand";
import { type FacebookOfChannel, nextSlot, socialTimes, socialTotals } from "@/lib/facebook";
import { fmtCompact, fmtDayKey, fmtNum, fmtRelative } from "@/lib/format";
import { useFacebookAll, useSwitchChannel } from "@/lib/queries";

/*
 * All Facebook pages (owner, 2026-12-17: "just like all channels tab make one all channels for all facebook pages"):
 * every channel's Facebook Page side by side, not scoped to the switcher. "Open" switches to the channel's own
 * Facebook tab.
 */

const num = (v: number | null | undefined) => (v === null || v === undefined ? "—" : fmtCompact(v));
const pct = (v: number | null) => (v === null ? "—" : `${Math.round(v * 100)}%`);
const secs = (v: number | null) => (v === null ? "—" : `${v.toFixed(1)}s`);
const reactions = (p: FacebookOfChannel) => p.totals.likes + p.totals.comments + p.totals.shares;

function Avatar({ id, name, size = 40 }: { id: string; name: string; size?: number }) {
  const b = channelBrand(id, name);
  if (b.logo) return <Image src={b.logo} alt="" width={size} height={size} className="shrink-0 rounded-xl object-cover shadow-xs" style={{ width: size, height: size }} />;
  return <span aria-hidden className="grid shrink-0 place-items-center rounded-xl text-[14px] font-semibold text-white shadow-xs" style={{ background: b.accent, width: size, height: size }}>{b.initials}</span>;
}

function Metric({ label, value, sub }: { label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-[11.5px] text-muted">{label}</div>
      <div className="mt-0.5 text-[18px] font-semibold tabular-nums leading-tight">{value}</div>
      {sub && <div className="mt-0.5 text-[11.5px] text-muted">{sub}</div>}
    </div>
  );
}

function PageCard({ p }: { p: FacebookOfChannel }) {
  const router = useRouter();
  const switchTo = useSwitchChannel();
  const open = () => { switchTo(p.channel); router.push("/facebook"); };
  const best = [...p.reels].sort((a, b) => (b.plays ?? 0) - (a.plays ?? 0))[0];
  const next = p.page ? nextSlot(p.page.times) : null;
  const images = socialTotals(p.social.items), failed = p.social.items.filter((x) => x.state === "failed").length;
  const nextImage = nextSlot([...socialTimes(p.social, "post"), ...socialTimes(p.social, "story")]);
  return (
    <Card>
      <div data-testid={`fb-page-${p.channel}`} className="flex items-start gap-3">
        <Avatar id={p.channel} name={p.channelName} />
        <div className="min-w-0 flex-1">
          <h2 className="line-clamp-2 text-[15px] font-semibold leading-tight tracking-[-0.01em]">{p.page?.name ?? p.channelName}</h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {p.insights ? <Badge tone="good" dot>Insights on</Badge> : <Badge tone="warning" dot>No plays yet</Badge>}
            {p.page?.link && <a href={p.page.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[12px] text-brand-text hover:underline">Page<ExternalLink aria-hidden className="size-3" /></a>}
          </div>
        </div>
        <button type="button" onClick={open} aria-label={`Open ${p.channelName}'s Facebook tab`}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[12.5px] font-medium text-brand-text hover:bg-surface-3">
          Open<ArrowRight aria-hidden className="size-3.5" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
        <Metric label="Followers" value={num(p.page?.followers)} sub={p.page && p.page.followerSeries.length > 1 ? <div className="mt-1 w-24"><Sparkline values={p.page.followerSeries} height={20} /></div> : undefined} />
        <Metric label="Reel plays" value={num(p.totals.plays)} sub={`${p.totals.reels} Reels${p.totals.plays !== null && p.totals.reels ? ` · ${fmtCompact(p.totals.plays / p.totals.reels)} each` : ""}`} />
        <Metric label="Average watch" value={secs(p.totals.avgWatchSec)} sub={p.totals.watchShare !== null ? `${pct(p.totals.watchShare)} of each Reel` : undefined} />
        <Metric label="Reactions" value={fmtCompact(reactions(p))} sub={`${fmtCompact(p.totals.likes)} likes · ${fmtCompact(p.totals.shares)} shares${p.totals.follows ? ` · ${p.totals.follows} follows` : ""}`} />
      </div>

      <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-[12.5px]">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="shrink-0 text-muted">Best Reel</dt>
          <dd className="min-w-0 text-right">{best && (best.plays ?? 0) > 0 ? <VideoLink id={best.id} className="line-clamp-1 font-medium">{best.title} · {fmtCompact(best.plays!)}</VideoLink> : <span className="text-muted">—</span>}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="shrink-0 text-muted">Next Reel</dt>
          <dd className="text-right">{next ?? <span className="text-muted">—</span>}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="shrink-0 text-muted">Image posts and Stories</dt>
          <dd className="text-right">{images.count ? `${images.count} · ${num(images.reach)} reached · ${num(images.shares)} shares` : <span className="text-muted">none yet</span>}{failed > 0 && <span className="text-critical-text"> · {failed} failed</span>}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="shrink-0 text-muted">Next image post or Story</dt>
          <dd className="text-right">{nextImage ?? <span className="text-muted">—</span>}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="shrink-0 text-muted">Read</dt>
          <dd className="text-right text-ink2">{p.statsAt ? fmtRelative(p.statsAt) : "not yet"}</dd>
        </div>
      </dl>
    </Card>
  );
}

const COLS: { key: string; label: string; get: (p: FacebookOfChannel) => number | null; fmt: (n: number) => string }[] = [
  { key: "followers", label: "Followers", get: (p) => p.page?.followers ?? null, fmt: fmtCompact },
  { key: "reels", label: "Reels", get: (p) => p.totals.reels, fmt: fmtNum },
  { key: "plays", label: "Plays", get: (p) => p.totals.plays, fmt: fmtCompact },
  { key: "each", label: "Plays / Reel", get: (p) => (p.totals.plays !== null && p.totals.reels ? p.totals.plays / p.totals.reels : null), fmt: fmtCompact },
  { key: "watch", label: "Watched", get: (p) => p.totals.watchShare, fmt: (n) => pct(n) },
  { key: "eng", label: "Reactions / play", get: (p) => p.totals.engagement, fmt: (n) => `${(n * 100).toFixed(1)}%` },
  { key: "follows", label: "Follows", get: (p) => p.totals.follows, fmt: fmtNum },
];

function Comparison({ pages, colors }: { pages: FacebookOfChannel[]; colors: Map<string, string> }) {
  const days = [...new Set(pages.flatMap((p) => p.daily.map((d) => d.day)))].sort();
  const series = pages.filter((p) => p.insights).map((p) => {
    const by = new Map(p.daily.map((d) => [d.day, d.plays]));
    return { key: p.channel, label: p.page?.name ?? p.channelName, color: colors.get(p.channel)!, values: days.map((d) => by.get(d) ?? null) };
  });
  const leaders = new Map(COLS.map((col) => {
    const vals = pages.map(col.get).filter((v): v is number => v !== null);
    return [col.key, vals.length > 1 ? Math.max(...vals) : null];
  }));
  return (
    <Card title="Side by side" icon={Scale} accent="sky" className="mt-5" description="Every Reel's plays added up per Page, at the end of each day, and who leads on each measure">
      {days.length < 2 || !series.length ? <Empty title="No daily plays yet">The line starts after two days of readings with plays.</Empty> : (
        <>
          <MultiLineChart labels={days.map(fmtDayKey)} series={series} fmt={fmtCompact} fmtFull={(n) => `${fmtNum(n)} plays`} />
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px] text-ink2">
            {series.map((s) => <span key={s.key} className="flex items-center gap-1.5"><span aria-hidden className="h-0.5 w-4 rounded-full" style={{ background: s.color }} />{s.label}</span>)}
          </div>
        </>
      )}
      <div className="-mx-5 mt-5 overflow-x-auto border-t border-line">
        <table className="w-full min-w-[720px] text-[13px]">
          <thead>
            <tr className="border-b border-line text-left text-[11.5px] text-muted">
              <th className="px-5 py-2.5 font-medium">Page</th>
              {COLS.map((col) => <th key={col.key} className="px-3 py-2.5 text-right font-medium">{col.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {pages.map((p) => (
              <tr key={p.channel} className="border-b border-line last:border-0">
                <td className="px-5 py-2.5"><span className="flex items-center gap-2 font-medium"><span aria-hidden className="size-2 rounded-full" style={{ background: colors.get(p.channel) }} />{p.page?.name ?? p.channelName}</span></td>
                {COLS.map((col) => {
                  const v = col.get(p);
                  const lead = v !== null && leaders.get(col.key) === v;
                  return (
                    <td key={col.key} className="px-3 py-2.5 text-right tabular-nums">
                      {v === null ? <span className="text-muted">—</span>
                        : <span className={lead ? "inline-flex items-center gap-1 rounded-full bg-good-soft px-2 py-0.5 font-semibold text-good-text" : ""}>{lead && <Award aria-label="Leader" className="size-3.5" />}{col.fmt(v)}</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/** The five most played Reels across every Page. */
function BestReels({ pages, colors }: { pages: FacebookOfChannel[]; colors: Map<string, string> }) {
  const rows = pages.flatMap((p) => p.reels.map((r) => ({ r, p }))).filter(({ r }) => (r.plays ?? 0) > 0)
    .sort((a, b) => b.r.plays! - a.r.plays!).slice(0, 5);
  return (
    <Card className="mt-5" title="Best Reels on every Page" icon={Crown} accent="sun" description="The five most played">
      {!rows.length ? <p className="text-[13px] text-muted">No Reel has plays yet.</p> : (
        <ol className="divide-y divide-line">
          {rows.map(({ r, p }, i) => (
            <li key={r.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <span className="w-5 text-right text-[12px] font-semibold text-muted">{i + 1}</span>
              <Thumb src={`/api/media/${r.id}/thumbnail`} alt="" className="w-9" />
              <div className="min-w-0 flex-1">
                <VideoLink id={r.id} className="line-clamp-1 text-[13px] font-medium">{r.title}</VideoLink>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-muted">
                  <span aria-hidden className="size-2 rounded-full" style={{ background: colors.get(p.channel) }} />{p.page?.name ?? p.channelName}
                  {r.postedAt && <> · {fmtRelative(r.postedAt)}</>}{r.watchShare !== null && <> · {pct(r.watchShare)} watched</>}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[15px] font-semibold tabular-nums">{fmtCompact(r.plays!)}</div>
                <a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11.5px] text-brand-text hover:underline">Facebook<ExternalLink aria-hidden className="size-3" /></a>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

export default function AllFacebookPage() {
  const q = useFacebookAll();
  const header = <PageHeader title="All Facebook pages" sub="Every channel's Facebook Page side by side: followers, Reel plays, watch time and reactions. Facebook's numbers refresh every few hours." />;
  if (q.isLoading) return <>{header}<Loading rows={6} /></>;
  if (q.error) return <>{header}<ErrorNote error={q.error} /></>;
  const pages = q.data?.pages ?? [];
  if (!pages.length) return <>{header}<Card><Empty icon={Globe2} title="No Facebook Pages yet">Add a Page in config/facebook.json and its Reels show here after the first post.</Empty></Card></>;

  const colors = channelColors(pages.map((p) => p.channel));
  const withPlays = pages.filter((p) => p.totals.plays !== null);
  const plays = withPlays.length ? withPlays.reduce((a, p) => a + p.totals.plays!, 0) : null;
  const followers = pages.reduce((a, p) => a + (p.page?.followers ?? 0), 0);
  const reels = pages.reduce((a, p) => a + p.totals.reels, 0);
  const watched = pages.filter((p) => p.totals.avgWatchSec !== null);
  const avgWatch = watched.length ? watched.reduce((a, p) => a + p.totals.avgWatchSec! * p.totals.reels, 0) / Math.max(1, watched.reduce((a, p) => a + p.totals.reels, 0)) : null;
  const noInsights = pages.filter((p) => !p.insights);

  return (
    <Stagger>
      {header}

      {noInsights.length > 0 && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-warning/40 bg-warning-soft px-4 py-3 text-[13px] text-warning-text">
          <KeyRound aria-hidden className="mt-0.5 size-4 shrink-0" />
          <p>No plays yet for {noInsights.map((p) => p.page?.name ?? p.channelName).join(", ")}: plays, reach and watch time need the read_insights permission on the Page token (npm run fb-token), or the first reading hasn&apos;t run.</p>
        </div>
      )}

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Followers" icon={Users} accent="sky" value={<span className="tabular-nums">{fmtCompact(followers)}</span>} sub={`${pages.length} Pages`} />
        <Stat label="Reel plays" icon={Eye} accent="lime" value={<span className="tabular-nums">{num(plays)}</span>} sub={`${reels} Reels${plays !== null && reels ? ` · ${fmtCompact(plays / reels)} each on average` : ""}`} />
        <Stat label="Average watch" icon={Timer} accent="grape" value={<span className="tabular-nums">{secs(avgWatch)}</span>} sub="Per Reel, every Page" />
        <Stat label="Reactions" icon={Heart} accent="pink" value={<span className="tabular-nums">{fmtCompact(pages.reduce((a, p) => a + reactions(p), 0))}</span>}
          sub={`${fmtCompact(pages.reduce((a, p) => a + p.totals.follows, 0))} follows from Reels`} />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {pages.map((p) => <PageCard key={p.channel} p={p} />)}
      </div>

      <Comparison pages={pages} colors={colors} />
      <BestReels pages={pages} colors={colors} />

      <p className="mt-4 flex items-center gap-1.5 text-[11.5px] text-muted"><Clock aria-hidden className="size-3" />&ldquo;Open&rdquo; switches the dashboard to that channel&apos;s Facebook tab. <ThumbsUp aria-hidden className="ml-1 size-3" /> Times are IST.</p>
    </Stagger>
  );
}
