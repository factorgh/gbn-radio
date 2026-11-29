import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getArticleBySlug, getPublicStreamConfig } from "@/lib/station";
import { formatDate } from "@/lib/utils";

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: localeParam, slug } = await params;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const [article, station] = await Promise.all([
    getArticleBySlug(slug),
    getPublicStreamConfig(),
  ]);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href={`/${locale}/news`} className="text-sm text-gold">
        ← {dict.news.title}
      </Link>
      <p className="mt-6 text-xs text-muted">
        {article.publishedAt ? formatDate(article.publishedAt, locale) : ""}
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl leading-tight sm:text-5xl">
        {article.title}
      </h1>
      <p className="mt-4 text-lg text-muted">{article.excerpt}</p>
      <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl border border-border">
        <Image
          src={article.coverImageUrl || station.logoUrl}
          alt={article.title}
          fill
          className="object-cover"
          sizes="(max-width:768px) 100vw, 768px"
        />
      </div>
      <div className="prose prose-invert mt-8 max-w-none whitespace-pre-line text-foreground/90">
        {article.body}
      </div>
    </article>
  );
}
