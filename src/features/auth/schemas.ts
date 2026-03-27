import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z
    .string()
    .email("Informe um e-mail valido.")
    .transform((value) => value.toLowerCase()),
  password: z
    .string()
    .min(8, "A senha precisa ter pelo menos 8 caracteres."),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
