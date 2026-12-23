export interface SupabasePublicConfig {
  url?: string;
  key?: string;
}

declare global {
  interface Window {
    __GAJANANA_PUBLIC_SUPABASE__?: { url: string; key: string };
  }
}

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed.replace(/\/+$/, "") : undefined;
}

/**
 * Cloudflare runtime values win when they form a matching pair.
 * A URL set in the dashboard without its publishable key is left incomplete
 * so the app does not send that project a key from a different build.
 */
export function chooseSupabasePublicConfig(input: {
  runtimeUrl?: string | undefined;
  runtimeKey?: string | undefined;
  buildUrl?: string | undefined;
  buildKey?: string | undefined;
  injected?: { url: string; key: string } | null | undefined;
}): SupabasePublicConfig {
  const injectedUrl = clean(input.injected?.url);
  const injectedKey = input.injected?.key?.trim();
  if (injectedUrl && injectedKey) return { url: injectedUrl, key: injectedKey };

  const runtimeUrl = clean(input.runtimeUrl);
  const runtimeKey = input.runtimeKey?.trim();
  const buildUrl = clean(input.buildUrl);
  const buildKey = input.buildKey?.trim();

  if (runtimeUrl && runtimeKey) return { url: runtimeUrl, key: runtimeKey };
  if (runtimeUrl && buildKey && (!buildUrl || buildUrl === runtimeUrl)) {
    return { url: runtimeUrl, key: buildKey };
  }
  if (runtimeUrl && !runtimeKey && buildUrl && runtimeUrl !== buildUrl) {
    return { url: runtimeUrl };
  }
  const url = buildUrl || runtimeUrl;
  const key = buildKey || runtimeKey;
  return {
    ...(url ? { url } : {}),
    ...(key ? { key } : {}),
  };
}

export function resolveSupabasePublicConfig(): SupabasePublicConfig {
  const runtimeUrl = process.env["SUPABASE_URL"] || process.env["VITE_SUPABASE_URL"];
  const runtimeKey =
    process.env["SUPABASE_PUBLISHABLE_KEY"] || process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  return chooseSupabasePublicConfig({
    runtimeUrl,
    runtimeKey,
    buildUrl: import.meta.env["VITE_SUPABASE_URL"],
    buildKey: import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
    injected: typeof window === "undefined" ? null : window.__GAJANANA_PUBLIC_SUPABASE__,
  });
}

export function supabasePublicConfigScript(config: SupabasePublicConfig): string | null {
  if (!config.url || !config.key) return null;
  const payload = JSON.stringify({ url: config.url, key: config.key }).replace(/</g, "\\u003c");
  return `window.__GAJANANA_PUBLIC_SUPABASE__=${payload}`;
}
