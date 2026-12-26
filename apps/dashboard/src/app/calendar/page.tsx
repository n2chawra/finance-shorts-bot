"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarDays, ChevronLeft, ChevronRight, Clapperboard, ExternalLink, Eye, Heart, ThumbsUp, Trophy, UserPlus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";

import { Badge, Button, Card, Empty, ErrorNote, Loading, PageHeader, Stagger, Stat, Tip, VideoLink } from "@/components/ui";
import { getJson } from "@/lib/api";
import { AHEAD_DAYS, CalendarSchema, type Calendar, openSlots, type CalendarItem, type Slot, type What } from "@/lib/calendar";
import { fmtCompact, fmtDateTime, fmtDayKey, fmtNum, istDay } from "@/lib/format";
import { useChannels } from "@/lib/queries";
import { describeTimes } from "@/lib/slots";

import { PreviewDialog, PreviewThumb, type Shown } from "./preview";

/*
 * Calendar (Facebook only since 2026-12-25): what the switched channel's Page posted on each IST day and the slots ahead.
 * Colour says what happened to a post, shape says what it is, so neither needs the other.
 */
const useCalendar = (month: string) => useQuery({ queryKey: ["calendar", month], queryFn: () => getJson(`/api/calendar?month=${month}`, CalendarSchema), placeholderData: keepPreviousData });

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
type Kind = "posted" | "failed" | "ready" | "planned" | "gap";
type Entry = { id: string; kind: Kind; what: What; at: number; item?: CalendarItem; post?: Slot["post"]; due?: boolean };

const key = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const KIND: Record<Kind, { dot: string; chip: string; label: string }> = {
  posted: { dot: "bg-good", chip: "bg-good-soft font-medium text-good-text", label: "Posted" },
  failed: { dot: "bg-critical", chip: "border border-critical/50 bg-surface text-critical-text", label: "Failed" },
  ready: { dot: "border-2 border-brand", chip: "border border-brand/50 bg-brand-soft font-medium text-brand-text", label: "Ready to go out" },
  planned: { dot: "border-[1.5px] border-muted", chip: "border border-line bg-surface text-ink2", label: "Open slot" },   // hollow: told from posted by shape, not colour alone
  gap: { dot: "border border-dashed border-warning", chip: "border border-dashed border-warning/70 text-warning-text", label: "Nothing ready for this slot yet" },
};
const WHAT: Record<What, { name: string; short: string }> = {
  reel: { name: "Reel", short: "Reel" }, long: { name: "Long video", short: "Long" }, post: { name: "Image post", short: "Post" }, story: { name: "Story", short: "Story" },
};
/** Round: Reel. Dash: long video. Square: image post. Diamond: Story. */
const SHAPE: Record<What, Record<"chip" | "day" | "list", string>> = {
  reel: { chip: "size-1.5 rounded-full", day: "size-2 rounded-full", list: "size-2.5 rounded-full" },
  long: { chip: "h-1.5 w-3 rounded-[2px]", day: "h-2 w-3.5 rounded-sm", list: "h-2.5 w-3.5 rounded-sm" },
  post: { chip: "size-1.5 rounded-[1px]", day: "size-2 rounded-[1.5px]", list: "size-2.5 rounded-[2px]" },
  story: { chip: "size-1.5 rotate-45 rounded-[1px]", day: "size-[7px] rotate-45 rounded-[1px]", list: "size-2 rotate-45 rounded-[1px]" },
};
const Mark = ({ what, dot, size, kind, className = "" }: { what: What; dot: string; size: "chip" | "day" | "list"; kind?: Kind; className?: string }) =>
  <span aria-hidden data-kind={kind} data-what={kind && what} className={`shrink-0 ${SHAPE[what][size]} ${dot} ${className}`} />;
const MAX_CHIPS = 5;   // more shows "+N more"
const isAhead = (e: Entry) => e.kind === "ready" || e.kind === "planned" || e.kind === "gap";
/** A full day's chips: with something still to go out the earliest are left out, so what comes next always shows. */
const chipsOf = (list: Entry[]) => (list.some(isAhead) ? list.slice(-MAX_CHIPS) : list.slice(0, MAX_CHIPS));
// a month figure in a half-width card on a phone: a size that holds "1,234,567" without spilling out
const PhoneFig = ({ children }: { children: ReactNode }) => <span className="max-sm:text-[22px] [overflow-wrap:anywhere]">{children}</span>;
const LongTag = () => <span className="ml-auto hidden shrink-0 @min-[140px]:inline rounded-[4px] bg-brand-soft px-1 py-px text-[9.5px] font-semibold uppercase tracking-wide text-brand-text">Long</span>;

