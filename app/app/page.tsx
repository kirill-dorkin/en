import Link from "next/link";
import { createClass, joinClass } from "@/app/actions";
import { requireUser } from "@/lib/auth";
import { getUserClasses } from "@/lib/db";
import { ActionForm } from "@/components/ActionForm";

export default async function Dashboard() {
  const user = await requireUser();
  const teacher = user.role === "teacher";
  const classes = (await getUserClasses(user.id)).sort((a, b) => a.name.localeCompare(b.name, "ru"));
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_20rem]">
      <section>
        <h1 className="title">Мои классы</h1>
        {classes.length === 0 && (
          <p className="mt-4 max-w-[52ch] text-soft">
            {teacher
              ? "Классов пока нет. Создайте первый: назовите его, и вы получите код для учеников."
              : "Вы пока не в классе. Попросите у учителя код из шести символов и введите его."}
          </p>
        )}
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {classes.map((c) => (
            <li key={c.id}>
              <Link href={`/app/class/${c.id}`} className="sheet block transition-colors hover:border-ink">
                <span className="block font-serif text-xl font-semibold">{c.name}</span>
                <span className="block text-sm text-soft">{teacher ? `Код ${c.code}` : `Учитель: ${c.teacherName}`}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <aside>
        {teacher ? (
          <ActionForm action={createClass} submit="Создать класс" className="sheet space-y-3">
            <label className="label" htmlFor="name">Новый класс</label>
            <input className="input" id="name" name="name" placeholder="Например, 7 «Б»" maxLength={60} required />
          </ActionForm>
        ) : (
          <ActionForm action={joinClass} submit="Войти в класс" className="sheet space-y-3">
            <label className="label" htmlFor="code">Код класса от учителя</label>
            <input
              className="input font-serif text-xl tracking-widest uppercase"
              id="code"
              name="code"
              placeholder="ABC234"
              maxLength={6}
              autoComplete="off"
              required
            />
          </ActionForm>
        )}
      </aside>
    </div>
  );
}
