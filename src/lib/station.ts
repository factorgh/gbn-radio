import { tryConnectDB } from "@/lib/db";
import { StationSettings } from "@/models/StationSettings";
import { NowPlaying } from "@/models/Analytics";
import { Programme } from "@/models/Programme";
import { Presenter } from "@/models/Presenter";
import { Article } from "@/models/Article";
import { fallbackStation } from "@/lib/fallbacks";

export async function getStationSettings() {
  const conn = await tryConnectDB();
  if (!conn) return fallbackStation;
  let settings = await StationSettings.findOne({ key: "default" }).lean();
  if (!settings) {
    try {
      await StationSettings.create({ key: "default" });
    } catch {
      // Ignore duplicate-key races during static generation.
    }
    settings = await StationSettings.findOne({ key: "default" }).lean();
  }
  return settings || fallbackStation;
}

function isHttpsUrl(url: string) {
  return /^https:\/\//i.test(url);
}

/** Prefer public HTTPS mounts for the browser; Icecast listenurl is often bare HTTP:8000. */
function publicStreamCandidates(opts: {
  configuredPrimary: string;
  configuredBackups: string[];
  listenurl: string;
  appUrl: string;
}) {
  const sameOriginHttps = (() => {
    try {
      const base = opts.appUrl || "";
      if (!base.startsWith("https://")) return "";
      return new URL("/stream", base).toString();
    } catch {
      return "";
    }
  })();

  const ranked = [
    opts.configuredPrimary,
    ...opts.configuredBackups,
    sameOriginHttps,
    opts.listenurl,
  ].filter(Boolean);

  // Stable unique list; HTTPS first so mixed-content HTTP:8000 is never preferred
  const unique = Array.from(new Set(ranked));
  unique.sort((a, b) => Number(isHttpsUrl(b)) - Number(isHttpsUrl(a)));
  return unique;
}

export async function getPublicStreamConfig() {
  const settings = await getStationSettings();
  const configuredPrimary =
    settings.stream?.primaryUrl ||
    process.env.NEXT_PUBLIC_STREAM_URL ||
    "";
  const configuredBackups: string[] = [
    ...(settings.stream?.backupUrls || []),
    process.env.NEXT_PUBLIC_STREAM_BACKUP_URL || "",
  ].filter(Boolean);

  const statusUrl =
    settings.stream?.statusUrl || process.env.STREAM_STATUS_URL || "";
  const health = await fetchStreamHealth(statusUrl);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  const candidates = publicStreamCandidates({
    configuredPrimary,
    configuredBackups,
    listenurl: health.listenurl || "",
    appUrl,
  });
  const primaryUrl = candidates[0] || "";
  const backupUrls = candidates.slice(1);

  return {
    stationName: settings.stationName,
    fullName: settings.fullName,
    tagline: settings.tagline,
    logoUrl: settings.logoUrl,
    timezone: settings.timezone,
    email: settings.email,
    phone: settings.phone,
    whatsapp: settings.whatsapp,
    address: settings.address,
    about: settings.about,
    socials: settings.socials || {},
    stream: {
      primaryUrl,
      backupUrls,
      playerEnabled: settings.stream?.playerEnabled !== false,
      format: settings.stream?.format || "mp3",
      statusUrl,
    },
    liveMeta: {
      title: health.title,
      listeners: health.listeners,
      status: health.status,
    },
  };
}

function parseTimeToMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function getLocalNow(timezone: string) {
  return new Date(new Date().toLocaleString("en-US", { timeZone: timezone }));
}

export async function getOnAirProgramme(timezone = "Africa/Accra") {
  const programmes = await getProgrammes();
  const now = getLocalNow(timezone);
  const day = now.getDay();
  const minutes = now.getHours() * 60 + now.getMinutes();

  for (const programme of programmes) {
    for (const slot of programme.schedule || []) {
      if (slot.dayOfWeek !== day) continue;
      const start = parseTimeToMinutes(slot.startTime);
      const end = parseTimeToMinutes(slot.endTime);
      const inRange =
        end > start
          ? minutes >= start && minutes < end
          : minutes >= start || minutes < end;
      if (inRange) return { programme, slot, now };
    }
  }
  return null;
}

