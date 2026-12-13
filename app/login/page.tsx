import Link from "next/link";
import { login } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { AuthShell } from "@/components/AuthShell";

export default function Login() {
  return (
    <AuthShell title="Вход">
      <ActionForm action={login} submit="Войти" className="sheet space-y-4">
        <div>
          <label className="label" htmlFor="email">Почта</label>
          <input className="input" id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <label className="label" htmlFor="password">Пароль</label>
          <input className="input" id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
      </ActionForm>
      <p className="mt-5 text-soft">
        Ещё нет аккаунта? <Link className="link" href="/register">Зарегистрироваться</Link>
      </p>
    </AuthShell>
  );
}
