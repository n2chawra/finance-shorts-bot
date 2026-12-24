/**
 * Set dashboard settings from the command line, for when the owner asks Claude to change one instead
 * of using the Settings page. Run by .github/workflows/set-settings.yml (it holds DATABASE_URL):
 *
 *   gh workflow run set-settings.yml -f patch='{"uploadTimes": ["05:37", "12:37"], "agents": {"maxActiveExperiments": 5}}'
 *
 * The patch is merged over the stored settings (one level deep for objects such as `agents`), the
 * result must pass the same schema as everything else, and only the patched keys are written.
 *
 * With SETTINGS_CHANNEL=<slug> the patch goes to that channel's own settings instead (Channel.settings, only
 * the keys a channel may set: lib/channel-auth.ts CHANNEL_KEYS), and SETTINGS_STATUS=active|paused pauses or
 * resumes it, as the Channels page's Pause button does:
 *
 *   gh workflow run set-settings.yml -f channel=<slug> -f status=paused -f patch='{"generationPaused": true, "uploadsPaused": true}'
 */
import type { PrismaClient } from "@prisma/client";

import { CHANNEL_KEYS, FACEBOOK_KEYS, FacebookKeysSchema, channelSettings } from "./lib/channel-auth.ts";
import { DEFAULT_SETTINGS, type Settings, SettingsSchema } from "./lib/settings.ts";
import { newPrisma } from "./lib/db.ts";

type Patch = Partial<Record<keyof Settings, unknown>>;

/** The stored settings with `patch` applied, validated. Throws on an unknown key or an invalid value. */
export function applyPatch(stored: Record<string, unknown>, patch: Patch): { next: Settings; changed: (keyof Settings)[] } {
  const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS, ...stored };
  for (const [key, value] of Object.entries(patch)) {
    if (!(key in DEFAULT_SETTINGS)) throw new Error(`unknown setting ${key}`);
    const old = merged[key];
    const isObject = (x: unknown) => typeof x === "object" && x !== null && !Array.isArray(x);
    merged[key] = isObject(old) && isObject(value) ? { ...(old as object), ...(value as object) } : value;
  }
  const next = SettingsSchema.parse(merged);
  return { next, changed: Object.keys(patch) as (keyof Settings)[] };
}

/** A channel's stored settings with `patch` applied. Throws on a key a channel can't set or a value the platform
 * schema refuses (checked over the platform settings, as channelSettings reads it). */
export function applyChannelPatch(base: Settings, stored: Record<string, unknown>, patch: Patch): Record<string, unknown> {
  for (const key of Object.keys(patch)) {
    if (!([...CHANNEL_KEYS, ...FACEBOOK_KEYS] as readonly string[]).includes(key)) throw new Error(`${key} is not a channel setting (${CHANNEL_KEYS.join(", ")})`);
  }
  const next: Record<string, unknown> = { ...stored, ...patch };
  FacebookKeysSchema.parse(next);
  SettingsSchema.parse({ ...base, ...Object.fromEntries(CHANNEL_KEYS.filter((k) => k in next).map((k) => [k, next[k]])) });
  return next;
}

const STATUSES = ["active", "paused"] as const;

async function setChannel(prisma: PrismaClient, id: string, patch: Patch, status: string | undefined): Promise<void> {
  if (status && !(STATUSES as readonly string[]).includes(status)) throw new Error(`status must be ${STATUSES.join(" or ")}`);
  const row = await prisma.channel.findUnique({ where: { id } });
  if (!row) throw new Error(`no channel ${id}`);
  // same rule as the dashboard: a channel in setup or review goes live only through Launch
  if (status && !(STATUSES as readonly string[]).includes(row.status)) throw new Error(`${id} is in ${row.status}; it starts with Launch, not a status change`);
  const rows = await prisma.setting.findMany();
  const base = SettingsSchema.parse({ ...DEFAULT_SETTINGS, ...Object.fromEntries(rows.filter((r) => r.key in DEFAULT_SETTINGS).map((r) => [r.key, r.value])) });
  const stored = (row.settings ?? {}) as Record<string, unknown>;
  const next = applyChannelPatch(base, stored, patch);
  await prisma.channel.update({ where: { id }, data: { ...(status ? { status: status as (typeof STATUSES)[number] } : {}), settings: next as object } });
  if (status) console.log(`${id} status: ${row.status} -> ${status}`);
  for (const key of Object.keys(patch)) console.log(`${id} ${key}: ${JSON.stringify(stored[key] ?? null)} -> ${JSON.stringify(next[key])}`);
  const eff = channelSettings(base, next);
  console.log(`${id} now: generationPaused ${eff.generationPaused}, uploadsPaused ${eff.uploadsPaused}`);
}

async function main(): Promise<void> {
  const raw = process.env.SETTINGS_PATCH || process.argv[2] || "{}";
  const patch = JSON.parse(raw) as Patch;
  const channel = process.env.SETTINGS_CHANNEL?.trim();
  const status = process.env.SETTINGS_STATUS?.trim() || undefined;
  if (!channel && status) throw new Error("status needs a channel");
  if (!channel && !Object.keys(patch).length) throw new Error("pass the patch as SETTINGS_PATCH or the first argument (JSON)");
  const prisma = newPrisma();
  try {
    if (channel) return await setChannel(prisma, channel, patch, status);
    const rows = await prisma.setting.findMany();
    const stored = Object.fromEntries(rows.filter((r) => r.key in DEFAULT_SETTINGS).map((r) => [r.key, r.value]));
    const { next, changed } = applyPatch(stored, patch);
    await prisma.$transaction(changed.map((key) => prisma.setting.upsert({
      where: { key }, update: { value: next[key] as object }, create: { key, value: next[key] as object },
    })));
    for (const key of changed) console.log(`${key}: ${JSON.stringify(stored[key] ?? null)} -> ${JSON.stringify(next[key])}`);
  } finally {
    await prisma.$disconnect();
  }
}

if (process.argv[1]?.endsWith("set-settings.ts")) {
  main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
}
