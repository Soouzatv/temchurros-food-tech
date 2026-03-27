import { randomBytes } from "node:crypto";
import process from "node:process";

import { createClient } from "@supabase/supabase-js";

function parseArguments(argv) {
  return argv.reduce((result, entry) => {
    if (!entry.startsWith("--")) {
      return result;
    }

    const [rawKey, ...rawValue] = entry.slice(2).split("=");
    const key = rawKey.trim();
    const value = rawValue.join("=").trim();

    if (key) {
      result[key] = value;
    }

    return result;
  }, {});
}

function getRequiredEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Variavel obrigatoria ausente: ${name}.`);
  }

  return value;
}

function resolvePassword(candidate) {
  if (candidate && candidate.length >= 8) {
    return {
      password: candidate,
      generated: false,
    };
  }

  return {
    password: randomBytes(18).toString("base64url"),
    generated: true,
  };
}

async function main() {
  const argumentsMap = parseArguments(process.argv.slice(2));
  const url = getRequiredEnv("NEXT_PUBLIC_SUPABASE_URL");
  const secretKey = getRequiredEnv("SUPABASE_SECRET_KEY");
  const email = (
    argumentsMap.email ||
    process.env.BOOTSTRAP_ADMIN_EMAIL ||
    "admin@temchurros.com"
  ).toLowerCase();
  const fullName =
    argumentsMap.name ||
    process.env.BOOTSTRAP_ADMIN_NAME ||
    "TemChurros Admin";
  const storeSlug =
    argumentsMap.store ||
    process.env.BOOTSTRAP_ADMIN_STORE_SLUG ||
    "temchurros";
  const requestedRole =
    argumentsMap.role ||
    process.env.BOOTSTRAP_ADMIN_ROLE ||
    "owner";
  const { password, generated } = resolvePassword(
    argumentsMap.password || process.env.BOOTSTRAP_ADMIN_PASSWORD,
  );

  const supabase = createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("id, slug, name, bootstrap_admin_email")
    .eq("slug", storeSlug)
    .maybeSingle();

  if (storeError || !store) {
    throw new Error(`Store nao encontrada para o slug "${storeSlug}".`);
  }

  const { data: usersData, error: usersError } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });

  if (usersError) {
    throw new Error(usersError.message);
  }

  const existingUser = usersData.users.find(
    (user) => (user.email || "").toLowerCase() === email,
  );

  let userId = existingUser?.id;

  if (existingUser) {
    const { data, error } = await supabase.auth.admin.updateUserById(existingUser.id, {
      password,
      email_confirm: true,
      user_metadata: {
        ...(existingUser.user_metadata || {}),
        full_name: fullName,
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    userId = data.user.id;
  } else {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    userId = data.user.id;
  }

  await new Promise((resolve) => setTimeout(resolve, 1200));

  const fallbackRole =
    store.bootstrap_admin_email?.toLowerCase() === email ? "owner" : "admin";
  const role = requestedRole || fallbackRole;

  const { error: profileError } = await supabase.from("profiles").upsert(
    {
      id: userId,
      store_id: store.id,
      role,
      full_name: fullName,
      email,
      is_active: true,
    },
    {
      onConflict: "id",
    },
  );

  if (profileError) {
    throw new Error(profileError.message);
  }

  const { data: profile, error: validationError } = await supabase
    .from("profiles")
    .select("id, store_id, role, email, is_active, full_name")
    .eq("id", userId)
    .maybeSingle();

  if (validationError || !profile) {
    throw new Error(validationError?.message || "Nao foi possivel validar o profile bootstrap.");
  }

  console.log("Bootstrap admin concluido com sucesso.");
  console.log(`Store: ${store.name} (${store.slug})`);
  console.log(`E-mail: ${email}`);
  console.log(`Role: ${profile.role}`);
  console.log(`Senha: ${password}`);

  if (generated) {
    console.log("A senha acima foi gerada automaticamente para este bootstrap.");
  } else {
    console.log("A senha acima foi definida manualmente via argumento ou env.");
  }
}

main().catch((error) => {
  console.error("Falha ao bootstrapar admin:", error instanceof Error ? error.message : error);
  process.exit(1);
});
