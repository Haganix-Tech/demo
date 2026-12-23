import { describe, expect, it } from "vitest";
import { parseAuthCallback } from "@/lib/capture-auth-callback";
import { chooseSupabasePublicConfig } from "@/lib/supabase-public-config";

describe("email verification callback", () => {
  it("keeps the code from the verification link", () => {
    expect(parseAuthCallback("?code=abc123&redirect=%2Faccount", "")).toMatchObject({
      code: "abc123",
    });
  });

  it("keeps hash tokens and the signup type", () => {
    expect(
      parseAuthCallback("", "#access_token=token&refresh_token=refresh&type=signup"),
    ).toMatchObject({
      accessToken: "token",
      refreshToken: "refresh",
      type: "signup",
    });
  });

  it("ignores a normal page address", () => {
    expect(parseAuthCallback("?redirect=%2Faccount", "")).toBeNull();
  });
});

describe("Cloudflare Supabase config", () => {
  it("uses the runtime URL and key configured for production", () => {
    expect(
      chooseSupabasePublicConfig({
        runtimeUrl: "https://example.supabase.co",
        runtimeKey: "sb_publishable_live",
        buildUrl: "https://preview.example",
        buildKey: "sb_publishable_build",
      }),
    ).toEqual({ url: "https://example.supabase.co", key: "sb_publishable_live" });
  });

  it("does not mix a new production URL with a different build key", () => {
    expect(
      chooseSupabasePublicConfig({
        runtimeUrl: "https://example.supabase.co",
        buildUrl: "https://preview.example",
        buildKey: "sb_publishable_build",
      }),
    ).toEqual({ url: "https://example.supabase.co", key: undefined });
  });
});
