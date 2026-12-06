import Image from "next/image";
import Link from "next/link";
import { Music2, BookOpen, Users, Newspaper, Clapperboard } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import {
  getPublicStreamConfig,
  getNowPlaying,
  getOnAirProgramme,
  getUpcomingProgrammes,
  getFeaturedPresenters,
  getArticles,
  fetchStreamHealth,
} from "@/lib/station";
import { getReadyRecordings } from "@/lib/recordings";
import { HeroPlayButton } from "@/components/home/hero-play-button";
import { PwaInstallSection } from "@/components/home/pwa-install-section";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const station = await getPublicStreamConfig();
  const [nowPlaying, onAir, upcoming, presenters, articles, health, recordings] =
    await Promise.all([
      getNowPlaying(),
      getOnAirProgramme(station.timezone),
      getUpcomingProgrammes(5, station.timezone),
      getFeaturedPresenters(4),
      getArticles({ limit: 3 }),
      fetchStreamHealth(station.stream.statusUrl),
      getReadyRecordings(3),
    ]);

  const pillars = [
    { icon: Music2, label: dict.home.pillars.gospel },
    { icon: BookOpen, label: dict.home.pillars.sermons },
    { icon: Users, label: dict.home.pillars.interviews },
    { icon: Newspaper, label: dict.home.pillars.news },
    { icon: Clapperboard, label: dict.home.pillars.entertainment },
  ];

  const history =
    (nowPlaying as { history?: Array<{ title?: string; artist?: string }> })
      ?.history || [];
  const isLive = health.status === "online";
  const liveTitle =
    station.liveMeta?.title ||
    (nowPlaying as { title?: string })?.title ||
    "GBN Radio Live";

  return (
    <div>
      <section className="hero-glow relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
          <div className="fade-in space-y-5 sm:space-y-6">
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${
                isLive
                  ? "border-gold/30 bg-gold/10 text-gold"
                  : "border-border bg-surface text-muted"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isLive ? "live-pulse bg-danger" : "bg-muted"
                }`}
              />
              {isLive ? dict.home.liveNow : dict.home.offline}
              {isLive && typeof health.listeners === "number"
                ? ` · ${health.listeners} listening`
                : ""}
            </div>
            <p className="text-xs uppercase tracking-[0.25em] text-muted sm:text-sm">
              {dict.home.fromGhana}
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-4xl leading-none text-foreground sm:text-6xl lg:text-7xl">
              <span className="text-gold">{station.stationName}</span>
            </h1>
            <p className="max-w-xl text-base italic text-muted sm:text-xl">
              {station.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <HeroPlayButton
                playLabel={dict.player.play}
                pauseLabel={dict.player.pause}
              />
              <Link
                href={`/${locale}/programmes`}
                className="rounded-full border border-border px-5 py-3 text-sm text-foreground transition hover:border-gold/50 hover:text-gold"
              >
                {dict.nav.programmes}
              </Link>
            </div>
            <div className="rounded-2xl border border-border bg-surface/70 p-4 backdrop-blur">
              <p className="text-xs uppercase tracking-wide text-muted">
                {dict.home.onAir}
              </p>
              <p className="mt-1 text-base font-medium text-foreground sm:text-lg">
                {onAir?.programme?.title || liveTitle}
              </p>
              <p className="text-sm text-muted">
                {(
                  onAir?.programme?.presenterIds as
                    | Array<{ name?: string }>
                    | undefined
                )?.[0]?.name || station.fullName}
              </p>
            </div>
          </div>

          <div className="fade-in relative mx-auto w-full max-w-sm sm:max-w-md">
            <div className="absolute -inset-6 rounded-full bg-gold/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-[1.5rem] border border-gold/30 bg-surface shadow-2xl sm:rounded-[2rem]">
              <div className="relative aspect-square">
                <Image
                  src={station.logoUrl}
                  alt={station.stationName}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 420px"
                />
              </div>
              <div className="space-y-1 border-t border-border p-4 sm:p-5">
                <p className="text-xs uppercase tracking-wide text-gold">
                  {dict.home.nowPlaying}
                </p>
                <p className="text-base font-semibold sm:text-lg">{liveTitle}</p>
                <p className="text-sm text-muted">
                  {(nowPlaying as { artist?: string })?.artist ||
                    station.fullName}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PwaInstallSection
        title={dict.home.installAppTitle}
        subtitle={dict.home.installAppSubtitle}
        labels={{
          install: dict.home.installAppCta,
          installHint: dict.home.installAppHint,
          iosHint: dict.home.installAppIos,
          installed: dict.home.installAppDone,
        }}
      />

      <section className="border-y border-border bg-surface/40">
        <div className="mx-auto flex max-w-7xl gap-4 overflow-x-auto px-4 py-5 sm:gap-6 sm:px-6 sm:py-6">
          {pillars.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex min-w-[140px] flex-1 items-center gap-3 text-sm text-muted sm:min-w-[160px]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/30 text-gold">
                <Icon className="h-4 w-4" />
              </span>
              {label}
            </div>
          ))}
        </div>
      </section>

      {(history.length > 0 || upcoming.length > 0) && (
        <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2">
          {history.length > 0 ? (
            <div>
              <h2 className="mb-4 text-xl font-semibold text-foreground sm:text-2xl">
                {dict.home.recentlyPlayed}
              </h2>
              <div className="space-y-3">
                {history.slice(0, 6).map((track, i) => (
                  <div
                    key={`${track.title}-${i}`}
                    className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{track.title}</p>
                      <p className="text-xs text-muted">{track.artist}</p>
                    </div>
                    <Music2 className="h-4 w-4 text-gold/70" />
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          {upcoming.length > 0 ? (
            <div>
              <h2 className="mb-4 text-xl font-semibold text-foreground sm:text-2xl">
                {dict.home.upcoming}
              </h2>
              <div className="space-y-3">
                {upcoming.map((item) => (
                  <Link
                    key={`${item.programme.slug}-${item.dayOfWeek}-${item.startTime}`}
                    href={`/${locale}/programmes/${item.programme.slug}`}
                    className="block rounded-xl border border-border bg-surface px-4 py-3 transition hover:border-gold/40"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">
                          {item.programme.title}
                        </p>
                        <p className="text-xs text-muted">
                          {DAY_NAMES[item.dayOfWeek]} · {item.startTime}–
                          {item.endTime}
                        </p>
                      </div>
                      <span className="text-xs text-gold">
                        {item.programme.category}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      )}

      {presenters.length > 0 ? (
        <section className="border-t border-border bg-surface/30 py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="text-xl font-semibold sm:text-2xl">
                {dict.home.featuredPresenters}
              </h2>
              <Link href={`/${locale}/presenters`} className="text-sm text-gold">
                {dict.nav.presenters}
              </Link>
            </div>
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
              {presenters.map((p) => (
                <Link
                  key={p.slug}
                  href={`/${locale}/presenters/${p.slug}`}
                  className="group overflow-hidden rounded-2xl border border-border bg-surface transition hover:border-gold/40"
                >
                  <div className="relative aspect-[4/5]">
                    <Image
                      src={p.photoUrl || station.logoUrl}
                      alt={p.name}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                      sizes="(max-width:768px) 50vw, 25vw"
                    />
                  </div>
                  <div className="p-3 sm:p-4">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted">{p.roleTitle}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {articles.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="text-xl font-semibold sm:text-2xl">
              {dict.home.latestNews}
            </h2>
            <Link href={`/${locale}/news`} className="text-sm text-gold">
              {dict.nav.news}
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {articles.map((article) => (
              <Link
                key={article.slug}
                href={`/${locale}/news/${article.slug}`}
                className="overflow-hidden rounded-2xl border border-border bg-surface transition hover:border-gold/40"
              >
                <div className="relative aspect-[16/10]">
                  <Image
                    src={article.coverImageUrl || station.logoUrl}
                    alt={article.title}
                    fill
                    className="object-cover"
                    sizes="(max-width:768px) 100vw, 33vw"
                  />
                </div>
                <div className="space-y-2 p-4">
                  <h3 className="font-medium leading-snug">{article.title}</h3>
                  <p className="line-clamp-2 text-sm text-muted">
                    {article.excerpt}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {recordings.length > 0 ? (
        <section className="border-t border-border bg-surface/20 py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="text-xl font-semibold sm:text-2xl">
                {dict.home.pastBroadcasts}
              </h2>
              <Link href={`/${locale}/recordings`} className="text-sm text-gold">
                {dict.nav.recordings}
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {recordings.map((rec) => (
                <Link
                  key={String(rec._id)}
                  href={`/${locale}/recordings`}
                  className="rounded-2xl border border-border bg-surface p-4 transition hover:border-gold/40"
                >
                  <p className="font-medium">{rec.title}</p>
                  <p className="mt-1 text-xs text-muted">
                    {rec.startedAt
                      ? new Date(rec.startedAt).toLocaleString()
                      : ""}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
