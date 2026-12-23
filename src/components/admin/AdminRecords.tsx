import { useState } from "react";
import { Package, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { formatINR } from "@/lib/format";
import type { getAdminOverview } from "@/lib/admin.functions";

type Overview = Awaited<ReturnType<typeof getAdminOverview>>;

export function AdminProductRecords({
  products,
  inventory = false,
}: {
  products: Overview["products"];
  inventory?: boolean;
}) {
  const [query, setQuery] = useState("");
  const filtered = products.filter((product) =>
    `${product.name} ${product.sku}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <section>
      <div className="relative mb-5 max-w-sm">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          aria-label="Filter catalogue"
          placeholder="Search by product or SKU"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="bg-card pl-9"
        />
      </div>
      <div className="overflow-x-auto border-y border-border bg-card">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-secondary text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Product / SKU</th>
              <th className="px-4 py-3 font-medium">{inventory ? "Stock units" : "Price"}</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Catalogue type</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((product) => (
              <tr key={product.id}>
                <td className="px-4 py-4">
                  <p className="font-medium">{product.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{product.sku}</p>
                </td>
                <td className="px-4 py-4 font-medium">
                  {inventory ? product.stock_quantity : formatINR(product.selling_price)}
                </td>
                <td className="px-4 py-4">
                  {inventory
                    ? product.stock_quantity > 0
                      ? "In stock"
                      : "Out of stock"
                    : product.is_active
                      ? "Active"
                      : "Inactive"}
                </td>
                <td className="px-4 py-4">
                  <span
                    className={`rounded px-2 py-1 text-xs ${product.is_sample ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}
                  >
                    {product.is_sample ? "Sample" : "Live"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No products match your search.
        </p>
      )}
      {products.some((product) => product.is_sample) && (
        <p className="mt-4 text-xs text-muted-foreground">
          Sample catalogue items are not verified sellable inventory.
        </p>
      )}
    </section>
  );
}

export function AdminCustomerRecords({ customers }: { customers: Overview["customers"] }) {
  return (
    <div className="overflow-x-auto border-y border-border bg-card">
      <table className="w-full min-w-[500px] text-left text-sm">
        <thead className="bg-secondary text-xs text-muted-foreground">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Mobile</th>
            <th className="px-4 py-3">Registered</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {customers.map((customer) => (
            <tr key={customer.id}>
              <td className="px-4 py-4">{customer.full_name || "Name not added"}</td>
              <td className="px-4 py-4">{customer.phone || "Not provided"}</td>
              <td className="px-4 py-4">
                {new Intl.DateTimeFormat("en-IN", {
                  dateStyle: "medium",
                  timeZone: "Asia/Kolkata",
                }).format(new Date(customer.created_at))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {customers.length === 0 && (
        <p className="p-8 text-center text-sm text-muted-foreground">No customer profiles yet.</p>
      )}
    </div>
  );
}

export function AdminUnavailable({ title, detail }: { title: string; detail: string }) {
  return (
    <section className="border-y border-border py-14 text-center">
      <Package className="mx-auto h-9 w-9 text-muted-foreground" />
      <h2 className="mt-4 font-sans text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {detail}
      </p>
    </section>
  );
}
