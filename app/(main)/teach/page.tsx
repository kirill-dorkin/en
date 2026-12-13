import Link from "next/link";
import { redirect } from "next/navigation";

import { createLesson, deleteLesson } from "@/actions/lessons";
import {
  ActionForm,
  inputClassName,
  labelClassName,
} from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { getCourseById, getLessonWords, getMyClasses } from "@/db/queries";
import { formatWords } from "@/lib/words";
import { requireUser } from "@/lib/auth";

type TeachPageProps = {
  searchParams: Promise<{ group?: string; edit?: string }>;
};

const TeachPage = async ({ searchParams }: TeachPageProps) => {
  const user = await requireUser();
  if (user.role !== "TEACHER") redirect("/learn");

  const groups = await getMyClasses();

  if (groups.length === 0)
    return (
      <div className="mx-auto max-w-[912px] px-6">
        <h1 className="mb-2 text-2xl font-bold text-neutral-700">
          Уроки групп
        </h1>
        <p className="mb-6 text-muted-foreground">
          Уроки даются группе. Сначала создайте группу, потом вернитесь сюда.
        </p>
        <Button variant="secondary" asChild>
          <Link href="/class">Создать группу</Link>
        </Button>
      </div>
    );

  const { group: groupId, edit } = await searchParams;
  const group = groups.find((g) => String(g.id) === groupId) ?? groups[0];
  const units = (await getCourseById(group.courseId))?.units ?? [];

  const lessonToEdit = edit ? await getLessonWords(Number(edit)) : null;
  const editing =
    lessonToEdit?.unit.courseId === group.courseId ? lessonToEdit : null;

  return (
    <div className="mx-auto max-w-[912px] px-6 pb-10">
      <h1 className="mb-4 text-2xl font-bold text-neutral-700">Уроки групп</h1>

      <nav className="mb-8 flex flex-wrap gap-2" aria-label="Группа">
        {groups.map((g) => (
          <Button
            key={g.id}
            size="sm"
            variant={g.id === group.id ? "sidebarOutline" : "default"}
            asChild
          >
            <Link href={`/teach?group=${g.id}`}>{g.name}</Link>
          </Button>
        ))}
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="mb-2 text-xl font-bold text-neutral-700">
            {editing
              ? `Изменить урок «${editing.title}»`
              : `Новый урок для «${group.name}»`}
          </h2>
          <p className="mb-6 text-muted-foreground">
            {editing ? (
              <>
                После сохранения ученики проходят этот урок заново. Очки у них
                остаются.{" "}
                <Link
                  href={`/teach?group=${group.id}`}
                  className="font-bold text-sky-500"
                >
                  Не менять
                </Link>
              </>
            ) : (
              "Объясните тему и дайте слова. Вопросы появятся сами: по два на каждое слово."
            )}
          </p>

          {/* key: another group or lesson must start from its own values */}
          <ActionForm
            key={`${group.id}-${editing?.id}`}
            action={createLesson}
            submit={editing ? "Сохранить урок" : "Дать урок"}
          >
            <input type="hidden" name="classId" value={group.id} />
            {editing && (
              <input type="hidden" name="lessonId" value={editing.id} />
            )}

            <div className={editing ? "hidden" : "group"}>
              <label className={labelClassName} htmlFor="unit">
                Раздел
              </label>
              <select
                className={inputClassName}
                id="unit"
                name="unit"
                defaultValue={units.at(-1)?.id ?? "new"}
              >
                {units.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.title}: {unit.description}
                  </option>
                ))}
                <option value="new">Новый раздел…</option>
              </select>

              <div className="mt-4 hidden group-has-[option[value=new]:checked]:block">
                <label className={labelClassName} htmlFor="newUnitTitle">
                  Тема нового раздела
                </label>
                <input
                  className={inputClassName}
                  id="newUnitTitle"
                  name="newUnitTitle"
                  placeholder="Например, «Путешествия»"
                  maxLength={60}
                />
              </div>
            </div>

            <div>
              <label className={labelClassName} htmlFor="title">
                Название урока
              </label>
              <input
                className={inputClassName}
                id="title"
                name="title"
                placeholder="Например, «В аэропорту»"
                defaultValue={editing?.title}
                maxLength={60}
                required
              />
            </div>

            <div>
              <label className={labelClassName} htmlFor="note">
                Объяснение, если нужно: ученик прочитает его перед вопросами
              </label>
              <textarea
                className={inputClassName}
                id="note"
                name="note"
                rows={4}
                defaultValue={editing?.note ?? undefined}
                maxLength={3000}
                placeholder="Правило, примеры, на что обратить внимание"
              />
            </div>

            <div>
              <label className={labelClassName} htmlFor="words">
                Слова и фразы: от 3 до 12, каждое с новой строки
              </label>
              <textarea
                className={inputClassName}
                id="words"
                name="words"
                rows={7}
                defaultValue={editing ? formatWords(editing.words) : undefined}
                placeholder={
                  "boarding pass - посадочный талон\ngate - выход на посадку\ndelay - задержка"
                }
                required
              />
            </div>
          </ActionForm>
        </div>

        <div>
          <h2 className="mb-2 text-xl font-bold text-neutral-700">
            Уроки группы
          </h2>
          <p className="mb-6 text-muted-foreground">
            {units.length === 0
              ? "Уроков пока нет. Первый появится здесь и у учеников группы."
              : "Ученики проходят их по порядку, сверху вниз."}
          </p>

          <ul className="space-y-4">
            {units.map((unit) => (
              <li key={unit.id} className="rounded-xl border-2 p-4">
                <p className="font-bold text-neutral-700">
                  {unit.title}: {unit.description}
                </p>

                <ol className="mt-2 space-y-2">
                  {unit.lessons.map((lesson, i) => (
                    <li
                      key={lesson.id}
                      className="flex items-start justify-between gap-x-3 text-neutral-600"
                    >
                      <span>
                        {i + 1}. {lesson.title}
                      </span>

                      <details className="shrink-0 text-right">
                        <summary className="flex cursor-pointer list-none gap-x-3 text-sm font-bold">
                          <Link
                            href={`/teach?group=${group.id}&edit=${lesson.id}`}
                            className="text-sky-500"
                          >
                            Изменить
                          </Link>
                          <span className="text-rose-500">Удалить</span>
                        </summary>
                        <form action={deleteLesson} className="mt-2">
                          <input
                            type="hidden"
                            name="lessonId"
                            value={lesson.id}
                          />
                          <Button size="sm" variant="danger">
                            Удалить урок и ответы учеников
                          </Button>
                        </form>
                      </details>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TeachPage;
