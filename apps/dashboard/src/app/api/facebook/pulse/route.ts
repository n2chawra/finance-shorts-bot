import { NextResponse } from "next/server";

import { getFacebookPulse } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getFacebookPulse());
}
