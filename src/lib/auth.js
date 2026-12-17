import "server-only";

import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export const SESSION_COOKIE = "sdt_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  if (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET is missing. Add a long random value to your environment.");
  return process.env.AUTH_SECRET;
}

const encode = (value) => Buffer.from(typeof value === "string" ? value : JSON.stringify(value)).toString("base64url");
const decode = (value) => JSON.parse(Buffer.from(value, "base64url").toString("utf8"));

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, savedHash] = (storedHash || "").split(":");
  if (!salt || !savedHash) return false;
  const derived = scryptSync(password, salt, 64);
  const saved = Buffer.from(savedHash, "hex");
  return saved.length === derived.length && timingSafeEqual(saved, derived);
}

function sign(encodedPayload) {
  return createHmac("sha256", secret()).update(encodedPayload).digest("base64url");
}

export function createSessionToken(user) {
  const payload = encode({ sub: String(user._id), role: user.role, exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE });
  return `${payload}.${sign(payload)}`;
}

function parseSessionToken(token) {
  if (!token || !token.includes(".")) return null;
  const [payload, signature] = token.split(".");
  const expected = sign(payload);
  const actual = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actual.length !== expectedBuffer.length || !timingSafeEqual(actual, expectedBuffer)) return null;
  try {
    const session = decode(payload);
    return session.exp > Math.floor(Date.now() / 1000) ? session : null;
  } catch {
    return null;
  }
}

export function sessionCookie(token) {
  return {
    name: SESSION_COOKIE,
    value: token,
    options: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_MAX_AGE },
  };
}

export async function currentUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = parseSessionToken(token);
  if (!session?.sub) return null;
  await connectDB();
  const user = await User.findById(session.sub).select("name email role").lean();
  return user ? JSON.parse(JSON.stringify(user)) : null;
}

export async function ensureConfiguredAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  await connectDB();
  const existing = await User.findOne({ email }).select("_id").lean();
  if (!existing) {
    await User.create({ name: "Store Admin", email, passwordHash: hashPassword(password), role: "admin" });
  }
}

export function publicUser(user) {
  return { id: String(user._id), name: user.name, email: user.email, role: user.role };
}
