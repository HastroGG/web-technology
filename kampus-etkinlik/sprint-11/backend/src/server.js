import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const PORT = process.env.PORT || 3000;

// Secret yoksa sunucu hiç açılmasın (yedek/varsayılan secret YOK)
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET tanımlı değil (.env dosyasına ekle)");
  process.exit(1);
}

if (!process.env.CORS_ORIGIN) {
  console.warn("CORS_ORIGIN tanımlı değil: tarayıcıdan gelen istekler engellenecek");
}

try {
  await connectDatabase();
  app.listen(PORT, () => console.log(`API: http://localhost:${PORT}`));
} catch (err) {
  console.error(`Bağlanılamadı: ${err.message}`);
  process.exit(1);
}
