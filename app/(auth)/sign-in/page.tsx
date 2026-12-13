import Link from "next/link";

import { login } from "@/actions/auth";
import {
  ActionForm,
  inputClassName,
  labelClassName,
} from "@/components/action-form";

const SignInPage = () => {
  return (
    <div className="w-full max-w-[400px]">
      <h1 className="mb-6 text-center text-2xl font-bold text-neutral-700">
        Вход
      </h1>

      <ActionForm action={login} submit="Войти">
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
            Пароль
          </label>
          <input
            className={inputClassName}
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
      </ActionForm>

      <p className="mt-6 text-center text-neutral-500">
        Ещё нет аккаунта?{" "}
        <Link href="/sign-up" className="font-bold text-sky-500">
          Зарегистрироваться
        </Link>
      </p>
    </div>
  );
};

export default SignInPage;
