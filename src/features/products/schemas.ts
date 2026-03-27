import { z } from "zod";

export const productFormSchema = z.object({
  id: z.string().uuid().optional(),
  categoryId: z.string().uuid("Selecione uma categoria valida."),
  name: z
    .string()
    .trim()
    .min(2, "Informe um nome com pelo menos 2 caracteres.")
    .max(100, "Use no maximo 100 caracteres."),
  slug: z
    .string()
    .trim()
    .max(100, "Use no maximo 100 caracteres para o slug.")
    .optional(),
  shortDescription: z
    .string()
    .trim()
    .max(160, "Use no maximo 160 caracteres.")
    .optional(),
  description: z
    .string()
    .trim()
    .max(800, "Use no maximo 800 caracteres.")
    .optional(),
  imageUrl: z.string().url("Informe uma URL valida para a imagem.").optional(),
  price: z
    .number()
    .min(0.01, "Informe um preco maior que zero.")
    .max(9999, "Preco acima do suportado nesta etapa."),
  prepTimeMinutes: z
    .number()
    .int("Use um numero inteiro para o preparo.")
    .min(1, "Informe pelo menos 1 minuto.")
    .max(240, "Limite de 240 minutos nesta etapa.")
    .optional(),
  sortOrder: z
    .number()
    .int("A ordem precisa ser um numero inteiro.")
    .min(0, "A ordem nao pode ser negativa.")
    .max(999, "A ordem maxima suportada agora e 999."),
  isFeatured: z.boolean(),
  isActive: z.boolean(),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;
