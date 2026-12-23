import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { adminOrdersOptions, adminOverviewOptions } from "@/lib/admin-query";
import { adminMeta, findAdminSection } from "@/lib/admin-sections";
import {
  AdminCustomerRecords,
  AdminProductRecords,
  AdminUnavailable,
} from "@/components/admin/AdminRecords";
import { AdminOrders } from "@/components/admin/AdminOrders";

export const Route = createFileRoute("/_authenticated/admin/$section")({
  loader: async ({ context, params }) => {
    const section = findAdminSection(params.section);
    if (!section) throw notFound();
    await context.queryClient.ensureQueryData(adminOverviewOptions);
    if (section.slug === "orders") {
      await context.queryClient.ensureQueryData(adminOrdersOptions);
    }
    return section;
  },
  head: ({ loaderData }) => ({
    meta: adminMeta(
      loaderData?.title ?? "Unavailable",
      loaderData?.description ?? "GAJANANA administration page unavailable.",
    ),
  }),
  component: AdminSectionPage,
});

function AdminSectionPage() {
  const section = Route.useLoaderData();
  const { data } = useSuspenseQuery(adminOverviewOptions);
  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
        Store operations
      </p>
      <h1 className="mt-2 font-sans text-3xl font-bold text-primary">{section.title}</h1>
      <div className="mt-7">
        {section.slug === "products" && <AdminProductRecords products={data.products} />}
        {section.slug === "inventory" && <AdminProductRecords products={data.products} inventory />}
        {section.slug === "customers" && <AdminCustomerRecords customers={data.customers} />}
        {section.slug === "orders" && <AdminOrders />}
        {section.slug === "payments" && (
          <AdminUnavailable
            title="Payment setup required"
            detail="Razorpay / UPI is not connected. Collections, refunds and settlement records are not available yet."
          />
        )}
        {section.slug === "delivery" && (
          <AdminUnavailable
            title="Delivery setup required"
            detail="Bengaluru serviceable PIN codes and delivery assignments have not been configured. No deliveries are scheduled."
          />
        )}
        {section.slug === "offers" && (
          <AdminUnavailable
            title="No configured offers"
            detail="No approved offer records are connected. Sample advertisements are not customer discounts."
          />
        )}
        {section.slug === "reports" && (
          <section>
            <h2 className="font-sans text-lg font-semibold">Catalogue report</h2>
            <dl className="mt-4 divide-y divide-border border-y border-border text-sm">
              {[
                ["Total products", data.products.length],
                ["Live products", data.products.filter((p) => !p.is_sample).length],
                ["Sample products", data.products.filter((p) => p.is_sample).length],
                ["Active listings", data.products.filter((p) => p.is_active).length],
                [
                  "Live out-of-stock products",
                  data.products.filter((p) => !p.is_sample && p.stock_quantity === 0).length,
                ],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 py-4">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-sm text-muted-foreground">
              Sales and payment reports are unavailable until checkout and payment recording are
              connected.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
