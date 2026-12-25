"use client";

import { ExternalLink, Heart, Images, MessageCircle, Share2 } from "lucide-react";
import { useState } from "react";

import { useToast } from "@/components/toast";
import { Badge, Button, Card, Empty, Toggle } from "@/components/ui";
import { istDayOf, nextSlot, type Social, type SocialItem, socialTimes, socialTotals } from "@/lib/facebook";
import { fmtCompact, fmtDayKey } from "@/lib/format";
import { usePatchChannel } from "@/lib/queries";

/** Rows shown before "Show all". */
const NEWEST = 8;
/** A failure this recent is always among them. */
const FAILED_DAYS = 3;

const num = (v: number | null) => (v === null ? "—" : fmtCompact(v));

/** The newest items, with every recent failure kept in, in the order they came. */
function shortList(items: SocialItem[]): SocialItem[] {
  const from = istDayOf(Date.now() - FAILED_DAYS * 86_400_000);
  const failed = items.filter((x) => x.state === "failed" && x.slot.slice(0, 10) >= from);
  const rest = items.filter((x) => !failed.includes(x)).slice(0, Math.max(0, NEWEST - failed.length));
  return items.filter((x) => failed.includes(x) || rest.includes(x));
}

const STATE: Record<string, { tone: "good" | "critical" | "warning" | "info"; label: string }> = {
  posted: { tone: "good", label: "Posted" }, failed: { tone: "critical", label: "Failed" }, posting: { tone: "info", label: "Posting" }, unsure: { tone: "warning", label: "Checking" },
};

function SocialTable({ items }: { items: SocialItem[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] text-left text-[13px]">
        <thead className="border-b border-line text-[11.5px] font-medium uppercase tracking-wide text-muted">
          <tr>
            <th className="px-5 py-2.5">Post</th>
            <th className="px-3 py-2.5">Slot (IST)</th>
            <th className="px-3 py-2.5">Status</th>
            <th className="px-3 py-2.5 text-right">Reached</th>
            <th className="px-3 py-2.5 text-right"><Share2 aria-label="Shares" className="ml-auto size-3.5" /></th>
            <th className="px-3 py-2.5 text-right"><MessageCircle aria-label="Comments" className="ml-auto size-3.5" /></th>
            <th className="px-3 py-2.5 text-right"><Heart aria-label="Reactions" className="ml-auto size-3.5" /></th>
            <th className="px-5 py-2.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((x) => {
            const s = STATE[x.state] ?? { tone: "info" as const, label: x.state };
            return (
              <tr key={x.id} className="align-middle">
                <td className="max-w-[360px] px-5 py-2.5">
                  <div className="line-clamp-2 font-medium">{x.title}</div>
                  <div className="mt-0.5 text-[11.5px] text-muted">{x.kind === "story" ? "Story" : "Image post"} · {x.format.replaceAll("_", " ")}</div>
                  {x.error && x.state !== "posted" && <div className="mt-1 line-clamp-2 text-[12px] text-critical-text" title={x.error}>{x.error}</div>}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-ink2">{fmtDayKey(x.slot.slice(0, 10))} {x.slot.slice(11)}</td>
                <td className="px-3 py-2.5"><Badge tone={s.tone} dot>{s.label}</Badge>{x.state === "failed" && x.tries > 0 && <span className="ml-1.5 text-[11.5px] text-muted">{x.tries} {x.tries === 1 ? "try" : "tries"}</span>}</td>
                <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{num(x.reach)}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{num(x.shares)}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{num(x.comments)}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{num(x.reactions)}</td>
                <td className="px-5 py-2.5 text-right">{x.url && <a href={x.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[12px] text-brand-text hover:underline">Open<ExternalLink aria-hidden className="size-3" /></a>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Image posts and Stories (owner, 2026-12-18): the two switches, the next slots and what each one got. */
export function SocialCard({ s }: { s: Social }) {
  const patch = usePatchChannel();
  const toast = useToast();
  const [all, setAll] = useState(false);
  const short = shortList(s.items);
  const set = (settings: { socialPosts?: boolean; socialStories?: boolean }, done: string) =>
    patch.mutate({ id: s.channel, settings }, { onSuccess: () => toast(done), onError: (e: Error) => toast(e.message, "error") });
  const kinds = [
    { kind: "post" as const, label: "Image posts", on: s.on.posts, config: s.slots?.posts.enabled ?? true, change: (on: boolean) => set({ socialPosts: on }, on ? "Image posts on" : "Image posts off") },
    { kind: "story" as const, label: "Stories", on: s.on.stories, config: s.slots?.stories.enabled ?? true, change: (on: boolean) => set({ socialStories: on }, on ? "Stories on" : "Stories off") },
  ];
  return (
    <Card flush title="Image posts and Stories" icon={Images} accent="grape" description="One image post and one Story a day, next to the Reels">
      <div className="grid grid-cols-1 gap-3 border-b border-line px-5 py-4 sm:grid-cols-2">
        {kinds.map((k) => {
          const times = socialTimes(s, k.kind), next = nextSlot(times), t = socialTotals(s.items, k.kind);
          return (
            <div key={k.kind} className="rounded-xl border border-ring bg-surface-2 p-3.5 text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">{k.label}</span>
                <Toggle label={k.label} checked={k.on && k.config} disabled={patch.isPending || !k.config} onChange={k.change} />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {times.map((tm) => <Badge key={tm} tone="neutral">{tm} IST</Badge>)}
                <span className="text-ink2">{next ? <>Next: <span className="font-medium text-ink">{next}</span></>
                  : !k.config ? "Off in config/facebook.json" : !k.on ? "Off: nothing goes out" : "Slots show after the next Page reading"}</span>
              </div>
              <div className="mt-2 text-[12px] text-muted">{t.count} posted{t.count > 0 && ` · ${num(t.reach)} reached · ${num(t.shares)} shares · ${num(t.comments)} comments · ${num(t.reactions)} reactions`}</div>
            </div>
          );
        })}
      </div>
      {s.items.length ? <SocialTable items={all ? s.items : short} /> : <Empty icon={Images} title="No image posts yet">The first ones go out at their next slot.</Empty>}
      {s.items.length > short.length && (
        <div className="flex justify-center border-t border-line px-5 py-3">
          <Button size="sm" tone="ghost" onClick={() => setAll((a) => !a)}>{all ? "Show fewer posts" : `Show all ${s.items.length} posts`}</Button>
        </div>
      )}
    </Card>
  );
}
