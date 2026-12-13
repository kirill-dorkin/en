import Image from "next/image";
import Link from "next/link";

import { logout } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { currentUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

import { SidebarItem } from "./sidebar-item";

type SidebarProps = {
  className?: string;
};

export const Sidebar = async ({ className }: SidebarProps) => {
  const user = await currentUser();

  return (
    <div
      className={cn(
        "left-0 top-0 flex h-full flex-col border-r-2 px-4 lg:fixed lg:w-[256px]",
        className
      )}
    >
      <Link href={user?.role === "TEACHER" ? "/class" : "/learn"} prefetch>
        <div className="flex items-center gap-x-3 pb-7 pl-4 pt-8">
          <Image src="/mascot.svg" alt="" height={40} width={40} />

          <h1 className="text-2xl font-extrabold tracking-wide text-violet-600">
            Enly
          </h1>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-y-2">
        {user?.role === "TEACHER" ? (
          <>
            <SidebarItem label="Группы" href="/class" iconSrc="/girl.svg" />
            <SidebarItem
              label="Уроки групп"
              href="/teach"
              iconSrc="/learn.svg"
            />
          </>
        ) : (
          <>
            <SidebarItem label="Уроки" href="/learn" iconSrc="/learn.svg" />
            <SidebarItem
              label="Рейтинг"
              href="/leaderboard"
              iconSrc="/leaderboard.svg"
            />
            <SidebarItem label="Задания" href="/quests" iconSrc="/quests.svg" />
            <SidebarItem label="Магазин" href="/shop" iconSrc="/shop.svg" />
            <SidebarItem label="Группа" href="/class" iconSrc="/girl.svg" />
          </>
        )}
      </div>

      {user && (
        <div className="border-t-2 py-4 pl-4">
          <p className="truncate font-bold text-neutral-700">{user.name}</p>
          <p className="mb-3 text-sm text-muted-foreground">
            {user.role === "TEACHER" ? "Учитель" : "Ученик"}
          </p>

          <form action={logout}>
            <Button size="sm">Выйти</Button>
          </form>
        </div>
      )}
    </div>
  );
};
