import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  Boxes,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Percent,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Users,
  X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { adminSections } from "@/lib/admin-sections";
import { pendingAdminOrdersOptions } from "@/lib/admin-query";
import { clearOwnerAdminSession, usesLocalAdminWorkspace } from "@/lib/admin-session";
import { toast } from "sonner";

const icons = {
  products: Package,
  orders: ShoppingBag,
  customers: Users,
  payments: CreditCard,
  inventory: Boxes,
  delivery: Truck,
  offers: Percent,
  reports: BarChart3,
};

export function AdminShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();
  const pendingOrdersQuery = useQuery({
    ...pendingAdminOrdersOptions,
    refetchInterval: 20_000,
  });
  const localAdmin = usesLocalAdminWorkspace();
  const visibleSections = localAdmin
    ? adminSections.filter((section) => section.slug === "orders")
    : adminSections;
  const knownOrderIds = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (!pendingOrdersQuery.isSuccess) return;
    const currentIds = new Set(pendingOrdersQuery.data.map((order) => order.id));
    if (knownOrderIds.current) {
      for (const order of pendingOrdersQuery.data) {
        if (!knownOrderIds.current.has(order.id)) {
          toast.info("New customer order", {
            description: `${order.order_number} is waiting for review.`,
            action: {
              label: "View orders",
              onClick: () =>
                void navigate({ to: "/admin/$section", params: { section: "orders" } }),
            },
          });
        }
      }
    }
    knownOrderIds.current = currentIds;
  }, [navigate, pendingOrdersQuery.data, pendingOrdersQuery.isSuccess]);

  async function signOut() {
    setSigningOut(true);
    setError("");
    try {
      await queryClient.cancelQueries();
      queryClient.clear();
      const local = usesLocalAdminWorkspace();
      clearOwnerAdminSession();
      if (!local) {
        const { error: signOutError } = await supabase.auth.signOut();
        if (signOutError) throw signOutError;
      }
      await navigate({
        to: "/admin/login",
        search: { redirect: "/admin/dashboard" },
        replace: true,
      });
      await router.invalidate();
    } catch {
      setError("Sign-out failed. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface-subtle text-foreground">
      <header className="flex h-20 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-7">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            title={open ? "Close menu" : "Open menu"}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
            className="lg:hidden"
          >
            {open ? <X /> : <Menu />}
          </Button>
          <BrandLogo compact />
        </div>
        <span className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span className="hidden sm:inline">
            {localAdmin ? "Local order demo" : "Administration"}
          </span>
        </span>
      </header>
      <div className="flex min-h-[calc(100vh-5rem)]">
        <aside
          className={`${open ? "flex" : "hidden"} fixed inset-y-20 left-0 z-40 w-64 flex-col border-r border-border bg-card p-4 lg:static lg:flex lg:shrink-0`}
        >
          <p className="px-3 pb-4 pt-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            {localAdmin ? "Demo workspace" : "Store workspace"}
          </p>
          {localAdmin && (
            <p className="px-3 pb-3 text-xs leading-relaxed text-muted-foreground">
              Test orders are stored only in this browser.
            </p>
          )}
          {pendingOrdersQuery.isError && (
            <p role="status" className="px-3 pb-3 text-xs text-muted-foreground">
              Order notifications are unavailable.
            </p>
          )}
          <nav aria-label="Admin navigation" className="space-y-1">
            {!localAdmin && (
              <Button
                asChild
                variant={pathname === "/admin/dashboard" ? "default" : "ghost"}
                className="h-11 w-full justify-start"
              >
                <Link to="/admin/dashboard" onClick={() => setOpen(false)}>
                  <LayoutDashboard />
                  Dashboard
                </Link>
              </Button>
            )}
            {visibleSections.map((section) => {
              const Icon = icons[section.slug];
              const pendingCount =
                section.slug === "orders" ? (pendingOrdersQuery.data?.length ?? 0) : 0;
              return (
                <Button
                  key={section.slug}
                  asChild
                  variant={pathname === `/admin/${section.slug}` ? "default" : "ghost"}
                  className="h-11 w-full justify-start"
                >
                  <Link
                    to="/admin/$section"
                    params={{ section: section.slug }}
                    onClick={() => setOpen(false)}
                  >
                    <Icon />
                    {section.title}
                    {pendingCount > 0 && (
                      <span
                        aria-label={`${pendingCount} pending orders`}
                        className="ml-auto rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-gold-foreground"
                      >
                        {pendingCount > 99 ? "99+" : pendingCount}
                      </span>
                    )}
                  </Link>
                </Button>
              );
            })}
          </nav>
          <div className="mt-auto border-t border-border pt-5">
            {error && (
              <p role="alert" className="mb-3 text-xs text-destructive">
                {error}
              </p>
            )}
            <Button
              variant="ghost"
              disabled={signingOut}
              className="w-full justify-start"
              onClick={() => void signOut()}
            >
              <LogOut />
              {signingOut ? "Signing out…" : localAdmin ? "Exit demo" : "Sign out"}
            </Button>
            <p className="mt-4 px-3 text-[10px] text-muted-foreground">GAJANANA · Gajanana Group</p>
          </div>
        </aside>
        <main className="min-w-0 flex-1 px-4 py-7 sm:px-8 sm:py-9 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
