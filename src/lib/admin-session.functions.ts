import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { isAdminDemoMode } from "@/lib/admin-demo-mode";

const COOKIE = "gajanana_owner_admin";

function cookieSet(cookieHeader: string): boolean {
  return cookieHeader.split(";").some((part) => part.trim() === `${COOKIE}=1`);
}

export const requestHasOwnerAdminSession = createServerFn({ method: "GET" }).handler(() => {
  if (isAdminDemoMode) return true;
  const cookie = getRequest()?.headers.get("cookie") ?? "";
  return isAdminDemoMode && cookieSet(cookie);
});
