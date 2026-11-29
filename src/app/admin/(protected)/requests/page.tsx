import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { tryConnectDB } from "@/lib/db";
import { ListenerRequest } from "@/models/ListenerRequest";
import { RequestModeration } from "@/components/admin/request-moderation";

export default async function AdminRequestsPage() {
  const gate = await requireAuth("requests:manage");
  if (gate.error === "Unauthorized") redirect("/admin/login");
  if (gate.error === "Forbidden") {
    // presenters can read
    const readGate = await requireAuth("requests:read");
    if (readGate.error) {
      return <p className="text-danger">Forbidden</p>;
    }
  }

  const conn = await tryConnectDB();
  const requests = conn
    ? await ListenerRequest.find().sort({ createdAt: -1 }).limit(100).lean()
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Listener requests</h1>
        <p className="text-sm text-muted">
          Approve or reject submissions before they reach presenters.
        </p>
      </div>
      <RequestModeration
        items={requests.map((r) => ({
          id: String(r._id),
          type: r.type,
          name: r.name,
          email: r.email || "",
          songTitle: r.songTitle || "",
          artist: r.artist || "",
          dedicationTo: r.dedicationTo || "",
          message: r.message,
          status: r.status,
          createdAt: r.createdAt?.toISOString?.() || "",
        }))}
        canModerate={!gate.error}
      />
    </div>
  );
}
