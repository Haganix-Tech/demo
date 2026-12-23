import * as React from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Grid2X2, Heart, Home, Search, ShoppingBag, User } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import logoMarkLight from "@/assets/gajanana-ganesha-mark-light.png.asset.json";
import { useStoreState } from "@/lib/store-state";

const NAV_CATEGORIES = [
  { slug: "watches", label: "Watches" },
  { slug: "sunglasses", label: "Sunglasses" },
  { slug: "home-kitchen", label: "Home & Kitchen" },
  { slug: "bags-travel", label: "Bags & Travel" },
];

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  const { cartCount, wishlistCount } = useStoreState();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [query, setQuery] = React.useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    navigate({ to: "/search", search: trimmed ? { q: trimmed } : {} });
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" aria-label="GAJANANA Home" className="shrink-0">
            <BrandLogo />
          </Link>

          <form onSubmit={handleSearch} className="hidden max-w-md flex-1 md:flex">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search watches, sunglasses, Prestige, Wildcraft..."
                className="w-full rounded-md border border-input bg-surface-subtle py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none"
              />
            </div>
          </form>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              to="/account"
              aria-label="My Account"
              className="flex h-10 w-10 items-center justify-center rounded-md text-primary hover:bg-secondary"
            >
              <User className="h-5 w-5" />
            </Link>
            <Link
              to="/cart"
              aria-label="Shopping Cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-md text-primary hover:bg-secondary"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile prominent search bar */}
        <div className="px-4 pb-3 md:hidden">
          <form onSubmit={handleSearch} className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Titan, Fossil, Prestige, Wildcraft..."
              className="w-full rounded-md border border-input bg-surface-subtle py-2.5 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none"
            />
          </form>
        </div>

        {/* Desktop horizontal navigation bar */}
        <nav
          aria-label="Primary Categories"
          className="hidden border-t border-border bg-primary text-primary-foreground md:block"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-2.5 text-sm font-medium">
            <Link to="/" className="transition-colors hover:text-gold">
              Home
            </Link>
            {NAV_CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                to="/c/$category"
                params={{ category: c.slug }}
                className="transition-colors hover:text-gold"
              >
                {c.label}
              </Link>
            ))}
            <Link to="/categories" className="transition-colors hover:text-gold">
              All Brands
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      <footer className="border-t border-border bg-navy-deep pb-24 pt-10 text-primary-foreground md:pb-10">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="max-sm:order-last">
            <img
              src={logoMarkLight.url}
              alt=""
              width={705}
              height={338}
              loading="lazy"
              className="h-14 w-auto"
            />
            <p className="mt-2 font-display text-2xl font-bold tracking-[0.14em] text-gold">
              GAJANANA
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.16em] text-primary-foreground/75">
              A World of Trusted Brands
            </p>
            <p className="mt-3 text-sm text-primary-foreground/75">
              Own-inventory multi-brand store by Gajanana Group. Genuine products billed by Sri
              Gajanana Times, Sri Gajanana Enterprises, and Sri Gajanana Associates.
            </p>
          </div>
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-gold">
              Categories
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-primary-foreground/80">
              {NAV_CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link to="/c/$category" params={{ category: c.slug }} className="hover:text-gold">
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-gold">
              Popular Brands
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-primary-foreground/80">
              {(
                [
                  ["titan", "Titan"],
                  ["timex", "Timex"],
                  ["fossil", "Fossil"],
                  ["fastrack", "Fastrack"],
                  ["police", "Police"],
                  ["tommy-hilfiger", "Tommy Hilfiger"],
                  ["guess", "Guess"],
                  ["prestige", "Prestige"],
                  ["wildcraft", "Wildcraft"],
                ] as const
              ).map(([slug, name]) => (
                <li key={slug}>
                  <Link to="/brand/$brand" params={{ brand: slug }} className="hover:text-gold">
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-gold">
              Delivery & Support
            </h3>
            <p className="mt-3 text-sm text-primary-foreground/80">
              Dedicated Bengaluru delivery by Gajanana Group for serviceable PIN codes. Online
              payments only (UPI, cards, net banking).
            </p>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-7xl border-t border-primary-foreground/15 px-4 pt-6 text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} Gajanana Group. All rights reserved.
        </div>
      </footer>

      {/* Fixed mobile bottom navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur md:hidden"
      >
        <div className="grid grid-cols-5 py-1.5">
          {[
            { to: "/" as const, label: "Home", icon: Home, active: pathname === "/" },
            {
              to: "/categories" as const,
              label: "Categories",
              icon: Grid2X2,
              active:
                pathname.startsWith("/c/") ||
                pathname === "/categories" ||
                pathname.startsWith("/brand/"),
            },
            {
              to: "/wishlist" as const,
              label: "Wishlist",
              icon: Heart,
              badge: wishlistCount,
              active: pathname === "/wishlist",
            },
            {
              to: "/account" as const,
              label: "Account",
              icon: User,
              active: pathname === "/account",
            },
            {
              to: "/cart" as const,
              label: "Cart",
              icon: ShoppingBag,
              badge: cartCount,
              active: pathname === "/cart",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-medium ${
                  item.active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <span className="relative">
                  <Icon className={`h-5 w-5 ${item.active ? "stroke-[2.4]" : ""}`} />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-gold-foreground">
                      {item.badge}
                    </span>
                  )}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
