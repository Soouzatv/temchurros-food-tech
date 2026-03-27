import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

export type WorkspaceAdminContext = {
  userId: string;
  email: string;
  profile: Database["public"]["Tables"]["profiles"]["Row"];
  store: Pick<
    Database["public"]["Tables"]["stores"]["Row"],
    "id" | "slug" | "name" | "contact_email" | "is_active"
  >;
};

const WORKSPACE_ROLES = new Set<Database["public"]["Enums"]["app_role"]>([
  "owner",
  "admin",
  "manager",
  "staff",
]);

export async function resolveWorkspaceAdminContext(
  supabase: SupabaseClient<Database>,
): Promise<WorkspaceAdminContext | null> {
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;

  const userId = claims?.sub;
  const email = claims?.email;

  if (typeof userId !== "string") {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (
    profileError ||
    !profile ||
    !profile.store_id ||
    !profile.is_active ||
    !WORKSPACE_ROLES.has(profile.role)
  ) {
    return null;
  }

  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("id, slug, name, contact_email, is_active")
    .eq("id", profile.store_id)
    .maybeSingle();

  if (storeError || !store || !store.is_active) {
    return null;
  }

  return {
    userId,
    email: typeof email === "string" ? email : profile.email ?? "",
    profile,
    store,
  };
}

function mapSignInErrorMessage(error: unknown) {
  if (!(error instanceof Error)) {
    return "Nao foi possivel autenticar com as credenciais informadas.";
  }

  const message = error.message.toLowerCase();

  if (
    message.includes("invalid login credentials") ||
    message.includes("invalid_credentials")
  ) {
    return "E-mail ou senha invalidos.";
  }

  if (
    message.includes("email not confirmed") ||
    message.includes("email_not_confirmed")
  ) {
    return "O e-mail do admin ainda nao foi confirmado no Supabase Auth.";
  }

  if (message.includes("too many requests")) {
    return "Muitas tentativas de login. Aguarde um pouco e tente novamente.";
  }

  if (message.includes("fetch") || message.includes("network")) {
    return "Nao foi possivel falar com o Supabase agora. Verifique a conexao e tente novamente.";
  }

  return error.message;
}

export async function signInAdminWithPassword(
  supabase: SupabaseClient<Database>,
  credentials: {
    email: string;
    password: string;
  },
) {
  const { error } = await supabase.auth.signInWithPassword(credentials);

  if (error) {
    return {
      error: mapSignInErrorMessage(error),
    };
  }

  const admin = await resolveWorkspaceAdminContext(supabase);

  if (!admin) {
    await supabase.auth.signOut();

    return {
      error:
        "Sua conta nao possui acesso ao workspace administrativo. Confirme o bootstrap admin da store ou seu role no perfil.",
    };
  }

  return { admin };
}
