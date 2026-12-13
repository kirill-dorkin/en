"use server";

import { randomUUID, timingSafeEqual } from "crypto";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import type { FormState } from "@/components/action-form";
import db from "@/db/drizzle";
import { userProgress, users } from "@/db/schema";
import {
  checkPassword,
  endSession,
  hashPassword,
  startSession,
} from "@/lib/auth";

const field = (formData: FormData, name: string) =>
  String(formData.get(name) ?? "").trim();

// Teachers can edit the course, so becoming one needs the school's code.
const isTeacherCode = (code: string) => {
  const expected = process.env.TEACHER_CODE;
  if (!expected || code.length !== expected.length) return false;

  return timingSafeEqual(Buffer.from(code), Buffer.from(expected));
};

export const register = async (
  _state: FormState,
  formData: FormData
): Promise<FormState> => {
  const name = field(formData, "name");
  const email = field(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = field(formData, "role");

  if (!name || name.length > 60)
    return { error: "Напишите имя, до 60 символов." };
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 120)
    return { error: "Проверьте почту: похоже, в ней ошибка." };
  if (password.length < 6 || password.length > 200)
    return { error: "Пароль должен быть не короче 6 символов." };
  if (role !== "TEACHER" && role !== "STUDENT")
    return { error: "Выберите, кто вы: учитель или ученик." };
  if (role === "TEACHER" && !isTeacherCode(field(formData, "teacherCode")))
    return {
      error: "Код учителя не подходит. Уточните его у администратора школы.",
    };

  const [user] = await db
    .insert(users)
    .values({
      id: randomUUID(),
      name,
      email,
      role,
      passwordHash: hashPassword(password),
    })
    .onConflictDoNothing()
    .returning();

  if (!user) return { error: "Эта почта уже зарегистрирована. Войдите с ней." };

  // Start everyone on the first course so they land straight on the lessons.
  const course = await db.query.courses.findFirst({
    orderBy: (courses, { asc }) => [asc(courses.id)],
  });
  await db.insert(userProgress).values({
    userId: user.id,
    userName: user.name,
    activeCourseId: course?.id,
  });

  await startSession(user.id);
  redirect("/learn");
};

export const login = async (
  _state: FormState,
  formData: FormData
): Promise<FormState> => {
  const user = await db.query.users.findFirst({
    where: eq(users.email, field(formData, "email").toLowerCase()),
  });

  if (
    !user ||
    !checkPassword(String(formData.get("password") ?? ""), user.passwordHash)
  )
    return { error: "Почта или пароль не подходят." };

  await startSession(user.id);
  redirect("/learn");
};

export const logout = async () => {
  await endSession();
  redirect("/");
};
