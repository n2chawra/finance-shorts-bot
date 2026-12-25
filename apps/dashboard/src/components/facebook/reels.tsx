"use client";

import { ArrowDown, ArrowUp, ChevronDown, ChevronsUpDown, ExternalLink, Search, ThumbsUp } from "lucide-react";
import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";

import { LineChart } from "@/components/charts";
import { COLS, type Col, median, pct, Value } from "@/components/facebook/reels-columns";
import { Badge, Button, Card, Empty, Segmented, Thumb, VideoLink } from "@/components/ui";
import { BREAKOUT_PLAYS, type FbReel } from "@/lib/facebook";
import { fmtDuration, fmtNum, fmtRelative } from "@/lib/format";

/** Rows shown before "Show all". */
const FIRST = 12;
const REEL_W = 300;

type Result = "all" | "breakout" | "stalled" | "new";
type Format = "all" | "short" | "long";
type Within = "7" | "28" | "90" | "all";
type Sort = { key: string; dir: 1 | -1 };
const NEWEST: Sort = { key: "posted", dir: -1 };

/** The chart's scale is 0-100; its ticks can fall on halves when few people stay. */
const pct100 = (v: number) => `${Math.round(v * 10) / 10}%`;
const countOf = (n: number) => `${fmtNum(n)} Reel${n === 1 ? "" : "s"}`;

/** How many are still watching, from the first frame to the last. */
function Retention({ r }: { r: FbReel }) {
  const points = r.retention;
  if (!points || points.length < 2) return <p className="text-[13px] text-muted">Facebook hasn&apos;t given a retention curve for this Reel.</p>;
  const last = points.length - 1;
  const data = points.map((v, i) => ({ label: r.durationSec > 0 ? fmtDuration((r.durationSec * i) / last) : pct(i / last), value: v * 100 }));
  return (
    <>
      <p className="mb-2 text-[12.5px] text-ink2">
        <span className="font-semibold text-ink">Still watching</span> through the video. {pct(points[last]!)} reach the end.
      </p>
      <LineChart data={data} height={180} fmt={pct100} ariaLabel={`Share still watching “${r.title}”: ${pct(points[0]!)} at the start, ${pct(points[last]!)} at the end`} />
    </>
  );
}

/**
 * Keeps the header row pinned under the app header while the page scrolls. CSS sticky can't do it here: the table needs
 * its own sideways scroller and the card clips, and both trap sticky.
 */
function useStickyHead(wrap: React.RefObject<HTMLDivElement | null>, head: React.RefObject<HTMLTableSectionElement | null>, rows: number) {
  useEffect(() => {
    let raf = 0;
    const place = () => {
      raf = 0;
      const w = wrap.current, h = head.current;
      if (!w || !h) return;
      const top = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      const box = w.getBoundingClientRect();
      w.style.setProperty("--head-y", `${Math.max(0, Math.min(top - box.top, box.height - h.offsetHeight))}px`);
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(place); };
    place();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); cancelAnimationFrame(raf); };
  }, [wrap, head, rows]);
}

const LINE = "border-b border-line";
/** the Reel stays in view while the numbers scroll sideways; narrower on a phone */
const FIRST_COL = "sticky left-0 w-[300px] min-w-[300px] max-w-[300px] max-md:w-[190px] max-md:min-w-[190px] max-md:max-w-[190px] shadow-[inset_-1px_0_0_var(--color-line)]";

function Head({ id, label, hint, left, sort, onSort, className = "relative z-10 px-2.5" }: {
  id: string; label: string; hint?: string; left?: boolean; sort: Sort; onSort: (key: string) => void; className?: string;
}) {
  const on = sort.key === id;
  const Icon = !on ? ChevronsUpDown : sort.dir < 0 ? ArrowDown : ArrowUp;
  return (
    <th scope="col" title={hint} aria-sort={on ? (sort.dir < 0 ? "descending" : "ascending") : "none"}
      className={`${LINE} whitespace-nowrap bg-surface-2 py-2 [transform:translateY(var(--head-y,0px))] ${left ? "text-left" : "text-right"} ${className}`}>
      <button type="button" onClick={() => onSort(id)}
        className={`inline-flex items-center gap-1 rounded py-0.5 font-semibold transition-colors hover:text-brand-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${on ? "text-brand-text" : ""}`}>
        {label}<Icon aria-hidden className={`size-3 ${on ? "" : "opacity-40"}`} />
      </button>
    </th>
  );
}

