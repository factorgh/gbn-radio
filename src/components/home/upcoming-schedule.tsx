import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock3, Radio } from "lucide-react";

export type UpcomingItem = {
  programme: {
    title: string;
    slug: string;
    category?: string;
    artworkUrl?: string;
    description?: string;
  };
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function UpcomingSchedule({
  locale,
  items,
  logoUrl,
  title,
  subtitle,
  emptyLabel,
  viewAllLabel,
  upNextLabel,
}: {
  locale: string;
  items: UpcomingItem[];
  logoUrl: string;
  title: string;
  subtitle: string;
  emptyLabel: string;
  viewAllLabel: string;
  upNextLabel: string;
}) {
  return (
    <section className="upcoming-band border-b border-border">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="section-rule mb-3" />
            <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl">
              {title}
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">{subtitle}</p>
          </div>
          <Link
            href={`/${locale}/programmes`}
            className="inline-flex items-center gap-1 text-sm text-gold transition hover:text-gold-bright"
          >
            {viewAllLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="empty-state flex flex-col items-center gap-3 py-10">
            <Radio className="h-6 w-6 text-gold/60" />
            <p>{emptyLabel}</p>
            <Link
              href={`/${locale}/programmes`}
              className="text-sm font-medium text-gold hover:text-gold-bright"
            >
              {viewAllLabel}
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item, index) => (
              <Link
                key={`${item.programme.slug}-${item.dayOfWeek}-${item.startTime}`}
                href={`/${locale}/programmes/${item.programme.slug}`}
                className="upcoming-card group relative overflow-hidden rounded-2xl border border-border bg-surface/60 transition hover:border-gold/45 hover:bg-surface"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={item.programme.artworkUrl || logoUrl}
                    alt=""
                    fill
                    className="object-cover transition duration-700 group-hover:scale-105"
                    sizes="(max-width:768px) 100vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                  {index === 0 ? (
                    <span className="absolute left-3 top-3 rounded-full border border-gold/40 bg-black/55 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold backdrop-blur">
                      {upNextLabel}
                    </span>
                  ) : null}
                  <div className="absolute inset-x-0 bottom-0 p-3.5">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
                      <Clock3 className="h-3 w-3" />
                      {DAY_NAMES[item.dayOfWeek]} · {item.startTime}–
                      {item.endTime}
                    </p>
                    <p className="mt-1 line-clamp-2 text-base font-semibold text-white">
                      {item.programme.title}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                  <p className="truncate text-xs text-muted">
                    {item.programme.category || "Show"}
                  </p>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gold/70 transition group-hover:translate-x-0.5 group-hover:text-gold" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
