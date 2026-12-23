import { queryOptions } from "@tanstack/react-query";
import { getAdminOverview } from "@/lib/admin.functions";
import { getAdminOrders, getPendingAdminOrders } from "@/lib/orders.functions";
import { getDemoOrders, getPendingDemoOrders } from "@/lib/demo-orders";
import { usesLocalAdminWorkspace } from "@/lib/admin-session";

type AdminOverview = Awaited<ReturnType<typeof getAdminOverview>>;

const demoAdminOverview: AdminOverview = {
  email: "Admin (local demo)",
  isOwner: true,
  products: [],
  customers: [],
};

export const adminOverviewOptions = queryOptions({
  queryKey: ["admin", "overview"],
  queryFn: () => (usesLocalAdminWorkspace() ? demoAdminOverview : getAdminOverview()),
  staleTime: 0,
  retry: false,
});

export const adminOrdersOptions = queryOptions({
  queryKey: ["admin", "orders"],
  queryFn: () => (usesLocalAdminWorkspace() ? getDemoOrders() : getAdminOrders()),
  staleTime: 0,
  retry: false,
});

export const pendingAdminOrdersOptions = queryOptions({
  queryKey: ["admin", "pending-orders"],
  queryFn: () => (usesLocalAdminWorkspace() ? getPendingDemoOrders() : getPendingAdminOrders()),
  staleTime: 0,
  retry: false,
});
