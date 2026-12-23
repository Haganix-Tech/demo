import { useState } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { adminOrdersOptions } from "@/lib/admin-query";
import { supabase } from "@/integrations/supabase/client";
import { ORDER_STATUSES, paymentLabel } from "@/lib/order-status";
import { toast } from "sonner";
import { formatINR } from "@/lib/format";

function formatOrderDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

export function AdminOrders() {
  const { data: orders } = useSuspenseQuery(adminOrdersOptions);
  const [query, setQuery] = useState("");
  const queryClient = useQueryClient();
  async function updateStatus(id: string, status: string) {
    const { error } = await (supabase as any).rpc("admin_set_order_status", { _order_id: id, _status: status });
    if (error) toast.error(error.message);
    else await queryClient.invalidateQueries({ queryKey: ["admin"] });
  }
  const normalizedQuery = query.trim().toLowerCase();
  const filteredOrders = orders.filter((order) =>
    `${order.order_number} ${order.customer_name} ${order.customer_email} ${order.customer_phone}`
      .toLowerCase()
      .includes(normalizedQuery),
  );

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-sans text-lg font-semibold">Customer orders</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Latest {orders.length} orders · demo payments only
          </p>
        </div>
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            aria-label="Search orders"
            placeholder="Search order, name, email or phone"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="bg-card pl-9"
          />
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <p className="border-y border-border py-12 text-center text-sm text-muted-foreground">
          {orders.length === 0
            ? "No customer orders have been placed yet."
            : "No orders match your search."}
        </p>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <article
              key={order.id}
              className="rounded-lg border border-border bg-card p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <h3 className="font-semibold text-primary">{order.order_number}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatOrderDate(order.created_at)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <select aria-label={`Status of ${order.order_number}`} value={order.status} onChange={(e) => void updateStatus(order.id, e.target.value)} className="rounded-md border border-input bg-background px-2 py-1">
                    {Object.entries(ORDER_STATUSES).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <span className="rounded-full bg-secondary px-3 py-1 font-semibold text-secondary-foreground">
                    {paymentLabel(order)}
                  </span>
                </div>
              </div>

              <div className="grid gap-5 py-4 md:grid-cols-2">
                <section>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Customer
                  </h4>
                  <p className="mt-2 text-sm font-medium">{order.customer_name}</p>
                  <p className="mt-1 break-all text-sm text-muted-foreground">
                    {order.customer_email}
                  </p>
                  <a
                    href={`tel:${order.customer_phone}`}
                    className="mt-1 inline-block text-sm text-primary hover:underline"
                  >
                    {order.customer_phone}
                  </a>
                </section>
                <section>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Delivery address
                  </h4>
                  <address className="mt-2 whitespace-pre-line text-sm not-italic leading-relaxed">
                    {[
                      order.address_line1,
                      order.address_line2,
                      `${order.city}, ${order.state} ${order.postal_code}`,
                    ]
                      .filter(Boolean)
                      .join("\n")}
                  </address>
                  {order.delivery_notes && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Delivery note: {order.delivery_notes}
                    </p>
                  )}
                </section>
              </div>

              <div className="border-t border-border pt-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Items
                </h4>
                <ul className="mt-2 divide-y divide-border">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2 text-sm"
                    >
                      <span>
                        {item.product_name_snapshot}{" "}
                        <span className="text-muted-foreground">× {item.quantity}</span>
                        <span className="ml-2 text-xs text-muted-foreground">
                          SKU {item.sku_snapshot}
                        </span>
                      </span>
                      <span className="font-medium">
                        {formatINR(item.unit_price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <dl className="ml-auto mt-3 max-w-xs space-y-1 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">MRP total</dt>
                    <dd>{formatINR(order.mrp_total)}</dd>
                  </div>
                  {order.savings_total > 0 && (
                    <div className="flex justify-between text-primary">
                      <dt>Discount savings</dt>
                      <dd>-{formatINR(order.savings_total)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-border pt-2 font-semibold text-primary">
                    <dt>Order value</dt>
                    <dd>{formatINR(order.subtotal)}</dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
