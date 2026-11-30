import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getPresenters, getPublicStreamConfig } from "@/lib/station";

export default async function PresentersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const [presenters, station] = await Promise.all([
    getPresenters(),
    getPublicStreamConfig(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 max-w-2xl sm:mb-10">
        <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl">
          {dict.presenters.title}
        </h1>
        <p className="mt-3 text-muted">{dict.presenters.subtitle}</p>
      </div>
      {presenters.length === 0 ? (
        <div className="empty-state">{dict.presenters.empty}</div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {presenters.map((presenter) => (
            <Link
              key={presenter.slug}
              href={`/${locale}/presenters/${presenter.slug}`}
              className="group overflow-hidden rounded-2xl border border-border bg-surface transition hover:border-gold/40"
            >
              <div className="relative aspect-[4/5]">
                <Image
                  src={presenter.photoUrl || station.logoUrl}
                  alt={presenter.name}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                  sizes="(max-width:768px) 100vw, 33vw"
                />
              </div>
              <div className="p-5">
                <h2 className="text-lg font-semibold">{presenter.name}</h2>
                <p className="text-xs uppercase tracking-wide text-gold">
                  {presenter.roleTitle}
                </p>
                <p className="mt-2 line-clamp-3 text-sm text-muted">
                  {presenter.bio}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
