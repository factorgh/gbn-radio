"use client";

import { useState } from "react";

export function ArticleAdminForm() {
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        excerpt: form.get("excerpt"),
        body: form.get("body"),
        coverImageUrl: form.get("coverImageUrl"),
        featured: form.get("featured") === "on",
        status: "published",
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
      className="grid gap-3 rounded-2xl border border-border bg-surface p-4"
    >
      <input
        name="title"
        required
        placeholder="Title"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
      />
      <input
        name="coverImageUrl"
        placeholder="Cover image URL"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
      />
      <input
        name="excerpt"
        placeholder="Excerpt"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
      />
      <textarea
        name="body"
        required
        placeholder="Article body"
        rows={6}
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
      />
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" name="featured" /> Featured
      </label>
      <button
        type="submit"
        className="rounded-full gold-gradient px-4 py-2 text-sm font-semibold text-black"
      >
        {status === "saving" ? "Publishing…" : "Publish article"}
      </button>
      {status === "error" ? (
        <p className="text-sm text-danger">Failed to publish.</p>
      ) : null}
    </form>
  );
}
