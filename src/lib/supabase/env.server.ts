import "server-only";

const ADMIN_SUPABASE_URL_ENV_KEYS = ["NEXT_PUBLIC_SUPABASE_URL"] as const;
const ADMIN_SUPABASE_SECRET_ENV_KEYS = [
  "SUPABASE_SECRET_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

export const ADMIN_SUPABASE_ENV_KEYS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SECRET_KEY ou SUPABASE_SERVICE_ROLE_KEY",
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

export function getMissingAdminSupabaseEnvKeys() {
  const missing: string[] = [];

  if (!readFirstEnv(ADMIN_SUPABASE_URL_ENV_KEYS)) {
    missing.push(ADMIN_SUPABASE_ENV_KEYS[0]);
  }

  if (!readFirstEnv(ADMIN_SUPABASE_SECRET_ENV_KEYS)) {
    missing.push(ADMIN_SUPABASE_ENV_KEYS[1]);
  }

  return missing;
}

export function hasAdminSupabaseEnv() {
  return getMissingAdminSupabaseEnvKeys().length === 0;
}

export function getAdminSupabaseEnv() {
  const url = readFirstEnv(ADMIN_SUPABASE_URL_ENV_KEYS);
  const secretKey = readFirstEnv(ADMIN_SUPABASE_SECRET_ENV_KEYS);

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
