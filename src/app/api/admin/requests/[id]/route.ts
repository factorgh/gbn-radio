import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ListenerRequest } from "@/models/ListenerRequest";
import { AuditLog } from "@/models/Analytics";

const schema = z.object({
  status: z.enum(["approved", "rejected", "archived"]),
  adminNote: z.string().max(500).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const gate = await requireAuth("requests:manage");
  if (gate.error) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  await connectDB();
  const updated = await ListenerRequest.findByIdAndUpdate(
    id,
    {
      $set: {
        ...parsed.data,
        reviewedBy: gate.session!.user.id,
        reviewedAt: new Date(),
      },
    },
    { new: true },
  );

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await AuditLog.create({
    actorId: gate.session!.user.id,
    action: `request:${parsed.data.status}`,
    entity: "ListenerRequest",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
