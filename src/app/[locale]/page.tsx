import Image from "next/image";
import Link from "next/link";
import {
  Music2,
  BookOpen,
  Users,
  Newspaper,
  Clapperboard,
  ArrowRight,
  Radio,
  Mic2,
  Download,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import {
  getPublicStreamConfig,
  getNowPlaying,
  getOnAirProgramme,
  getUpcomingProgrammes,
  getFeaturedPresenters,
  getArticles,
  getProgrammes,
  fetchStreamHealth,
} from "@/lib/station";
import { getReadyRecordings } from "@/lib/recordings";
import { HeroPlayButton } from "@/components/home/hero-play-button";
import { PwaInstallSection } from "@/components/home/pwa-install-section";
import { RailCarousel } from "@/components/home/rail-carousel";
import { UpcomingSchedule } from "@/components/home/upcoming-schedule";
import { EngagementBand } from "@/components/home/engagement-band";
import { EqBars } from "@/components/home/eq-bars";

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
  const [
    nowPlaying,
    onAir,
    upcoming,
    presenters,
    articles,
    programmes,
    health,
    recordings,
  ] = await Promise.all([
    getNowPlaying(),
    getOnAirProgramme(station.timezone),
    getUpcomingProgrammes(8, station.timezone),
    getFeaturedPresenters(8),
    getArticles({ limit: 4 }),
    getProgrammes(),
    fetchStreamHealth(station.stream.statusUrl),
    getReadyRecordings(6),
  ]);

  const browse = [
    {
      href: `/${locale}/programmes`,
      label: dict.home.pillars.gospel,
      icon: Music2,
    },
    {
      href: `/${locale}/programmes`,
      label: dict.home.pillars.sermons,
      icon: BookOpen,
    },
    {
      href: `/${locale}/programmes`,
      label: dict.home.pillars.interviews,
      icon: Users,
    },
    { href: `/${locale}/news`, label: dict.home.pillars.news, icon: Newspaper },
    {
      href: `/${locale}/presenters`,
      label: dict.nav.presenters,
      icon: Mic2,
    },
    {
      href: `/${locale}/recordings`,
      label: dict.nav.recordings,
      icon: Radio,
    },
    {
      href: `/${locale}/request`,
      label: dict.nav.request,
      icon: Clapperboard,
    },
  ];

  const topShows = programmes.slice(0, 8);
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
  const nextUp = upcoming[0];

  return (
    <div>
      {/* Full-bleed brand + listen — iHeart/TuneIn: audio first */}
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
        <div className="hero-stage__content mx-auto max-w-7xl px-4 pb-10 pt-20 sm:px-6 sm:pb-14 sm:pt-24 lg:pb-16">
          <div className="fade-in max-w-3xl space-y-5 sm:space-y-7">
            <div className="flex flex-wrap items-center gap-3">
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
              {isLive ? <EqBars /> : null}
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
              <p className="max-w-lg text-sm text-muted">{dict.home.listenHint}</p>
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
                {dict.home.exploreMore}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {nextUp ? (
              <Link
                href={`/${locale}/programmes/${nextUp.programme.slug}`}
                className="hero-up-next fade-in-delay"
              >
                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">
                  {dict.home.upNext}
                </span>
                <span className="min-w-0 truncate text-sm text-foreground/90">
                  {nextUp.programme.title}
                  <span className="text-muted">
                    {" "}
                    · {DAY_NAMES[nextUp.dayOfWeek]} {nextUp.startTime}
                  </span>
                </span>
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      {/* Now playing strip */}
      <section className="now-playing-strip">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4 sm:px-6 sm:py-5">
          <div className="relative hidden h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-gold/25 sm:block">
            <Image
              src={station.logoUrl}
              alt=""
              fill
              className="object-cover"
              sizes="56px"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
              {dict.home.nowPlaying}
            </p>
            <p className="mt-0.5 truncate text-base font-medium sm:text-lg">
              {onAir?.programme?.title || liveTitle}
            </p>
            <p className="truncate text-sm text-muted">
              {onAirHost}
              {liveTitle !== (onAir?.programme?.title || "")
                ? ` · ${liveArtist}`
                : ""}
              {nextUp
                ? ` · ${dict.home.upNext}: ${nextUp.programme.title}`
                : ""}
            </p>
          </div>
          <HeroPlayButton
            playLabel={dict.player.play}
            pauseLabel={dict.player.pause}
          />
        </div>
      </section>

      <UpcomingSchedule
        locale={locale}
        items={upcoming}
        logoUrl={station.logoUrl}
        title={dict.home.upcoming}
        subtitle={dict.home.upcomingSubtitle}
        emptyLabel={dict.home.emptySchedule}
        viewAllLabel={dict.home.viewSchedule}
        upNextLabel={dict.home.upNext}
      />

      {/* TuneIn-style browse pills */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            {dict.home.browse}
          </p>
          <div className="pill-rail">
            {browse.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.label + item.href} href={item.href} className="browse-pill">
                  <Icon className="h-3.5 w-3.5 text-gold" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <EngagementBand
        locale={locale}
        title={dict.home.joinTitle}
        subtitle={dict.home.joinSubtitle}
        requestLabel={dict.nav.request}
        scheduleLabel={dict.home.viewSchedule}
        presentersLabel={dict.nav.presenters}
      />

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

      {/* iHeart-style numbered Top Shows carousel */}
      {topShows.length > 0 ? (
        <section className="border-b border-border py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-2 flex items-end justify-between gap-4">
              <div>
                <div className="section-rule mb-3" />
                <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl">
                  {dict.home.topShows}
                </h2>
              </div>
              <Link
                href={`/${locale}/programmes`}
                className="hidden items-center gap-1 text-sm text-gold sm:inline-flex"
              >
                {dict.nav.programmes}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <RailCarousel label={dict.home.topShows}>
              {topShows.map((show, i) => (
                <Link
                  key={show.slug}
                  href={`/${locale}/programmes/${show.slug}`}
                  className="group relative w-[9.5rem] shrink-0 snap-start sm:w-[11.5rem]"
                >
                  <span className="rank-num absolute -left-1 bottom-10 z-0 opacity-90 sm:-left-2">
                    {i + 1}
                  </span>
                  <div className="relative z-10 ml-5 aspect-square overflow-hidden rounded-xl border border-border bg-surface sm:ml-7">
                    <Image
                      src={show.artworkUrl || station.logoUrl}
                      alt={show.title}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                      sizes="180px"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full gold-gradient text-black">
                        <Radio className="h-4 w-4" />
                      </span>
                    </span>
                  </div>
                  <p className="relative z-10 mt-3 line-clamp-2 text-sm font-medium leading-snug group-hover:text-gold">
                    {show.title}
                  </p>
                  <p className="relative z-10 mt-0.5 truncate text-xs text-muted">
                    {show.category}
                  </p>
                </Link>
              ))}
            </RailCarousel>
          </div>
        </section>
      ) : null}

      {history.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mb-5">
            <div className="section-rule mb-3" />
            <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl">
              {dict.home.recentlyPlayed}
            </h2>
          </div>
          <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
            {history.slice(0, 6).map((track, i) => (
              <div
                key={`${track.title}-${i}`}
                className="flex items-center gap-4 border-b border-border/70 py-3 last:border-0 sm:rounded-xl sm:border sm:border-border sm:bg-surface/40 sm:px-4 sm:py-3.5"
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
        </section>
      ) : null}

      {/* Presenters carousel */}
      {presenters.length > 0 ? (
        <section className="border-t border-border bg-surface/25 py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-2 flex items-end justify-between gap-4">
              <div>
                <div className="section-rule mb-3" />
                <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl">
                  {dict.home.featuredPresenters}
                </h2>
              </div>
              <Link
                href={`/${locale}/presenters`}
                className="hidden items-center gap-1 text-sm text-gold sm:inline-flex"
              >
                {dict.nav.presenters}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <RailCarousel label={dict.home.featuredPresenters}>
              {presenters.map((p) => (
                <Link
                  key={p.slug}
                  href={`/${locale}/presenters/${p.slug}`}
                  className="group w-[10rem] shrink-0 snap-start sm:w-[12rem]"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
                    <Image
                      src={p.photoUrl || station.logoUrl}
                      alt={p.name}
                      fill
                      className="object-cover transition duration-700 group-hover:scale-105"
                      sizes="200px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-gold/90">{p.roleTitle}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </RailCarousel>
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
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {articles.map((article) => (
              <Link
                key={article.slug}
                href={`/${locale}/news/${article.slug}`}
                className="group block"
              >
                <div className="relative mb-3 aspect-square overflow-hidden rounded-2xl">
                  <Image
                    src={article.coverImageUrl || station.logoUrl}
                    alt={article.title}
                    fill
                    className="object-cover transition duration-700 group-hover:scale-105"
                    sizes="(max-width:768px) 100vw, 25vw"
                  />
                </div>
                <h3 className="line-clamp-2 text-base font-medium leading-snug group-hover:text-gold">
                  {article.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted">
                  {article.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {recordings.length > 0 ? (
        <section className="border-t border-border bg-surface/20 py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-2 flex items-end justify-between gap-4">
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
            <RailCarousel label={dict.home.pastBroadcasts}>
              {recordings.map((rec) => (
                <Link
                  key={String(rec._id)}
                  href={`/${locale}/recordings`}
                  className="flex w-[16rem] shrink-0 snap-start flex-col justify-between rounded-2xl border border-border bg-background/50 p-5 transition hover:border-gold/40"
                >
                  <div>
                    <Download className="mb-3 h-4 w-4 text-gold" />
                    <p className="line-clamp-2 font-medium">{rec.title}</p>
                  </div>
                  <p className="mt-4 text-xs text-muted">
                    {rec.startedAt
                      ? new Date(rec.startedAt).toLocaleString()
                      : ""}
                  </p>
                </Link>
              ))}
            </RailCarousel>
          </div>
        </section>
      ) : null}
    </div>
  );
}
