/**
 * The queue is read pick-first (the owner's pick, then queuePosition), here, in ingest and in publish.
 * So after the owner drags the list, a pick that is no longer first of its format would snap the picked
 * video back to the top and undo the drag (auditor dui-013). A drag is the owner's newer word: keep a
 * pick only while that video is still first of its format. No imports, so the workers tests can load it.
 */
export function picksToClear(order: { id: string; format: string; picked: boolean }[]): string[] {
  const first = new Map<string, string>();
  for (const v of order) if (!first.has(v.format)) first.set(v.format, v.id);
  return order.filter((v) => v.picked && first.get(v.format) !== v.id).map((v) => v.id);
}

/** A queued video's number as the Queue page shows it: its place among the queue's videos of its own
 * format (the queue arrives in pick-first order), from 1; null when it isn't in the queue. Shorts and
 * long videos are numbered separately, so a long video's global queuePosition is not its number (dui-009). */
export function queueNumber(queue: { id: string; format: string }[], id: string): number | null {
  const v = queue.find((x) => x.id === id);
  if (!v) return null;
  const long = v.format === "long";
  const i = queue.filter((x) => (x.format === "long") === long).findIndex((x) => x.id === id);
  return i + 1;
}
