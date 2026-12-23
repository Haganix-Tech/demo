import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Boxes, Package, Users, ShieldCheck } from "lucide-react";
import { adminOverviewOptions } from "@/lib/admin-query";
import { adminMeta, adminSections } from "@/lib/admin-sections";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/dashboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminOverviewOptions),
  head: () => ({
    meta: adminMeta(
      "Dashboard",
      "Secure GAJANANA store administration, catalogue and inventory overview.",
    ),
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data } = useSuspenseQuery(adminOverviewOptions);
  const stats = [
    {
      title: "Catalogue products",
      value: data.products.length,
      icon: Package,
      note: `${data.products.filter((p) => p.is_sample).length} sample items`,
    },
    {
      title: "Registered profiles",
      value: data.customers.length,
      icon: Users,
      note: "Saved account profiles",
    },
    {
      title: "Live inventory units",
      value: data.products
        .filter((p) => !p.is_sample)
        .reduce((total, p) => total + p.stock_quantity, 0),
      icon: Boxes,
      note: "Sample stock excluded",
    },
  ];
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Store overview
          </p>
          <h1 className="mt-2 font-sans text-3xl font-bold text-primary">Dashboard</h1>
          <p className="mt-2 break-all text-sm text-muted-foreground">{data.email}</p>
        </div>
        <span className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium">
          <ShieldCheck className="h-4 w-4 text-primary" />
          {data.isOwner ? "Primary owner" : "Secondary administrator"}
        </span>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <article key={stat.title} className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">{stat.title}</p>
              <stat.icon className="h-5 w-5 text-primary" />
            </div>
            <p className="mt-4 text-3xl font-semibold">{stat.value}</p>
            <p className="mt-2 text-xs text-muted-foreground">{stat.note}</p>
          </article>
        ))}
      </div>
      <section className="mt-9">
        <h2 className="font-sans text-lg font-semibold">Store operations</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {adminSections.map((section) => (
            <Button
              asChild
              variant="outline"
              key={section.slug}
              className="h-auto justify-between bg-card px-4 py-5"
            >
              <Link to="/admin/$section" params={{ section: section.slug }}>
                {section.title}
                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            </Button>
          ))}
        </div>
      </section>
      <section className="mt-9 border-t border-border pt-6">
        <h2 className="font-sans text-lg font-semibold">Operational readiness</h2>
        <dl className="mt-4 divide-y divide-border text-sm">
          {[
            ["Catalogue & profiles", "Connected"],
            ["Orders", "Pending orders connected"],
            ["Razorpay / UPI", "Not connected — no payment collected"],
            ["Delivery PIN codes", "Admin review before confirmation"],
            ["Offers", "Not configured"],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-wrap justify-between gap-2 py-3">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
