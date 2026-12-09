import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user-model.js";

const MIN_PAROLA = 6;

function bosMu(deger) {
  return typeof deger !== "string" || deger.trim() === "";
}

function hata(res, kod, message) {
  return res.status(kod).json({ error: { message } });
}

// POST /auth/register
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    if (bosMu(name) || bosMu(email) || bosMu(password)) {
      return hata(res, 400, "name, email and password are required");
    }
    if (password.length < MIN_PAROLA) {
      return hata(res, 400, `Password must be at least ${MIN_PAROLA} characters`);
    }

    const emailTemiz = email.trim().toLowerCase();
    if (await User.findOne({ email: emailTemiz })) {
      return hata(res, 409, "Email already registered");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email: emailTemiz, passwordHash });
    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) return hata(res, 409, "Email already registered");
    if (err.name === "ValidationError") return hata(res, 400, err.message);
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};
    if (bosMu(email) || bosMu(password)) {
      return hata(res, 400, "email and password are required");
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    // Kullanıcı yok ya da parola yanlış: aynı kod, aynı mesaj
    const gecerli = user && (await bcrypt.compare(password, user.passwordHash));
    if (!gecerli) return hata(res, 401, "Invalid email or password");

    const token = jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me (auth middleware'inden sonra)
export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return hata(res, 401, "User no longer exists");
    res.json(user);
  } catch (err) {
    next(err);
  }
}
