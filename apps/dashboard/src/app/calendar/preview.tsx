/* eslint-disable @next/next/no-img-element */
"use client";

import { ArrowUpRight, Play, X } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { useState } from "react";

import type { What } from "@/lib/calendar";

export type Shown = { id: string; what: What; title: string; caption?: string };
const isVideo = (s: Shown) => s.what === "reel" || s.what === "long";
const pictureOf = (s: Shown) => (isVideo(s) ? `/api/media/${s.id}/thumbnail` : `/api/social/${s.id}`);

/** A post's small picture; a click plays the video or opens the picture. */
export function PreviewThumb({ s, onOpen }: { s: Shown; onOpen: (s: Shown) => void }) {
  const [broken, setBroken] = useState(false);
  return (
    <button type="button" onClick={() => onOpen(s)} aria-label={`${isVideo(s) ? "Play" : "View"}: ${s.title}`}
      className={`relative shrink-0 self-start overflow-hidden rounded-lg border border-ring bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${s.what === "long" ? "aspect-video w-20" : s.what === "post" ? "aspect-[4/5] w-14" : "aspect-[9/16] w-14"}`}>
      {!broken && <img src={pictureOf(s)} alt="" loading="lazy" onError={() => setBroken(true)} className="size-full object-cover" />}
      {isVideo(s) && <span aria-hidden className="absolute inset-0 grid place-items-center"><span className="grid size-6 place-items-center rounded-full bg-[#0a0d13]/70 text-white"><Play className="size-3 fill-current" /></span></span>}
    </button>
  );
}

/** The video with sound and controls, or the image post's or Story's picture with its caption. */
export function PreviewDialog({ s, onClose }: { s: Shown | null; onClose: () => void }) {
  return (
    <Dialog.Root open={s !== null} onOpenChange={(o) => { if (!o) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] animate-fade bg-[#05070b]/80 backdrop-blur-sm" />
        {s && (
          <Dialog.Content aria-describedby={undefined}
            className={`fixed left-1/2 top-1/2 z-[71] flex max-h-[92vh] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-ring bg-surface shadow-pop animate-pop ${s.what === "long" ? "w-[min(960px,94vw)]" : "w-[min(420px,94vw)]"}`}>
            <div className="relative min-h-40 bg-black">
              <Media key={s.id} s={s} />
              <Dialog.Close aria-label="Close preview"
                className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-[#0a0d13]/70 text-white backdrop-blur hover:bg-[#0a0d13]/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-soft">
                <X aria-hidden className="size-4" />
              </Dialog.Close>
            </div>
            <div className="flex min-h-0 items-start gap-3 overflow-y-auto p-3.5">
              <div className="min-w-0 flex-1">
                <Dialog.Title className="text-[14px] font-semibold leading-snug [overflow-wrap:anywhere]">{s.title}</Dialog.Title>
                {s.caption && <p className="mt-2 whitespace-pre-line text-[13px] text-ink2 [overflow-wrap:anywhere]">{s.caption}</p>}
              </div>
              {isVideo(s) && (
                <Link href={`/videos/${s.id}`} className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-ring px-2.5 py-1.5 text-[12.5px] font-medium hover:bg-surface-3">
                  Details <ArrowUpRight aria-hidden className="size-3.5" />
                </Link>
              )}
            </div>
          </Dialog.Content>
        )}
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Media({ s }: { s: Shown }) {
  const [broken, setBroken] = useState(false);
  if (broken) return <p className="grid min-h-40 place-items-center p-6 text-center text-[13px] text-white">{isVideo(s) ? "The video" : "The picture"} couldn&apos;t be loaded from GitHub.</p>;
  return isVideo(s)
    ? <video src={`/api/media/${s.id}/video`} poster={pictureOf(s)} controls autoPlay playsInline onError={() => setBroken(true)}
        className={`block w-full object-contain ${s.what === "long" ? "aspect-video" : "aspect-[9/16] max-h-[74vh]"}`} />
    : <img src={pictureOf(s)} alt={s.title} onError={() => setBroken(true)} className="block max-h-[70vh] w-full object-contain" />;
}
