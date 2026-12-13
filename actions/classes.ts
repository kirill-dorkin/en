"use server";

import { randomInt } from "crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import type { FormState } from "@/components/action-form";
import db from "@/db/drizzle";
import { classMembers, classes, courses, userProgress } from "@/db/schema";
import { requireUser } from "@/lib/auth";

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L

export const createClass = async (
  _state: FormState,
  formData: FormData
): Promise<FormState> => {
  const user = await requireUser();
  if (user.role !== "TEACHER") return { error: "Группы создаёт учитель." };

  const name = String(formData.get("name") ?? "").trim();
  if (!name || name.length > 60)
    return { error: "Назовите группу, до 60 символов." };

  // The group's own course: the teacher fills it with lessons.
  const [course] = await db
    .insert(courses)
    .values({ title: name, imageSrc: "/gb.svg" })
    .returning();

  // The code column is unique: on the rare clash nothing is inserted and we retry.
  let created;
  while (!created) {
    const code = Array.from(
      { length: 6 },
      () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]
    ).join("");

    [created] = await db
      .insert(classes)
      .values({ name, code, teacherId: user.id, courseId: course.id })
      .onConflictDoNothing()
      .returning();
  }

  revalidatePath("/class");
  revalidatePath("/teach");
  return { success: `Группа создана. Код для учеников: ${created.code}` };
};

export const joinClass = async (
  _state: FormState,
  formData: FormData
): Promise<FormState> => {
  const user = await requireUser();
  if (user.role !== "STUDENT")
    return { error: "В группу по коду входит ученик." };

  const code = String(formData.get("code") ?? "")
    .trim()
    .toUpperCase();
  const found = await db.query.classes.findFirst({
    where: eq(classes.code, code),
  });
  if (!found)
    return { error: "Группы с таким кодом нет. Сверьте код с учителем." };

  await db
    .insert(classMembers)
    .values({ classId: found.id, userId: user.id })
    .onConflictDoNothing();

  // From now on the student studies the group's course.
  await db
    .insert(userProgress)
    .values({
      userId: user.id,
      userName: user.name,
      activeCourseId: found.courseId,
    })
    .onConflictDoUpdate({
      target: userProgress.userId,
      set: { activeCourseId: found.courseId },
    });

  revalidatePath("/class");
  revalidatePath("/learn");
  return { success: `Вы в группе «${found.name}». Её уроки уже открыты.` };
};

// The student keeps their points and can come back with the code.
export const removeMember = async (formData: FormData) => {
  const user = await requireUser();
  const classId = Number(formData.get("classId"));

  const owned = await db.query.classes.findFirst({
    where: and(eq(classes.id, classId), eq(classes.teacherId, user.id)),
  });
  if (!owned) return;

  await db
    .delete(classMembers)
    .where(
      and(
        eq(classMembers.classId, classId),
        eq(classMembers.userId, String(formData.get("userId")))
      )
    );

  // Their lessons were this group's course: close it. They pick a course again.
  await db
    .update(userProgress)
    .set({ activeCourseId: null })
    .where(
      and(
        eq(userProgress.userId, String(formData.get("userId"))),
        eq(userProgress.activeCourseId, owned.courseId)
      )
    );

  revalidatePath("/class");
};
