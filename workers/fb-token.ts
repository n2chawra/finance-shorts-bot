/**
 * Owner-run, once (and again only if Facebook revokes the token): turns a short-lived user token from the
 * Graph API Explorer into never-expiring Page tokens for the pages in config/facebook.json and stores them as
 * the FB_PAGE_TOKENS GitHub secret with the gh CLI. Fills in missing page ids in the config.
 * Nothing secret is printed or written to disk.
 *
 *   cd workers; npm run fb-token
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

import { loadConfig } from "./lib/facebook.ts";
import { IG_SCOPES } from "./lib/instagram.ts";
import { NEEDED_SCOPES } from "./lib/social.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const cfg = loadConfig(ROOT);
const G = `https://graph.facebook.com/${cfg.graphVersion}`;

async function get(url: string): Promise<Record<string, unknown>> {
  const r = await fetch(url);
  const j = (await r.json()) as Record<string, unknown>;
  if (!r.ok || j.error) throw new Error(`Facebook: ${(j.error as { message?: string })?.message ?? r.status}`);
  return j;
}

// what is pasted is never shown: the secret and the token stayed readable in the terminal (2026-12-22)
let hidden = false;
const screen = new Writable({ write(chunk, _enc, done) { if (!hidden) process.stdout.write(chunk); done(); } });
const rl = createInterface({ input: process.stdin, output: screen, terminal: process.stdin.isTTY });
async function askHidden(question: string): Promise<string> {
  process.stdout.write(`${question}(paste it, nothing shows, then Enter) `);
  hidden = true;
  const answer = (await rl.question("")).trim();
  hidden = false;
  process.stdout.write(answer ? "got it\n" : "empty\n");
  return answer;
}
const appId = cfg.appId || (await rl.question("Meta App ID: ")).trim();
const secret = await askHidden("Meta App secret (App settings → Basic): ");
const short = await askHidden("User token from Graph API Explorer: ");
rl.close();

const q = (o: Record<string, string>) => new URLSearchParams(o).toString();
const long = await get(`${G}/oauth/access_token?${q({ grant_type: "fb_exchange_token", client_id: appId, client_secret: secret, fb_exchange_token: short })}`);
const pages = await get(`${G}/me/accounts?${q({ fields: "id,name,access_token", limit: "100", access_token: String(long.access_token) })}`);
const list = (pages.data ?? []) as { id: string; name: string; access_token: string }[];

const tokens: Record<string, string> = {};
const lacking: string[] = [];
const raw = JSON.parse(readFileSync(path.join(ROOT, "config", "facebook.json"), "utf8")) as { appId: string; pages: Record<string, { pageId: string; name: string }> };
for (const [slug, page] of Object.entries(raw.pages)) {
  let hit = list.find((p) => p.id === page.pageId) ?? list.find((p) => p.name.trim().toLowerCase() === page.name.trim().toLowerCase());
  if (!hit && page.pageId) {
    // a Page owned by a business portfolio is left out of me/accounts without business_management; asked by its id
    hit = await get(`${G}/${page.pageId}?${q({ fields: "id,name,access_token", access_token: String(long.access_token) })}`).then(
      (p) => (p.access_token ? { id: String(p.id), name: String(p.name), access_token: String(p.access_token) } : undefined),
      (e: unknown) => { console.log(`  ${page.name}, asked directly: ${e instanceof Error ? e.message : String(e)}`); return undefined; });
  }
  if (!hit) { console.log(`✗ ${slug}: no page "${page.name}" among ${list.map((p) => p.name).join(", ") || "none"}; grant the app this page, and business_management if a business portfolio owns it`); continue; }
  page.pageId = hit.id;
  tokens[hit.id] = hit.access_token;
  const dbg = await get(`${G}/debug_token?${q({ input_token: hit.access_token, access_token: `${appId}|${secret}` })}`);
  const d = dbg.data as { expires_at?: number; scopes?: string[] };
  console.log(`✓ ${slug}: ${hit.name} (${hit.id}), ${d.expires_at ? `expires ${new Date(d.expires_at * 1000).toISOString()}` : "never expires"}; ${(d.scopes ?? []).join(", ")}`);
  const need = [...NEEDED_SCOPES.filter((s) => s.required).map((s) => s.scope), ...(cfg.pages[slug]?.instagram ? IG_SCOPES : [])];
  const missing = need.filter((s) => !(d.scopes ?? []).includes(s));
  if (missing.length) lacking.push(`${hit.name}: ${missing.join(", ")}`);
}
// the secret is replaced whole: a token that can do less than the stored one would stop the Facebook posts
if (lacking.length) throw new Error(`permissions missing, nothing stored. Add them to the token in Graph API Explorer and run this again:\n  ${lacking.join("\n  ")}`);
const left = Object.keys(raw.pages).filter((slug) => !(raw.pages[slug]!.pageId in tokens));
if (left.length) throw new Error(`no token for ${left.join(", ")}, nothing stored. Tick every Page when Facebook asks which ones`);
raw.appId = appId;
writeFileSync(path.join(ROOT, "config", "facebook.json"), `${JSON.stringify(raw, null, 2)}\n`);

if (!Object.keys(tokens).length) throw new Error("no page token found; nothing stored");
const gh = ["gh", "C:\\Program Files\\GitHub CLI\\gh.exe"].find((exe) => { try { execFileSync(exe, ["--version"], { stdio: "ignore" }); return true; } catch { return false; } });
if (!gh) throw new Error("the gh CLI isn't installed");
execFileSync(gh, ["secret", "set", "FB_PAGE_TOKENS"], { input: JSON.stringify(tokens), cwd: ROOT, stdio: ["pipe", "inherit", "inherit"] });
console.log(`Stored FB_PAGE_TOKENS for ${Object.keys(tokens).length} page(s). config/facebook.json updated.`);
