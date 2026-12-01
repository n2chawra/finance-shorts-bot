import { NextResponse } from "next/server";

import { retryStudy } from "@/lib/store";

/** Puts a failed study back in the queue and starts the study workflow (owner, 2026-12-01). */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = await retryStudy(id);
  return "id" in row ? NextResponse.json(row) : NextResponse.json(row, { status: 400 });
}
