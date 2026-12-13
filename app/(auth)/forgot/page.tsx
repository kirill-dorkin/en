import Link from "next/link";

import { requestReset } from "@/actions/auth";
import {
  ActionForm,
  inputClassName,
  labelClassName,
} from "@/components/action-form";

const ForgotPage = () => {
  return (
    <div className="w-full max-w-[400px]">
      <h1 className="mb-3 text-center text-2xl font-bold text-neutral-700">
        Забыли пароль
      </h1>
      <p className="mb-6 text-center text-neutral-500">
        Напишите почту, с которой регистрировались. Пришлём ссылку, по которой
        можно задать новый пароль.
      </p>

      <ActionForm action={requestReset} submit="Прислать ссылку">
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
      </ActionForm>

      <p className="mt-6 text-center text-neutral-500">
        Вспомнили?{" "}
        <Link href="/sign-in" className="font-bold text-sky-500">
          Войти
        </Link>
      </p>
    </div>
  );
};

export default ForgotPage;
