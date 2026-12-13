"use server";

import { randomInt } from "crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import type { FormState } from "@/components/action-form";
import db from "@/db/drizzle";
import { classMembers, classes } from "@/db/schema";
import { requireUser } from "@/lib/auth";

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L

export const createClass = async (
  _state: FormState,
  formData: FormData
): Promise<FormState> => {
  const user = await requireUser();
  if (user.role !== "TEACHER") return { error: "Классы создаёт учитель." };

  const name = String(formData.get("name") ?? "").trim();
  if (!name || name.length > 60)
    return { error: "Назовите класс, до 60 символов." };

  // The code column is unique: on the rare clash nothing is inserted and we retry.
  let created;
  while (!created) {
    const code = Array.from(
      { length: 6 },
      () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]
    ).join("");

    [created] = await db
      .insert(classes)
      .values({ name, code, teacherId: user.id })
      .onConflictDoNothing()
      .returning();
  }

  revalidatePath("/class");
  return { success: `Класс создан. Код для учеников: ${created.code}` };
};

export const joinClass = async (
  _state: FormState,
  formData: FormData
): Promise<FormState> => {
  const user = await requireUser();
  if (user.role !== "STUDENT")
    return { error: "В класс по коду входит ученик." };

  const code = String(formData.get("code") ?? "")
    .trim()
    .toUpperCase();
  const found = await db.query.classes.findFirst({
    where: eq(classes.code, code),
  });
  if (!found)
    return { error: "Класса с таким кодом нет. Сверьте код с учителем." };

  await db
    .insert(classMembers)
    .values({ classId: found.id, userId: user.id })
    .onConflictDoNothing();

  revalidatePath("/class");
  return { success: `Вы в классе «${found.name}».` };
};
