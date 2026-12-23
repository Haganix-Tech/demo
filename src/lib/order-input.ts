import { z } from "zod";

export const checkoutOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your full name.").max(80),
  customerEmail: z.string().trim().email("Enter a valid email address.").max(254),
  customerPhone: z
    .string()
    .trim()
    .transform((phone) => phone.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^(?:\+?91)?[6-9]\d{9}$/, "Enter a valid Indian mobile number.")),
  addressLine1: z.string().trim().min(5, "Enter your street address.").max(200),
  addressLine2: z.string().trim().max(200),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code."),
  deliveryNotes: z.string().trim().max(500),
  paymentMethod: z.enum(["cod", "online"]),
  paymentSuccess: z.boolean(),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().min(1),
      }),
    )
    .min(1)
    .max(30),
});

export type CheckoutOrderInput = z.infer<typeof checkoutOrderSchema>;
