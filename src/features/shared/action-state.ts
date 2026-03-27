import type { ZodError } from "zod";

export type ActionStatus = "idle" | "success" | "error";

export interface ActionState<TValues extends Record<string, unknown> = Record<string, unknown>> {
  status: ActionStatus;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Partial<TValues>;
}

export const initialActionState: ActionState = {
  status: "idle",
};

export function fromZodError<TValues extends Record<string, unknown>>(
  error: ZodError,
  values: Partial<TValues>,
  message = "Verifique os campos destacados e tente novamente.",
): ActionState<TValues> {
  return {
    status: "error",
    message,
    fieldErrors: error.flatten().fieldErrors,
    values,
  };
}
