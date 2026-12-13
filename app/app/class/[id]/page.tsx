import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getClass, getLessons, getResult, getResults, getStudents, isMember } from "@/lib/db";

export default async function ClassPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const klass = await getClass(id);
  if (!klass || !(await isMember(user.id, id))) notFound();
  const teacher = klass.teacherId === user.id;
  const lessons = await getLessons(id);
  const [students, results, mine] = await Promise.all([
    teacher ? getStudents(id) : [],
    teacher ? Promise.all(lessons.map((l) => getResults(l.id))) : [],
    teacher ? [] : Promise.all(lessons.map((l) => getResult(l.id, user.id))),
  ]);

  return (
    <div className="space-y-10">
      <div>
        <Link href="/app" className="link text-sm">Все классы</Link>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="title">{klass.name}</h1>
            {!teacher && <p className="text-soft">Учитель: {klass.teacherName}</p>}
          </div>
          {teacher && (
            <p className="sheet !py-3">
              <span className="block text-sm text-soft">Код для учеников</span>
              <span className="font-serif text-2xl font-semibold tracking-widest">{klass.code}</span>
            </p>
          )}
        </div>
      </div>

      <section>
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-serif text-2xl font-semibold">Уроки</h2>
          {teacher && <Link href={`/app/class/${id}/new`} className="btn">Добавить урок</Link>}
        </div>
        {lessons.length === 0 && (
          <p className="mt-3 text-soft">
            {teacher ? "Уроков пока нет. Добавьте первый: название и список слов." : "Учитель ещё не добавил уроки. Загляните позже."}
          </p>
        )}
        <ul className="mt-4 space-y-2.5">
          {lessons.map((l, i) => (
            <li key={l.id}>
              <Link href={`/app/lesson/${l.id}`} className="sheet flex items-center justify-between gap-4 !py-4 transition-colors hover:border-ink">
                <span>
                  <span className="block font-semibold">{l.title}</span>
                  <span className="block text-sm text-soft">Слов: {l.words.length}</span>
                </span>
                {!teacher &&
                  (mine[i] ? (
                    <span className="font-serif text-xl font-semibold text-ok">{mine[i].score} из {mine[i].total}</span>
                  ) : (
                    <span className="text-sm text-soft">Тест не пройден</span>
                  ))}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {teacher && (
        <section>
          <h2 className="font-serif text-2xl font-semibold">Результаты учеников</h2>
          {students.length === 0 ? (
            <p className="mt-3 text-soft">В классе пока никого. Продиктуйте ученикам код {klass.code}: они вводят его после регистрации.</p>
          ) : (
            <div className="sheet mt-4 overflow-x-auto !p-0">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-line text-sm text-soft">
                    <th className="px-5 py-3 font-medium">Ученик</th>
                    {lessons.map((l) => (
                      <th key={l.id} className="px-4 py-3 font-medium">{l.title}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id} className="border-b border-line last:border-0">
                      <th className="px-5 py-3 font-medium whitespace-nowrap">{s.name}</th>
                      {lessons.map((l, i) => {
                        const r = results[i][s.id];
                        return (
                          <td key={l.id} className="px-4 py-3 whitespace-nowrap">
                            {r ? `${r.score} из ${r.total}` : <span className="text-soft">не проходил</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
