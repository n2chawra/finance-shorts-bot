"use client";

import { Eye, Lightbulb, type LucideIcon, MessageSquareText, Pause, Rocket, TrendingUp, UserPlus } from "lucide-react";

import { LineChart } from "@/components/charts";
import { Badge, Card, Delta, IconTile, Stat, type Accent, type Tone } from "@/components/ui";
import { BREAKOUT_PLAYS, type Facebook, JUDGE_TOOK_OFF, tookOffOf, type FbStatus, type Growth, type Rate } from "@/lib/facebook";
import { fmtCompact, fmtDayKey, fmtNum } from "@/lib/format";

/*
 * Is the Page growing (owner, 2026-12-23): three tiles, Reel plays gained per day and the week in words. Everything is judged in
 * lib/facebook.ts; these only show it.
 */

const STATUS_TONE: Record<FbStatus, Tone> = { Growing: "good", Flat: "neutral", Falling: "critical", "Too early": "info" };

const num = (v: number | null | undefined) => (v === null || v === undefined ? "—" : fmtCompact(v));
/** "+12", "−3", "0". */
export const signed = (v: number) => (v === 0 ? "0" : `${v > 0 ? "+" : "−"}${fmtCompact(Math.abs(v))}`);
/** "4 of 14" Shorts broke out; "—" when none can be judged. */
export const rate = (r: Rate) => (r.of ? `${r.out} of ${r.of}` : "—");
/** Plays gained against the same number of days before, in %; null when there is nothing to compare with. */
export const playsChange = (g: Growth) => (g.plays !== null && g.playsPrev !== null && g.playsPrev > 0 ? (g.plays / g.playsPrev - 1) * 100 : null);

/** Growing, Flat, Falling or Too early, with the reason on hover. */
export function GrowthBadge({ g }: { g: Growth }) {
  return <span title={g.why}><Badge tone={STATUS_TONE[g.status]} dot>{g.status}</Badge><span className="sr-only">: {g.why}</span></span>;
}

const TooEarly = () => <span className="text-[20px] text-ink2">Too early</span>;

/** Reel plays gained, followers per 1,000 of them and how many Shorts broke out. */
export function GrowthTiles({ d }: { d: Facebook }) {
  const g = d.growth, early = g.days === 0, span = `last ${g.days} days`, now = Date.now();
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
      <Stat label="Reel plays" icon={Eye} accent="lime"
        delta={<GrowthBadge g={g} />}
        value={early ? <TooEarly /> : <span className="flex flex-wrap items-center gap-2 tabular-nums">{num(g.plays)}<Delta value={playsChange(g)} /></span>}
        sub={early ? g.why : `In the ${span}${g.playsPrev === null ? "" : ` · ${g.playsPrev > 0 ? fmtCompact(g.playsPrev) : "none"} in the ${g.days} before`}`} />
      <Stat label="Followers per 1,000 Reel plays" icon={UserPlus} accent="grape"
        value={early ? <TooEarly /> : <span className="tabular-nums">{g.followersPer1k === null ? "—" : g.followersPer1k.toFixed(1).replace("-", "−")}</span>}
        sub={early ? g.why : `New followers against plays, ${span}`} />
      <Stat label="Broke out" icon={Rocket} accent="tang" value={<span className="tabular-nums">{rate(d.breakout7)}</span>}
        sub={<>{d.breakout7.of ? `Shorts of the last 7 days past ${fmtNum(BREAKOUT_PLAYS)} plays` : "No Shorts of the last 7 days to judge yet"} · 28 days: <span className="whitespace-nowrap">{rate(d.breakout28)}</span>
          {/* the Reel judge's winner (owner, 2026-12-31): past 20,000 plays */}
          <span data-testid="took-off" className="mt-1 block">Took off, past {fmtNum(JUDGE_TOOK_OFF)}: <span className="font-medium text-ink2 tabular-nums">{tookOffOf(d.reels, 7, now)}</span> in 7 days · <span className="whitespace-nowrap tabular-nums">{tookOffOf(d.reels, 28, now)} in 28</span></span></>} />
    </div>
  );
}

/** Plays gained per day; the last day is today, still counting. */
export function PlaysCard({ d }: { d: Facebook }) {
  const today = d.daily.at(-1)?.day;
  const days = d.daily.flatMap((x) => (x.plays === null ? [] : [{ day: x.day, plays: x.plays, followers: x.followers }]));
  return (
    <Card title="Reel plays per day" icon={TrendingUp} accent="lime" description="Plays gained by all videos on the Page, India-time days, counted from each Reel's own numbers. Page views on Overview are Facebook's count, on its US days, so the two differ. Today is shaded: it isn't over yet.">
      {days.length > 1
        ? <LineChart height={180} data={days.map((x) => ({ label: fmtDayKey(x.day), value: x.plays, estimated: x.day === today }))} fmt={fmtCompact} fmtFull={(v) => `${fmtNum(v)} plays`}
            ariaLabel={`Facebook plays gained per day, ${fmtDayKey(days[0].day)} to today. Today isn't over yet.`}
            detail={(i) => {
              const x = days[i];
              if (!x) return null;
              return (
                <div className="mt-0.5 text-[11.5px] text-muted">
                  {x.followers !== null && <div>{fmtNum(x.followers)} followers{x.day === today ? " now" : " at the day's end"}</div>}
                  {x.day === today && <div>Today so far</div>}
                </div>
              );
            }} />
        : <p className="text-[13px] text-muted">The line starts after two days of readings.</p>}
    </Card>
  );
}

/** The week in words: what broke out, what stalled, what to try. */
export function VerdictCard({ d }: { d: Facebook }) {
  const rows: { label: string; text: string; icon: LucideIcon; accent: Accent }[] = [
    { label: "Broke out", text: d.verdict.brokeOut, icon: Rocket, accent: "mint" },
    { label: "Stalled", text: d.verdict.stalled, icon: Pause, accent: "surface" },
    { label: "Try next", text: d.verdict.suggestion, icon: Lightbulb, accent: "sun" },
  ];
  return (
    <Card title="This week in words" icon={MessageSquareText} accent="sky" description="Videos posted in the last 7 days">
      <dl className="space-y-3.5">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[24px_1fr] gap-x-3">
            <dt className="col-span-2 flex items-center gap-3 text-[12.5px] font-semibold text-ink"><IconTile icon={r.icon} accent={r.accent} size="sm" />{r.label}</dt>
            <dd className="col-start-2 break-words text-[13px] leading-snug text-ink2">{r.text}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
