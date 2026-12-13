"use client";

import { Volume2 } from "lucide-react";
import Image from "next/image";

import { speak } from "@/lib/speak";

type QuestionBubbleProps = {
  question: string;
};

export const QuestionBubble = ({ question }: QuestionBubbleProps) => {
  return (
    <div className="mb-6 flex items-center gap-x-4">
      <Image
        src="/mascot.svg"
        alt=""
        height={60}
        width={60}
        className="hidden lg:block"
      />
      <Image
        src="/mascot.svg"
        alt=""
        height={40}
        width={40}
        className="block lg:hidden"
      />

      <button
        type="button"
        onClick={() => speak(question)}
        aria-label={`Послушать: ${question}`}
        className="relative flex items-center gap-x-2 rounded-xl border-2 px-4 py-2 text-sm hover:bg-black/5 lg:text-base"
      >
        <Volume2 className="h-5 w-5 text-sky-500" />
        {question}

        <div
          className="absolute -left-3 top-1/2 h-0 w-0 -translate-y-1/2 rotate-90 transform border-x-8 border-t-8 border-x-transparent"
          aria-hidden
        />
      </button>
    </div>
  );
};
