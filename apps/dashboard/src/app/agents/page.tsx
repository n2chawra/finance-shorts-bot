"use client";

import { agentTimes, nextRun } from "@/lib/agent-times";
import { DEFAULT_CHANNEL } from "@/lib/channels";

import { Bot, CalendarClock, Clapperboard, Clock, ExternalLink, Eye, FlaskConical, GitMerge, Lightbulb, LayoutDashboard, Newspaper, Scale, Search, ShieldAlert, ShieldCheck, Telescope, Wrench } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { Tabs } from "radix-ui";
import { useState } from "react";

import { type Accent, ACCENT, Badge, Card, Empty, ErrorNote, Loading, PageHeader, Stagger, Stat, tabClass, tabListClass, type Tone, VideoLink } from "@/components/ui";
import { fmtDateTime, fmtDayKey, fmtRelative, titleCase } from "@/lib/format";
import { useAgents, useSettings, useChannels } from "@/lib/queries";
import { fmtMinutes, fmtRunWindow, summarizeRunTimes } from "@/lib/run-times";
import type { Activity, Agents } from "@/lib/schemas";
import { isRecent } from "@/lib/recent";

const AGENT: Record<Activity["agent"], { name: string; role: string; icon: typeof Bot; time: string }> = {
  auditor: { name: "Auditor", role: "Checks the numbers against YouTube, fixes bugs, keeps the code clean", icon: ShieldCheck, time: "23:00" },
  scout: { name: "Scout", role: "Finds long-video topics and studies how long-form is made", icon: Telescope, time: "09:37" },
  studio: { name: "Studio", role: "Makes one long video end to end, with its thumbnail", icon: Clapperboard, time: "14:37 Wed" },
  research: { name: "Research", role: "Finds what makes Shorts better and what's new in Claude", icon: Search, time: "23:47" },
  improver: { name: "Improver", role: "Tests changes on half the videos, keeps what works", icon: Wrench, time: "06:17" },
  dashboard: { name: "Dashboard", role: "Hunts bugs and polishes this dashboard", icon: LayoutDashboard, time: "07:37" },
  reviewer: { name: "Reviewer", role: "Watches our recent Shorts with their numbers and writes lessons the next videos follow", icon: Eye, time: "21:07 Tue, Fri" },
  monthly: { name: "Monthly review", role: "Reviews the month and proposes setting changes for you to approve", icon: CalendarClock, time: "12:07 on the 1st" },
};
const DECISION: Record<Activity["decision"], { label: string; tone: Tone }> = {
  acted: { label: "Made a change", tone: "good" },
  waited: { label: "Decided to wait", tone: "info" },
  blocked: { label: "Blocked", tone: "critical" },
  nothing: { label: "Nothing to do", tone: "neutral" },
};
const STATUS: Record<string, Tone> = { running: "info", testing: "info", kept: "good", adopted: "good", reverted: "critical", abandoned: "neutral", new: "brand", rejected: "neutral", done: "good", open: "brand" };

const repoLink = (url: string) => (/^https?:/.test(url) ? url : `https://github.com/n2chawra/finance-shorts-bot/blob/main/${url}`);

/** Each agent's colour, used on its report and roster card. */
const FILL: Record<Activity["agent"], Accent> = { auditor: "sky", scout: "sun", studio: "tang", research: "grape", improver: "lime", dashboard: "pink", reviewer: "mint", monthly: "sky" };

