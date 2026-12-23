import * as React from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import {
  Building2,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { getProductBySlug } from "@/lib/catalog.functions";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { useStoreState } from "@/lib/store-state";
import { ProductCard } from "@/components/ProductCard";

const productQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["product", slug],
    queryFn: () => getProductBySlug({ data: { slug } }),
    staleTime: 60_000,
  });

export const Route = createFileRoute("/p/$slug")({
  loader: async ({ params, context }) => {
    const data = await context.queryClient.ensureQueryData(productQueryOptions(params.slug));
    if (!data.product) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const p = loaderData?.product;
    const title = p ? `${p.name} – GAJANANA` : "Product – GAJANANA";
    const desc = p
      ? `${p.brand.name} ${p.name} at ${formatINR(p.selling_price)}. ${p.description}`
      : "Product details at GAJANANA.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-xl px-4 py-16 text-center" role="alert">
      <h1 className="text-2xl font-bold text-primary">Unable to load product</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : String(error)}
      </p>
    </div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-primary">Product not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This item may have been removed or is unavailable.
      </p>
    </div>
  ),
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(productQueryOptions(slug));
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isWishlisted } = useStoreState();
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [qty, setQty] = React.useState(1);
  const galleryRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setActiveIndex(0);
    setQty(1);
  }, [slug]);

  const product = data.product;
  if (!product) return null;

  const images =
    product.images.length > 0
      ? product.images
      : [
          {
            id: "fallback",
            image_url: "/images/watch-classic.jpg",
            alt_text: product.name,
            display_order: 1,
          },
        ];
  const discount = getDiscountPercent(product.mrp, product.selling_price);
  const inStock = product.stock_quantity > 0;
  const wishlisted = isWishlisted(product.id);
  const specEntries = Object.entries(product.specifications);

  function selectImage(idx: number) {
    setActiveIndex(idx);
    const el = galleryRef.current;
    if (el) el.scrollTo({ left: idx * el.clientWidth, behavior: "smooth" });
  }

  function handleBuyNow() {
    if (!product) return;
    addToCart(product, qty);
    void navigate({ to: "/checkout" });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-28 sm:py-8 md:pb-12">
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link to="/" className="hover:text-primary">
          Home
        </Link>
        <span>/</span>
        <Link
          to="/c/$category"
          params={{ category: product.category.slug }}
          className="hover:text-primary"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <Link
          to="/brand/$brand"
          params={{ brand: product.brand.slug }}
          className="hover:text-primary"
        >
          {product.brand.name}
        </Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Swipeable image gallery */}
        <div>
          <div
            ref={galleryRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              if (el.clientWidth > 0) setActiveIndex(Math.round(el.scrollLeft / el.clientWidth));
            }}
            className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-lg border border-border bg-surface-subtle"
          >
            {images.map((img) => (
              <div key={img.id} className="w-full shrink-0 snap-center">
                <img
                  src={img.image_url}
                  alt={img.alt_text || product.name}
                  className="aspect-square w-full object-cover"
                />
              </div>
            ))}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => selectImage(idx)}
                  className={`h-16 w-16 overflow-hidden rounded-md border-2 ${
                    activeIndex === idx ? "border-primary" : "border-border opacity-75"
                  }`}
                >
                  <img
                    src={img.image_url}
                    alt={img.alt_text || product.name}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product details */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <Link
              to="/brand/$brand"
              params={{ brand: product.brand.slug }}
              className="text-xs font-bold uppercase tracking-widest text-gold-foreground bg-accent px-2.5 py-1 rounded"
            >
              {product.brand.name}
            </Link>
            {product.is_sample && (
              <span className="rounded border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                Sample Listing
              </span>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-bold leading-tight text-primary sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">SKU: {product.sku}</p>

          <div className="mt-4 flex flex-wrap items-baseline gap-2.5 border-y border-border py-4">
            <span className="text-3xl font-bold text-primary">
              {formatINR(product.selling_price)}
            </span>
            {discount > 0 && (
              <>
                <span className="text-base text-muted-foreground line-through">
                  {formatINR(product.mrp)}
                </span>
                <span className="rounded bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                  {discount}% OFF
                </span>
              </>
            )}
            <span className="w-full text-xs text-muted-foreground">Inclusive of all taxes</span>
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm">
            <CheckCircle2 className={`h-4 w-4 ${inStock ? "text-primary" : "text-destructive"}`} />
            <span className="font-medium">
              {inStock
                ? `In Stock (${product.stock_quantity} available)`
                : "Currently Out of Stock"}
            </span>
          </div>

          {/* Quantity & Actions */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-md border border-border bg-card">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-10 w-10 items-center justify-center text-primary hover:bg-secondary"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(product.stock_quantity || 1, q + 1))}
                className="flex h-10 w-10 items-center justify-center text-primary hover:bg-secondary"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={() => addToCart(product, qty)}
              className="hidden flex-1 items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-navy-deep disabled:opacity-50 md:inline-flex"
            >
              <ShoppingBag className="h-4 w-4" /> Add to Cart
            </button>
            <button
              type="button"
              disabled={!inStock}
              onClick={handleBuyNow}
              className="hidden flex-1 items-center justify-center rounded-md bg-gold px-5 py-3 text-sm font-bold text-gold-foreground hover:opacity-90 disabled:opacity-50 md:inline-flex"
            >
              Buy Now
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
              className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-card text-primary hover:bg-secondary"
            >
              <Heart
                className={`h-5 w-5 ${wishlisted ? "fill-destructive text-destructive" : ""}`}
              />
            </button>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-primary">
                Description
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            </div>

            {specEntries.length > 0 && (
              <div>
                <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-primary">
                  Specifications
                </h2>
                <dl className="mt-2 divide-y divide-border rounded-lg border border-border bg-surface-subtle text-sm">
                  {specEntries.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-2 px-3 py-2">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="font-medium text-foreground">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-card p-3 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-primary">
                  <ShieldCheck className="h-4 w-4" /> Warranty
                </div>
                <p className="mt-1 text-muted-foreground">{product.warranty_info}</p>
              </div>
              <div className="rounded-lg border border-border bg-card p-3 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-primary">
                  <Building2 className="h-4 w-4" /> Sold & Billed By
                </div>
                <p className="mt-1 text-muted-foreground">{product.entity.name} (Gajanana Group)</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {data.sameBrand.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-primary">More from {product.brand.name}</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {data.sameBrand.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {data.related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-primary">Related in {product.category.name}</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {data.related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky mobile Add to Cart bar */}
      <div className="fixed bottom-14 left-0 right-0 z-40 flex items-center gap-2 border-t border-border bg-card px-4 py-2.5 shadow-lg md:hidden">
        <button
          type="button"
          disabled={!inStock}
          onClick={() => addToCart(product, qty)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-primary py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          <ShoppingBag className="h-4 w-4" /> Add to Cart
        </button>
        <button
          type="button"
          disabled={!inStock}
          onClick={handleBuyNow}
          className="flex flex-1 items-center justify-center rounded-md bg-gold py-3 text-sm font-bold text-gold-foreground disabled:opacity-50"
        >
          Buy Now
        </button>
      </div>
    </div>
  );
}
