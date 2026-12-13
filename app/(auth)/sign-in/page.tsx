import Link from "next/link";

import { login } from "@/actions/auth";
import {
  ActionForm,
  inputClassName,
  labelClassName,
} from "@/components/action-form";
import { mailConfigured } from "@/lib/mail";

type SignInPageProps = {
  searchParams: Promise<{ join?: string }>;
};

const SignInPage = async ({ searchParams }: SignInPageProps) => {
  const { join } = await searchParams;

  return (
    <div className="w-full max-w-[400px]">
      <h1 className="mb-6 text-center text-2xl font-bold text-neutral-700">
        Вход
      </h1>

      <ActionForm action={login} submit="Войти">
        {join && <input type="hidden" name="join" value={join} />}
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
        <Link
          href={join ? `/sign-up?join=${join}` : "/sign-up"}
          className="font-bold text-sky-500"
        >
          Зарегистрироваться
        </Link>
      </p>

      <p className="mt-3 text-center text-sm text-neutral-500">
        {mailConfigured() ? (
          <>
            <Link href="/forgot" className="font-bold text-sky-500">
              Забыли пароль?
            </Link>{" "}
            Пришлём ссылку на почту. Ученику новый пароль может выдать и
            учитель.
          </>
        ) : (
          "Забыли пароль? Ученику новый пароль выдаёт учитель: в списке своей группы."
        )}
      </p>
    </div>
  );
};

export default SignInPage;
