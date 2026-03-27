import { z } from "zod";

import type { CheckoutSubmission } from "@/features/checkout/types";

const emailValidator = z.string().email();

function normalizeOptionalString(value: string | undefined) {
  const normalized = String(value ?? "").trim();

  return normalized.length > 0 ? normalized : undefined;
}

function digitsOnly(value: string | undefined) {
  return String(value ?? "").replace(/\D/g, "");
}

const checkoutItemSchema = z.object({
  productId: z.string().uuid("Produto invalido no carrinho."),
  quantity: z.coerce
    .number()
    .int("A quantidade precisa ser inteira.")
    .min(1, "A quantidade minima por item e 1.")
    .max(20, "A quantidade maxima por item e 20."),
});

const rawCheckoutSubmissionSchema = z
  .object({
    customerName: z.string().trim().min(2, "Informe o nome do cliente."),
    phone: z.string().trim(),
    email: z.string().trim().max(160, "O e-mail ficou grande demais.").optional(),
    fulfillmentMode: z.enum(["delivery", "pickup"]),
    paymentMethod: z.enum(["pix"]).default("pix"),
    postalCode: z.string().trim().max(16, "CEP invalido.").optional(),
    street: z.string().trim().max(180, "Rua invalida.").optional(),
    number: z.string().trim().max(24, "Numero invalido.").optional(),
    complement: z.string().trim().max(120, "Complemento invalido.").optional(),
    neighborhood: z.string().trim().max(120, "Bairro invalido.").optional(),
    city: z.string().trim().max(120, "Cidade invalida.").optional(),
    state: z.string().trim().max(2, "UF invalida.").optional(),
    reference: z.string().trim().max(160, "Referencia invalida.").optional(),
    notes: z.string().trim().max(500, "Observacoes muito longas.").optional(),
    couponCode: z.string().trim().max(32, "Cupom invalido.").optional(),
    items: z.array(checkoutItemSchema).min(1, "Seu carrinho esta vazio."),
  })
  .superRefine((values, context) => {
    const phoneDigits = digitsOnly(values.phone);

    if (phoneDigits.length < 10) {
      context.addIssue({
        code: "custom",
        message: "Informe um telefone valido com DDD.",
        path: ["phone"],
      });
    }

    const email = normalizeOptionalString(values.email);

    if (email && !emailValidator.safeParse(email).success) {
      context.addIssue({
        code: "custom",
        message: "Informe um e-mail valido.",
        path: ["email"],
      });
    }

    if (values.paymentMethod === "pix" && !email) {
      context.addIssue({
        code: "custom",
        message: "O e-mail e obrigatorio para gerar o Pix real.",
        path: ["email"],
      });
    }

    if (values.fulfillmentMode === "delivery") {
      if (digitsOnly(values.postalCode).length < 8) {
        context.addIssue({
          code: "custom",
          message: "Informe um CEP valido para entrega.",
          path: ["postalCode"],
        });
      }

      if (!normalizeOptionalString(values.street)) {
        context.addIssue({
          code: "custom",
          message: "Informe a rua da entrega.",
          path: ["street"],
        });
      }

      if (!normalizeOptionalString(values.number)) {
        context.addIssue({
          code: "custom",
          message: "Informe o numero da entrega.",
          path: ["number"],
        });
      }

      if (!normalizeOptionalString(values.neighborhood)) {
        context.addIssue({
          code: "custom",
          message: "Informe o bairro da entrega.",
          path: ["neighborhood"],
        });
      }

      if (!normalizeOptionalString(values.city)) {
        context.addIssue({
          code: "custom",
          message: "Informe a cidade da entrega.",
          path: ["city"],
        });
      }

      const state = normalizeOptionalString(values.state);

      if (!state || state.length !== 2) {
        context.addIssue({
          code: "custom",
          message: "Informe a UF com 2 letras.",
          path: ["state"],
        });
      }
    }
  });

export function normalizeCheckoutSubmission(
  input: CheckoutSubmission,
): CheckoutSubmission {
  return {
    customerName: String(input.customerName ?? "").trim(),
    phone: digitsOnly(input.phone),
    email: normalizeOptionalString(input.email)?.toLowerCase(),
    fulfillmentMode: input.fulfillmentMode,
    paymentMethod: input.paymentMethod ?? "pix",
    postalCode: digitsOnly(input.postalCode),
    street: normalizeOptionalString(input.street),
    number: normalizeOptionalString(input.number),
    complement: normalizeOptionalString(input.complement),
    neighborhood: normalizeOptionalString(input.neighborhood),
    city: normalizeOptionalString(input.city),
    state: normalizeOptionalString(input.state)?.toUpperCase(),
    reference: normalizeOptionalString(input.reference),
    notes: normalizeOptionalString(input.notes),
    couponCode: normalizeOptionalString(input.couponCode)?.toUpperCase(),
    items: input.items.map((item) => ({
      productId: String(item.productId ?? ""),
      quantity: Number(item.quantity ?? 0),
    })),
  };
}

export function validateCheckoutSubmission(input: CheckoutSubmission) {
  return rawCheckoutSubmissionSchema.safeParse(normalizeCheckoutSubmission(input));
}
