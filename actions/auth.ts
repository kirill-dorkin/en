"use server";

import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import type { FormState } from "@/components/action-form";
import { addToClass } from "@/db/classes";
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

  // Points and hearts belong to students; the course comes with the group.
  if (role === "STUDENT")
    await db
      .insert(userProgress)
      .values({ userId: user.id, userName: user.name });

  await startSession(user.id);

  // Came by a teacher's invitation link: straight into the group's lessons.
  const join = field(formData, "join");
  if (role === "STUDENT" && join && (await addToClass(user, join)))
    redirect("/learn");

  redirect("/class");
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

  // An invitation is confirmed on its own page, never joined silently.
  const join = field(formData, "join");
  if (user.role === "STUDENT" && join)
    redirect(`/join/${encodeURIComponent(join)}`);

  redirect("/learn");
};

export const logout = async () => {
  await endSession();
  redirect("/");
};
