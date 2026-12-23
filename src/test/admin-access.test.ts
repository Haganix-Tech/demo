import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireAdmin } from "@/lib/admin-access.server";
import { findAdminSection, isAdminPath } from "@/lib/admin-sections";

function clientFor(
  userId: string | null,
  role: boolean | null,
  roleError: object | null = null,
  confirmed = true,
) {
  const rpc = vi.fn().mockResolvedValue({ data: role, error: roleError });
  const client = {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: {
          user: userId
            ? {
                id: userId,
                email: "admin@example.com",
                email_confirmed_at: confirmed ? "2026-12-08T00:00:00Z" : null,
              }
            : null,
        },
        error: null,
      }),
    },
    rpc,
  };
  return { client: client as unknown as SupabaseClient<Database>, rpc };
}

describe("server-side admin authorization", () => {
  it("rejects unauthenticated callers before reading roles", async () => {
    const { client, rpc } = clientFor(null, true);
    await expect(requireAdmin(client, "owner")).rejects.toThrow("Unauthorized");
    expect(rpc).not.toHaveBeenCalled();
  });
  it("rejects an identity that does not match the authenticated caller", async () => {
    const { client } = clientFor("customer", true);
    await expect(requireAdmin(client, "owner")).rejects.toThrow("Unauthorized");
  });
  it("rejects a customer without owner-approved admin role", async () => {
    const { client } = clientFor("customer", false);
    await expect(requireAdmin(client, "customer")).rejects.toThrow("Administrator approval");
  });
  it("allows the authenticated account with its stored admin role", async () => {
    const { client, rpc } = clientFor("owner", true);
    await expect(requireAdmin(client, "owner")).resolves.toMatchObject({ id: "owner" });
    expect(rpc).toHaveBeenCalledWith("has_role", { _user_id: "owner", _role: "admin" });
  });
  it("fails closed if the role check fails", async () => {
    const { client } = clientFor("owner", null, { message: "offline" });
    await expect(requireAdmin(client, "owner")).rejects.toThrow("Unable to verify");
  });
  it("rejects an approved administrator until their email is confirmed", async () => {
    const { client, rpc } = clientFor("owner", true, null, false);
    await expect(requireAdmin(client, "owner")).rejects.toThrow("Confirm your administrator email");
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("admin namespace", () => {
  it("separates all admin URLs without capturing customer pages", () => {
    expect(isAdminPath("/admin/login")).toBe(true);
    expect(isAdminPath("/admin/dashboard")).toBe(true);
    expect(isAdminPath("/admin/orders")).toBe(true);
    expect(isAdminPath("/account")).toBe(false);
    expect(isAdminPath("/administrator")).toBe(false);
  });
  it.each([
    "products",
    "orders",
    "customers",
    "payments",
    "inventory",
    "delivery",
    "offers",
    "reports",
  ])("includes the required %s admin view", (slug) => {
    expect(findAdminSection(slug)?.slug).toBe(slug);
  });
  it("rejects an unknown administration section", () => {
    expect(findAdminSection("credentials")).toBeUndefined();
  });
});
