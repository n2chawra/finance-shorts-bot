"use client";

import { AlertTriangle, CalendarDays, CheckCircle2, CircleDashed, Clock, ExternalLink, Lightbulb, Package } from "lucide-react";
import Link from "next/link";

import { Waiting } from "@/components/studio-parts";
import { Badge, Card, Meter } from "@/components/ui";
import { fmtCompact, fmtDate, fmtDateTime, fmtRelative, titleCase } from "@/lib/format";
import type { Long } from "@/lib/long-schema";

import { storyLabel as formatName } from "./long-fmt";

const time = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false });

const SLOT = {
  scheduled: { label: "Scheduled", icon: CheckCircle2, box: "border-good/40 bg-good-soft", text: "text-good-text" },
  ready: { label: "Ready", icon: Package, box: "border-ring-strong bg-info-soft", text: "text-info-text" },
  open: { label: "Open", icon: CircleDashed, box: "border-dashed border-ring-strong bg-surface", text: "text-muted" },
} as const;

const DAY_NAMES: Record<string, string> = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };
const dayName = (s: string) => DAY_NAMES[s.slice(0, 3).toLowerCase()] ?? s;

export function PipelineTab({ d }: { d: Long }) {
  const p = d.pipeline;
  if (p.longPerWeek === 0 && !p.slots.length && !p.backlog && !p.topics.length)
    return (
      <Waiting icon={CalendarDays} title="This channel doesn't make long videos yet">
        Set long videos a week and their upload days on the <Link href="/settings" className="font-semibold text-ink underline">Settings</Link> page; Scout and Studio start on the next run.
      </Waiting>
    );
  const open = p.slots.filter((s) => s.state === "open").length;
  return (
    <>
      <SlotsCard d={d} open={open} />
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <TopicsCard d={d} />
        <FailedCard d={d} />
      </div>
    </>
  );
}

