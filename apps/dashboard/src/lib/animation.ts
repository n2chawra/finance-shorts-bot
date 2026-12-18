import type { Animation, StoryScore, Video } from "./schemas";

/** The animator's grade as a colour: low under 6, high from 8 (owner, 2026-12-11). */
export function animTone(score: number): "critical" | "warning" | "good" {
  return score < 6 ? "critical" : score >= 8 ? "good" : "warning";
}

/** The story editor's score as a colour: low under 7 (the floor a Short can ship at), high from 8 (its target). */
export function storyTone(score: number): "critical" | "warning" | "good" {
  return score < 7 ? "critical" : score >= 8 ? "good" : "warning";
}

/** "7.4": one decimal, as the manifest gives it. */
export const fmtAnim = (score: number) => score.toFixed(1);

/** The mean animation score of a channel's last `n` Shorts that have one (newest first by creation), or null. */
export function recentAnimation(videos: Pick<Video, "format" | "createdAt" | "status" | "style">[], n = 14): { score: number; count: number } | null {
  const graded = videos
    .filter((v) => v.format === "short" && v.status !== "failed" && v.style.animation)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, n)
    .map((v) => (v.style.animation as Animation).score);
  if (!graded.length) return null;
  return { score: Math.round((graded.reduce((a, b) => a + b, 0) / graded.length) * 10) / 10, count: graded.length };
}

/** The story editor's mean score over a channel's last `n` scored Shorts, and how many shipped under its target, or null. */
export function recentStory(videos: Pick<Video, "format" | "createdAt" | "status" | "style">[], n = 14): { score: number; count: number; under: number } | null {
  const scored = videos
    .filter((v) => v.format === "short" && v.status !== "failed" && v.style.story)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, n)
    .map((v) => v.style.story as StoryScore);
  if (!scored.length) return null;
  const mean = scored.reduce((a, s) => a + s.score, 0) / scored.length;
  return { score: Math.round(mean * 10) / 10, count: scored.length, under: scored.filter((s) => s.verdict === "ship").length };
}
