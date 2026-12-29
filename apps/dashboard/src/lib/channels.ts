import { z } from "zod";

/*
 * Many channels on one platform (docs/plans/multi-channel.md). The dashboard shows one channel at a
 * time, picked in the sidebar's switcher and kept in the `channel` cookie; every page's data is
 * scoped to it (lib/channel-scope.ts).
 */

export const DEFAULT_CHANNEL = "how-tech-and-ai-actually-work-chips-ai-p";
export const CHANNEL_COOKIE = "channel";
export const SLUG = /^[a-z0-9][a-z0-9-]{1,40}$/;
/** The settings a channel keeps for itself (Channel.settings); the rest are platform-wide. The same list
 * as workers/lib/channel-auth.ts, which the uploader and the routines' config read. */
export const CHANNEL_KEYS = [
  "uploadTimes", "trendUploadTimes", "shortEveryDays", "dailyVideoTarget", "longUploadTimes", "longUploadDays",
  "longPerWeek", "longBacklogCap", "backlogCap", "lengthMinSec", "lengthMaxSec", "longLengthMinSec", "longLengthMaxSec", "disclaimer", "uploadsPaused", "generationPaused",
] as const;

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM (IST)");

/** What a channel may set for itself; everything else is a platform setting. */
export const ChannelSettingsSchema = z.object({
  dailyVideoTarget: z.number().int().min(0).max(5),
  uploadTimes: z.array(time).min(1).max(4),
  longPerWeek: z.number().int().min(0).max(7),
  longUploadTimes: z.array(time).min(1).max(2),
  longUploadDays: z.array(z.number().int().min(0).max(6)).min(1).max(7),   // 0 = Sunday
  uploadsPaused: z.boolean(),
  generationPaused: z.boolean(),
  /** the Facebook Page's image posts and Stories (workers/social.ts); unset = on */
  socialPosts: z.boolean(),
  socialStories: z.boolean(),
  /** posts to its Facebook Page and never to YouTube (owner, 2026-12-24) */
  facebookOnly: z.boolean(),
  /** a fixed IST start for its video run, and whether it gets the weekly reviewer (unset = the plan's own) */
  videoRunTime: time,
  reviewer: z.boolean(),
}).partial();
export type ChannelSettings = z.infer<typeof ChannelSettingsSchema>;

export const ChannelStatusSchema = z.enum(["setup", "review", "active", "paused", "deleting"]);
export type ChannelStatus = z.infer<typeof ChannelStatusSchema>;

/** A channel being deleted is gone for every purpose but the Channels page's "Deleting…" card. */
export const isLiveChannel = (c: { status: string }): boolean => c.status !== "deleting";

/** "Delete channel": the owner types the channel's slug or its exact name to confirm. */
export const ChannelDeleteSchema = z.object({ confirm: z.string().max(120) });
export const confirmsDelete = (typed: string, c: { id: string; name: string }): boolean => {
  const t = typed.trim();
  return t.length > 0 && (t === c.id || t === c.name.trim());
};

/*
 * A new channel's setup (multi-channel plan, step 3): scanning → verdict (the owner's Continue/Stop) →
 * research → build → samples → review → launched, or stopped. The stage and the verdict come from the
 * repo (channels/<slug>/setup.json and research/verdict.json, written by the scan and the /new-channel
 * skill, copied in by ingest); the owner's decision is made here.
 */
export const SETUP_STAGES = ["scanning", "verdict", "research", "build", "samples", "review", "launched", "stopped"] as const;
export type SetupStage = (typeof SETUP_STAGES)[number];

const Range = z.object({ low: z.number(), likely: z.number(), high: z.number() });
export const VerdictSchema = z.looseObject({
  call: z.enum(["go", "go-with-conditions", "dont"]),
  reason: z.string(),
  conditions: z.array(z.string()).default([]),
  for: z.array(z.string()).default([]),
  against: z.array(z.string()).default([]),
  /** rough earnings in USD a month: estimates, with their assumptions */
  earnings: z.object({ m6: Range, m12: Range, assumptions: z.string() }).nullable().default(null),
  /** the scan's headline numbers the verdict rests on */
  demand: z.record(z.string(), z.union([z.number(), z.string(), z.null()])).default({}),
  doable: z.object({ look: z.string(), voice: z.string(), policy: z.string() }).partial().default({}),
  writtenAt: z.string().optional(),
});
export type Verdict = z.infer<typeof VerdictSchema>;

/** The Launch review (step 3d): the research's advice and counts, each sample's likeness, and the owner's answers. */
const LikenessRow = z.object({ measure: z.string(), ours: z.number().nullable(), theirs: z.number().nullable(), within: z.boolean().nullable() });
export const ReviewSchema = z.object({
  advice: z.string().nullable().default(null),
  counts: z.looseObject({ shortsPerDay: z.number(), longPerWeek: z.number(), reasons: z.array(z.string()).default([]) }).nullable().catch(null).default(null),
  likeness: z.record(z.string(), z.looseObject({ format: z.string().optional(), references: z.number().default(0), rows: z.array(LikenessRow).default([]),
    within: z.number().default(0), of: z.number().default(0), pass: z.boolean().default(false) })).catch({}).default({}),
  approved: z.object({ at: z.string(), shortsPerDay: z.number(), longPerWeek: z.number() }).nullable().default(null),
  notes: z.array(z.object({ at: z.string(), text: z.string(), videoId: z.string().optional(), done: z.boolean().default(false) })).default([]),
});
export type Review = z.infer<typeof ReviewSchema>;

