"use client";

import { ChevronDown, ExternalLink, Share2, ThumbsUp, UserPlus } from "lucide-react";
import { Fragment, useId, useState } from "react";

import { LineChart } from "@/components/charts";
import { Badge, Button, Card, Empty, Thumb, type Tone, VideoLink } from "@/components/ui";
import { BREAKOUT_PLAYS, type FbReel } from "@/lib/facebook";
import { fmtCompact, fmtDateTime, fmtDuration, fmtNum, fmtRelative } from "@/lib/format";

/** Rows shown before "Show all". */
const NEWEST = 12;
const COLUMNS = 12;

const num = (v: number | null) => (v === null ? "—" : fmtCompact(v));
const pct = (v: number) => `${Math.round(v * 100)}%`;
/** The chart's scale is 0-100; its ticks can fall on halves when few people stay. */
const pct100 = (v: number) => `${Math.round(v * 10) / 10}%`;

const STATE: Record<FbReel["state"], { tone: Tone; label: string }> = {
  breakout: { tone: "good", label: "Broke out" },
  stalled: { tone: "neutral", label: "Stalled" },
  new: { tone: "info", label: "New" },
  unknown: { tone: "neutral", label: "No numbers yet" },
};

/** How many are still watching, from the first frame to the last. */
function Retention({ r }: { r: FbReel }) {
  const points = r.retention;
  if (!points || points.length < 2) return <p className="text-[13px] text-muted">Facebook hasn&apos;t given a retention curve for this Reel.</p>;
  const last = points.length - 1;
  const data = points.map((v, i) => ({ label: r.durationSec > 0 ? fmtDuration((r.durationSec * i) / last) : pct(i / last), value: v * 100 }));
  return (
    <>
      <p className="mb-2 text-[12.5px] text-ink2">
        <span className="font-semibold text-ink">Still watching</span> through the video. {pct(points[last])} reach the end.
      </p>
      <LineChart data={data} height={180} fmt={pct100} ariaLabel={`Share still watching “${r.title}”: ${pct(points[0])} at the start, ${pct(points[last])} at the end`} />
    </>
  );
}

function Row({ r }: { r: FbReel }) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  const state = STATE[r.state];
  return (
    <Fragment>
      <tr className="align-middle">
        {/* on a phone the Reel stays in view while the numbers scroll (2026-12-24) */}
        <td className="max-w-[320px] py-2.5 pl-3 pr-2.5 max-md:min-w-[190px] max-md:max-w-[190px] max-md:sticky max-md:left-0 max-md:z-[1] max-md:bg-surface max-md:shadow-[inset_-1px_0_0_var(--color-line)]">
          <div className="flex items-center gap-2.5">
            <button type="button" aria-expanded={open} aria-controls={panel} aria-label={`Retention of ${r.title}`} onClick={() => setOpen((o) => !o)}
              className="grid size-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
              <ChevronDown aria-hidden className={`size-4 transition-transform ${open ? "" : "-rotate-90"}`} />
            </button>
            <Thumb src={`/api/media/${r.id}/thumbnail`} alt="" className="w-9" />
            <div className="min-w-0">
              <VideoLink id={r.id} className="line-clamp-2 font-medium">{r.title}</VideoLink>
              {(r.format === "long" || r.manual) && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {r.format === "long" && <Badge tone="violet">Long</Badge>}
                  {r.manual && <Badge tone="neutral">Posted by hand</Badge>}
                </div>
              )}
            </div>
          </div>
        </td>
        <td className="whitespace-nowrap px-2.5 py-2.5 text-ink2" title={r.postedAt ? `${fmtDateTime(r.postedAt)} IST` : undefined}>{r.postedAt ? fmtRelative(r.postedAt) : "—"}</td>
        <td className="px-2.5 py-2.5 text-right tabular-nums">{num(r.plays24)}</td>
        <td className="px-2.5 py-2.5 text-right tabular-nums">{num(r.plays48)}</td>
        <td className="px-2.5 py-2.5 text-right font-semibold tabular-nums">{num(r.plays)}</td>
        <td className="px-2.5 py-2.5"><Badge tone={state.tone} dot>{r.state === "unknown" && r.plays !== null ? "No posting time" : state.label}</Badge></td>
        <td className="whitespace-nowrap px-2.5 py-2.5 text-right tabular-nums">
          {r.avgWatchSec === null ? "—" : `${r.avgWatchSec.toFixed(1)}s`}{r.watchShare !== null && <span className="text-muted"> · {pct(r.watchShare)}</span>}
        </td>
        <td className="px-2.5 py-2.5 text-right tabular-nums">{num(r.shares)}</td>
        <td className="px-2.5 py-2.5 text-right tabular-nums">{num(r.follows)}</td>
        <td className="px-2.5 py-2.5 text-right tabular-nums">{num(r.reach)}</td>
        <td className="px-2.5 py-2.5 text-right tabular-nums text-ink2">{num(r.ytViews)}</td>
        <td className="py-2.5 pl-2.5 pr-5 text-right">
          <a href={r.url} target="_blank" rel="noreferrer" aria-label={`Open ${r.title} on Facebook`} className="inline-flex items-center gap-1 text-[12px] text-brand-text hover:underline">
            Open<ExternalLink aria-hidden className="size-3" />
          </a>
        </td>
      </tr>
      <tr id={panel} hidden={!open} className="bg-surface-2">
        <td colSpan={COLUMNS} className="px-5 py-4">
          {/* stays in view while the table is scrolled sideways on a phone */}
          {open && <div className="sticky left-5 w-[640px] max-w-[calc(100vw-5rem)]"><Retention r={r} /></div>}
        </td>
      </tr>
    </Fragment>
  );
}

