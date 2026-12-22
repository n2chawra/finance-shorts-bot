import type { PrismaClient } from "@prisma/client";
import { z } from "zod";

/** Every setting, one row per key in the Setting table. Missing rows fall back to these defaults. */
export const SettingsSchema = z.object({
  uploadTimes: z.array(z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)).min(1).max(4),
  /** Extra Short slots only a breaking or trending video may take; empty on quiet days. */
  trendUploadTimes: z.array(z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)).max(3).default(["16:07", "22:07"]),
  /** One Short every N days (owner, 2026-10-30: the 48-hour test; 1 = every day, as before). */
  shortEveryDays: z.number().int().min(1).max(7).default(1),
  /** Shorts the video routine makes a day (owner, 2026-10-30: 2, down from 3). */
  dailyVideoTarget: z.number().int().min(0).max(5).default(3),
  longUploadTimes: z.array(z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)).max(2).default(["20:07"]),
  longUploadDays: z.array(z.number().int().min(0).max(6)).max(7).default([6]),   // 0 = Sunday
  longLengthMinSec: z.number().int().default(180),
  longLengthMaxSec: z.number().int().default(900),
  longPerWeek: z.number().int().min(0).max(7).default(1),
  longBacklogCap: z.number().int().min(1).max(20).default(4),
  backlogCap: z.number().int().min(1).max(100),
  lengthMinSec: z.number().int(),
  lengthMaxSec: z.number().int(),
  disclaimer: z.string(),
  uploadsPaused: z.boolean(),
  generationPaused: z.boolean(),
  templateWork: z.object({ maxPerDay: z.number().int().min(0), maxTemplates: z.number().int().min(1) }),
  alerts: z.object({
    failedRun: z.boolean(), failedUpload: z.boolean(), tokenErrors: z.boolean(), lowBacklog: z.boolean(),
    lowBacklogThreshold: z.number().int(),
  }),
  /** Self-improving agents: master switch, one switch each, and how many A/B tests may run at once. */
  agents: z.object({
    paused: z.boolean(), research: z.boolean(), improver: z.boolean(), dashboard: z.boolean(), auditor: z.boolean().default(true),
    scout: z.boolean().default(true), studio: z.boolean().default(true), monthly: z.boolean().default(true), reviewer: z.boolean().default(true),
    maxActiveExperiments: z.number().int().min(0).max(6),
  }),
});
export type Settings = z.infer<typeof SettingsSchema>;

export const DEFAULT_SETTINGS: Settings = {
  uploadTimes: ["07:07", "12:37", "19:07"],   // 3 a day since 2026-11-04, ~6 h apart like the 1K-view week
  trendUploadTimes: [],
  shortEveryDays: 1,
  dailyVideoTarget: 3,
  longUploadTimes: ["20:07"],
  longUploadDays: [3, 5],   // Wednesday and Friday nights (owner, 2026-11-16)
  longLengthMinSec: 300,   // 5–6 min since 2026-11-04 (the full story of a winning Short)
  longLengthMaxSec: 400,
  longPerWeek: 2,
  longBacklogCap: 4,
  backlogCap: 30,
  lengthMinSec: 20,   // Shorts 20–35 s since 2026-11-04: ≤35 s had a median of 729 views, 36–50 s 216, 60 s+ 19–144
  lengthMaxSec: 35,
  disclaimer: "Illustrative only. Not financial advice.",
  uploadsPaused: false,
  generationPaused: false,
  templateWork: { maxPerDay: 1, maxTemplates: 10 },
  alerts: { failedRun: true, failedUpload: true, tokenErrors: true, lowBacklog: true, lowBacklogThreshold: 5 },
  agents: { paused: false, research: true, improver: true, dashboard: true, auditor: true, scout: true, studio: true, monthly: true, reviewer: true, maxActiveExperiments: 5 },
};

/** Settings from the database over the defaults. Rows that fail validation are ignored. */
export async function loadSettings(prisma: PrismaClient): Promise<Settings> {
  // only the settings: over half of the table is the jobs' own marks (quotaUsage, statsDeepAt:…; egress, 2026-12-22)
  const rows = await prisma.setting.findMany({ where: { key: { in: Object.keys(DEFAULT_SETTINGS) } } });
  const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    if (row.key in DEFAULT_SETTINGS) merged[row.key] = row.value;
  }
  const parsed = SettingsSchema.safeParse(merged);
  return parsed.success ? parsed.data : DEFAULT_SETTINGS;
}

/** Insert a row for every setting that has none, so the dashboard and SQL editor show them all. */
export async function seedSettings(prisma: PrismaClient): Promise<void> {
  // ON CONFLICT DO NOTHING: nothing is read to find out what is missing
  await prisma.setting.createMany({ data: Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({ key, value })), skipDuplicates: true });
}
