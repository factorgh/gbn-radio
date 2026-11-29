import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { getProgrammes } from "@/lib/station";
import { ProgrammeAdminForm } from "@/components/admin/programme-admin-form";

export default async function AdminProgrammesPage() {
  const gate = await requireAuth("programmes:manage");
  if (gate.error === "Unauthorized") redirect("/admin/login");
  const canManage = !gate.error;
  const programmes = await getProgrammes();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Programmes</h1>
        <p className="text-sm text-muted">
          Create and schedule shows. Recurring slots use station timezone.
        </p>
      </div>
      {canManage ? <ProgrammeAdminForm /> : null}
      <div className="space-y-2">
        {programmes.map((p) => (
          <div
            key={p.slug}
            className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
          >
            <div>
              <p className="font-medium">{p.title}</p>
              <p className="text-xs text-muted">
                {p.category} · {(p.schedule || []).length} slots
              </p>
            </div>
            <Link
              href={`/en/programmes/${p.slug}`}
              className="text-xs text-gold"
            >
              View
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
