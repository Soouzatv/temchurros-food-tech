import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";
import { getAdminSupabaseEnv } from "@/lib/supabase/env.server";

export function getAdminClient() {
  const { url, secretKey } = getAdminSupabaseEnv();

  return createClient<Database>(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
