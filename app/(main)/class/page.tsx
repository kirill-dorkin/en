import { createClass, joinClass } from "@/actions/classes";
import {
  ActionForm,
  inputClassName,
  labelClassName,
} from "@/components/action-form";
import { getClasses } from "@/db/queries";
import { requireUser } from "@/lib/auth";

const ClassPage = async () => {
  const user = await requireUser();
  const isTeacher = user.role === "TEACHER";
  const classes = await getClasses();

  return (
    <div className="mx-auto max-w-[912px] px-6 pb-10">
      <h1 className="mb-6 text-2xl font-bold text-neutral-700">
        {isTeacher ? "Мои классы" : "Мой класс"}
      </h1>

      <div className="mb-10 max-w-[400px]">
        {isTeacher ? (
          <ActionForm action={createClass} submit="Создать класс">
            <div>
              <label className={labelClassName} htmlFor="name">
                Новый класс
              </label>
              <input
                className={inputClassName}
                id="name"
                name="name"
                placeholder="Например, 7 «Б»"
                maxLength={60}
                required
              />
            </div>
          </ActionForm>
        ) : (
          <ActionForm action={joinClass} submit="Войти в класс">
            <div>
              <label className={labelClassName} htmlFor="code">
                Код класса от учителя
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
            ? "Классов пока нет. Создайте первый и продиктуйте ученикам его код."
            : "Вы пока не в классе. Попросите у учителя код из шести символов."}
        </p>
      )}

      <div className="space-y-8">
        {classes.map((c) => (
          <section key={c.id} className="rounded-xl border-2 p-4 lg:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-neutral-700">{c.name}</h2>
              {isTeacher && (
                <p className="rounded-lg bg-violet-100 px-3 py-1 font-bold tracking-widest text-violet-700">
                  {c.code}
                </p>
              )}
            </div>

            {c.members.length === 0 ? (
              <p className="text-muted-foreground">
                В классе пока никого. Ученики вводят код {c.code} на странице
                «Класс».
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b-2 text-sm text-muted-foreground">
                      <th className="py-2 pr-4 font-bold">Место</th>
                      <th className="py-2 pr-4 font-bold">Ученик</th>
                      <th className="py-2 pr-4 font-bold">Очки</th>
                      <th className="py-2 font-bold">Пройдено уроков</th>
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
                        <td className="py-2">
                          {member.lessonsCompleted} из {c.totalLessons}
                        </td>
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
