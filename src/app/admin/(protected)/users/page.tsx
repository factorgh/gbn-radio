import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { tryConnectDB } from "@/lib/db";
import { User } from "@/models/User";
import { UserAdminForm } from "@/components/admin/user-admin-form";

export default async function AdminUsersPage() {
  const gate = await requireAuth("users:manage");
  if (gate.error === "Unauthorized") redirect("/admin/login");
  if (gate.error === "Forbidden") {
    return <p className="text-danger">Only admins can manage users.</p>;
  }

  const conn = await tryConnectDB();
  const users = conn
    ? await User.find().select("-passwordHash").sort({ createdAt: -1 }).lean()
    : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Users & roles</h1>
        <p className="text-sm text-muted">
          Roles: Super Admin, Admin, Editor, Presenter, Content Manager.
        </p>
      </div>
      <UserAdminForm />
      <div className="space-y-2">
        {users.length === 0 ? (
          <p className="text-sm text-muted">
            No users yet. Run <code>npm run seed</code> after MongoDB is up.
          </p>
        ) : (
          users.map((u) => (
            <div
              key={String(u._id)}
              className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
            >
              <div>
                <p className="font-medium">{u.name}</p>
                <p className="text-xs text-muted">{u.email}</p>
              </div>
              <span className="text-xs capitalize text-gold">
                {String(u.role).replace("_", " ")}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
