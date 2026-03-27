import { cn } from "@/lib/utils";

const toneMap = {
  online:
    "border-emerald-500/24 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  offline: "border-slate-400/24 bg-slate-400/12 text-slate-700 dark:text-slate-300",
  printing: "border-sky-500/24 bg-sky-500/12 text-sky-700 dark:text-sky-300",
  error: "border-rose-500/24 bg-rose-500/12 text-rose-700 dark:text-rose-300",
} as const;

const labelMap = {
  online: "Online",
  offline: "Offline",
  printing: "Imprimindo",
  error: "Falha",
} as const;

export function BridgeHealthBadge({
  tone,
  label,
}: {
  tone: keyof typeof toneMap;
  label?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold tracking-[0.18em] uppercase",
        toneMap[tone],
      )}
    >
      {label ?? labelMap[tone]}
    </span>
  );
}
