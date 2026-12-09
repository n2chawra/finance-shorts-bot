/**
 * A long video's chapters for the dashboard's Long videos tab (`Video.chapters`, owner 2026-12-09):
 * [{ title, startSec }] in order, the first at 0, measured on the final rendered video.
 *
 * Where they come from: Studio writes the chapter list YouTube shows into the description after the full render
 * (agents/studio.md step 7: "Chapters:" then "0:00 Title" lines), from `chapters` in the video's render.json
 * (renderer/remotion.py `chapters`, timeline frames / fps). Every long video ships both files. The description is
 * what viewers see, so its titles and chapter count win; render.json only sharpens the starts to a tenth of a
 * second when its list is the same chapters (same count, each start within 2 s). Until 2026-12-02 most long
 * videos' render.json listed only "Intro" (directed beats had no chapter marker), so their starts are the
 * description's whole seconds.
 */
import { z } from "zod";

export type Chapter = { title: string; startSec: number };

/** "1:05" or "1:02:03" → seconds. */
function seconds(stamp: string): number {
  return stamp.split(":").reduce((a, p) => a * 60 + Number(p), 0);
}

const LINE = /^[ \t]*(\d{1,2}(?::\d{2}){1,2})[ \t]+(?:[-–—|][ \t]*)?(\S.*?)[ \t]*$/;

/** The chapter list in a description: the run of "m:ss Title" lines that starts at 0:00, in ascending order.
 * [] when there is none (or it is not a valid YouTube list: fewer than two, or not ascending). */
export function descriptionChapters(description: string | null | undefined): Chapter[] {
  const lines = (description ?? "").split(/\r?\n/);
  const first = lines.findIndex((l) => { const m = LINE.exec(l); return m !== null && seconds(m[1]!) === 0; });
  if (first < 0) return [];
  const out: Chapter[] = [];
  for (const l of lines.slice(first)) {
    const m = LINE.exec(l);
    if (!m) break;
    out.push({ title: m[2]!, startSec: seconds(m[1]!) });
  }
  const ascending = out.every((c, i) => i === 0 || c.startSec > out[i - 1]!.startSec);
  return out.length >= 2 && ascending ? out : [];
}

/** render.json's `chapters` (renderer/remotion.py): [{ title, start }] in seconds from the timeline. */
export const RenderChapters = z.array(z.object({ title: z.string(), start: z.number().nonnegative() }));

/** A long video's chapters from its description and its render report's list (either may be missing). */
export function videoChapters(description: string | null | undefined, rendered: unknown): Chapter[] {
  const parsed = RenderChapters.safeParse(rendered);
  const timeline = parsed.success ? parsed.data : [];
  const told = descriptionChapters(description);
  if (told.length) {
    const same = timeline.length === told.length && told.every((c, i) => Math.abs(timeline[i]!.start - c.startSec) < 2);
    return same ? told.map((c, i) => ({ title: c.title, startSec: i === 0 ? 0 : timeline[i]!.start })) : told;
  }
  // no list in the description: the timeline's, if it has real chapters (not "Intro" alone)
  return timeline.length >= 2 ? timeline.map((c, i) => ({ title: c.title, startSec: i === 0 ? 0 : c.start })) : [];
}
