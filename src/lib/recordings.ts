import { mkdir } from "fs/promises";
import path from "path";
import { tryConnectDB } from "@/lib/db";
import { Recording } from "@/models/Recording";

export function recordingsDir() {
  return (
    process.env.RECORDINGS_DIR ||
    path.join(process.cwd(), "storage", "recordings")
  );
}

export async function ensureRecordingsDir() {
  const dir = recordingsDir();
  await mkdir(dir, { recursive: true });
  return dir;
}

export function recordingPublicUrl(fileName: string) {
  const base = process.env.NEXT_PUBLIC_APP_URL || "";
  return `${base.replace(/\/$/, "")}/recordings/${fileName}`;
}

export async function getReadyRecordings(limit = 20) {
  const conn = await tryConnectDB();
  if (!conn) return [];
  return Recording.find({ status: "ready" })
    .sort({ startedAt: -1 })
    .limit(limit)
    .lean();
}

export async function getActiveRecording() {
  const conn = await tryConnectDB();
  if (!conn) return null;
  return Recording.findOne({ status: "recording" }).lean();
}
