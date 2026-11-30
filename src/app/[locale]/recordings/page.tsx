import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getReadyRecordings } from "@/lib/recordings";

function formatDuration(sec = 0) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default async function RecordingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const recordings = await getReadyRecordings(50);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 max-w-2xl">
        <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl">
          {dict.recordings.title}
        </h1>
        <p className="mt-3 text-muted">{dict.recordings.subtitle}</p>
      </div>

      {recordings.length === 0 ? (
        <div className="empty-state">{dict.recordings.empty}</div>
      ) : (
        <div className="space-y-4">
          {recordings.map((rec) => (
            <article
              key={String(rec._id)}
              className="rounded-2xl border border-border bg-surface p-4 sm:p-5"
            >
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold">{rec.title}</h2>
                  <p className="text-xs text-muted">
                    {dict.recordings.recorded}
                    {rec.startedAt
                      ? `: ${new Date(rec.startedAt).toLocaleString(locale)}`
                      : ""}
                    {rec.durationSec
                      ? ` · ${dict.recordings.duration} ${formatDuration(rec.durationSec)}`
                      : ""}
                  </p>
                </div>
              </div>
              {rec.publicUrl ? (
                <audio controls preload="none" className="w-full" src={rec.publicUrl}>
                  <track kind="captions" />
                </audio>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
