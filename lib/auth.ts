import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { getUser } from "./db";

const COOKIE = "session";

function sign(userId: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set");
  return createHmac("sha256", secret).update(userId).digest("hex");
}

const safeEqual = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 32).toString("hex")}`;
}

export function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  return safeEqual(scryptSync(password, salt, 32).toString("hex"), hash);
}

export async function startSession(userId: string) {
  (await cookies()).set(COOKIE, `${userId}.${sign(userId)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export const currentUser = cache(async () => {
  const [userId, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!userId || !signature || !safeEqual(signature, sign(userId))) return null;
  return getUser(userId);
});

export async function requireUser() {
  return (await currentUser()) ?? redirect("/login");
}
