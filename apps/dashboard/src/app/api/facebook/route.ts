import { NextResponse } from "next/server";

import { getFacebook } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getFacebook());
}
