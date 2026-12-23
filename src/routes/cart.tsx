import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStoreState } from "@/lib/store-state";
import { formatINR } from "@/lib/format";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Shopping Cart – GAJANANA" },
      { name: "description", content: "Review items in your GAJANANA shopping cart." },
      { property: "og:title", content: "Shopping Cart – GAJANANA" },
      { property: "og:description", content: "Review quantities, savings, and order subtotal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { cart, updateCartQty, removeFromCart } = useStoreState();

  const mrpTotal = cart.reduce((sum, i) => sum + i.product.mrp * i.quantity, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.product.selling_price * i.quantity, 0);
  const savings = Math.max(0, mrpTotal - subtotal);

  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold text-primary sm:text-4xl">Shopping Cart</h1>

      {cart.length === 0 ? (
        <div className="mt-6 rounded-lg border border-border bg-surface-subtle p-10 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-3 text-base font-medium text-primary">Your cart is empty</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add watches, sunglasses, kitchenware, or bags to get started.
          </p>
          <Link
            to="/"
            className="mt-5 inline-block rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {cart.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex gap-3 rounded-lg border border-border bg-card p-3 sm:p-4"
              >
                <Link
                  to="/p/$slug"
                  params={{ slug: product.slug }}
                  className="h-24 w-20 shrink-0 overflow-hidden rounded bg-surface-subtle"
                >
                  <img
                    src={product.images[0]?.image_url ?? "/images/watch-classic.jpg"}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div className="flex flex-1 flex-col">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {product.brand.name}
                  </p>
                  <Link
                    to="/p/$slug"
                    params={{ slug: product.slug }}
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    {product.name}
                  </Link>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-base font-bold text-primary">
                      {formatINR(product.selling_price)}
                    </span>
                    {product.mrp > product.selling_price && (
                      <span className="text-xs text-muted-foreground line-through">
                        {formatINR(product.mrp)}
                      </span>
                    )}
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <div className="inline-flex items-center rounded border border-border">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQty(product.id, quantity - 1)}
                        className="flex h-8 w-8 items-center justify-center text-primary hover:bg-secondary"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold">{quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateCartQty(product.id, quantity + 1)}
                        className="flex h-8 w-8 items-center justify-center text-primary hover:bg-secondary"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit rounded-lg border border-border bg-surface-subtle p-5">
            <h2 className="font-sans text-sm font-bold uppercase tracking-wider text-primary">
              Order Summary
            </h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">MRP Total</dt>
                <dd>{formatINR(mrpTotal)}</dd>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-primary">
                  <dt>Discount Savings</dt>
                  <dd>-{formatINR(savings)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-primary">
                <dt>Subtotal</dt>
                <dd>{formatINR(subtotal)}</dd>
              </div>
            </dl>
            <Link
              to="/checkout"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Continue to checkout <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">
              Payment is not collected at checkout. The store will review your order and delivery
              details.
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}