export async function getUpcomingProgrammes(
  limit = 6,
  timezone = "Africa/Accra",
) {
  const programmes = await getProgrammes();
  const now = getLocalNow(timezone);
  const day = now.getDay();
  const minutes = now.getHours() * 60 + now.getMinutes();

  const upcoming: Array<{
    programme: (typeof programmes)[number];
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    sortKey: number;
  }> = [];

  for (const programme of programmes) {
    for (const slot of programme.schedule || []) {
      let dayOffset = (slot.dayOfWeek - day + 7) % 7;
      const start = parseTimeToMinutes(slot.startTime);
      if (dayOffset === 0 && start <= minutes) dayOffset = 7;
      upcoming.push({
        programme,
        dayOfWeek: slot.dayOfWeek,
        startTime: slot.startTime,
        endTime: slot.endTime,
        sortKey: dayOffset * 1440 + start,
      });
    }
  }

  return upcoming.sort((a, b) => a.sortKey - b.sortKey).slice(0, limit);
}

export async function getNowPlaying() {
  const conn = await tryConnectDB();
  if (!conn) {
    return {
      title: "GBN Radio Live",
      artist: "Grace Broadcasting Network",
      artworkUrl: "",
      history: [],
    };
  }
  let doc = await NowPlaying.findOne({ key: "current" })
    .populate("programmeId")
    .populate("presenterId")
    .lean();
  if (!doc) {
    try {
      await NowPlaying.create({
        key: "current",
        title: "GBN Radio Live",
        artist: "Grace Broadcasting Network",
        history: [],
      });
    } catch {
      // Concurrent builds may race on the unique key — ignore duplicate errors.
    }
    doc = await NowPlaying.findOne({ key: "current" })
      .populate("programmeId")
      .populate("presenterId")
      .lean();
  }
  return doc;
}

export async function getProgrammes() {
  const conn = await tryConnectDB();
  if (!conn) return [];
  return Programme.find({ isActive: true })
    .populate("presenterIds")
    .sort({ title: 1 })
    .lean();
}

export async function getProgrammeBySlug(slug: string) {
  const programmes = await getProgrammes();
  return programmes.find((p) => p.slug === slug) || null;
}

export async function getFeaturedPresenters(limit = 6) {
  const conn = await tryConnectDB();
  if (!conn) return [];
  return Presenter.find({ isActive: true, featured: true })
    .sort({ name: 1 })
    .limit(limit)
    .lean();
}

export async function getPresenters() {
  const conn = await tryConnectDB();
  if (!conn) return [];
  return Presenter.find({ isActive: true }).sort({ name: 1 }).lean();
}

export async function getPresenterBySlug(slug: string) {
  const presenters = await getPresenters();
  return presenters.find((p) => p.slug === slug) || null;
}

export async function getArticles(opts?: {
  featured?: boolean;
  q?: string;
  limit?: number;
}) {
  const conn = await tryConnectDB();
  if (!conn) return [];

  const filter: Record<string, unknown> = { status: "published" };
  if (opts?.featured) filter.featured = true;
  if (opts?.q) filter.$text = { $search: opts.q };

  return Article.find(filter)
    .sort({ publishedAt: -1 })
    .limit(opts?.limit || 20)
    .lean();
}

export async function getArticleBySlug(slug: string) {
  const conn = await tryConnectDB();
  if (!conn) return null;
  return Article.findOne({ slug, status: "published" }).lean();
}

export async function fetchStreamHealth(statusUrl?: string) {
  if (!statusUrl) {
    return {
      status: "unknown" as const,
      listeners: undefined,
      title: undefined,
      bitrate: undefined,
      listenurl: undefined,
    };
  }
  try {
    const res = await fetch(statusUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      return {
        status: "offline" as const,
        listeners: undefined,
        title: undefined,
        bitrate: undefined,
        listenurl: undefined,
      };
    }
    const data = await res.json();
    const source =
      data?.icestats?.source &&
      (Array.isArray(data.icestats.source)
        ? data.icestats.source[0]
        : data.icestats.source);
    if (!source) {
      return {
        status: "offline" as const,
        listeners: undefined,
        title: undefined,
        bitrate: undefined,
        listenurl: undefined,
      };
    }
    return {
      status: "online" as const,
      listeners: source?.listeners as number | undefined,
      title: source?.title as string | undefined,
      bitrate: source?.bitrate as number | undefined,
      listenurl: source?.listenurl as string | undefined,
    };
  } catch {
    return {
      status: "offline" as const,
      listeners: undefined,
      title: undefined,
      bitrate: undefined,
      listenurl: undefined,
    };
  }
}
