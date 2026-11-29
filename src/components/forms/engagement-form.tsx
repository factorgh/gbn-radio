"use client";

import { useState } from "react";

type EngageType = "song_request" | "dedication" | "message" | "suggestion";

export function EngagementForm({
  labels,
}: {
  labels: {
    songRequest: string;
    dedication: string;
    message: string;
    suggestion: string;
    submit: string;
    success: string;
    songTitle: string;
    artist: string;
    dedicationTo: string;
    name: string;
    email: string;
  };
}) {
  const [type, setType] = useState<EngageType>("song_request");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );

  const types: Array<{ id: EngageType; label: string }> = [
    { id: "song_request", label: labels.songRequest },
    { id: "dedication", label: labels.dedication },
    { id: "message", label: labels.message },
    { id: "suggestion", label: labels.suggestion },
  ];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/engagement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          name: form.get("name"),
          email: form.get("email"),
          songTitle: form.get("songTitle"),
          artist: form.get("artist"),
          dedicationTo: form.get("dedicationTo"),
          message: form.get("message"),
        }),
      });
      if (!res.ok) throw new Error("failed");
      setStatus("success");
      e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {types.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setType(t.id)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              type === t.id
                ? "bg-gold text-black"
                : "border border-border text-muted hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm text-muted">{labels.name}</label>
            <input
              name="name"
              required
              className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-gold"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-muted">{labels.email}</label>
            <input
              name="email"
              type="email"
              className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-gold"
            />
          </div>
        </div>
        {type === "song_request" || type === "dedication" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm text-muted">
                {labels.songTitle}
              </label>
              <input
                name="songTitle"
                required={type === "song_request"}
                className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm text-muted">
                {labels.artist}
              </label>
              <input
                name="artist"
                className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
          </div>
        ) : null}
        {type === "dedication" ? (
          <div>
            <label className="mb-1.5 block text-sm text-muted">
              {labels.dedicationTo}
            </label>
            <input
              name="dedicationTo"
              required
              className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-gold"
            />
          </div>
        ) : null}
        <div>
          <label className="mb-1.5 block text-sm text-muted">{labels.message}</label>
          <textarea
            name="message"
            required
            rows={4}
            className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-gold"
          />
        </div>
        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-full gold-gradient px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-60"
        >
          {status === "loading" ? "…" : labels.submit}
        </button>
        {status === "success" ? (
          <p className="text-sm text-success">{labels.success}</p>
        ) : null}
        {status === "error" ? (
          <p className="text-sm text-danger">Something went wrong.</p>
        ) : null}
      </form>
    </div>
  );
}
