"use client";

import { useState } from "react";

export function UserAdminForm() {
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
        role: form.get("role"),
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
        placeholder="Name"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
      />
      <input
        name="email"
        type="email"
        required
        placeholder="Email"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
      />
      <input
        name="password"
        type="password"
        required
        minLength={8}
        placeholder="Temp password"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
      />
      <select
        name="role"
        defaultValue="editor"
        className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
      >
        <option value="super_admin">Super Administrator</option>
        <option value="admin">Administrator</option>
        <option value="editor">Editor</option>
        <option value="content_manager">Content Manager</option>
        <option value="presenter">Presenter</option>
      </select>
      <button
        type="submit"
        className="rounded-full gold-gradient px-4 py-2 text-sm font-semibold text-black sm:col-span-2"
      >
        {status === "saving" ? "Creating…" : "Create user"}
      </button>
      {status === "error" ? (
        <p className="text-sm text-danger sm:col-span-2">Failed to create user.</p>
      ) : null}
    </form>
  );
}
