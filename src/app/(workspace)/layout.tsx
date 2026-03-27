import type { ReactNode } from "react";
import { Menu } from "lucide-react";

import { SidebarAdmin } from "@/components/layout/sidebar-admin";
import { WorkspaceTopbar } from "@/components/layout/workspace-topbar";
import { Button } from "@/components/ui/button";
import { requireWorkspaceAdmin } from "@/lib/auth/session";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export const dynamic = "force-dynamic";

export default async function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await requireWorkspaceAdmin();
  const supabaseReady = hasSupabaseEnv();
  const currentAdmin = {
    fullName: admin.profile.full_name ?? admin.email,
    email: admin.email,
    role: admin.profile.role,
    storeName: admin.store.name,
  };

  return (
    <div className="workspace-layout min-h-screen">
      <div className="workspace-shell grid min-h-screen 2xl:grid-cols-[258px_minmax(0,1fr)]">
        <aside className="hidden 2xl:block">
          <div className="sticky top-0 h-screen">
            <SidebarAdmin
              className="h-full"
              currentAdmin={currentAdmin}
              supabaseReady={supabaseReady}
            />
          </div>
        </aside>

        <div className="flex min-w-0 flex-col px-3 pb-5 pt-3 lg:px-4 xl:px-5 xl:pt-4">
          <div className="sticky top-4 z-30">
            <WorkspaceTopbar
              currentAdmin={currentAdmin}
              navigationSlot={
                <Sheet>
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      className="h-9 w-9 rounded-md border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 2xl:hidden dark:border-white/10 dark:bg-white/6 dark:text-white dark:hover:bg-white/10"
                    >
                      <Menu />
                    </Button>
                  </SheetTrigger>
                  <SheetContent
                    side="left"
                    className="w-[88vw] max-w-sm border-r border-slate-200 bg-[#fafafd] p-3 dark:border-white/8 dark:bg-[#0b1120]"
                  >
                    <SheetHeader className="sr-only">
                      <SheetTitle className="sr-only">Menu operacional</SheetTitle>
                    </SheetHeader>
                    <SidebarAdmin
                      className="h-full"
                      currentAdmin={currentAdmin}
                      supabaseReady={supabaseReady}
                    />
                  </SheetContent>
                </Sheet>
              }
            />
          </div>

          <main className="workspace-content space-y-5 py-4 lg:py-5">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
