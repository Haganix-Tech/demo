import * as React from "react";
import { SlidersHorizontal, X } from "lucide-react";
import type { ProductDTO } from "@/lib/catalog.functions";
import { getDiscountPercent } from "@/lib/format";
import { ProductCard } from "./ProductCard";

type SortKey = "popularity" | "price_asc" | "price_desc" | "newest";

interface CatalogBrowserProps {
  title: string;
  subtitle?: string;
  products: ProductDTO[];
  hideBrandFilter?: boolean;
}

export function CatalogBrowser({
  title,
  subtitle,
  products,
  hideBrandFilter = false,
}: CatalogBrowserProps) {
  const [selectedBrands, setSelectedBrands] = React.useState<string[]>([]);
  const [maxPrice, setMaxPrice] = React.useState<number>(20000);
  const [minDiscount, setMinDiscount] = React.useState<number>(0);
  const [inStockOnly, setInStockOnly] = React.useState<boolean>(false);
  const [sortBy, setSortBy] = React.useState<SortKey>("popularity");
  const [filtersOpen, setFiltersOpen] = React.useState<boolean>(false);

  const availableBrands = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) map.set(p.brand.slug, p.brand.name);
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [products]);

  const filtered = React.useMemo(() => {
    const list = products.filter((p) => {
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand.slug)) return false;
      if (p.selling_price > maxPrice) return false;
      if (getDiscountPercent(p.mrp, p.selling_price) < minDiscount) return false;
      if (inStockOnly && p.stock_quantity <= 0) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price_asc") return a.selling_price - b.selling_price;
      if (sortBy === "price_desc") return b.selling_price - a.selling_price;
      if (sortBy === "newest") return Number(b.is_new_arrival) - Number(a.is_new_arrival);
      const scoreA = (a.is_bestseller ? 2 : 0) + (a.is_trending ? 1 : 0);
      const scoreB = (b.is_bestseller ? 2 : 0) + (b.is_trending ? 1 : 0);
      return scoreB - scoreA;
    });
  }, [products, selectedBrands, maxPrice, minDiscount, inStockOnly, sortBy]);

  function toggleBrand(slug: string) {
    setSelectedBrands((prev) =>
      prev.includes(slug) ? prev.filter((b) => b !== slug) : [...prev, slug],
    );
  }

  function resetFilters() {
    setSelectedBrands([]);
    setMaxPrice(20000);
    setMinDiscount(0);
    setInStockOnly(false);
  }

  const activeFilterCount =
    selectedBrands.length +
    (maxPrice < 20000 ? 1 : 0) +
    (minDiscount > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <div className="border-b border-border pb-4">
        <h1 className="text-3xl font-bold text-primary sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-primary hover:bg-secondary"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </button>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary"
            >
              <X className="h-3.5 w-3.5" /> Clear
            </button>
          )}
          <span className="text-xs text-muted-foreground">{filtered.length} products</span>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          Sort by
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="rounded-md border border-input bg-card px-2.5 py-1.5 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="popularity">Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">New Arrivals</option>
          </select>
        </label>
      </div>

      {filtersOpen && (
        <div className="mt-4 grid gap-4 rounded-lg border border-border bg-surface-subtle p-4 sm:grid-cols-2 lg:grid-cols-4">
          {!hideBrandFilter && availableBrands.length > 1 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Brand</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {availableBrands.map((b) => {
                  const active = selectedBrands.includes(b.slug);
                  return (
                    <button
                      key={b.slug}
                      type="button"
                      onClick={() => toggleBrand(b.slug)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground hover:border-primary"
                      }`}
                    >
                      {b.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Max Price: ₹{maxPrice.toLocaleString("en-IN")}
            </p>
            <input
              type="range"
              min={1500}
              max={20000}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-3 w-full accent-primary"
            />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Discount</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[0, 10, 15].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setMinDiscount(pct)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                    minDiscount === pct
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground"
                  }`}
                >
                  {pct === 0 ? "Any" : `${pct}%+`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-foreground">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              In Stock Only
            </label>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-lg border border-border bg-surface-subtle p-8 text-center">
          <p className="text-base font-medium text-primary">No matching products found.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
