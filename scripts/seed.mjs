import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { config } from "dotenv";

config({ path: ".env.local" });
config();

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is required");
  process.exit(1);
}

await mongoose.connect(uri);

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    passwordHash: String,
    role: String,
    isActive: Boolean,
  },
  { timestamps: true },
);

const stationSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const presenterSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const programmeSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const articleSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const nowPlayingSchema = new mongoose.Schema({}, { strict: false, timestamps: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);
const StationSettings =
  mongoose.models.StationSettings ||
  mongoose.model("StationSettings", stationSchema);
const Presenter =
  mongoose.models.Presenter || mongoose.model("Presenter", presenterSchema);
const Programme =
  mongoose.models.Programme || mongoose.model("Programme", programmeSchema);
const Article =
  mongoose.models.Article || mongoose.model("Article", articleSchema);
const NowPlaying =
  mongoose.models.NowPlaying || mongoose.model("NowPlaying", nowPlayingSchema);

const email = (process.env.SEED_ADMIN_EMAIL || "admin@gbnradio.com").toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD || "ChangeMeNow!123";
const name = process.env.SEED_ADMIN_NAME || "GBN Super Admin";

const passwordHash = await bcrypt.hash(password, 12);
await User.findOneAndUpdate(
  { email },
  {
    name,
    email,
    passwordHash,
    role: "super_admin",
    isActive: true,
  },
  { upsert: true, new: true },
);

await StationSettings.findOneAndUpdate(
  { key: "default" },
  {
    key: "default",
    stationName: "GBN Radio",
    fullName: "Grace Broadcasting Network",
    tagline: "The Voice That Connects the World.",
    logoUrl: "/branding/logos/gbn-logo-01-headphones.jpg",
    timezone: "Africa/Accra",
    email: "hello@gbnradio.com",
    phone: process.env.STATION_PHONE || "",
    whatsapp: process.env.STATION_WHATSAPP || "",
    address: "Accra, Ghana",
    about:
      "GBN Radio — Grace Broadcasting Network — broadcasts gospel music, sermons, interviews, news, and lifestyle programming from Ghana to the world.",
    stream: {
      primaryUrl:
        process.env.NEXT_PUBLIC_STREAM_URL || "http://localhost:8000/stream",
      backupUrls: [],
      statusUrl: process.env.STREAM_STATUS_URL || "http://localhost:8000/status-json.xsl",
      playerEnabled: true,
      format: "mp3",
    },
  },
  { upsert: true },
);

const presenters = [
  {
    name: "Ama Mensah",
    slug: "ama-mensah",
    bio: "Morning gospel host connecting listeners across continents.",
    photoUrl: "/branding/logos/gbn-logo-04-monogram.jpg",
    roleTitle: "Morning Host",
    featured: true,
    isActive: true,
  },
  {
    name: "Kwame Asante",
    slug: "kwame-asante",
    bio: "Teaching and sermon segments with clarity and warmth.",
    photoUrl: "/branding/logos/gbn-logo-05-tower-seal.jpg",
    roleTitle: "Teaching Host",
    featured: true,
    isActive: true,
  },
  {
    name: "Efua Boateng",
    slug: "efua-boateng",
    bio: "Interviews, lifestyle, and community conversations.",
    photoUrl: "/branding/logos/gbn-logo-03-globe-seal.jpg",
    roleTitle: "Talk Show Host",
    featured: true,
    isActive: true,
  },
];

const presenterDocs = [];
for (const p of presenters) {
  const doc = await Presenter.findOneAndUpdate({ slug: p.slug }, p, {
    upsert: true,
    new: true,
  });
  presenterDocs.push(doc);
}

await Programme.findOneAndUpdate(
  { slug: "morning-glory" },
  {
    title: "Morning Glory",
    slug: "morning-glory",
    description: "Start your day with gospel praise and prayer.",
    category: "Gospel Music",
    artworkUrl: "/branding/logos/gbn-logo-01-headphones.jpg",
    presenterIds: [presenterDocs[0]._id],
    schedule: [1, 2, 3, 4, 5].map((dayOfWeek) => ({
      dayOfWeek,
      startTime: "06:00",
      endTime: "09:00",
      isRecurring: true,
    })),
    featured: true,
    isActive: true,
  },
  { upsert: true },
);

await Programme.findOneAndUpdate(
  { slug: "word-for-the-world" },
  {
    title: "Word for the World",
    slug: "word-for-the-world",
    description: "Sermons and teachings for everyday faith.",
    category: "Sermons & Teachings",
    artworkUrl: "/branding/logos/gbn-logo-05-tower-seal.jpg",
    presenterIds: [presenterDocs[1]._id],
    schedule: [
      { dayOfWeek: 0, startTime: "10:00", endTime: "12:00", isRecurring: true },
      { dayOfWeek: 3, startTime: "19:00", endTime: "21:00", isRecurring: true },
    ],
    featured: true,
    isActive: true,
  },
  { upsert: true },
);

await Programme.findOneAndUpdate(
  { slug: "open-conversations" },
  {
    title: "Open Conversations",
    slug: "open-conversations",
    description: "Interviews and discussions that connect communities.",
    category: "Interviews & Discussions",
    artworkUrl: "/branding/logos/gbn-logo-03-globe-seal.jpg",
    presenterIds: [presenterDocs[2]._id],
    schedule: [
      { dayOfWeek: 2, startTime: "15:00", endTime: "17:00", isRecurring: true },
      { dayOfWeek: 5, startTime: "20:00", endTime: "22:00", isRecurring: true },
    ],
    featured: true,
    isActive: true,
  },
  { upsert: true },
);

await Article.findOneAndUpdate(
  { slug: "welcome-to-gbn-radio" },
  {
    title: "Welcome to GBN Radio",
    slug: "welcome-to-gbn-radio",
    excerpt:
      "Grace Broadcasting Network launches with a mission to connect the world through faith-filled programming.",
    body: "GBN Radio is live. From Accra to the diaspora, we bring gospel music, sermons, interviews, news, and lifestyle content designed to uplift and unite.",
    coverImageUrl: "/branding/logos/gbn-logo-02-wordmark.jpg",
    featured: true,
    status: "published",
    publishedAt: new Date(),
    locale: "en",
  },
  { upsert: true },
);

await NowPlaying.findOneAndUpdate(
  { key: "current" },
  {
    key: "current",
    title: "GBN Radio Live",
    artist: "Grace Broadcasting Network",
    history: [
      { title: "Amazing Grace", artist: "Traditional", playedAt: new Date() },
      { title: "Way Maker", artist: "Sinach", playedAt: new Date() },
      { title: "Goodness of God", artist: "CeCe Winans", playedAt: new Date() },
    ],
  },
  { upsert: true },
);

console.log("Seed complete");
console.log(`Admin login: ${email}`);
console.log(`Admin password: ${password}`);
await mongoose.disconnect();
