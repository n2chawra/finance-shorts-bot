/**
 * The Categories page (owner, 2026-12-25): only the channel's fixed mix, how many of every 14 Shorts each category gets.
 * The source is the mix itself, `channels/<slug>/research/formats.json`, read live (lib/categories.db.ts). RepoDoc
 * "categories" is not used: the improver stopped writing it when the mixes became final, so it still holds the old ones.
 */
import { z } from "zod";

const num = z.number().nullable().catch(null);
const str = z.string().nullable().catch(null);

const RowSchema = z.object({
  id: z.string(), name: z.string(), group: str,
  /** Shorts out of every MIX_WINDOW */
  mix: z.number(),
});
export type CategoryRow = z.infer<typeof RowSchema>;

export const CategoriesSchema = z.object({
  /** the categories with a share, biggest first; empty on a channel without a fixed mix */
  rows: z.array(RowSchema),
  /** the day the mix was set (YYYY-MM-DD), when formats.json says */
  since: str,
  /** the Reel judge picks this Page's topics (channel.json `topics.reelJudge`), so the shares are not quotas there */
  reelJudge: z.boolean(),
});
export type Categories = z.infer<typeof CategoriesSchema>;

export const MIX_WINDOW = 14;
const pretty = (id: string) => id.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
/** A format's long name ("Shape play: what a country's outline…") cut to its short label ("Shape play"). */
export const shortName = (name: string) => name.split(/[:(]/)[0]!.trim() || name;
/** What a format's long name adds after its short label ("Flags: lookalikes and hidden meanings" → "lookalikes and hidden
 *  meanings"; "… like that (famous, odd places only)" → "famous, odd places only"); null when it adds nothing. */
export function nameDetail(name: string): string | null {
  const short = shortName(name);
  if (short === name) return null;
  let rest = name.slice(name.indexOf(short) + short.length).trim().replace(/^:\s*/, "");
  if (rest.startsWith("(") && rest.endsWith(")") && rest.indexOf(")") === rest.length - 1) rest = rest.slice(1, -1).trim();
  return rest || null;
}

const FormatsFileSchema = z.object({
  mixSince: str,
  strict: z.object({ since: str, final: str }).nullable().catch(null),
  formats: z.array(z.object({ id: z.string(), name: str, format: str, group: str, mix: num, retired: z.boolean().catch(false) })),
});
const PackSchema = z.object({ topics: z.object({ reelJudge: z.boolean().catch(false) }).catch({ reelJudge: false }) });

/** The page from the channel's formats.json and channel.json, already parsed as JSON (null when the file doesn't exist). */
export function buildCategories(formats: unknown, pack: unknown): Categories {
  const f = formats === null ? null : FormatsFileSchema.parse(formats);
  const rows = (f?.formats ?? [])
    .filter((x) => (x.format ?? "short") === "short" && !x.retired && (x.mix ?? 0) > 0)
    .map((x) => ({ id: x.id, name: x.name ?? pretty(x.id), group: x.group, mix: x.mix! }))
    .sort((a, b) => b.mix - a.mix);
  return {
    rows,
    since: rows.length ? f?.strict?.final ?? f?.strict?.since ?? f?.mixSince ?? null : null,
    reelJudge: PackSchema.safeParse(pack).data?.topics.reelJudge ?? false,
  };
}
