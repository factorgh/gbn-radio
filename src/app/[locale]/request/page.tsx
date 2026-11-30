import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { EngagementForm } from "@/components/forms/engagement-form";

export default async function RequestPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl">
        {dict.engage.title}
      </h1>
      <p className="mt-3 text-muted">
        Song requests, dedications, messages, and programme suggestions are
        reviewed before going to air.
      </p>
      <div className="mt-8 rounded-3xl border border-border bg-surface p-6">
        <EngagementForm
          labels={{
            ...dict.engage,
            name: dict.contact.name,
            email: dict.contact.email,
          }}
        />
      </div>
    </div>
  );
}
