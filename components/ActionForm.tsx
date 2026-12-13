"use client";

import { startTransition, useActionState } from "react";
import type { FormState } from "@/app/actions";

export function ActionForm({
  action,
  submit,
  className,
  children,
}: {
  action: (state: FormState, fd: FormData) => Promise<FormState>;
  submit: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form
      className={className}
      // Submitting by hand instead of <form action>: React would clear the fields after an error.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
    >
      {children}
      {state?.error && (
        <p role="alert" className="text-sm font-medium text-bad">
          {state.error}
        </p>
      )}
      <button className="btn" disabled={pending}>
        {pending ? "Секунду…" : submit}
      </button>
    </form>
  );
}
