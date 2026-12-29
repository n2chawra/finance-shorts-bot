import { matches, type SearchResult } from "./search";

/** Sample search data (no database): two channels with a few videos each. */
const channels = [
  { id: "how-tech-and-ai-actually-work-chips-ai-p", name: "A Billion Switches", status: "active" },
  { id: "kaise-chalta-hai", name: "Kaise Chalta Hai", status: "active" },
];
const name = (id: string) => channels.find((c) => c.id === id)!.name;
const v = (id: string, title: string, status: string, channelId: string, views: number | null, format = "short") =>
  ({ id, title, status, format, channelId, channelName: name(channelId), views });

const videos = [
  v("v-20261117-02", "How a phone chip fits 15 billion switches", "published", "how-tech-and-ai-actually-work-chips-ai-p", 3480),
  v("v-20261119-03", "What actually happens when you ask an AI a question", "queued", "how-tech-and-ai-actually-work-chips-ai-p", null),
  v("L-20261119-01", "How a dam holds back a river", "rendered", "kaise-chalta-hai", null, "long"),
  v("v-20261119-04", "How a pressure cooker whistles", "queued", "kaise-chalta-hai", null),
];

export function sampleSearch(q: string): SearchResult {
  return {
    channels: channels.filter((c) => matches(q, c.name, c.id)),
    videos: videos.filter((x) => matches(q, x.title, x.id)).slice(0, 20),
  };
}
