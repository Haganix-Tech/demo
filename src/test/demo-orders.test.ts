import { beforeEach, describe, expect, it } from "vitest";
import { demoHomeData } from "@/lib/demo-catalog";
import { createDemoOrder, getDemoOrders, getPendingDemoOrders } from "@/lib/demo-orders";

const product = demoHomeData.products.find((item) => item.id === "demo-product-watch");
if (!product) throw new Error("Demo watch fixture is missing.");

beforeEach(() => {
  localStorage.clear();
});

describe("local demo orders", () => {
  it("saves checkout details and cart items for the admin orders page", () => {
    const order = createDemoOrder({
      customerName: "Test Customer",
      customerEmail: "customer@example.com",
      customerPhone: "98765 43210",
      addressLine1: "12 Test Street",
      addressLine2: "Apartment 4",
      city: "Bengaluru",
      state: "Karnataka",
      postalCode: "560001",
      deliveryNotes: "Call on arrival",
      items: [{ product, quantity: 2 }],
    });

    expect(order).toMatchObject({
      customer_name: "Test Customer",
      customer_email: "customer@example.com",
      customer_phone: "98765 43210",
      address_line1: "12 Test Street",
      city: "Bengaluru",
      state: "Karnataka",
      postal_code: "560001",
      subtotal: product.selling_price * 2,
      status: "pending_review",
      payment_status: "not_configured",
    });
    expect(order.items).toHaveLength(1);
    expect(getDemoOrders()).toEqual([order]);
    expect(getPendingDemoOrders()).toEqual([{ id: order.id, order_number: order.order_number }]);
  });

  it("rejects empty carts without saving an order", () => {
    expect(() =>
      createDemoOrder({
        customerName: "Test Customer",
        customerEmail: "customer@example.com",
        customerPhone: "98765 43210",
        addressLine1: "12 Test Street",
        addressLine2: "",
        city: "Bengaluru",
        state: "Karnataka",
        postalCode: "560001",
        deliveryNotes: "",
        items: [],
      }),
    ).toThrow("between 1 and 30 products");
    expect(getDemoOrders()).toEqual([]);
  });
});
