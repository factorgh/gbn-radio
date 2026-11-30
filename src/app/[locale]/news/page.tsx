import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getArticles, getPublicStreamConfig } from "@/lib/station";
import { formatDate } from "@/lib/utils";

export default async function NewsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale: localeParam } = await params;
  const { q } = await searchParams;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const [articles, station] = await Promise.all([
    getArticles({ q, limit: 24 }),
    getPublicStreamConfig(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl">
            {dict.news.title}
          </h1>
          <p className="mt-3 text-muted">{dict.news.subtitle}</p>
        </div>
        <form className="w-full sm:max-w-xs">
          <input
            name="q"
            defaultValue={q || ""}
            placeholder={dict.news.search}
            className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none ring-gold focus:ring-1"
          />
        </form>
      </div>

      {articles.length === 0 ? (
        <div className="empty-state">{dict.news.empty}</div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <Link
              key={article.slug}
              href={`/${locale}/news/${article.slug}`}
              className="overflow-hidden rounded-2xl border border-border bg-surface transition hover:border-gold/40"
            >
              <div className="relative aspect-[16/10]">
                <Image
                  src={article.coverImageUrl || station.logoUrl}
                  alt={article.title}
                  fill
                  className="object-cover"
                  sizes="(max-width:768px) 100vw, 33vw"
                />
                {article.featured ? (
                  <span className="absolute left-3 top-3 rounded-full bg-gold px-2.5 py-1 text-[10px] font-semibold uppercase text-black">
                    {dict.news.featured}
                  </span>
                ) : null}
              </div>
              <div className="space-y-2 p-4">
                <p className="text-xs text-muted">
                  {article.publishedAt
                    ? formatDate(article.publishedAt, locale)
                    : ""}
                </p>
                <h2 className="text-lg font-semibold leading-snug">
                  {article.title}
                </h2>
                <p className="line-clamp-3 text-sm text-muted">{article.excerpt}</p>
                <span className="inline-block text-sm text-gold">
                  {dict.news.readMore}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
