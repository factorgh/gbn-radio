import { NextResponse } from "next/server";
import { z } from "zod";
import slugify from "slugify";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Programme } from "@/models/Programme";
import { AuditLog } from "@/models/Analytics";

const schema = z.object({
  title: z.string().min(1).max(160),
  description: z.string().max(5000).optional(),
  category: z.string().max(80).optional(),
  artworkUrl: z.string().max(500).optional(),
  featured: z.boolean().optional(),
  presenterIds: z.array(z.string()).optional(),
  schedule: z
    .array(
      z.object({
        dayOfWeek: z.number().min(0).max(6),
        startTime: z.string(),
        endTime: z.string(),
        isRecurring: z.boolean().optional(),
      }),
    )
    .optional(),
});

export async function POST(request: Request) {
  const gate = await requireAuth("programmes:manage");
  if (gate.error) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  await connectDB();
  const base = slugify(parsed.data.title, { lower: true, strict: true });
  let slug = base;
  let i = 1;
  while (await Programme.findOne({ slug })) {
    slug = `${base}-${i++}`;
  }

  const doc = await Programme.create({ ...parsed.data, slug, isActive: true });
  await AuditLog.create({
    actorId: gate.session!.user.id,
    action: "programme:create",
    entity: "Programme",
    entityId: String(doc._id),
  });

  return NextResponse.json({ ok: true, id: doc._id, slug });
}

export async function GET() {
  const gate = await requireAuth("programmes:read");
  if (gate.error && gate.error !== "Forbidden") {
    // allow manage permission too
    const manage = await requireAuth("programmes:manage");
    if (manage.error) {
      return NextResponse.json({ error: manage.error }, { status: manage.status });
    }
  }
  await connectDB();
  const programmes = await Programme.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({ programmes });
}
