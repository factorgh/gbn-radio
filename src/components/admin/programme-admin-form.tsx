"use client";

import { useState } from "react";

export function ProgrammeAdminForm() {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    const form = new FormData(e.currentTarget);
    const dayOfWeek = Number(form.get("dayOfWeek"));
    const res = await fetch("/api/admin/programmes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        description: form.get("description"),
        category: form.get("category"),
        artworkUrl: form.get("artworkUrl"),
        featured: form.get("featured") === "on",
        schedule: [
          {
            dayOfWeek,
            startTime: form.get("startTime"),
            endTime: form.get("endTime"),
            isRecurring: true,
          },
        ],
      }),
    });
    setStatus(res.ok ? "saved" : "error");
    if (res.ok) {
      e.currentTarget.reset();
      window.location.reload();
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-2"
    >
      <input
        name="title"
        required
        placeholder="Programme title"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm sm:col-span-2"
      />
      <input
        name="category"
        placeholder="Category"
        defaultValue="Gospel Music"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
      />
      <input
        name="artworkUrl"
        placeholder="Artwork URL"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
      />
      <textarea
        name="description"
        placeholder="Description"
        rows={3}
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm sm:col-span-2"
      />
      <select
        name="dayOfWeek"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
        defaultValue={1}
      >
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => (
          <option key={d} value={i}>
            {d}
          </option>
        ))}
      </select>
      <div className="grid grid-cols-2 gap-2">
        <input
          name="startTime"
          type="time"
          required
          defaultValue="06:00"
          className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
        />
        <input
          name="endTime"
          type="time"
          required
          defaultValue="09:00"
          className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
        />
      </div>
      <label className="flex items-center gap-2 text-sm text-muted sm:col-span-2">
        <input type="checkbox" name="featured" /> Featured
      </label>
      <button
        type="submit"
        className="rounded-full gold-gradient px-4 py-2 text-sm font-semibold text-black sm:col-span-2"
      >
        {status === "saving" ? "Creating…" : "Create programme"}
      </button>
      {status === "error" ? (
        <p className="text-sm text-danger sm:col-span-2">
          Failed — check MongoDB connection and permissions.
        </p>
      ) : null}
    </form>
  );
}
