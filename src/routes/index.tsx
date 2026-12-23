import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, ShieldCheck, Truck, CreditCard } from "lucide-react";
import { getHomeData } from "@/lib/catalog.functions";
import { ProductCard } from "@/components/ProductCard";
import { CompanyAdvertisements } from "@/components/CompanyAdvertisements";
import { getDiscountPercent } from "@/lib/format";
import { isAdminDemoMode } from "@/lib/admin-demo-mode";

const homeQueryOptions = queryOptions({
  queryKey: ["home-data"],
  queryFn: () => getHomeData(),
  staleTime: 60_000,
});

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(homeQueryOptions),
  head: ({ loaderData }) => ({
    meta: [
      { title: "GAJANANA – A World of Trusted Brands" },
      {
        name: "description",
        content:
          "Discover genuine watches, sunglasses, Prestige kitchenware, and Wildcraft travel bags stocked directly by Gajanana Group.",
      },
      { property: "og:title", content: "GAJANANA – A World of Trusted Brands" },
      {
        property: "og:description",
        content:
          "Shop watches, sunglasses, kitchen essentials and travel accessories from brands you trust.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "GAJANANA" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "GAJANANA – A World of Trusted Brands" },
      {
        name: "twitter:description",
        content:
          "Shop watches, sunglasses, kitchen essentials and travel accessories from brands you trust.",
      },
      ...(loaderData?.banners
        .find((banner) => banner.placement === "hero")
        ?.image_url.startsWith("https://")
        ? [
            {
              property: "og:image",
              content:
                loaderData.banners.find((banner) => banner.placement === "hero")?.image_url ?? "",
            },
            {
              name: "twitter:image",
              content:
                loaderData.banners.find((banner) => banner.placement === "hero")?.image_url ?? "",
            },
          ]
        : []),
    ],
  }),
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-xl px-4 py-16 text-center" role="alert">
      <h1 className="text-2xl font-bold text-primary">Unable to load the store</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : String(error)}
      </p>
    </div>
  ),
  notFoundComponent: () => <div className="p-10 text-center">Storefront not found.</div>,
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(homeQueryOptions);
  const { categories, brands, banners, products } = data;

  const heroBanner = banners.find((b) => b.placement === "hero");
  const companyBanners = banners.filter((b) => b.placement === "company_ad");
  const advertisementBanners =
    companyBanners.length > 0 ? companyBanners : banners.filter((b) => b.placement === "promo");
  const bestSellers = products.filter((p) => p.is_bestseller).slice(0, 4);
  const trending = products.filter((p) => p.is_trending).slice(0, 4);
  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 4);
  const specialOffers = products
    .filter((p) => getDiscountPercent(p.mrp, p.selling_price) >= 15)
    .slice(0, 4);

  return (
    <div>
      {isAdminDemoMode && (
        <p
          role="note"
          className="border-b border-primary/20 bg-accent px-4 py-3 text-center text-sm text-primary"
        >
          Local order demo: use sample products and test details only. Orders appear in Admin →
          Orders in this browser.
        </p>
      )}
      {/* Mobile category quick strip */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-border bg-card px-4 py-2.5 md:hidden">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to="/c/$category"
            params={{ category: cat.slug }}
            className="shrink-0 rounded-full border border-border bg-surface-subtle px-3.5 py-1.5 text-xs font-semibold text-primary"
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-navy-deep text-primary-foreground">
        <img
          src={heroBanner?.image_url ?? "/images/hero-gajanana.jpg"}
          alt="Curated watches, sunglasses, cookware and bags at GAJANANA"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45 sm:opacity-55"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:py-20 lg:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Gajanana Group · Own-Inventory Store
          </p>
          <h1 className="mt-3 max-w-xl text-4xl font-bold leading-tight sm:text-6xl">
            {heroBanner?.title ?? "Discover Your Favourite Brands"}
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-primary-foreground/90 sm:text-base">
            {heroBanner?.subtitle ??
              "Shop watches, sunglasses, kitchen essentials and travel accessories from brands you trust."}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/c/$category"
              params={{ category: "watches" }}
              className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-3 text-sm font-bold tracking-wider text-gold-foreground transition-opacity hover:opacity-90"
            >
              {heroBanner?.cta_label ?? "SHOP NOW"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/categories"
              className="inline-flex items-center rounded-md border border-primary-foreground/35 px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10"
            >
              Browse All Brands
            </Link>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold text-primary sm:text-3xl">Shop by Category</h2>
          <Link
            to="/categories"
            className="text-xs font-semibold uppercase tracking-wider text-primary hover:underline"
          >
            View All
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to="/c/$category"
              params={{ category: cat.slug }}
              className="group relative overflow-hidden rounded-lg border border-border bg-card"
            >
              <div className="aspect-[4/3] overflow-hidden bg-surface-subtle">
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-3">
                <p className="font-display text-lg font-bold text-primary">{cat.name}</p>
                <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                  {cat.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Shop by Brand */}
      <section className="bg-surface-subtle py-10">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-bold text-primary sm:text-3xl">Shop by Brand</h2>
          <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-9">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                to="/brand/$brand"
                params={{ brand: brand.slug }}
                className="flex min-h-16 items-center justify-center rounded-lg border border-border bg-card px-3 py-3 text-center font-display text-base font-bold tracking-wide text-primary transition-colors hover:border-gold hover:bg-accent"
              >
                {brand.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <CompanyAdvertisements banners={advertisementBanners} />

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold text-primary sm:text-3xl">Best Sellers</h2>
          <Link
            to="/c/$category"
            params={{ category: "watches" }}
            className="text-xs font-semibold uppercase tracking-wider text-primary hover:underline"
          >
            Explore
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Trending Products */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <h2 className="text-2xl font-bold text-primary sm:text-3xl">Trending Now</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {trending.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="bg-surface-subtle py-10">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-bold text-primary sm:text-3xl">New Arrivals</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Special Offers */}
      {specialOffers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10">
          <h2 className="text-2xl font-bold text-primary sm:text-3xl">Special Offers</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {specialOffers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Customer Trust Section */}
      <section className="border-t border-border bg-card py-10">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-bold text-primary sm:text-3xl">Why Shop with GAJANANA</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: "100% Genuine Stock",
                desc: "Own-inventory retail by Gajanana Group — never third-party marketplace listings.",
              },
              {
                icon: CheckCircle2,
                title: "Official GST Billing",
                desc: "Billed directly by Sri Gajanana Times, Enterprises, or Associates.",
              },
              {
                icon: Truck,
                title: "Bengaluru Own Delivery",
                desc: "Handled by our own delivery team across serviceable Bengaluru PIN codes.",
              },
              {
                icon: CreditCard,
                title: "Secure Online Payments",
                desc: "UPI, debit & credit cards, and net banking. No Cash on Delivery.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-lg border border-border bg-surface-subtle p-4"
                >
                  <Icon className="h-6 w-6 text-primary" />
                  <p className="mt-3 text-sm font-semibold text-primary">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-6 text-xs text-muted-foreground">
            Note: Starter listings marked “Sample” are placeholder SKUs for previewing the catalogue
            and can be replaced with your live inventory.
          </p>
        </div>
      </section>
    </div>
  );
}
