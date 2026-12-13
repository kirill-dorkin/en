import { eq } from "drizzle-orm";
import Link from "next/link";

import { register } from "@/actions/auth";
import {
  ActionForm,
  inputClassName,
  labelClassName,
} from "@/components/action-form";
import db from "@/db/drizzle";
import { classes } from "@/db/schema";

const roles = [
  ["STUDENT", "Ученик", "Занимаюсь в группе у своего учителя"],
  ["TEACHER", "Учитель", "Веду группы, даю уроки, вижу результаты"],
];

type SignUpPageProps = {
  searchParams: Promise<{ join?: string }>;
};

const SignUpPage = async ({ searchParams }: SignUpPageProps) => {
  const { join } = await searchParams;
  const group = join
    ? await db.query.classes.findFirst({
        where: eq(classes.code, join.toUpperCase()),
      })
    : undefined;

  return (
    <div className="w-full max-w-[400px]">
      <h1 className="mb-6 text-center text-2xl font-bold text-neutral-700">
        {group ? `Вас пригласили в группу «${group.name}»` : "Регистрация"}
      </h1>

      {group && (
        <p className="mb-6 text-center text-neutral-500">
          Создайте аккаунт ученика, и уроки группы сразу откроются.
        </p>
      )}
      {join && !group && (
        <p role="alert" className="mb-6 text-center font-bold text-rose-500">
          Приглашение не найдено: возможно, группу удалили. Попросите у учителя
          новую ссылку.
        </p>
      )}

      <ActionForm action={register} submit="Создать аккаунт">
        {group ? (
          <>
            <input type="hidden" name="role" value="STUDENT" />
            <input type="hidden" name="join" value={group.code} />
          </>
        ) : (
          <fieldset>
            <legend className={labelClassName}>Кто вы</legend>

            <div className="grid grid-cols-2 gap-2">
              {roles.map(([value, name, hint]) => (
                <label
                  key={value}
                  className="cursor-pointer rounded-xl border-2 border-b-4 border-slate-200 p-3 has-[:checked]:border-sky-300 has-[:checked]:bg-sky-100 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky-400"
                >
                  <input
                    className="sr-only"
                    type="radio"
                    name="role"
                    value={value}
                    defaultChecked={value === "STUDENT"}
                  />
                  <span className="block font-bold text-neutral-700">
                    {name}
                  </span>
                  <span className="block text-sm text-neutral-500">{hint}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div>
          <label className={labelClassName} htmlFor="name">
            Имя и фамилия
          </label>
          <input
            className={inputClassName}
            id="name"
            name="name"
            autoComplete="name"
            maxLength={60}
            required
          />
        </div>

        <div>
          <label className={labelClassName} htmlFor="email">
            Почта
          </label>
          <input
            className={inputClassName}
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label className={labelClassName} htmlFor="password">
            Пароль, не короче 6 символов
          </label>
          <input
            className={inputClassName}
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </div>
      </ActionForm>

      <p className="mt-6 text-center text-neutral-500">
        Уже есть аккаунт?{" "}
        <Link
          href={group ? `/sign-in?join=${group.code}` : "/sign-in"}
          className="font-bold text-sky-500"
        >
          Войти
        </Link>
      </p>
    </div>
  );
};

export default SignUpPage;
