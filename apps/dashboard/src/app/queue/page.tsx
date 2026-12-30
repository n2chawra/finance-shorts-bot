"use client";

import { AlertTriangle, ArrowDown, ArrowUp, Award, CalendarClock, ChevronsDown, ChevronsUp, Clock, Download, ExternalLink, Film, Flame, GripVertical, ImageDown, ListOrdered, Smartphone, Sparkles, Trash2, Upload, XCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { CopyButton, MarkUploaded, uploadText } from "@/app/videos/[id]/publish-tools";
import { AnimBadge, EditorBadge, ReasonDialog, StoryBadge } from "@/components/feedback";
import { HandUploads } from "@/components/hand-uploads";
import { ActionMenu, Badge, Button, Card, ConfirmButton, Empty, ErrorNote, IconTile, Loading, PageHeader, Stagger, Thumb, Toggle, VideoLink, buttonClass } from "@/components/ui";
import { useToast } from "@/components/toast";
import { fmtDateTime, fmtDayKey, fmtRelative, titleCase, fileSlug } from "@/lib/format";
import { type Format, type PlanSlot, madeBy, postingPlan, runway } from "@/lib/posting-plan";
import { useChannels, useEditorOrder, useOverview, usePatchSettings, useQueue, useReorder, useSettings, useVideoAction, useVideos } from "@/lib/queries";
import { describeTimes } from "@/lib/slots";
import type { Settings, Video, VideoAction } from "@/lib/schemas";

const DONE: Record<VideoAction, string> = { skip: "Moved to the end of the queue", delete: "Video deleted", "upload-now": "Marked for upload on the next publish run",
  pick: "Picked: it goes out in the next slot", unpick: "Pick removed: the queue order decides again", stale: "Marked stale: it will never be posted", unstale: "Back in the queue" };
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const iso = (ms: number) => new Date(ms).toISOString();
const slotTime = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
/** Save a file the dashboard serves (a menu item can't be a link). */
const download = (href: string, name: string) => {
  const a = document.createElement("a");
  a.href = href; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
};

/** Where a video came from: the run that made it, and the feed topic behind it. */
function Origin({ v }: { v: Video }) {
  const s = v.style.source;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <Badge>{madeBy(v)}</Badge>
      {v.style.promoOf && <Badge tone="brand">Promo of {v.style.promoOf}</Badge>}
      {s?.urgent ? <Badge tone="critical" icon={Flame}>{titleCase(s.urgent.level)}{/^\d{4}-\d{2}-\d{2}/.test(s.urgent.until) ? ` · post by ${fmtDayKey(s.urgent.until.slice(0, 10))}` : ""}</Badge>
        : s?.feedId ? <Badge tone="info">{s.kind ? `${titleCase(s.kind)} topic` : "Feed topic"}</Badge>
        : <Badge tone="neutral">Evergreen pick</Badge>}
    </span>
  );
}

function SlotLabel({ slot, paused }: { slot: PlanSlot | undefined; paused: boolean }) {
  if (!slot) return <Badge>No slot yet</Badge>;
  if (slot.state === "due") return <Badge tone="warning" icon={Clock}>{paused ? "Post now" : "Uploading now"}</Badge>;
  return (
    <span className="leading-tight">
      <span className="block text-xs font-medium tabular-nums text-ink">{fmtDateTime(iso(slot.at))} IST{slot.trend ? " · trend slot" : ""}</span>
      <span className="text-xs text-muted">{fmtRelative(iso(slot.at))}</span>
    </span>
  );
}

