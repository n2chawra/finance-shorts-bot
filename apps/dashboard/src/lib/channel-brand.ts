import type { StaticImageData } from "next/image";

import billionSwitches from "@/assets/channels/a-billion-switches.png";
import builtLikeThat from "@/assets/channels/built-like-that.png";
import houseWorks from "@/assets/channels/how-your-house-works.png";
import kaiseChaltaHai from "@/assets/channels/kaise-chalta-hai.png";
import whyPlanes from "@/assets/channels/why-planes-do-that.png";

/** A channel's public identity: its YouTube name, a short name for tight spots, an accent colour taken
 *  from its logo (mid-tone, readable on light and dark surfaces) and the logo itself. */
export type ChannelBrand = {
  id: string;
  name: string;
  short: string;
  accent: string;
  logo: StaticImageData | null;
  /** one or two letters for a logo-less channel's tile */
  initials: string;
};

/** A channel's public brand (its YouTube name and logo), by channel id. The login page lists these, so a new
 *  channel goes here once and shows everywhere. The database keeps the niche a
 *  channel was set up with ("How tech and AI actually work: chips, AI…") as its name, too long for cards. */
export const CHANNEL_BRAND: Record<string, { name: string; short: string; niche: string; accent: string; logo: StaticImageData }> = {
  "how-tech-and-ai-actually-work-chips-ai-p": { name: "A Billion Switches", short: "Switches", niche: "Tech", accent: "#f08a1c", logo: billionSwitches },
  "built-like-that": { name: "Built Like That", short: "Built Like That", niche: "American structures", accent: "#3f8f68", logo: builtLikeThat },
  // the channels' own avatars (channels/<slug>/branding/avatar.png, 192 px): they showed initials tiles (2026-12-29)
  "kaise-chalta-hai": { name: "Kaise Chalta Hai", short: "Kaise Chalta Hai", niche: "Machines (Hindi)", accent: "#c99a22", logo: kaiseChaltaHai },
  "how-your-house-works": { name: "How Your House Works", short: "House Works", niche: "Homes (Facebook)", accent: "#d0563f", logo: houseWorks },
  "why-planes-do-that": { name: "Why Planes Do That", short: "Planes", niche: "Aircraft (Facebook)", accent: "#2f86c9", logo: whyPlanes },
};

/** Accent for a channel with no brand entry: a neutral slate that reads on both themes. */
export const FALLBACK_ACCENT = "#7a8494";

const initialsOf = (name: string) =>
  name.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter((w) => w && !/^(the|a|an|and|of|&)$/i.test(w)).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

/** Everything needed to show a channel: its brand when it has one, else its stored name (or id),
 *  initials and a neutral accent. Pure, so it works in server and client code alike. */
export function channelBrand(id: string | null | undefined, storedName?: string): ChannelBrand {
  const b = id ? CHANNEL_BRAND[id] : undefined;
  const name = b?.name ?? storedName ?? id ?? "Channel";
  const short = b?.short ?? (name.length > 16 ? `${name.slice(0, 15).trimEnd()}…` : name);
  return { id: id ?? "", name, short, accent: b?.accent ?? FALLBACK_ACCENT, logo: b?.logo ?? null, initials: initialsOf(name) };
}

/** Mid-tone colours for channels with no brand entry, in order (from the categorical palette, away from the
 *  brand accents), so two unbranded channels never share a line or a dot. */
const SPARE_ACCENTS = ["#12a150", "#8b5cf6", "#0f8f8a", "#e8a10c", "#e5487f", "#3b63f3"];

/** One colour per channel for charts and legends: its brand accent, else the next spare colour not yet used. */
export function channelColors(ids: string[]): Map<string, string> {
  const used = new Set(ids.map((id) => CHANNEL_BRAND[id]?.accent).filter(Boolean));
  const spare = SPARE_ACCENTS.filter((c) => !used.has(c));
  let n = 0;
  return new Map(ids.map((id) => [id, CHANNEL_BRAND[id]?.accent ?? spare[n++ % spare.length] ?? FALLBACK_ACCENT]));
}

/** The name to show for a channel: its brand when it has one, else its stored name. */
export const brandName = (c: { id: string; name: string }): string => CHANNEL_BRAND[c.id]?.name ?? c.name;
