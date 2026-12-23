import * as React from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAdminStatus } from "@/lib/auth.functions";
import { isAdminDemoMode } from "@/lib/admin-demo-mode";
import { startOwnerAdminSession } from "@/lib/admin-session";
import { validateAdminDemoCredentials } from "@/lib/admin-demo";
import { BrandLogo } from "@/components/BrandLogo";

export const Route = createFileRoute("/admin/login")({
  validateSearch: (_search: Record<string, unknown>) => ({
    redirect: "/admin/dashboard",
  }),
  head: () => ({
    meta: [
      { title: "Admin Sign In – GAJANANA" },
      {
        name: "description",
        content: "Secure email and password sign-in for approved GAJANANA administrators.",
      },
      { property: "og:title", content: "Admin Sign In – GAJANANA" },
      { property: "og:description", content: "Restricted GAJANANA administration access." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const checkAdmin = useServerFn(getAdminStatus);
  const { queryClient } = Route.useRouteContext();
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [recoverySent, setRecoverySent] = React.useState(false);
  const isLocalDemo = isAdminDemoMode;

  async function sendPasswordLink() {
    setError("");
    setRecoverySent(false);
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter your approved admin email first.");
      return;
    }
    setPending(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) throw resetError;
      setRecoverySent(true);
    } catch (resetError) {
      setError(
        resetError instanceof Error
          ? resetError.message
          : "The password email could not be sent. Please wait and try again.",
      );
    } finally {
      setPending(false);
    }
  }

  React.useEffect(() => {
    if (isLocalDemo) return;
    let active = true;
    try {
      void supabase.auth
        .getUser()
        .then(async ({ data }) => {
          if (!active || !data.user) return;
          const status = await checkAdmin();
          if (active && status.isAdmin) void navigate({ to: "/admin/dashboard", replace: true });
          else if (active)
            setError(
              "This account is not an approved administrator. Sign in with your approved admin email.",
            );
        })
        .catch(() => {
          if (active)
            setError("Your administrator access could not be verified. Please sign in again.");
        });
    } catch (authError) {
      if (active)
        setError(
          authError instanceof Error
            ? authError.message
            : "Your administrator access could not be verified. Please sign in again.",
        );
    }
    return () => {
      active = false;
    };
  }, [navigate, checkAdmin, isLocalDemo]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (validateAdminDemoCredentials(email, password, isLocalDemo)) {
      setPending(true);
      try {
        startOwnerAdminSession();
        setPassword("");
        await navigate({
          to: "/admin/$section",
          params: { section: "orders" },
          replace: true,
        });
      } catch (signInError) {
        setError(
          signInError instanceof Error
            ? signInError.message
            : "The admin sign-in could not be completed. Please try again.",
        );
      } finally {
        setPending(false);
      }
      return;
    }
    const loginEmail = email.trim();
    if (isLocalDemo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail)) {
      setError(
        isLocalDemo
          ? "Demo sign-in failed. Check the username and password."
          : "Enter the approved admin email created in Supabase. The Admin/admin123 demo login only works in local development.",
      );
      return;
    }
    setPending(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password,
      });
      if (signInError) {
        setError(
          signInError.status === 429
            ? "Too many attempts. Please wait before trying again."
            : "Sign-in failed. Check your approved admin email and password. Your account must also be confirmed.",
        );
        return;
      }
      const { isAdmin } = await checkAdmin();
      if (!isAdmin) {
        await queryClient.cancelQueries();
        queryClient.clear();
        await supabase.auth.signOut();
        setError("Administrator approval is required. This account cannot access the admin area.");
        return;
      }
      setPassword("");
      await navigate({ to: "/admin/dashboard", replace: true });
    } catch (authError) {
      setError(
        authError instanceof Error
          ? authError.message
          : "Administrator access could not be verified. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface-subtle">
      <header className="flex items-center justify-between gap-4 border-b border-border bg-card px-5 py-5 sm:px-10">
        <BrandLogo />
        <Button asChild variant="outline" className="shrink-0">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </Button>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <section className="w-full max-w-md">
          <div className="mb-7 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Gajanana Group
            </p>
            <h1 className="mt-2 text-4xl font-bold text-primary">Admin Portal</h1>
          </div>
          <div className="w-full rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <LockKeyhole className="h-5 w-5" />
            </div>
            {isLocalDemo && (
              <p className="mt-4 rounded-md border border-primary/20 bg-accent p-3 text-sm leading-relaxed text-primary">
                Local demo only. Use test orders and sample details; orders stay in this browser and
                no payment is collected. Sign-in is disabled in production.
              </p>
            )}
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Restricted access
            </p>
            <h2 className="mt-2 font-sans text-2xl font-bold text-primary">
              {isLocalDemo ? "Sign in to review demo orders" : "Sign in to your workspace"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {isLocalDemo
                ? "Enter the temporary Admin demo credentials."
                : "Only approved GAJANANA administrator accounts can continue."}
            </p>

            <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-4">
              <div>
                <Label htmlFor="admin-email">
                  {isLocalDemo ? "Username" : "Approved admin email"}
                </Label>
                <Input
                  id="admin-email"
                  type={isLocalDemo ? "text" : "email"}
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={isLocalDemo ? "Admin" : "you@example.com"}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="admin-password">{isLocalDemo ? "Demo password" : "Password"}</Label>
                <div className="relative mt-2">
                  <Input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={isLocalDemo ? "admin123" : undefined}
                    className="pr-12"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    title={showPassword ? "Hide password" : "Show password"}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-1 top-0.5"
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
              </div>
              {error && (
                <p
                  role="alert"
                  className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
                >
                  {error}
                </p>
              )}
              <Button type="submit" disabled={pending} className="h-11 w-full">
                {pending
                  ? "Signing in…"
                  : isLocalDemo
                    ? "Preview demo sign-in"
                    : "Sign In to Admin"}
              </Button>
              {!isLocalDemo && (
                <Button
                  type="button"
                  variant="link"
                  disabled={pending}
                  className="w-full"
                  onClick={() => void sendPasswordLink()}
                >
                  Set or reset password
                </Button>
              )}
              {recoverySent && (
                <p role="status" className="text-sm text-muted-foreground">
                  If this email has an account, a secure password link has been sent. Check your
                  inbox and spam folder.
                </p>
              )}
            </form>

            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
              There is no public admin registration. The store owner must create and approve the
              account first.
            </p>
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Customer account?{" "}
              <Link
                to="/auth"
                search={{ redirect: "/account" }}
                className="font-semibold text-primary hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
          <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4" />
            {isLocalDemo ? "Development-only demo" : "Owner-approved access only"}
          </p>
        </section>
      </main>
      <footer className="px-4 pb-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Gajanana Group
      </footer>
    </div>
  );
}
