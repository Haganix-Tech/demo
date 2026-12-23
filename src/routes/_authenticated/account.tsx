import * as React from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Heart, LogOut, ShieldCheck, ShoppingBag, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getMyAccount, updateMyProfile } from "@/lib/auth.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isAdminDemoMode } from "@/lib/admin-demo-mode";

const accountQueryOptions = queryOptions({
  queryKey: ["my-account"],
  queryFn: () => getMyAccount(),
  staleTime: 30_000,
});

export const Route = createFileRoute("/_authenticated/account")({
  loader: ({ context }) =>
    isAdminDemoMode ? null : context.queryClient.ensureQueryData(accountQueryOptions),
  head: () => ({
    meta: [
      { title: "My Account – GAJANANA" },
      {
        name: "description",
        content: "Manage your GAJANANA customer profile and account session.",
      },
      { property: "og:title", content: "My Account – GAJANANA" },
      {
        property: "og:description",
        content: "Your GAJANANA customer profile and account shortcuts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  if (isAdminDemoMode) return <DemoAccountPage />;
  return <AuthenticatedAccountPage />;
}

function DemoAccountPage() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let active = true;
    void import("@/lib/customer-demo-auth")
      .then(({ getDemoCustomerEmail }) => {
        const demoEmail = getDemoCustomerEmail();
        if (active && demoEmail) setEmail(demoEmail);
      })
      .catch(() => {
        if (active) setError("Your local demo account could not be loaded. Please try again.");
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    setError("");
    try {
      const { signOutDemoCustomer } = await import("@/lib/customer-demo-auth");
      signOutDemoCustomer();
      await navigate({ to: "/auth", search: { redirect: "/" }, replace: true });
    } catch (signOutError) {
      setError(
        signOutError instanceof Error
          ? signOutError.message
          : "Your local demo sign-in could not be cleared.",
      );
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Customer account
          </p>
          <h1 className="mt-2 text-3xl font-bold text-primary sm:text-4xl">My Account</h1>
        </div>
        <Button type="button" variant="outline" onClick={() => void handleSignOut()}>
          <LogOut /> Sign Out
        </Button>
      </div>
      <div className="mt-6 rounded-lg border border-border bg-card p-5 sm:p-6">
        <h2 className="font-sans text-base font-bold text-primary">Signed in customer</h2>
        <p className="mt-2 text-sm text-muted-foreground">{email || "Loading account…"}</p>
        <p className="mt-4 rounded-md border border-primary/20 bg-accent p-3 text-sm leading-relaxed text-primary">
          Development demo only. This account is stored in this browser and is not shared or
          connected to a live customer database.
        </p>
        {error && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {error}
          </p>
        )}
        <Button asChild className="mt-5">
          <Link to="/cart">Go to cart</Link>
        </Button>
      </div>
    </section>
  );
}

function AuthenticatedAccountPage() {
  const { data: account } = useSuspenseQuery(accountQueryOptions);
  const { queryClient } = Route.useRouteContext();
  const navigate = useNavigate();
  const [fullName, setFullName] = React.useState(account.profile?.full_name ?? "");
  const [saving, setSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState("");
  const [saved, setSaved] = React.useState(false);

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setSaveError("");
    setSaved(false);
    try {
      const profile = await updateMyProfile({ data: { fullName } });
      queryClient.setQueryData(["my-account"], (current: typeof account | undefined) =>
        current ? { ...current, profile } : current,
      );
      setFullName(profile.full_name);
      setSaved(true);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Your name could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", search: { redirect: "/account" }, replace: true });
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Customer account
          </p>
          <h1 className="mt-2 text-3xl font-bold text-primary sm:text-4xl">My Account</h1>
        </div>
        <Button type="button" variant="outline" onClick={() => void handleSignOut()}>
          <LogOut /> Sign Out
        </Button>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-[1fr_240px]">
        <form
          onSubmit={(event) => void saveProfile(event)}
          className="rounded-lg border border-border bg-card p-5 sm:p-6"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-sans text-base font-bold text-primary">Profile details</h2>
              <p className="text-xs text-muted-foreground">
                Saved to your secure customer account.
              </p>
            </div>
          </div>

          <div className="mt-5">
            <Label htmlFor="profile-name">Full name</Label>
            <Input
              id="profile-name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              autoComplete="name"
              maxLength={80}
              required
              className="mt-2"
            />
          </div>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Email</dt>
              <dd className="mt-0.5 break-words text-foreground">
                {account.email ?? "Not provided"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Mobile</dt>
              <dd className="mt-0.5 text-foreground">{account.profile?.phone ?? "Not provided"}</dd>
            </div>
          </dl>
          {saveError && (
            <p role="alert" className="mt-4 text-xs text-destructive">
              {saveError}
            </p>
          )}
          {saved && (
            <p role="status" className="mt-4 text-xs font-medium text-primary">
              Your name has been saved.
            </p>
          )}
          <Button type="submit" disabled={saving || fullName.trim().length < 2} className="mt-5">
            {saving ? "Saving…" : "Save Name"}
          </Button>
        </form>

        <aside className="space-y-3">
          <Link
            to="/wishlist"
            className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 text-sm font-semibold text-primary hover:bg-secondary"
          >
            <Heart className="h-5 w-5" /> My Wishlist
          </Link>
          <Link
            to="/cart"
            className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 text-sm font-semibold text-primary hover:bg-secondary"
          >
            <ShoppingBag className="h-5 w-5" /> My Cart
          </Link>
          {account.isAdmin && (
            <Link
              to="/admin"
              className="flex items-center gap-3 rounded-lg border border-gold bg-accent p-4 text-sm font-semibold text-primary"
            >
              <ShieldCheck className="h-5 w-5" /> Open Admin
            </Link>
          )}
        </aside>
      </div>

      <p className="mt-6 rounded-lg border border-border bg-surface-subtle p-4 text-xs leading-relaxed text-muted-foreground">
        Order history will appear here after the real catalogue and payment checkout are connected.
      </p>
    </section>
  );
}
