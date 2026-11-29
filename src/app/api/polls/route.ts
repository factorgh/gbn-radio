import { NextResponse } from "next/server";
import { z } from "zod";
import { nanoid } from "nanoid";
import { tryConnectDB, connectDB } from "@/lib/db";
import { Poll } from "@/models/Poll";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const conn = await tryConnectDB();
  if (!conn) {
    return NextResponse.json({
      polls: [
        {
          _id: "demo-poll",
          question: "What should we play more of this week?",
          options: [
            { id: "a", label: "Gospel praise", votes: 12 },
            { id: "b", label: "Sermons & teachings", votes: 8 },
            { id: "c", label: "Interviews", votes: 5 },
          ],
          isActive: true,
        },
      ],
    });
  }
  const polls = await Poll.find({ isActive: true }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ polls });
}

const createSchema = z.object({
  question: z.string().min(1).max(240),
  options: z.array(z.string().min(1).max(120)).min(2).max(8),
});

export async function POST(request: Request) {
  const gate = await requireAuth("polls:manage");
  if (gate.error) {
    return NextResponse.json({ error: gate.error }, { status: gate.status });
  }
  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  await connectDB();
  const poll = await Poll.create({
    question: parsed.data.question,
    options: parsed.data.options.map((label) => ({
      id: nanoid(8),
      label,
      votes: 0,
    })),
    isActive: true,
  });
  return NextResponse.json({ ok: true, id: poll._id });
}
