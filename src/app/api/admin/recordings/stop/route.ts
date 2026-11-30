import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { stopRecording } from "@/lib/recording/recorder";
import { AuditLog } from "@/models/Analytics";

export async function POST() {
  const gate = await requireAuth("stream:manage");
  if (gate.error) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  try {
    const doc = await stopRecording();
    await AuditLog.create({
      actorId: gate.session!.user.id,
      action: "recording:stop",
      entity: "Recording",
      entityId: doc ? String(doc._id) : undefined,
    });
    return NextResponse.json({ ok: true, recording: doc });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to stop" },
      { status: 400 },
    );
  }
}
