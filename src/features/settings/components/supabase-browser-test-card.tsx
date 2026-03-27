"use client";

import { useRef, useState, useTransition } from "react";
import { CheckCircle2, Loader2, MonitorSmartphone, Play, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type BrowserCheckState = {
  status: "idle" | "success" | "error";
  title: string;
  message: string;
  detail: string;
};

const initialState: BrowserCheckState = {
  status: "idle",
  title: "Teste browser pendente",
  message:
    "Execute o teste abaixo para validar a inicializacao do client browser com a Publishable Key.",
  detail:
    "Esse diagnostico roda no navegador e confirma que o helper client-side consegue subir sem tocar na Secret Key.",
};

function resolveErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Nao foi possivel validar o client browser agora.";
}

function getStatusClassName(status: BrowserCheckState["status"]) {
  if (status === "success") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }

  if (status === "error") {
    return "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300";
  }

  return "border-brand-yellow/30 bg-brand-yellow/10 text-brand-ink dark:text-brand-yellow";
}

function getStatusLabel(status: BrowserCheckState["status"], pending: boolean) {
  if (pending) {
    return "running";
  }

  if (status === "success") {
    return "ready";
  }

  if (status === "error") {
    return "error";
  }

  return "pending";
}

export function SupabaseBrowserTestCard() {
  const [isPending, startTransition] = useTransition();
  const [state, setState] = useState<BrowserCheckState>(initialState);
  const lastToastKey = useRef("");
  const statusLabel = getStatusLabel(state.status, isPending);

  function runBrowserCheck() {
    startTransition(async () => {
      try {
        const supabase = getBrowserClient();
        const { data, error } = await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        const nextState: BrowserCheckState = {
          status: "success",
          title: "Client browser inicializado",
          message:
            "O helper client-side foi criado com sucesso e esta pronto para auth, leitura de sessao e futuras chamadas do front.",
          detail: data.session
            ? "Uma sessao ativa foi encontrada no navegador durante o teste."
            : "Nenhuma sessao ativa foi encontrada, mas a inicializacao com a Publishable Key foi concluida com sucesso.",
        };

        setState(nextState);

        const toastKey = `${nextState.status}:${nextState.message}`;

        if (lastToastKey.current !== toastKey) {
          lastToastKey.current = toastKey;
          toast.success("Client browser validado com sucesso.");
        }
      } catch (error) {
        const nextState: BrowserCheckState = {
          status: "error",
          title: "Falha no client browser",
          message:
            "O helper client-side nao conseguiu concluir a inicializacao com a Publishable Key.",
          detail: resolveErrorMessage(error),
        };

        setState(nextState);

        const toastKey = `${nextState.status}:${nextState.detail}`;

        if (lastToastKey.current !== toastKey) {
          lastToastKey.current = toastKey;
          toast.error("Falha ao validar o client browser.");
        }
      }
    });
  }

  return (
    <Card className="surface-panel border-border/60">
      <CardContent className="pt-6">
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <span className="flex size-12 items-center justify-center rounded-2xl border border-brand-blue/18 bg-brand-blue/10 text-brand-blue dark:text-white">
                <MonitorSmartphone className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Conexao browser
                </p>
                <h2 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground">
                  {state.title}
                </h2>
              </div>
            </div>
            <span
              className={cn(
                "rounded-full border px-3 py-1 text-[0.68rem] font-semibold tracking-[0.18em] uppercase",
                getStatusClassName(state.status),
              )}
            >
              {statusLabel}
            </span>
          </div>

          <div className="space-y-3 rounded-3xl border border-border/70 bg-background/55 p-4">
            <p className="text-sm leading-7 text-muted-foreground">{state.message}</p>
            <p className="text-sm leading-7 text-foreground/80">{state.detail}</p>
          </div>

          <Button onClick={runBrowserCheck} disabled={isPending} className="w-full sm:w-auto">
            {isPending ? <Loader2 className="animate-spin" /> : <Play />}
            {isPending ? "Validando browser..." : "Testar conexao no browser"}
          </Button>

          <div className="rounded-3xl border border-border/70 bg-background/45 p-4">
            <div className="flex items-start gap-3">
              {state.status === "success" ? (
                <CheckCircle2 className="mt-0.5 size-5 text-emerald-500" />
              ) : (
                <TriangleAlert className="mt-0.5 size-5 text-brand-yellow" />
              )}
              <p className="text-sm leading-7 text-muted-foreground">
                O teste roda inteiramente no navegador e usa apenas a Publishable Key. A
                Secret Key continua restrita ao servidor.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
