"use client";

import { useState } from "react";

interface Props {
  initial: {
    stationName: string;
    tagline: string;
    logoUrl: string;
    primaryUrl: string;
    backupUrls: string;
    statusUrl: string;
    playerEnabled: boolean;
    format: string;
    email: string;
    phone: string;
    whatsapp: string;
    address: string;
    timezone: string;
  };
}

export function StreamSettingsForm({ initial }: Props) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    const form = new FormData(e.currentTarget);
    const payload = {
      stationName: form.get("stationName"),
      tagline: form.get("tagline"),
      logoUrl: form.get("logoUrl"),
      email: form.get("email"),
      phone: form.get("phone"),
      whatsapp: form.get("whatsapp"),
      address: form.get("address"),
      timezone: form.get("timezone"),
      stream: {
        primaryUrl: form.get("primaryUrl"),
        backupUrls: String(form.get("backupUrls") || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        statusUrl: form.get("statusUrl"),
        playerEnabled: form.get("playerEnabled") === "on",
        format: form.get("format"),
      },
    };
    const res = await fetch("/api/admin/station", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setStatus(res.ok ? "saved" : "error");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-border bg-surface p-5">
      {(
        [
          ["stationName", "Station name", initial.stationName],
          ["tagline", "Tagline", initial.tagline],
          ["logoUrl", "Logo URL", initial.logoUrl],
          ["primaryUrl", "Primary stream URL", initial.primaryUrl],
          ["statusUrl", "Icecast status JSON URL", initial.statusUrl],
          ["email", "Email", initial.email],
          ["phone", "Phone", initial.phone],
          ["whatsapp", "WhatsApp", initial.whatsapp],
          ["address", "Address", initial.address],
          ["timezone", "Timezone", initial.timezone],
        ] as const
      ).map(([name, label, value]) => (
        <div key={name}>
          <label className="mb-1 block text-sm text-muted" htmlFor={name}>
            {label}
          </label>
          <input
            id={name}
            name={name}
            defaultValue={value}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gold"
          />
        </div>
      ))}
      <div>
        <label className="mb-1 block text-sm text-muted" htmlFor="backupUrls">
          Backup stream URLs (one per line)
        </label>
        <textarea
          id="backupUrls"
          name="backupUrls"
          rows={3}
          defaultValue={initial.backupUrls}
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gold"
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="playerEnabled"
            defaultChecked={initial.playerEnabled}
          />
          Player enabled
        </label>
        <label className="text-sm text-muted">
          Format{" "}
          <select
            name="format"
            defaultValue={initial.format}
            className="ml-2 rounded-md border border-border bg-background px-2 py-1"
          >
            <option value="mp3">MP3</option>
            <option value="aac">AAC</option>
          </select>
        </label>
      </div>
      <button
        type="submit"
        disabled={status === "saving"}
        className="rounded-full gold-gradient px-5 py-2 text-sm font-semibold text-black"
      >
        {status === "saving" ? "Saving…" : "Save settings"}
      </button>
      {status === "saved" ? (
        <p className="text-sm text-success">Saved.</p>
      ) : null}
      {status === "error" ? (
        <p className="text-sm text-danger">Could not save. Is MongoDB connected?</p>
      ) : null}
    </form>
  );
}
