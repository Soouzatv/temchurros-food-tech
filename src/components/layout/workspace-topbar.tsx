"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  Bell,
  HelpCircle,
  LayoutGrid,
  Search,
  Shield,
} from "lucide-react";

import { Logo } from "@/components/branding/logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Button } from "@/components/ui/button";

interface WorkspaceTopbarProps {
  currentAdmin: {
    fullName: string;
    role: string;
    storeName: string;
  };
  navigationSlot?: ReactNode;
}

function getInitials(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "TC";
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function WorkspaceTopbar({
  currentAdmin,
  navigationSlot,
}: WorkspaceTopbarProps) {
  const initials = getInitials(currentAdmin.fullName);
  const actionButtonClassName =
    "rounded-md border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-white/10 dark:bg-white/6 dark:text-white dark:hover:bg-white/10";

  return (
    <nav className="workspace-topbar">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          {navigationSlot}
          <Logo href="/admin" className="xl:hidden" />

          <form className="workspace-topbar-search hidden lg:flex" action="/admin">
            <Search className="size-4 text-slate-400 dark:text-white/42" />
            <input
              type="search"
              name="busca"
              placeholder="Buscar pedidos, clientes ou produtos"
              className="h-10 w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-white/38"
            />
          </form>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="workspace-header-chip hidden lg:inline-flex">
            {currentAdmin.storeName}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            className={actionButtonClassName}
            asChild
          >
            <Link href="/admin">
              <LayoutGrid />
            </Link>
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            className={actionButtonClassName}
            asChild
          >
            <Link href="/admin/configuracoes">
              <HelpCircle />
            </Link>
          </Button>
          <Button
            variant="outline"
            className={actionButtonClassName}
            asChild
          >
            <Link href="/cardapio">
              Ver cardapio
              <Shield />
            </Link>
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            className={actionButtonClassName}
          >
            <Bell />
          </Button>
          <ThemeToggle className={actionButtonClassName} />

          <div className="workspace-topbar-user">
            <span className="workspace-topbar-user-avatar">{initials}</span>
            <div className="hidden min-w-0 md:block">
              <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                {currentAdmin.fullName}
              </p>
              <p className="truncate text-[0.62rem] tracking-[0.18em] text-slate-400 uppercase dark:text-white/45">
                {currentAdmin.role}
              </p>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
