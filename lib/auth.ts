import { cache } from "react";

import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import db from "@/db/drizzle";
import { users } from "@/db/schema";

const COOKIE = "session";

const sign = (userId: string) => {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set");

  return createHmac("sha256", secret).update(userId).digest("hex");
};

const safeEqual = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const hashPassword = (password: string) => {
  const salt = randomBytes(16).toString("hex");

  return `${salt}:${scryptSync(password, salt, 32).toString("hex")}`;
};

export const checkPassword = (password: string, stored: string) => {
  const [salt, hash] = stored.split(":");

  return safeEqual(scryptSync(password, salt, 32).toString("hex"), hash);
};

export const startSession = async (userId: string) => {
  (await cookies()).set(COOKIE, `${userId}.${sign(userId)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
};

export const endSession = async () => {
  (await cookies()).delete(COOKIE);
};

export const auth = cache(async () => {
  const [userId, signature] = (
    (await cookies()).get(COOKIE)?.value ?? ""
  ).split(".");

  if (!userId || !signature || !safeEqual(signature, sign(userId)))
    return { userId: null };

  return { userId };
});

export const currentUser = cache(async () => {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await db.query.users.findFirst({ where: eq(users.id, userId) });

  return user ?? null;
});

export const requireUser = async () => {
  return (await currentUser()) ?? redirect("/sign-in");
};

// Lessons, points, hearts and the shop are the student's side. A teacher's
// place is their groups.
export const requireStudent = async () => {
  const user = await requireUser();
  if (user.role === "TEACHER") redirect("/class");

  return user;
};
