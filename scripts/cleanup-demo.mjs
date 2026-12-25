/**
 * Removes known demo seed documents from MongoDB.
 * Keeps admin users and station settings.
 */
import mongoose from "mongoose";
import { config } from "dotenv";

config({ path: ".env.local" });
config({ path: ".env.production" });
config();

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is required");
  process.exit(1);
}

await mongoose.connect(uri);
const db = mongoose.connection.db;

const presenterSlugs = ["ama-mensah", "kwame-asante", "efua-boateng"];
const programmeSlugs = [
  "morning-glory",
  "word-for-the-world",
  "open-conversations",
  "evening-praise",
];
const articleSlugs = ["welcome-to-gbn-radio", "how-to-listen-worldwide"];

const p = await db
  .collection("presenters")
  .deleteMany({ slug: { $in: presenterSlugs } });
const prog = await db
  .collection("programmes")
  .deleteMany({ slug: { $in: programmeSlugs } });
const a = await db
  .collection("articles")
  .deleteMany({ slug: { $in: articleSlugs } });

await db.collection("nowplayings").updateOne(
  { key: "current" },
  { $set: { history: [], title: "GBN Radio Live", artist: "Grace Broadcasting Network" } },
);

console.log("Demo cleanup complete:");
console.log(`  presenters removed: ${p.deletedCount}`);
console.log(`  programmes removed: ${prog.deletedCount}`);
console.log(`  articles removed: ${a.deletedCount}`);

await mongoose.disconnect();
