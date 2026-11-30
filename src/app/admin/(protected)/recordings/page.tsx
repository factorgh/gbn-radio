import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { RecordingsPanel } from "@/components/admin/recordings-panel";

export default async function AdminRecordingsPage() {
  const gate = await requireAuth("stream:manage");
  if (gate.error === "Unauthorized") redirect("/admin/login");
  if (gate.error === "Forbidden") {
    return <p className="text-danger">You cannot manage recordings.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Recordings</h1>
        <p className="text-sm text-muted">
          Start and stop live stream archives for Past Broadcasts.
        </p>
      </div>
      <RecordingsPanel />
    </div>
  );
}
