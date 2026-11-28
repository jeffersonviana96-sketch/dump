import { z } from "zod";

const optional = z.string().trim().max(200).optional().transform((v) => (v ? v : null));

export const companySchema = z.object({
  legal_name: z.string().trim().min(2, "Informe a razão social").max(200),
  trade_name: z.string().trim().min(2, "Informe o nome fantasia").max(200),
  cnpj: z.string().trim().optional().transform((v) => (v ? v.replace(/\D/g, "") : null))
    .refine((v) => v === null || v.length === 14, "CNPJ deve ter 14 dígitos"),
  phone: optional, whatsapp: optional,
  email: z.string().trim().email("E-mail da empresa inválido").optional().or(z.literal("")).transform((v) => (v ? v : null)),
  address: optional, city: optional, state: optional, zip: optional,
  admin_name: z.string().trim().min(2, "Informe o nome do administrador").max(200),
  admin_email: z.string().trim().email("E-mail do administrador inválido"),
  plan: z.enum(["starter", "pro", "business"]),
});
export type CompanyInput = z.infer<typeof companySchema>;
