import { istDay } from "./format";
import type { OpenTopic, Reviewer, ScoredTopic } from "./reviewer";

const DAY = 86_400_000;

/** Sample data for running the dashboard without a database. */
export async function getReviewer(): Promise<Reviewer | null> {
  const day = (back: number) => istDay(Date.now() - back * DAY);
  const open = (feedId: string, title: string, score: number | null, place: number | null, placeWithout: number | null, why: string, lane: OpenTopic["lane"] = "proven", relativeOf: string | null = null): OpenTopic =>
    ({ feedId, title, kindName: "Huge structure against nature", lane, score, why, day: score === null ? null : day(0), relativeOf, place, placeWithout });
  const made = (feedId: string, title: string, score: number, verdict: string | null, plays: number | null, back: number): ScoredTopic =>
    ({ feedId, title, kindName: "Big machine or train at work", score, why: "Huge and fast in the first second, like the river tunnel (48.7K).", day: day(back + 1), was: null, videoId: `v-sample-${feedId}`, postedAt: plays === null ? null : new Date(Date.now() - back * DAY).toISOString(), plays, verdict });
  return {
    writtenAt: new Date(Date.now() - 3_600_000).toISOString(), phase: "steady", judged: 18, passed: 8,
    reviewer: {
      choice: 3,
      open: [
        open("s1", "Mumbai High: a steel city 160 km out at sea", 9, 1, 4, "Monsoon waves slamming its legs, sea force like the Kolkata Metro tunnel (48.7K)."),
        open("s2", "Why the Darjeeling toy train climbs backwards", 6, 2, 1, "A train running backwards looks wrong in one second."),
        open("s3", "Three hours of snow on the Zojila pass", 7, 3, 2, "A snow cutter chewing a wall taller than a truck.", "relative", "v-sample-m2"),
        open("s4", "What the Maruti factory does with one steel sheet", 3, 4, 3, "A familiar factory tour, nothing impossible in the first frame."),
        open("s5", "The 80 tonne stone on top of Brihadeeswarar", 8, null, null, "One slip and the temple is crushed."),
        open("s6", "Konark's wheels are clocks", null, null, null, "", "new"),
      ],
      log: [
        made("m1", "Alang: why ships drive onto the beach", 9, null, null, 0), made("m2", "Who saved the Kedarnath temple?", 8, "breakout", 6094, 1),
        made("m3", "Two trains on one track", 8, "moving", 2993, 1), made("m4", "Goli ki awaaz", 6, "stuck", 569, 2),
        { ...made("s2", "Why the Darjeeling toy train climbs backwards", 6, null, null, 0), videoId: null, was: { score: 4, day: day(2) } },
      ],
    },
  };
}
