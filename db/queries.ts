import { cache } from "react";

import { and, eq, inArray } from "drizzle-orm";

import { auth, currentUser } from "@/lib/auth";

import db from "./drizzle";
import {
  challengeProgress,
  challenges,
  classMembers,
  classes,
  courses,
  lessons,
  units,
  userProgress,
  users,
} from "./schema";

export const getCourses = cache(async () => {
  const data = await db.query.courses.findMany();

  return data;
});

export const getUserProgress = cache(async () => {
  const { userId } = await auth();

  if (!userId) return null;

  const data = await db.query.userProgress.findFirst({
    where: eq(userProgress.userId, userId),
    with: {
      activeCourse: true,
    },
  });

  return data;
});

export const getUnits = cache(async () => {
  const { userId } = await auth();
  const userProgress = await getUserProgress();

  if (!userId || !userProgress?.activeCourseId) return [];

  const data = await db.query.units.findMany({
    where: eq(units.courseId, userProgress.activeCourseId),
    orderBy: (units, { asc }) => [asc(units.order)],
    with: {
      lessons: {
        orderBy: (lessons, { asc }) => [asc(lessons.order)],
        with: {
          challenges: {
            orderBy: (challenges, { asc }) => [asc(challenges.order)],
            with: {
              challengeProgress: {
                where: eq(challengeProgress.userId, userId),
              },
            },
          },
        },
      },
    },
  });

  const normalizedData = data.map((unit) => {
    const lessonsWithCompletedStatus = unit.lessons.map((lesson) => {
      if (lesson.challenges.length === 0)
        return { ...lesson, completed: false };

      const allCompletedChallenges = lesson.challenges.every((challenge) => {
        return (
          challenge.challengeProgress &&
          challenge.challengeProgress.length > 0 &&
          challenge.challengeProgress.every((progress) => progress.completed)
        );
      });

      return { ...lesson, completed: allCompletedChallenges };
    });

    return { ...unit, lessons: lessonsWithCompletedStatus };
  });

  return normalizedData;
});

export const getCourseById = cache(async (courseId: number) => {
  const data = await db.query.courses.findFirst({
    where: eq(courses.id, courseId),
    with: {
      units: {
        orderBy: (units, { asc }) => [asc(units.order)],
        with: {
          lessons: {
            orderBy: (lessons, { asc }) => [asc(lessons.order)],
          },
        },
      },
    },
  });

  return data;
});

export const getCourseProgress = cache(async () => {
  const { userId } = await auth();
  const userProgress = await getUserProgress();

  if (!userId || !userProgress?.activeCourseId) return null;

  const unitsInActiveCourse = await db.query.units.findMany({
    orderBy: (units, { asc }) => [asc(units.order)],
    where: eq(units.courseId, userProgress.activeCourseId),
    with: {
      lessons: {
        orderBy: (lessons, { asc }) => [asc(lessons.order)],
        with: {
          unit: true,
          challenges: {
            with: {
              challengeProgress: {
                where: eq(challengeProgress.userId, userId),
              },
            },
          },
        },
      },
    },
  });

  const firstUncompletedLesson = unitsInActiveCourse
    .flatMap((unit) => unit.lessons)
    .find((lesson) => {
      return lesson.challenges.some((challenge) => {
        return (
          !challenge.challengeProgress ||
          challenge.challengeProgress.length === 0 ||
          challenge.challengeProgress.some((progress) => !progress.completed)
        );
      });
    });

  return {
    activeLesson: firstUncompletedLesson,
    activeLessonId: firstUncompletedLesson?.id,
  };
});

