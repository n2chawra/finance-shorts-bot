import { NextResponse } from "next/server";

import { LONG_RANGES, type LongRange } from "@/lib/long-schema";
import { getLong } from "@/lib/store";

export const dynamic = "force-dynamic";

/** The Long videos tab's data for the channel in the switcher (docs/plans/long-videos-tab.md). */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("range") ?? "";
  const range: LongRange = (LONG_RANGES as readonly string[]).includes(q) ? (q as LongRange) : "28";
  return NextResponse.json(await getLong(range), { headers: { "Cache-Control": "private, max-age=60, stale-while-revalidate=300" } });
}
