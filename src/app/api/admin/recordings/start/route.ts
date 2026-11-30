import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { startRecording } from "@/lib/recording/recorder";
import { AuditLog } from "@/models/Analytics";

export async function POST(request: Request) {
  const gate = await requireAuth("stream:manage");
  if (gate.error) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  const body = await request.json().catch(() => ({}));
  try {
    const doc = await startRecording({
      title: typeof body.title === "string" ? body.title : undefined,
      userId: gate.session!.user.id,
    });
    await AuditLog.create({
      actorId: gate.session!.user.id,
      action: "recording:start",
      entity: "Recording",
      entityId: String(doc._id),
    });
    return NextResponse.json({ ok: true, id: doc._id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to start" },
      { status: 400 },
    );
  }
}
