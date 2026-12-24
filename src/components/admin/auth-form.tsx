"use client";
import { useActionState, type ReactNode } from "react";
import type { ActionState } from "@/lib/types";

export function AuthForm({ action, submit, children }: { action: (s: ActionState, f: FormData) => Promise<ActionState>; submit: string; children: ReactNode }) {
  const [state, run, pending] = useActionState(action, null);
  if (state?.ok) return <p role="status" className="leading-relaxed text-white">{state.message}</p>;
  return (
    <form action={run} className="space-y-5">
      {children}
      {state && <p role="alert" className="text-sm text-danger-text">{state.message}</p>}
      <button disabled={pending} className="btn btn-primary min-h-12 w-full text-base">{pending ? "Please wait…" : submit}</button>
    </form>
  );
}
