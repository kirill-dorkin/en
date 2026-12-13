"use client";

import {
  type PropsWithChildren,
  startTransition,
  useActionState,
  useEffect,
  useRef,
} from "react";

import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type FormState = { error?: string; success?: string } | undefined;

type ActionFormProps = PropsWithChildren<{
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  submit: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
}>;

export const inputClassName =
  "w-full rounded-xl border-2 border-slate-200 px-4 py-2.5 text-neutral-700 outline-none placeholder:text-neutral-400 focus:border-sky-400";

export const labelClassName = "mb-1.5 block text-sm font-bold text-neutral-600";

export const ActionForm = ({
  action,
  submit,
  variant = "secondary",
  size = "lg",
  className,
  children,
}: ActionFormProps) => {
  const [state, formAction, pending] = useActionState(action, undefined);
  const form = useRef<HTMLFormElement>(null);

  // After a success the entered values are done with; after an error they stay.
  useEffect(() => {
    if (state?.success) form.current?.reset();
  }, [state]);

  return (
    <form
      ref={form}
      className={cn("flex flex-col gap-y-4", className)}
      // Submitted by hand: with <form action> React clears the fields after an error.
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        startTransition(() => formAction(formData));
      }}
    >
      {children}

      {state?.error && (
        <p role="alert" className="text-sm font-bold text-rose-500">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p role="status" className="text-sm font-bold text-green-600">
          {state.success}
        </p>
      )}

      <Button size={size} variant={variant} disabled={pending}>
        {pending ? "Секунду…" : submit}
      </Button>
    </form>
  );
};
