export const ORDER_STATUSES: Record<string, string> = {
  pending_review: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const paymentLabel = (o: { payment_method?: string; payment_status: string }) =>
  `${o.payment_method === "online" ? "Online (demo)" : "Cash on Delivery"} · ${o.payment_status}`;
