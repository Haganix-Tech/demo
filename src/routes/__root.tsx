import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { StoreStateProvider } from "@/lib/store-state";
import { StorefrontShell } from "@/components/StorefrontShell";
import { supabase } from "@/integrations/supabase/client";
import { isAdminDemoMode } from "@/lib/admin-demo-mode";
import { isAdminPath } from "@/lib/admin-sections";
import { completeCapturedAuthCallback } from "@/lib/capture-auth-callback";
import {
  resolveSupabasePublicConfig,
  supabasePublicConfigScript,
} from "@/lib/supabase-public-config";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "GAJANANA – A World of Trusted Brands" },
      {
        name: "description",
        content:
          "Shop genuine watches, sunglasses, Prestige kitchenware, and Wildcraft travel bags from Gajanana Group.",
      },
      { name: "author", content: "Gajanana Group" },
      { property: "og:title", content: "GAJANANA – A World of Trusted Brands" },
      {
        property: "og:description",
        content:
          "Shop genuine watches, sunglasses, Prestige kitchenware, and Wildcraft travel bags from Gajanana Group.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@400;500;600;700&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const supabaseConfig = supabasePublicConfigScript(resolveSupabasePublicConfig());
  return (
    <html lang="en">
      <head>
        {supabaseConfig ? <script dangerouslySetInnerHTML={{ __html: supabaseConfig }} /> : null}
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const adminArea = useRouterState({ select: (state) => isAdminPath(state.location.pathname) });

  useEffect(() => {
    if (isAdminDemoMode) return;
    void completeCapturedAuthCallback(supabase);
    const emailLinkType = new URLSearchParams(window.location.hash.slice(1)).get("type");
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (
        session?.user &&
        (event === "PASSWORD_RECOVERY" ||
          ((event === "SIGNED_IN" || event === "INITIAL_SESSION") &&
            (emailLinkType === "invite" || emailLinkType === "recovery")))
      ) {
        sessionStorage.setItem(
          "gajanana-password-setup",
          `${session.user.id}|${Date.now() + 15 * 60 * 1000}`,
        );
      }
      if (event === "SIGNED_OUT") sessionStorage.removeItem("gajanana-password-setup");
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient, router]);

  return (
    <QueryClientProvider client={queryClient}>
      <StoreStateProvider>
        {adminArea ? (
          <Outlet />
        ) : (
          <StorefrontShell>
            <Outlet />
          </StorefrontShell>
        )}
        <Toaster position="top-center" richColors />
      </StoreStateProvider>
    </QueryClientProvider>
  );
}
