export function normalizeIndianPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  const local =
    digits.length === 12 && digits.startsWith("91")
      ? digits.slice(2)
      : digits.length === 11 && digits.startsWith("0")
        ? digits.slice(1)
        : digits;

  return /^[6-9]\d{9}$/.test(local) ? `+91${local}` : null;
}

export function safeRedirectPath(value: unknown, fallback = "/account"): string {
  if (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !Array.from(value).some((character) => character.charCodeAt(0) <= 0x1f)
  ) {
    return value;
  }
  return fallback;
}
