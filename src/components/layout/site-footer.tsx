import Link from "next/link";
import type { Locale } from "@/i18n/config";

interface SiteFooterProps {
  locale: Locale;
  stationName: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  socials: Record<string, string | undefined>;
  labels: {
    programmes: string;
    presenters: string;
    news: string;
    recordings: string;
    contact: string;
    request: string;
    rights: string;
    from: string;
  };
}

export function SiteFooter({
  locale,
  stationName,
  tagline,
  email,
  phone,
  address,
  socials,
  labels,
}: SiteFooterProps) {
  const year = new Date().getFullYear();
  const socialEntries = Object.entries(socials).filter(([, v]) => v);

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-lg font-semibold text-gold">{stationName}</p>
          <p className="mt-1 text-sm italic text-muted">{tagline}</p>
          <p className="mt-4 text-sm text-muted">{labels.from}</p>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-foreground">
            Explore
          </p>
          <div className="flex flex-col gap-2 text-sm text-muted">
            <Link href={`/${locale}/programmes`} className="hover:text-gold">
              {labels.programmes}
            </Link>
            <Link href={`/${locale}/presenters`} className="hover:text-gold">
              {labels.presenters}
            </Link>
            <Link href={`/${locale}/news`} className="hover:text-gold">
              {labels.news}
            </Link>
            <Link href={`/${locale}/recordings`} className="hover:text-gold">
              {labels.recordings}
            </Link>
            <Link href={`/${locale}/contact`} className="hover:text-gold">
              {labels.contact}
            </Link>
            <Link href={`/${locale}/request`} className="hover:text-gold">
              {labels.request}
            </Link>
          </div>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-foreground">
            Contact
          </p>
          <div className="space-y-2 text-sm text-muted">
            {email ? <p>{email}</p> : null}
            {phone ? <p>{phone}</p> : null}
            {address ? <p>{address}</p> : null}
            {socialEntries.length > 0 ? (
              <div className="flex flex-wrap gap-3 pt-2">
                {socialEntries.map(([key, url]) => (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="capitalize text-gold hover:text-gold-bright"
                  >
                    {key}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted">
        © {year} {stationName}. {labels.rights}
      </div>
    </footer>
  );
}
