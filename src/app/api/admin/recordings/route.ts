import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Recording } from "@/models/Recording";

export async function GET() {
  const gate = await requireAuth("stream:manage");
  if (gate.error) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }
  await connectDB();
  const recordings = await Recording.find()
    .sort({ startedAt: -1 })
    .limit(100)
    .lean();
  return NextResponse.json({ recordings });
}
