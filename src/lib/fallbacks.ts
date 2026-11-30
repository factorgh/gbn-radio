export const fallbackStation = {
  key: "default",
  stationName: "GBN Radio",
  fullName: "Grace Broadcasting Network",
  tagline: "The Voice That Connects the World.",
  logoUrl: "/branding/logos/gbn-logo-01-headphones.jpg",
  timezone: "Africa/Accra",
  email: process.env.STATION_EMAIL || "hello@gbnradio.com",
  phone: process.env.STATION_PHONE || "",
  whatsapp: process.env.STATION_WHATSAPP || "",
  address: process.env.STATION_ADDRESS || "Accra, Ghana",
  about:
    "GBN Radio — Grace Broadcasting Network — broadcasts gospel music, sermons, interviews, news, and lifestyle programming from Ghana to the world.",
  socials: {
    facebook: "",
    instagram: "",
    twitter: "",
    youtube: "",
    tiktok: "",
  },
  stream: {
    primaryUrl:
      process.env.NEXT_PUBLIC_STREAM_URL || "http://localhost:8000/stream",
    backupUrls: [
      process.env.NEXT_PUBLIC_STREAM_BACKUP_URL || "",
    ].filter(Boolean) as string[],
    statusUrl: process.env.STREAM_STATUS_URL || "",
    playerEnabled: true,
    format: "mp3" as const,
    metadata: {},
  },
};
