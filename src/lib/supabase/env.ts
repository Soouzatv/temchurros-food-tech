export const PUBLIC_SUPABASE_ENV_KEYS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
] as const;

export function getMissingPublicSupabaseEnvKeys() {
  return PUBLIC_SUPABASE_ENV_KEYS.filter((key) => !process.env[key]);
}

export function hasSupabaseEnv() {
  return getMissingPublicSupabaseEnvKeys().length === 0;
}

export function getPublicSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    const missingKeys = getMissingPublicSupabaseEnvKeys().join(", ");

    throw new Error(
      `Supabase publico nao foi configurado. Preencha ${missingKeys}.`,
    );
  }

  return {
    url,
    publishableKey,
  };
}
