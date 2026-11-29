"use client";

import { useState } from "react";

interface Item {
  id: string;
  type: string;
  name: string;
  email: string;
  songTitle: string;
  artist: string;
  dedicationTo: string;
  message: string;
  status: string;
  createdAt: string;
}

export function RequestModeration({
  items,
  canModerate,
}: {
  items: Item[];
  canModerate: boolean;
}) {
  const [rows, setRows] = useState(items);

  async function updateStatus(id: string, status: "approved" | "rejected") {
    const res = await fetch(`/api/admin/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setRows((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r)),
      );
    }
  }

  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted">
        No requests yet. When MongoDB is connected, submissions will appear here.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {rows.map((item) => (
        <div
          key={item.id}
          className="rounded-2xl border border-border bg-surface p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm">
              <span className="text-gold">{item.type}</span> · {item.name}
              {item.email ? ` · ${item.email}` : ""}
            </p>
            <span className="rounded-full border border-border px-2 py-0.5 text-xs capitalize text-muted">
              {item.status}
            </span>
          </div>
          {item.songTitle ? (
            <p className="mt-2 text-sm">
              {item.songTitle}
              {item.artist ? ` — ${item.artist}` : ""}
            </p>
          ) : null}
          {item.dedicationTo ? (
            <p className="text-xs text-muted">To: {item.dedicationTo}</p>
          ) : null}
          <p className="mt-2 text-sm text-muted">{item.message}</p>
          {canModerate && item.status === "pending" ? (
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => updateStatus(item.id, "approved")}
                className="rounded-full bg-success/20 px-3 py-1 text-xs text-success"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => updateStatus(item.id, "rejected")}
                className="rounded-full bg-danger/20 px-3 py-1 text-xs text-danger"
              >
                Reject
              </button>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}
