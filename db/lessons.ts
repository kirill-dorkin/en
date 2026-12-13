import { type LessonWord, buildChallenges } from "@/lib/lesson-builder";

import db from "./drizzle";
import { challengeOptions, challenges, lessons } from "./schema";

// Creates a lesson with its questions generated from a word list.
export const insertLesson = async (lesson: {
  unitId: number;
  title: string;
  note?: string;
  order: number;
  words: LessonWord[];
}) => {
  const [created] = await db
    .insert(lessons)
    .values({
      unitId: lesson.unitId,
      title: lesson.title,
      note: lesson.note || null,
      order: lesson.order,
    })
    .returning();

  const built = buildChallenges(lesson.words);
  const inserted = await db
    .insert(challenges)
    .values(
      built.map((challenge, i) => ({
        lessonId: created.id,
        type: challenge.type,
        question: challenge.question,
        order: i + 1,
      }))
    )
    .returning();

  // Rows come back in arbitrary order, so match them to the built ones by "order".
  await db.insert(challengeOptions).values(
    inserted.flatMap((challenge) =>
      built[challenge.order - 1].options.map((option) => ({
        challengeId: challenge.id,
        ...option,
      }))
    )
  );

  return created;
};
