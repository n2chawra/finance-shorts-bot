import { getChannel } from "./channels.sample";
import { DEFAULT_CHANNEL } from "./channels";
import { buildFacebook, istDayOf, summaryOf, type Facebook, type FacebookAll, type FbAudience, type FbPageDay, type FbPulse, type FbReelIn, type ReelJudge, type Social, type SocialItem } from "./facebook";

const HOUR = 3_600_000;

const SOCIAL_FORMATS = [["cutaway", "A dam cut open"], ["why_built", "Why the Pamban bridge lifts"], ["quiz", "Which tunnel is this?"], ["fact", "The lock gates weigh 400 t"], ["answer", "It is the Atal Tunnel"]] as const;

/** Four days of image posts and Stories, with one that failed. */
async function sampleSocial(channel: string, scale: number, now: number): Promise<Social> {
  const own = (await getChannel(channel))?.settings;
  const times = ["09:00", "16:00", "10:00", "14:00", "21:00"];
  const items: SocialItem[] = [];
  for (let d = 0; d < 4; d++) {
    const day = new Date(now + 330 * 60_000 - d * 24 * HOUR).toISOString().slice(0, 10);
    SOCIAL_FORMATS.forEach(([format, title], i) => {
      const at = Date.parse(`${day}T${times[i]}:00+05:30`);
      if (at > now) return;
      const failed = d === 1 && i === 1, k = scale * Math.min(1, (now - at) / (36 * HOUR)) * (i < 2 ? 1 : 0.3);
      const v = (x: number) => (failed ? null : Math.round(x * k));
      items.push({ id: `S-${day.replaceAll("-", "")}-kch-${i + 1}`, kind: i < 2 ? "post" : "story", format, title, slot: `${day} ${times[i]}`, state: failed ? "failed" : "posted", tries: failed ? 3 : 1,
        error: failed ? "Facebook POST photos: 400 Invalid parameter (code 100)" : null, url: failed ? null : "https://www.facebook.com/", postedAt: failed ? null : new Date(at + 20 * 60_000).toISOString(),
        reach: v(1400 - d * 90), views: v(1900 - d * 90), reactions: v(62), comments: v(9), shares: v(21), clicks: v(48) });
    });
  }
  return { channel, slots: { posts: { enabled: true, times: ["09:00", "16:00"] }, stories: { enabled: true, quiz: "10:00", fact: "14:00", answer: "21:00" } },
    on: { posts: own?.socialPosts !== false, stories: own?.socialStories !== false }, items: items.sort((a, b) => b.slot.localeCompare(a.slot)) };
}

type SampleReel = [title: string, plays: number, story: string | null, durationSec: number];
/** Newest first: most Reels stall at Facebook's test audience, some break out; one is a long video. */
const REELS: SampleReel[] = [
  ["Bijli ke taar dheele kyon?", 260, "how_it_works", 41], ["Cannula ki sui nikal gayi, phir?", 265, "how_it_works", 38],
  ["Atal Tunnel ke andar kya hai?", 4200, "famous_inside", 52], ["SIM phenk di, phir bhi pakda", 231, "why_shaped", 29],
  ["Amul ki factory mein ek ghanta", 1850, "famous_inside", 47], ["Cylinder ki badboo", 288, "how_it_works", 34],
  ["Pamban Bridge kaise uthta hai?", 24600, "famous_inside", 55], ["Dialysis kaise hota hai?", 214, "how_it_works", 58],
  ["Expressway challan", 302, "why_shaped", 27], ["Parle-G ki factory", 1240, "famous_inside", 49],
  ["Vande Bharat barf mein", 247, "how_it_works", 44], ["Bhakra Dam kata hua", 6800, "famous_inside", 53],
  ["Escalator ki seedhi", 208, "why_shaped", 33], ["Taj Mahal ki neev", 276, "famous_inside", 62],
  ["Lift ka taar toot gaya?", 3100, "how_it_works", 39], ["Railway track par patthar", 229, "why_shaped", 28],
  ["Pressure cooker ki seeti", 259, "how_it_works", 36], ["Gol manhole kyon?", 1420, "why_shaped", 31],
  ["Dam ke darwaze: poori kahani", 2600, null, 420], ["Fan ulta kyon ghoomta hai?", 243, "how_it_works", 42],
];
const STORY_NAMES = { how_it_works: "How a machine works inside", famous_inside: "Famous places inside", why_shaped: "Why is it built like this?" };
const YT_VIEWS = [820, 1430, 610, 2900, 540, 1210, 760, 980];

