import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";

const steps: [string, string[]][] = [
  [
    "Учителю",
    [
      "Зарегистрируйтесь как учитель и создайте группу.",
      "Дайте урок: тема, объяснение и список слов. Вопросы появятся сами.",
      "Отправьте ученикам приглашение и следите за результатами в таблице группы.",
    ],
  ],
  [
    "Ученику",
    [
      "Откройте ссылку-приглашение от учителя и создайте аккаунт.",
      "Проходите уроки группы по порядку: объяснение, потом вопросы.",
      "Копите очки и смотрите своё место в рейтинге группы.",
    ],
  ],
];

export default async function MarketingPage() {
  const { userId } = await auth();

  return (
    <div className="mx-auto w-full max-w-[988px] p-4">
      <div className="flex flex-col items-center justify-center gap-2 py-8 lg:flex-row">
        <div className="relative mb-8 h-[240px] w-[240px] lg:mb-0 lg:h-[424px] lg:w-[424px]">
          <Image src="/hero.svg" alt="" fill />
        </div>

        <div className="flex flex-col items-center gap-y-8">
          <h1 className="max-w-[480px] text-center text-xl font-bold text-neutral-600 lg:text-3xl">
            Английский в группах: учитель даёт уроки, ученики занимаются и
            растут.
          </h1>

          <div className="flex w-full max-w-[330px] flex-col items-center gap-y-3">
            {userId ? (
              <Button size="lg" variant="secondary" className="w-full" asChild>
                <Link href="/learn" prefetch>
                  Продолжить
                </Link>
              </Button>
            ) : (
              <>
                <Button
                  size="lg"
                  variant="secondary"
                  className="w-full"
                  asChild
                >
                  <Link href="/sign-up">Начать</Link>
                </Button>

                <Button
                  size="lg"
                  variant="primaryOutline"
                  className="w-full"
                  asChild
                >
                  <Link href="/sign-in">У меня уже есть аккаунт</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 pb-12 lg:grid-cols-2">
        {steps.map(([who, list]) => (
          <section key={who} className="rounded-xl border-2 p-6">
            <h2 className="mb-3 text-xl font-bold text-neutral-700">{who}</h2>
            <ol className="list-decimal space-y-2 pl-5 text-neutral-600">
              {list.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
