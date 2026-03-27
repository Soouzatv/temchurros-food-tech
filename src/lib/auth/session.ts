import { cache } from "react";
import { redirect } from "next/navigation";

import { getServerClient } from "@/lib/supabase/server";
import { resolveWorkspaceAdminContext } from "@/services/auth-service";

export const getOptionalWorkspaceAdmin = cache(async () => {
  const supabase = await getServerClient();

  return resolveWorkspaceAdminContext(supabase);
});

export async function requireWorkspaceAdmin() {
  const admin = await getOptionalWorkspaceAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return admin;
}
