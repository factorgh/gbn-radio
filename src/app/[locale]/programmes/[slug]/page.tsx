import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getProgrammeBySlug, getPublicStreamConfig } from "@/lib/station";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default async function ProgrammeDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: localeParam, slug } = await params;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const station = await getPublicStreamConfig();
  const programme = await getProgrammeBySlug(slug);
  if (!programme) notFound();

  const hosts = (programme.presenterIds || []) as Array<{
    name?: string;
    slug?: string;
    photoUrl?: string;
  }>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <Link
        href={`/${locale}/programmes`}
        className="text-sm text-gold hover:text-gold-bright"
      >
        ← {dict.programmes.title}
      </Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-border">
          <Image
            src={programme.artworkUrl || station.logoUrl}
            alt={programme.title}
            fill
            className="object-cover"
            sizes="(max-width:1024px) 100vw, 40vw"
          />
        </div>
        <div>
          <p className="text-sm uppercase tracking-wide text-gold">
            {programme.category}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl sm:text-5xl">
            {programme.title}
          </h1>
          <p className="mt-4 text-muted">{programme.description}</p>

          <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide">
            {dict.programmes.schedule}
          </h2>
          <ul className="mt-3 space-y-2">
            {(programme.schedule || []).map(
              (
                slot: {
                  dayOfWeek: number;
                  startTime: string;
                  endTime: string;
                },
                i: number,
              ) => (
              <li
                key={i}
                className="rounded-xl border border-border bg-surface px-4 py-3 text-sm"
              >
                {DAY_NAMES[slot.dayOfWeek]} · {slot.startTime}–{slot.endTime}
              </li>
              ),
            )}
          </ul>

          <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide">
            {dict.programmes.hosts}
          </h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {hosts.map((host) => (
              <Link
                key={host.slug || host.name}
                href={
                  host.slug
                    ? `/${locale}/presenters/${host.slug}`
                    : `/${locale}/presenters`
                }
                className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-sm hover:border-gold/40"
              >
                {host.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
