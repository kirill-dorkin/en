"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import * as db from "@/lib/db";
import { checkPassword, endSession, hashPassword, requireUser, startSession } from "@/lib/auth";
import { grade, parseWords } from "@/lib/words";

export type FormState = { error: string } | undefined;

const field = (fd: FormData, name: string) => String(fd.get(name) ?? "").trim();

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const name = field(fd, "name");
  const email = field(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const role = field(fd, "role");
  if (!name || name.length > 60) return { error: "Напишите имя, до 60 символов." };
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 120) return { error: "Проверьте почту: похоже, в ней ошибка." };
  if (password.length < 6 || password.length > 200) return { error: "Пароль должен быть не короче 6 символов." };
  if (role !== "teacher" && role !== "student") return { error: "Выберите, кто вы: учитель или ученик." };
  const user = await db.createUser({ name, email, role, pass: hashPassword(password) });
  if (!user) return { error: "Эта почта уже зарегистрирована. Войдите с ней." };
  await startSession(user.id);
  redirect("/app");
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const user = await db.getUserByEmail(field(fd, "email").toLowerCase());
  if (!user || !checkPassword(String(fd.get("password") ?? ""), user.pass))
    return { error: "Почта или пароль не подходят." };
  await startSession(user.id);
  redirect("/app");
}

export async function logout() {
  await endSession();
  redirect("/");
}

export async function createClass(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  if (user.role !== "teacher") return { error: "Классы создаёт учитель." };
  const name = field(fd, "name");
  if (!name || name.length > 60) return { error: "Назовите класс, до 60 символов." };
  const klass = await db.createClass(user, name);
  redirect(`/app/class/${klass.id}`);
}

export async function joinClass(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  if (user.role !== "student") return { error: "В класс по коду входит ученик." };
  const classId = await db.joinClass(user.id, field(fd, "code").toUpperCase());
  if (!classId) return { error: "Класса с таким кодом нет. Сверьте код с учителем." };
  redirect(`/app/class/${classId}`);
}

export async function saveLesson(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const lessonId = field(fd, "lessonId") || undefined;
  const old = lessonId ? await db.getLesson(lessonId) : null;
  const klass = await db.getClass(old?.classId ?? field(fd, "classId"));
  if (!klass || klass.teacherId !== user.id || (lessonId && !old)) return { error: "Этот урок может менять только учитель класса." };
  const title = field(fd, "title");
  const text = field(fd, "text");
  const words = parseWords(field(fd, "words"));
  if (!title || title.length > 100) return { error: "Назовите урок, до 100 символов." };
  if (text.length > 5000) return { error: "Текст урока длиннее 5000 символов. Сократите его." };
  if (words.length < 2) return { error: "Добавьте хотя бы два слова, каждое с новой строки: apple - яблоко" };
  if (words.length > 100) return { error: "В уроке может быть до 100 слов." };
  if (words.some((w) => w.en.length > 80 || w.ru.length > 80)) return { error: "Слово или перевод длиннее 80 символов." };
  const lesson = await db.saveLesson({ classId: klass.id, title, text, words }, lessonId);
  redirect(`/app/lesson/${lesson.id}`);
}

export async function deleteLesson(fd: FormData) {
  const user = await requireUser();
  const lesson = await db.getLesson(field(fd, "lessonId"));
  if (!lesson) redirect("/app");
  const klass = await db.getClass(lesson.classId);
  if (klass?.teacherId !== user.id) redirect("/app");
  await db.deleteLesson(lesson);
  redirect(`/app/class/${lesson.classId}`);
}

// The server grades: the browser only sends the chosen answers.
export async function submitQuiz(lessonId: string, answers: string[]) {
  const user = await requireUser();
  const lesson = await db.getLesson(String(lessonId));
  if (!lesson || !Array.isArray(answers) || !(await db.isMember(user.id, lesson.classId))) return null;
  const result = { score: grade(lesson.words, answers.map(String)), total: lesson.words.length, at: Date.now() };
  if (user.role === "student") {
    await db.saveResult(lesson.id, user.id, result);
    revalidatePath(`/app/class/${lesson.classId}`);
  }
  return result;
}
