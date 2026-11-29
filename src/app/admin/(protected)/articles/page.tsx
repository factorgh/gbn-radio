import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { getArticles } from "@/lib/station";
import { ArticleAdminForm } from "@/components/admin/article-admin-form";

export default async function AdminArticlesPage() {
  const gate = await requireAuth("articles:manage");
  if (gate.error === "Unauthorized") redirect("/admin/login");
  if (gate.error === "Forbidden") {
    return <p className="text-danger">Forbidden</p>;
  }
  const articles = await getArticles({ limit: 50 });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Articles</h1>
        <p className="text-sm text-muted">Publish news and announcements.</p>
      </div>
      <ArticleAdminForm />
      <div className="space-y-2">
        {articles.map((a) => (
          <div
            key={a.slug}
            className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
          >
            <div>
              <p className="font-medium">{a.title}</p>
              <p className="text-xs text-muted">
                {a.status}
                {a.featured ? " · featured" : ""}
              </p>
            </div>
            <Link href={`/en/news/${a.slug}`} className="text-xs text-gold">
              View
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
