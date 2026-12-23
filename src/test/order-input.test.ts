import { describe, expect, it } from "vitest";
import { checkoutOrderSchema } from "@/lib/order-input";

const validOrder = {
  customerName: "Asha Kumar",
  customerEmail: "asha@example.com",
  customerPhone: "+91 98765 43210",
  addressLine1: "12 MG Road, Indiranagar",
  addressLine2: "",
  city: "Bengaluru",
  state: "Karnataka",
  postalCode: "560038",
  deliveryNotes: "",
  items: [{ productId: "8a66a1fa-56ed-4c89-84db-85e654801efd", quantity: 1 }],
};

describe("checkout order input", () => {
  it("accepts complete customer and delivery details", () => {
    expect(checkoutOrderSchema.safeParse(validOrder).success).toBe(true);
  });

  it("rejects invalid Indian phone numbers and PIN codes", () => {
    expect(
      checkoutOrderSchema.safeParse({
        ...validOrder,
        customerPhone: "12345",
        postalCode: "12AB",
      }).success,
    ).toBe(false);
  });

  it("requires at least one product in an order", () => {
    expect(checkoutOrderSchema.safeParse({ ...validOrder, items: [] }).success).toBe(false);
  });
});
