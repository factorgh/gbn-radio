import { createReadStream } from "fs";
import { access, constants, stat } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { Readable } from "stream";
import { connectDB } from "@/lib/db";
import { recordingsDir } from "@/lib/recordings";
import { Recording } from "@/models/Recording";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await connectDB();

  const doc = await Recording.findById(id).lean();
  if (!doc || doc.status !== "ready" || !doc.fileName) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filePath = path.join(recordingsDir(), doc.fileName);
  try {
    await access(filePath, constants.R_OK);
  } catch {
    return NextResponse.json({ error: "File missing" }, { status: 404 });
  }

  const info = await stat(filePath);
  const safeTitle = String(doc.title || "gbn-recording")
    .replace(/[^\w\s.-]+/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 80);
  const filename = `${safeTitle || "gbn-recording"}.mp3`;

  const nodeStream = createReadStream(filePath);
  const webStream = Readable.toWeb(nodeStream) as ReadableStream;

  return new NextResponse(webStream, {
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(info.size),
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