/** The Reel judge's report, with every status and lane. */
function sampleJudge(now: number): ReelJudge {
  const day = (k: number) => istDayOf(now + k * 24 * HOUR);
  return {
    writtenAt: new Date(now - HOUR).toISOString(), judged: 28, passed: 7, week: { judged: 12, passed: 4 }, prevWeek: { judged: 13, passed: 2 },
    kinds: [
      { id: "landmark_inside", name: "Famous landmarks cut open", status: "proven", judged: 7, passed: 5, best: 24600, restUntil: null, why: "5 of 7 passed" },
      { id: "brand_factory", name: "Famous brand factories", status: "testing", judged: 3, passed: 1, best: 1850, restUntil: null, why: "1 of 3 passed" },
      { id: "defence", name: "Defence machines from inside", status: "new", judged: 0, passed: 0, best: null, restUntil: null, why: "Not tried yet" },
      { id: "home_gadget", name: "Everyday things at home", status: "resting", judged: 8, passed: 0, best: 302, restUntil: day(12), why: "None of 8 passed" },
    ],
    lanes: { window: 14, target: { proven: 8, relative: 4, new: 2 }, made: { proven: 5, relative: 4, new: 3 }, due: "proven" },
    next: [
      { feedId: "t-1", title: "Howrah Bridge bina nut-bolt ke kaise khada hai?", kindName: "Famous landmarks cut open", lane: "proven", why: "Same kind as Pamban Bridge, 24,600 plays" },
      { feedId: "t-2", title: "Haldiram ki bhujia kaise banti hai?", kindName: "Famous brand factories", lane: "relative", why: "Close to the Amul factory, 1,850 plays" },
      { feedId: "t-3", title: "INS Vikrant ke andar", kindName: "Defence machines from inside", lane: "new", why: "A kind we haven't tried" },
    ],
    changes: [
      { at: day(-1), kind: "home_gadget", name: "Everyday things at home", from: "testing", to: "resting", why: "None of 8 passed 1,000 plays" },
      { at: day(-3), kind: "landmark_inside", name: "Famous landmarks cut open", from: "testing", to: "proven", why: "3 of 4 passed 1,000 plays" },
    ],
  };
}

/** Sample data for running the dashboard without a database: twenty Reels over 18 days. `scale` moves the breakouts only: a
 * smaller Page's Reels stall at the same test audience. */