function SlotsCard({ d, open }: { d: Long; open: number }) {
  const p = d.pipeline;
  const full = p.backlog >= p.backlogCap;
  return (
    <Card title="Next two weeks of long videos" icon={CalendarDays}
      description={`${p.longPerWeek} a week on ${p.uploadDays.length ? p.uploadDays.map(dayName).join(", ") : "no days set"} · times in IST`}>
      <div className="flex flex-col gap-4">
        {p.slots.length ? (
          <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6" aria-label="Long-video slots, next 14 days">
            {p.slots.map((s) => {
              const st = SLOT[s.state];
              const Icon = st.icon;
              const body = (
                <>
                  <div className="flex items-center justify-between gap-1 text-[11px] text-muted">
                    <span className="tabular-nums">{fmtDate(s.at)} · {time.format(new Date(s.at))}</span>
                  </div>
                  <div className="mt-1 line-clamp-2 min-h-[2.5em] text-[12.5px] font-semibold leading-tight text-ink">{s.title ?? (s.state === "open" ? "Nothing ready yet" : "Untitled")}</div>
                  <div className={`mt-1.5 flex items-center gap-1 text-[11px] font-semibold ${st.text}`}><Icon aria-hidden className="size-3.5" />{st.label}</div>
                </>
              );
              const cls = `block h-full rounded-[10px] border px-2.5 py-2 ${st.box}`;
              return (
                <li key={s.at}>
                  {s.videoId ? (
                    <Link href={`/videos/${s.videoId}`} className={`${cls} hover-raise focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring-strong`}>{body}</Link>
                  ) : <div className={cls}>{body}</div>}
                </li>
              );
            })}
          </ol>
        ) : (
          <Waiting icon={CalendarDays} title="No long slots in the next two weeks">Slots come from the channel&apos;s long videos a week and upload days in Settings.</Waiting>
        )}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[10px] bg-surface-2 px-3 py-2.5">
            <div className="flex items-baseline justify-between text-[12px] text-muted">
              <span>Long backlog</span>
              <span className="tabular-nums"><b className="text-[15px] text-ink">{p.backlog}</b> / {p.backlogCap}</span>
            </div>
            <div className="mt-2"><Meter value={p.backlog} max={p.backlogCap} label={`Long backlog ${p.backlog} of ${p.backlogCap}`} tone={full ? "good" : p.backlog === 0 && open ? "warning" : "brand"} /></div>
            <div className="mt-1.5 text-[11.5px] text-muted">{full ? "Full: Studio makes no more until one goes out" : `${p.backlogCap - p.backlog} more fit before Studio stops`}</div>
          </div>
          <div className="rounded-[10px] bg-surface-2 px-3 py-2.5">
            <div className="text-[12px] text-muted">Next format due</div>
            <div className="mt-1 truncate text-[15px] font-semibold" title={p.nextFormat ?? undefined}>{p.nextFormat ? formatName(p.nextFormat) : "—"}</div>
            <div className="mt-0.5 text-[11.5px] text-muted">{p.nextFormat ? "from the long rotation" : "No rotation set in formats.json"}</div>
          </div>
          <div className="rounded-[10px] bg-surface-2 px-3 py-2.5">
            <div className="text-[12px] text-muted">Open slots</div>
            <div className={`mt-1 text-[15px] font-semibold tabular-nums ${open > p.backlog ? "text-warning-text" : ""}`}>{open} of {p.slots.length}</div>
            <div className="mt-0.5 text-[11.5px] text-muted">{open === 0 ? "every slot has a video" : open > p.backlog ? "more open slots than videos ready" : "the backlog covers them"}</div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function TopicsCard({ d }: { d: Long }) {
  const t = d.pipeline.topics;
  return (
    <Card title="Scout's open topics" icon={Lightbulb} description="Long topics waiting for Studio, with the reference video that proves the demand">
      {t.length ? (
        <ul className="divide-y divide-line">
          {t.map((x) => (
            <li key={x.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 first:pt-0 last:pb-0">
              <span className="min-w-0 flex-1 basis-56">
                <span className="line-clamp-2 text-[13px] font-semibold">{x.title}</span>
                <span className="mt-0.5 flex flex-wrap items-center gap-1.5">
                  {x.story && <Badge tone="neutral">{formatName(x.story)}</Badge>}
                  <Badge tone={x.status === "open" ? "info" : "violet"}>{titleCase(x.status)}</Badge>
                </span>
              </span>
              {x.demandViews !== null && (x.demandUrl ? (
                <a href={x.demandUrl} target="_blank" rel="noreferrer" aria-label={`Reference video, ${fmtCompact(x.demandViews)} views (opens YouTube)`}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[12.5px] font-semibold tabular-nums text-ink hover:bg-wash focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring-strong">
                  {fmtCompact(x.demandViews)} views<ExternalLink aria-hidden className="size-3.5 text-muted" />
                </a>
              ) : <span className="text-[12.5px] font-semibold tabular-nums">{fmtCompact(x.demandViews)} views</span>)}
            </li>
          ))}
        </ul>
      ) : <Waiting icon={Lightbulb} title="No open long topics">Scout adds long topics to longform/topics.json on its next run.</Waiting>}
    </Card>
  );
}

function FailedCard({ d }: { d: Long }) {
  const f = d.pipeline.failed;
  return (
    <Card title="Failed lately" icon={AlertTriangle} accent={f.length ? "red" : undefined} description="Long videos that failed a step, with the reason">
      {f.length ? (
        <ul className="space-y-2">
          {f.map((x) => (
            <li key={`${x.videoId}${x.at}`}>
              <Link href={`/videos/${x.videoId}`} className="block rounded-[10px] border border-ring px-3 py-2.5 hover:border-ring-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring-strong">
                <span className="flex items-start justify-between gap-2">
                  <span className="line-clamp-1 text-[13px] font-semibold">{x.title}</span>
                  <span className="shrink-0 text-[11.5px] text-muted" title={fmtDateTime(x.at)}><Clock aria-hidden className="mr-1 inline size-3" />{fmtRelative(x.at)}</span>
                </span>
                <span className="mt-1 line-clamp-2 text-[12.5px] text-critical-text">{x.reason}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <Waiting icon={CheckCircle2} title="Nothing failed lately">A long video that fails a check shows here with its reason.</Waiting>}
    </Card>
  );
}
