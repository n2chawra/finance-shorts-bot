"use client";

import { Bell, Bot, Clapperboard, Film, Plus, Sparkles, Upload, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Button, Card, ErrorNote, Loading, PageHeader, Toggle, fieldClass } from "@/components/ui";
import { useToast } from "@/components/toast";
import { useChannelPack, useChannels, usePatchSettings, useSettings } from "@/lib/queries";
import type { Settings } from "@/lib/schemas";

/** One setting. A row with several controls (`group`) is a group, not a <label>: a label passes a click on
 *  its text to its first control, so clicking "Trend slots" added a slot. */
function Row({ label, hint, group, children }: { label: string; hint?: string; group?: boolean; children: React.ReactNode }) {
  const Tag = group ? "div" : "label";
  return (
    <Tag role={group ? "group" : undefined} aria-label={group ? label : undefined}
      className="flex flex-col gap-2.5 border-b border-line py-4 first:pt-0 last:border-0 last:pb-0 md:flex-row md:items-center md:justify-between md:gap-8">
      <span className="text-[13px]"><span className="text-[13.5px] font-medium">{label}</span>{hint && <span className="mt-1 block text-[12.5px] leading-relaxed text-muted">{hint}</span>}</span>
      <span className="md:flex md:w-60 md:shrink-0 md:justify-end">{children}</span>
    </Tag>
  );
}

const SECTIONS = [
  { id: "generation", label: "Generation", icon: Bot },
  { id: "uploads", label: "Uploads", icon: Upload },
  { id: "longform", label: "Long videos", icon: Clapperboard },
  { id: "videos", label: "Videos", icon: Film },
  { id: "agents", label: "Agents", icon: Sparkles },
  { id: "alerts", label: "Alerts", icon: Bell },
];

/** A per-channel setting lives on its channel card; Settings only points there. */
function PerChannel({ href }: { href: string }) {
  return <Link href={href} className="text-[13px] font-medium text-brand-text underline-offset-2 hover:underline">Set per channel on Channels →</Link>;
}

