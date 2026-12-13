import Link from "next/link";
import { register } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { AuthShell } from "@/components/AuthShell";

const roles = [
  ["student", "Ученик", "Вхожу в класс по коду и учу слова"],
  ["teacher", "Учитель", "Создаю классы и уроки, смотрю результаты"],
];

export default async function Register({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const chosen = (await searchParams).role === "teacher" ? "teacher" : "student";
  return (
    <AuthShell title="Регистрация">
      <ActionForm action={register} submit="Зарегистрироваться" className="sheet space-y-4">
        <fieldset>
          <legend className="label">Кто вы</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {roles.map(([value, name, hint]) => (
              <label
                key={value}
                className="cursor-pointer rounded-xl border border-line p-3 has-checked:border-blue has-checked:bg-blue/5 has-focus-visible:outline-3 has-focus-visible:outline-blue"
              >
                <input className="sr-only" type="radio" name="role" value={value} defaultChecked={value === chosen} />
                <span className="block font-semibold">{name}</span>
                <span className="block text-sm text-soft">{hint}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label className="label" htmlFor="name">Имя и фамилия</label>
          <input className="input" id="name" name="name" autoComplete="name" maxLength={60} required />
        </div>
        <div>
          <label className="label" htmlFor="email">Почта</label>
          <input className="input" id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <label className="label" htmlFor="password">Пароль, не короче 6 символов</label>
          <input className="input" id="password" name="password" type="password" autoComplete="new-password" minLength={6} required />
        </div>
      </ActionForm>
      <p className="mt-5 text-soft">
        Уже есть аккаунт? <Link className="link" href="/login">Войти</Link>
      </p>
    </AuthShell>
  );
}
