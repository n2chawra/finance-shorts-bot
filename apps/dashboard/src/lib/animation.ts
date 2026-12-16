import type { Animation, Video } from "./schemas";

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

/** A before/after strip's URL: the repo-relative path `…/videos/<id>/animator/<name>.jpg` the manifest gives becomes
 * `/api/media/<id>/animator-<name>`, served like the thumbnail (local checkout, else the private repo). Anything
 * else (outside the video's animator/ folder) gives null, so the section shows text only. */
export function animImgUrl(videoId: string, repoPath: string | null | undefined): string | null {
  const m = repoPath ? /(?:^|\/)videos\/([^/]+)\/animator\/([\w-]{1,60})\.jpg$/.exec(repoPath) : null;
  return m && m[1] === videoId ? `/api/media/${videoId}/animator-${m[2]}` : null;
}

/** The stored animation with its strips' paths turned into URLs (database rows). */
export function withAnimUrls(videoId: string, a: Animation | null): Animation | null {
  if (!a?.top) return a;
  return { ...a, top: a.top.map((t) => ({ ...t, beforeImg: animImgUrl(videoId, t.beforeImg), afterImg: animImgUrl(videoId, t.afterImg) })) };
}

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
