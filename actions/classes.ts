"use server";

import { randomInt } from "crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { FormState } from "@/components/action-form";
import { addToClass } from "@/db/classes";
import db from "@/db/drizzle";
import {
  classMembers,
  classes,
  courses,
  userProgress,
  users,
} from "@/db/schema";
import { hashPassword, requireUser } from "@/lib/auth";

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L

const randomCode = (length: number) =>
  Array.from(
    { length },
    () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]
  ).join("");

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
    const code = randomCode(6);

    [created] = await db
      .insert(classes)
      .values({ name, code, teacherId: user.id, courseId: course.id })
      .onConflictDoNothing()
      .returning();
  }

  revalidatePath("/class");
  revalidatePath("/teach");
  return {
    success:
      "Группа создана. Теперь дайте ей первый урок и отправьте ученикам приглашение.",
  };
};

export const joinClass = async (
  _state: FormState,
  formData: FormData
): Promise<FormState> => {
  const user = await requireUser();
  if (user.role !== "STUDENT")
    return { error: "В группу по коду входит ученик." };

  if (!(await addToClass(user, String(formData.get("code") ?? ""))))
    return { error: "Группы с таким кодом нет. Сверьте код с учителем." };

  revalidatePath("/class");
  redirect("/learn");
};

const ownedClass = async (formData: FormData) => {
  const user = await requireUser();

  return db.query.classes.findFirst({
    where: and(
      eq(classes.id, Number(formData.get("classId"))),
      eq(classes.teacherId, user.id)
    ),
  });
};

// There is no e-mail recovery: the teacher hands a student a new password.
export const resetPassword = async (
  _state: FormState,
  formData: FormData
): Promise<FormState> => {
  const owned = await ownedClass(formData);
  const userId = String(formData.get("userId"));

  const member =
    owned &&
    (await db.query.classMembers.findFirst({
      where: and(
        eq(classMembers.classId, owned.id),
        eq(classMembers.userId, userId)
      ),
    }));
  if (!member) return { error: "Этого ученика нет в вашей группе." };

  const password = randomCode(8);
  await db
    .update(users)
    .set({ passwordHash: hashPassword(password) })
    .where(eq(users.id, userId));

  return {
    success: `Новый пароль: ${password}. Передайте его ученику, старый больше не работает.`,
  };
};

export const deleteClass = async (formData: FormData) => {
  const owned = await ownedClass(formData);
  if (!owned) return;

  // Deleting a course would take the progress rows pointing at it along
  // (cascade), and with them the students' points: detach them first.
  await db
    .update(userProgress)
    .set({ activeCourseId: null })
    .where(eq(userProgress.activeCourseId, owned.courseId));
  // The group, its lessons and the answers to them go with the course.
  await db.delete(courses).where(eq(courses.id, owned.courseId));

  revalidatePath("/class");
  revalidatePath("/teach");
};

// The student keeps their points and can come back with the code.
export const removeMember = async (formData: FormData) => {
  const owned = await ownedClass(formData);
  if (!owned) return;
  const classId = owned.id;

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
