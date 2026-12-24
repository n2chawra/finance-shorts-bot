"use client";

import { ArrowRight, ExternalLink, Globe2, KeyRound, MessageSquareText, TrendingUp, Users } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { MultiLineChart, Sparkline } from "@/components/charts";
import { GrowthBadge, playsChange, rate, signed } from "@/components/facebook/growth";
import { Card, Delta, Empty, ErrorNote, Loading, PageHeader, Stagger, VideoLink } from "@/components/ui";
import { channelBrand, channelColors } from "@/lib/channel-brand";
import { BREAKOUT_PLAYS, type FacebookOfChannel } from "@/lib/facebook";
import { fmtCompact, fmtDayKey, fmtNum, fmtRelative } from "@/lib/format";
import { useFacebookAll, useSwitchChannel } from "@/lib/queries";

/*
 * All Facebook pages (owner, 2026-12-17; growth view 2026-12-23): one row per Page, not scoped to the switcher: is it
 * growing, and why. "Open" switches to the channel's own Facebook tab.
 */

const num = (v: number | null | undefined) => (v === null || v === undefined ? "—" : fmtCompact(v));
const nameOf = (p: FacebookOfChannel) => p.page?.name ?? p.channelName;

function Avatar({ id, name, size = 32 }: { id: string; name: string; size?: number }) {
  const b = channelBrand(id, name);
  if (b.logo) return <Image src={b.logo} alt="" width={size} height={size} className="shrink-0 rounded-lg object-cover shadow-xs" style={{ width: size, height: size }} />;
  return <span aria-hidden className="grid shrink-0 place-items-center rounded-lg text-[12px] font-semibold text-white shadow-xs" style={{ background: b.accent, width: size, height: size }}>{b.initials}</span>;
}

const Sub = ({ children }: { children: React.ReactNode }) => <div className="mt-0.5 whitespace-nowrap text-[11.5px] font-normal text-muted">{children}</div>;

function PageRow({ p, color }: { p: FacebookOfChannel; color: string }) {
  const router = useRouter();
  const switchTo = useSwitchChannel();
  const g = p.growth, early = g.days === 0;
  // today isn't over, so it would always look like a drop
  const line = p.daily.slice(0, -1).flatMap((d) => (d.plays === null ? [] : [d.plays]));
  return (
    <tr data-testid={`fb-page-${p.channel}`} className="align-middle">
      {/* on a phone the Page stays in view while followers and plays scroll (2026-12-24) */}
      <th scope="row" className="px-5 py-3 text-left font-normal max-md:px-3 max-md:sticky max-md:left-0 max-md:z-[1] max-md:bg-surface max-md:shadow-[inset_-1px_0_0_var(--color-line)]">
        <div className="flex items-center gap-3">
          <Avatar id={p.channel} name={p.channelName} />
          <div className="min-w-0">
            <div className="font-semibold">{nameOf(p)}</div>
            <Sub>
              {p.page?.link && <><a href={p.page.link} target="_blank" rel="noreferrer" aria-label={`Open ${nameOf(p)} on Facebook`} className="inline-flex items-center gap-1 text-brand-text hover:underline">Page<ExternalLink aria-hidden className="size-3" /></a> · </>}
              {p.statsAt ? `Read ${fmtRelative(p.statsAt)}` : "Not read yet"}
            </Sub>
          </div>
        </div>
      </th>
      <td className="px-3 py-3"><GrowthBadge g={g} /></td>
      <td className="px-3 py-3 text-right tabular-nums">
        <span className="font-semibold">{num(p.page?.followers)}</span>
        <Sub>{g.followers === null ? "—" : `${signed(g.followers)} in ${g.days} days`}</Sub>
      </td>
      <td className="px-3 py-3 text-right tabular-nums">
        <span className="inline-flex items-center gap-1.5 font-semibold"><Delta value={playsChange(g)} />{num(g.plays)}</span>
        <Sub>{early ? "Too early" : `last ${g.days} days${g.playsPrev === null ? "" : `, ${fmtCompact(g.playsPrev)} before`}`}</Sub>
      </td>
      <td className="px-3 py-3 text-right tabular-nums">{g.followersPer1k === null ? "—" : g.followersPer1k.toFixed(1).replace("-", "−")}</td>
      <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums">{rate(p.breakout7)}</td>
      <td className="px-3 py-3">
        {line.length > 1
          ? <div role="img" aria-label={`Plays per day over ${line.length} days, ${fmtNum(line.at(-1) ?? 0)} yesterday`} className="w-28"><Sparkline values={line} height={26} color={color} /></div>
          : <span className="text-muted">—</span>}
      </td>
      <td className="px-5 py-3 text-right">
        <button type="button" onClick={() => { switchTo(p.channel); router.push("/facebook"); }} aria-label={`Open ${p.channelName}'s Facebook tab`}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12.5px] font-medium text-brand-text hover:bg-surface-3">
          Open<ArrowRight aria-hidden className="size-3.5" />
        </button>
      </td>
    </tr>
  );
}

