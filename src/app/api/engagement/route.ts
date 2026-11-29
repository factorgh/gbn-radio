import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, tryConnectDB } from "@/lib/db";
import { ListenerRequest } from "@/models/ListenerRequest";

const schema = z.object({
  type: z.enum(["song_request", "dedication", "message", "suggestion"]),
  name: z.string().min(1).max(120),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().max(40).optional(),
  songTitle: z.string().max(200).optional(),
  artist: z.string().max(200).optional(),
  dedicationTo: z.string().max(200).optional(),
  message: z.string().min(1).max(2000),
});

const rateMap = new Map<string, { count: number; reset: number }>();

function rateLimit(ip: string) {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || entry.reset < now) {
    rateMap.set(ip, { count: 1, reset: now + 60_000 });
    return true;
  }
  if (entry.count >= 8) return false;
  entry.count += 1;
  return true;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const conn = await tryConnectDB();
  if (!conn) {
    // Accept submissions even before DB is configured (logged for ops)
    console.info("[engagement:offline]", parsed.data);
    return NextResponse.json({ ok: true, offline: true });
  }

  await connectDB();
  const doc = await ListenerRequest.create({
    ...parsed.data,
    email: parsed.data.email || undefined,
    status: "pending",
  });

  return NextResponse.json({ ok: true, id: doc._id.toString() });
}
