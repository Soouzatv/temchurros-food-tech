import "server-only";

import { getAdminClient } from "@/lib/supabase/admin";
import {
  PUBLIC_SUPABASE_ENV_KEYS,
  getMissingPublicSupabaseEnvKeys,
  hasSupabaseEnv,
} from "@/lib/supabase/env";
import {
  ADMIN_SUPABASE_ENV_KEYS,
  getMissingAdminSupabaseEnvKeys,
  hasAdminSupabaseEnv,
} from "@/lib/supabase/env.server";
import { getServerClient } from "@/lib/supabase/server";

export type SupabaseConnectionStatus = "success" | "error" | "pending";

export interface SupabaseConnectionCheck {
  scope: "server" | "admin";
  status: SupabaseConnectionStatus;
  title: string;
  message: string;
  detail?: string;
}

export interface SupabaseEnvironmentCheck {
  scope: "public" | "admin";
  status: "ready" | "pending";
  title: string;
  description: string;
  keys: readonly string[];
  missingKeys: string[];
}

export interface SupabaseDiagnosticsSnapshot {
  environment: {
    public: SupabaseEnvironmentCheck;
    admin: SupabaseEnvironmentCheck;
  };
  connections: {
    server: SupabaseConnectionCheck;
    admin: SupabaseConnectionCheck;
  };
}

function resolveErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Nao foi possivel validar a conexao com o Supabase agora.";
}

async function getServerConnectionCheck(): Promise<SupabaseConnectionCheck> {
  if (!hasSupabaseEnv()) {
    return {
      scope: "server",
      status: "pending",
      title: "Client SSR aguardando ambiente",
      message:
        "O client server do App Router fica pronto assim que a URL e a Publishable Key forem preenchidas.",
      detail: `Campos ausentes: ${getMissingPublicSupabaseEnvKeys().join(", ")}.`,
    };
  }

  try {
    const supabase = await getServerClient();
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      throw error;
    }

    return {
      scope: "server",
      status: "success",
      title: "Client SSR inicializado",
      message:
        "O helper server do App Router conseguiu inicializar com cookies e ja pode atender SSR, layouts e server actions.",
      detail: data.session
        ? "Uma sessao valida foi encontrada no contexto do servidor."
        : "Nenhuma sessao ativa foi encontrada, mas a inicializacao server-side foi concluida com sucesso.",
    };
  } catch (error) {
    return {
      scope: "server",
      status: "error",
      title: "Falha ao iniciar o client SSR",
      message: "O helper server do Supabase nao conseguiu concluir a inicializacao.",
      detail: resolveErrorMessage(error),
    };
  }
}

async function getAdminConnectionCheck(): Promise<SupabaseConnectionCheck> {
  if (!hasAdminSupabaseEnv()) {
    return {
      scope: "admin",
      status: "pending",
      title: "Client admin aguardando Secret Key",
      message:
        "O helper server-only fica pronto quando a URL do projeto e a Secret Key estiverem configuradas.",
      detail: `Campos ausentes: ${getMissingAdminSupabaseEnvKeys().join(", ")}.`,
    };
  }

  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase.auth.admin.listUsers({
      page: 1,
      perPage: 1,
    });

    if (error) {
      throw error;
    }

    return {
      scope: "admin",
      status: "success",
      title: "Client admin validado",
      message:
        "A Secret Key foi aceita no servidor e as operacoes administrativas ja podem usar a camada server-only com seguranca.",
      detail:
        typeof data.users.length === "number"
          ? `Consulta administrativa executada com sucesso. ${data.users.length} usuario(s) retornado(s) na amostra.`
          : "Consulta administrativa executada com sucesso.",
    };
  } catch (error) {
    return {
      scope: "admin",
      status: "error",
      title: "Falha no client admin",
      message:
        "O helper server-only nao conseguiu validar a Secret Key com o endpoint administrativo do Supabase.",
      detail: resolveErrorMessage(error),
    };
  }
}

export async function getSupabaseDiagnosticsSnapshot(): Promise<SupabaseDiagnosticsSnapshot> {
  const publicMissingKeys = getMissingPublicSupabaseEnvKeys();
  const adminMissingKeys = getMissingAdminSupabaseEnvKeys();

  const [server, admin] = await Promise.all([
    getServerConnectionCheck(),
    getAdminConnectionCheck(),
  ]);

  return {
    environment: {
      public: {
        scope: "public",
        status: publicMissingKeys.length === 0 ? "ready" : "pending",
        title: "Ambiente publico",
        description:
          "Usado pelo browser e pelo client SSR com a Publishable Key do projeto.",
        keys: PUBLIC_SUPABASE_ENV_KEYS,
        missingKeys: publicMissingKeys,
      },
      admin: {
        scope: "admin",
        status: adminMissingKeys.length === 0 ? "ready" : "pending",
        title: "Ambiente server-only",
        description:
          "Usado apenas no servidor para operacoes administrativas com a Secret Key.",
        keys: ADMIN_SUPABASE_ENV_KEYS,
        missingKeys: adminMissingKeys,
      },
    },
    connections: {
      server,
      admin,
    },
  };
}