function ActivityCard({ a }: { a: Activity }) {
  const meta = AGENT[a.agent];
  return (
    <Card accent={FILL[a.agent]} icon={meta.icon} title={meta.name} description={<span className="text-xs font-medium">{fmtDayKey(a.day)}</span>}
      action={<Badge tone={DECISION[a.decision].tone} dot>{DECISION[a.decision].label}</Badge>}>
      <div>
        <div className="min-w-0">
          {a.startedAt && a.finishedAt && <p className="inline-flex items-center gap-1 border border-ring px-1.5 text-xs font-medium text-ink2 rounded-lg"><Clock aria-hidden className="size-3" />{fmtRunWindow(a.startedAt, a.finishedAt)}</p>}
          <p className="mt-3 text-[15px] font-semibold leading-snug">{a.summary}</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink2"><span className="font-semibold text-ink">Why: </span>{a.why}</p>

          {a.findings.length > 0 && (
            <div className="mt-3">
              <div className="eyebrow mb-2 text-muted">What it found</div>
              <ul className="flex flex-col gap-1.5">
                {a.findings.slice(0, 5).map((f, i) => (
                  <li key={i} className="flex gap-2 text-[13px]">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center bg-tint-amber text-ink rounded-md"><Lightbulb aria-hidden className="size-3" /></span>
                    <span>
                      <span className="font-semibold">{f.title}</span>{f.detail && <span className="text-ink2">: {f.detail}</span>}
                      {f.link && <a href={f.link} target="_blank" rel="noreferrer" className="ml-1 inline-flex items-center text-ink font-semibold hover:underline">source<ExternalLink aria-hidden className="ml-0.5 size-3" /></a>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {a.changes.length > 0 && (
            <div className="mt-3">
              <div className="eyebrow mb-2 text-muted">What it changed</div>
              <ul className="flex flex-col gap-1.5">
                {a.changes.map((c, i) => (
                  <li key={i} className="bg-tint-brand px-3 py-2 text-[13px] rounded-md">
                    <span className="font-semibold">{c.title}</span>
                    {c.experiment && <Badge tone="info">A/B: {c.experiment}</Badge>}
                    {c.detail && <span className="mt-0.5 block text-ink2">{c.detail}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-xs font-medium text-muted">
            {a.nextCheck && <span className="inline-flex items-center gap-1"><CalendarClock aria-hidden className="size-3.5" />Next check {fmtDayKey(a.nextCheck)}</span>}
            {a.links.map((l) => <a key={l.url} href={repoLink(l.url)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-ink">{l.label}<ExternalLink aria-hidden className="size-3" /></a>)}
          </div>
        </div>
      </div>
    </Card>
  );
}

const SEVERITY: Record<NonNullable<Agents["dataAudit"]>["issues"][number]["severity"], Tone> = { error: "critical", warning: "warning", owner: "brand", info: "neutral" };

/** Tonight's data audit: the dashboard's numbers checked against YouTube and the database. */
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function DataAuditCard({ audit }: { audit: Agents["dataAudit"] }) {
  if (!audit) return null;
  const s = audit.summary;
  const shown = audit.issues.filter((i) => i.severity !== "info");
  const clean = s.error + s.warning + s.owner === 0;
  return (
    <Card title="Data audit" icon={Scale} description={`${fmtRelative(audit.generatedAt)} · ${s.checked} videos checked ${audit.youtubeChecked ? "against YouTube" : "(YouTube not connected)"}`}
      action={<Badge tone={s.error ? "critical" : s.warning || s.owner ? "warning" : "good"} dot>{clean ? "Numbers match" : `${count(s.error, "error")} · ${count(s.warning + s.owner, "warning")}`}</Badge>}>
      {shown.length > 0 ? (
        <ul className="flex flex-col gap-1.5">
          {shown.slice(0, 6).map((i, n) => (
            <li key={n} className="flex flex-wrap items-baseline gap-2 text-[13px]">
              <Badge tone={SEVERITY[i.severity]}>{i.kind.replaceAll("_", " ")}</Badge>
              <span className="text-ink2">{i.videoId && <span className="font-mono text-xs">{i.videoId} · </span>}{i.detail}</span>
            </li>
          ))}
        </ul>
      ) : <p className="text-[13px] text-ink2">What the dashboard shows matches YouTube and the database. The auditor checks this every night before its run.</p>}
    </Card>
  );
}

/** How long each routine ran last night, and the 7-night average and max. Needs startedAt/finishedAt from the agents. */
function RunTimesCard({ data }: { data: Agents }) {
  const names = Object.fromEntries((Object.keys(AGENT) as Activity["agent"][]).map((k) => [k, AGENT[k].name]));
  const rows = summarizeRunTimes(data.activity, data.videoRuns, names as Record<Activity["agent"], string>);
  if (!rows.some((r) => r.last)) return null;
  return (
    <Card title="Run times" icon={Clock} description="Last night, and the average and longest of the last 7 nights. Each run should end before the next one starts.">
      <ul className="divide-y divide-line text-[13px]">
        {rows.map((r) => (
          <li key={r.key} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 py-2 first:pt-0 last:pb-0 sm:grid-cols-[8rem_1fr_auto]">
            <span className="font-semibold">{r.name}</span>
            <span className="col-span-2 order-last text-ink2 sm:order-none sm:col-span-1">
              {r.last ? <>{fmtRunWindow(r.last.start, r.last.end)}{r.last.note ? ` · ${r.last.note}` : ""}</> : "no times recorded yet"}
            </span>
            <span className="text-right text-xs text-muted">{r.avg !== null ? `avg ${fmtMinutes(r.avg)} · max ${fmtMinutes(r.max!)} (${r.nights})` : ""}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function ActivityTab({ data }: { data: Agents }) {
  // latest updates only (owner, 2026-11-12): reports from the last two days
  const activity = data.activity.filter((a) => isRecent(a.day));
  // each agent's newest report up front; the rest of the two days folded away, newest first
  const agents = Object.keys(AGENT) as Activity["agent"][];
  const latest = agents.map((agent) => activity.filter((x) => x.agent === agent).sort((a, b) => b.day.localeCompare(a.day))[0]).filter((a): a is Activity => !!a);
  const older = activity.filter((a) => !latest.includes(a)).sort((a, b) => b.day.localeCompare(a.day) || a.agent.localeCompare(b.agent));
  return (
    <div className="flex flex-col gap-8">
      <DataAuditCard audit={data.dataAudit} />
      <RunTimesCard data={data} />
      <section>
        <h2 className="mb-3 text-[16px] font-semibold tracking-[-0.01em]">Latest from each agent <span className="text-[13px] font-normal text-muted">· last 2 days</span></h2>
        {latest.length ? <div className="grid gap-5 lg:grid-cols-2">{latest.map((a) => <ActivityCard key={a.agent} a={a} />)}</div>
          : <Card><Empty icon={Bot} title="No reports in the last 2 days">Each agent writes a summary here after its run.</Empty></Card>}
      </section>
      {older.length > 0 && (
        <details className="group">
          <summary className="panel-sm hover-raise inline-flex h-10 cursor-pointer list-none items-center gap-1 bg-surface px-3.5 text-[12.5px] font-semibold">
            <span className="group-open:hidden">Show</span><span className="hidden group-open:inline">Hide</span> other reports from these 2 days ({older.length})
          </summary>
          <ul className="mt-3 flex flex-col divide-y divide-line border border-line bg-surface">
            {older.slice(0, 60).map((a) => (
              <li key={`${a.day}-${a.agent}`}>
                <details className="group/r px-4 py-2.5">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
                    <span className="w-16 shrink-0 text-xs font-medium tabular-nums text-muted">{fmtDayKey(a.day)}</span>
                    <span className="font-semibold">{AGENT[a.agent].name}</span>
                    <Badge tone={DECISION[a.decision].tone} dot>{DECISION[a.decision].label}</Badge>
                    <span className="min-w-0 flex-1 basis-full truncate text-ink2 sm:basis-0">{a.summary}</span>
                  </summary>
                  <div className="mt-2"><ActivityCard a={a} /></div>
                </details>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

/** What each test is judged on (improvement/evaluate.py): the weekly loop's two, or views for the older tests. */
const METRIC: Record<string, string> = { stayed: "stayed to watch", heldAfterHook: "held after the hook", views48h: "views", views7d: "views" };

/**
 * An experiment's result in the words it was judged on. The weekly loop records a difference in points
 * (`points`, `p_on_better`); older tests a ratio of views. Every result once read "% views", so a kept
 * stayed-to-watch test showed nothing, and a ratio on another metric was called views.
 */
function resultLine(e: Agents["experiments"][number]): { text: string; up: boolean } | null {
  const r = (e.result && typeof e.result === "object" ? e.result : {}) as { ratio?: number | null; points?: number | null; confidence?: number; p_on_better?: number; metric?: string };
  const metric = METRIC[r.metric ?? String((e as { metric?: unknown }).metric ?? "")] ?? "views";
  const sure = (up: boolean) => {
    const c = r.confidence ?? (r.p_on_better !== undefined ? (up ? r.p_on_better : 1 - r.p_on_better) : undefined);
    return c ? ` · ${Math.round(c * 100)}% sure` : "";
  };
  if (typeof r.points === "number") {
    const up = r.points >= 0;
    return { up, text: `${up ? "+" : ""}${r.points.toFixed(1)} points ${metric}${sure(up)}` };
  }
  if (typeof r.ratio === "number") {
    const up = r.ratio >= 1;
    return { up, text: `${up ? "+" : ""}${Math.round((r.ratio - 1) * 100)}% ${metric}${sure(up)}` };
  }
  return null;
}

function ExperimentsTab({ data }: { data: Agents }) {
  if (!data.experiments.length) return <Card><Empty icon={FlaskConical} title="No experiments yet">The improver tests each change on half the new videos and keeps it only if the numbers say so.</Empty></Card>;
  return (
    <Card flush>
      <ul>
        {data.experiments.map((e) => {
          const verdict = resultLine(e);
          return (
            <li key={e.id} className="flex flex-wrap items-start gap-3 border-b border-line px-4 py-3 last:border-0 md:px-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium">{e.id}</span>
                  {e.status && <Badge tone={STATUS[e.status] ?? "neutral"} dot>{titleCase(e.status)}</Badge>}
                  {e.area && <Badge>{e.area}</Badge>}
                </div>
                {e.description && <p className="mt-1 text-[13px] text-ink2">{e.description}</p>}
                {e.hypothesis && <p className="mt-0.5 text-xs text-muted">Hypothesis: {e.hypothesis}</p>}
              </div>
              <div className="text-right text-xs text-muted">
                {e.startedAt && <div>started {fmtDayKey(e.startedAt.slice(0, 10))}</div>}
                {verdict && <div data-testid="experiment-result" className={`mt-0.5 text-[13px] font-semibold ${verdict.up ? "text-good-text" : "text-critical-text"}`}>{verdict.text}</div>}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function ProposalsTab({ data }: { data: Agents }) {
  if (!data.proposals.length) return <Card><Empty icon={Lightbulb} title="No proposals yet">Research adds ideas here every night.</Empty></Card>;
  const sorted = [...data.proposals].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  return (
    <Card flush>
      <ul>
        {sorted.slice(0, 60).map((p) => (
          <li key={p.id} className="border-b border-line px-4 py-3 last:border-0 md:px-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-semibold">{p.title}</span>
              {p.status && <Badge tone={STATUS[p.status] ?? "neutral"} dot>{titleCase(p.status)}</Badge>}
              {p.area && <Badge>{p.area}</Badge>}
              {typeof p.route === "string" && <Badge tone={ROUTE[p.route] ?? "neutral"}>{p.route}</Badge>}
              {p.priority === "breaking" && <Badge tone="critical" dot>breaking</Badge>}
            </div>
            {p.change && <p className="mt-1 text-[13px] text-ink2">{p.change}</p>}
            <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
              {p.date && <span>{fmtDayKey(p.date)}</span>}
              {p.confidence && <span>confidence {p.confidence}</span>}
              {p.effort && <span>effort {p.effort}</span>}
              {(p.evidence ?? []).slice(0, 3).map((u, i) => <a key={i} href={u} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">source {i + 1}</a>)}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function MergesTab({ data }: { data: Agents }) {
  if (!data.merges.length) return <Card><Empty icon={GitMerge} title="No merges yet">Every agent change passes the guard and the tests before it reaches the live pipeline. Results show here.</Empty></Card>;
  return (
    <Card flush>
      <ul>
        {data.merges.map((m, i) => (
          <li key={i} className="flex items-start gap-3 border-b border-line px-4 py-3 last:border-0 md:px-5">
            <span className={`grid size-7 shrink-0 place-items-center text-ink ${m.result === "merged" ? "bg-tint-green" : "bg-tint-red"} rounded-md`}>{m.result === "merged" ? <GitMerge aria-hidden className="size-4" /> : <ShieldAlert aria-hidden className="size-4" />}</span>
            <div className="min-w-0 flex-1 text-[13px]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{AGENT[m.agent as Activity["agent"]]?.name ?? m.agent}</span>
                <Badge tone={m.result === "merged" ? "good" : "critical"}>{m.result === "merged" ? "Merged" : "Blocked"}</Badge>
                <span className="font-mono text-xs text-muted">{m.branch}</span>
              </div>
              {m.reasons.length > 0 && <ul className="mt-1 list-disc pl-5 text-ink2">{m.reasons.map((r, j) => <li key={j}>{r}</li>)}</ul>}
            </div>
            <div className="shrink-0 text-right text-xs text-muted">
              <div title={fmtDateTime(m.at)}>{fmtRelative(m.at)}</div>
              {m.runUrl && <a href={m.runUrl} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">run</a>}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

const ROUTE: Record<string, Tone> = { video: "brand", adopt: "good", experiment: "info", template: "warning", owner: "neutral" };
const PRIORITY: Record<string, Tone> = { breaking: "critical", high: "warning", normal: "neutral" };

/** Video ideas research found (news, trends, evergreen), and which video used each. */
function TopicsTab({ data }: { data: Agents }) {
  if (!data.topics.length) return <Card><Empty icon={Newspaper} title="No topics yet">Research scans this channel&apos;s niche every night and lists ready video ideas here. A breaking topic goes into the next morning&apos;s videos.</Empty></Card>;
  return (
    <Card flush>
      <ul>
        {data.topics.slice(0, 60).map((t) => {
          const state = t.usedBy ? "used" : t.status ?? "new";
          return (
            <li key={t.id} className="flex flex-wrap items-start gap-3 border-b border-line px-4 py-3 last:border-0 md:px-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] font-semibold">{t.title}</span>
                  {t.priority && <Badge tone={PRIORITY[t.priority] ?? "neutral"} dot>{t.priority}</Badge>}
                  {t.kind && <Badge>{t.kind}</Badge>}
                </div>
                {t.angle && <p className="mt-1 text-[13px] text-ink2">{t.angle}</p>}
                <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
                  {t.found && <span>found {fmtDayKey(t.found)}</span>}
                  {t.expires && state === "new" && <span>until {fmtDayKey(t.expires)}</span>}
                  {(t.facts ?? []).length > 0 && <span>{t.facts!.length} sourced fact{t.facts!.length === 1 ? "" : "s"} ({[...new Set(t.facts!.map((f) => f.source).filter(Boolean))].join(", ")})</span>}
                  {(t.templates ?? []).length > 0 && <span>{t.templates!.join(", ")}</span>}
                  {(t.sources ?? []).slice(0, 2).map((u, i) => <a key={i} href={u} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">source {i + 1}</a>)}
                </div>
              </div>
              <div className="shrink-0 text-right text-xs">
                {t.usedBy ? <VideoLink id={t.usedBy} className="font-semibold text-ink font-semibold hover:underline">Video {t.usedBy}</VideoLink>
                  : <Badge tone={state === "new" ? "brand" : "neutral"}>{state === "new" ? "Waiting for a video" : titleCase(state)}</Badge>}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}


export default function AgentsPage() {
  const { data, error, isLoading } = useAgents();
  const settings = useSettings().data;
  const channels = useChannels().data;
  // each channel's own schedule (lib/agent-times.ts): the first channel's times once showed, stale, on every channel
  const times = agentTimes(channels?.current ?? DEFAULT_CHANNEL);
  const [tab, setTab] = useState("activity");
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorNote error={error} />;
  // latest updates only (owner, 2026-11-12): the last two days, plus what is still going on
  // (a running experiment, a topic still waiting for its video)
  const recent: Agents = {
    ...data,
    experiments: data.experiments.filter((e) => e.status === "running" || isRecent(e.startedAt)),
    topics: data.topics.filter((t) => (!t.usedBy && (t.status ?? "new") === "new") || isRecent(t.found)),
    proposals: data.proposals.filter((p) => isRecent(p.date)),
    merges: data.merges.filter((m) => isRecent(m.at)),
  };
  const running = data.experiments.filter((e) => e.status === "running").length;
  const kept = data.experiments.filter((e) => e.status === "kept").length;
  const reverted = data.experiments.filter((e) => e.status === "reverted" || e.status === "abandoned").length;
  const lastNight = [...new Set(data.activity.map((a) => a.day))].sort().at(-1);
  const paused = settings?.agents.paused;
  const waiting = data.topics.filter((t) => !t.usedBy && (t.status ?? "new") === "new").length;
  const tabs = [
    { value: "activity", label: "Activity" },
    { value: "experiments", label: `Experiments${running ? ` (${running})` : ""}` },
    { value: "topics", label: `Topic feed${waiting ? ` (${waiting})` : ""}` },
    { value: "proposals", label: "Proposals" },
    { value: "merges", label: "Merge log" },
  ];

  return (
    <Stagger>
      <PageHeader title="Agents" sub="The agents that run this channel, when, and what they did, found, changed or waited on. The auditor, improver and dashboard agents work on every channel; one marked “not for this channel” serves another channel or isn't needed here.">
        {paused ? <Badge tone="warning" dot>Paused in settings</Badge> : <Badge tone="good" dot>Running nightly</Badge>}
        <Link href="/settings#agents" className="panel-sm hover-raise inline-flex h-8 items-center bg-surface px-2.5 text-[11.5px] font-semibold">Settings</Link>
      </PageHeader>

      {/* the crew: one block per agent, in its colour */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {(Object.keys(AGENT) as Activity["agent"][]).map((k) => {
          const a = AGENT[k];
          const latest = data.activity.find((x) => x.agent === k);
          const enabled = settings ? settings.agents[k] : true;
          return (
            <motion.div key={k} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
              className={`panel flex flex-col ${enabled ? "bg-surface" : "pattern-empty bg-surface-2"}`}>
              <div className={`flex items-center gap-2.5 border-b border-edge px-3.5 py-2.5 ${enabled ? `${ACCENT[FILL[k]]}` : ""}`}>
                <span className="grid size-8 shrink-0 place-items-center border border-ring bg-surface text-ink rounded-lg"><a.icon aria-hidden className="size-4" /></span>
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{a.name}</span>
                <span className="eyebrow shrink-0 !text-[9.5px]">{times[k]?.label ?? "not for this channel"}</span>
              </div>
              <p className="flex-1 px-3.5 pt-3 text-[13px] font-medium leading-snug text-ink2">{a.role}</p>
              <div className="px-3.5 pb-3.5 pt-3">{!enabled ? <Badge tone="warning">Switched off</Badge> : latest ? <Badge tone={DECISION[latest.decision].tone} dot>{DECISION[latest.decision].label} · {fmtDayKey(latest.day)}</Badge> : <Badge>No runs yet{nextRun(times[k]) ? ` · next ${nextRun(times[k])}` : ""}</Badge>}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Experiments running" accent="lime" icon={FlaskConical} value={String(running)} sub={`max ${settings?.agents.maxActiveExperiments ?? 3} at once`} />
        <Stat label="Kept" accent="mint" icon={GitMerge} value={String(kept)} sub="proved better, now default" />
        <Stat label="Reverted" accent="pink" icon={ShieldAlert} value={String(reverted)} sub="didn't help, removed" />
        <Stat label="Last report" accent="sky" icon={CalendarClock} value={lastNight ? fmtDayKey(lastNight) : "—"} sub={`${Object.values(times).filter((x) => x).map((x) => x!.label).join(" · ")} IST`} />
      </div>


      <Tabs.Root value={tab} onValueChange={setTab} className="mt-8">
        <Tabs.List aria-label="Agent sections" className={tabListClass}>
          {tabs.map((t) => (
            <Tabs.Trigger key={t.value} value={t.value} className={tabClass}>
              {t.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <Tabs.Content value="activity" className="outline-none"><ActivityTab data={data} /></Tabs.Content>
        <Tabs.Content value="experiments" className="outline-none"><ExperimentsTab data={recent} /></Tabs.Content>
        <Tabs.Content value="topics" className="outline-none"><TopicsTab data={recent} /></Tabs.Content>
        <Tabs.Content value="proposals" className="outline-none"><ProposalsTab data={recent} /></Tabs.Content>
        <Tabs.Content value="merges" className="outline-none"><MergesTab data={recent} /></Tabs.Content>
      </Tabs.Root>
    </Stagger>
  );
}
