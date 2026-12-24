/**
 * When each agent runs for a channel (IST), as the routines at claude.ai → Code → Routines are set
 * (read 18 Nov 2026; every live channel's own routines read 7 Dec 2026). `null`: the agent doesn't run for that channel. The Agents page and the Growth
 * loop's "next reviewer run" read it; keep it in step when a routine's time changes or a channel gets
 * its routines (the /new-channel skill's launch step).
 */
export type AgentKey = "auditor" | "scout" | "studio" | "research" | "improver" | "dashboard" | "reviewer" | "monthly";
export type AgentTime = { label: string; days?: number[]; hour?: number; minute?: number } | null;

const t = (label: string, hour: number, minute: number, days?: number[]): AgentTime => ({ label, hour, minute, days });

/**
 * The shared agents work on every active or paused channel in turn (CLAUDE.md, "Self-improving agents";
 * workers/lib/schedule.ts), so every channel shows their times. They once read "not for this channel"
 * everywhere. The monthly review is off unless the owner turns it on (Settings shows that).
 */
const SHARED: Pick<Record<AgentKey, AgentTime>, "auditor" | "improver" | "dashboard" | "monthly"> = {
  auditor: t("23:00", 23, 0), improver: t("06:17", 6, 17), dashboard: t("07:37", 7, 37), monthly: { label: "monthly" },
};

const TIMES: Record<string, Partial<Record<AgentKey, AgentTime>>> = {
  "geography-maps-geopolitical-mysteries": {
    // its own routines (created 18 Nov 2026); it makes no long videos (no scout or studio)
    research: t("00:12", 0, 12), reviewer: t("21:37 Tue, Fri", 21, 37, [2, 5]),
  },
  "how-tech-and-ai-actually-work-chips-ai-p": {
    research: t("00:37", 0, 37), reviewer: t("22:07 Tue, Fri", 22, 7, [2, 5]),
    scout: t("10:07 Mon, Thu", 10, 7, [1, 4]), studio: t("08:50 Sun, Tue, Fri", 8, 50, [0, 2, 5]),
  },
  "business-documentaries-rise-and-fall-of": {
    research: t("01:02", 1, 2), reviewer: t("21:07 Wed, Sat", 21, 7, [3, 6]),
    scout: t("10:37 Mon, Thu", 10, 37, [1, 4]), studio: t("09:35 Mon, Wed, Fri", 9, 35, [1, 3, 5]),
  },
  "disasters-and-engineering-failures-expla": {
    research: t("01:27", 1, 27), reviewer: t("21:37 Wed, Sat", 21, 37, [3, 6]),
    scout: t("11:07 Mon, Thu", 11, 7, [1, 4]), studio: t("10:20 Sun, Tue, Thu, Sat", 10, 20, [0, 2, 4, 6]),
  },
  // India Maps and Kaise Chalta Hai make no long videos (no scout or studio routines)
  "india-maps": { research: t("01:27", 1, 27), reviewer: t("21:37 Wed, Sat", 21, 37, [3, 6]) },
  "kaise-chalta-hai": { research: t("01:52", 1, 52), reviewer: t("22:07 Wed, Sat", 22, 7, [3, 6]) },
  // Facebook only: no reviewer (owner, 2026-12-24)
  "body-opened-up": { research: t("02:17", 2, 17) },
};

/** The channel's agent times: the shared agents' times plus its own; a channel not listed yet has no own routines here. */
export function agentTimes(channel: string): Record<AgentKey, AgentTime> {
  return { scout: null, studio: null, research: null, reviewer: null, ...SHARED, ...TIMES[channel] };
}
