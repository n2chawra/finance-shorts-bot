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
  auditor: t("21:02", 21, 2), improver: t("21:15", 21, 15), dashboard: t("22:00", 22, 0), monthly: { label: "monthly" },
};

const TIMES: Record<string, Partial<Record<AgentKey, AgentTime>>> = {
  "how-tech-and-ai-actually-work-chips-ai-p": {
    // no reviewer routine on any channel since 22 Dec 2026 (routines read 29 Dec): the card says so instead of an old time
    // no scout or studio since 30 Dec 2026: the owner stopped its long videos to save credits
    research: t("00:37", 0, 37),
  },
  // Kaise Chalta Hai makes no long videos (no scout or studio routines)
  "kaise-chalta-hai": { research: t("01:52", 1, 52) },
  // no reviewer, no long videos; its video run is at 23:15 (owner, 2027-01-01)
  "built-like-that": { research: t("02:17", 2, 17) },
  // Facebook only: no reviewer (owner, 2026-12-24)
  "how-your-house-works": { research: t("01:02", 1, 2) },
  "why-planes-do-that": { research: t("02:17", 2, 17) },
};

/** The channel's agent times: the shared agents' times plus its own; a channel not listed yet has no own routines here. */
export function agentTimes(channel: string): Record<AgentKey, AgentTime> {
  return { scout: null, studio: null, research: null, reviewer: null, ...SHARED, ...TIMES[channel] };
}

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * When an agent that runs on set weekdays starts next, in IST: "today 22:07", "tomorrow 10:07" or "Wed 08:50".
 * Null for an agent that runs every night (its card already says the time) or has no fixed start. A card that
 * read "No runs yet" left the owner working out whether a quiet agent was fine (2026-12-29).
 */
export function nextRun(time: AgentTime, now: Date = new Date()): string | null {
  if (!time?.days?.length || time.hour == null || time.minute == null) return null;
  const ist = new Date(now.getTime() + 330 * 60_000);   // IST wall clock in the UTC fields
  const nowMin = ist.getUTCHours() * 60 + ist.getUTCMinutes(), at = time.hour * 60 + time.minute;
  for (let d = 0; d <= 7; d++) {
    const day = (ist.getUTCDay() + d) % 7;
    if (!time.days.includes(day) || (d === 0 && at <= nowMin)) continue;
    return `${d === 0 ? "today" : d === 1 ? "tomorrow" : WEEKDAY[day]} ${pad(time.hour)}:${pad(time.minute)}`;
  }
  return null;
}
