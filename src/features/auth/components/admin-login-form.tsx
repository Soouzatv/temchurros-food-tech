"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { loginAdminAction } from "@/actions/auth";
import { ActionSubmitButton } from "@/features/shared/components/action-submit-button";
import { initialActionState } from "@/features/shared/action-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminLoginForm() {
  const router = useRouter();
  const [state, formAction] = useActionState(loginAdminAction, initialActionState);
  const lastToastKey = useRef<string>("");

  useEffect(() => {
    if (!state.message) {
      return;
    }

    const toastKey = `${state.status}:${state.message}`;

    if (lastToastKey.current === toastKey) {
      return;
    }

    lastToastKey.current = toastKey;

    if (state.status === "success") {
      toast.success(state.message);
      router.replace("/admin");
      router.refresh();
      return;
    }

    if (state.status === "error") {
      toast.error(state.message);
    }
  }, [router, state.message, state.status]);

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">E-mail administrativo</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={String(state.values?.email ?? "")}
          aria-invalid={Boolean(state.fieldErrors?.email?.length)}
          className="h-12 rounded-md border-slate-200 bg-slate-50/80 shadow-none focus-visible:border-indigo-300 focus-visible:ring-indigo-100 dark:border-white/10 dark:bg-white/6"
        />
        {state.fieldErrors?.email?.[0] ? (
          <p className="text-sm text-rose-500">{state.fieldErrors.email[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Senha</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(state.fieldErrors?.password?.length)}
          className="h-12 rounded-md border-slate-200 bg-slate-50/80 shadow-none focus-visible:border-indigo-300 focus-visible:ring-indigo-100 dark:border-white/10 dark:bg-white/6"
        />
        {state.fieldErrors?.password?.[0] ? (
          <p className="text-sm text-rose-500">{state.fieldErrors.password[0]}</p>
        ) : null}
      </div>

      <ActionSubmitButton
        idleLabel="Entrar no workspace"
        pendingLabel="Validando acesso..."
        className="w-full"
      />
    </form>
  );
}
