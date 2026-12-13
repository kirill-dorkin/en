import Link from "next/link";

import { createClass, joinClass, removeMember } from "@/actions/classes";
import {
  ActionForm,
  inputClassName,
  labelClassName,
} from "@/components/action-form";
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

      {classes.length === 0 && (
        <p className="text-muted-foreground">
          {isTeacher
            ? "Групп пока нет. Создайте первую: вы получите код для учеников и сможете давать ей уроки."
            : "Вы пока не в группе. Попросите у учителя код из шести символов: с ним откроются уроки группы."}
        </p>
      )}

      <div className="space-y-8">
        {classes.map((c) => (
          <section key={c.id} className="rounded-xl border-2 p-4 lg:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-neutral-700">{c.name}</h2>
              {isTeacher && (
                <div className="flex items-center gap-x-3">
                  <Button size="sm" asChild>
                    <Link href={`/teach?group=${c.id}`}>Уроки группы</Link>
                  </Button>
                  <p className="rounded-lg bg-violet-100 px-3 py-1 font-bold tracking-widest text-violet-700">
                    {c.code}
                  </p>
                </div>
              )}
            </div>

            {c.members.length === 0 ? (
              <p className="text-muted-foreground">
                {isTeacher
                  ? `В группе пока никого. Ученики регистрируются и вводят код ${c.code} на странице «Группы».`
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
                              <button className="text-sm font-bold text-rose-500">
                                Убрать из группы
                              </button>
                            </form>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
};

export default ClassPage;
