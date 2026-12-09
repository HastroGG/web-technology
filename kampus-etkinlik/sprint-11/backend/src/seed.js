import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

try {
  await connectDatabase();
  await Event.deleteMany({});
  await User.deleteMany({}); // aynı e-posta yüzünden unique hatası olmasın

  // Seed kullanıcısı: parolası bilinmek zorunda değil, rastgele; sadece hash saklanır
  const seedUser = await User.create({
    name: "Seed Kullanıcı",
    email: "seed@kampus.local",
    passwordHash: await bcrypt.hash(randomBytes(24).toString("hex"), 10),
  });

  const created = await Event.insertMany(
    seedEvents.map((e) => ({ ...e, owner: seedUser._id }))
  );
  console.log(`${created.length} etkinlik eklendi`);
} catch (err) {
  console.error(`Seed başarısız: ${err.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
