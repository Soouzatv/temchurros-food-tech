import "server-only";

export const ADMIN_SUPABASE_ENV_KEYS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SECRET_KEY",
] as const;

export function getMissingAdminSupabaseEnvKeys() {
  return ADMIN_SUPABASE_ENV_KEYS.filter((key) => !process.env[key]);
}

export function hasAdminSupabaseEnv() {
  return getMissingAdminSupabaseEnvKeys().length === 0;
}

export function getAdminSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    const missingKeys = getMissingAdminSupabaseEnvKeys().join(", ");

    throw new Error(
      `Supabase server-only nao foi configurado. Preencha ${missingKeys}.`,
    );
  }

  return {
    url,
    secretKey,
  };
}
