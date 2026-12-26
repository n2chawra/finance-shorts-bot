/**
 * The picture of one image post or Story, before or after it is posted: an asset `<id>-1.jpg` of the GitHub Release
 * `social-<day>`, the day being the one in the id (generator/social.py publish). Read with the read-only GITHUB_TOKEN when there is one.
 */
import { NextResponse } from "next/server";
import { z } from "zod";

const Release = z.object({ assets: z.array(z.object({ name: z.string(), url: z.string().url(), state: z.string() })) });

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const m = /^S-(\d{4})(\d{2})(\d{2})-[a-z0-9]+-\d+$/.exec(id);
  if (!m) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const token = process.env.GITHUB_TOKEN, repo = process.env.GITHUB_REPOSITORY;
  if (!repo) return NextResponse.json({ error: "GITHUB_REPOSITORY is not set" }, { status: 404 });
  const auth = { ...(token ? { authorization: `Bearer ${token}` } : {}), "x-github-api-version": "2022-11-28" };

  const release = await fetch(`https://api.github.com/repos/${repo}/releases/tags/social-${m[1]}-${m[2]}-${m[3]}`, { headers: { ...auth, accept: "application/vnd.github+json" } });
  if (!release.ok) return NextResponse.json({ error: `GitHub answered ${release.status}` }, { status: release.status === 404 ? 404 : 502 });
  const parsed = Release.safeParse(await release.json());
  const asset = parsed.data?.assets.filter((a) => a.state === "uploaded" && a.name.startsWith(`${id}-`) && /\.(jpe?g|png)$/i.test(a.name)).sort((a, b) => a.name.localeCompare(b.name))[0];
  if (!asset) return NextResponse.json({ error: "No picture" }, { status: 404 });
  const file = await fetch(asset.url, { headers: { ...auth, accept: "application/octet-stream" } });
  if (!file.ok) return NextResponse.json({ error: `GitHub answered ${file.status}` }, { status: 502 });
  return new Response(file.body, { headers: { "content-type": /png$/i.test(asset.name) ? "image/png" : "image/jpeg", "cache-control": "private, max-age=86400" } });
}
