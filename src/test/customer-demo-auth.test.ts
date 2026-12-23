import { beforeEach, describe, expect, it } from "vitest";
import {
  getDemoCustomerEmail,
  registerDemoCustomer,
  signInDemoCustomer,
  signOutDemoCustomer,
} from "@/lib/customer-demo-auth";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe("local demo customer accounts", () => {
  it("requires a registered customer to sign in and supports sign-out", async () => {
    await registerDemoCustomer(" Customer@Example.com ", "customer-password");
    expect(getDemoCustomerEmail()).toBeNull();

    await signInDemoCustomer("CUSTOMER@example.com", "customer-password");
    expect(getDemoCustomerEmail()).toBe("customer@example.com");

    signOutDemoCustomer();
    expect(getDemoCustomerEmail()).toBeNull();
  });

  it("rejects duplicate accounts and incorrect passwords", async () => {
    await registerDemoCustomer("customer@example.com", "customer-password");

    await expect(registerDemoCustomer("CUSTOMER@example.com", "another-password")).rejects.toThrow(
      "already exists",
    );
    await expect(signInDemoCustomer("customer@example.com", "incorrect-password")).rejects.toThrow(
      "Email or password is incorrect.",
    );
    expect(getDemoCustomerEmail()).toBeNull();
  });
});
