import { describe, expect, it } from "vitest";
import { validateAdminDemoCredentials } from "@/lib/admin-demo";

describe("local admin demo credentials", () => {
  it("accepts the configured demo username and password", () => {
    expect(validateAdminDemoCredentials("Admin", "admin123", true)).toBe(true);
    expect(validateAdminDemoCredentials(" Admin ", "admin123", true)).toBe(true);
  });

  it("accepts the username regardless of letter case", () => {
    expect(validateAdminDemoCredentials("admin", "admin123", true)).toBe(true);
  });

  it("rejects other usernames and passwords", () => {
    expect(validateAdminDemoCredentials("owner", "admin123", true)).toBe(false);
    expect(validateAdminDemoCredentials("Admin", "wrong", true)).toBe(false);
  });

  it("never accepts demo credentials when local demo mode is disabled", () => {
    expect(validateAdminDemoCredentials("Admin", "anything", false)).toBe(false);
  });
});