const num = (v: number | null) => (v === null ? "—" : fmtCompact(v));
const full = (v: number | null) => (v === null ? "—" : fmtNum(v));
const count = (k: number, one: string) => `${k} ${k === 1 ? one : one === "Story" ? "Stories" : `${one}s`}`;
/** The measured numbers added up; null (shown as "—") when none is measured, never 0. */
const total = (xs: (number | null)[]) => (xs.some((x) => x !== null) ? xs.reduce<number>((a, x) => a + (x ?? 0), 0) : null);
const isVideo = (e: Entry) => e.kind === "posted" && (e.what === "reel" || e.what === "long");
const hhmm = (at: number) => new Date(at).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false });

/** What a day's entry is called in its cell's accessible name. */
const spoken = (e: Entry) => e.kind === "gap" ? `nothing ready for the ${hhmm(e.at)} Short slot`
  : e.item ? `${e.item.state === "pending" ? "Being posted" : KIND[e.kind].label} ${e.what === "long" ? "long video" : WHAT[e.what].name}: ${e.item.title}` : `${WHAT[e.what].name} slot at ${hhmm(e.at)}${e.post ? `: ${e.post.title}` : ""}`;
/** What an entry opens: its video, or its picture. */
const shownOf = (e: Entry): Shown | null => { const p = e.item ?? e.post; return p ? { id: p.id, what: e.what, title: p.title, caption: e.post?.caption } : null; };

function DayChip({ e }: { e: Entry }) {
  const video = isVideo(e);
  return (
    <span className={`flex h-[22px] min-w-0 items-center gap-1 overflow-hidden rounded-md px-1 text-[11px] leading-none tabular-nums ${KIND[e.kind].chip}`}>
      <Mark what={e.what} dot={KIND[e.kind].dot} size="chip" className={video ? "hidden @min-[96px]:block" : ""} />
      {video ? (
        <>
          <span className="shrink-0" aria-label={e.item!.plays === null ? "plays not measured yet" : `${fmtNum(e.item!.plays)} plays`}>{num(e.item!.plays)}</span>
          <span data-testid="day-likes" className="hidden shrink-0 items-center gap-0.5 font-normal opacity-80 @min-[72px]:inline-flex"><Heart aria-label="likes" className="size-2.5 shrink-0" />{num(e.item!.likes)}</span>
          {e.what === "long" && <LongTag />}
        </>
      ) : e.item ? (
        <>
          <span className="shrink-0">{WHAT[e.what].short}</span>
          {e.kind === "failed" ? <span className="hidden shrink-0 @min-[92px]:inline">failed</span>
            : e.item.reach !== null && <span title="people reached" className="hidden shrink-0 font-normal opacity-80 @min-[92px]:inline">{fmtCompact(e.item.reach)}</span>}
        </>
      ) : (
        <>
          <span className="shrink-0">{hhmm(e.at)}</span>
          <span className="hidden shrink-0 @min-[92px]:inline">{e.kind === "gap" ? "empty" : WHAT[e.what].short}</span>
        </>
      )}
    </span>
  );
}

/** "1 share", "2 shares", "— shares": a measured 1 reads singular. */
const n = (v: number | null, one: string) => `${num(v)} ${v === 1 ? one : `${one}s`}`;
const facts = (x: CalendarItem) => x.what === "reel" || x.what === "long"
  ? `${n(x.plays, "play")} · ${n(x.likes, "like")} · ${n(x.comments, "comment")} · ${n(x.shares, "share")}`
  : `${num(x.reach)} reached · ${n(x.likes, "reaction")}${x.what === "post" ? ` · ${n(x.comments, "comment")} · ${n(x.shares, "share")}` : ""}`;

/** What is known about an open slot's post. */
const slotNote = (e: Entry, d: Calendar) => e.what === "post" || e.what === "story"
  ? e.post ? "Made and reviewed" : d.planFailed ? "Its picture couldn't be read from GitHub just now" : "Not made yet: each day's are made the afternoon before"
  : !e.post ? "Not made yet: the newest Short made by then goes out" : d.facebookOnly ? "If the queue order holds" : "The newest one ready now; a Short made before then goes out instead";

