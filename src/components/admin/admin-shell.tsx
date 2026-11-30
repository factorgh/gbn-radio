import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";

const nav = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/stream", label: "Stream" },
  { href: "/admin/recordings", label: "Recordings" },
  { href: "/admin/programmes", label: "Programmes" },
  { href: "/admin/presenters", label: "Presenters" },
  { href: "/admin/articles", label: "Articles" },
  { href: "/admin/requests", label: "Requests" },
  { href: "/admin/users", label: "Users" },
];

export async function AdminShell({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border md:hidden">
        <div className="flex gap-2 overflow-x-auto px-4 py-3">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-full border border-border px-3 py-1 text-xs text-muted"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        <aside className="hidden w-56 shrink-0 md:block">
          <p className="mb-4 text-sm font-semibold text-gold">GBN Admin</p>
          <nav className="space-y-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <form
            className="mt-6"
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/admin/login" });
            }}
          >
            <button type="submit" className="text-sm text-muted hover:text-danger">
              Sign out
            </button>
          </form>
          <p className="mt-4 text-xs text-muted">{session.user.email}</p>
          <p className="text-xs capitalize text-gold">
            {session.user.role.replace("_", " ")}
          </p>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
