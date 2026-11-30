import { spawn, type ChildProcess } from "child_process";
import { access, constants, stat } from "fs/promises";
import path from "path";
import { connectDB } from "@/lib/db";
import { Recording } from "@/models/Recording";
import { ensureRecordingsDir, recordingPublicUrl } from "@/lib/recordings";

let activeProcess: ChildProcess | null = null;
let activeRecordingId: string | null = null;

async function ffmpegAvailable() {
  try {
    await new Promise<void>((resolve, reject) => {
      const proc = spawn("ffmpeg", ["-version"]);
      proc.on("error", reject);
      proc.on("close", (code) => (code === 0 ? resolve() : reject()));
    });
    return true;
  } catch {
    return false;
  }
}

function streamInputUrl() {
  return (
    process.env.RECORDING_STREAM_URL ||
    process.env.STREAM_LOCAL_URL ||
    "http://127.0.0.1:8000/stream"
  );
}

export async function startRecording(opts: {
  title?: string;
  userId?: string;
}) {
  await connectDB();

  const existing = await Recording.findOne({ status: "recording" });
  if (existing || activeProcess) {
    throw new Error("A recording is already in progress");
  }

  if (!(await ffmpegAvailable())) {
    throw new Error("ffmpeg is not installed on this server");
  }

  const dir = await ensureRecordingsDir();
  const startedAt = new Date();
  const doc = await Recording.create({
    title:
      opts.title ||
      `GBN Live ${startedAt.toISOString().slice(0, 16).replace("T", " ")}`,
    status: "recording",
    startedAt,
    startedBy: opts.userId,
  });

  const fileName = `${doc._id}.mp3`;
  const filePath = path.join(dir, fileName);
  const input = streamInputUrl();

  const args = [
    "-y",
    "-i",
    input,
    "-c",
    "copy",
    "-f",
    "mp3",
    filePath,
  ];

  const proc = spawn("ffmpeg", args, { stdio: ["ignore", "pipe", "pipe"] });
  activeProcess = proc;
  activeRecordingId = String(doc._id);

  proc.on("error", async (err) => {
    activeProcess = null;
    activeRecordingId = null;
    await Recording.findByIdAndUpdate(doc._id, {
      status: "failed",
      endedAt: new Date(),
      error: err.message,
    });
  });

  proc.on("close", async (code) => {
    const id = activeRecordingId;
    activeProcess = null;
    activeRecordingId = null;
    if (!id) return;

    const current = await Recording.findById(id);
    if (!current || current.status !== "recording") return;

    const endedAt = new Date();
    const durationSec = Math.max(
      0,
      Math.round((endedAt.getTime() - current.startedAt.getTime()) / 1000),
    );

    try {
      await access(filePath, constants.R_OK);
      const info = await stat(filePath);
      await Recording.findByIdAndUpdate(id, {
        status: code === 0 || info.size > 0 ? "ready" : "failed",
        endedAt,
        durationSec,
        fileName,
        publicUrl: recordingPublicUrl(fileName),
        fileSize: info.size,
        error: code === 0 || info.size > 0 ? undefined : `ffmpeg exited ${code}`,
      });
    } catch {
      await Recording.findByIdAndUpdate(id, {
        status: "failed",
        endedAt,
        durationSec,
        error: "Recording file missing",
      });
    }
  });

  await Recording.findByIdAndUpdate(doc._id, { pid: proc.pid, fileName });

  return doc;
}

export async function stopRecording() {
  await connectDB();
  const current = await Recording.findOne({ status: "recording" });
  if (!current) {
    throw new Error("No active recording");
  }

  if (activeProcess && activeRecordingId === String(current._id)) {
    activeProcess.kill("SIGINT");
  } else if (current.pid) {
    try {
      process.kill(current.pid, "SIGINT");
    } catch {
      // process may already have exited
    }
  }

  // Give ffmpeg a moment; close handler finalizes the DB row
  await new Promise((r) => setTimeout(r, 1500));

  const updated = await Recording.findById(current._id);
  if (updated?.status === "recording") {
    const endedAt = new Date();
    const durationSec = Math.max(
      0,
      Math.round((endedAt.getTime() - updated.startedAt.getTime()) / 1000),
    );
    const dir = await ensureRecordingsDir();
    const fileName = updated.fileName || `${updated._id}.mp3`;
    const filePath = path.join(dir, fileName);
    try {
      const info = await stat(filePath);
      await Recording.findByIdAndUpdate(updated._id, {
        status: info.size > 0 ? "ready" : "failed",
        endedAt,
        durationSec,
        fileName,
        publicUrl: recordingPublicUrl(fileName),
        fileSize: info.size,
      });
    } catch {
      await Recording.findByIdAndUpdate(updated._id, {
        status: "failed",
        endedAt,
        durationSec,
        error: "Stopped but file not found",
      });
    }
  }

  return Recording.findById(current._id).lean();
}

export function getRecorderRuntimeState() {
  return {
    active: Boolean(activeProcess),
    recordingId: activeRecordingId,
  };
}
