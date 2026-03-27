"use client";

import Link from "next/link";
import { ArrowUpRight, Menu, Search } from "lucide-react";
import { usePathname } from "next/navigation";

import { Logo } from "@/components/branding/logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CartLink } from "@/features/cart/components/cart-link";
import { marketingNavigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string, matcher = "prefix") {
  if (matcher === "exact") {
    return pathname === href;
  }

  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function Header() {
  const pathname = usePathname();

  return (
    <header className="site-topbar">
      <div className="site-header-shell flex h-[4.5rem] items-center gap-3 py-3">
        <div className="flex min-w-0 items-center gap-4">
          <Logo tone="light" />
          <nav className="hidden items-center gap-1 xl:flex">
            {marketingNavigation.map((item) => {
              const active = isActive(pathname, item.href, item.matcher);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "site-nav-link text-sm font-medium",
                    active && "site-nav-link-active",
                  )}
                >
                  <Icon className="size-4" />
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </div>

        <form
          action="/cardapio"
          className="site-search-shell hidden min-w-0 flex-1 xl:flex"
        >
          <Search className="size-4 shrink-0 text-white/56" />
          <input
            type="search"
            name="q"
            placeholder="Buscar no cardapio"
            aria-label="Buscar no cardapio"
          />
        </form>

        <div className="ml-auto hidden items-center gap-2 lg:flex">
          <CartLink className="border-white/12 bg-white/6 text-white hover:bg-white/10 hover:text-white" />
          <ThemeToggle className="border-white/12 bg-white/6 text-white hover:bg-white/10 hover:text-white" />
          <Button
            variant="outline"
            asChild
            className="border-white/12 bg-white/6 text-white hover:bg-white/10 hover:text-white"
          >
            <Link href={siteConfig.primaryCta.href}>{siteConfig.primaryCta.label}</Link>
          </Button>
          <Button asChild className="bg-brand-yellow text-brand-ink hover:bg-brand-gold">
            <Link href={siteConfig.secondaryCta.href}>
              {siteConfig.secondaryCta.label}
              <ArrowUpRight />
            </Link>
          </Button>
        </div>

        <div className="ml-auto flex items-center gap-2 lg:hidden">
          <CartLink compact className="border-white/12 bg-white/6 text-white hover:bg-white/10 hover:text-white" />
          <ThemeToggle className="border-white/12 bg-white/6 text-white hover:bg-white/10 hover:text-white" />
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon-sm"
                className="rounded-md border-white/12 bg-white/6 text-white hover:bg-white/10 hover:text-white"
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-[88vw] max-w-sm border-slate-200 bg-slate-50 p-0 dark:border-white/10 dark:bg-[#081224]"
            >
              <SheetHeader className="border-b border-slate-200 px-4 py-4 dark:border-white/10">
                <SheetTitle className="sr-only">Navegacao principal</SheetTitle>
                <Logo className="px-1" tone="default" />
              </SheetHeader>
              <div className="flex flex-col gap-4 p-4">
                <form action="/cardapio" className="site-filter-shell p-3">
                  <label className="text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                    Buscar no cardapio
                  </label>
                  <div className="mt-2 flex items-center gap-2 rounded-lg border border-border/70 bg-background px-3">
                    <Search className="size-4 text-muted-foreground" />
                    <input
                      type="search"
                      name="q"
                      placeholder="Sabor, combo ou bebida"
                      className="h-11 w-full bg-transparent text-sm text-foreground outline-none"
                    />
                  </div>
                </form>
                {marketingNavigation.map((item) => {
                  const active = isActive(pathname, item.href, item.matcher);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "rounded-lg border px-4 py-4 text-sm transition",
                        active
                          ? "border-brand-blue/20 bg-brand-blue/10 text-foreground"
                          : "border-border/70 bg-background text-muted-foreground",
                      )}
                    >
                      <span className="inline-flex items-center gap-2 font-medium text-foreground">
                        <Icon className="size-4" />
                        {item.title}
                      </span>
                      <span className="mt-1 block text-xs leading-6">{item.description}</span>
                    </Link>
                  );
                })}
                <div className="grid gap-2">
                  <Button asChild className="bg-brand-yellow text-brand-ink hover:bg-brand-gold">
                    <Link href={siteConfig.secondaryCta.href}>{siteConfig.secondaryCta.label}</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href={siteConfig.primaryCta.href}>{siteConfig.primaryCta.label}</Link>
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
