import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { checkoutOrderSchema } from "@/lib/order-input";

export const placeCustomerOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => {
    const parsed = checkoutOrderSchema.safeParse(input);
    if (!parsed.success) {
      throw new Error(parsed.error.issues[0]?.message ?? "Check your order details and try again.");
    }
    return parsed.data;
  })
  .handler(async ({ data, context }) => {
    const { data: result, error } = await (context.supabase as any).rpc("place_demo_order", {
      _payment_method: data.paymentMethod,
      _payment_success: data.paymentSuccess,
      _items: data.items.map(({ productId, quantity }) => ({
        product_id: productId,
        quantity,
      })),
      _customer_name: data.customerName,
      _customer_email: data.customerEmail,
      _customer_phone: data.customerPhone,
      _address_line1: data.addressLine1,
      _address_line2: data.addressLine2,
      _city: data.city,
      _state: data.state,
      _postal_code: data.postalCode,
      _delivery_notes: data.deliveryNotes,
    });

    if (error) throw new Error(error.message);
    const order = result[0];
    if (!order) throw new Error("The order could not be saved. Please try again.");
    return order;
  });

export const getAdminOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requireAdmin } = await import("./admin-access.server");
    await requireAdmin(context.supabase, context.userId);

    const { data: orders, error: ordersError } = await context.supabase
      .from("orders")
      .select(
        "id, order_number, user_id, customer_name, customer_email, customer_phone, address_line1, address_line2, city, state, postal_code, delivery_notes, mrp_total, savings_total, subtotal, status, payment_status, payment_method, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(100);

    if (ordersError) throw new Error("Customer orders could not be loaded. Please try again.");
    if (!orders.length) return [];

    const { data: items, error: itemsError } = await context.supabase
      .from("order_items")
      .select("id, order_id, sku_snapshot, product_name_snapshot, quantity, unit_price, mrp")
      .in(
        "order_id",
        orders.map((order) => order.id),
      );

    if (itemsError) throw new Error("Order items could not be loaded. Please try again.");
    return orders.map((order) => ({
      ...order,
      items: (items ?? []).filter((item) => item.order_id === order.id),
    }));
  });

export const getPendingAdminOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requireAdmin } = await import("./admin-access.server");
    await requireAdmin(context.supabase, context.userId);

    const { data, error } = await context.supabase
      .from("orders")
      .select("id, order_number")
      .eq("status", "pending_review")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) throw new Error("Order notifications could not be loaded. Please try again.");
    return data ?? [];
  });
