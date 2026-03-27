import { z } from "zod";

export const categoryFormSchema = z.object({
  id: z.string().uuid().optional(),
  name: z
    .string()
    .trim()
    .min(2, "Informe um nome com pelo menos 2 caracteres.")
    .max(80, "Use no maximo 80 caracteres."),
  slug: z
    .string()
    .trim()
    .max(80, "Use no maximo 80 caracteres para o slug.")
    .optional(),
  description: z.string().trim().max(240, "Use no maximo 240 caracteres.").optional(),
  sortOrder: z
    .number()
    .int("A ordem precisa ser um numero inteiro.")
    .min(0, "A ordem nao pode ser negativa.")
    .max(999, "A ordem maxima suportada agora e 999."),
  isActive: z.boolean(),
});

export type CategoryFormInput = z.infer<typeof categoryFormSchema>;
