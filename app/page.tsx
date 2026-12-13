import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { Deck } from "@/components/Practice";

const sample = [
  { en: "to borrow", ru: "брать взаймы" },
  { en: "a neighbour", ru: "сосед" },
  { en: "to remind", ru: "напоминать" },
  { en: "curious", ru: "любопытный" },
  { en: "a journey", ru: "путешествие" },
];

const steps = [
  ["Учитель создаёт класс", "Вводит название и получает код из шести символов."],
  ["Ученики входят по коду", "Регистрируются, вводят код и сразу видят уроки класса."],
  ["Учитель добавляет урок", "Короткий текст и список слов с переводом, по одному в строке."],
  ["Ученики учат и проходят тест", "Карточки с озвучкой, потом тест. Учитель видит, кто сколько набрал."],
];

export default async function Home() {
  if (await currentUser()) redirect("/app");
  return (
    <>
      <header className="wrap flex items-center justify-between py-5">
        <Logo href="/" />
        <Link href="/login" className="btn-quiet">
          Войти
        </Link>
      </header>
      <main className="wrap flex-1">
        <section className="grid items-center gap-10 py-10 md:grid-cols-[1.15fr_1fr] md:py-16">
          <div>
            <h1 className="font-serif text-4xl leading-[1.1] font-semibold sm:text-5xl">
              Учитель задаёт слова. Ученики учат их карточками и тестом.
            </h1>
            <p className="mt-5 max-w-[52ch] text-lg text-soft">
              Платформа для уроков английского: учитель собирает класс и уроки, ученики занимаются с телефона или
              компьютера, а результаты каждого видны в одной таблице.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/register?role=teacher" className="btn">
                Я учитель
              </Link>
              <Link href="/register?role=student" className="btn-quiet">
                Я ученик
              </Link>
            </div>
          </div>
          <div>
            <Deck words={sample} />
            <p className="mt-3 text-center text-sm text-soft">Так выглядит карточка в уроке. Попробуйте перевернуть.</p>
          </div>
        </section>
        <section className="border-t border-line py-10 md:py-14">
          <h2 className="title">Как это работает</h2>
          <ol className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {steps.map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="font-serif text-3xl font-semibold text-blue">{i + 1}</span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-soft">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </>
  );
}
