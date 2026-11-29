import { NextResponse } from "next/server";
import { z } from "zod";
import { tryConnectDB } from "@/lib/db";
import { Poll } from "@/models/Poll";

const schema = z.object({ optionId: z.string().min(1) });

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const conn = await tryConnectDB();
  if (!conn) {
    return NextResponse.json({ ok: true, offline: true });
  }

  const poll = await Poll.findById(id);
  if (!poll || !poll.isActive) {
    return NextResponse.json({ error: "Poll not found" }, { status: 404 });
  }

  const option = poll.options.find((o: { id: string }) => o.id === parsed.data.optionId);
  if (!option) {
    return NextResponse.json({ error: "Option not found" }, { status: 404 });
  }
  option.votes += 1;
  await poll.save();
  return NextResponse.json({ ok: true, options: poll.options });
}
