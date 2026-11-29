"use client";

import { useState } from "react";

export function PresenterAdminForm() {
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/presenters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        bio: form.get("bio"),
        roleTitle: form.get("roleTitle"),
        photoUrl: form.get("photoUrl"),
        featured: form.get("featured") === "on",
      }),
    });
    if (!res.ok) {
      setStatus("error");
      return;
    }
    window.location.reload();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-2"
    >
      <input
        name="name"
        required
        placeholder="Full name"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
      />
      <input
        name="roleTitle"
        placeholder="Role title"
        defaultValue="Presenter"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
      />
      <input
        name="photoUrl"
        placeholder="Photo URL"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm sm:col-span-2"
      />
      <textarea
        name="bio"
        placeholder="Biography"
        rows={3}
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm sm:col-span-2"
      />
      <label className="flex items-center gap-2 text-sm text-muted sm:col-span-2">
        <input type="checkbox" name="featured" defaultChecked /> Featured
      </label>
      <button
        type="submit"
        className="rounded-full gold-gradient px-4 py-2 text-sm font-semibold text-black sm:col-span-2"
      >
        {status === "saving" ? "Creating…" : "Create presenter"}
      </button>
      {status === "error" ? (
        <p className="text-sm text-danger sm:col-span-2">Failed to create.</p>
      ) : null}
    </form>
  );
}
