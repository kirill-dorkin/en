"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

type CopyInviteProps = {
  name: string;
  code: string;
};

export const CopyInvite = ({ name, code }: CopyInviteProps) => {
  const [copied, setCopied] = useState(false);

  const onClick = async () => {
    await navigator.clipboard.writeText(
      `Присоединяйтесь к группе «${name}» на Enly: ${location.origin}/join/${code}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <Button size="sm" variant="secondary" onClick={onClick}>
      <span aria-live="polite">
        {copied ? "Скопировано" : "Скопировать приглашение"}
      </span>
    </Button>
  );
};