export const getLesson = cache(async (id?: number) => {
  const { userId } = await auth();

  if (!userId) return null;

  const courseProgress = await getCourseProgress();
  const lessonId = id || courseProgress?.activeLessonId;

  if (!lessonId) return null;

  const data = await db.query.lessons.findFirst({
    where: eq(lessons.id, lessonId),
    with: {
      challenges: {
        orderBy: (challenges, { asc }) => [asc(challenges.order)],
        with: {
          challengeOptions: true,
          challengeProgress: {
            where: eq(challengeProgress.userId, userId),
          },
        },
      },
    },
  });

  if (!data || !data.challenges) return null;

  const normalizedChallenges = data.challenges.map((challenge) => {
    const completed =
      challenge.challengeProgress &&
      challenge.challengeProgress.length > 0 &&
      challenge.challengeProgress.every((progress) => progress.completed);

    return { ...challenge, completed };
  });

  return { ...data, challenges: normalizedChallenges };
});

export const getLessonPercentage = cache(async () => {
  const courseProgress = await getCourseProgress();

  if (!courseProgress?.activeLessonId) return 0;

  const lesson = await getLesson(courseProgress?.activeLessonId);

  if (!lesson || lesson.challenges.length === 0) return 0;

  const completedChallenges = lesson.challenges.filter(
    (challenge) => challenge.completed
  );

  const percentage = Math.round(
    (completedChallenges.length / lesson.challenges.length) * 100
  );

  return percentage;
});

export const getTopTenUsers = cache(async () => {
  const { userId } = await auth();

  if (!userId) return [];

  const data = await db.query.userProgress.findMany({
    orderBy: (userProgress, { desc }) => [desc(userProgress.points)],
    limit: 10,
    columns: {
      userId: true,
      userName: true,
      userImageSrc: true,
      points: true,
    },
  });

  return data;
});

// Classes of the signed-in user (taught or joined), each with its students,
// their points and how many lessons they have finished.
export const getClasses = cache(async () => {
  const user = await currentUser();

  if (!user) return [];

  const myClasses =
    user.role === "TEACHER"
      ? await db.select().from(classes).where(eq(classes.teacherId, user.id))
      : await db
          .select({ id: classes.id, name: classes.name, code: classes.code })
          .from(classMembers)
          .innerJoin(classes, eq(classMembers.classId, classes.id))
          .where(eq(classMembers.userId, user.id));

  if (myClasses.length === 0) return [];

  const members = await db
    .select({
      classId: classMembers.classId,
      userId: users.id,
      name: users.name,
      points: userProgress.points,
    })
    .from(classMembers)
    .innerJoin(users, eq(classMembers.userId, users.id))
    .leftJoin(userProgress, eq(userProgress.userId, users.id))
    .where(
      inArray(
        classMembers.classId,
        myClasses.map((c) => c.id)
      )
    );

  const memberIds = [...new Set(members.map((member) => member.userId))];

  const [allChallenges, completed] = await Promise.all([
    db
      .select({ id: challenges.id, lessonId: challenges.lessonId })
      .from(challenges),
    memberIds.length === 0
      ? []
      : db
          .select({
            userId: challengeProgress.userId,
            challengeId: challengeProgress.challengeId,
          })
          .from(challengeProgress)
          .where(
            and(
              inArray(challengeProgress.userId, memberIds),
              eq(challengeProgress.completed, true)
            )
          ),
  ]);

  const challengesByLesson = new Map<number, number[]>();
  for (const challenge of allChallenges)
    challengesByLesson.set(challenge.lessonId, [
      ...(challengesByLesson.get(challenge.lessonId) ?? []),
      challenge.id,
    ]);

  const doneByUser = new Map<string, Set<number>>();
  for (const { userId, challengeId } of completed)
    doneByUser.set(
      userId,
      (doneByUser.get(userId) ?? new Set()).add(challengeId)
    );

  const lessonsCompleted = (userId: string) => {
    const done = doneByUser.get(userId);
    if (!done) return 0;

    return [...challengesByLesson.values()].filter((ids) =>
      ids.every((id) => done.has(id))
    ).length;
  };

  return myClasses.map((c) => ({
    ...c,
    totalLessons: challengesByLesson.size,
    members: members
      .filter((member) => member.classId === c.id)
      .map((member) => ({
        userId: member.userId,
        name: member.name,
        points: member.points ?? 0,
        lessonsCompleted: lessonsCompleted(member.userId),
      }))
      .sort((a, b) => b.points - a.points),
  }));
});
