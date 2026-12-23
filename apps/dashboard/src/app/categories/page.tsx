"use client";

import { ArrowDownRight, ArrowRight, ArrowUpRight, Ban, Clock, Crown, Hourglass, ListOrdered, Rocket, Shapes, Upload } from "lucide-react";

import { Badge, Card, Empty, ErrorNote, Loading, Meter, PageHeader, Stagger, Stat, VideoLink, Why, type Tone } from "@/components/ui";
import { type CategoryRow, finalOutlook, MIX_WINDOW, nameDetail, shortName } from "@/lib/categories";
import { fmtCompact, fmtDayKey, fmtRelative } from "@/lib/format";
import { useCategories } from "@/lib/queries";

/*
 * Categories (owner, 2026-12-12): how many Shorts each category has out, which one is winning, and which ones the
 * planner will push more from here. Counts and views are live from the database; verdicts, the mix and what's due
 * next come from the improver's nightly categories.json (improvement/categories.py, generator/formats.py).
 */

const VERDICT: Record<CategoryRow["verdict"], { label: string; tone: Tone }> = {
  keep: { label: "Winning: kept", tone: "good" },
  extend: { label: "Close: extended", tone: "warning" },
  pending: { label: "Testing", tone: "info" },
  kill: { label: "Losing: dropped", tone: "critical" },
  paused: { label: "Paused", tone: "critical" },
  retired: { label: "Retired", tone: "neutral" },
  untracked: { label: "In rotation", tone: "neutral" },
};
/** Once the owner's mix is final a verdict only reports how a category did: nothing is kept, extended or dropped by it. */
const FINAL_VERDICT: Partial<Record<CategoryRow["verdict"], { label: string; tone: Tone }>> = {
  keep: { label: "Winning", tone: "good" },
  extend: { label: "Close", tone: "warning" },
  pending: { label: "Not judged yet", tone: "info" },
  kill: { label: "Behind", tone: "critical" },
};
const OUTLOOK = {
  up: { icon: ArrowUpRight, cls: "text-good-text" },
  same: { icon: ArrowRight, cls: "text-ink2" },
  wait: { icon: Hourglass, cls: "text-info-text" },
  down: { icon: ArrowDownRight, cls: "text-critical-text" },
  stop: { icon: Ban, cls: "text-muted" },
} as const;

const views = (n: number | null) => (n === null ? "—" : fmtCompact(Math.round(n)));
const per14 = (r: CategoryRow) => (r.share === null ? null : r.share * MIX_WINDOW);

function Name({ r }: { r: CategoryRow }) {
  // the long name once repeated the short label and was cut to one line: "Flags:…", "Map…" on a phone
  const detail = nameDetail(r.name);
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-medium text-ink" title={r.name}>{shortName(r.name)}</span>
        {r.group && <Badge tone="violet">{r.group}</Badge>}
        {r.nextRank !== null && r.nextRank <= 3 && <Badge tone="brand" icon={Rocket}>{r.nextRank === 1 ? "Next up" : `Up next #${r.nextRank}`}</Badge>}
      </div>
      {detail && <p data-testid="category-detail" className="mt-0.5 line-clamp-2 text-[12px] text-muted" title={r.name}>{detail}</p>}
    </div>
  );
}

function Outlook({ r }: { r: CategoryRow }) {
  const o = OUTLOOK[r.outlook.direction];
  return (
    <span className={`flex items-start gap-1.5 text-[12.5px] leading-snug ${o.cls}`}>
      <o.icon aria-hidden className="mt-px size-3.5 shrink-0" />{r.outlook.text}
    </span>
  );
}

