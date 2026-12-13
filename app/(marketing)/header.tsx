import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";

export const Header = async () => {
  const { userId } = await auth();

  return (
    <header className="h-20 w-full border-b-2 border-slate-200 px-4">
      <div className="mx-auto flex h-full items-center justify-between lg:max-w-screen-lg">
        <Link
          href="/"
          prefetch
          className="flex items-center gap-x-3 pb-7 pl-4 pt-8"
        >
          <Image src="/mascot.svg" alt="" height={40} width={40} />

          <h1 className="text-2xl font-extrabold tracking-wide text-violet-600">
            Enly
          </h1>
        </Link>

        {!userId && (
          <Button size="lg" variant="ghost" asChild>
            <Link href="/sign-in">Войти</Link>
          </Button>
        )}
      </div>
    </header>
  );
};
