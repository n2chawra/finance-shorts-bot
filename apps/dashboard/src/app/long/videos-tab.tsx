/* eslint-disable @next/next/no-img-element */
"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown, Film, LayoutGrid, Table2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { VerdictBadge, Waiting } from "@/components/studio-parts";
import { Badge, Card, Segmented, SelectField } from "@/components/ui";
import { fmtCompact, fmtDate, fmtNum } from "@/lib/format";
import type { Long, LongRow } from "@/lib/long-schema";

import { clock, medianOf, pct, signed, storyLabel } from "./long-fmt";
import { MiniCurve } from "./overview-charts";
import { Poster } from "./overview-tab";

// Same colour rule as the Analytics content table: green more than 10% above the long median, red more than 10% below.
type Tone = "good" | "bad" | "flat";
const NEAR = 0.1;
const toneOf = (v: number, mid: number | null): Tone => {
  if (mid === null || mid <= 0) return "flat";
  const r = v / mid;
  return r > 1 + NEAR ? "good" : r < 1 - NEAR ? "bad" : "flat";
};
const TONE_CLS: Record<Tone, string> = { good: "bg-tint-green text-ink", bad: "bg-tint-red text-ink", flat: "text-ink2" };

function Heat({ v, mid, text, medianText }: { v: number | null; mid: number | null; text: (x: number) => string; medianText?: (x: number) => string }) {
  if (v === null) return <span className="text-muted">—</span>;
  const tone = toneOf(v, mid);
  return (
    <span title={mid === null ? undefined : `long median ${(medianText ?? text)(mid)}`}
      className={`inline-flex min-w-12 items-center justify-end rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums ${TONE_CLS[tone]}`}>{text(v)}</span>
  );
}

type Col = { key: string; label: string; hint?: string; w: number; get: (r: LongRow) => number | null; heat?: boolean; text: (x: number) => string; mid?: number | null };

const SORT_PUBLISHED = "published";

export function VideosTab({ d }: { d: Long }) {
  const router = useRouter();
  const [view, setView] = useState<"table" | "grid">("table");
  const [story, setStory] = useState<string>("");
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 }>({ key: SORT_PUBLISHED, dir: -1 });
  const stories = useMemo(() => [...new Set(d.content.map((r) => r.story ?? ""))].filter(Boolean).sort(), [d.content]);
  const rows = useMemo(() => d.content.filter((r) => !story || r.story === story), [d.content, story]);

  const cols = useMemo<Col[]>(() => {
    const m = d.medians;
    const med = (get: (r: LongRow) => number | null) => medianOf(d.content.map(get));
    const all: Col[] = [
      { key: "length", label: "Length", w: 72, get: (r) => r.durationSec, text: clock },
      { key: "views7", label: "Views 7 d", w: 92, hint: "Views in its first 7 days (— until it is 7 days old)", get: (r) => r.views7, heat: true, text: fmtNum, mid: m.views7 },
      { key: "viewsRange", label: "Views in range", w: 112, hint: "Views inside the selected range", get: (r) => r.viewsRange, heat: true, text: fmtNum, mid: med((r) => r.viewsRange) },
      { key: "impressions", label: "Impressions", w: 104, get: (r) => r.impressions, heat: true, text: fmtCompact, mid: med((r) => r.impressions) },
      { key: "ctr", label: "CTR", w: 76, hint: "Click-through: views ÷ impressions", get: (r) => r.ctr, heat: true, text: (x) => pct(x, 1), mid: m.ctr },
      { key: "avgView", label: "Avg view", w: 84, hint: "Average view duration", get: (r) => r.avgViewSec, heat: true, text: clock, mid: med((r) => r.avgViewSec) },
      { key: "avgPct", label: "Avg %", w: 76, hint: "Average share of the video watched", get: (r) => r.avgViewPct, heat: true, text: (x) => `${x.toFixed(0)}%`, mid: m.avgViewPct },
      { key: "held30", label: "Held 30 s", w: 88, hint: "Share still watching 30 seconds in", get: (r) => r.hookHold, heat: true, text: (x) => pct(x), mid: m.hookHold },
      { key: "end", label: "Reached end", w: 100, hint: "Share still watching at the end card", get: (r) => r.endHold, heat: true, text: (x) => pct(x), mid: m.endHold },
      { key: "watch", label: "Watch h", w: 84, hint: "Lifetime watch hours", get: (r) => r.watchHours, heat: true, text: (x) => x.toFixed(x < 100 ? 1 : 0), mid: med((r) => r.watchHours) },
      { key: "subs", label: "Subs", w: 68, hint: "Subscribers gained minus lost", get: (r) => r.subsNet, text: signed },
      { key: "likes", label: "Likes / 1K", w: 92, hint: "Likes per thousand views", get: (r) => r.likesPer1k, heat: true, text: (x) => x.toFixed(x < 10 ? 1 : 0), mid: med((r) => r.likesPer1k) },
    ];
    // a column with no value for any video (impressions and CTR before the reach report) is left out
    return all.filter((c) => d.content.some((r) => c.get(r) !== null));
  }, [d.content, d.medians]);

  const shown = useMemo(() => {
    const col = cols.find((c) => c.key === sort.key);
    return [...rows].sort((a, b) => sort.dir * (col ? (col.get(a) ?? -Infinity) - (col.get(b) ?? -Infinity) : a.publishAt.localeCompare(b.publishAt)));
  }, [rows, cols, sort]);

  const filter = stories.length > 1 && (stories.length <= 3
    ? <Segmented label="Long format" value={story || "all"} onChange={(v) => setStory(v === "all" ? "" : v)} options={[{ value: "all", label: "All formats" }, ...stories.map((s) => ({ value: s, label: storyLabel(s) }))]} />
    : <div className="w-48"><SelectField label="Long format" value={story} onChange={setStory} all="All formats" options={stories.map((s) => ({ value: s, label: storyLabel(s) }))} /></div>);

  return (
    <Card flush title="Every long video" icon={Film} accent="sky"
      description="Sort any column · green is more than 10% above the long median, red more than 10% below · a row opens the video"
      action={(
        <div className="flex flex-wrap items-center gap-2">
          {filter}
          <Segmented label="Videos view" value={view} onChange={setView} options={[
            { value: "table", label: <><Table2 aria-hidden className="size-3.5" />Table</> },
            { value: "grid", label: <><LayoutGrid aria-hidden className="size-3.5" />Grid</> },
          ]} />
        </div>
      )}>
      {d.content.length === 0 ? (
        <div className="p-5"><Waiting icon={Film} title="No long video is out yet">Every published long video shows here, newest first, from the hour it goes public.</Waiting></div>
      ) : view === "table" ? (
        <Table rows={shown} cols={cols} sort={sort} setSort={setSort} open={(id) => router.push(`/videos/${id}`)} />
      ) : (
        <Grid rows={shown} d={d} />
      )}
    </Card>
  );
}

