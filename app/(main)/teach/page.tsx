import Link from "next/link";
import { redirect } from "next/navigation";

import { createLesson } from "@/actions/lessons";
import {
  ActionForm,
  inputClassName,
  labelClassName,
} from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { getCourseById, getUserProgress } from "@/db/queries";
import { requireUser } from "@/lib/auth";

const TeachPage = async () => {
  const user = await requireUser();
  if (user.role !== "TEACHER") redirect("/learn");

  const userProgress = await getUserProgress();
  if (!userProgress?.activeCourseId) redirect("/courses");

  const course = await getCourseById(userProgress.activeCourseId);
  const units = course?.units ?? [];

  return (
    <div className="mx-auto grid max-w-[912px] gap-10 px-6 pb-10 lg:grid-cols-2">
      <div>
        <h1 className="mb-2 text-2xl font-bold text-neutral-700">Новый урок</h1>
        <p className="mb-6 text-muted-foreground">
          Напишите слова с переводом. Вопросы к уроку появятся сами: по два на
          каждое слово.
        </p>

        <ActionForm action={createLesson} submit="Добавить урок">
          <div className="group">
            <label className={labelClassName} htmlFor="unit">
              Раздел курса «{course?.title}»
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
                placeholder="Например, «Город и транспорт»"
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
              placeholder="Например, «Погода»"
              maxLength={60}
              required
            />
          </div>

          <div>
            <label className={labelClassName} htmlFor="words">
              Слова: от 3 до 12, каждое с новой строки
            </label>
            <textarea
              className={inputClassName}
              id="words"
              name="words"
              rows={8}
              placeholder={"sun - солнце\nrain - дождь\nwind - ветер"}
              required
            />
          </div>
        </ActionForm>
      </div>

      <div>
        <h2 className="mb-2 text-2xl font-bold text-neutral-700">
          Уроки курса
        </h2>
        <p className="mb-6 text-muted-foreground">
          Ученики проходят их по порядку, сверху вниз.
        </p>

        <ul className="space-y-4">
          {units.map((unit) => (
            <li key={unit.id} className="rounded-xl border-2 p-4">
              <p className="font-bold text-neutral-700">
                {unit.title}: {unit.description}
              </p>
              <ol className="mt-2 list-inside list-decimal text-neutral-600">
                {unit.lessons.map((lesson) => (
                  <li key={lesson.id}>{lesson.title}</li>
                ))}
              </ol>
            </li>
          ))}
        </ul>

        <p className="mb-3 mt-6 text-sm text-muted-foreground">
          Изменить или удалить урок, вопрос или вариант ответа можно в полном
          редакторе. Он на английском.
        </p>
        <Button variant="default" asChild>
          <Link href="/admin">Открыть полный редактор</Link>
        </Button>
      </div>
    </div>
  );
};

export default TeachPage;
