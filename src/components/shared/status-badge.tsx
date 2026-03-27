import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/domain";

const statusMap: Record<OrderStatus, { label: string; className: string }> = {
  novo: {
    label: "Novo",
    className:
      "border-brand-yellow/40 bg-brand-yellow/15 text-brand-ink dark:text-brand-yellow",
  },
  confirmado: {
    label: "Confirmado",
    className:
      "border-brand-blue/30 bg-brand-blue/12 text-brand-blue dark:bg-brand-blue/25 dark:text-white",
  },
  "em-producao": {
    label: "Em producao",
    className:
      "border-brand-orange/35 bg-brand-orange/12 text-brand-orange dark:bg-brand-orange/18 dark:text-brand-orange",
  },
  pronto: {
    label: "Pronto",
    className:
      "border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/18 dark:text-emerald-300",
  },
  "em-rota": {
    label: "Em rota",
    className:
      "border-sky-500/30 bg-sky-500/12 text-sky-700 dark:bg-sky-500/18 dark:text-sky-300",
  },
  entregue: {
    label: "Entregue",
    className:
      "border-zinc-500/30 bg-zinc-500/12 text-zinc-700 dark:bg-zinc-500/18 dark:text-zinc-200",
  },
  agendado: {
    label: "Agendado",
    className:
      "border-violet-500/30 bg-violet-500/12 text-violet-700 dark:bg-violet-500/18 dark:text-violet-200",
  },
  atrasado: {
    label: "Atrasado",
    className:
      "border-rose-500/35 bg-rose-500/12 text-rose-700 dark:bg-rose-500/18 dark:text-rose-200",
  },
};

interface StatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const current = statusMap[status];

  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full px-3 py-1 text-[0.68rem] font-semibold tracking-[0.18em] uppercase",
        current.className,
        className,
      )}
    >
      {current.label}
    </Badge>
  );
}
