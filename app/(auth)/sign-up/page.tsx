import Link from "next/link";

import { register } from "@/actions/auth";
import {
  ActionForm,
  inputClassName,
  labelClassName,
} from "@/components/action-form";

const roles = [
  ["STUDENT", "Ученик", "Прохожу уроки и вхожу в класс по коду"],
  ["TEACHER", "Учитель", "Веду классы, создаю уроки, вижу результаты"],
];

const SignUpPage = () => {
  return (
    <div className="w-full max-w-[400px]">
      <h1 className="mb-6 text-center text-2xl font-bold text-neutral-700">
        Регистрация
      </h1>

      <ActionForm action={register} submit="Создать аккаунт">
        <fieldset className="group">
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
                <span className="block font-bold text-neutral-700">{name}</span>
                <span className="block text-sm text-neutral-500">{hint}</span>
              </label>
            ))}
          </div>

          <div className="mt-4 hidden group-has-[[value=TEACHER]:checked]:block">
            <label className={labelClassName} htmlFor="teacherCode">
              Код учителя (его выдаёт администратор школы)
            </label>
            <input
              className={inputClassName}
              id="teacherCode"
              name="teacherCode"
              autoComplete="off"
            />
          </div>
        </fieldset>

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
        <Link href="/sign-in" className="font-bold text-sky-500">
          Войти
        </Link>
      </p>
    </div>
  );
};

export default SignUpPage;
