import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { isDbAvailable } from "@/lib/db/client";

export async function GET() {
  await requireAdmin();
  return NextResponse.json({ database: (await isDbAvailable()) ? "connected" : "unavailable" });
}
