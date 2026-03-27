const PUBLIC_SUPABASE_URL_ENV_KEYS = ["NEXT_PUBLIC_SUPABASE_URL"] as const;
const PUBLIC_SUPABASE_PUBLISHABLE_KEY_ENV_KEYS = [
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
] as const;

export const PUBLIC_SUPABASE_ENV_KEYS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ou NEXT_PUBLIC_SUPABASE_ANON_KEY",
] as const;

function readFirstEnv(keys: readonly string[]) {
  for (const key of keys) {
    const value = process.env[key]?.trim();

    if (value) {
      return value;
    }
  }

  return null;
}

export function getMissingPublicSupabaseEnvKeys() {
  const missing: string[] = [];

  if (!readFirstEnv(PUBLIC_SUPABASE_URL_ENV_KEYS)) {
    missing.push(PUBLIC_SUPABASE_ENV_KEYS[0]);
  }

  if (!readFirstEnv(PUBLIC_SUPABASE_PUBLISHABLE_KEY_ENV_KEYS)) {
    missing.push(PUBLIC_SUPABASE_ENV_KEYS[1]);
  }

  return missing;
}

export function hasSupabaseEnv() {
  return getMissingPublicSupabaseEnvKeys().length === 0;
}

export function getPublicSupabaseEnv() {
  const url = readFirstEnv(PUBLIC_SUPABASE_URL_ENV_KEYS);
  const publishableKey = readFirstEnv(PUBLIC_SUPABASE_PUBLISHABLE_KEY_ENV_KEYS);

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
