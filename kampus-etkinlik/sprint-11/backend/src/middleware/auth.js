import jwt from "jsonwebtoken";

function yetkisiz(res, message) {
  return res.status(401).json({ error: { message } });
}

// Korumalı rotalardan önce çalışır: "Bu isteği gönderen kim?"
export function auth(req, res, next) {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return yetkisiz(res, "Authentication required");
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) return yetkisiz(res, "Authentication required");

  try {
    // decode DEĞİL verify: imza ve süre kontrol edilir
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    if (!payload.sub) return yetkisiz(res, "Invalid token");
    req.user = { id: String(payload.sub) };
    next();
  } catch {
    return yetkisiz(res, "Invalid or expired token");
  }
}
