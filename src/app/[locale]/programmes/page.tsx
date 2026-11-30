import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import {
  getProgrammes,
  getOnAirProgramme,
  getPublicStreamConfig,
} from "@/lib/station";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function ProgrammesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const station = await getPublicStreamConfig();
  const [programmes, onAir] = await Promise.all([
    getProgrammes(),
    getOnAirProgramme(station.timezone),
  ]);
  const onAirSlug = onAir?.programme?.slug;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 max-w-2xl sm:mb-10">
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-foreground sm:text-5xl">
          {dict.programmes.title}
        </h1>
        <p className="mt-3 text-muted">{dict.programmes.subtitle}</p>
        <p className="mt-2 text-xs text-muted">
          Times shown in {station.timezone.replace("_", " ")}
        </p>
      </div>

      {programmes.length === 0 ? (
        <div className="empty-state">{dict.programmes.empty}</div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {programmes.map((programme) => {
            const hosts = (programme.presenterIds || []) as Array<{
              name?: string;
            }>;
            const airing = programme.slug === onAirSlug;
            return (
              <Link
                key={programme.slug}
                href={`/${locale}/programmes/${programme.slug}`}
                className="group overflow-hidden rounded-2xl border border-border bg-surface transition hover:border-gold/40"
              >
                <div className="relative aspect-[16/10]">
                  <Image
                    src={programme.artworkUrl || station.logoUrl}
                    alt={programme.title}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-105"
                    sizes="(max-width:768px) 100vw, 33vw"
                  />
                  {airing ? (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-danger px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                      <span className="live-pulse h-1.5 w-1.5 rounded-full bg-white" />
                      {dict.programmes.airing}
                    </span>
                  ) : null}
                </div>
                <div className="space-y-2 p-4">
                  <p className="text-xs uppercase tracking-wide text-gold">
                    {programme.category}
                  </p>
                  <h2 className="text-lg font-semibold">{programme.title}</h2>
                  <p className="line-clamp-2 text-sm text-muted">
                    {programme.description}
                  </p>
                  <p className="text-xs text-muted">
                    {hosts.map((h) => h.name).filter(Boolean).join(", ") || "GBN"}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {(programme.schedule || [])
                      .slice(0, 3)
                      .map(
                        (
                          slot: {
                            dayOfWeek: number;
                            startTime: string;
                            endTime: string;
                          },
                          i: number,
                        ) => (
                      <span
                        key={i}
                        className="rounded-md bg-background px-2 py-1 text-[11px] text-muted"
                      >
                        {DAY_NAMES[slot.dayOfWeek]} {slot.startTime}
                      </span>
                        ),
                      )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