function PagesTable({ pages, colors }: { pages: FacebookOfChannel[]; colors: Map<string, string> }) {
  return (
    <Card flush title="Is each Page growing" icon={Users} accent="sky"
      description={`Whole days only, against the same number of days before. Broke out means a Short of the last 7 days passed ${fmtNum(BREAKOUT_PLAYS)} plays.`}>
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[980px] text-[13px]">
          <thead className="border-b border-line text-left text-[11.5px] text-muted">
            <tr>
              <th scope="col" className="px-5 py-2.5 font-medium max-md:sticky max-md:left-0 max-md:z-[1] max-md:bg-surface max-md:shadow-[inset_-1px_0_0_var(--color-line)]">Page</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Followers</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Plays gained</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Followers per 1,000 plays</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Broke out, 7 days</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Plays per day</th>
              <th scope="col" className="px-5 py-2.5"><span className="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">{pages.map((p) => <PageRow key={p.channel} p={p} color={colors.get(p.channel)!} />)}</tbody>
        </table>
      </div>
    </Card>
  );
}

/** Plays gained per day, one line per Page. */
function DailyPlays({ pages, colors }: { pages: FacebookOfChannel[]; colors: Map<string, string> }) {
  const read = pages.filter((p) => p.daily.some((d) => d.plays !== null));
  const days = [...new Set(read.flatMap((p) => p.daily.flatMap((d) => (d.plays === null ? [] : [d.day]))))].sort();
  const series = read.map((p) => {
    const by = new Map(p.daily.map((d) => [d.day, d.plays]));
    return { key: p.channel, label: nameOf(p), color: colors.get(p.channel)!, values: days.map((d) => by.get(d) ?? null) };
  });
  return (
    <Card title="Plays gained per day" icon={TrendingUp} accent="lime" description="Each Page's new plays that day. The last day is today and isn't over, so its line ends low.">
      {days.length < 2 ? <p className="text-[13px] text-muted">The lines start after two days of readings with plays.</p> : (
        <>
          <MultiLineChart height={220} labels={days.map((d, i) => (i === days.length - 1 ? "Today so far" : fmtDayKey(d)))} series={series} fmt={fmtCompact} fmtFull={(v) => `${fmtNum(v)} plays`} />
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px] text-ink2">
            {series.map((s) => <span key={s.key} className="flex items-center gap-1.5"><span aria-hidden className="h-0.5 w-4 rounded-full" style={{ background: s.color }} />{s.label}</span>)}
          </div>
        </>
      )}
    </Card>
  );
}

function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[84px_1fr] gap-x-3">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-ink2">{children}</dd>
    </div>
  );
}

/** The last 7 days of each Page in words. */
function Verdicts({ pages, colors }: { pages: FacebookOfChannel[]; colors: Map<string, string> }) {
  return (
    <Card flush title="The week in words" icon={MessageSquareText} accent="sun" description="What each Page posted in the last 7 days, and what to try next">
      <ul className="divide-y divide-line">
        {pages.map((p) => {
          const { best7: best, social7: social } = p;
          return (
            <li key={p.channel} className="px-5 py-4 text-[13px] leading-snug">
              <h3 className="mb-2 flex items-center gap-2 font-semibold"><span aria-hidden className="size-2 rounded-full" style={{ background: colors.get(p.channel) }} />{nameOf(p)}</h3>
              <dl className="grid grid-cols-1 gap-x-8 gap-y-1.5 lg:grid-cols-2">
                <Line label="Broke out">{p.verdict.brokeOut}</Line>
                <Line label="Best video">
                  {best ? <><VideoLink id={best.id} className="font-medium text-ink">{best.title}</VideoLink> · {num(best.plays)} plays · <a href={best.url} target="_blank" rel="noreferrer" aria-label={`Open ${best.title} on Facebook`} className="inline-flex items-center gap-1 whitespace-nowrap text-brand-text hover:underline">Facebook<ExternalLink aria-hidden className="size-3" /></a></> : "None with plays yet"}
                </Line>
                <Line label="Stalled">{p.verdict.stalled}</Line>
                <Line label="Images">
                  {social.posted ? `${social.posted} image posts and Stories${social.reach === null ? "" : ` · ${fmtCompact(social.reach)} reached`}` : "No image posts or Stories"}
                  {social.failed > 0 && <span className="text-critical-text"> · {social.failed} failed</span>}
                </Line>
                <Line label="Try next"><span className="text-ink">{p.verdict.suggestion}</span></Line>
              </dl>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export default function AllFacebookPage() {
  const q = useFacebookAll();
  const header = <PageHeader title="All Facebook pages" sub="Which Pages are growing, and why. Facebook's numbers refresh every few hours." />;
  if (q.isLoading) return <>{header}<Loading rows={3} /></>;
  if (q.error) return <>{header}<ErrorNote error={q.error} /></>;
  const pages = q.data?.pages ?? [];
  if (!pages.length) return <>{header}<Card><Empty icon={Globe2} title="No Facebook Pages yet">Add a Page in config/facebook.json and its Reels show here after the first post.</Empty></Card></>;

  const colors = channelColors(pages.map((p) => p.channel));
  const noPlays = pages.filter((p) => p.totals.plays === null);

  return (
    <Stagger>
      {header}
      <div className="space-y-5">
        {noPlays.length > 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning-soft px-4 py-3 text-[13px] text-warning-text">
            <KeyRound aria-hidden className="mt-0.5 size-4 shrink-0" />
            <p>No plays yet for {noPlays.map(nameOf).join(", ")}: either the first reading hasn&apos;t run, or the Page token needs the read_insights permission (npm run fb-token).</p>
          </div>
        )}
        <PagesTable pages={pages} colors={colors} />
        <DailyPlays pages={pages} colors={colors} />
        <Verdicts pages={pages} colors={colors} />
      </div>
    </Stagger>
  );
}