/** The video to post next by hand, with everything YouTube Studio asks for one click away. */
function PostNext({ slot }: { slot: PlanSlot & { video: Video } }) {
  const v = slot.video;
  const { description } = uploadText(v);
  const due = slot.state === "due";
  return (
    <Card className={`mb-6 ${due ? "ring-2 ring-warning/30" : ""}`} accent={due ? "sun" : "lime"} title={due ? "Post this now" : "Post next"} icon={Upload}
      description={`${slot.format === "long" ? "Long video" : "Short"} slot ${fmtDateTime(iso(slot.at))} IST, ${fmtRelative(iso(slot.at))}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <Thumb src={v.thumbnailUrl} alt="" className={v.format === "long" ? "w-32 aspect-video" : "w-20"} />
        <div className="min-w-0 flex-1">
          <VideoLink id={v.id} className="block text-[16px] font-semibold leading-snug">{v.title}</VideoLink>
          <div className="mt-1.5"><Origin v={v} /></div>
          {slot.stale && <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-critical-soft px-2 py-1 text-xs font-medium text-critical-text"><AlertTriangle aria-hidden className="size-3.5" />Its news is stale by this slot. Post it as soon as you can.</p>}
          <div className="mt-4 flex flex-wrap gap-2.5">
            <a href={v.fileUrl} download={`${fileSlug(v)}.mp4`} className={buttonClass("default", false, "tap")}><Download aria-hidden className="size-4" />Download video</a>
            {(v.style.thumbs?.length ?? 0) > 1
              ? v.style.thumbs!.map((t, i) => {
                const kind = t.file === "thumbnail-b.png" ? "thumbnail-b" : t.file === "thumbnail-c.png" ? "thumbnail-c" : "thumbnail";
                return <a key={t.file} href={`/api/media/${v.id}/${kind}`} download={`${fileSlug(v)}-${kind}.png`} className={buttonClass("default")}><ImageDown aria-hidden className="size-4" />Thumbnail {"ABC"[i]}</a>;
              })
              : <a href={v.thumbnailUrl} download={`${fileSlug(v)}-thumbnail.png`} className={buttonClass("default")}><ImageDown aria-hidden className="size-4" />Download thumbnail</a>}
            <CopyButton text={v.title} label="Copy title" />
            <CopyButton text={description} label="Copy description" />
            <CopyButton text={v.tags.join(", ")} label="Copy tags" />
            <MarkUploaded v={v} />
          </div>
          {(v.style.thumbs?.length ?? 0) > 1 && <p className="mt-3 text-[12.5px] font-medium text-muted">Three thumbnails: upload all three in YouTube Studio → Thumbnail → Test & Compare, then mark the winner on the video&apos;s page when YouTube names it.</p>}
          <p className="mt-2 text-[12.5px] font-medium text-muted">After posting, press Mark as uploaded and paste the link: the next video moves up here.</p>
        </div>
      </div>
    </Card>
  );
}

function Section({ format, items, plan, settings, paused, busy, live = true, held = false, fbOnly = false, since = 0, onMove, onAction }: {
  format: Format; items: Video[]; plan: PlanSlot[]; settings: Settings; paused: boolean; busy: boolean;
  /** false for a channel in setup: it has no upload slots of its own yet, so nothing can be missed */
  live?: boolean;
  /** the owner paused the whole channel (Channels page): it launched, but nothing uploads until it's resumed */
  held?: boolean;
  /** the channel posts to its Facebook Page only (owner, 2026-12-24): no YouTube upload, no "Upload now" */
  fbOnly?: boolean;
  /** when the channel launched (ms): earlier slots are never "missed" */
  since?: number;
  onMove: (id: string, to: number) => void; onAction: (v: Video, a: VideoAction | "delete-confirm") => void;
}) {
  const router = useRouter();
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const slotOf = new Map(plan.filter((s) => s.video).map((s) => [s.video!.id, s]));
  // no long videos made (0 a week): no long slots to show or miss
  const none = format === "long" && settings.longPerWeek === 0;
  const missed = live && !none ? plan.filter((s) => s.state === "missed" && s.at >= since) : [];
  const r = runway(format, items, settings);
  const every = settings.shortEveryDays ?? 1;
  const when = format === "short" ? `${every > 1 ? `every ${every} days` : "daily"} at ${describeTimes(settings.uploadTimes)}${settings.trendUploadTimes.length ? `, plus trend slots at ${describeTimes(settings.trendUploadTimes)}` : ""}`
    : `${settings.longUploadDays.map((d) => WEEKDAYS[d]).join("/")} at ${describeTimes(settings.longUploadTimes)}`;
  const Icon = format === "short" ? Smartphone : Film;

  return (
    <section className="mb-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {/* the details wrap under the name as one block: beside it they made a narrow column on phones */}
        <h2 className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[16px] font-semibold tracking-[-0.01em]">
          <IconTile icon={Icon} accent={format === "short" ? "pink" : "sky"} />
          {format === "short" ? "Shorts" : "Long videos"}
          <span data-queue-meta className="text-[13px] font-normal tracking-normal text-muted"><span aria-hidden className="hidden sm:inline">· </span>{r.n} ready · {held ? "channel paused: nothing uploads until you resume it on Channels" : !live ? "uploads start at Launch" : none ? "none: this channel makes no long videos (0 a week)" : `${fbOnly ? "its Facebook Page posts" : "posts"} ${when}`}</span></h2>
        {r.days !== null && <Badge tone={r.n ? "good" : "critical"} dot>{r.n ? `Enough for about ${r.days} day${r.days === 1 ? "" : "s"}` : "Nothing ready"}</Badge>}
      </div>

      {/* one strong banner only when uploads are stopped (nothing ready for the next slot); missed slots are one quiet line */}
      {live && !none && items.length === 0 && (
        <p role="alert" className="mb-2.5 flex items-center gap-2.5 rounded-xl border border-critical/25 bg-critical-soft px-3.5 py-2.5 text-[13px]">
          <AlertTriangle aria-hidden className="size-4 shrink-0 text-critical" />
          <span><span className="font-semibold">Uploads stopped:</span> <span className="text-ink2">no {format === "short" ? "Short" : "long video"} is ready, so the next slot will be missed{missed.length ? ` (${missed.length} already missed)` : ""}.</span></span>
        </p>
      )}
      {missed.length > 0 && items.length > 0 && (
        <p className="mb-2.5 flex items-center gap-2 text-[12.5px] text-warning-text" title={missed.map((s) => fmtDateTime(iso(s.at))).join(", ")}>
          <Clock aria-hidden className="size-3.5 shrink-0" />
          <span><span className="font-medium">{missed.length} slot{missed.length === 1 ? "" : "s"} missed today:</span> <span className="tabular-nums text-ink2">{missed.map((s) => slotTime.format(new Date(s.at))).join(", ")}</span></span>
        </p>
      )}
      {items.length === 0 ? <Card><Empty icon={ListOrdered} title={`No ${format === "short" ? "Shorts" : "long videos"} waiting`}>New videos land here about a minute after a run ships them.</Empty></Card> : (
        <div className="panel overflow-hidden bg-surface">
          <div className="hidden grid-cols-[32px_20px_48px_1fr_200px_124px] items-center gap-4 border-b border-line bg-surface-2 px-4 py-2.5 text-[12px] font-medium text-muted md:grid">
            <span>#</span><span /><span /><span>Video and where it came from</span><span>Posts at (IST)</span><span className="text-right">Actions</span>
          </div>
          <ol>
            <AnimatePresence initial={false}>
              {items.map((v, i) => {
                const slot = slotOf.get(v.id);
                return (
                  <motion.li key={v.id} layout exit={{ opacity: 0, height: 0 }} className="border-b border-line last:border-0">
                    {/* native drag-and-drop lives on an inner element: motion.li has its own drag props */}
                    <div draggable={!busy}
                      onDragStart={() => setDragging(v.id)}
                      onDragOver={(e) => { e.preventDefault(); setOver(v.id); }}
                      onDragEnd={() => { setDragging(null); setOver(null); }}
                      onDrop={(e) => { e.preventDefault(); if (dragging && dragging !== v.id) onMove(dragging, i); setDragging(null); setOver(null); }}
                      className={`grid grid-cols-[28px_44px_1fr_auto] items-center gap-3 px-3 py-3 transition-colors md:grid-cols-[32px_20px_48px_1fr_200px_124px] md:gap-4 md:px-4 ${dragging === v.id ? "opacity-40" : ""} ${over === v.id && dragging !== v.id ? "bg-brand-soft" : "hover:bg-surface-2"}`}>
                      <span className={`grid size-7 place-items-center rounded-full text-[12px] font-semibold tabular-nums ${i === 0 ? "bg-primary text-white" : "bg-surface-3 text-ink2"}`}>{i + 1}</span>
                      <GripVertical aria-hidden className="hidden size-4 cursor-grab text-muted md:block" />
                      <Thumb src={v.thumbnailUrl} alt="" className={format === "long" ? "w-12 aspect-video" : "w-9"} />
                      <div className="min-w-0">
                        <VideoLink id={v.id} className="block truncate text-[13.5px] font-medium">{v.title}</VideoLink>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                          <EditorBadge v={v} /><StoryBadge v={v} /><AnimBadge v={v} /><Origin v={v} /><span>{titleCase(v.topic.category)}</span>
                        </div>
                        {(v.pickReason || v.editorNote?.why) && <p className="mt-1.5 line-clamp-2 text-[12.5px] text-ink2">{v.pickedAt ? `Your reason: ${v.pickReason ?? "—"}` : v.editorNote?.why}</p>}
                        {slot?.stale && (
                          <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-critical-text">
                            <AlertTriangle aria-hidden className="size-3.5" />Stale by its slot.
                            {i > 0 && <button type="button" disabled={busy} onClick={() => onMove(v.id, 0)} className="inline-flex items-center gap-1 font-medium underline underline-offset-2"><ChevronsUp aria-hidden className="size-3.5" />Move to top</button>}
                          </p>
                        )}
                        <div className="mt-1 text-xs md:hidden"><SlotLabel slot={slot} paused={paused} /></div>
                      </div>
                      <div className="hidden text-[13px] md:block"><SlotLabel slot={slot} paused={paused} /></div>
                      <div className="col-start-4 row-start-1 flex justify-end gap-0.5 md:col-start-auto md:row-start-auto">
                        <Button size="sm" tone="ghost" iconOnly icon={ArrowUp} disabled={busy || i === 0} title="Move up" onClick={() => onMove(v.id, i - 1)}>Move up</Button>
                        <Button size="sm" tone="ghost" iconOnly icon={ArrowDown} disabled={busy || i === items.length - 1} title="Move down" onClick={() => onMove(v.id, i + 1)}>Move down</Button>
                        <ActionMenu items={[
                          { label: "Open video", icon: ExternalLink, onSelect: () => router.push(`/videos/${v.id}`) },
                          { label: "Download video", icon: Download, onSelect: () => download(v.fileUrl, `${fileSlug(v)}.mp4`) },
                          { label: "Download thumbnail", icon: ImageDown, onSelect: () => download(v.thumbnailUrl, `${fileSlug(v)}-thumbnail.png`) },
                          v.pickedAt ? { label: "Remove my pick", icon: XCircle, disabled: busy, onSelect: () => onAction(v, "unpick") }
                            : { label: "Pick for the next upload…", icon: Award, disabled: busy, onSelect: () => onAction(v, "pick") },
                          ...(fbOnly ? [] : [{ label: "Upload now", icon: Upload, disabled: busy || paused, onSelect: () => onAction(v, "upload-now") }]),
                          { label: "Skip to end", icon: ChevronsDown, disabled: busy || i === items.length - 1, onSelect: () => onAction(v, "skip") },
                          "separator",
                          { label: "Mark stale…", icon: XCircle, disabled: busy, onSelect: () => onAction(v, "stale") },
                          { label: "Delete…", icon: Trash2, danger: true, disabled: busy, onSelect: () => onAction(v, "delete-confirm") },
                        ]} />
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ol>
        </div>
      )}
    </section>
  );
}

export default function QueuePage() {
  const queue = useQueue();
  const overview = useOverview();
  const channels = useChannels();
  const me = channels.data?.channels.find((c) => c.id === channels.data!.current);
  const live = channels.data ? me?.status === "active" : true;
  // a paused channel isn't live either, but it launched long ago: "uploads start at Launch" was wrong for it
  const held = me?.status === "paused";
  // Body Opened Up (2026-12-24): its Page posts the queue; the YouTube hand-upload card and "Upload now" don't apply
  const fbOnly = me?.settings.facebookOnly === true;
  // a slot before the channel launched was never meant to be filled
  const launchedAt = me?.setup?.stage === "launched" && me.setup.updatedAt ? Date.parse(me.setup.updatedAt) : 0;
  const settings = useSettings();
  const published = useVideos({ status: "published" });
  const scheduled = useVideos({ status: "scheduled" });
  const reorder = useReorder();
  const act = useVideoAction();
  const editorOrder = useEditorOrder();
  const patch = usePatchSettings();
  const [ask, setAsk] = useState<{ v: Video; action: "pick" | "stale" } | null>(null);
  const toast = useToast();
  const [confirm, setConfirm] = useState<{ id: string; title: string } | null>(null);

  if (queue.isLoading || overview.isLoading || settings.isLoading) return <Loading />;
  if (queue.error || !queue.data || !overview.data || !settings.data) return <ErrorNote error={queue.error ?? overview.error ?? settings.error} />;
  const items = queue.data;
  const s = settings.data;
  const paused = overview.data.uploadsPaused;
  const busy = reorder.isPending || act.isPending;
  const fail = (e: Error) => toast(e.message, "error");
  const posted = [...(published.data ?? []), ...(scheduled.data ?? [])];
  const byFormat = { short: items.filter((v) => v.format !== "long"), long: items.filter((v) => v.format === "long") };
  const plans = { short: postingPlan("short", items, posted, s), long: postingPlan("long", items, posted, s) };
  // the earliest slot that has a video waiting, across both formats
  const next = [...plans.short, ...plans.long].filter((x): x is PlanSlot & { video: Video } => x.video !== null && x.state !== "missed").sort((a, b) => a.at - b.at)[0];

  // each format is its own queue (the upload job takes them apart), so a move reorders one format only
  const move = (format: Format, id: string, to: number) => {
    const ids = byFormat[format].map((v) => v.id).filter((x) => x !== id);
    ids.splice(Math.max(0, Math.min(ids.length, to)), 0, id);
    const other = byFormat[format === "short" ? "long" : "short"].map((v) => v.id);
    reorder.mutate(format === "short" ? [...ids, ...other] : [...other, ...ids], { onError: fail });
  };
  const onAction = (v: Video, a: VideoAction | "delete-confirm") => a === "delete-confirm" ? setConfirm({ id: v.id, title: v.title })
    : a === "pick" || a === "stale" ? setAsk({ v, action: a })
    : act.mutate({ id: v.id, action: a }, { onSuccess: () => toast(DONE[a]), onError: fail });
  const locked = items.some((v) => v.orderLocked);

  return (
    <Stagger>
      <PageHeader title="Queue" sub={fbOnly ? "This channel posts to Facebook only: its Page posts these in order, one Reel per slot." : paused ? "You post by hand: each video below has its slot. Post the top card, then mark it uploaded." : "The bot uploads these in order, one per slot."}>
        <label className="flex h-9 items-center gap-2.5 rounded-lg border border-ring bg-surface px-3 text-[13px] shadow-xs">
          <span className="font-medium">{paused ? "Uploads paused" : "Uploads on"}</span>
          <Toggle label="Uploads on" checked={!paused} disabled={patch.isPending}
            onChange={(on) => patch.mutate({ uploadsPaused: !on }, { onSuccess: () => toast(on ? "Uploads resumed" : "Uploads paused"), onError: fail })} />
        </label>
      </PageHeader>

      {locked && (
        <p className="mb-5 flex flex-wrap items-center gap-2.5 rounded-xl border border-violet/25 bg-violet-soft px-3.5 py-2.5 text-[13px]">
          <Sparkles aria-hidden className="size-4 text-violet" />You set this order yourself, so the editor&apos;s ranking isn&apos;t applied.
          <Button size="sm" disabled={editorOrder.isPending} onClick={() => editorOrder.mutate(undefined, { onSuccess: () => toast("The editor's ranking orders the queue again"), onError: fail })}>Use the editor&apos;s order</Button>
        </p>
      )}

      <HandUploads />

      {paused && !fbOnly && next && <PostNext slot={next} />}

      {!paused && !fbOnly && overview.data.nextUpload && (
        <section className="panel hero-glow mb-8 bg-surface">
          <div className="flex items-center gap-4 p-4">
            <span className="hidden sm:block"><IconTile icon={CalendarClock} accent="sky" size="lg" /></span>
            <Thumb src={overview.data.nextUpload.thumbnailUrl} alt="" className="w-10" />
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-medium text-muted">Already scheduled on YouTube</div>
              <VideoLink id={overview.data.nextUpload.videoId} className="mt-0.5 block truncate text-[14px] font-medium">{overview.data.nextUpload.title}</VideoLink>
              <div data-testid="scheduled-when" className="mt-0.5 text-xs tabular-nums text-muted sm:hidden">{fmtDateTime(overview.data.nextUpload.publishAt)} IST · {fmtRelative(overview.data.nextUpload.publishAt)}</div>
            </div>
            <div className="hidden text-right sm:block">
              <div className="text-[13.5px] font-semibold tabular-nums">{fmtDateTime(overview.data.nextUpload.publishAt)} IST</div>
              <span className="text-xs text-muted">{fmtRelative(overview.data.nextUpload.publishAt)}</span>
            </div>
          </div>
        </section>
      )}

      {(["short", "long"] as const).map((f) => (
        <Section key={f} format={f} items={byFormat[f]} plan={plans[f]} settings={s} paused={paused} busy={busy} live={live} held={held} fbOnly={fbOnly} since={launchedAt}
          onMove={(id, to) => move(f, id, to)} onAction={onAction} />
      ))}

      <p className="border-t border-ring pt-3 text-[12.5px] font-medium text-muted">
        Order within each list is the posting order: your pick first, then the editor&apos;s ranking (best first), or your own order once you move a row. Drag rows on desktop or use the arrows.
        A slot counts as done once a video of that format is marked uploaded within three hours of it.
      </p>

      <ReasonDialog open={ask !== null} onOpenChange={(o) => !o && setAsk(null)} required={ask?.action === "stale"}
        title={ask?.action === "pick" ? "Pick this for the next upload?" : "Mark this video stale?"}
        description={ask?.action === "pick" ? `"${ask?.v.title ?? ""}" goes out in the next slot, before the editor's ranking. Why this one? The editor and the next videos learn from your choices.`
          : `"${ask?.v.title ?? ""}" leaves the queue and will never be posted. Say why: the next videos and the improver learn from it.`}
        placeholder={ask?.action === "pick" ? "e.g. Strongest hook; big-money topic people love" : "e.g. Personal-budget topic; the hook gives the answer away"}
        confirmLabel={ask?.action === "pick" ? "Pick it" : "Mark stale"}
        onSubmit={(reason) => { if (ask) act.mutate({ id: ask.v.id, action: ask.action, reason }, { onSuccess: () => toast(DONE[ask.action]), onError: fail }); setAsk(null); }} />

      <ConfirmButton hideTrigger open={confirm !== null} onOpenChange={(o) => !o && setConfirm(null)} label="Delete" title="Delete this video?" confirmLabel="Delete video"
        description={`"${confirm?.title ?? ""}" will be removed from the queue. This cannot be undone.`} onConfirm={() => { if (confirm) act.mutate({ id: confirm.id, action: "delete" }, { onSuccess: () => toast(DONE.delete), onError: fail }); setConfirm(null); }} />
    </Stagger>
  );
}