export default function SettingsPage() {
  const { data, error, isLoading } = useSettings();
  const channels = useChannels();
  const channelName = channels.data?.channels.find((c) => c.id === channels.data!.current)?.name;
  const channelHref = channels.data?.current ? `/channels#${channels.data.current}` : "/channels";
  // a channel whose pack names a disclaimer ships that one (generator/pack.py); the setting below is then unused
  const pack = useChannelPack(channels.data?.current);
  const packDisclaimer = pack.data?.disclaimer ?? null;
  const patch = usePatchSettings();
  const toast = useToast();
  const [form, setForm] = useState<Settings | null>(null);
  // adopt server values on first load, and again whenever they change while the form is untouched
  const [base, setBase] = useState<Settings | null>(null);
  useEffect(() => {
    if (!data) return;
    setForm((f) => (f === null || JSON.stringify(f) === JSON.stringify(base) ? data : f));
    setBase(data);
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading || (data && !form)) return <Loading />;
  if (error || !data || !form) return <ErrorNote error={error} />;
  const set = (p: Partial<Settings>) => setForm({ ...form, ...p });
  const setAlert = (p: Partial<Settings["alerts"]>) => set({ alerts: { ...form.alerts, ...p } });
  const setWork = (p: Partial<Settings["templateWork"]>) => set({ templateWork: { ...form.templateWork, ...p } });
  const setAgents = (p: Partial<Settings["agents"]>) => set({ agents: { ...form.agents, ...p } });
  const dirty = JSON.stringify(form) !== JSON.stringify(data);
  const int = (v: string) => (Number.isFinite(parseInt(v, 10)) ? parseInt(v, 10) : 0);
  const save = () => patch.mutate(form, { onSuccess: () => toast("Settings saved"), onError: (e) => toast(e.message, "error") });

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }}>
      <PageHeader title={channelName ? `Settings · ${channelName}` : "Settings"}
        sub={`For ${channelName ?? "this channel"} only: lengths and backlog caps are this channel's own (switch channel at the top left to change another's); Shorts a day, upload times and long videos are set on each channel's card on the Channels page; alerts and agents apply to all channels. Routines get them within a minute of the next commit.`} />
      {patch.error && <div className="mb-4"><ErrorNote error={patch.error} /></div>}

      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,820px)]">
        <nav aria-label="Settings sections" className="hidden lg:block">
          <ul className="sticky top-20 flex flex-col gap-0.5">
            {SECTIONS.map((s) => (
              <li key={s.id}><a href={`#${s.id}`} className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-[13.5px] text-ink2 transition-colors hover:bg-surface-3 hover:text-ink"><s.icon aria-hidden className="size-4 text-muted" />{s.label}</a></li>
            ))}
          </ul>
        </nav>

        <div className="flex min-w-0 flex-col gap-6">
          <section id="generation" className="scroll-mt-20">
            <Card accent="lime" icon={Bot} title="Generation" description="What the scheduled routines do">
              <Row label="Pause generation" hint="Routines still start on schedule but do nothing: no videos, no template work.">
                <Toggle label="Pause generation" checked={form.generationPaused} onChange={(generationPaused) => set({ generationPaused })} />
              </Row>
              <Row label="Shorts made a day" hint="How many Shorts the video routine makes each day for this channel."><PerChannel href={channelHref} /></Row>
              <Row label="Post a Short every … days" hint="1 = every day at the upload times. 2 = one Short every 48 hours (the November test). Days after a post rest, hand-posted ones too.">
                <input type="number" min={1} max={7} required className={fieldClass} value={form.shortEveryDays} onChange={(e) => set({ shortEveryDays: int(e.target.value) })} />
              </Row>
              <Row label="Backlog cap" hint="Runs stop making videos at this many ready, and switch to template work.">
                <input type="number" min={1} max={100} required className={fieldClass} value={form.backlogCap} onChange={(e) => set({ backlogCap: int(e.target.value) })} />
              </Row>
              <Row label="Template runs per day" hint="How many runs a day may build or improve a template. Zero stops template work.">
                <input type="number" min={0} max={4} required className={fieldClass} value={form.templateWork.maxPerDay} onChange={(e) => setWork({ maxPerDay: int(e.target.value) })} />
              </Row>
              <Row label="Maximum templates" hint="No new templates past this number; existing ones get improved instead.">
                <input type="number" min={1} max={50} required className={fieldClass} value={form.templateWork.maxTemplates} onChange={(e) => setWork({ maxTemplates: int(e.target.value) })} />
              </Row>
            </Card>
          </section>

          <section id="uploads" className="scroll-mt-20">
            <Card accent="sky" icon={Upload} title="Uploads" description="The daily publish job">
              <Row label="Pause all uploads" hint="Nothing is published while this is on. Generation carries on. Use it while you upload by hand.">
                <Toggle label="Pause all uploads" checked={form.uploadsPaused} onChange={(uploadsPaused) => set({ uploadsPaused })} />
              </Row>
              <Row label="Upload times" hint="IST. One video goes public at each time."><PerChannel href={channelHref} /></Row>
              <Row group label="Trend slots" hint="IST. Extra Short slots that open only on a day with a breaking or trending video, one per such video. Quiet days leave them empty.">
                <span className="flex w-full flex-col gap-2">
                  {form.trendUploadTimes.map((t, i) => (
                    <span key={i} className="flex items-center gap-2">
                      <input type="time" required aria-label={`Trend slot ${i + 1}`} className={fieldClass} value={t}
                        onChange={(e) => set({ trendUploadTimes: form.trendUploadTimes.map((x, j) => (j === i ? e.target.value : x)) })} />
                      <Button size="sm" tone="ghost" iconOnly icon={X} title="Remove this trend slot"
                        onClick={() => set({ trendUploadTimes: form.trendUploadTimes.filter((_, j) => j !== i) })}>Remove</Button>
                    </span>
                  ))}
                  {form.trendUploadTimes.length < 3 && (
                    <Button size="sm" tone="ghost" icon={Plus} onClick={() => set({ trendUploadTimes: [...form.trendUploadTimes, "22:07"] })}>Add a trend slot</Button>
                  )}
                </span>
              </Row>
            </Card>
          </section>

          <section id="longform" className="scroll-mt-20">
            <Card accent="tang" icon={Clapperboard} title="Long videos" description="The 8-11 minute explainers the Studio agent makes">
              <Row label="Long videos a week, days and time" hint="How many Studio makes per IST week, and the weekdays and time they go out."><PerChannel href={channelHref} /></Row>
              <Row group label="Length range" hint="Seconds. A long video outside this range fails QA.">
                <span className="flex w-full items-center gap-2">
                  <input type="number" min={60} max={3600} required aria-label="Minimum long length in seconds" className={fieldClass}
                    value={form.longLengthMinSec} onChange={(e) => set({ longLengthMinSec: int(e.target.value) })} />
                  <span className="text-muted">to</span>
                  <input type="number" min={60} max={3600} required aria-label="Maximum long length in seconds" className={fieldClass}
                    value={form.longLengthMaxSec} onChange={(e) => set({ longLengthMaxSec: int(e.target.value) })} />
                </span>
              </Row>
              <Row label="Backlog cap" hint="Studio stops making more once this many long videos are waiting.">
                <input type="number" min={1} max={20} required aria-label="Long backlog cap" className={fieldClass}
                  value={form.longBacklogCap} onChange={(e) => set({ longBacklogCap: int(e.target.value) })} />
              </Row>
            </Card>
          </section>

          <section id="videos" className="scroll-mt-20">
            <Card accent="pink" icon={Film} title="Videos" description="Rules every render must meet">
              <Row group label="Length range" hint="Seconds. QA rejects videos outside it.">
                <span className="flex w-full items-center gap-2">
                  <input type="number" min={15} max={180} required aria-label="Minimum length in seconds" className={fieldClass} value={form.lengthMinSec} onChange={(e) => set({ lengthMinSec: int(e.target.value) })} />
                  <span className="text-xs text-muted">to</span>
                  <input type="number" min={15} max={180} required aria-label="Maximum length in seconds" className={fieldClass} value={form.lengthMaxSec} onChange={(e) => set({ lengthMaxSec: int(e.target.value) })} />
                </span>
              </Row>
              {packDisclaimer ? (
                <Row group label="Disclaimer" hint="Added to every video's description, not drawn in the video. It comes from this channel's pack (channel.json), so it is changed there, not here.">
                  <span data-testid="pack-disclaimer" className="block w-full rounded-md bg-surface-3 px-3 py-2 text-[13px] leading-relaxed text-ink2">{packDisclaimer}</span>
                </Row>
              ) : (
                <Row label="Disclaimer" hint="Added to every video's description, not drawn in the video. Used while this channel's pack names no disclaimer of its own.">
                  <input type="text" minLength={5} maxLength={120} required className={fieldClass} value={form.disclaimer} onChange={(e) => set({ disclaimer: e.target.value })} />
                </Row>
              )}
            </Card>
          </section>

          <section id="agents" className="scroll-mt-20">
            <Card accent="grape" icon={Sparkles} title="Self-improving agents" description="Four agents improve the automation overnight (23:00–09:00 IST); Scout and Studio make the long videos by day. Every change passes a guard and the tests before it goes live.">
              <Row label="Pause all agents" hint="They still start on schedule but do nothing. The video pipeline is not affected.">
                <Toggle label="Pause all agents" checked={form.agents.paused} onChange={(paused) => setAgents({ paused })} />
              </Row>
              <Row label="Auditor (23:00)" hint="Checks the dashboard's numbers against YouTube, fixes bugs anywhere, one careful refactor a night.">
                <Toggle label="Auditor agent on" checked={form.agents.auditor} disabled={form.agents.paused} onChange={(auditor) => setAgents({ auditor })} />
              </Row>
              <Row label="Scout (09:37, Mon/Thu)" hint="Finds long-video topics and researches how long-form explainers are made. Never changes code.">
                <Toggle label="Scout agent on" checked={form.agents.scout} disabled={form.agents.paused} onChange={(scout) => setAgents({ scout })} />
              </Row>
              <Row label="Studio (14:37, Wed)" hint="Makes one long video end to end, with its thumbnail, from Scout's topics.">
                <Toggle label="Studio agent on" checked={form.agents.studio} disabled={form.agents.paused} onChange={(studio) => setAgents({ studio })} />
              </Row>
              <Row label="Monthly review (12:07, 1st)" hint="Reviews the month and proposes setting changes on the Notifications page. Never changes settings itself.">
                <Toggle label="Monthly review agent on" checked={form.agents.monthly} disabled={form.agents.paused} onChange={(monthly) => setAgents({ monthly })} />
              </Row>
              <Row label="Reviewer (21:07, Tue/Fri)" hint="Watches recent Shorts next to where viewers left and writes the lessons the writer follows.">
                <Toggle label="Reviewer agent on" checked={form.agents.reviewer} disabled={form.agents.paused} onChange={(reviewer) => setAgents({ reviewer })} />
              </Row>
              <Row label="Research (23:47)" hint="Studies top Shorts and Claude updates, writes proposals. Never changes code.">
                <Toggle label="Research agent on" checked={form.agents.research} disabled={form.agents.paused} onChange={(research) => setAgents({ research })} />
              </Row>
              <Row label="Improver (06:17)" hint="Tests changes on half the new videos, keeps or reverts them by the numbers, manages templates.">
                <Toggle label="Improver agent on" checked={form.agents.improver} disabled={form.agents.paused} onChange={(improver) => setAgents({ improver })} />
              </Row>
              <Row label="Dashboard (07:37)" hint="Hunts bugs and ships up to five small improvements a night.">
                <Toggle label="Dashboard agent on" checked={form.agents.dashboard} disabled={form.agents.paused} onChange={(dashboard) => setAgents({ dashboard })} />
              </Row>
              <Row label="Experiments at once" hint="How many A/B tests may run at the same time. Fewer means clearer results; more means faster learning.">
                <input type="number" min={0} max={6} required className={fieldClass} value={form.agents.maxActiveExperiments} onChange={(e) => setAgents({ maxActiveExperiments: int(e.target.value) })} />
              </Row>
            </Card>
          </section>

          <section id="alerts" className="scroll-mt-20">
            <Card accent="sun" icon={Bell} title="Alerts" description="The hourly watchdog shows problems on the Notifications page. Telegram delivery comes later.">
              <Row label="Failed run"><Toggle label="Alert on failed run" checked={form.alerts.failedRun} onChange={(failedRun) => setAlert({ failedRun })} /></Row>
              <Row label="Failed upload"><Toggle label="Alert on failed upload" checked={form.alerts.failedUpload} onChange={(failedUpload) => setAlert({ failedUpload })} /></Row>
              <Row label="Token errors" hint="YouTube refresh token rejected."><Toggle label="Alert on token errors" checked={form.alerts.tokenErrors} onChange={(tokenErrors) => setAlert({ tokenErrors })} /></Row>
              <Row label="Low backlog"><Toggle label="Alert on low backlog" checked={form.alerts.lowBacklog} onChange={(lowBacklog) => setAlert({ lowBacklog })} /></Row>
              <Row label="Low backlog threshold" hint="Alert when fewer than this many videos are ready.">
                <input type="number" min={0} max={30} required disabled={!form.alerts.lowBacklog} className={fieldClass} value={form.alerts.lowBacklogThreshold} onChange={(e) => setAlert({ lowBacklogThreshold: int(e.target.value) })} />
              </Row>
            </Card>
          </section>
        </div>
      </div>

      <AnimatePresence>
        {dirty && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="fixed inset-x-4 bottom-20 z-40 mx-auto flex max-w-2xl items-center justify-between gap-3 bg-tint-amber px-4 py-3 shadow-xs md:bottom-6 rounded-md">
            <span className="text-[13px]"><span className="font-semibold">Unsaved changes</span><span className="hidden text-ink2 sm:inline"> · they take effect once saved</span></span>
            <span className="flex gap-2">
              <Button onClick={() => setForm(data)}>Discard</Button>
              <Button type="submit" tone="primary" disabled={patch.isPending}>{patch.isPending ? "Saving…" : "Save changes"}</Button>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}
