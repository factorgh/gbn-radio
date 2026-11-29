"use client";

import { useState } from "react";

export function ContactForm({
  labels,
}: {
  labels: {
    name: string;
    email: string;
    message: string;
    send: string;
    success: string;
    error: string;
  };
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/engagement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "message",
          name: form.get("name"),
          email: form.get("email"),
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
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm text-muted" htmlFor="name">
          {labels.name}
        </label>
        <input
          id="name"
          name="name"
          required
          className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-gold"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm text-muted" htmlFor="email">
          {labels.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-gold"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm text-muted" htmlFor="message">
          {labels.message}
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-gold"
        />
      </div>
      <button
        type="submit"
        disabled={status === "loading"}
        className="rounded-full gold-gradient px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-60"
      >
        {status === "loading" ? "…" : labels.send}
      </button>
      {status === "success" ? (
        <p className="text-sm text-success">{labels.success}</p>
      ) : null}
      {status === "error" ? (
        <p className="text-sm text-danger">{labels.error}</p>
      ) : null}
    </form>
  );
}
