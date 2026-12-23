const CUSTOMERS_KEY = "gajanana_demo_customers_v1";
const SESSION_KEY = "gajanana_demo_customer_session_v1";
const PASSWORD_ITERATIONS = 120_000;

interface DemoCustomer {
  email: string;
  salt: string;
  passwordHash: string;
}

function isDemoCustomer(value: unknown): value is DemoCustomer {
  if (!value || typeof value !== "object") return false;
  const customer = value as Record<string, unknown>;
  return (
    typeof customer["email"] === "string" &&
    typeof customer["salt"] === "string" &&
    /^[0-9a-f]{32}$/i.test(customer["salt"]) &&
    typeof customer["passwordHash"] === "string" &&
    /^[0-9a-f]{64}$/i.test(customer["passwordHash"])
  );
}

function readDemoCustomers(): DemoCustomer[] {
  let serialized: string | null;
  try {
    serialized = window.localStorage.getItem(CUSTOMERS_KEY);
  } catch {
    throw new Error("Local demo accounts could not be read from this browser.");
  }
  if (!serialized) return [];

  let customers: unknown;
  try {
    customers = JSON.parse(serialized);
  } catch {
    throw new Error(
      "Saved local demo accounts are invalid. Clear this browser's demo data and try again.",
    );
  }
  if (!Array.isArray(customers) || !customers.every(isDemoCustomer)) {
    throw new Error(
      "Saved local demo accounts are invalid. Clear this browser's demo data and try again.",
    );
  }
  return customers;
}

function saveDemoCustomers(customers: DemoCustomer[]) {
  try {
    window.localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
  } catch {
    throw new Error("Your local demo account could not be saved in this browser.");
  }
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function fromHex(value: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(value.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

async function hashPassword(password: string, salt: Uint8Array<ArrayBuffer>): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Secure local demo sign-in is unavailable in this browser.");
  }
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const hash = await globalThis.crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: PASSWORD_ITERATIONS },
    key,
    256,
  );
  return toHex(new Uint8Array(hash));
}

function normalizeEmail(email: string): string {
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error("Enter a valid email address.");
  }
  return normalized;
}

export async function registerDemoCustomer(email: string, password: string): Promise<void> {
  const normalizedEmail = normalizeEmail(email);
  if (password.length < 8) throw new Error("Use at least 8 characters for your password.");

  const customers = readDemoCustomers();
  if (customers.some((customer) => customer.email === normalizedEmail)) {
    throw new Error("An account with this email already exists. Sign in instead.");
  }

  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const customer: DemoCustomer = {
    email: normalizedEmail,
    salt: toHex(salt),
    passwordHash: await hashPassword(password, salt),
  };
  saveDemoCustomers([...customers, customer]);
}

export async function signInDemoCustomer(email: string, password: string): Promise<void> {
  const normalizedEmail = normalizeEmail(email);
  const customer = readDemoCustomers().find((item) => item.email === normalizedEmail);
  if (!customer) throw new Error("Email or password is incorrect.");

  const candidateHash = await hashPassword(password, fromHex(customer.salt));
  if (candidateHash !== customer.passwordHash) {
    throw new Error("Email or password is incorrect.");
  }

  try {
    window.sessionStorage.setItem(SESSION_KEY, customer.email);
  } catch {
    throw new Error("Your local demo sign-in could not be saved in this browser session.");
  }
}

export function getDemoCustomerEmail(): string | null {
  let email: string | null;
  try {
    email = window.sessionStorage.getItem(SESSION_KEY);
  } catch {
    throw new Error("Your local demo sign-in could not be read from this browser session.");
  }
  if (!email) return null;

  return readDemoCustomers().some((customer) => customer.email === email) ? email : null;
}

export function signOutDemoCustomer(): void {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    throw new Error("Your local demo sign-in could not be cleared from this browser session.");
  }
}