/** Every video on the Page: how fast it was played, whether it broke out, and where viewers left. */
export function ReelsCard({ reels, statsAt }: { reels: FbReel[]; statsAt: string | null }) {
  const [all, setAll] = useState(false);
  const shown = all ? reels : reels.slice(0, NEWEST);
  return (
    <Card flush title="Every Reel" icon={ThumbsUp} accent="pink" description={`Newest first. Broke out means ${fmtNum(BREAKOUT_PLAYS)} plays or more. Open a row to see where viewers leave.`}
      action={statsAt ? <span className="text-[12px] text-muted">Read {fmtRelative(statsAt)}</span> : undefined}>
      {reels.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1060px] text-left text-[13px]">
            <thead className="border-b border-line text-[11.5px] font-medium uppercase tracking-wide text-muted">
              <tr>
                <th className="py-2.5 pl-5 pr-2.5 max-md:sticky max-md:left-0 max-md:z-[1] max-md:bg-surface max-md:shadow-[inset_-1px_0_0_var(--color-line)]">Reel</th>
                <th className="px-2.5 py-2.5">Posted</th>
                <th className="px-2.5 py-2.5 text-right">Plays 24 h</th>
                <th className="px-2.5 py-2.5 text-right">Plays 48 h</th>
                <th className="px-2.5 py-2.5 text-right">Plays now</th>
                <th className="px-2.5 py-2.5">Result</th>
                <th className="px-2.5 py-2.5 text-right">Avg watch</th>
                <th className="px-2.5 py-2.5 text-right"><Share2 aria-label="Shares" className="ml-auto size-3.5" /></th>
                <th className="px-2.5 py-2.5 text-right"><UserPlus aria-label="Follows" className="ml-auto size-3.5" /></th>
                <th className="px-2.5 py-2.5 text-right">Reached</th>
                <th className="px-2.5 py-2.5 text-right">YouTube views</th>
                <th aria-label="On Facebook" className="py-2.5 pl-2.5 pr-5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">{shown.map((r) => <Row key={r.id} r={r} />)}</tbody>
          </table>
        </div>
      ) : <Empty icon={ThumbsUp} title="No Reels yet">The first one goes out at the next slot.</Empty>}
      {reels.length > NEWEST && (
        <div className="flex justify-center border-t border-line px-5 py-3">
          <Button size="sm" tone="ghost" onClick={() => setAll((a) => !a)}>{all ? `Show newest ${NEWEST} Reels` : `Show all ${reels.length} Reels`}</Button>
        </div>
      )}
    </Card>
  );
}
