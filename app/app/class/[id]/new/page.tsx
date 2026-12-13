import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getClass } from "@/lib/db";
import { LessonForm } from "@/components/LessonForm";

export default async function NewLesson({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const klass = await getClass(id);
  if (klass?.teacherId !== user.id) notFound();
  return (
    <>
      <Link href={`/app/class/${id}`} className="link text-sm">{klass.name}</Link>
      <h1 className="title mt-2 mb-6">Новый урок</h1>
      <LessonForm classId={id} />
    </>
  );
}
