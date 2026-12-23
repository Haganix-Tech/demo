import * as React from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { formatINR } from "@/lib/format";
import { placeCustomerOrder } from "@/lib/orders.functions";
import { useStoreState } from "@/lib/store-state";
import { createDemoOrder } from "@/lib/demo-orders";
import { isAdminDemoMode } from "@/lib/admin-demo-mode";

export const Route = createFileRoute("/_authenticated/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout – GAJANANA" },
      { name: "description", content: "Enter your delivery details to place a GAJANANA order." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { cart, cartHydrated, clearCart } = useStoreState();
  const navigate = useNavigate();
  const placeOrder = useServerFn(placeCustomerOrder);
  const [customerName, setCustomerName] = React.useState("");
  const [customerEmail, setCustomerEmail] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [addressLine1, setAddressLine1] = React.useState("");
  const [addressLine2, setAddressLine2] = React.useState("");
  const [city, setCity] = React.useState("");
  const [state, setState] = React.useState("");
  const [postalCode, setPostalCode] = React.useState("");
  const [deliveryNotes, setDeliveryNotes] = React.useState("");
  const [paymentMethod, setPaymentMethod] = React.useState<"cod" | "online">("cod");
  const [paymentSuccess, setPaymentSuccess] = React.useState(true);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState("");
  const [order, setOrder] = React.useState<{ order_number: string; subtotal: number; note: string } | null>(null);

  React.useEffect(() => {
    let active = true;
    if (isAdminDemoMode) {
      void import("@/lib/customer-demo-auth")
        .then(({ getDemoCustomerEmail }) => {
          if (active) {
            setCustomerEmail((current) => current || getDemoCustomerEmail() || "");
          }
        })
        .catch(() => {
          if (active) {
            setError("Your local demo account could not be loaded. Please sign in again.");
          }
        });
      return () => {
        active = false;
      };
    }
    void supabase.auth
      .getUser()
      .then(({ data, error: userError }) => {
        if (userError) {
          if (active) setError("Your account email could not be loaded. Please enter it below.");
          return;
        }
        if (active && data.user?.email)
          setCustomerEmail((current) => current || data.user.email || "");
      })
      .catch(() => {
        if (active) setError("Your account email could not be loaded. Please enter it below.");
      });
    return () => {
      active = false;
    };
  }, []);

  const subtotal = cart.reduce(
    (total, item) => total + item.product.selling_price * item.quantity,
    0,
  );
  const mrpTotal = cart.reduce((total, item) => total + item.product.mrp * item.quantity, 0);
  const savings = Math.max(0, mrpTotal - subtotal);

  async function submitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      if (isAdminDemoMode) {
        const { getDemoCustomerEmail } = await import("@/lib/customer-demo-auth");
        if (!getDemoCustomerEmail()) {
          await navigate({ to: "/auth", search: { redirect: "/checkout" } });
          return;
        }
      }
      const orderInput = {
        customerName,
        customerEmail,
        customerPhone,
        addressLine1,
        addressLine2,
        city,
        state,
        postalCode,
        deliveryNotes,
        paymentMethod,
        paymentSuccess,
        items: cart.map(({ product, quantity }) => ({ productId: product.id, quantity })),
      };
      const createdOrder = isAdminDemoMode
        ? createDemoOrder({
            ...orderInput,
            items: cart.map(({ product, quantity }) => ({ product, quantity })),
          })
        : await placeOrder({ data: orderInput });
      const failed = paymentMethod === "online" && !paymentSuccess;
      if (!failed) clearCart();
      setOrder({
        order_number: createdOrder.order_number,
        subtotal: createdOrder.subtotal,
        note: failed
          ? "Simulated payment failed. This order was cancelled and your cart is kept, so you can try again."
          : paymentMethod === "cod"
            ? "Cash on Delivery: pay when your order arrives. Payment is pending."
            : "Simulated online payment successful. No real money was charged.",
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Your order could not be saved. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  if (!cartHydrated) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-12">
        <p role="status" className="text-sm text-muted-foreground">
          Loading your cart…
        </p>
      </section>
    );
  }

  if (order) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
        <div className="rounded-xl border border-border bg-card p-6 text-center shadow-sm sm:p-10">
          <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Order confirmation
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-primary">Your order record</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Reference <strong className="text-foreground">{order.order_number}</strong>
          </p>
          <p className="mt-5 rounded-lg bg-surface-subtle p-4 text-left text-sm leading-relaxed text-muted-foreground">
            Order value: {formatINR(order.subtotal)}. {order.note}
          </p>
          <Button asChild className="mt-6">
            <Link to="/account">View my orders</Link>
          </Button>
        </div>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <h1 className="text-2xl font-semibold text-primary">Your cart is empty</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Add items to your cart before checkout.
          </p>
          <Button asChild className="mt-5">
            <Link to="/">Continue shopping</Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Back to cart
      </Link>
      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
          Secure checkout
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-primary sm:text-4xl">Delivery details</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter your contact and address details. The store will review delivery availability before
          confirming your order.
        </p>
        {isAdminDemoMode && (
          <p className="mt-3 rounded-md border border-primary/20 bg-accent p-3 text-sm text-primary">
            Local demo only. Use test details; this order stays in this browser and is not sent to
            the store.
          </p>
        )}
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_360px]">
        <form onSubmit={(event) => void submitOrder(event)} className="space-y-6">
          <section className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <h2 className="font-sans text-lg font-semibold text-primary">Contact information</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="checkout-name">Full name</Label>
                <Input
                  id="checkout-name"
                  autoComplete="name"
                  maxLength={80}
                  required
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  className="mt-2 h-11"
                />
              </div>
              <div>
                <Label htmlFor="checkout-email">Email address</Label>
                <Input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  value={customerEmail}
                  onChange={(event) => setCustomerEmail(event.target.value)}
                  className="mt-2 h-11"
                />
              </div>
              <div>
                <Label htmlFor="checkout-phone">Mobile number</Label>
                <Input
                  id="checkout-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={16}
                  pattern="[0-9]{10}"
                  title="Enter a valid Indian mobile number."
                  required
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(event.target.value)}
                  placeholder="9876543210"
                  className="mt-2 h-11"
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <h2 className="font-sans text-lg font-semibold text-primary">Delivery address</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="checkout-address1">Address line 1</Label>
                <Input
                  id="checkout-address1"
                  autoComplete="address-line1"
                  maxLength={200}
                  required
                  value={addressLine1}
                  onChange={(event) => setAddressLine1(event.target.value)}
                  placeholder="House / flat, street, area"
                  className="mt-2 h-11"
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="checkout-address2">
                  Address line 2{" "}
                  <span className="font-normal text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="checkout-address2"
                  autoComplete="address-line2"
                  maxLength={200}
                  value={addressLine2}
                  onChange={(event) => setAddressLine2(event.target.value)}
                  placeholder="Apartment, landmark, etc."
                  className="mt-2 h-11"
                />
              </div>
              <div>
                <Label htmlFor="checkout-city">City</Label>
                <Input
                  id="checkout-city"
                  autoComplete="address-level2"
                  maxLength={80}
                  required
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  className="mt-2 h-11"
                />
              </div>
              <div>
                <Label htmlFor="checkout-state">State</Label>
                <Input
                  id="checkout-state"
                  autoComplete="address-level1"
                  maxLength={80}
                  required
                  value={state}
                  onChange={(event) => setState(event.target.value)}
                  className="mt-2 h-11"
                />
              </div>
              <div>
                <Label htmlFor="checkout-pin">PIN code</Label>
                <Input
                  id="checkout-pin"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  pattern="[1-9][0-9]{5}"
                  required
                  value={postalCode}
                  onChange={(event) => setPostalCode(event.target.value)}
                  placeholder="6-digit PIN code"
                  className="mt-2 h-11"
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="checkout-notes">
                  Delivery instructions{" "}
                  <span className="font-normal text-muted-foreground">(optional)</span>
                </Label>
                <Textarea
                  id="checkout-notes"
                  maxLength={500}
                  value={deliveryNotes}
                  onChange={(event) => setDeliveryNotes(event.target.value)}
                  placeholder="Add a landmark or delivery note"
                  className="mt-2"
                />
              </div>
            </div>
          </section>

          <fieldset className="space-y-3 rounded-xl border border-border bg-card p-5 text-sm shadow-sm sm:p-6">
            <legend className="sr-only">Payment method</legend>
            <h2 className="font-sans text-lg font-semibold text-primary">Payment method</h2>
            {(["cod", "online"] as const).map((method) => (
              <label key={method} className="flex items-center gap-2">
                <input type="radio" name="payment" checked={paymentMethod === method} onChange={() => setPaymentMethod(method)} />
                {method === "cod" ? "Cash on Delivery" : "Online payment (simulated)"}
              </label>
            ))}
            {paymentMethod === "online" && (
              <select aria-label="Simulated result" value={paymentSuccess ? "ok" : "fail"} onChange={(e) => setPaymentSuccess(e.target.value === "ok")} className="h-11 w-full rounded-md border border-input bg-background px-3">
                <option value="ok">Simulate success</option>
                <option value="fail">Simulate failure</option>
              </select>
            )}
          </fieldset>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <Button type="submit" disabled={pending} className="h-12 w-full text-base">
            {pending ? "Submitting order…" : "Place order"}
          </Button>
        </form>

        <aside className="h-fit rounded-xl border border-border bg-surface-subtle p-5 lg:sticky lg:top-28">
          <h2 className="font-sans text-sm font-bold uppercase tracking-wider text-primary">
            Order summary
          </h2>
          <ul className="mt-4 divide-y divide-border">
            {cart.map(({ product, quantity }) => (
              <li key={product.id} className="flex justify-between gap-3 py-3 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-medium text-primary">{product.name}</span>
                  <span className="text-xs text-muted-foreground">Qty {quantity}</span>
                </span>
                <span className="shrink-0 font-medium">
                  {formatINR(product.selling_price * quantity)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">MRP total</dt>
              <dd>{formatINR(mrpTotal)}</dd>
            </div>
            {savings > 0 && (
              <div className="flex justify-between text-primary">
                <dt>Discount savings</dt>
                <dd>-{formatINR(savings)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-primary">
              <dt>Order value</dt>
              <dd>{formatINR(subtotal)}</dd>
            </div>
          </dl>
          <div className="mt-5 rounded-lg border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground">
            <p className="flex items-center gap-2 font-semibold text-primary">
              <ShieldCheck className="h-4 w-4" /> Demo payment only
            </p>
            <p className="mt-2">
              No real transaction takes place. The store reviews stock and delivery before confirming.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
