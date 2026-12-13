import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getClass, getLesson } from "@/lib/db";
import { LessonForm } from "@/components/LessonForm";

export default async function EditLesson({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const lesson = await getLesson(id);
  if (!lesson || (await getClass(lesson.classId))?.teacherId !== user.id) notFound();
  return (
    <>
      <Link href={`/app/lesson/${id}`} className="link text-sm">{lesson.title}</Link>
      <h1 className="title mt-2 mb-6">Изменить урок</h1>
      <LessonForm classId={lesson.classId} lesson={lesson} />
    </>
  );
}