// ---------------- table ----------------

const VIDEO_W_MIN = 190;

function Table({ rows, cols, sort, setSort, open }: {
  rows: LongRow[]; cols: Col[]; sort: { key: string; dir: 1 | -1 }; setSort: React.Dispatch<React.SetStateAction<{ key: string; dir: 1 | -1 }>>; open: (id: string) => void;
}) {
  const minW = VIDEO_W_MIN + 96 + 84 + cols.reduce((s, c) => s + c.w, 0);
  const th = "whitespace-nowrap border-b border-line bg-surface-2 px-2 py-2.5 font-semibold";
  const head = (key: string, label: string, hint?: string, extra = "") => {
    const on = sort.key === key;
    return (
      <th key={key} scope="col" title={hint} aria-sort={on ? (sort.dir < 0 ? "descending" : "ascending") : "none"} className={`${th} text-right ${extra}`}>
        <button type="button" onClick={() => setSort((s) => ({ key, dir: s.key === key ? (-s.dir as 1 | -1) : -1 }))}
          className={`inline-flex items-center gap-1 rounded font-semibold hover:text-brand-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${on ? "text-brand-text" : ""}`}>
          {label}{on ? (sort.dir < 0 ? <ArrowDown aria-hidden className="size-3" /> : <ArrowUp aria-hidden className="size-3" />) : <ChevronsUpDown aria-hidden className="size-3 opacity-40" />}
        </button>
      </th>
    );
  };
  const td = "border-b border-line px-2 py-2 text-right group-last/row:border-0 group-hover/row:bg-surface-2";
  return (
    <>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-5 py-1.5 text-[11.5px] text-muted">
        <span className="inline-flex items-center gap-1"><span aria-hidden className="size-2.5 rounded-sm bg-tint-green" />over 10% above the long median</span>
        <span className="inline-flex items-center gap-1"><span aria-hidden className="size-2.5 rounded-sm bg-tint-red" />over 10% below</span>
        <span>grey: near it · hover a figure for the median</span>
      </p>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Long videos table, scrolls sideways">
        <table className="w-full border-separate border-spacing-0 text-[13px]" style={{ minWidth: minW }}>
          <thead className="text-[12px] text-muted">
            <tr>
              <th scope="col" className={`${th} sticky left-0 z-10 pl-5 text-left`}>Video</th>
              {head(SORT_PUBLISHED, "Published")}
              {cols.map((c) => head(c.key, c.label, c.hint))}
              <th scope="col" className={`${th} pr-5 text-right`}>Verdict</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.videoId} className="group/row cursor-pointer" onClick={(e) => { if (!(e.target as HTMLElement).closest("a")) open(r.videoId); }}>
                <td className="sticky left-0 z-[5] border-b border-line bg-surface px-2 py-2 pl-5 group-last/row:border-0 group-hover/row:bg-surface-2 w-[190px] sm:w-[300px]">
                  <Link href={`/videos/${r.videoId}`} className="flex min-w-[170px] items-center gap-2.5 rounded-md sm:min-w-[240px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                    <span className="relative shrink-0">
                      <img src={r.thumbnailUrl} alt="" loading="lazy" className="aspect-video w-12 rounded-lg sm:w-20 border border-ring bg-surface-3 object-cover" />
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-[12.5px] font-semibold leading-snug text-ink hover:underline sm:text-[13px]">{r.title}</span>
                      <span className="text-[11.5px] text-muted">{storyLabel(r.story)}</span>
                    </span>
                  </Link>
                </td>
                <td className={`${td} whitespace-nowrap text-ink2`}>{fmtDate(r.publishAt)}</td>
                {cols.map((c) => {
                  const v = c.get(r);
                  return (
                    <td key={c.key} className={td}>
                      {c.key === "subs"
                        ? <span className={`tabular-nums ${r.subsNet > 0 ? "text-good-text" : r.subsNet < 0 ? "text-critical-text" : "text-ink2"}`}>{signed(r.subsNet)}</span>
                        : c.heat ? <Heat v={v} mid={c.mid ?? null} text={c.text} /> : <span className="tabular-nums">{v === null ? "—" : c.text(v)}</span>}
                    </td>
                  );
                })}
                <td className={`${td} pr-5`}>{r.verdict ? <VerdictBadge verdict={r.verdict} /> : <span className="text-[12px] text-muted" title="Judged against the long median at 48 hours">too early</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <p className="px-5 py-6 text-center text-[13px] text-muted">No long video in this format yet.</p>}
    </>
  );
}

