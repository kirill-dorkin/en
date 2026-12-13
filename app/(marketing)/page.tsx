import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";

export default async function MarketingPage() {
  const { userId } = await auth();

  return (
    <div className="mx-auto flex w-full max-w-[988px] flex-1 flex-col items-center justify-center gap-2 p-4 lg:flex-row">
      <div className="relative mb-8 h-[240px] w-[240px] lg:mb-0 lg:h-[424px] lg:w-[424px]">
        <Image src="/hero.svg" alt="" fill />
      </div>

      <div className="flex flex-col items-center gap-y-8">
        <h1 className="max-w-[480px] text-center text-xl font-bold text-neutral-600 lg:text-3xl">
          Английский в группах: учитель даёт уроки, ученики занимаются и растут.
        </h1>

        <div className="flex w-full max-w-[330px] flex-col items-center gap-y-3">
          {userId ? (
            <Button size="lg" variant="secondary" className="w-full" asChild>
              <Link href="/learn" prefetch>
                Продолжить обучение
              </Link>
            </Button>
          ) : (
            <>
              <Button size="lg" variant="secondary" className="w-full" asChild>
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
  );
}