function Table({ rows, baseline, showPlan, final }: { rows: CategoryRow[]; baseline: number | null; showPlan: boolean; final: boolean }) {
  const top = Math.max(1, baseline ?? 0, ...rows.map((r) => r.medianViews ?? 0));
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[920px] text-left text-[13px]">
        <thead className="border-b border-line text-[11.5px] font-medium uppercase tracking-wide text-muted">
          <tr>
            <th className="px-5 py-2.5">Category</th>
            <th className="px-3 py-2.5 text-right">Published</th>
            <th className="px-3 py-2.5 text-right">Waiting</th>
            <th className="w-[170px] px-3 py-2.5">Median views</th>
            <th className="px-3 py-2.5">Best Short</th>
            <th className="px-3 py-2.5">Verdict</th>
            {showPlan && <th className="w-[110px] px-3 py-2.5">Next {MIX_WINDOW}</th>}
            <th className="w-[260px] px-5 py-2.5">Going forward</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r) => {
            const v = (final && FINAL_VERDICT[r.verdict]) || VERDICT[r.verdict];
            const share = per14(r);
            return (
              <tr key={r.id} className="align-top">
                <td className="max-w-[280px] px-5 py-3"><Name r={r} /></td>
                <td className="px-3 py-3 text-right font-semibold tabular-nums">{r.published}</td>
                <td className="px-3 py-3 text-right tabular-nums text-ink2">{r.upcoming || "—"}</td>
                <td className="px-3 py-3">
                  <div className="flex items-center justify-between gap-2 tabular-nums"><span className="font-medium">{views(r.medianViews)}</span>
                    {r.medianViews !== null && baseline ? <span className={`text-[11.5px] ${r.medianViews >= baseline ? "text-good-text" : "text-critical-text"}`}>{(r.medianViews / baseline).toFixed(1)}× old</span> : null}
                  </div>
                  {r.medianViews !== null && <div className="mt-1.5"><Meter value={r.medianViews} max={top} label={`Median views of ${shortName(r.name)}`} tone={baseline && r.medianViews >= baseline ? "good" : "series"} /></div>}
                </td>
                <td className="max-w-[200px] px-3 py-3">
                  {r.best ? <VideoLink id={r.best.id} className="line-clamp-2 text-[12.5px]"><span className="font-medium tabular-nums">{views(r.best.views)}</span> · {r.best.title}</VideoLink> : <span className="text-muted">—</span>}
                </td>
                <td className="max-w-[220px] px-3 py-3">
                  <Badge tone={v.tone} dot>{v.label}</Badge>
                  {r.why && <Why label="Why" className="mt-1"><p>{r.why}</p>{r.judgedN > 0 && <p className="text-muted">Judged on {r.judgedN} Shorts{r.breakouts ? `, ${r.breakouts} breakout${r.breakouts === 1 ? "" : "s"}` : ""}.</p>}</Why>}
                </td>
                {showPlan && (
                  <td className="px-3 py-3">
                    {share === null ? <span className="text-muted">—</span> : <>
                      <span className="font-medium tabular-nums">{+share.toFixed(1)}</span><span className="text-muted"> Shorts</span>
                      <div className="mt-1.5"><Meter value={share} max={MIX_WINDOW / 3} label={`Planned Shorts per ${MIX_WINDOW}`} tone="brand" /></div>
                    </>}
                    {r.due?.blocked && <p className="mt-1 text-[11.5px] leading-snug text-muted">{r.due.why.split(";")[0]}</p>}
                  </td>
                )}
                <td className="px-5 py-3"><Outlook r={final ? { ...r, outlook: finalOutlook(r) } : r} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function CategoriesPage() {
  const q = useCategories();
  const d = q.data;
  const header = (
    <PageHeader title="Categories" sub="How many Shorts each category has out, which one is winning, and which ones get pushed more from here. Counts and views are live; verdicts and the plan come from the improver's nightly check." />
  );
  if (q.isLoading) return <>{header}<Loading rows={6} /></>;
  if (q.error) return <>{header}<ErrorNote error={q.error} /></>;
  if (!d) return null;
  if (!d.rows.length && !d.old.length) return <>{header}<Card><Empty icon={Shapes} title="No categories yet">This channel has no Shorts with a category yet.</Empty></Card></>;

  const final = d.final;
  const next = d.rows.filter((r) => r.nextRank !== null).sort((a, b) => a.nextRank! - b.nextRank!).slice(0, 3);
  const up = d.rows.filter((r) => r.outlook.direction === "up");
  const down = d.rows.filter((r) => r.outlook.direction === "down" || r.verdict === "paused");
  const byShare = d.rows.filter((r) => (r.share ?? 0) > 0).sort((a, b) => (b.share ?? 0) - (a.share ?? 0));
  const base = d.baseline?.medianViews ?? null;

  return (
    <Stagger>
      {header}
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label={d.since ? `Published since ${fmtDayKey(d.since)}` : "Published"} icon={Upload} accent="sky" value={<span className="tabular-nums">{d.totals.published}</span>}
          sub={`${d.rows.filter((r) => r.published > 0).length} categories have Shorts out${d.totals.before ? ` · ${d.totals.before} before the category plan` : ""}`} />
        <Stat label="Waiting to upload" icon={Clock} accent="grape" value={<span className="tabular-nums">{d.totals.upcoming}</span>} sub="Ready or scheduled, by category in the table" />
        <Stat label={d.leader?.judged ? "Winning" : "Leading so far"} icon={Crown} accent="sun" value={<span className="text-[22px]">{d.leader ? shortName(d.leader.name) : "—"}</span>}
          sub={d.leader ? (d.leader.judged ? (final ? "Best by the rules" : "Kept by the rules") : "Not judged yet") : `No category has ${d.minN} Shorts ${d.minAgeDays}+ days old yet`} />
        <Stat label="Made next" icon={Rocket} accent="lime" value={<span className="text-[22px]">{next[0] ? shortName(next[0].name) : "—"}</span>}
          sub={next.length > 1 ? `Then ${next.slice(1).map((r) => shortName(r.name)).join(", ")}` : d.hasMix ? "The most-behind category in the mix" : "Picked by demand and variety"} />
      </div>

      <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title="Who's winning" icon={Crown} accent="sun"
          description={d.baseline ? `Against the ${d.baseline.n} Shorts before the category plan: median ${views(base)} views` : "Median views of each category's Shorts"}>
          {d.leader ? (
            <div className="rounded-xl border border-ring bg-surface-2 p-4">
              <div className="flex flex-wrap items-center gap-2"><Crown aria-hidden className="size-4 text-warning" /><span className="text-[15px] font-semibold">{shortName(d.leader.name)}</span>
                <Badge tone={d.leader.judged ? "good" : "info"}>{d.leader.judged ? (final ? "Best by the rules" : "Kept by the rules") : "Early lead"}</Badge></div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink2">{d.leader.reason}</p>
            </div>
          ) : <p className="text-[13px] text-muted">Too early: no category has two Shorts out yet.</p>}
          <ol className="mt-4 space-y-2.5">
            {[...d.rows].filter((r) => r.medianViews !== null).sort((a, b) => b.medianViews! - a.medianViews!).slice(0, 6).map((r, i) => (
              <li key={r.id} className="grid grid-cols-[18px_1fr_auto] items-center gap-x-3 gap-y-1 text-[13px]">
                <span className="text-right text-[12px] tabular-nums text-muted">{i + 1}</span>
                <span className="truncate font-medium" title={r.name}>{shortName(r.name)} <span className="font-normal text-muted">· {r.published} out</span></span>
                <span className="tabular-nums">{views(r.medianViews)}</span>
                <span />
                <span className="col-span-2"><Meter value={r.medianViews!} max={Math.max(1, base ?? 0, ...d.rows.map((x) => x.medianViews ?? 0))} label={`Median views of ${shortName(r.name)}`} tone={base && r.medianViews! >= base ? "good" : "series"} /></span>
              </li>
            ))}
          </ol>
        </Card>

        <Card title="Going forward" icon={ListOrdered} accent="lime"
          description={!d.hasMix ? "This channel doesn't run a fixed category mix" : final ? `Your final mix${final.since ? `, set ${fmtDayKey(final.since)}` : ""}: the share of the next ${MIX_WINDOW} Shorts` : `The planned share of the next ${MIX_WINDOW} Shorts, and what the next verdicts change`}>
          {d.hasMix ? (
            <>
              <ul className="space-y-2.5">
                {byShare.map((r) => (
                  <li key={r.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 text-[13px]">
                    <span className="flex min-w-0 items-center gap-1.5"><span className="truncate font-medium" title={r.name}>{shortName(r.name)}</span>
                      {!final && r.outlook.direction === "up" && <ArrowUpRight aria-label="pushed more" className="size-3.5 shrink-0 text-good-text" />}
                      {!final && (r.outlook.direction === "down" || r.outlook.direction === "stop") && <ArrowDownRight aria-label="pushed less" className="size-3.5 shrink-0 text-critical-text" />}
                    </span>
                    <span className="tabular-nums text-ink2">{+(per14(r) ?? 0).toFixed(1)} of {MIX_WINDOW}</span>
                    <span className="col-span-2"><Meter value={per14(r) ?? 0} max={Math.max(1, ...byShare.map((x) => per14(x) ?? 0))} label={`Share of ${shortName(r.name)}`} tone={final ? "brand" : r.outlook.direction === "up" ? "good" : r.outlook.direction === "down" || r.outlook.direction === "stop" ? "critical" : "brand"} /></span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 space-y-1.5 border-t border-line pt-3 text-[12.5px] leading-relaxed">
                {final ? (
                  <p data-testid="categories-final" className="text-ink2"><span className="font-medium text-ink">Testing is off. </span>Only you change these shares; the verdicts below say how each category did and move nothing.</p>
                ) : <>
                <p><span className="font-medium text-good-text">Pushed more: </span>{up.length ? up.map((r) => shortName(r.name)).join(", ") : `none yet (a kept category with a ${fmtCompact(d.breakout)}+ view breakout gets +1 per ${MIX_WINDOW})`}</p>
                <p><span className="font-medium text-critical-text">Pushed less: </span>{down.length ? down.map((r) => shortName(r.name)).join(", ") : "none yet"}</p>
                </>}
                {next.length > 0 && <p><span className="font-medium text-ink">Made next: </span>{next.map((r) => shortName(r.name)).join(" → ")}</p>}
              </div>
            </>
          ) : <p className="text-[13px] leading-relaxed text-ink2">The planner picks each Short&apos;s category by proven demand and the variety rules, not by a fixed share, so nothing is pushed by verdict here. The table shows how each category is doing.</p>}
        </Card>
      </div>

      <Card flush title="Every category" icon={Shapes} accent="sky"
        description={d.since ? `Shorts published since ${fmtDayKey(d.since)}, when the category plan started` : "Every Short by its category"}
        action={d.judgedAt ? <span className="text-[12px] text-muted">Verdicts {fmtRelative(d.judgedAt)}</span> : undefined}>
        <Table rows={d.rows} baseline={base} showPlan={d.hasMix} final={!!final} />
      </Card>

      {d.old.length > 0 && (
        <Card flush className="mt-5" title="Old and retired categories" icon={Ban} description="Shorts from before the category plan, and categories no longer made">
          <Table rows={d.old} baseline={base} showPlan={false} final={!!final} />
        </Card>
      )}

      {d.rules && (
        <Card className="mt-5" title="How a category is judged" description={`After ${d.minN} Shorts at least ${d.minAgeDays} days old, against the Shorts before the category plan. Never on views alone.${final ? " While testing is off a verdict changes nothing." : ""}`}>
          <ul className="space-y-1.5 text-[12.5px] leading-relaxed text-ink2">
            <li><Badge tone="good">Keep</Badge> {d.rules.keep}</li>
            <li><Badge tone="critical">Drop</Badge> {d.rules.kill}</li>
            <li><Badge tone="warning">Extend</Badge> {d.rules.extend}</li>
          </ul>
        </Card>
      )}
    </Stagger>
  );
}