function DayRow({ e, d, onOpen }: { e: Entry; d: Calendar; onOpen: (s: Shown) => void }) {
  const shown = shownOf(e), video = e.what === "reel" || e.what === "long";
  return (
    <li className="flex min-w-0 gap-3 rounded-xl border border-ring bg-surface-2 p-3">
      {shown && <PreviewThumb key={shown.id} s={shown} onOpen={onOpen} />}
      <div className="min-w-0 flex-1 text-[13px]">
        {shown && video ? <VideoLink id={shown.id} className="line-clamp-2 font-medium [overflow-wrap:anywhere]">{shown.title}</VideoLink>
          : <p className="line-clamp-2 font-medium [overflow-wrap:anywhere]">{shown?.title ?? `${WHAT[e.what].name} slot`}</p>}
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted">
          <Badge tone={e.kind === "posted" ? "good" : e.kind === "failed" ? "critical" : e.kind === "ready" ? "brand" : "neutral"} dot>{e.item?.state === "pending" ? "Being posted" : e.due ? "Due" : KIND[e.kind].label}</Badge>
          <span className="inline-flex items-center gap-1.5"><Mark what={e.what} dot="bg-muted" size="chip" />{WHAT[e.what].short}</span>
          <span>{fmtDateTime(new Date(e.at).toISOString())} IST</span>
        </div>
        {e.kind === "posted" && <p className="mt-1.5 text-[12.5px] text-ink2">{facts(e.item!)}</p>}
        {!e.item && <p className="mt-1.5 text-[12.5px] text-ink2">{e.due ? "Its time has passed: the next hourly run posts it" : slotNote(e, d)}</p>}
        {e.post?.caption && <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-[12.5px] text-muted [overflow-wrap:anywhere]">{e.post.caption}</p>}
        {e.item?.url && <a href={e.item.url} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-[12px] text-brand-text hover:underline">Open on Facebook<ExternalLink aria-hidden className="size-3" /></a>}
      </div>
    </li>
  );
}

export default function CalendarPage() {
  const channels = useChannels();
  // a channel that isn't active posts nothing: no open slots, no "nothing ready" warning
  const me = channels.data?.channels.find((c) => c.id === channels.data!.current);
  const live = channels.data ? me?.status === "active" : true;
  const today = istDay(new Date());
  const [ym, setYm] = useState(() => ({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 }));
  const [selected, setSelected] = useState(today);
  const [shown, setShown] = useState<Shown | null>(null);
  const month = key(ym.y, ym.m, 1).slice(0, 7);
  const q = useCalendar(month);
  const d = q.data;

  const { byDay, open } = useMemo(() => {
    const map = new Map<string, Entry[]>();
    const add = (e: Entry) => { const k = istDay(e.at); map.set(k, [...(map.get(k) ?? []), e].sort((a, b) => a.at - b.at)); };
    for (const x of d?.items ?? []) add({ id: x.id, kind: x.state === "pending" ? "planned" : x.state, what: x.what, at: Date.parse(x.at), item: x });
    const slots = d && live ? openSlots(d, Date.now()).map((s): Entry => ({ id: `${s.what}-${s.at}`, kind: s.gap ? "gap" : s.post ? "ready" : "planned", what: s.what, at: s.at, post: s.post, due: s.due })) : [];
    slots.forEach(add);
    return { byDay: map, open: slots };
  }, [d, live]);

  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorNote error={q.error} />;
  if (!d) return null;
  if (!d.hasPage) return <><PageHeader title="Calendar" sub="What this channel's Facebook Page posted, and what goes out next." /><Card><Empty icon={ThumbsUp} title="No Facebook Page for this channel">Pick a channel that posts to Facebook in the channel switcher, or add a Page in config/facebook.json.</Empty></Card></>;

  const loading = q.isPlaceholderData;   // the month before stays on screen while this one is read: its totals must not pass for this month's
  const first = new Date(Date.UTC(ym.y, ym.m, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(ym.y, ym.m + 1, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  /** Shows a month with one of its own days selected: only the shown month's posts are loaded. */
  const show = (k: string) => { setSelected(k); setYm({ y: Number(k.slice(0, 4)), m: Number(k.slice(5, 7)) - 1 }); };
  const shift = (n: number) => { const k = new Date(Date.UTC(ym.y, ym.m + n, 1)).toISOString().slice(0, 10); show(today.startsWith(k.slice(0, 7)) ? today : k); };
  const monthName = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(first);
  const dayLabel = (at: number) => new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(new Date(at));
  const signed = (v: number | null) => (v === null ? "—" : `${v > 0 ? "+" : ""}${fmtNum(v)}`);

  const on = (k: string) => byDay.get(k) ?? [];
  // lifetime plays and likes of the Reels and long videos posted on these days; image posts and Stories have no plays
  const videosOf = (ks: string[]) => ks.flatMap(on).filter(isVideo);
  const playsOf = (ks: string[]) => total(videosOf(ks).map((e) => e.item!.plays));
  const likesOf = (ks: string[]) => total(videosOf(ks).map((e) => e.item!.likes));
  const monthDays = Array.from({ length: days }, (_, i) => key(ym.y, ym.m, i + 1));
  const posted = monthDays.flatMap(on).filter((e) => e.kind === "posted");
  const made = (what: What) => posted.filter((e) => e.what === what).length;
  const others = (["long", "post", "story"] as const).filter((w) => made(w)).map((w) => count(made(w), w === "long" ? "long video" : w === "post" ? "image post" : "Story"));
  const unread = posted.filter((e) => isVideo(e) && e.item!.plays === null).length;
  const bestDay = monthDays.reduce<string | null>((b, k) => ((playsOf([k]) ?? 0) > (b ? playsOf([b])! : 0) ? k : b), null);
  const activeDays = monthDays.filter((k) => on(k).some((e) => e.kind === "posted")).length;
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
  const picked = [...on(selected).filter(isAhead), ...on(selected).filter((e) => !isAhead(e))];   // what still goes out first
  // the next 7 slots, across month edges: "what goes out next" without clicking ahead
  const nextUp = open.slice(0, 7);
  const dayTip = (k: string) => {
    const reels = on(k).filter((e) => e.kind === "posted" && e.what === "reel").length, long = videosOf([k]).length - reels, social = on(k).filter((e) => e.kind === "posted" && !isVideo(e)).length;
    const videos = [reels ? count(reels, "Reel") : "", long ? count(long, "long video") : ""].filter(Boolean).join(" and ");
    const next = on(k).flatMap((e) => (e.post ? [`${hhmm(e.at)} ${WHAT[e.what].name}: ${e.post.title}`] : []));
    if (!videos && !social) return next.join(" · ") || (on(k).length ? "Open slots, nothing made for them yet" : "Nothing posted this day");
    return [videos && `${full(playsOf([k]))} plays and ${full(likesOf([k]))} likes from ${videos} posted this day`, social && `${count(social, "image post")}`.replace(/image posts?$/, social === 1 ? "image post or Story" : "image posts and Stories")].filter(Boolean).join(" · ");
  };
  const when = [d.times.length ? `Reels at ${describeTimes(d.times)}` : "", d.postTime ? `image post at ${d.postTime}` : "", d.storyTime ? `Story at ${d.storyTime}` : ""].filter(Boolean).join(" · ");

  return (
    <Stagger>
      <PageHeader title="Calendar" sub={live ? (d.facebookOnly && d.paused ? "Reels are paused for this channel" : when || "The Page's posting times show after its next reading") : me?.status === "paused" ? "This channel is paused: nothing uploads until you resume it on Channels" : "This channel is in setup: its posts start at Launch"}>
        {/* phones: the toolbar takes the full row and the month name the space between the arrows */}
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <Button iconOnly icon={ChevronLeft} title="Previous month" onClick={() => shift(-1)}>Previous month</Button>
          <span className="min-w-0 flex-1 truncate text-center text-[14px] font-semibold sm:w-40 sm:flex-none">{monthName}</span>
          <Button iconOnly icon={ChevronRight} title="Next month" onClick={() => shift(1)}>Next month</Button>
          <Button onClick={() => show(today)}>Today</Button>
        </div>
      </PageHeader>

      <div data-testid="month-views" aria-busy={loading} className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label={`Plays · ${monthName}`} icon={Eye} accent="sky" value={<PhoneFig>{loading ? "—" : full(playsOf(monthDays))}</PhoneFig>}
          sub={loading ? "loading" : `${full(likesOf(monthDays))} likes · so far, videos posted this month${unread ? ` · ${unread} not measured yet` : ""}`} />
        <Stat label={`Followers · ${monthName}`} icon={UserPlus} accent="grape" value={<PhoneFig>{loading ? "—" : signed(d.followers.gained)}</PhoneFig>}
          sub={loading ? "loading" : d.followers.gained === null ? "not enough readings this month" : `net change on the Page${d.followers.since ? ` since ${fmtDayKey(d.followers.since)}, its first reading` : " this month"}`} />
        <Stat label="Reels posted" icon={Clapperboard} accent="mint" value={<PhoneFig>{loading ? "—" : String(made("reel"))}</PhoneFig>} sub={loading ? "loading" : others.length ? `and ${others.join(", ")}` : made("reel") ? "nothing else this month" : "none yet this month"} />
        <Stat label="Best day" icon={Trophy} accent="sun" value={<PhoneFig>{bestDay ? fmtCompact(playsOf([bestDay])!) : "—"}</PhoneFig>}
          sub={loading ? "loading" : bestDay ? `plays of ${new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${bestDay}T00:00:00Z`))}'s videos` : "no plays yet"} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card flush>
          <div className="grid grid-cols-[repeat(7,minmax(0,1fr))_56px] border-b border-line bg-surface-2 text-center sm:grid-cols-[repeat(7,minmax(0,1fr))_64px] md:grid-cols-[repeat(7,minmax(0,1fr))_92px]">
            {WEEKDAYS.map((w) => <div key={w} className="py-2.5 text-[12px] font-medium text-muted"><span className="sm:hidden">{w.slice(0, 2)}</span><span className="max-sm:hidden">{w}</span></div>)}
            <div className="border-l border-line py-2.5 text-[12px] font-semibold text-ink2">Week</div>
          </div>
          <div aria-busy={loading} className={`grid grid-cols-[repeat(7,minmax(0,1fr))_56px] transition-opacity sm:grid-cols-[repeat(7,minmax(0,1fr))_64px] md:grid-cols-[repeat(7,minmax(0,1fr))_92px] ${loading ? "opacity-60" : ""}`}>
            {weeks.flatMap((row, w) => [...row.map((n, j) => {
              const i = w * 7 + j;
              const edge = `border-r ${i < cells.length - 7 ? "border-b" : ""} border-line`;
              if (n === null) return <div key={`b${i}`} className={`bg-surface-2/60 ${edge}`} />;
              const k = key(ym.y, ym.m, n);
              const list = on(k);
              const isOn = selected === k;
              return (
                <Tip key={k} label={dayTip(k)}>
                <button type="button" onClick={() => setSelected(k)} aria-pressed={isOn}
                  aria-label={`${n} ${monthName}, ${list.length ? list.map(spoken).join("; ") : "nothing posted"}`}
                  className={`@container/day relative flex min-h-16 min-w-0 flex-col gap-1.5 p-1 text-left sm:p-1.5 text-xs transition-colors md:min-h-[116px] md:gap-2 md:p-2 ${edge} ${isOn ? "bg-brand-soft shadow-[inset_0_0_0_1.5px_var(--color-brand)]" : "hover:bg-surface-2"}`}>
                  <span className="flex items-center justify-between gap-1">
                    <span className={`grid size-6 place-items-center rounded-full text-[12.5px] tabular-nums ${k === today ? "bg-primary font-semibold text-white" : isOn ? "font-semibold text-ink" : "font-medium text-ink2"}`}>{n}</span>
                    {videosOf([k]).length > 1 && <span className="hidden items-center gap-1 text-[11px] font-semibold tabular-nums text-ink2 @min-[76px]/day:inline-flex" title="plays of the day's videos"><Eye aria-hidden className="size-3 text-muted" />{num(playsOf([k]))}</span>}
                  </span>
                  {/* narrow days (phones, and laptops where the side panel squeezes the month): one mark per post */}
                  <span className="flex flex-wrap items-center gap-1 @min-[76px]/day:hidden">
                    {list.map((e) => <Mark key={e.id} what={e.what} dot={KIND[e.kind].dot} size="day" kind={e.kind} />)}
                  </span>
                  {/* days wide enough for a chip: one even chip per post or slot, in time order */}
                  <span className="@container hidden flex-col gap-1 @min-[76px]/day:flex">
                    {chipsOf(list).map((e) => <DayChip key={e.id} e={e} />)}
                    {list.length > MAX_CHIPS && <span className="px-1.5 text-[10.5px] font-medium text-muted">+{list.length - MAX_CHIPS} more</span>}
                  </span>
                </button>
                </Tip>
              );
            }), (() => {
              const ks = row.flatMap((n) => (n === null ? [] : [key(ym.y, ym.m, n)]));
              return (
                <div key={`w${w}`} data-testid="week-views" title="plays and likes of the videos posted this week" className={`flex flex-col items-center justify-center gap-0.5 bg-surface-2 px-0.5 text-center sm:px-1 ${w < weeks.length - 1 ? "border-b border-line" : ""}`}>
                  <span className="text-[13px] font-semibold tabular-nums text-ink md:text-[15px]">{num(playsOf(ks))}</span>
                  {videosOf(ks).length > 0 && <span data-testid="week-likes" className="flex items-center gap-0.5 text-[11px] font-medium tabular-nums text-ink2 md:text-[12px]"><Heart aria-label="likes" className="size-3 text-critical" />{num(likesOf(ks))}</span>}
                </div>
              );
            })()])}
          </div>
        </Card>

        {/* phones: the side column dissolves into the page grid so "Next up" sits above the month (the grid shows only marks there) */}
        <div className="contents lg:flex lg:flex-col lg:gap-5">
          <Card title={new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${selected}T00:00:00Z`))}>
            {picked.filter((e) => e.kind === "gap").map((e) => (
              <p key={e.id} className="mb-4 rounded-lg border border-dashed border-warning/60 bg-warning-soft px-3 py-2.5 text-[13px] text-warning-text">
                Nothing is ready for the {hhmm(e.at)} IST Short slot yet. <Link href="/queue" className="font-medium underline underline-offset-2">Open the queue</Link>
              </p>
            ))}
            {picked.some((e) => e.kind !== "gap") ? (
              <ul className="flex flex-col gap-3">{picked.filter((e) => e.kind !== "gap").map((e) => <DayRow key={e.id} e={e} d={d} onOpen={setShown} />)}</ul>
            ) : !picked.length && <Empty icon={CalendarDays}>{loading ? "Loading this month's posts." : selected > today ? "No slot planned for this day yet." : "Nothing posted on this day."}</Empty>}
          </Card>
          <Card title="Next up" description="The Page's next open slots, whatever the month" className="max-lg:order-first">
            {nextUp.length ? (
              <ol data-testid="next-up" className="flex flex-col gap-1">
                {nextUp.map((e) => (
                  <li key={e.id} className="flex min-w-0 items-center gap-2.5 text-[13px]">
                    <button type="button" onClick={() => show(istDay(e.at))} className="hit-44 w-[92px] shrink-0 rounded-md px-1 py-1 text-left text-xs tabular-nums text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand" aria-label={`Show ${dayLabel(e.at)} on the calendar`}>
                      {dayLabel(e.at)}<span className="block text-ink2">{hhmm(e.at)} IST</span>
                    </button>
                    <span className={`flex min-w-0 flex-1 items-center gap-2 ${e.kind === "gap" ? "text-warning-text" : ""}`}>
                      <Mark what={e.what} dot={KIND[e.kind].dot} size="list" />
                      {e.kind === "gap" ? <Link href="/queue" className="min-w-0 truncate underline-offset-2 hover:underline">Reel: nothing ready yet</Link>
                        : e.post ? <button type="button" title={e.post.title} onClick={() => setShown(shownOf(e))} className="min-w-0 truncate rounded text-left hover:text-brand-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">{e.post.title}</button>
                        : <span className="min-w-0 truncate">{WHAT[e.what].name}{e.due ? " · due now" : ""}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            ) : <Empty icon={CalendarDays}>No open slots.</Empty>}
          </Card>
          <Card title="Legend" description={`${loading ? "—" : count(activeDays, "day")} with a post this month · slots show ${AHEAD_DAYS} days ahead`}>
            <ul className="flex flex-col gap-2.5 text-[13px] text-ink2">
              {(Object.keys(WHAT) as What[]).map((w) => <li key={w} className="flex items-center gap-2.5"><span className="grid w-3.5 place-items-center"><Mark what={w} dot="bg-muted" size="list" /></span>{WHAT[w].name}</li>)}
              {(Object.keys(KIND) as Kind[]).map((k) => <li key={k} className="flex items-center gap-2.5"><span className="grid w-3.5 place-items-center"><Mark what="reel" dot={KIND[k].dot} size="list" /></span>{KIND[k].label}</li>)}
            </ul>
          </Card>
        </div>
      </div>
      <PreviewDialog s={shown} onClose={() => setShown(null)} />
    </Stagger>
  );
}
