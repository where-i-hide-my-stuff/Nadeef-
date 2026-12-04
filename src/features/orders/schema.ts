import { z } from "zod";
import { ServiceSchema, StatusSchema } from "@/shared/domain";

export const OrderSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  service: ServiceSchema,
  qty: z.number().int().min(1),
  note: z.string(),
  status: StatusSchema,
  due: z.string(),
  total: z.number(),
  pickedAt: z.string().optional(),
});
export type Order = z.infer<typeof OrderSchema>;

// Messages are translation KEYS (see errText); the form shows them in the current language.
export const OrderFormSchema = z.object({
  name: z.string().trim().min(1, "errName"),
  phone: z.string().trim().regex(/^\+?[\d\s-]{6,}$/, "errPhone"),
  service: ServiceSchema,
  qty: z.coerce.number("errQty").int("errQty").min(1, "errQty"),
  note: z.string().trim(),
  due: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "errDue"),
});
export type OrderFormInput = z.input<typeof OrderFormSchema>;
export type NewOrder = z.output<typeof OrderFormSchema>;
