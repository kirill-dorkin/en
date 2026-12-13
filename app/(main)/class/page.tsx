import Link from "next/link";

import {
  createClass,
  deleteClass,
  joinClass,
  removeMember,
  resetPassword,
} from "@/actions/classes";
import {
  ActionForm,
  inputClassName,
  labelClassName,
} from "@/components/action-form";
import { CopyInvite } from "@/components/copy-invite";
import { Button } from "@/components/ui/button";
import { getClasses } from "@/db/queries";
import { requireUser } from "@/lib/auth";

const ClassPage = async () => {
  const user = await requireUser();
  const isTeacher = user.role === "TEACHER";
  const classes = await getClasses();

  return (
    <div className="mx-auto max-w-[912px] px-6 pb-10">
      <h1 className="mb-6 text-2xl font-bold text-neutral-700">
        {isTeacher ? "Мои группы" : "Моя группа"}
      </h1>

      <div className="mb-10 max-w-[400px]">
        {isTeacher ? (
          <ActionForm action={createClass} submit="Создать группу">
            <div>
              <label className={labelClassName} htmlFor="name">
                Новая группа
              </label>
              <input
                className={inputClassName}
                id="name"
                name="name"
                placeholder="Например, «Intermediate, вечер»"
                maxLength={60}
                required
              />
            </div>
          </ActionForm>
        ) : (
          <ActionForm action={joinClass} submit="Войти в группу">
            <div>
              <label className={labelClassName} htmlFor="code">
                Код группы от учителя
              </label>
              <input
                className={`${inputClassName} font-bold uppercase tracking-widest`}
                id="code"
                name="code"
                placeholder="ABC234"
                maxLength={6}
                autoComplete="off"
                required
              />
            </div>
          </ActionForm>
        )}
      </div>

      {classes.length === 0 &&
        (isTeacher ? (
          <div className="max-w-[560px] rounded-xl border-2 p-4 lg:p-6">
            <h2 className="mb-3 text-xl font-bold text-neutral-700">
              С чего начать
            </h2>
            <ol className="list-decimal space-y-2 pl-5 text-neutral-600">
              <li>Создайте группу: назовите её в поле выше.</li>
              <li>
                Дайте группе первый урок: тема, объяснение и список слов.
                Вопросы появятся сами.
              </li>
              <li>
                Отправьте ученикам приглашение. По ссылке они регистрируются и
                сразу видят ваши уроки.
              </li>
            </ol>
          </div>
        ) : (
          <p className="max-w-[560px] text-muted-foreground">
            Вы пока не в группе. Попросите у учителя ссылку-приглашение или код
            из шести символов: с ним откроются уроки группы.
          </p>
        ))}

      <div className="space-y-8">
        {classes.map((c) => (
          <section key={c.id} className="rounded-xl border-2 p-4 lg:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-neutral-700">{c.name}</h2>
              {isTeacher && (
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" asChild>
                    <Link href={`/teach?group=${c.id}`}>
                      Уроки: {c.totalLessons}
                    </Link>
                  </Button>
                  <CopyInvite name={c.name} code={c.code} />
                  <p
                    className="rounded-lg bg-violet-100 px-3 py-1 font-bold tracking-widest text-violet-700"
                    title="Код группы"
                  >
                    {c.code}
                  </p>
                </div>
              )}
            </div>

            {isTeacher && c.totalLessons === 0 && (
              <p className="mb-4 rounded-lg bg-amber-100 px-3 py-2 text-amber-900">
                В группе пока нет уроков: ученикам нечего проходить.{" "}
                <Link
                  href={`/teach?group=${c.id}`}
                  className="font-bold underline"
                >
                  Дать первый урок
                </Link>
              </p>
            )}

            {c.members.length === 0 ? (
              <p className="text-muted-foreground">
                {isTeacher
                  ? `В группе пока никого. Нажмите «Скопировать приглашение» и отправьте его ученикам. Тем, кто уже зарегистрирован, хватит кода ${c.code}.`
                  : "В группе пока никого."}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b-2 text-sm text-muted-foreground">
                      <th className="py-2 pr-4 font-bold">Место</th>
                      <th className="py-2 pr-4 font-bold">Ученик</th>
                      <th className="py-2 pr-4 font-bold">Очки</th>
                      <th className="py-2 pr-4 font-bold">Пройдено уроков</th>
                      {isTeacher && <th />}
                    </tr>
                  </thead>
                  <tbody>
                    {c.members.map((member, i) => (
                      <tr
                        key={member.userId}
                        className={
                          member.userId === user.id ? "bg-sky-100" : undefined
                        }
                      >
                        <td className="py-2 pr-4 font-bold text-violet-700">
                          {i + 1}
                        </td>
                        <td className="py-2 pr-4 font-bold text-neutral-700">
                          {member.name}
                        </td>
                        <td className="py-2 pr-4">{member.points}</td>
                        <td className="py-2 pr-4">
                          {member.lessonsCompleted} из {c.totalLessons}
                        </td>
                        {isTeacher && (
                          <td className="py-2 text-right">
                            <details>
                              <summary className="cursor-pointer list-none text-sm font-bold text-sky-500">
                                Управление
                              </summary>

                              <div className="mt-2 flex flex-col items-end gap-y-2">
                                <ActionForm
                                  action={resetPassword}
                                  submit="Выдать новый пароль"
                                  variant="default"
                                  size="sm"
                                  className="items-end text-right"
                                >
                                  <input
                                    type="hidden"
                                    name="classId"
                                    value={c.id}
                                  />
                                  <input
                                    type="hidden"
                                    name="userId"
                                    value={member.userId}
                                  />
                                </ActionForm>

                                <form action={removeMember}>
                                  <input
                                    type="hidden"
                                    name="classId"
                                    value={c.id}
                                  />
                                  <input
                                    type="hidden"
                                    name="userId"
                                    value={member.userId}
                                  />
                                  <Button size="sm" variant="dangerOutline">
                                    Убрать из группы
                                  </Button>
                                </form>
                              </div>
                            </details>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {isTeacher && (
              <details className="mt-6 text-sm">
                <summary className="cursor-pointer list-none font-bold text-rose-500">
                  Удалить группу
                </summary>
                <form action={deleteClass} className="mt-2">
                  <input type="hidden" name="classId" value={c.id} />
                  <p className="mb-2 text-muted-foreground">
                    Уроки группы и ответы учеников удалятся. Очки учеников
                    останутся.
                  </p>
                  <Button size="sm" variant="danger">
                    Удалить группу «{c.name}» навсегда
                  </Button>
                </form>
              </details>
            )}
          </section>
        ))}
      </div>
    </div>
  );
};

export default ClassPage;
