import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { tryConnectDB } from "@/lib/db";
import { ListenerSession } from "@/models/Analytics";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const conn = await tryConnectDB();
  if (!conn) return NextResponse.json({ ok: true, offline: true });

  if (body.action === "start") {
    const sessionId = nanoid();
    await ListenerSession.create({
      sessionId,
      startedAt: new Date(),
      userAgent: request.headers.get("user-agent") || "",
    });
    return NextResponse.json({ ok: true, sessionId });
  }

  if (body.action === "end" && body.sessionId) {
    await ListenerSession.findOneAndUpdate(
      { sessionId: body.sessionId },
      { endedAt: new Date() },
    );
  }

  return NextResponse.json({ ok: true });
}
