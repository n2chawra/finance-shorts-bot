/**
 * The Categories page from Postgres (lib/categories.ts): the channel's Shorts (lib/prisma.ts narrows to the switcher's
 * channel) with their category read in SQL (`script->>'story'`, never the whole script: Supabase egress), their views
 * (the live counter, else the Analytics days) and the improver's categories.json from RepoDoc "categories".
 */
import { buildCategories, parseCategoriesDoc, type Categories, type CategoryVideo } from "./categories";
import { prisma } from "./prisma";

export async function getCategories(): Promise<Categories> {
  const [videos, doc] = await Promise.all([
    prisma.video.findMany({
      where: { format: "short", deletedAt: null, status: { notIn: ["failed", "rejected"] } },
      select: { id: true, title: true, status: true, upload: { select: { id: true, publishAt: true, youtubeId: true, liveViews: true } } },
    }),
    prisma.repoDoc.findUnique({ where: { key: "categories" } }),
  ]);
  const ids = videos.map((v) => v.id);
  const uploadIds = videos.flatMap((v) => (v.upload ? [v.upload.id] : []));
  const [stories, sums] = await Promise.all([
    ids.length
      ? prisma.$queryRaw<{ id: string; story: string | null; promo: string | null }[]>`SELECT id, script->>'story' AS story, style->>'promoOf' AS promo FROM "Video" WHERE id = ANY(${ids})`
      : Promise.resolve([]),
    uploadIds.length
      ? prisma.videoStat.groupBy({ by: ["uploadId"], where: { uploadId: { in: uploadIds } }, _sum: { views: true } })
      : Promise.resolve([]),
  ]);
  const storyOf = new Map(stories.filter((s) => !s.promo).map((s) => [s.id, s.story]));
  const viewsOf = new Map(sums.map((s) => [s.uploadId, s._sum.views ?? 0]));
  const rows: CategoryVideo[] = videos.filter((v) => storyOf.has(v.id)).map((v) => ({
    id: v.id, title: v.title, story: storyOf.get(v.id) ?? null, status: v.status,
    publishAt: v.upload?.publishAt.toISOString() ?? null, youtubeId: v.upload?.youtubeId ?? null,
    views: v.upload ? (v.upload.liveViews ?? viewsOf.get(v.upload.id) ?? null) : null,
  }));
  return buildCategories(parseCategoriesDoc(doc?.value), rows);
}
