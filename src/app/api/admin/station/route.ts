import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { StationSettings } from "@/models/StationSettings";
import { AuditLog } from "@/models/Analytics";

const schema = z.object({
  stationName: z.string().min(1).max(120),
  tagline: z.string().max(240).optional(),
  logoUrl: z.string().max(500).optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  address: z.string().optional(),
  timezone: z.string().optional(),
  stream: z.object({
    primaryUrl: z.string().url().or(z.literal("")),
    backupUrls: z.array(z.string()).optional(),
    statusUrl: z.string().optional(),
    playerEnabled: z.boolean(),
    format: z.enum(["mp3", "aac", "unknown"]),
  }),
});

export async function PUT(request: Request) {
  const gate = await requireAuth("stream:manage");
  if (gate.error) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  await connectDB();
  const updated = await StationSettings.findOneAndUpdate(
    { key: "default" },
    { $set: parsed.data },
    { upsert: true, new: true },
  );

  await AuditLog.create({
    actorId: gate.session!.user.id,
    action: "station:update",
    entity: "StationSettings",
    entityId: String(updated._id),
  });

  return NextResponse.json({ ok: true });
}
