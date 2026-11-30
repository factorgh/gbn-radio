"use client";

import { useEffect, useState } from "react";

interface RecordingRow {
  _id: string;
  title: string;
  status: string;
  startedAt?: string;
  endedAt?: string;
  durationSec?: number;
  publicUrl?: string;
  error?: string;
}

function formatDuration(sec = 0) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function RecordingsPanel() {
  const [items, setItems] = useState<RecordingRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");

  async function load() {
    const res = await fetch("/api/admin/recordings");
    if (!res.ok) return;
    const data = await res.json();
    setItems(
      (data.recordings || []).map((r: RecordingRow & { _id: { toString?: () => string } }) => ({
        ...r,
        _id: String(r._id),
        startedAt: r.startedAt ? new Date(r.startedAt).toISOString() : undefined,
        endedAt: r.endedAt ? new Date(r.endedAt).toISOString() : undefined,
      })),
    );
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, []);

  const active = items.find((i) => i.status === "recording");

  async function start() {
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/recordings/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title || undefined }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setError(data.error || "Failed to start");
    setTitle("");
    await load();
    setBusy(false);
  }

  async function stop() {
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/recordings/stop", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setError(data.error || "Failed to stop");
    await load();
    setBusy(false);
  }

  async function remove(id: string) {
    if (!confirm("Delete this recording?")) return;
    await fetch(`/api/admin/recordings/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-4">
        <p className="text-sm text-muted">
          Records the live Icecast mount while a DJ/source is connected. Requires
          ffmpeg on the server.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional title"
            disabled={Boolean(active)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gold sm:max-w-xs"
          />
          {active ? (
            <button
              type="button"
              onClick={stop}
              disabled={busy}
              className="rounded-full bg-danger/20 px-4 py-2 text-sm font-semibold text-danger"
            >
              {busy ? "Stopping…" : "Stop recording"}
            </button>
          ) : (
            <button
              type="button"
              onClick={start}
              disabled={busy}
              className="rounded-full gold-gradient px-4 py-2 text-sm font-semibold text-black"
            >
              {busy ? "Starting…" : "Start recording"}
            </button>
          )}
        </div>
        {active ? (
          <p className="mt-3 text-sm text-gold">
            Recording now: {active.title}
          </p>
        ) : null}
        {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      </div>

      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-sm text-muted">No recordings yet.</p>
        ) : (
          items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col gap-2 rounded-xl border border-border bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium">{item.title}</p>
                <p className="text-xs text-muted">
                  {item.status}
                  {item.durationSec
                    ? ` · ${formatDuration(item.durationSec)}`
                    : ""}
                  {item.startedAt
                    ? ` · ${new Date(item.startedAt).toLocaleString()}`
                    : ""}
                </p>
                {item.error ? (
                  <p className="text-xs text-danger">{item.error}</p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {item.status === "ready" ? (
                  <a
                    href={`/api/recordings/${item._id}/download`}
                    className="inline-flex min-h-10 flex-1 items-center justify-center rounded-xl border border-gold/40 bg-gold/10 px-3 py-2 text-xs font-semibold text-gold sm:flex-none sm:rounded-full"
                  >
                    Download
                  </a>
                ) : null}
                {item.publicUrl && item.status === "ready" ? (
                  <a
                    href={item.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center justify-center rounded-xl border border-border px-3 py-2 text-xs text-muted sm:rounded-full"
                  >
                    Open
                  </a>
                ) : null}
                {item.status !== "recording" ? (
                  <button
                    type="button"
                    onClick={() => remove(item._id)}
                    className="inline-flex min-h-10 items-center justify-center rounded-xl px-3 py-2 text-xs text-danger sm:rounded-full"
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
