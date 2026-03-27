import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";

let browserClient: SupabaseClient<Database> | undefined;

export function getBrowserClient() {
  if (browserClient) {
    return browserClient;
  }

  const { url, publishableKey } = getPublicSupabaseEnv();

  browserClient = createClient<Database>(url, publishableKey);

  return browserClient;
}
