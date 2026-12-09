import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth-routes.js";
import eventRoutes from "./routes/event-routes.js";

const app = express();

// CORS: yalnızca kendi frontend adresine izin ver (adres sonunda / olmaz)
// Birden fazla adres için virgülle ayır. Tanımsızsa hiçbir site izinli olmaz.
const izinliAdresler = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((a) => a.trim())
  .filter(Boolean);
app.use(cors({ origin: izinliAdresler.length > 0 ? izinliAdresler : false }));
app.use(express.json()); // body -> req.body

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
    student: "2416501030",
  });
});

app.use("/auth", authRoutes);
app.use("/events", eventRoutes);

// eşleşme yoksa
app.use((req, res) => {
  res.status(404).json({ error: { message: "Route not found" } });
});

// beklenmeyen hata yakalayıcı (4 parametre: Express bunu hata middleware'i sayar)
app.use((err, req, res, next) => {
  // bozuk JSON gövdesi istemci hatasıdır
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: { message: "Invalid JSON body" } });
  }
  console.error(err.message);
  res.status(500).json({ error: { message: "Server error" } });
});

export default app;
