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
      process.env.NEXT_PUBLIC_STREAM_BACKUP_URL || "http://localhost:8000/",
    ].filter(Boolean) as string[],
    statusUrl: process.env.STREAM_STATUS_URL || "",
    playerEnabled: true,
    format: "mp3" as const,
    metadata: {},
  },
};

export const demoPresenters = [
  {
    _id: "demo-1",
    name: "Ama Mensah",
    slug: "ama-mensah",
    bio: "Morning gospel host connecting listeners across continents.",
    photoUrl: "/branding/logos/gbn-logo-04-monogram.jpg",
    roleTitle: "Morning Host",
    featured: true,
    socials: {},
  },
  {
    _id: "demo-2",
    name: "Kwame Asante",
    slug: "kwame-asante",
    bio: "Teaching and sermon segments with clarity and warmth.",
    photoUrl: "/branding/logos/gbn-logo-05-tower-seal.jpg",
    roleTitle: "Teaching Host",
    featured: true,
    socials: {},
  },
  {
    _id: "demo-3",
    name: "Efua Boateng",
    slug: "efua-boateng",
    bio: "Interviews, lifestyle, and community conversations.",
    photoUrl: "/branding/logos/gbn-logo-03-globe-seal.jpg",
    roleTitle: "Talk Show Host",
    featured: true,
    socials: {},
  },
];

export const demoProgrammes = [
  {
    _id: "prog-1",
    title: "Morning Glory",
    slug: "morning-glory",
    description: "Start your day with gospel praise and prayer.",
    category: "Gospel Music",
    artworkUrl: "/branding/logos/gbn-logo-01-headphones.jpg",
    presenterIds: [demoPresenters[0]],
    schedule: [
      { dayOfWeek: 1, startTime: "06:00", endTime: "09:00", isRecurring: true },
      { dayOfWeek: 2, startTime: "06:00", endTime: "09:00", isRecurring: true },
      { dayOfWeek: 3, startTime: "06:00", endTime: "09:00", isRecurring: true },
      { dayOfWeek: 4, startTime: "06:00", endTime: "09:00", isRecurring: true },
      { dayOfWeek: 5, startTime: "06:00", endTime: "09:00", isRecurring: true },
    ],
    featured: true,
    isActive: true,
  },
  {
    _id: "prog-2",
    title: "Word for the World",
    slug: "word-for-the-world",
    description: "Sermons and teachings for everyday faith.",
    category: "Sermons & Teachings",
    artworkUrl: "/branding/logos/gbn-logo-05-tower-seal.jpg",
    presenterIds: [demoPresenters[1]],
    schedule: [
      { dayOfWeek: 0, startTime: "10:00", endTime: "12:00", isRecurring: true },
      { dayOfWeek: 3, startTime: "19:00", endTime: "21:00", isRecurring: true },
    ],
    featured: true,
    isActive: true,
  },
  {
    _id: "prog-3",
    title: "Open Conversations",
    slug: "open-conversations",
    description: "Interviews and discussions that connect communities.",
    category: "Interviews & Discussions",
    artworkUrl: "/branding/logos/gbn-logo-03-globe-seal.jpg",
    presenterIds: [demoPresenters[2]],
    schedule: [
      { dayOfWeek: 2, startTime: "15:00", endTime: "17:00", isRecurring: true },
      { dayOfWeek: 5, startTime: "20:00", endTime: "22:00", isRecurring: true },
    ],
    featured: true,
    isActive: true,
  },
];

export const demoArticles = [
  {
    _id: "art-1",
    title: "Welcome to GBN Radio",
    slug: "welcome-to-gbn-radio",
    excerpt:
      "Grace Broadcasting Network launches with a mission to connect the world through faith-filled programming.",
    body: "GBN Radio is live. From Accra to the diaspora, we bring gospel music, sermons, interviews, news, and lifestyle content designed to uplift and unite.",
    coverImageUrl: "/branding/logos/gbn-logo-02-wordmark.jpg",
    featured: true,
    status: "published",
    publishedAt: new Date().toISOString(),
    locale: "en",
  },
  {
    _id: "art-2",
    title: "How to Listen Worldwide",
    slug: "how-to-listen-worldwide",
    excerpt: "Tune in from any phone, tablet, or desktop browser.",
    body: "Open gbnradio.com, tap Listen Live, and stay connected. Our stream works with standard MP3/AAC playback in modern browsers.",
    coverImageUrl: "/branding/logos/gbn-logo-01-headphones.jpg",
    featured: false,
    status: "published",
    publishedAt: new Date().toISOString(),
    locale: "en",
  },
];
