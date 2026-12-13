"use client";

import { useTransition } from "react";

import Image from "next/image";
import { toast } from "sonner";

import { refillHearts } from "@/actions/user-progress";
import { Button } from "@/components/ui/button";
import { MAX_HEARTS, POINTS_TO_REFILL } from "@/constants";

type ItemsProps = {
  hearts: number;
  points: number;
};

export const Items = ({ hearts, points }: ItemsProps) => {
  const [pending, startTransition] = useTransition();

  const onRefillHearts = () => {
    if (pending || hearts === MAX_HEARTS) return;

    startTransition(() => {
      refillHearts().catch(() =>
        toast.error("Не получилось купить сердечки. Попробуйте ещё раз.")
      );
    });
  };

  return (
    <ul className="w-full">
      <li className="flex w-full items-center gap-x-4 border-t-2 p-4">
        <Image src="/heart.svg" alt="" height={60} width={60} />

        <div className="flex-1">
          <p className="text-base font-bold text-neutral-700 lg:text-xl">
            Восстановить сердечки
          </p>
          <p className="text-sm text-muted-foreground">
            {POINTS_TO_REFILL} очков. Если очков меньше, бесплатно.
          </p>
        </div>

        <Button
          onClick={onRefillHearts}
          disabled={pending || hearts === MAX_HEARTS}
          aria-disabled={pending || hearts === MAX_HEARTS}
        >
          {hearts === MAX_HEARTS ? (
            "полные"
          ) : points < POINTS_TO_REFILL ? (
            "бесплатно"
          ) : (
            <div className="flex items-center">
              <Image src="/points.svg" alt="Очки" height={20} width={20} />

              <p>{POINTS_TO_REFILL}</p>
            </div>
          )}
        </Button>
      </li>
    </ul>
  );
};
