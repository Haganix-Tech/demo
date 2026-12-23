import { isAdminDemoMode } from "@/lib/admin-demo-mode";

const COOKIE = "gajanana_owner_admin";

function cookieSet(cookieHeader: string): boolean {
  return cookieHeader.split(";").some((part) => part.trim() === `${COOKIE}=1`);
}

export function hasOwnerAdminCookie(): boolean {
  if (typeof document === "undefined") return false;
  return isAdminDemoMode && cookieSet(document.cookie);
}

export function usesLocalAdminWorkspace(): boolean {
  return isAdminDemoMode || hasOwnerAdminCookie();
}

export function startOwnerAdminSession(): void {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE}=1; Path=/; SameSite=Lax; Max-Age=43200${secure}`;
}

export function clearOwnerAdminSession(): void {
  document.cookie = `${COOKIE}=; Path=/; SameSite=Lax; Max-Age=0`;
}
