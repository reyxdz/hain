import { z } from "zod";

const orderRequestItemSchema = z.object({
  menuItemId: z.uuid(),
  optionIds: z.array(z.uuid()).max(20),
  quantity: z.int().min(1).max(50),
  note: z.string().trim().max(200),
});

/** What a guest's phone sends. It never includes prices or a restaurant ID. */
export const orderRequestSchema = z
  .object({
    tableCode: z.uuid(),
    checkoutKey: z.uuid(),
    paymentMethod: z.enum(["online", "cash"]),
    wantsDiscount: z.boolean(),
    items: z.array(orderRequestItemSchema).min(1).max(50),
  })
  .refine((order) => !order.wantsDiscount || order.paymentMethod === "cash", {
    message: "Senior and PWD discounts are applied at the cashier.",
    path: ["paymentMethod"],
  });

export type OrderRequestItem = z.infer<typeof orderRequestItemSchema>;
export type OrderRequest = z.infer<typeof orderRequestSchema>;
