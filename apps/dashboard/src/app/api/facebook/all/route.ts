import { NextResponse } from "next/server";

import { getFacebookAll } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Every channel's Facebook Page side by side (the All Facebook pages tab), unscoped. */
export async function GET() {
  return NextResponse.json(await getFacebookAll());
}
