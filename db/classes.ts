import { eq } from "drizzle-orm";

import db from "./drizzle";
import { classMembers, classes, userProgress } from "./schema";

// Puts a student into the group with this code and opens the group's course
// for them. Returns the group, or undefined when the code matches nothing.
export const addToClass = async (
  user: { id: string; name: string },
  code: string
) => {
  const found = await db.query.classes.findFirst({
    where: eq(classes.code, code.trim().toUpperCase()),
  });
  if (!found) return undefined;

  await db
    .insert(classMembers)
    .values({ classId: found.id, userId: user.id })
    .onConflictDoNothing();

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

  return found;
};