export async function getFacebook(scale = 1, page: { name: string; link: string | null; times: string[] } = { name: "Kaise Chalta Hai", link: "https://www.facebook.com/KaiseChaltaHaibhai3d", times: ["13:00", "19:00"] }, channel: string = DEFAULT_CHANNEL): Promise<Facebook> {
  const now = Date.now(), dayAt = (back: number) => istDayOf(now - back * 24 * HOUR);
  const grown = REELS.map(([title, plays, story, durationSec], i) => {
    // one posted 3 hours ago, the rest from yesterday back in the Page's slots
    const back = 1 + Math.floor((i - 1) * 0.9);
    const posted = i === 0 ? now - 3 * HOUR : Date.parse(`${dayAt(back)}T${page.times[(i + 1) % page.times.length]}:00+05:30`);
    const top = plays >= 1000 ? Math.max(200 + i * 5, plays * scale) : plays;
    // most of a Reel's plays come in its first two days
    const at = (t: number) => (t <= posted ? 0 : Math.round(top * (1 - Math.exp(-(t - posted) / (14 * HOUR)))));
    return { i, title, story, durationSec, posted, at };
  });
  const reels = grown.map(({ i, title, story, durationSec, posted, at }): FbReelIn => {
    const age = (now - posted) / HOUR, plays = at(now), held = 0.2 + ((i * 7) % 10) * 0.03;
    const curve = Array.from({ length: 40 }, (_, k) => Math.round((held + (1 - held) * Math.exp((-k / 39) * (3 + (i % 4)))) * (1 - (0.25 * k) / 39) * 1000) / 1000);
    return { id: `v-sample-${i + 1}`, title, format: durationSec > 180 ? "long" : "short", story, durationSec, reelId: String(1e15 + i), postedAt: new Date(posted).toISOString(), manual: i > 14,
      plays, plays24: age >= 25 ? at(posted + 25 * HOUR) : null, plays48: age >= 49 ? at(posted + 49 * HOUR) : null, reach: Math.round(plays * 0.8),
      avgWatchSec: Math.round((curve.reduce((a, b) => a + b, 0) / curve.length) * durationSec * 10) / 10,
      likes: Math.round(plays * 0.04), comments: Math.round(plays * 0.004), shares: Math.round(plays * 0.01), follows: Math.round(plays * 0.003), followerViews: Math.round(plays * 0.012), otherViews: Math.round(plays * 0.95),
      ytViews: YT_VIEWS[i % YT_VIEWS.length]!, readAt: new Date(now - HOUR).toISOString(), retention: i % 5 === 0 ? null : curve };
  });
  const oldest = Math.min(...grown.map((r) => r.posted)), days = { plays: [] as { day: string; plays: number }[], followers: [] as { day: string; followers: number }[] };
  for (let back = Math.round((Date.parse(dayAt(0)) - Date.parse(istDayOf(oldest))) / (24 * HOUR)); back >= 0; back--) {
    const day = dayAt(back), start = Date.parse(`${day}T00:00:00+05:30`), end = Math.min(now, start + 24 * HOUR);
    const total = (t: number) => grown.reduce((a, r) => a + r.at(t), 0);
    days.plays.push({ day, plays: total(end) - total(start) });
    days.followers.push({ day, followers: Math.round(12 * scale + total(end) * 0.0035) });
  }
  // the Page's own days: 70 of them, growing, the newest two days old
  const history = Array.from({ length: 70 }, (_, k): FbPageDay => {
    const views = Math.round((900 + k * 160) * scale * (1 + 0.35 * Math.sin(k * 1.7)));
    return { day: dayAt(71 - k), views, followerViews: Math.round(views * 0.006), reach: Math.round(views * 0.82), watchMin: Math.round(views * 0.22), views30s: Math.round(views * 0.23),
      reactions: Math.round(views * 0.007), follows: Math.round(views * 0.0016), unfollows: k % 6 === 0 ? 1 : 0, visits: Math.round(views * 0.004) };
  });
  const months = [...new Set(history.map((d) => d.day.slice(0, 7)))].map((month) => {
    const of = history.filter((d) => d.day.startsWith(month));
    return { month, views: of.reduce((a, d) => a + d.views!, 0), from: of[0]!.day };
  });
  const views = { days: history.map((d) => ({ day: d.day, views: d.views! })), months };
  const audience: FbAudience = { at: new Date(now - HOUR).toISOString(), days: 7,
    countries: ([["IN", 208, 151], ["PK", 42, 39], ["BD", 5, 5], ["SA", 3, 1], ["NP", 1, 1], ["AE", 1, 0], ["US", 1, 1]] as const).map(([code, followers, prev]) => ({ code, followers, prev })),
    cities: ([["Delhi, India", 14, 9], ["Lahore, Pakistan", 9, 9], ["Patna, Bihar, India", 8, 4], ["Mumbai, Maharashtra, India", 7, 5], ["Lucknow, Uttar Pradesh, India", 5, null], ["Dubai, United Arab Emirates", 1, null]] as const).map(([name, followers, prev]) => ({ name, followers, prev })) };
  return buildFacebook({ hasPage: true, history, views, audience, page: { ...page, followers: days.followers.at(-1)?.followers ?? null }, days, reels, storyNames: STORY_NAMES, judge: sampleJudge(now), social: await sampleSocial(channel, scale, now) }, now);
}

/** The All Facebook pages tab without a database: two Pages, at different sizes. */
export async function getFacebookAll(): Promise<FacebookAll> {
  const pages = [
    { channel: "kaise-chalta-hai", channelName: "Kaise Chalta Hai", scale: 1, page: { name: "Kaise Chalta Hai", link: "https://www.facebook.com/KaiseChaltaHaibhai3d", times: ["13:00", "19:00"] } },
    { channel: "how-tech-and-ai-actually-work-chips-ai-p", channelName: "A Billion Switches", scale: 0.25, page: { name: "A Billion Switches", link: null, times: ["05:30", "07:30"] } },
  ];
  const rows = await Promise.all(pages.map(async (p) => summaryOf(p.channel, p.channelName, await getFacebook(p.scale, p.page, p.channel))));
  return { pages: rows.sort((a, b) => (b.growth.plays ?? -1) - (a.growth.plays ?? -1) || (b.page?.followers ?? 0) - (a.page?.followers ?? 0)) };
}

export async function getFacebookPulse(): Promise<FbPulse | null> {
  const d = await getFacebook();
  return d.history.length ? { followers: d.page?.followers ?? null, days: d.history.map(({ day, views, follows, unfollows }) => ({ day, views, follows, unfollows })),
    months: d.views.months.map(({ month, views }) => ({ month, views, days: d.history.filter((x) => x.day.startsWith(month)).length })) } : null;
}
