import { NextResponse } from "next/server";

import { isMonth } from "@/lib/calendar";
import * as db from "@/lib/calendar.db";
import * as sample from "@/lib/calendar.sample";
import { istDay } from "@/lib/format";

export const dynamic = "force-dynamic";

/** One IST month of the switched channel's Facebook Page (?month=YYYY-MM, this month by default) and its open slots. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("month");
  const month = isMonth(q) ? q : istDay(new Date()).slice(0, 7);
  return NextResponse.json(await (process.env.DATABASE_URL ? db : sample).getCalendar(month));
}
