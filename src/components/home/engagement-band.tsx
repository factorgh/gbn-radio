import Link from "next/link";
import { CalendarDays, HeartHandshake, Mic2 } from "lucide-react";

export function EngagementBand({
  locale,
  title,
  subtitle,
  requestLabel,
  scheduleLabel,
  presentersLabel,
}: {
  locale: string;
  title: string;
  subtitle: string;
  requestLabel: string;
  scheduleLabel: string;
  presentersLabel: string;
}) {
  const actions = [
    {
      href: `/${locale}/request`,
      label: requestLabel,
      icon: HeartHandshake,
      hint: "Song requests & dedications",
    },
    {
      href: `/${locale}/programmes`,
      label: scheduleLabel,
      icon: CalendarDays,
      hint: "Full weekly lineup",
    },
    {
      href: `/${locale}/presenters`,
      label: presentersLabel,
      icon: Mic2,
      hint: "Meet the voices",
    },
  ];

  return (
    <section className="engagement-band border-b border-border">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-8 max-w-2xl">
          <div className="section-rule mb-3" />
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl">
            {title}
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base">{subtitle}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group rounded-2xl border border-border bg-surface/50 p-5 transition hover:border-gold/45 hover:bg-surface"
              >
                <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold transition group-hover:bg-gold/20">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="text-base font-semibold group-hover:text-gold">
                  {action.label}
                </p>
                <p className="mt-1 text-sm text-muted">{action.hint}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