function Row({ r, cols, mids }: { r: FbReel; cols: Col[]; mids: Record<string, number | null> }) {
  const [open, setOpen] = useState(false);
  const panel = useId();
  return (
    <Fragment>
      <tr className="group/row align-middle">
        <td className={`${LINE} ${FIRST_COL} z-[5] bg-surface py-2 pl-3 pr-2.5 group-hover/row:bg-surface-2`}>
          <div className="flex items-center gap-2 md:gap-2.5">
            <button type="button" aria-expanded={open} aria-controls={panel} aria-label={`Retention of ${r.title}`} onClick={() => setOpen((o) => !o)}
              className="grid size-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
              <ChevronDown aria-hidden className={`size-4 transition-transform ${open ? "" : "-rotate-90"}`} />
            </button>
            <Thumb src={`/api/media/${r.id}/thumbnail`} alt="" className="w-9 shrink-0" />
            <div className="min-w-0">
              <VideoLink id={r.id} className="line-clamp-2 font-medium">{r.title}</VideoLink>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                {r.format === "long" && <Badge tone="violet">Long</Badge>}
                {r.manual && <Badge tone="neutral">Posted by hand</Badge>}
                <a href={r.url} target="_blank" rel="noreferrer" aria-label={`Open ${r.title} on Facebook`} className="inline-flex items-center gap-1 text-[12px] text-brand-text hover:underline">
                  Facebook<ExternalLink aria-hidden className="size-3" />
                </a>
              </div>
            </div>
          </div>
        </td>
        {cols.map((c) => (
          <td key={c.key} className={`${LINE} px-2.5 py-2 group-hover/row:bg-surface-2 ${c.left ? "" : "text-right"}`}><Value col={c} r={r} mid={mids[c.key] ?? null} /></td>
        ))}
      </tr>
      <tr id={panel} hidden={!open} className="bg-surface-2">
        <td colSpan={cols.length + 1} className={`${LINE} px-5 py-4`}>
          {/* stays in view while the table is scrolled sideways */}
          {open && <div className="sticky left-5 w-[640px] max-w-[calc(100vw-5rem)]"><Retention r={r} /></div>}
        </td>
      </tr>
    </Fragment>
  );
}

/** One line of totals or medians over every Reel that matches the filters. */
function Summary({ label, cols, value }: { label: string; cols: Col[]; value: (c: Col) => number | null }) {
  return (
    <tr className="text-[12.5px] text-ink2">
      <th scope="row" className={`${LINE} ${FIRST_COL} z-[5] bg-surface-2 py-1.5 pl-5 pr-2.5 text-left font-semibold`}>{label}</th>
      {cols.map((c) => {
        const v = value(c);
        return <td key={c.key} className={`${LINE} bg-surface-2 px-2.5 py-1.5 text-right font-medium tabular-nums`}>{v === null || !c.fmt ? "" : c.fmt(v)}</td>;
      })}
    </tr>
  );
}

/** Sorted by a column (or the title), Reels without a value last in both directions, ties newest first. */
function sorted(reels: FbReel[], sort: Sort, cols: Col[]): FbReel[] {
  const newest = (a: FbReel, b: FbReel) => (b.postedAt ?? "").localeCompare(a.postedAt ?? "");
  if (sort.key === "title") return [...reels].sort((a, b) => sort.dir * a.title.localeCompare(b.title) || newest(a, b));
  const col = cols.find((c) => c.key === sort.key);
  if (!col) return [...reels].sort(newest);
  return reels.map((r) => ({ r, v: col.get(r) })).sort((a, b) => {
    if (a.v === null || b.v === null) return Number(a.v === null) - Number(b.v === null) || newest(a.r, b.r);
    return sort.dir * (a.v - b.v) || newest(a.r, b.r);
  }).map((x) => x.r);
}

