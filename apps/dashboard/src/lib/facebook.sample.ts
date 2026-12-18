import { getChannel } from "./channels.sample";
import { DEFAULT_CHANNEL } from "./channels";
import { buildFacebook, type Facebook, type FacebookAll, type FbStatIn, type Social, type SocialItem } from "./facebook";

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

/** Sample data for running the dashboard without a database: eight Reels over four days. */
export async function getFacebook(scale = 1, page: { name: string; link: string | null; times: string[] } = { name: "Kaise Chalta Hai", link: "https://www.facebook.com/KaiseChaltaHaibhai3d", times: ["13:00", "19:00"] }, channel: string = DEFAULT_CHANNEL): Promise<Facebook> {
  const now = Date.now();
  const titles = ["Bijli ke taar dheele kyon?", "Cannula ki sui nikal gayi, phir?", "SIM phenk di, phir bhi pakda", "Cylinder ki badboo", "Dialysis kaise hota hai?", "Expressway challan", "Vande Bharat barf mein", "Escalator ki seedhi"];
  const videos = titles.map((title, i) => ({ id: `v-sample-${i + 1}`, title, durationSec: 40, reelId: String(1e15 + i), postedAt: new Date(now - (i * 12 + 3) * HOUR).toISOString(), manual: i > 4, ytViews: [820, 1430, 610, 2900, 540, 1210, 760, 980][i] }));
  const stats: FbStatIn[] = [];
  videos.forEach((v, i) => {
    const top = Math.round([640, 2100, 300, 1800, 220, 950, 410, 700][i]! * scale);
    const age = (now - Date.parse(v.postedAt!)) / HOUR;
    for (let h = 2; h <= age; h += 6) {
      const k = Math.min(1, h / 36);
      stats.push({ videoId: v.id, at: new Date(Date.parse(v.postedAt!) + h * HOUR), plays: Math.round(top * k), reach: Math.round(top * k * 0.8),
        avgWatchMs: 9000 + i * 1300, likes: Math.round(top * k * 0.04), comments: Math.round(top * k * 0.004), shares: Math.round(top * k * 0.01), followers: Math.round(top * k * 0.003) });
    }
  });
  const pages = [0, 1, 2, 3, 4, 5].map((i) => ({ ...page, at: new Date(now - (5 - i) * 12 * HOUR), followers: Math.round((5 + i * 3) * scale) }));
  return buildFacebook(true, pages, videos, stats, now, await sampleSocial(channel, scale, now));
}

/** The All Facebook pages tab without a database: the three Pages, at different sizes. */
export async function getFacebookAll(): Promise<FacebookAll> {
  const pages = [
    { channel: "kaise-chalta-hai", channelName: "Kaise Chalta Hai", scale: 1, page: { name: "Kaise Chalta Hai", link: "https://www.facebook.com/KaiseChaltaHaibhai3d", times: ["13:00", "19:00"] } },
    { channel: "india-maps", channelName: "Naksha Bharat", scale: 0.6, page: { name: "Naksha Bharat", link: null, times: ["13:00", "20:30"] } },
    { channel: "how-tech-and-ai-actually-work-chips-ai-p", channelName: "A Billion Switches", scale: 0.25, page: { name: "A Billion Switches", link: null, times: ["05:30", "07:30"] } },
  ];
  return { pages: await Promise.all(pages.map(async (p) => ({ channel: p.channel, channelName: p.channelName, ...(await getFacebook(p.scale, p.page, p.channel)) }))) };
}
