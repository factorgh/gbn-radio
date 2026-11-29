import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import {
  getPresenterBySlug,
  getProgrammes,
  getPublicStreamConfig,
} from "@/lib/station";

export default async function PresenterDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: localeParam, slug } = await params;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const [presenter, programmes, station] = await Promise.all([
    getPresenterBySlug(slug),
    getProgrammes(),
    getPublicStreamConfig(),
  ]);
  if (!presenter) notFound();

  const hosted = programmes.filter((p) =>
    ((p.presenterIds || []) as Array<{ slug?: string }>).some(
      (h) => h.slug === presenter.slug,
    ),
  );

  const socials = Object.entries(
    (presenter.socials || {}) as Record<string, string | undefined>,
  ).filter(([, v]) => v);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <Link
        href={`/${locale}/presenters`}
        className="text-sm text-gold hover:text-gold-bright"
      >
        ← {dict.presenters.title}
      </Link>
      <div className="mt-6 grid gap-8 md:grid-cols-[280px_1fr]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-border">
          <Image
            src={presenter.photoUrl || station.logoUrl}
            alt={presenter.name}
            fill
            className="object-cover"
            sizes="280px"
          />
        </div>
        <div>
          <p className="text-sm uppercase tracking-wide text-gold">
            {presenter.roleTitle}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl sm:text-5xl">
            {presenter.name}
          </h1>
          <p className="mt-4 whitespace-pre-line text-muted">{presenter.bio}</p>
          {socials.length > 0 ? (
            <div className="mt-6 flex flex-wrap gap-3">
              {socials.map(([key, url]) => (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-border px-3 py-1.5 text-sm capitalize text-gold hover:border-gold/50"
                >
                  {key}
                </a>
              ))}
            </div>
          ) : null}
          {hosted.length > 0 ? (
            <div className="mt-8">
              <h2 className="text-sm font-semibold uppercase tracking-wide">
                {dict.nav.programmes}
              </h2>
              <div className="mt-3 space-y-2">
                {hosted.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/${locale}/programmes/${p.slug}`}
                    className="block rounded-xl border border-border bg-surface px-4 py-3 text-sm hover:border-gold/40"
                  >
                    {p.title}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