export const ReviewActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("approve"), shortsPerDay: z.number().int().min(0).max(5), longPerWeek: z.number().int().min(0).max(7) }),
  z.object({ action: z.literal("note"), text: z.string().trim().min(3).max(1500), videoId: z.string().max(40).optional() }),
  z.object({ action: z.literal("stop") }),
]);
export type ReviewAction = z.infer<typeof ReviewActionSchema>;

export const SetupSchema = z.object({
  stage: z.enum(SETUP_STAGES),
  review: ReviewSchema.nullable().catch(null).default(null),
  verdict: VerdictSchema.nullable().default(null),
  decision: z.object({ choice: z.enum(["continue", "stop"]), at: z.string(), note: z.string().optional() }).nullable().default(null),
  /** what the setup is doing now, in a line (from setup.json) */
  note: z.string().optional(),
  updatedAt: z.string().optional(),
});
export type Setup = z.infer<typeof SetupSchema>;

export const DecisionSchema = z.object({ choice: z.enum(["continue", "stop"]), note: z.string().trim().max(500).optional() });

export const ChannelSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: ChannelStatusSchema,
  connected: z.boolean(),
  youtubeChannelId: z.string().nullable(),
  connectedAt: z.string().nullable(),
  settings: ChannelSettingsSchema,
  /** the request the owner made on "Add channel": niche, description, reference channels */
  request: z.object({ niche: z.string(), description: z.string(), references: z.array(z.string()) }).nullable(),
  counts: z.object({ queued: z.number(), published: z.number(), views7d: z.number() }),
  setup: SetupSchema.nullable(),
  /** after launch: green, amber or red with its one-line reason (ingest, workers/lib/health-sync.ts) */
  health: z.object({ color: z.enum(["green", "amber", "red"]), reason: z.string(), bufferDays: z.number().nullable().optional(),
    stayed: z.number().nullable().optional(), usageShare: z.number().nullable().optional(), at: z.string().optional() }).nullable().default(null),
  createdAt: z.string(),
});
export type Channel = z.infer<typeof ChannelSchema>;

export const ChannelPatchSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  status: z.enum(["active", "paused"]).optional(),
  settings: ChannelSettingsSchema.optional(),
});
export type ChannelPatch = z.infer<typeof ChannelPatchSchema>;

export const ChannelCreateSchema = z.object({
  niche: z.string().trim().min(3, "Say the niche in a few words").max(120),
  description: z.string().trim().min(10, "A few lines about the channel").max(1500),
  references: z.array(z.string().trim().url("Each reference must be a link").max(300)).min(1, "At least one reference channel").max(3),
  name: z.string().trim().max(60).optional().transform((v) => v || undefined),
});
export type ChannelCreate = z.infer<typeof ChannelCreateSchema>;

/** A folder-safe slug from a name or niche: "Space Facts Daily" → "space-facts-daily". */
export function slugify(s: string): string {
  const slug = s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 40).replace(/-$/, "");
  return SLUG.test(slug) ? slug : `channel-${Date.now().toString(36)}`;
}

/** The cookie value if it's a valid slug (and, given the live channels, one of them), else the default channel. */
export const channelFromCookie = (v: string | undefined | null, live?: ReadonlySet<string>): string =>
  (v && SLUG.test(v) && (!live || live.has(v)) ? v : DEFAULT_CHANNEL);

/**
 * What Launch sets, or why it can't. A Facebook-only channel (owner, 2026-12-24: "directly live") starts from any setup stage
 * with no verdict, samples or YouTube sign-in, on its own counts; every other channel needs its approved samples and sign-in.
 */
export function launchPlan(row: { status: string; settings: unknown; signedIn: boolean }): { shortsPerDay: number; longPerWeek: number; setup: Record<string, unknown>; note: string } | { error: string } {
  const stored = (row.settings ?? {}) as { setup?: unknown };
  const setup = SetupSchema.safeParse(stored.setup);
  const own = ChannelSettingsSchema.safeParse(stored).data ?? {};
  if (own.facebookOnly) {
    if (!["setup", "review"].includes(row.status)) return { error: `This channel is already ${row.status}` };
    return { shortsPerDay: own.dailyVideoTarget ?? 1, longPerWeek: own.longPerWeek ?? 0, setup: setup.data ?? { verdict: null, decision: null }, note: "the first Reel goes out at the Page's next time" };
  }
  const approved = setup.success ? setup.data.review?.approved : null;
  if (!setup.success || setup.data.stage !== "review" || !approved) return { error: "Approve the samples on the Launch review first" };
  if (!row.signedIn) return { error: "Connect YouTube first: the channel has no sign-in yet" };
  return { shortsPerDay: approved.shortsPerDay, longPerWeek: approved.longPerWeek, setup: setup.data, note: "the approved samples go out first" };
}
