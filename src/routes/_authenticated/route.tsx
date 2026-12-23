import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { isAdminDemoMode } from "@/lib/admin-demo-mode";
import { requestHasOwnerAdminSession } from "@/lib/admin-session.functions";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    if (
      isAdminDemoMode ||
      (location.pathname.startsWith("/admin") && (await requestHasOwnerAdminSession()))
    ) {
      if (location.pathname.startsWith("/admin")) return;
      const { getDemoCustomerEmail } = await import("@/lib/customer-demo-auth");
      if (getDemoCustomerEmail()) return;
      throw redirect({
        to: "/auth",
        search: { redirect: location.href },
      });
    }
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      const isAdminPath = location.pathname.startsWith("/admin");
      throw redirect({
        to: isAdminPath ? "/admin/login" : "/auth",
        search: { redirect: location.href },
      });
    }
  },
  component: () => <Outlet />,
});
