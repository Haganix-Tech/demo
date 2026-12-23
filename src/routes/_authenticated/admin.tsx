import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getAdminStatus } from "@/lib/auth.functions";
import { AdminShell } from "@/components/admin/AdminShell";
import { requestHasOwnerAdminSession } from "@/lib/admin-session.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async ({ location }) => {
    if (await requestHasOwnerAdminSession()) {
      if (location.pathname === "/admin" || location.pathname === "/admin/") {
        throw redirect({
          to: "/admin/$section",
          params: { section: "orders" },
          replace: true,
        });
      }
      return;
    }
    const { isAdmin } = await getAdminStatus();
    if (!isAdmin) throw redirect({ to: "/admin/login", search: { redirect: "/admin/dashboard" } });
    if (location.pathname === "/admin" || location.pathname === "/admin/") {
      throw redirect({ to: "/admin/dashboard", replace: true });
    }
  },
  component: () => (
    <AdminShell>
      <Outlet />
    </AdminShell>
  ),
});
