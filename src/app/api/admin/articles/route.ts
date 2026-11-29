import { NextResponse } from "next/server";
import { z } from "zod";
import slugify from "slugify";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Article } from "@/models/Article";
import { AuditLog } from "@/models/Analytics";

const schema = z.object({
  title: z.string().min(1).max(200),
  excerpt: z.string().max(500).optional(),
  body: z.string().min(1),
  coverImageUrl: z.string().max(500).optional(),
  featured: z.boolean().optional(),
  status: z.enum(["draft", "scheduled", "published", "archived"]).optional(),
  locale: z.string().optional(),
});

export async function POST(request: Request) {
  const gate = await requireAuth("articles:manage");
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
  while (await Article.findOne({ slug })) {
    slug = `${base}-${i++}`;
  }

  const status = parsed.data.status || "draft";
  const doc = await Article.create({
    ...parsed.data,
    slug,
    status,
    authorId: gate.session!.user.id,
    publishedAt: status === "published" ? new Date() : undefined,
    locale: parsed.data.locale || "en",
  });

  await AuditLog.create({
    actorId: gate.session!.user.id,
    action: "article:create",
    entity: "Article",
    entityId: String(doc._id),
  });

  return NextResponse.json({ ok: true, id: doc._id, slug });
}
