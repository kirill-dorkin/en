"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { FormState } from "@/components/action-form";
import db from "@/db/drizzle";
import { insertLesson } from "@/db/lessons";
import { classes, lessons, units } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { parseWords } from "@/lib/words";

// A lesson for one of the teacher's groups: an optional explanation and a
// word list. The questions are generated from the words.
export const createLesson = async (
  _state: FormState,
  formData: FormData
): Promise<FormState> => {
  const user = await requireUser();

  const field = (name: string) => String(formData.get(name) ?? "").trim();
  const group = await db.query.classes.findFirst({
    where: and(
      eq(classes.id, Number(field("classId"))),
      eq(classes.teacherId, user.id)
    ),
  });
  if (!group) return { error: "Уроки группе даёт только её учитель." };

  const title = field("title");
  const note = field("note");
  const unitChoice = field("unit");
  const newUnitTitle = field("newUnitTitle");
  const words = parseWords(field("words"));

  if (!title || title.length > 60)
    return { error: "Назовите урок, до 60 символов." };
  if (note.length > 3000)
    return { error: "Объяснение длиннее 3000 символов. Сократите его." };
  if (words.length < 3)
    return {
      error: "Нужно хотя бы три слова, каждое с новой строки: apple - яблоко",
    };
  if (words.length > 12)
    return {
      error: "В одном уроке до 12 слов. Остальные вынесите в следующий.",
    };
  if (words.some((word) => word.en.length > 60 || word.ru.length > 60))
    return { error: "Слово или перевод длиннее 60 символов." };

  // Editing: the questions are generated from the words, so the lesson is
  // rebuilt in its old place and students go through it again.
  const lessonId = Number(field("lessonId"));
  if (lessonId) {
    const old = await db.query.lessons.findFirst({
      where: eq(lessons.id, lessonId),
      with: { unit: true },
    });
    if (old?.unit.courseId !== group.courseId)
      return { error: "Урок не найден. Обновите страницу." };

    await insertLesson({
      unitId: old.unitId,
      title,
      note,
      order: old.order,
      words,
    });
    await db.delete(lessons).where(eq(lessons.id, old.id));

    revalidatePath("/learn");
    revalidatePath("/class");
    redirect(`/teach?group=${group.id}`);
  }

  const courseUnits = await db.query.units.findMany({
    where: eq(units.courseId, group.courseId),
    with: { lessons: true },
  });

  let unit = courseUnits.find((u) => String(u.id) === unitChoice);
  if (!unit) {
    if (!newUnitTitle || newUnitTitle.length > 60)
      return { error: "Назовите тему нового раздела, до 60 символов." };

    const order = Math.max(0, ...courseUnits.map((u) => u.order)) + 1;
    const [created] = await db
      .insert(units)
      .values({
        courseId: group.courseId,
        title: `Раздел ${order}`,
        description: newUnitTitle,
        order,
      })
      .returning();
    unit = { ...created, lessons: [] as (typeof lessons.$inferSelect)[] };
  }

  await insertLesson({
    unitId: unit.id,
    title,
    note,
    order: Math.max(0, ...unit.lessons.map((l) => l.order)) + 1,
    words,
  });

  revalidatePath("/teach");
  revalidatePath("/learn");
  return {
    success: `Урок «${title}» добавлен: ${words.length * 2} вопросов. Ученики группы его уже видят.`,
  };
};

export const deleteLesson = async (formData: FormData) => {
  const user = await requireUser();

  const lesson = await db.query.lessons.findFirst({
    where: eq(lessons.id, Number(formData.get("lessonId"))),
    with: { unit: { with: { lessons: true } } },
  });
  if (!lesson) return;

  const owned = await db.query.classes.findFirst({
    where: and(
      eq(classes.courseId, lesson.unit.courseId),
      eq(classes.teacherId, user.id)
    ),
  });
  if (!owned) return;

  // Questions and students' answers to them go with the lesson (cascade);
  // a section left without lessons goes too.
  if (lesson.unit.lessons.length === 1)
    await db.delete(units).where(eq(units.id, lesson.unit.id));
  else await db.delete(lessons).where(eq(lessons.id, lesson.id));

  revalidatePath("/teach");
  revalidatePath("/learn");
  revalidatePath("/class");
};
