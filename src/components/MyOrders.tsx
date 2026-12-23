import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatINR } from "@/lib/format";
import { ORDER_STATUSES, paymentLabel } from "@/lib/order-status";

export function MyOrders() {
  const { data, error, isLoading } = useQuery({
    queryKey: ["my-orders"],
    queryFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      const { data, error } = await (supabase as any)
        .from("orders")
        .select("*, order_items(*)")
        .eq("user_id", auth.user?.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as any[];
    },
    refetchInterval: 15000,
  });

  return (
    <div className="mt-6 space-y-3">
      <h2 className="font-sans text-lg font-semibold text-primary">My orders</h2>
      {isLoading && <p className="text-sm text-muted-foreground">Loading orders…</p>}
      {error && <p role="alert" className="text-sm text-destructive">Orders could not be loaded.</p>}
      {data?.length === 0 && <p className="text-sm text-muted-foreground">No orders yet.</p>}
      {data?.map((o) => (
        <article key={o.id} className="rounded-lg border border-border bg-card p-4 text-sm">
          <div className="flex flex-wrap justify-between gap-2 font-semibold text-primary">
            <span>{o.order_number}</span>
            <span>{ORDER_STATUSES[o.status] ?? o.status}</span>
          </div>
          <ul className="my-2 text-muted-foreground">
            {o.order_items.map((i: any) => (
              <li key={i.id}>{i.product_name_snapshot} × {i.quantity}</li>
            ))}
          </ul>
          <p>{formatINR(o.subtotal)} · {paymentLabel(o)}</p>
        </article>
      ))}
    </div>
  );
}
