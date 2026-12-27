"use client";

import { ArrowDown, ArrowUp, CalendarCheck, ClipboardCheck, ListChecks, ListOrdered, Star, Target, Trophy } from "lucide-react";

import { Badge, Card, Empty, ErrorNote, Loading, Meter, PageHeader, Stagger, Stat, type Tone, VideoLink, Why } from "@/components/ui";
import { BREAKOUT_PLAYS } from "@/lib/facebook";
import { fmtCompact, fmtDateTime, fmtDayKey, fmtNum, istDay } from "@/lib/format";
import { useReviewer } from "@/lib/queries";
import { ENOUGH, isLate, lastReview, type OpenTopic, outcome, type Reviewer, type ScoredTopic, swapped } from "@/lib/reviewer";

/* The Reel reviewer (owner, 2026-12-27): what it scored, what that changed, and what the Reels then did (lib/reviewer.ts). */

const scoreTone = (s: number): Tone => (s >= 7 ? "good" : s >= 5 ? "neutral" : "warning");
const Score = ({ s }: { s: number | null | undefined }) =>
  s == null ? <Badge tone="critical">Not scored</Badge> : <Badge tone={scoreTone(s)}><span className="tabular-nums">{s}/10</span></Badge>;

const RESULT: Record<string, { label: string; tone: Tone }> = {
  breakout: { label: "Breakout", tone: "good" }, moving: { label: "Passed", tone: "good" }, stuck: { label: "Stuck", tone: "critical" },
  "not shown": { label: "Not shown by Facebook", tone: "neutral" }, waiting: { label: "Too early", tone: "neutral" },
};
const ofJudged = (x: { judged: number; passed: number }) => (x.judged ? `${x.passed} of ${x.judged}` : "None yet");

function Outcome({ d }: { d: Reviewer }) {
  const o = outcome(d), high = o.bands[0]!, low = o.bands[2]!;
  const say = {
    early: `Too early to say. It needs ${ENOUGH} judged Reels from topics scored 7 or more, and has ${high.judged}.`,
    works: "Yes. Topics it scored 7 or more pass clearly more often than the rest.",
    unclear: "Not clear. Topics it scored 7 or more pass only a little more often than the rest.",
    "no better": "No. Topics it scored 7 or more don't pass more often than the rest.",
  }[o.verdict];
  return (
    <Card title="Is it right?" icon={Target} accent="mint" className="mb-4" description={`A Reel passes at ${fmtNum(BREAKOUT_PLAYS)} plays. Only scores given before the video was made count.`}>
      <p data-testid="reviewer-verdict" className="text-[15px] font-semibold text-ink">{say}</p>
      <ul className="mt-4 space-y-3.5">
        {o.bands.map((b) => (
          <li key={b.id} className="text-[12.5px]">
            <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-medium text-ink">Scored {b.label}</span>
              <span className="tabular-nums text-ink2">{b.judged ? `${b.passed} of ${b.judged} passed` : "None judged yet"}<span className="text-muted"> · {b.made} made</span></span>
            </div>
            <Meter value={b.passed} max={Math.max(1, b.judged)} tone="good" label={`Scored ${b.label}: ${b.passed} of ${b.judged} passed`} />
          </li>
        ))}
        <li className="text-[12.5px]">
          <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="font-medium text-ink">Reels it never scored</span>
            <span className="tabular-nums text-ink2">{o.before.judged ? `${o.before.passed} of ${o.before.judged} passed` : "None"}</span>
          </div>
          <Meter value={o.before.passed} max={Math.max(1, o.before.judged)} tone="series" label={`Reels it never scored: ${o.before.passed} of ${o.before.judged} passed`} />
        </li>
      </ul>
      {!low.judged && <p className="mt-4 text-[12.5px] leading-relaxed text-muted">No Reel from a topic scored 1 to 4 has a result yet, so we can&apos;t tell if its low scores are right.</p>}
    </Card>
  );
}

function Moved({ t }: { t: OpenTopic }) {
  if (t.place == null || t.placeWithout == null) return null;
  const by = t.placeWithout - t.place;
  if (!by) return <span className="text-muted">Same place without the scores</span>;
  const Icon = by > 0 ? ArrowUp : ArrowDown;
  return (
    <span className={`inline-flex items-center gap-1 ${by > 0 ? "text-good-text" : "text-warning-text"}`}>
      <Icon aria-hidden className="size-3" />{by > 0 ? "Up" : "Down"} {Math.abs(by)} with the scores
    </span>
  );
}

function Topics({ items, was }: { items: OpenTopic[]; was: Map<string, ScoredTopic["was"]> }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((t) => {
        const old = was.get(t.feedId);
        return (
          <li key={t.feedId} className="grid grid-cols-[2rem_1fr_auto] items-start gap-x-3 py-3 text-[13px] first:pt-0 last:pb-0">
            <span className="pt-0.5 text-center font-semibold tabular-nums text-ink2">{t.place ?? "–"}</span>
            <div className="min-w-0">
              <p className="break-words font-medium leading-snug text-ink">{t.title}</p>
              {t.why && <p className="mt-1 break-words text-[12.5px] leading-relaxed text-ink2">{t.why}</p>}
              <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[12px] tabular-nums text-muted">
                {t.kindName && <span>{t.kindName}{t.lane === "resting" ? " (resting)" : ""}</span>}
                <Moved t={t} />
                {t.relativeOf && <VideoLink id={t.relativeOf} className="underline underline-offset-2">Like a Reel that passed</VideoLink>}
                {old && <span>Was {old.score}/10 on {fmtDayKey(old.day)}</span>}
              </p>
            </div>
            <Score s={t.score} />
          </li>
        );
      })}
    </ul>
  );
}

