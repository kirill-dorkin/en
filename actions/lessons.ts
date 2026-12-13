"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import type { FormState } from "@/components/action-form";
import db from "@/db/drizzle";
import { insertLesson } from "@/db/lessons";
import { getUserProgress } from "@/db/queries";
import { lessons, units } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { parseWords } from "@/lib/words";

// Teacher's shortcut: a lesson from a word list, questions are generated.
export const createLesson = async (
  _state: FormState,
  formData: FormData
): Promise<FormState> => {
  const user = await requireUser();
  if (user.role !== "TEACHER") return { error: "Уроки создаёт учитель." };

  const courseId = (await getUserProgress())?.activeCourseId;
  if (!courseId) return { error: "Сначала выберите курс на странице «Курсы»." };

  const field = (name: string) => String(formData.get(name) ?? "").trim();
  const title = field("title");
  const unitChoice = field("unit");
  const newUnitTitle = field("newUnitTitle");
  const words = parseWords(field("words"));

  if (!title || title.length > 60)
    return { error: "Назовите урок, до 60 символов." };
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

  const courseUnits = await db.query.units.findMany({
    where: eq(units.courseId, courseId),
    with: { lessons: true },
  });

  let unit = courseUnits.find((u) => String(u.id) === unitChoice);
  if (!unit) {
    if (!newUnitTitle || newUnitTitle.length > 60)
      return { error: "Назовите новый раздел, до 60 символов." };

    const order = Math.max(0, ...courseUnits.map((u) => u.order)) + 1;
    const [created] = await db
      .insert(units)
      .values({
        courseId,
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
    order: Math.max(0, ...unit.lessons.map((l) => l.order)) + 1,
    words,
  });

  revalidatePath("/teach");
  revalidatePath("/learn");
  return {
    success: `Урок «${title}» добавлен: ${words.length * 2} вопросов.`,
  };
};
