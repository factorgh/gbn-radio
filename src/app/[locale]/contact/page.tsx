import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getPublicStreamConfig } from "@/lib/station";
import { ContactForm } from "@/components/forms/contact-form";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const station = await getPublicStreamConfig();
  const wa = station.whatsapp?.replace(/\D/g, "");

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-12 lg:grid-cols-2">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl">
          {dict.contact.title}
        </h1>
        <p className="mt-3 text-muted">{dict.contact.subtitle}</p>
        <div className="mt-8 space-y-3 text-sm text-muted">
          {station.email ? <p>{station.email}</p> : null}
          {station.phone ? <p>{station.phone}</p> : null}
          {station.address ? <p>{station.address}</p> : null}
        </div>
        {wa ? (
          <a
            href={`https://wa.me/${wa}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex rounded-full border border-gold/40 px-4 py-2 text-sm text-gold hover:bg-gold/10"
          >
            {dict.contact.whatsapp}
          </a>
        ) : null}
      </div>
      <div className="rounded-3xl border border-border bg-surface p-6">
        <ContactForm labels={dict.contact} />
      </div>
    </div>
  );
}
