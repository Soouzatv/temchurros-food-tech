"use client";

import Link from "next/link";
import { ChevronRight, MoreHorizontal, ShieldCheck, Store } from "lucide-react";
import { usePathname } from "next/navigation";

import { Logo } from "@/components/branding/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { workspaceNavigation } from "@/config/navigation";
import { cn } from "@/lib/utils";

function matchesPath(pathname: string, href: string, matcher = "prefix") {
  if (matcher === "exact") {
    return pathname === href;
  }

  return pathname.startsWith(href);
}

function getInitials(fullName: string) {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

interface SidebarAdminProps {
  className?: string;
  currentAdmin?: {
    fullName: string;
    email: string;
    role: string;
    storeName: string;
  };
  supabaseReady?: boolean;
}

export function SidebarAdmin({
  className,
  currentAdmin,
  supabaseReady = false,
}: SidebarAdminProps) {
  const pathname = usePathname();

  return (
    <aside className={cn("workspace-sidebar flex h-full flex-col", className)}>
      <div className="workspace-sidebar-brand">
        <Logo href="/admin" />
      </div>

      {currentAdmin ? (
        <div className="border-b border-slate-200 px-4 py-4 dark:border-white/8">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-indigo-200 bg-indigo-50 font-heading text-[0.78rem] font-semibold tracking-[0.14em] text-indigo-600 dark:border-indigo-400/20 dark:bg-indigo-400/12 dark:text-indigo-200">
              {getInitials(currentAdmin.fullName)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-900 dark:text-white">
                {currentAdmin.fullName}
              </p>
              <p className="truncate text-[0.82rem] text-slate-500 dark:text-white/56">
                {currentAdmin.email}
              </p>
              <p className="mt-1 text-[0.68rem] font-semibold tracking-[0.18em] text-slate-400 uppercase dark:text-white/38">
                {currentAdmin.role}
              </p>
            </div>
            <button
              type="button"
              className="inline-flex size-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-400 transition hover:border-slate-300 hover:text-slate-700 dark:border-white/8 dark:bg-white/4 dark:text-white/42 dark:hover:border-white/14 dark:hover:text-white"
              aria-label="Mais opcoes"
            >
              <MoreHorizontal className="size-4" />
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-5">
          <div className="space-y-2.5">
            <p className="workspace-sidebar-heading">Menu</p>
            {workspaceNavigation.map((group) => (
              <div key={group.title} className="space-y-1.5">
                <p className="px-2.5 text-[0.64rem] font-semibold tracking-[0.22em] text-slate-400 uppercase dark:text-white/34">
                  {group.title}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = matchesPath(pathname, item.href, item.matcher);
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "workspace-sidebar-link group",
                          active && "workspace-sidebar-link-active",
                        )}
                      >
                        <span className="workspace-sidebar-link-icon">
                          <Icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate font-medium">{item.title}</span>
                            {item.badge ? (
                              <Badge
                                variant="outline"
                                className="rounded-full border-slate-200 bg-slate-50 text-[0.62rem] tracking-[0.18em] text-slate-500 uppercase dark:border-white/10 dark:bg-white/6 dark:text-white/52"
                              >
                                {item.badge}
                              </Badge>
                            ) : null}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-slate-400 dark:text-white/38">
                            {item.description}
                          </span>
                        </span>
                        <ChevronRight className="size-4 shrink-0 text-slate-300 transition group-hover:text-slate-500 dark:text-white/22 dark:group-hover:text-white/52" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="workspace-sidebar-note">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="workspace-sidebar-heading">Infra</p>
                <h3 className="mt-2 font-heading text-base font-semibold text-slate-900 dark:text-white">
                  Base TemChurros
                </h3>
              </div>
              <ShieldCheck className="size-5 text-brand-blue dark:text-brand-yellow" />
            </div>

            <div className="mt-3 space-y-3 text-[0.82rem] text-slate-500 dark:text-white/56">
              <p>Auth, Supabase e fluxo real de pedidos preservados.</p>
              <div className="flex flex-wrap gap-2">
                <span className="workspace-sidebar-pill">
                  <Store className="size-3.5" />
                  {currentAdmin?.storeName ?? "Store"}
                </span>
                <span className="workspace-sidebar-pill">
                  {supabaseReady ? "Supabase online" : "Env pendente"}
                </span>
              </div>
            </div>

            <form action="/auth/signout" method="post" className="mt-3">
              <Button
                type="submit"
                variant="outline"
                className="h-9 w-full rounded-md border-slate-200 bg-white text-sm text-slate-700 hover:bg-slate-50 dark:border-white/12 dark:bg-white/6 dark:text-white dark:hover:bg-white/12"
              >
                Sair do workspace
              </Button>
            </form>
          </div>
        </div>
      </div>
    </aside>
  );
}