// ---------------- grid ----------------

function Grid({ rows, d }: { rows: LongRow[]; d: Long }) {
  const curves = useMemo(() => new Map(d.curves.map((c) => [c.videoId, c.curve])), [d.curves]);
  const mid = d.medians.views7;
  if (rows.length === 0) return <p className="px-5 py-6 text-center text-[13px] text-muted">No long video in this format yet.</p>;
  return (
    <ul className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {rows.map((r) => {
        const curve = curves.get(r.videoId);
        const v = r.views7 ?? r.views;
        // a video under 7 days old has no fair comparison yet: its bar stays neutral and unlabelled
        const ratio = mid && r.views7 !== null ? v / mid : null;
        const fill = mid ? Math.min(100, (v / mid / 2) * 100) : 0;
        return (
          <li key={r.videoId} className="min-w-0">
            <Link href={`/videos/${r.videoId}`} className="panel-sm hover-raise flex h-full flex-col gap-2.5 bg-surface p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
              <Poster row={r} />
              <span className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-ink">{r.title}</span>
              <span className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-muted">
                {r.verdict && <VerdictBadge verdict={r.verdict} />}
                <Badge>{storyLabel(r.story)}</Badge>
                <span>{fmtDate(r.publishAt)}</span>
              </span>
              <span className="mt-auto block">
                <span className="flex items-center justify-between text-[11.5px] text-muted">
                  <span>Retention</span>
                  <span className="tabular-nums">{r.avgViewPct === null ? "" : `${r.avgViewPct.toFixed(0)}% avg`}{r.hookHold !== null ? ` · ${pct(r.hookHold)} at 30 s` : ""}</span>
                </span>
                {curve && curve.length > 1
                  ? <MiniCurve curve={curve} typical={d.typicalCurve} height={38} />
                  : <span className="mt-1 block h-[38px] rounded-md border border-dashed border-ring pattern-empty" title="The retention curve arrives with the deep stats, a few days after publish" />}
              </span>
              <span className="block">
                <span className="flex items-center justify-between text-[11.5px]">
                  <span className="text-muted">{r.views7 !== null ? "Views 7 d" : "Views so far"}</span>
                  <span className="tabular-nums"><b className="font-semibold text-ink">{fmtNum(v)}</b>{ratio !== null && <span className={`ml-1.5 font-semibold ${ratio > 1 + NEAR ? "text-good-text" : ratio < 1 - NEAR ? "text-critical-text" : "text-muted"}`}>{ratio.toFixed(1)}× median</span>}</span>
                </span>
                <span className="relative mt-1.5 block h-1.5 rounded-full bg-surface-3" aria-hidden>
                  <span className={`absolute inset-y-0 left-0 rounded-full ${ratio === null ? "bg-series" : ratio > 1 + NEAR ? "bg-good" : ratio < 1 - NEAR ? "bg-critical" : "bg-series"}`}
                    style={{ width: `${fill}%` }} />
                  {mid !== null && <span className="absolute -top-1 left-1/2 h-3.5 w-0.5 rounded-full bg-ink" />}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
