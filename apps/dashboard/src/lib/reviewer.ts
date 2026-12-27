/**
 * The Reel reviewer page (owner, 2026-12-27): the nightly reviewer (agents/reel_reviewer.md) scores every open topic 1-10,
 * the score moves the topic in the order the video runs follow, and the Reels show if it was right. generator/reeljudge.py
 * writes all of it into metrics/reel-judge.json (`reviewer`), which Ingest copies to RepoDoc "reelJudge".
 */
import { z } from "zod";

import { LANES } from "./facebook";

const str = z.string().nullish();
const num = z.number().nullish();

const OpenSchema = z.object({
  feedId: z.string(), title: z.string(), kindName: str, lane: z.enum([...LANES, "resting"]),
  score: num, why: str, day: str, relativeOf: str,
  /** place in the order to make them, with and without the reviewer's score; null while another rule refuses the topic */
  place: num, placeWithout: num,
});
export type OpenTopic = z.infer<typeof OpenSchema>;

const LogSchema = z.object({
  feedId: z.string(), title: z.string(), kindName: str, score: z.number(), why: str, day: z.string(),
  was: z.object({ score: z.number(), day: z.string() }).nullish(),
  videoId: str, postedAt: str, plays: num, verdict: str,
});
export type ScoredTopic = z.infer<typeof LogSchema>;

export const ReviewerSchema = z.object({
  writtenAt: z.string(), phase: str, judged: z.number(), passed: z.number(),
  reviewer: z.object({ choice: z.number(), open: z.array(OpenSchema), log: z.array(LogSchema) }),
});
export type Reviewer = z.infer<typeof ReviewerSchema>;
/** The API's answer: null on a channel whose topics the reviewer doesn't score. */
export const ReviewerAnswerSchema = ReviewerSchema.nullable();

export const reviewerOf = (value: unknown): Reviewer | null => ReviewerSchema.safeParse(value).data ?? null;

const passedPlays = (t: ScoredTopic) => t.verdict === "moving" || t.verdict === "breakout";
const isJudged = (t: ScoredTopic) => passedPlays(t) || t.verdict === "stuck";

/** Judged Reels the reviewer had scored, needed before the page says it is right or wrong. */
export const ENOUGH = 8;
export const BANDS = [
  { id: "high", label: "7 to 10", min: 7, max: 10 },
  { id: "middle", label: "5 and 6", min: 5, max: 6.99 },
  { id: "low", label: "1 to 4", min: 0, max: 4.99 },
] as const;

export type Band = { id: (typeof BANDS)[number]["id"]; label: string; made: number; judged: number; passed: number };

/** What the topics it scored did as Reels, by score, and the Page's Reels it never scored to compare with. */
export function outcome(d: Reviewer): { bands: Band[]; judged: number; passed: number; before: { judged: number; passed: number }; verdict: "early" | "works" | "no better" | "unclear" } {
  const made = d.reviewer.log.filter((t) => t.videoId);
  const bands = BANDS.map(({ id, label, min, max }) => {
    const mine = made.filter((t) => t.score >= min && t.score <= max);
    return { id, label, made: mine.length, judged: mine.filter(isJudged).length, passed: mine.filter(passedPlays).length };
  });
  const judged = made.filter(isJudged).length, passed = made.filter(passedPlays).length;
  const before = { judged: Math.max(0, d.judged - judged), passed: Math.max(0, d.passed - passed) };
  const high = bands[0]!;
  const rest = { judged: before.judged + judged - high.judged, passed: before.passed + passed - high.passed };
  let verdict: "early" | "works" | "no better" | "unclear" = "early";
  if (high.judged >= ENOUGH && rest.judged >= ENOUGH) {
    const gap = high.passed / high.judged - rest.passed / rest.judged;
    verdict = gap >= 0.15 ? "works" : gap <= 0 ? "no better" : "unclear";
  }
  return { bands, judged, passed, before, verdict };
}

/** The newest day it scored anything (YYYY-MM-DD). */
export const lastReview = (d: Reviewer): string | null =>
  [...d.reviewer.open.map((t) => t.day), ...d.reviewer.log.map((t) => t.day)].filter((x): x is string => Boolean(x)).sort().at(-1) ?? null;

/** Research skips some nights, so two days without a score is normal and three is not. */
export const isLate = (last: string | null, today: string): boolean => !last || Date.parse(today) - Date.parse(last) > 2 * 86_400_000;

/** Topics among the first `choice` only because of its score, and the ones it pushed out. */
export function swapped(d: Reviewer): { inn: OpenTopic[]; out: OpenTopic[] } {
  const top = (p: number | null | undefined) => p != null && p <= d.reviewer.choice;
  return { inn: d.reviewer.open.filter((t) => top(t.place) && !top(t.placeWithout)), out: d.reviewer.open.filter((t) => !top(t.place) && top(t.placeWithout)) };
}
