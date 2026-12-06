import Image from "next/image";
import Link from "next/link";
import { Music2, BookOpen, Users, Newspaper, Clapperboard, ArrowRight } from "lucide-react";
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
  const liveArtist =
    (nowPlaying as { artist?: string })?.artist || station.fullName;
  const onAirHost =
    (
      onAir?.programme?.presenterIds as Array<{ name?: string }> | undefined
    )?.[0]?.name || station.fullName;

  return (
    <div>
      {/* Audio-first full-bleed hero — brand + listen CTA + atmosphere */}
      <section className="hero-stage">
        <div className="hero-stage__media">
          <Image
            src={station.logoUrl}
            alt=""
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
        </div>
        <div className="hero-stage__veil" aria-hidden />
        <div className="hero-stage__content mx-auto max-w-7xl px-4 pb-12 pt-24 sm:px-6 sm:pb-16 sm:pt-28 lg:pb-20">
          <div className="fade-in max-w-3xl space-y-6 sm:space-y-8">
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] ${
                isLive
                  ? "border-gold/35 bg-black/35 text-gold backdrop-blur"
                  : "border-border bg-black/40 text-muted backdrop-blur"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isLive ? "live-pulse bg-danger" : "bg-muted"
                }`}
              />
              {isLive ? dict.home.liveNow : dict.home.offline}
              {isLive && typeof health.listeners === "number"
                ? ` · ${health.listeners}`
                : ""}
            </div>

            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.28em] text-muted sm:text-sm">
                {dict.home.fromGhana}
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-5xl leading-[0.92] text-gold sm:text-7xl lg:text-8xl">
                {station.stationName}
              </h1>
              <p className="max-w-xl text-base text-foreground/85 sm:text-xl">
                {station.tagline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <HeroPlayButton
                playLabel={dict.nav.listenLive}
                pauseLabel={dict.player.pause}
                size="lg"
              />
              <Link
                href={`/${locale}/programmes`}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-5 py-3.5 text-sm text-foreground backdrop-blur transition hover:border-gold/50 hover:text-gold sm:px-6 sm:py-4"
              >
                {dict.nav.programmes}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Now playing strip — radio sites keep this always visible under hero */}
      <section className="now-playing-strip">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
              {dict.home.nowPlaying}
            </p>
            <p className="mt-1 truncate text-base font-medium text-foreground sm:text-lg">
              {onAir?.programme?.title || liveTitle}
            </p>
            <p className="truncate text-sm text-muted">{onAirHost}</p>
          </div>
          <div className="hidden min-w-0 text-right sm:block">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
              {dict.home.onAir}
            </p>
            <p className="mt-1 truncate text-sm text-foreground/90">
              {liveTitle}
            </p>
            <p className="truncate text-xs text-muted">{liveArtist}</p>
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

      <section className="border-b border-border">
        <div className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-4 py-6 sm:gap-10 sm:px-6 sm:py-8">
          {pillars.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex min-w-[9.5rem] flex-1 items-center gap-3 text-sm text-muted"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/25 text-gold">
                <Icon className="h-4 w-4" />
              </span>
              <span className="leading-snug">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {(history.length > 0 || upcoming.length > 0) && (
        <section className="mx-auto grid max-w-7xl gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-16">
          {upcoming.length > 0 ? (
            <div>
              <div className="mb-5">
                <div className="section-rule mb-3" />
                <h2 className="font-[family-name:var(--font-display)] text-3xl text-foreground sm:text-4xl">
                  {dict.home.upcoming}
                </h2>
              </div>
              <div className="divide-y divide-border border-y border-border">
                {upcoming.map((item) => (
                  <Link
                    key={`${item.programme.slug}-${item.dayOfWeek}-${item.startTime}`}
                    href={`/${locale}/programmes/${item.programme.slug}`}
                    className="group flex items-center justify-between gap-4 py-4 transition hover:bg-surface/40"
                  >
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-[0.14em] text-gold">
                        {DAY_NAMES[item.dayOfWeek]} · {item.startTime}–
                        {item.endTime}
                      </p>
                      <p className="mt-1 truncate text-base font-medium group-hover:text-gold">
                        {item.programme.title}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted">
                      {item.programme.category}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {history.length > 0 ? (
            <div>
              <div className="mb-5">
                <div className="section-rule mb-3" />
                <h2 className="font-[family-name:var(--font-display)] text-3xl text-foreground sm:text-4xl">
                  {dict.home.recentlyPlayed}
                </h2>
              </div>
              <div className="space-y-1">
                {history.slice(0, 6).map((track, i) => (
                  <div
                    key={`${track.title}-${i}`}
                    className="flex items-center gap-4 border-b border-border/70 py-3 last:border-0"
                  >
                    <span className="w-6 shrink-0 text-xs tabular-nums text-gold/70">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{track.title}</p>
                      <p className="truncate text-xs text-muted">{track.artist}</p>
                    </div>
                    <Music2 className="h-4 w-4 shrink-0 text-gold/50" />
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      )}

      {presenters.length > 0 ? (
        <section className="border-t border-border bg-surface/25 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <div className="section-rule mb-3" />
                <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl">
                  {dict.home.featuredPresenters}
                </h2>
              </div>
              <Link
                href={`/${locale}/presenters`}
                className="inline-flex items-center gap-1 text-sm text-gold"
              >
                {dict.nav.presenters}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {presenters.map((p) => (
                <Link
                  key={p.slug}
                  href={`/${locale}/presenters/${p.slug}`}
                  className="group relative overflow-hidden rounded-2xl"
                >
                  <div className="relative aspect-[3/4]">
                    <Image
                      src={p.photoUrl || station.logoUrl}
                      alt={p.name}
                      fill
                      className="object-cover transition duration-700 group-hover:scale-105"
                      sizes="(max-width:768px) 50vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                      <p className="font-medium text-foreground">{p.name}</p>
                      <p className="text-xs text-gold/90">{p.roleTitle}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {articles.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <div className="section-rule mb-3" />
              <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl">
                {dict.home.latestNews}
              </h2>
            </div>
            <Link
              href={`/${locale}/news`}
              className="inline-flex items-center gap-1 text-sm text-gold"
            >
              {dict.nav.news}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {articles.map((article) => (
              <Link
                key={article.slug}
                href={`/${locale}/news/${article.slug}`}
                className="group block"
              >
                <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-2xl">
                  <Image
                    src={article.coverImageUrl || station.logoUrl}
                    alt={article.title}
                    fill
                    className="object-cover transition duration-700 group-hover:scale-105"
                    sizes="(max-width:768px) 100vw, 33vw"
                  />
                </div>
                <h3 className="text-lg font-medium leading-snug group-hover:text-gold">
                  {article.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted">
                  {article.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {recordings.length > 0 ? (
        <section className="border-t border-border bg-surface/20 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <div className="section-rule mb-3" />
                <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl">
                  {dict.home.pastBroadcasts}
                </h2>
              </div>
              <Link
                href={`/${locale}/recordings`}
                className="inline-flex items-center gap-1 text-sm text-gold"
              >
                {dict.nav.recordings}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {recordings.map((rec) => (
                <Link
                  key={String(rec._id)}
                  href={`/${locale}/recordings`}
                  className="rounded-2xl border border-border/80 bg-background/40 px-5 py-5 transition hover:border-gold/40"
                >
                  <p className="font-medium">{rec.title}</p>
                  <p className="mt-2 text-xs text-muted">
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
