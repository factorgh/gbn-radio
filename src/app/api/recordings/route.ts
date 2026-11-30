import { NextResponse } from "next/server";
import { getReadyRecordings } from "@/lib/recordings";

export async function GET() {
  const recordings = await getReadyRecordings(50);
  return NextResponse.json({ recordings });
}
