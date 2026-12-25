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
const nowPlayingSchema = new mongoose.Schema({}, { strict: false, timestamps: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);
const StationSettings =
  mongoose.models.StationSettings ||
  mongoose.model("StationSettings", stationSchema);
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
    email: process.env.STATION_EMAIL || "hello@gbnradio.com",
    phone: process.env.STATION_PHONE || "",
    whatsapp: process.env.STATION_WHATSAPP || "",
    address: process.env.STATION_ADDRESS || "Accra, Ghana",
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

await NowPlaying.findOneAndUpdate(
  { key: "current" },
  {
    key: "current",
    title: "GBN Radio Live",
    artist: "Grace Broadcasting Network",
    history: [],
  },
  { upsert: true },
);

const programmeSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const Programme =
  mongoose.models.Programme || mongoose.model("Programme", programmeSchema);

const demoProgrammes = [
  {
    title: "Morning Glory",
    slug: "morning-glory",
    description: "Start the day with worship, prayer, and uplifting conversation.",
    category: "Gospel Music",
    featured: true,
    isActive: true,
    schedule: [
      { dayOfWeek: 1, startTime: "06:00", endTime: "09:00", isRecurring: true },
      { dayOfWeek: 2, startTime: "06:00", endTime: "09:00", isRecurring: true },
      { dayOfWeek: 3, startTime: "06:00", endTime: "09:00", isRecurring: true },
      { dayOfWeek: 4, startTime: "06:00", endTime: "09:00", isRecurring: true },
      { dayOfWeek: 5, startTime: "06:00", endTime: "09:00", isRecurring: true },
    ],
  },
  {
    title: "Word for the World",
    slug: "word-for-the-world",
    description: "Teaching and scripture reflections for everyday life.",
    category: "Sermons & Teachings",
    featured: true,
    isActive: true,
    schedule: [
      { dayOfWeek: 0, startTime: "10:00", endTime: "12:00", isRecurring: true },
      { dayOfWeek: 3, startTime: "19:00", endTime: "21:00", isRecurring: true },
    ],
  },
  {
    title: "Open Conversations",
    slug: "open-conversations",
    description: "Interviews, community stories, and live listener call-ins.",
    category: "Interviews & Discussions",
    featured: true,
    isActive: true,
    schedule: [
      { dayOfWeek: 2, startTime: "14:00", endTime: "16:00", isRecurring: true },
      { dayOfWeek: 5, startTime: "20:00", endTime: "22:00", isRecurring: true },
      { dayOfWeek: 6, startTime: "15:00", endTime: "17:00", isRecurring: true },
    ],
  },
  {
    title: "Evening Praise",
    slug: "evening-praise",
    description: "Wind down with praise, dedications, and soft gospel hits.",
    category: "Gospel Music",
    featured: true,
    isActive: true,
    schedule: [
      { dayOfWeek: 0, startTime: "18:00", endTime: "20:00", isRecurring: true },
      { dayOfWeek: 1, startTime: "20:00", endTime: "22:00", isRecurring: true },
      { dayOfWeek: 4, startTime: "20:00", endTime: "22:00", isRecurring: true },
      { dayOfWeek: 6, startTime: "19:00", endTime: "21:00", isRecurring: true },
    ],
  },
];

for (const show of demoProgrammes) {
  await Programme.findOneAndUpdate({ slug: show.slug }, show, {
    upsert: true,
    new: true,
  });
}

console.log("Seed complete (admin + station + sample schedule)");
console.log(`Admin login: ${email}`);
console.log(`Admin password: ${password}`);
await mongoose.disconnect();
