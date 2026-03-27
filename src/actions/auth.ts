"use server";

import type { ActionState } from "@/features/shared/action-state";
import { fromZodError } from "@/features/shared/action-state";
import { adminLoginSchema } from "@/features/auth/schemas";
import { getServerClient } from "@/lib/supabase/server";
import { signInAdminWithPassword } from "@/services/auth-service";

type LoginValues = {
  email: string;
  password: string;
};

export async function loginAdminAction(
  _previousState: ActionState<LoginValues>,
  formData: FormData,
): Promise<ActionState<LoginValues>> {
  const values = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = adminLoginSchema.safeParse(values);

  if (!parsed.success) {
    return fromZodError(parsed.error, values);
  }

  const supabase = await getServerClient();
  const result = await signInAdminWithPassword(supabase, parsed.data);

  if ("error" in result) {
    return {
      status: "error",
      message: result.error,
      values: {
        email: parsed.data.email,
      },
    };
  }

  return {
    status: "success",
    message: `Sessao iniciada para ${result.admin.store.name}.`,
  };
}
