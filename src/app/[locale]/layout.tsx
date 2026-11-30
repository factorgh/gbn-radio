import { notFound } from "next/navigation";
import { locales, rtlLocales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getPublicStreamConfig, getNowPlaying, getOnAirProgramme } from "@/lib/station";
import { AppProviders } from "@/components/providers/app-providers";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { LivePlayer } from "@/components/player/live-player";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  if (!locales.includes(localeParam as Locale)) notFound();
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const station = await getPublicStreamConfig();
  const nowPlaying = await getNowPlaying();
  const onAir = await getOnAirProgramme(station.timezone);
  const dir = rtlLocales.includes(locale) ? "rtl" : "ltr";
  const liveTitle = station.liveMeta?.title;
  const liveParts = liveTitle?.includes(" - ")
    ? liveTitle.split(" - ")
    : null;
  const liveArtist = liveParts?.[0];
  const liveTrack = liveParts ? liveParts.slice(1).join(" - ") : liveTitle;

  return (
    <div lang={locale} dir={dir}>
      <AppProviders
        streamUrl={station.stream.primaryUrl}
        backupUrls={station.stream.backupUrls}
        playerEnabled={station.stream.playerEnabled}
      >
        <SiteHeader
          locale={locale}
          logoUrl={station.logoUrl}
          stationName={station.stationName}
          labels={dict.nav}
        />
        <main className="page-shell flex-1">{children}</main>
        <SiteFooter
          locale={locale}
          stationName={station.stationName}
          tagline={station.tagline}
          email={station.email}
          phone={station.phone}
          address={station.address}
          socials={station.socials}
          labels={{
            programmes: dict.nav.programmes,
            presenters: dict.nav.presenters,
            news: dict.nav.news,
            recordings: dict.nav.recordings,
            contact: dict.nav.contact,
            request: dict.nav.request,
            rights: dict.footer.rights,
            from: dict.footer.from,
          }}
        />
        <LivePlayer
          stationName={station.stationName}
          logoUrl={station.logoUrl}
          nowPlayingTitle={
            liveArtist ? liveTrack : liveTitle || nowPlaying?.title
          }
          nowPlayingArtist={
            liveArtist || nowPlaying?.artist || station.fullName
          }
          programmeTitle={
            onAir?.programme?.title ||
            (nowPlaying as { programmeId?: { title?: string } })?.programmeId
              ?.title
          }
          labels={dict.player}
        />
      </AppProviders>
    </div>
  );
}
