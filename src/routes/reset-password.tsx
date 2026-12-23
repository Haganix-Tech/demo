import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LockKeyhole } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { completeCapturedAuthCallback } from "@/lib/capture-auth-callback";
import { safeRedirectPath } from "@/lib/auth-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: safeRedirectPath(search["redirect"], "/admin/login"),
  }),
  head: () => ({
    meta: [
      { title: "Set Your Password – GAJANANA" },
      {
        name: "description",
        content:
          "Set your GAJANANA account password securely from your email invitation or recovery link.",
      },
      { property: "og:title", content: "Set Your Password – GAJANANA" },
      { property: "og:description", content: "Secure GAJANANA account password setup." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PasswordSetupPage,
});

function PasswordSetupPage() {
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();
  const { queryClient } = Route.useRouteContext();
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const type = new URLSearchParams(window.location.hash.slice(1)).get("type");
    void completeCapturedAuthCallback(supabase)
      .then((result) => {
        if (!active) return;
        if (result.status === "error") {
          setError(result.message);
          setChecking(false);
          return;
        }
        return supabase.auth.getUser().then(({ data, error: authError }) => {
          if (!active) return;
          const marker = sessionStorage.getItem("gajanana-password-setup");
          const [userId, expires] = marker?.split("|") ?? [];
          const fromEmail =
            type === "recovery" ||
            type === "invite" ||
            (result.status === "verified" &&
              (result.type === "recovery" || result.type === "invite")) ||
            (userId === data.user?.id && Number(expires) > Date.now());
          if (authError || !data.user || !fromEmail) {
            setError(
              "This password link is invalid or expired. Request a new password link and try again.",
            );
          } else {
            setReady(true);
          }
          setChecking(false);
        });
      })
      .catch(() => {
        if (active) {
          setChecking(false);
          setError("Your password link could not be verified. Please try again.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!ready) return;
    if (password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }
    setPending(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
        return;
      }
      setPassword("");
      setConfirmation("");
      sessionStorage.removeItem("gajanana-password-setup");
      await queryClient.cancelQueries();
      queryClient.clear();
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
      if (redirect === "/auth") {
        await navigate({ to: "/auth", search: { redirect: "/auth" }, replace: true });
      } else {
        await navigate({
          to: "/admin/login",
          search: { redirect: "/admin/dashboard" },
          replace: true,
        });
      }
    } catch {
      setError(
        "Password setup could not finish. Please return to Admin Sign In and try your new password.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <LockKeyhole className="h-8 w-8 text-primary" />
      <h1 className="mt-5 text-3xl font-bold text-primary">Set your password</h1>
      {checking ? (
        <p className="mt-5 text-sm text-muted-foreground" role="status">
          Checking your email link…
        </p>
      ) : (
        <form className="mt-6 space-y-5" onSubmit={(event) => void submit(event)}>
          {ready && (
            <>
              <div>
                <Label htmlFor="new-password">New password</Label>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="confirm-password">Confirm password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  className="mt-2"
                />
              </div>
            </>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {ready ? (
            <Button type="submit" disabled={pending} className="h-11 w-full">
              {pending ? "Saving…" : "Save password"}
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                void navigate({ to: "/admin/login", search: { redirect: "/admin/dashboard" } })
              }
            >
              Admin Sign In
            </Button>
          )}
        </form>
      )}
    </section>
  );
}
