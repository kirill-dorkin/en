import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteLesson } from "@/app/actions";
import { requireUser } from "@/lib/auth";
import { getClass, getLesson, isMember } from "@/lib/db";
import { Practice } from "@/components/Practice";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const lesson = await getLesson(id);
  if (!lesson || !(await isMember(user.id, lesson.classId))) notFound();
  const klass = await getClass(lesson.classId);
  const teacher = klass?.teacherId === user.id;

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_1.1fr]">
      <div>
        <Link href={`/app/class/${lesson.classId}`} className="link text-sm">{klass?.name}</Link>
        <h1 className="title mt-2">{lesson.title}</h1>
        {lesson.text && <p className="mt-4 max-w-[62ch] whitespace-pre-wrap">{lesson.text}</p>}
        <h2 className="mt-8 font-serif text-2xl font-semibold">Слова урока</h2>
        <dl className="mt-3 divide-y divide-line border-y border-line">
          {lesson.words.map((w, i) => (
            <div key={i} className="grid grid-cols-2 gap-4 py-2">
              <dt className="font-serif font-semibold"><span className="mark">{w.en}</span></dt>
              <dd>{w.ru}</dd>
            </div>
          ))}
        </dl>
        {teacher && (
          <div className="mt-6 flex flex-wrap items-start gap-3">
            <Link href={`/app/lesson/${id}/edit`} className="btn-quiet">Изменить урок</Link>
            <details>
              <summary className="btn-quiet list-none">Удалить урок</summary>
              <form action={deleteLesson} className="mt-2">
                <input type="hidden" name="lessonId" value={id} />
                <button className="btn !bg-bad">Удалить вместе с результатами учеников</button>
              </form>
            </details>
          </div>
        )}
      </div>
      <div>
        {teacher && <p className="mb-3 text-sm text-soft">Так урок видят ученики. Ваш результат теста не сохраняется.</p>}
        <Practice words={lesson.words} lessonId={id} />
      </div>
    </div>
  );
}
