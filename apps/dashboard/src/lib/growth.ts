/**
 * The weekly loop on the dashboard's Growth loop page (owner, 2026-11-12: "a UI so I can see where the
 * automation is going"). View only. Everything comes from repo files the agents keep, copied into
 * RepoDoc by ingest: improvement/cycle/{backlog,status,recipe}.json, improvement/analysis/pictures.json
 * and generator/prompts/lessons.md.
 */
import { z } from "zod";

const n = z.number().nullable().optional();

export const ChallengerSchema = z.looseObject({
  id: z.string(), kind: z.string().optional(), area: z.string().optional(), metric: z.string().optional(),
  from: z.string().optional(), test: z.string().optional(), why: z.string().optional(),
});
export const CycleRowSchema = z.looseObject({
  cycle: z.number(), id: z.string(), kind: z.string().optional(), started: z.string().optional(), verdict: z.string().nullable().optional(),
  test: z.string().optional(),
});
export const StayedRowSchema = z.looseObject({ cycle: z.number(), champion: n, challenger: n, verdict: z.string().nullable().optional() });

/** One Short in a test, on its side, with the number the test reads from it (improvement/cycle_status.py). */
export const LoopVideoSchema = z.looseObject({
  id: z.string(), title: z.string().nullable().optional(), side: z.enum(["on", "off"]), publishAt: z.string().nullable().optional(),
  counted: z.boolean().default(false), value: n, views: n, thumbnailUrl: z.string().optional(),
});
export type LoopVideo = z.infer<typeof LoopVideoSchema>;

export const LoopStatusSchema = z.object({
  generatedAt: z.string(), cycle: z.number().nullable(), running: z.string().nullable(),
  thresholds: z.object({ keepPoints: z.number(), revertPoints: z.number(), confidence: z.number() }),
  channelStayed14d: n,
  /** the Shorts on each side of every cycle in the history, by experiment id */
  cycleVideos: z.record(z.string(), z.array(LoopVideoSchema)).default({}),
  experiment: z.looseObject({
    id: z.string(), kind: z.string().nullable().optional(), area: z.string().nullable().optional(), description: z.string().nullable().optional(),
    startedAt: z.string().nullable().optional(), metric: z.string(), minPerArm: z.number(), maxDays: z.number(), extended: z.boolean(),
    published: z.object({ on: z.number(), off: z.number() }), counted: z.object({ on: z.number(), off: z.number() }),
    value: z.object({ on: n, off: n }), points: n, pOnBetter: n, days: n, verdict: z.string().nullable().optional(), why: z.string().nullable().optional(),
    videos: z.array(LoopVideoSchema).default([]),
  }).nullable(),
});

export const RecipeSchema = z.object({
  updatedAt: z.string().nullable().optional(),
  rules: z.array(z.looseObject({ id: z.string(), text: z.string(), since: z.string().optional(), from: z.string().optional() })),
  changes: z.array(z.looseObject({ cycle: z.number().optional(), date: z.string().optional(), id: z.string().optional(), verdict: z.string().optional(), change: z.string().optional() })).default([]),
});

export const LessonSchema = z.object({ n: z.number(), title: z.string(), date: z.string().nullable(), source: z.string().nullable(), seen: z.string(), fix: z.string() });

export const PicturesSchema = z.looseObject({
  writtenAt: z.string().optional(),
  lossByPicture: z.array(z.looseObject({ kind: z.string(), drops: n, shorts: n, avgDrop: n })).default([]),
  options: z.array(z.looseObject({ by: z.string(), value: z.string(), n: n, heldAfterHook: n })).default([]),
  worst: z.string().nullable().optional(),
  reference: z.array(z.string()).default([]),
});

/** The owner turned testing off (cycle/backlog.json `paused`, kept while research/formats.json is `strict`):
 * no challenger starts, so the page must not promise a next test (owner, 2026-12-21). */
export const LoopPausedSchema = z.looseObject({ since: z.string().optional(), by: z.string().optional(), why: z.string().optional() });

export const GrowthSchema = z.object({
  source: z.enum(["sample", "database"]),
  paused: LoopPausedSchema.nullable().default(null),
  status: LoopStatusSchema.nullable(),
  running: z.string().nullable(),
  cycle: z.number(),
  challengers: z.array(ChallengerSchema),
  history: z.array(CycleRowSchema),
  stayedByCycle: z.array(StayedRowSchema),
  recipe: RecipeSchema.nullable(),
  lessons: z.array(LessonSchema),
  pictures: PicturesSchema.nullable(),
  /** the 3 reference Shorts, with what the page needs to show them */
  reference: z.array(z.object({ id: z.string(), title: z.string(), thumbnailUrl: z.string(), views: z.number().nullable() })),
  reviewer: z.object({ lastDay: z.string().nullable(), lastSummary: z.string().nullable(), nextRunAt: z.string().nullable() }),
});
export type Growth = z.infer<typeof GrowthSchema>;
export type LoopStatus = z.infer<typeof LoopStatusSchema>;

// the pure helpers live in growth-logic.ts (no zod), so the workers tests can import them
export * from "./growth-logic";
