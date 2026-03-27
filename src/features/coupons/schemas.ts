import { z } from "zod";

export const couponFormSchema = z
  .object({
    id: z.string().uuid().optional(),
    code: z.string().trim().min(3, "Informe um codigo com ao menos 3 caracteres."),
    title: z.string().trim().min(4, "Informe um titulo para o cupom."),
    description: z.string().trim().max(240, "Descricao muito longa.").optional(),
    discountType: z.enum(["percentage", "fixed"]),
    discountValue: z.coerce.number().min(0.01, "Informe um valor de desconto valido."),
    minimumOrderAmount: z.coerce.number().min(0, "Pedido minimo invalido."),
    usageLimit: z.coerce.number().int().min(1, "Limite de uso invalido.").optional(),
    startsAt: z.string().optional(),
    endsAt: z.string().optional(),
    isActive: z.boolean(),
  })
  .superRefine((values, context) => {
    if (values.discountType === "percentage" && values.discountValue > 100) {
      context.addIssue({
        code: "custom",
        message: "Desconto percentual nao pode passar de 100%.",
        path: ["discountValue"],
      });
    }

    if (values.startsAt && values.endsAt) {
      const start = new Date(values.startsAt).getTime();
      const end = new Date(values.endsAt).getTime();

      if (Number.isFinite(start) && Number.isFinite(end) && end <= start) {
        context.addIssue({
          code: "custom",
          message: "A validade final precisa ser maior que o inicio.",
          path: ["endsAt"],
        });
      }
    }
  });
