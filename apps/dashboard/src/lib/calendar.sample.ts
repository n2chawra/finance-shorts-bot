import { monthSpan, socialTimesOf, type Calendar, type CalendarItem } from "./calendar";
import { istDayOf } from "./facebook";
import { getFacebook } from "./facebook.sample";

/** The Calendar without a database: the sample Page's Reels, image posts and Stories of one month, one Short ready and the next image post made. */
export async function getCalendar(month: string): Promise<Calendar> {
  const f = await getFacebook(), now = Date.now(), { from, to } = monthSpan(month);
  const items: CalendarItem[] = [
    ...f.reels.map((r): CalendarItem => ({ id: r.id, what: r.format === "long" ? "long" : "reel", title: r.title, at: r.postedAt!, state: "posted", url: r.url,
      plays: r.plays, reach: r.reach, likes: r.likes, comments: r.comments, shares: r.shares })),
    // one image post and the fact Story a day, and the failed one
    ...f.social.items.filter((x) => x.state === "failed" || /09:00|14:00/.test(x.slot)).map((x): CalendarItem => ({ id: x.id, what: x.kind, title: x.title,
      at: x.postedAt ?? new Date(`${x.slot.replace(" ", "T")}:00+05:30`).toISOString(), state: x.state === "failed" ? "failed" : "posted", url: x.url,
      plays: null, reach: x.reach, likes: x.reactions, comments: x.comments, shares: x.shares })),
  ].filter((x) => { const t = Date.parse(x.at); return t >= from.getTime() && t < to.getTime(); });
  const days = f.daily.filter((d) => d.day.startsWith(month) && d.followers !== null), before = f.daily.filter((d) => d.day < `${month}-01` && d.followers !== null).at(-1);
  const start = before ?? days[0], last = days.at(-1);
  const times = f.page?.times ?? [], slots = socialTimesOf(f.social.slots, f.social.on);
  const next = istDayOf(now + 86_400_000);
  return {
    month, hasPage: true, items,
    followers: { gained: start && last && start !== last ? last.followers! - start.followers! : null, since: before || !start || start === last ? null : start.day },
    times, ...slots, facebookOnly: false, paused: false, ready: 1,
    queue: [{ id: "v031", title: "The sample Short that goes out next", createdAt: new Date(now).toISOString() }],
    plan: slots.postTime ? [{ id: `S-${next.replaceAll("-", "")}-kch-1`, what: "post", slot: `${next} ${slots.postTime}`, title: "The sample image post for tomorrow", caption: "Its caption" }] : [], planFailed: false,
    // every slot that passed had its Reel
    taken: [now - 86_400_000, now].flatMap((t) => times.map((hm) => `${istDayOf(t)} ${hm}`)).filter((s) => Date.parse(`${s.replace(" ", "T")}:00+05:30`) <= now),
  };
}
