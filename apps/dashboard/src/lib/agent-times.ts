/**
 * When each agent runs for a channel (IST), as the routines at claude.ai → Code → Routines are set
 * (read 18 Nov 2026). `null`: the agent doesn't run for that channel. The Agents page and the Growth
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
};

/** The channel's agent times: the shared agents' times plus its own; a channel not listed yet has no own routines here. */
export function agentTimes(channel: string): Record<AgentKey, AgentTime> {
  return { scout: null, studio: null, research: null, reviewer: null, ...SHARED, ...TIMES[channel] };
}
