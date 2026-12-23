import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, ShoppingBag } from "lucide-react";
import type { ProductDTO } from "@/lib/catalog.functions";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { useStoreState } from "@/lib/store-state";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStoreState();
  const navigate = useNavigate();
  const wishlisted = isWishlisted(product.id);
  const discount = getDiscountPercent(product.mrp, product.selling_price);
  const primaryImage = product.images[0]?.image_url ?? "/images/watch-classic.jpg";
  const inStock = product.stock_quantity > 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-subtle">
        <Link to="/p/$slug" params={{ slug: product.slug }} className="block h-full w-full">
          <img
            src={primaryImage}
            alt={product.images[0]?.alt_text || product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={
            wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`
          }
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-card/90 text-primary shadow-sm transition-colors hover:bg-card"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-destructive text-destructive" : ""}`} />
        </button>
        {discount > 0 && (
          <span className="absolute left-2 top-2 rounded bg-primary px-1.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
            {discount}% OFF
          </span>
        )}
        {product.is_sample && (
          <span className="absolute bottom-2 left-2 rounded bg-card/90 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Sample
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3">
        <Link
          to="/brand/$brand"
          params={{ brand: product.brand.slug }}
          className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary"
        >
          {product.brand.name}
        </Link>
        <Link
          to="/p/$slug"
          params={{ slug: product.slug }}
          className="mt-1 line-clamp-2 text-sm font-medium leading-snug text-foreground hover:text-primary"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
          <span className="text-base font-bold text-primary">
            {formatINR(product.selling_price)}
          </span>
          {discount > 0 && (
            <span className="text-xs text-muted-foreground line-through">
              {formatINR(product.mrp)}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={!inStock}
          onClick={() => addToCart(product, 1)}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-navy-deep disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          {inStock ? "Add to Cart" : "Out of Stock"}
        </button>
        <button
          type="button"
          disabled={!inStock}
          onClick={() => {
            addToCart(product, 1);
            void navigate({ to: "/checkout" });
          }}
          className="mt-2 flex w-full items-center justify-center rounded-md bg-gold px-3 py-2 text-xs font-bold text-gold-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Buy Now
        </button>
      </div>
    </article>
  );
}
