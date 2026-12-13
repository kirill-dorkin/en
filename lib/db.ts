import { Redis } from "@upstash/redis";
import { randomUUID, randomInt } from "crypto";
import type { Word } from "./words";

export type Role = "teacher" | "student";
export type User = { id: string; name: string; email: string; role: Role; pass: string };
export type Klass = { id: string; name: string; code: string; teacherId: string; teacherName: string };
export type Lesson = { id: string; classId: string; title: string; text: string; words: Word[] };
export type Result = { score: number; total: number; at: number };

// The Vercel integration names the variables KV_*, a direct Upstash setup UPSTASH_*.
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN,
});

async function getMany<T>(prefix: string, ids: string[]): Promise<T[]> {
  if (!ids.length) return [];
  const rows = await redis.mget<(T | null)[]>(...ids.map((id) => prefix + id));
  return rows.filter((r): r is T => r !== null);
}

export const getUser = (id: string) => redis.get<User>(`user:${id}`);

export async function getUserByEmail(email: string) {
  const id = await redis.get<string>(`email:${email}`);
  return id ? getUser(id) : null;
}

export async function createUser(data: Omit<User, "id">): Promise<User | null> {
  const user = { ...data, id: randomUUID() };
  // nx makes the email claim atomic: two sign-ups with one email cannot both win.
  if (!(await redis.set(`email:${user.email}`, user.id, { nx: true }))) return null;
  await redis.set(`user:${user.id}`, user);
  return user;
}

export const getClass = (id: string) => redis.get<Klass>(`class:${id}`);

export const isMember = async (userId: string, classId: string) =>
  (await redis.sismember(`user:${userId}:classes`, classId)) === 1;

export async function getUserClasses(userId: string) {
  return getMany<Klass>("class:", await redis.smembers(`user:${userId}:classes`));
}

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L

export async function createClass(teacher: User, name: string): Promise<Klass> {
  const id = randomUUID();
  let code = "";
  do {
    code = Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("");
  } while (!(await redis.set(`code:${code}`, id, { nx: true })));
  const klass = { id, name, code, teacherId: teacher.id, teacherName: teacher.name };
  await redis.set(`class:${id}`, klass);
  await redis.sadd(`user:${teacher.id}:classes`, id);
  return klass;
}

export async function joinClass(studentId: string, code: string): Promise<string | null> {
  const classId = await redis.get<string>(`code:${code}`);
  if (!classId) return null;
  await redis.sadd(`user:${studentId}:classes`, classId);
  await redis.sadd(`class:${classId}:students`, studentId);
  return classId;
}

export async function getStudents(classId: string) {
  const users = await getMany<User>("user:", await redis.smembers(`class:${classId}:students`));
  return users.map(({ id, name }) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name, "ru"));
}

export const getLesson = (id: string) => redis.get<Lesson>(`lesson:${id}`);

export async function getLessons(classId: string) {
  return getMany<Lesson>("lesson:", await redis.lrange<string>(`class:${classId}:lessons`, 0, -1));
}

export async function saveLesson(data: Omit<Lesson, "id">, id?: string): Promise<Lesson> {
  const lesson = { ...data, id: id ?? randomUUID() };
  await redis.set(`lesson:${lesson.id}`, lesson);
  if (!id) await redis.rpush(`class:${lesson.classId}:lessons`, lesson.id);
  return lesson;
}

export async function deleteLesson(lesson: Lesson) {
  await redis.lrem(`class:${lesson.classId}:lessons`, 0, lesson.id);
  await redis.del(`lesson:${lesson.id}`, `lesson:${lesson.id}:results`);
}

export const saveResult = (lessonId: string, studentId: string, result: Result) =>
  redis.hset(`lesson:${lessonId}:results`, { [studentId]: result });

export const getResult = (lessonId: string, studentId: string) =>
  redis.hget<Result>(`lesson:${lessonId}:results`, studentId);

export async function getResults(lessonId: string) {
  return (await redis.hgetall<Record<string, Result>>(`lesson:${lessonId}:results`)) ?? {};
}
