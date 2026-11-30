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
  if (!base) return `/recordings/${fileName}`;
  return `${base.replace(/\/$/, "")}/recordings/${fileName}`;
}

export function recordingPlaybackUrl(rec: {
  publicUrl?: string | null;
  fileName?: string | null;
  _id?: unknown;
}) {
  if (rec.publicUrl) return rec.publicUrl;
  if (rec.fileName) return recordingPublicUrl(rec.fileName);
  return "";
}

export function recordingDownloadPath(id: string) {
  return `/api/recordings/${id}/download`;
}

function withPlaybackFields<T extends { publicUrl?: string; fileName?: string }>(
  rec: T,
) {
  const publicUrl = recordingPlaybackUrl(rec) || rec.publicUrl || "";
  return { ...rec, publicUrl };
}

export async function getReadyRecordings(limit = 20) {
  const conn = await tryConnectDB();
  if (!conn) return [];
  const rows = await Recording.find({ status: "ready" })
    .sort({ startedAt: -1 })
    .limit(limit)
    .lean();
  return rows.map((row) => withPlaybackFields(row));
}

export async function getActiveRecording() {
  const conn = await tryConnectDB();
  if (!conn) return null;
  return Recording.findOne({ status: "recording" }).lean();
}
