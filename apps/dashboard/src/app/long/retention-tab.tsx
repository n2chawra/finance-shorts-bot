"use client";

import { Activity, Flag, Layers, ListOrdered, Timer } from "lucide-react";
import { useMemo, useState } from "react";

import { LineChart } from "@/components/charts";
import { Waiting } from "@/components/studio-parts";
import { Card, fieldClass, Segmented } from "@/components/ui";
import { fmtCompact, fmtDayKey } from "@/lib/format";
import type { Long } from "@/lib/long-schema";

import { storyLabel as formatName } from "./long-fmt";
import { CompareCurves, type CompareSeries, median, mmss, SERIES } from "./long-charts";

/** A long video should keep 70% of starters at 30 s (the Analytics page's long hook target). */
const HOOK_TARGET = 0.7;
const MAX_PICK = 4;
const pct = (x: number | null, d = 0) => (x === null ? "—" : `${(x * 100).toFixed(d)}%`);

export function RetentionTab({ d }: { d: Long }) {
  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <CompareCard d={d} />
        <ChaptersCard d={d} />
      </div>
      <HoldTrend d={d} />
      <FormatsCard d={d} />
    </>
  );
}

// ---------------- compare retention ----------------

function CompareCard({ d }: { d: Long }) {
  const [picked, setPicked] = useState<string[]>(() => d.curves.slice(0, 3).map((c) => c.videoId));
  const [unit, setUnit] = useState<"min" | "pct">("min");
  const color = (id: string) => SERIES[picked.indexOf(id)] ?? "var(--muted)";
  const typicalSec = median(d.curves.map((c) => c.durationSec)) ?? 0;
  const series: CompareSeries[] = [
    ...(d.typicalCurve.length ? [{ key: "_typical", label: "Typical long video", color: "var(--muted)", durationSec: typicalSec, curve: d.typicalCurve, drop: null, dashed: true }] : []),
    ...picked.flatMap((id) => {
      const c = d.curves.find((x) => x.videoId === id);
      if (!c) return [];
      const drop = [...c.drops].sort((a, b) => b.drop - a.drop)[0] ?? null;
      return [{ key: c.videoId, label: c.title, color: color(c.videoId), durationSec: c.durationSec, curve: c.curve, drop }];
    }),
  ];
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAX_PICK ? p : [...p, id]));
  return (
    <Card title="Compare retention" icon={Activity}
      description={`Pick up to ${MAX_PICK} videos · the dashed grey line is our typical long video${unit === "min" ? ", drawn at our median length" : ""} · a ring marks each video's steepest drop`}
      action={<Segmented label="Time axis" value={unit} onChange={setUnit} options={[{ value: "min", label: "Minutes" }, { value: "pct", label: "% of video" }]} />}>
      {!d.curves.length ? (
        <Waiting icon={Activity} title="No retention curves yet">YouTube draws a long video&apos;s curve once enough people have watched it; the daily stats job reads it a day or two after it goes out.</Waiting>
      ) : (
        <>
          <div className="no-scrollbar scroll-fade-x -mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1 py-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label={`Videos to compare, up to ${MAX_PICK}`}>
            {d.curves.map((c) => {
              const on = picked.includes(c.videoId);
              const full = !on && picked.length >= MAX_PICK;
              return (
                <button key={c.videoId} type="button" aria-pressed={on} disabled={full} onClick={() => toggle(c.videoId)} title={full ? `Up to ${MAX_PICK}: unpick one first` : c.title}
                  className={`inline-flex max-w-[240px] shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring-strong disabled:opacity-40 ${
                    on ? "border-ring-strong bg-surface-3 text-ink" : "border-ring bg-surface text-ink2 hover:border-ring-strong"}`}>
                  <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: on ? color(c.videoId) : "var(--ring-strong)" }} />
                  <span className="truncate">{c.title}</span>
                </button>
              );
            })}
          </div>
          <CompareCurves series={series} unit={unit} />
          <ul className="mt-3 space-y-1.5 text-[12.5px]">
            {series.filter((s) => s.drop).map((s) => (
              <li key={s.key} className="flex items-start gap-2">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: s.color }} />
                <span className="min-w-0 text-ink2">
                  <b className="tabular-nums text-critical-text">−{Math.round(s.drop!.drop * 100)}%</b>{" "}
                  <span className="tabular-nums text-muted">at {mmss(s.drop!.at)}</span>{" "}
                  <span className="line-clamp-1 inline">“{s.drop!.near || s.drop!.line}”</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}

// ---------------- chapters + three numbers ----------------

function ChaptersCard({ d }: { d: Long }) {
  const ids = d.curves.map((c) => c.videoId);
  const [id, setId] = useState<string>(ids[0] ?? "");
  const curve = d.curves.find((c) => c.videoId === id) ?? null;
  const chapters = d.chapters.find((c) => c.videoId === id)?.chapters ?? [];
  const steepest = curve ? [...curve.drops].sort((a, b) => b.drop - a.drop)[0] ?? null : null;
  const hook = curve?.hookHold ?? null;
  const known = chapters.filter((c) => c.startShare !== null);
  return (
    <Card title="Chapters: who is still here" icon={ListOrdered}
      description="Share of starters still watching at each chapter, and how many that chapter lost"
      action={ids.length > 1 ? (
        <label className="w-full sm:w-56">
          <span className="sr-only">Video</span>
          <select value={id} onChange={(e) => setId(e.target.value)} className={`${fieldClass} pr-8`}>
            {d.curves.map((c) => <option key={c.videoId} value={c.videoId}>{c.title}</option>)}
          </select>
        </label>
      ) : undefined}>
      {!curve ? (
        <Waiting icon={ListOrdered} title="No long video has a curve yet">Chapters and the three numbers below fill in once YouTube reports the first retention curve.</Waiting>
      ) : (
        <div className="flex flex-col gap-4">
          {known.length ? (
            <ol className="space-y-2">
              {chapters.map((c, i) => {
                const start = c.startShare, end = c.endShare;
                const lost = start !== null && end !== null ? Math.max(0, start - end) : null;
                const scale = (v: number) => `${Math.min(100, v * 100)}%`;
                return (
                  <li key={`${c.startSec}${i}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-[12.5px] sm:grid-cols-[150px_minmax(0,1fr)_88px]">
                    <span className="truncate text-ink2" title={c.title}><span className="tabular-nums text-muted">{mmss(c.startSec)}</span> {c.title}</span>
                    <span className="text-right tabular-nums sm:order-last">
                      <b className="text-ink">{pct(start)}</b>{lost !== null && <span className="ml-1.5 text-critical-text">−{Math.round(lost * 100)}</span>}
                    </span>
                    <div className="col-span-2 flex h-[18px] overflow-hidden rounded-[5px] bg-wash sm:col-span-1" aria-hidden>
                      {start !== null && <div style={{ width: scale(end ?? start), background: "var(--c1)" }} />}
                      {lost !== null && lost > 0 && <div style={{ width: scale(lost), background: "color-mix(in oklab, var(--critical) 55%, transparent)" }} />}
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <Waiting icon={ListOrdered} title="No chapter times for this video">Chapter times arrive with the next ingest.</Waiting>
          )}
          {known.length > 0 && (
            <p className="-mt-1 flex flex-wrap gap-4 text-[11.5px] text-muted">
              <span className="flex items-center gap-1.5"><i aria-hidden className="size-2.5 rounded-[3px] bg-[var(--c1)]" />still here at the chapter&apos;s end</span>
              <span className="flex items-center gap-1.5"><i aria-hidden className="size-2.5 rounded-[3px]" style={{ background: "color-mix(in oklab, var(--critical) 55%, transparent)" }} />lost during it (points)</span>
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            <Small label={`Held 30 s (target ${HOOK_TARGET * 100}%)`} value={pct(hook)}
              tone={hook === null ? undefined : hook >= HOOK_TARGET ? "text-good-text" : "text-critical-text"} />
            <Small label="Steepest drop" value={steepest ? mmss(steepest.at) : "—"} sub={steepest ? `−${Math.round(steepest.drop * 100)}%` : undefined} />
            <Small label="Reached the end" value={pct(curve.endHold)} />
          </div>
        </div>
      )}
    </Card>
  );
}

function Small({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: string }) {
  return (
    <div className="min-w-0 rounded-[10px] bg-surface-2 px-3 py-2.5">
      <div className="text-[11.5px] leading-tight text-muted">{label}</div>
      <div className={`mt-1 text-[17px] font-semibold tabular-nums ${tone ?? "text-ink"}`}>{value}{sub && <span className="ml-1 text-[11.5px] font-medium text-critical-text">{sub}</span>}</div>
    </div>
  );
}

// ---------------- hook and end hold trend ----------------

function HoldTrend({ d }: { d: Long }) {
  const hook = d.holdTrend.filter((h) => h.hookHold !== null);
  const end = d.holdTrend.filter((h) => h.endHold !== null);
  const hookMed = median(hook.map((h) => h.hookHold! * 100));
  const endMed = median(end.map((h) => h.endHold! * 100));
  const detail = (rows: typeof hook) => function Detail(i: number) { return <div className="mt-1 max-w-56 truncate text-muted">{rows[i]?.title}</div>; };
  const wait = <Waiting icon={Timer} title="Needs a curve from YouTube">Each long video adds a point once its retention curve arrives, a day or two after it goes out.</Waiting>;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title="Hook hold, video by video" icon={Timer} description="Share still watching at 30 s, oldest to newest. Click a point (or Tab, ←/→, Enter) to open the video.">
        {hook.length ? (
          <LineChart data={hook.map((h) => ({ label: fmtDayKey(h.publishAt), value: h.hookHold! * 100 }))} fmt={(x) => `${x.toFixed(0)}%`} fmtFull={(x) => `${x.toFixed(1)}% still watching at 30 s`}
            color="var(--c2)" refLines={[{ value: HOOK_TARGET * 100, label: `target ${HOOK_TARGET * 100}%`, color: "var(--good-text)" }, ...(hookMed !== null ? [{ value: hookMed, label: `median ${hookMed.toFixed(0)}%` }] : [])]}
            href={(i) => `/videos/${hook[i]!.videoId}`} ariaLabel="Hook hold per long video; Enter opens the video" detail={detail(hook)} />
        ) : wait}
      </Card>
      <Card title="End hold, video by video" icon={Flag} description="Share of starters who reached the end card, oldest to newest">
        {end.length ? (
          <LineChart data={end.map((h) => ({ label: fmtDayKey(h.publishAt), value: h.endHold! * 100 }))} fmt={(x) => `${x.toFixed(0)}%`} fmtFull={(x) => `${x.toFixed(1)}% reached the end`}
            color="var(--c7)" refLines={endMed !== null ? [{ value: endMed, label: `median ${endMed.toFixed(0)}%` }] : []}
            href={(i) => `/videos/${end[i]!.videoId}`} ariaLabel="End hold per long video; Enter opens the video" detail={detail(end)} />
        ) : wait}
      </Card>
    </div>
  );
}

// ---------------- formats side by side ----------------

function FormatsCard({ d }: { d: Long }) {
  const fs = useMemo(() => [...d.formats].sort((a, b) => (b.views7 ?? -1) - (a.views7 ?? -1)), [d.formats]);
  const max = Math.max(...fs.map((f) => f.views7 ?? 0), 1);
  return (
    <Card title="Long formats side by side" icon={Layers} description="Median per video of each long format, best first by 7-day views. Formats with fewer than 3 videos are faded.">
      {fs.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {fs.map((f, i) => (
            <div key={f.story} className={`flex flex-col gap-2.5 rounded-xl border border-ring p-3.5 ${f.n < 3 ? "opacity-60" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <b className="truncate text-[13.5px]" title={f.story}>{formatName(f.story)}</b>
                <span className="shrink-0 text-[11.5px] text-muted">{f.n} video{f.n === 1 ? "" : "s"}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 text-[11px] text-muted">
                <FStat label="Views 7 d" value={f.views7 === null ? "—" : fmtCompact(f.views7)} />
                <FStat label="CTR" value={pct(f.ctr, 1)} />
                <FStat label="Avg %" value={f.avgViewPct === null ? "—" : `${f.avgViewPct.toFixed(0)}%`} />
                <FStat label="Held 30 s" value={pct(f.hookHold)} />
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-3" aria-hidden>
                <div className="h-full rounded-full" style={{ width: `${((f.views7 ?? 0) / max) * 100}%`, background: i === 0 ? "var(--good)" : "var(--c1)" }} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Waiting icon={Layers} title="No long format has a published video yet">Each format gets a column here once its first long video is out.</Waiting>
      )}
    </Card>
  );
}

function FStat({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0"><div className="truncate">{label}</div><div className="mt-0.5 text-[15px] font-semibold tabular-nums text-ink">{value}</div></div>;
}
