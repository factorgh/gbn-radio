import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { getPresenters } from "@/lib/station";
import { PresenterAdminForm } from "@/components/admin/presenter-admin-form";

export default async function AdminPresentersPage() {
  const gate = await requireAuth("presenters:manage");
  if (gate.error === "Unauthorized") redirect("/admin/login");
  const canManage = !gate.error;
  const presenters = await getPresenters();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Presenters</h1>
        <p className="text-sm text-muted">Manage DJ and host profiles.</p>
      </div>
      {canManage ? <PresenterAdminForm /> : null}
      <div className="space-y-2">
        {presenters.map((p) => (
          <div
            key={p.slug}
            className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
          >
            <div>
              <p className="font-medium">{p.name}</p>
              <p className="text-xs text-muted">{p.roleTitle}</p>
            </div>
            <Link href={`/en/presenters/${p.slug}`} className="text-xs text-gold">
              View
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
