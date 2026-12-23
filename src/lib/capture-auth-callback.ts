import type { EmailOtpType, SupabaseClient } from "@supabase/supabase-js";

const STORAGE_KEY = "gajanana-auth-callback";

export interface CapturedAuthCallback {
  code?: string;
  tokenHash?: string;
  type?: string;
  accessToken?: string;
  refreshToken?: string;
  errorDescription?: string;
}

const OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

function firstParam(params: URLSearchParams, name: string): string | undefined {
  const value = params.get(name)?.trim();
  return value || undefined;
}

export function parseAuthCallback(search: string, hash: string): CapturedAuthCallback | null {
  const query = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const fragment = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash);
  const code = firstParam(query, "code") ?? firstParam(fragment, "code");
  const tokenHash = firstParam(query, "token_hash") ?? firstParam(fragment, "token_hash");
  const type = firstParam(query, "type") ?? firstParam(fragment, "type");
  const accessToken = firstParam(fragment, "access_token") ?? firstParam(query, "access_token");
  const refreshToken = firstParam(fragment, "refresh_token") ?? firstParam(query, "refresh_token");
  const errorDescription =
    firstParam(query, "error_description") ?? firstParam(fragment, "error_description");
  const captured: CapturedAuthCallback = {
    ...(code ? { code } : {}),
    ...(tokenHash ? { tokenHash } : {}),
    ...(type ? { type } : {}),
    ...(accessToken ? { accessToken } : {}),
    ...(refreshToken ? { refreshToken } : {}),
    ...(errorDescription ? { errorDescription } : {}),
  };
  if (
    !captured.code &&
    !captured.tokenHash &&
    !captured.accessToken &&
    !captured.errorDescription
  ) {
    return null;
  }
  return captured;
}

export function captureAuthCallbackFromLocation(): void {
  if (typeof window === "undefined") return;
  const parsed = parseAuthCallback(window.location.search, window.location.hash);
  if (!parsed) return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // The in-memory copy below still lets this page finish verification.
  }
  memoryCapture = parsed;
}

let memoryCapture: CapturedAuthCallback | null = null;
let pending: Promise<AuthCallbackResult> | null = null;

function readCaptured(): CapturedAuthCallback | null {
  if (memoryCapture) return memoryCapture;
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CapturedAuthCallback;
    memoryCapture = parsed;
    return parsed;
  } catch {
    return null;
  }
}

function clearCaptured() {
  memoryCapture = null;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Already consumed in memory.
  }
}

export type AuthCallbackResult =
  { status: "none" } | { status: "verified"; type: string } | { status: "error"; message: string };

function friendlyCallbackError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("code verifier") || lower.includes("both auth code and code verifier")) {
    return "Open the verification link in the same browser where you created the account, then request a new email if it still fails.";
  }
  if (lower.includes("expired") || lower.includes("invalid")) {
    return "This verification link is invalid or expired. Request a new email and open the latest link.";
  }
  return message;
}

function isOtpType(value: string | undefined): value is EmailOtpType {
  return !!value && OTP_TYPES.has(value as EmailOtpType);
}

async function finish(client: SupabaseClient): Promise<AuthCallbackResult> {
  const captured = readCaptured();
  if (!captured) return { status: "none" };
  if (captured.errorDescription) {
    clearCaptured();
    return { status: "error", message: friendlyCallbackError(captured.errorDescription) };
  }

  const { data } = await client.auth.getSession();
  if (data.session) {
    const type = captured.type ?? "signup";
    clearCaptured();
    rememberPasswordSetup(type, data.session.user.id);
    return { status: "verified", type };
  }

  if (captured.code) {
    const { error } = await client.auth.exchangeCodeForSession(captured.code);
    if (error) {
      clearCaptured();
      return { status: "error", message: friendlyCallbackError(error.message) };
    }
  } else if (captured.tokenHash && isOtpType(captured.type)) {
    const { error } = await client.auth.verifyOtp({
      token_hash: captured.tokenHash,
      type: captured.type,
    });
    if (error) {
      clearCaptured();
      return { status: "error", message: friendlyCallbackError(error.message) };
    }
  } else if (captured.accessToken && captured.refreshToken) {
    const { error } = await client.auth.setSession({
      access_token: captured.accessToken,
      refresh_token: captured.refreshToken,
    });
    if (error) {
      clearCaptured();
      return { status: "error", message: friendlyCallbackError(error.message) };
    }
  } else {
    clearCaptured();
    return {
      status: "error",
      message: "This verification link is incomplete. Request a new email.",
    };
  }

  const type = captured.type ?? "signup";
  const { data: after } = await client.auth.getSession();
  clearCaptured();
  if (!after.session) {
    return { status: "verified", type };
  }
  rememberPasswordSetup(type, after.session.user.id);
  return { status: "verified", type };
}

function rememberPasswordSetup(type: string, userId: string) {
  if (type !== "recovery" && type !== "invite") return;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      "gajanana-password-setup",
      `${userId}|${Date.now() + 15 * 60 * 1000}`,
    );
  } catch {
    // The reset page can still use the active session on this visit.
  }
}

export function completeCapturedAuthCallback(client: SupabaseClient): Promise<AuthCallbackResult> {
  if (!pending) {
    pending = finish(client).finally(() => {
      pending = null;
    });
  }
  return pending;
}

// Keep the email tokens before the router rewrites the address.
captureAuthCallbackFromLocation();
