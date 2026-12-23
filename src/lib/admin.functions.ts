import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requireAdmin } = await import("./admin-access.server");
    const user = await requireAdmin(context.supabase, context.userId);
    const [products, customers, owner] = await Promise.all([
      context.supabase
        .from("products")
        .select("id, sku, name, selling_price, stock_quantity, is_active, is_sample")
        .order("name"),
      context.supabase
        .from("profiles")
        .select("id, full_name, phone, created_at")
        .order("created_at", { ascending: false }),
      context.supabase.rpc("has_role", { _user_id: context.userId, _role: "owner" }),
    ]);
    if (products.error || customers.error || owner.error)
      throw new Error("Store records could not be loaded. Please try again.");
    return {
      email: user.email ?? "Administrator",
      isOwner: owner.data === true,
      products: products.data ?? [],
      customers: customers.data ?? [],
    };
  });
