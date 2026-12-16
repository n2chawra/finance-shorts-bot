import { z } from "zod";

/** `feed_id`: the research or Scout feed topic the video was made from, if any. */
const Topic = z.object({ title: z.string().min(1), category: z.string().min(1), feed_id: z.string().optional() });

/** Shorts are v-YYYYMMDD-NN, long-form videos L-YYYYMMDD-NN. */
export const VIDEO_ID = /^(v|L)-\d{8}-\d{2,}$/;

/** A video's format from its id: a failed manifest has no `format`, but its id says it (L- is long). */
export function formatOfId(id: string): "short" | "long" {
  return id.startsWith("L-") ? "long" : "short";
}

const Step = z.object({
  agent: z.string(),
  status: z.enum(["ok", "failed", "skipped"]),
  startedAt: z.string(),
  finishedAt: z.string(),
  notes: z.array(z.string()),
});

/** A repo-relative path inside the repo (no leading slash, no `..`). */
const RepoPath = z.string().regex(/^(?!\/)(?!.*\.\.)[\w./-]+\.(jpe?g|png|webp)$/i);

/** One of the animator's biggest improvements on a beat. */
export const AnimationTop = z.object({
  id: z.string().min(1),
  before: z.number().min(0).max(10),
  after: z.number().min(0).max(10),
  changed: z.string(),
  beforeImg: RepoPath.optional().catch(undefined),
  afterImg: RepoPath.optional().catch(undefined),
});

/** The animator's grades for one video, kept by ingest as Video.style.animation. */
export const Animation = z.object({
  score: z.number().min(1).max(10),
  min: z.number().min(1).max(10),
  beats: z.number().int().nonnegative(),
  reworked: z.number().int().nonnegative(),
  /** Rework rounds the animator ran (2026-12-12). */
  rounds: z.number().int().nonnegative().optional().catch(undefined),
  /** Its biggest improvements, by gain (up to 3): the beat, its score before and after, what changed, and
   * repo-relative strips of the beat before and after (committed JPGs; may be absent). */
  top: z.array(AnimationTop).max(3).optional().catch(undefined),
});
export type Animation = z.infer<typeof Animation>;

/** The story editor's scores for one Short (generator/story_review.py, 2026-12-16), kept by ingest as Video.style.story:
 * the overall score (mean of the six, 1 decimal), each part, rewrite rounds, the verdict (pass at 8+, ship at 7+ after 3
 * rounds), the most surprising true thing in the script and the angle picked at plan time. */
export const StoryScore = z.object({
  score: z.number().min(1).max(10),
  scores: z.object({ hook: z.number(), angle: z.number(), insight: z.number(), stakes: z.number(), surprise: z.number(), curiosity: z.number(), specific: z.number() }),
  rounds: z.number().int().nonnegative(),
  verdict: z.enum(["pass", "ship", "continue", "fail"]),
  wow: z.string().optional().catch(undefined),
  angle: z.string().optional().catch(undefined),
});
export type StoryScore = z.infer<typeof StoryScore>;

/** videos/<id>/manifest.json for a video that passed every check (written by `generator.run ship`). */
export const ShippedManifest = z.object({
  id: z.string().regex(VIDEO_ID),
  createdAt: z.string(),
  status: z.literal("qa_passed"),
  template: z.string(),
  topic: Topic,
  title: z.string().min(1),
  description: z.string(),
  hashtags: z.array(z.string()),
  hookStyle: z.string(),
  cta: z.string(),
  seed: z.number().int(),
  format: z.enum(["short", "long"]).default("short"),
  style: z.object({ palette: z.string(), genre: z.string(), key: z.string(), bpm: z.number(), voice: z.string().nullish(),
    arms: z.record(z.string(), z.string()).nullish() }),   // the variant system's options (improvement/arms.py)
  /** A/B experiment variants this video was rendered with ({id: "on"|"off"}); see generator/experiments.py. */
  experiments: z.record(z.string(), z.enum(["on", "off"])).optional(),
  durationSec: z.number().positive(),
  checks: z.array(z.object({ checker: z.enum(["number_check", "fact_review", "qa_review"]), passed: z.boolean(), notes: z.array(z.string()) })).length(3),
  agentRuns: z.array(Step),
  release: z.object({ tag: z.string(), asset: z.string() }),
  /** A breaking-news or trending video (generator/topics.py `urgency`): it goes to the front of the
   * upload queue while `until` (an IST day) has not passed, because news loses half its first-day
   * views in about seven hours. */
  priority: z.object({ level: z.enum(["breaking", "trending"]), until: z.string() }).optional(),
  /** A promo Short: the long video it promotes (generator/promo.py). The publisher sends it once that long is up. */
  promoOf: z.string().regex(/^L-\d{8}-\d{2,}$/).optional(),
  /** Three thumbnails for YouTube's Test & Compare (long videos), each with the angle it leads with. */
  // and since 2026-10-26 its type (grid, ladder, extremes, face, scene: renderer/thumbs.py), so wins are tracked per type
  // since 2026-11-11 three for the owner to pick from, each with its pattern, Studio's score and why, and Studio's pick
  thumbnails: z.array(z.object({ file: z.string().regex(/^thumbnail(-[bc])?\.png$/), angle: z.string().nullable(), layout: z.string().nullable().optional(),
    pattern: z.string().nullish(), score: z.number().min(1).max(10).nullish(), why: z.string().nullish(), picked: z.boolean().nullish() })).max(3).optional(),
  /** The animator step's grades (2026-12-11): mean beat score (1 decimal), the lowest beat, beats graded and beats it
   * reworked. Older manifests have none; a malformed one is dropped rather than holding the video back. */
  animation: Animation.optional().catch(undefined),
  /** The story editor's scores (2026-12-16). Older manifests and long videos have none; a malformed one is dropped. */
  story: StoryScore.optional().catch(undefined),
});

/** Manifest of a video that was given up on (written by `generator.run fail`). */
export const FailedManifest = z.object({
  id: z.string().regex(VIDEO_ID),
  createdAt: z.string(),
  status: z.literal("failed"),
  failReason: z.string(),
  template: z.string(),
  topic: Topic,
  title: z.string(),
  agentRuns: z.array(Step),
});

export const Manifest = z.discriminatedUnion("status", [ShippedManifest, FailedManifest]);
export type Manifest = z.infer<typeof Manifest>;
export type ShippedManifest = z.infer<typeof ShippedManifest>;
