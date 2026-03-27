import { z } from "zod";

const optionalUrlSchema = z.union([
  z.string().trim().url("Informe uma URL valida."),
  z.literal(""),
  z.undefined(),
]);

export const storeSettingsFormSchema = z.object({
  storeName: z.string().trim().min(2, "Informe o nome da loja."),
  displayName: z.string().trim().min(2, "Informe o nome exibido da loja."),
  logoUrl: optionalUrlSchema,
  faviconUrl: optionalUrlSchema,
  whatsappNumber: z.string().trim().min(10, "Informe um WhatsApp valido."),
  messageSignature: z.string().trim().min(2, "Informe a assinatura das mensagens."),
  businessHours: z.string().trim().max(160, "Horario muito longo."),
  minimumOrderAmount: z.coerce.number().min(0, "Pedido minimo invalido."),
  baseDeliveryFee: z.coerce.number().min(0, "Taxa base invalida."),
  institutionalMessage: z.string().trim().max(500, "Mensagem muito longa."),
  checkoutNote: z.string().trim().max(400, "Mensagem muito longa.").optional(),
  defaultSupportMessage: z.string().trim().max(400, "Mensagem muito longa.").optional(),
  defaultDeliveryMessage: z.string().trim().max(400, "Mensagem muito longa.").optional(),
  estimatedPrepTimeMinutes: z.coerce.number().int().min(1, "Preparo invalido."),
  deliveryRadiusKm: z.coerce.number().min(0, "Raio invalido."),
  supportsPickup: z.boolean(),
  supportsDelivery: z.boolean(),
  isOpen: z.boolean(),
});

export const storePaymentSettingsFormSchema = z.object({
  pixEnabled: z.boolean(),
  credentialMode: z.enum(["global", "store"]),
  publicKey: z
    .string()
    .trim()
    .max(255, "Chave publica muito longa.")
    .optional(),
  accessToken: z
    .string()
    .trim()
    .max(600, "Access Token muito longo.")
    .optional(),
});
