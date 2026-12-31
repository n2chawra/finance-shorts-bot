"use client";

import { ClipboardCheck } from "lucide-react";

import { Badge, Card, Meter, type Tone, Why } from "@/components/ui";
import { JUDGE_PASS, JUDGE_TOOK_OFF, type Lane, LANES, type ReelJudge } from "@/lib/facebook";
import { fmtCompact, fmtDateTime, fmtDayKey, fmtNum, titleCase } from "@/lib/format";

/*
 * Which kinds of topics work on this Page and what comes next (owner, 2026-12-25). Everything is judged by code in
 * generator/reeljudge.py; this only shows it.
 */

/** Rows shown before the rest folds away. */
const SHOWN = 6;
const CHANGES = 5;

type Kind = ReelJudge["kinds"][number];
const STATUS_TONE: Record<Kind["status"], Tone> = { proven: "good", testing: "neutral", new: "neutral", resting: "warning" };
const LANE_LABEL: Record<Lane, string> = { proven: "Proven", relative: "Close to proven", new: "New" };

/** "2 of 23 took off, 9 passed"; reports from before 2026-12-31 have no take-offs. */
const result = (x: { judged: number; passed: number; tookOff?: number }) =>
  x.tookOff === undefined ? `${x.passed} of ${x.judged} passed` : `${x.tookOff} of ${x.judged} took off, ${x.passed} passed`;
const week = (w: ReelJudge["week"]) => (w.judged ? result(w) : "none judged");

function Kinds({ kinds }: { kinds: Kind[] }) {
  return (
    <ul className="space-y-3">
      {kinds.map((k) => (
        <li key={k.id} className="text-[12.5px]">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <span className="min-w-0 break-words font-medium leading-snug text-ink">{k.name}</span>
            <Badge tone={STATUS_TONE[k.status]} dot>{titleCase(k.status)}{k.status === "resting" && k.restUntil ? ` until ${fmtDayKey(k.restUntil)}` : ""}</Badge>
          </div>
          <p className="mt-0.5 tabular-nums text-muted">
            {k.judged ? result(k) : "Not judged yet"}{k.best !== null && ` · best ${fmtCompact(k.best)} plays`}
          </p>
        </li>
      ))}
    </ul>
  );
}

const Heading = ({ children }: { children: React.ReactNode }) => <h3 className="mb-2.5 text-[12.5px] font-semibold text-ink2">{children}</h3>;
const Nothing = ({ children }: { children: React.ReactNode }) => <p className="text-[12.5px] text-muted">{children}</p>;

/** The hit rate, the kinds of topics, the next picks, the plan they follow and what changed lately. */
export function JudgeCard({ j }: { j: ReelJudge }) {
  const changes = [...j.changes].sort((a, b) => b.at.localeCompare(a.at)).slice(0, CHANGES);
  return (
    <Card title="What is working" icon={ClipboardCheck} accent="mint" description={`Which kinds of topics take off (${fmtNum(JUDGE_TOOK_OFF)} plays; a pass is ${fmtNum(JUDGE_PASS)}), and what we make next. Judged ${fmtDateTime(j.writtenAt)}.`}>
      {j.judged ? (
        <>
          <p className="text-[15px] font-semibold tabular-nums text-ink">{result(j)}</p>
          <p className="mt-1 text-[12.5px] tabular-nums text-ink2">This week: {week(j.week)} · Week before: {week(j.prevWeek)}</p>
        </>
      ) : <p className="text-[13px] text-ink2">No Reels judged yet. The first results show here once a Reel has had time to collect plays.</p>}

      <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
        <section className="min-w-0">
          <Heading>Kinds of topics</Heading>
          {j.kinds.length ? <Kinds kinds={j.kinds.slice(0, SHOWN)} /> : <Nothing>No kinds yet.</Nothing>}
          {j.kinds.length > SHOWN && <Why className="mt-2.5" label={`${j.kinds.length - SHOWN} more`}><Kinds kinds={j.kinds.slice(SHOWN)} /></Why>}
        </section>

        <section className="min-w-0">
          <Heading>Next picks</Heading>
          {j.next.length ? (
            <ol className="space-y-3">
              {j.next.map((x) => (
                <li key={x.feedId} className="text-[12.5px]">
                  <p className="break-words font-medium leading-snug text-ink">{x.title}</p>
                  <p className="mt-0.5 break-words text-muted">{[x.kindName, LANE_LABEL[x.lane]].filter(Boolean).join(" · ")}</p>
                  {x.why && <p className="mt-0.5 break-words text-ink2">{x.why}</p>}
                </li>
              ))}
            </ol>
          ) : <Nothing>No topic is ready yet. Research fills this at night.</Nothing>}
        </section>

        <section className="min-w-0">
          <Heading>Plan for every {j.lanes.window} Reels</Heading>
          <ul className="space-y-2.5">
            {LANES.map((l) => (
              <li key={l} className="text-[12.5px] text-ink">
                <div className="mb-1 flex items-baseline justify-between gap-3">
                  <span className="min-w-0">{LANE_LABEL[l]}{j.lanes.due === l && <span className="text-muted"> · next up</span>}</span>
                  <span className="shrink-0 whitespace-nowrap tabular-nums">{j.lanes.made[l]} made of {j.lanes.target[l]}</span>
                </div>
                <Meter value={Math.min(j.lanes.made[l], j.lanes.target[l])} max={Math.max(1, j.lanes.target[l])} label={`${LANE_LABEL[l]}: ${j.lanes.made[l]} made of ${j.lanes.target[l]} in the last ${j.lanes.window}`} />
              </li>
            ))}
          </ul>
        </section>

        <section className="min-w-0">
          <Heading>Latest changes</Heading>
          {changes.length ? (
            <ul className="space-y-2.5">
              {changes.map((c, i) => (
                <li key={`${c.at}-${c.kind}-${i}`} className="break-words text-[12.5px] leading-snug text-ink2">
                  <span className="text-muted">{fmtDayKey(c.at)}</span> · <span className="font-medium text-ink">{c.name ?? titleCase(c.kind)}</span>
                  {c.to && <>: {c.from ? `${c.from} to ${c.to}` : c.to}</>}
                  {c.why && <span className="block text-muted">{c.why}</span>}
                </li>
              ))}
            </ul>
          ) : <Nothing>Nothing has changed yet.</Nothing>}
        </section>
      </div>
    </Card>
  );
}
