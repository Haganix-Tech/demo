import { describe, expect, it } from "vitest";
import { normalizeIndianPhone, safeRedirectPath } from "@/lib/auth-utils";

describe("customer mobile OTP input", () => {
  it("accepts a 10-digit Indian mobile number and adds +91", () => {
    expect(normalizeIndianPhone("98765 43210")).toBe("+919876543210");
  });

  it("accepts an Indian mobile number already prefixed with 91", () => {
    expect(normalizeIndianPhone("+91 98765 43210")).toBe("+919876543210");
  });

  it("rejects an incomplete mobile number", () => {
    expect(normalizeIndianPhone("98765")).toBeNull();
  });
});

describe("post-sign-in redirect", () => {
  it("keeps an internal account path", () => {
    expect(safeRedirectPath("/account")).toBe("/account");
  });

  it("rejects an external URL", () => {
    expect(safeRedirectPath("https://example.com/steal")).toBe("/account");
    expect(safeRedirectPath("//example.com/steal")).toBe("/account");
  });

  it("uses the admin fallback for admin sign-in", () => {
    expect(safeRedirectPath(undefined, "/admin")).toBe("/admin");
  });
});