/** Every video on the Page: sort by any number, filter, and open a row to see where viewers left. */
export function ReelsCard({ reels, statsAt }: { reels: FbReel[]; statsAt: string | null }) {
  const [all, setAll] = useState(false);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>(NEWEST);
  const [result, setResult] = useState<Result>("all");
  const [format, setFormat] = useState<Format>("all");
  /** `from` is fixed when the choice is made, so a render never reads the clock */
  const [within, setWithin] = useState<{ days: Within; from: number }>({ days: "all", from: 0 });
  const wrap = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLTableSectionElement>(null);

  const cols = useMemo(() => COLS.filter((c) => reels.some((r) => c.get(r) !== null)), [reels]);
  const bothFormats = reels.some((r) => r.format === "long") && reels.some((r) => r.format !== "long");
  const matches = useMemo(() => {
    const find = q.trim().toLowerCase();
    return sorted(reels.filter((r) =>
      (!find || r.title.toLowerCase().includes(find) || r.id.toLowerCase().includes(find) || r.reelId.includes(find))
      && (result === "all" || r.state === result)
      && (!bothFormats || format === "all" || (r.format === "long") === (format === "long"))
      && (within.days === "all" || (r.postedAt !== null && Date.parse(r.postedAt) >= within.from))), sort, cols);
  }, [reels, q, result, format, bothFormats, within, sort, cols]);
  const { mids, sums } = useMemo(() => {
    const mids: Record<string, number | null> = {}, sums: Record<string, number | null> = {};
    for (const c of cols) {
      const xs = matches.map(c.get).filter((x): x is number => x !== null);
      mids[c.key] = median(xs);
      sums[c.key] = c.sum && xs.length ? xs.reduce((a, b) => a + b, 0) : null;
    }
    return { mids, sums };
  }, [matches, cols]);
  const shown = all ? matches : matches.slice(0, FIRST);
  useStickyHead(wrap, headRef, shown.length);

  const onSort = (key: string) => setSort((s) => ({ key, dir: s.key === key && s.dir === -1 ? 1 : -1 }));
  const clear = () => { setQ(""); setResult("all"); setFormat("all"); setWithin({ days: "all", from: 0 }); };

  return (
    <Card flush title="Every Reel" icon={ThumbsUp} accent="pink" description={`Click a column to sort. Broke out means ${fmtNum(BREAKOUT_PLAYS)} plays or more. Open a row to see where viewers leave.`}
      action={statsAt ? <span className="text-[12px] text-muted">Read {fmtRelative(statsAt)}</span> : undefined}>
      {!reels.length ? <Empty icon={ThumbsUp} title="No Reels yet">The first one goes out at the next slot.</Empty> : (
        <>
          <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
            <label className="flex h-8 min-w-[200px] flex-1 items-center gap-2 rounded-lg border border-ring bg-surface px-2.5 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand-soft">
              <Search aria-hidden className="size-4 shrink-0 text-muted" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search Reels by title or id" placeholder="Search title or id"
                className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none focus-visible:outline-none placeholder:text-muted" />
            </label>
            <Segmented label="Result" value={result} onChange={setResult}
              options={[{ value: "all", label: "All" }, { value: "breakout", label: "Broke out" }, { value: "stalled", label: "Stalled" }, { value: "new", label: "New" }]} />
            {bothFormats && <Segmented label="Format" value={format} onChange={setFormat}
              options={[{ value: "all", label: "Both" }, { value: "short", label: "Shorts" }, { value: "long", label: "Long" }]} />}
            <Segmented label="Posted within" value={within.days} onChange={(days) => setWithin({ days, from: days === "all" ? 0 : Date.now() - Number(days) * 86_400_000 })}
              options={[{ value: "7", label: "7 days" }, { value: "28", label: "28 days" }, { value: "90", label: "90 days" }, { value: "all", label: "Any time" }]} />
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-4 py-1.5 text-[11.5px] text-muted">
            <span role="status" className="font-medium text-ink2">{shown.length} of {countOf(reels.length)}{matches.length !== reels.length && shown.length < matches.length ? ` (${matches.length} match)` : ""}</span>
            <span className="inline-flex items-center gap-1"><span aria-hidden className="size-2.5 rounded-sm bg-tint-green ring-1 ring-inset ring-line" />over 10% above the median</span>
            <span className="inline-flex items-center gap-1"><span aria-hidden className="size-2.5 rounded-sm bg-tint-red ring-1 ring-inset ring-line" />over 10% below</span>
          </div>
          {/* relative: the cells' sr-only labels are absolute, and without a positioned scroller they escape it and widen the whole page */}
          {matches.length ? (
            <div ref={wrap} className="relative overflow-x-auto">
              <table className="w-full border-separate border-spacing-0 text-left text-[13px]" style={{ minWidth: REEL_W + cols.reduce((s, c) => s + c.w, 0) }}>
                <thead ref={headRef} className="text-[12px] text-muted">
                  <tr>
                    <Head id="title" label="Reel" left sort={sort} onSort={onSort} className={`${FIRST_COL} z-20 pl-5 pr-2.5`} />
                    {cols.map((c) => <Head key={c.key} id={c.key} label={c.label} hint={c.hint} left={c.left} sort={sort} onSort={onSort} />)}
                  </tr>
                </thead>
                <tbody>
                  <Summary label={`Median of ${countOf(matches.length)}`} cols={cols} value={(c) => mids[c.key] ?? null} />
                  <Summary label="Total" cols={cols} value={(c) => sums[c.key] ?? null} />
                  {shown.map((r) => <Row key={r.id} r={r} cols={cols} mids={mids} />)}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty icon={Search} title="No Reel matches"><Button size="sm" onClick={clear}>Clear search and filters</Button></Empty>
          )}
          {matches.length > FIRST && (
            <div className="flex justify-center px-5 py-3">
              <Button size="sm" tone="ghost" onClick={() => setAll((a) => !a)}>{all ? `Show first ${FIRST}` : `Show all ${countOf(matches.length)}`}</Button>
            </div>
          )}
        </>
      )}
    </Card>
  );
}
