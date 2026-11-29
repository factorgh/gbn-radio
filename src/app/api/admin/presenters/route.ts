import { NextResponse } from "next/server";
import { z } from "zod";
import slugify from "slugify";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Presenter } from "@/models/Presenter";
import { AuditLog } from "@/models/Analytics";

const schema = z.object({
  name: z.string().min(1).max(120),
  bio: z.string().max(5000).optional(),
  roleTitle: z.string().max(120).optional(),
  photoUrl: z.string().max(500).optional(),
  featured: z.boolean().optional(),
  socials: z
    .object({
      facebook: z.string().optional(),
      instagram: z.string().optional(),
      twitter: z.string().optional(),
      youtube: z.string().optional(),
      website: z.string().optional(),
    })
    .optional(),
});

export async function POST(request: Request) {
  const gate = await requireAuth("presenters:manage");
  if (gate.error) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  await connectDB();
  const base = slugify(parsed.data.name, { lower: true, strict: true });
  let slug = base;
  let i = 1;
  while (await Presenter.findOne({ slug })) {
    slug = `${base}-${i++}`;
  }

  const doc = await Presenter.create({ ...parsed.data, slug, isActive: true });
  await AuditLog.create({
    actorId: gate.session!.user.id,
    action: "presenter:create",
    entity: "Presenter",
    entityId: String(doc._id),
  });

  return NextResponse.json({ ok: true, id: doc._id, slug });
}
