import { NextResponse } from "next/server";
import { unlink } from "fs/promises";
import path from "path";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Recording } from "@/models/Recording";
import { recordingsDir } from "@/lib/recordings";
import { AuditLog } from "@/models/Analytics";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const gate = await requireAuth("stream:manage");
  if (gate.error) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  const { id } = await context.params;
  await connectDB();
  const doc = await Recording.findById(id);
  if (!doc) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (doc.status === "recording") {
    return NextResponse.json(
      { error: "Stop the recording before deleting" },
      { status: 400 },
    );
  }

  if (doc.fileName) {
    try {
      await unlink(path.join(recordingsDir(), doc.fileName));
    } catch {
      // file may already be gone
    }
  }

  await Recording.findByIdAndDelete(id);
  await AuditLog.create({
    actorId: gate.session!.user.id,
    action: "recording:delete",
    entity: "Recording",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