function Order({ d }: { d: Reviewer }) {
  const { open, log, choice } = d.reviewer;
  const was = new Map(log.map((t) => [t.feedId, t.was]));
  const now = open.filter((t) => t.place != null), later = open.filter((t) => t.place == null), s = swapped(d);
  return (
    <Card title="What it suggests next" icon={ListOrdered} accent="sky" className="mb-4" description={`The next video run must take one of the first ${choice}, unless a topic is urgent or trending.`}>
      <p data-testid="reviewer-effect" className="mb-4 text-[13px] leading-relaxed text-ink2">
        {s.inn.length ? `Without its scores, ${s.inn.length} of the first ${choice} topics would be different.` : `The first ${choice} topics would be the same without its scores.`}
        {" "}The score is one part of the order. {d.phase === "explore" ? "This Page has few results so far, so every kind of topic takes turns first." : "How each kind of topic does on this Page counts more."}
      </p>
      {now.length ? <Topics items={now.slice(0, 8)} was={was} /> : <p className="text-[13px] text-muted">No topic can be made right now. Research adds more at night.</p>}
      {now.length > 8 && <Why className="mt-3" label={`${now.length - 8} more in the order`}><Topics items={now.slice(8)} was={was} /></Why>}
      {later.length > 0 && <Why className="mt-3" label={`${later.length} more, too close to a recent video for now`}><Topics items={later} was={was} /></Why>}
    </Card>
  );
}

function Made({ log }: { log: ScoredTopic[] }) {
  const made = log.filter((t) => t.videoId).sort((a, b) => (b.postedAt ?? "9").localeCompare(a.postedAt ?? "9"));
  return (
    <Card title="What came out of it" icon={Trophy} accent="sun" description="Every topic it scored that became a video, newest first.">
      {made.length ? (
        <ul data-testid="reviewer-made" className="divide-y divide-line">
          {made.map((t) => {
            const r = t.postedAt ? RESULT[t.verdict ?? "waiting"] ?? RESULT.waiting! : { label: "Not posted yet", tone: "neutral" as Tone };
            return (
              <li key={t.feedId} className="grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1 py-3 text-[13px] first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <VideoLink id={t.videoId!} className="break-words font-medium leading-snug text-ink">{t.title}</VideoLink>
                  {t.why && <p className="mt-1 break-words text-[12.5px] leading-relaxed text-ink2">{t.why}</p>}
                  <p className="mt-1 text-[12px] text-muted">Scored {fmtDayKey(t.day)}{t.postedAt && ` · posted ${fmtDateTime(t.postedAt)}`}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <Score s={t.score} />
                  <Badge tone={r.tone} dot>{r.label}</Badge>
                  {t.plays != null && <span className="text-[12px] tabular-nums text-ink2">{fmtCompact(t.plays)} plays</span>}
                </div>
              </li>
            );
          })}
        </ul>
      ) : <Empty icon={Trophy} title="Nothing made yet">Topics it scored show here once they become videos.</Empty>}
    </Card>
  );
}

export default function ReviewerPage() {
  const q = useReviewer();
  const d = q.data;
  const header = <PageHeader title="Reel reviewer" sub="Every night it scores each open topic from 1 to 10. A score moves a topic up or down the list of what we make next. It never removes one." />;
  if (q.isLoading) return <>{header}<Loading rows={3} /></>;
  if (q.error) return <>{header}<ErrorNote error={q.error} /></>;
  if (!d) return <>{header}<Card><Empty icon={ClipboardCheck} title="No reviewer on this channel">Its topics are picked by the fixed mix on the Categories page. Switch to another channel to see its reviewer.</Empty></Card></>;

  const open = d.reviewer.open, scored = open.filter((t) => t.score != null).length;
  const last = lastReview(d), late = isLate(last, istDay(Date.now())), o = outcome(d);
  return (
    <Stagger>
      {header}
      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Last scores" icon={CalendarCheck} accent="sky" value={last ? fmtDayKey(last) : "Never"}
          delta={<Badge tone={late ? "critical" : "good"} dot>{late ? "Late" : "On time"}</Badge>} sub={late ? "No new score for over two days" : "It runs inside the nightly research"} />
        <Stat label="Topics scored" icon={ListChecks} accent="grape" value={`${scored} of ${open.length}`} sub={scored === open.length ? "None missed" : `${open.length - scored} missed`} />
        <Stat label="Scored 7 or more" icon={Star} accent="mint" value={ofJudged(o.bands[0]!)} sub={`Reels that passed ${fmtNum(BREAKOUT_PLAYS)} plays`} />
        <Stat label="Not scored by it" icon={Target} accent="surface" value={ofJudged(o.before)} sub={`Reels that passed ${fmtNum(BREAKOUT_PLAYS)} plays`} />
      </div>
      <Outcome d={d} />
      <Order d={d} />
      <Made log={d.reviewer.log} />
      <p className="mt-4 text-[12px] text-muted">Updated {fmtDateTime(d.writtenAt)}. Scores and results refresh about every 6 hours.</p>
    </Stagger>
  );
}
