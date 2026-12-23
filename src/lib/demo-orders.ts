import type { ProductDTO } from "@/lib/catalog.functions";

const DEMO_ORDERS_KEY = "gajanana_demo_orders_v1";

export interface DemoOrder {
  id: string;
  order_number: string;
  user_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  delivery_notes: string;
  mrp_total: number;
  savings_total: number;
  subtotal: number;
  status: "pending_review";
  payment_method: string;
  payment_status: "not_configured";
  created_at: string;
  items: {
    id: string;
    order_id: string;
    sku_snapshot: string;
    product_name_snapshot: string;
    quantity: number;
    unit_price: number;
    mrp: number;
  }[];
}

interface DemoOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  deliveryNotes: string;
  items: { product: ProductDTO; quantity: number }[];
}

function isDemoOrder(value: unknown): value is DemoOrder {
  if (!value || typeof value !== "object") return false;
  const order = value as Record<string, unknown>;
  return (
    typeof order["id"] === "string" &&
    typeof order["order_number"] === "string" &&
    typeof order["customer_name"] === "string" &&
    typeof order["customer_email"] === "string" &&
    typeof order["customer_phone"] === "string" &&
    typeof order["address_line1"] === "string" &&
    typeof order["city"] === "string" &&
    typeof order["state"] === "string" &&
    typeof order["postal_code"] === "string" &&
    typeof order["subtotal"] === "number" &&
    Array.isArray(order["items"])
  );
}

function readDemoOrders(): DemoOrder[] {
  if (typeof window === "undefined") {
    throw new Error("Demo orders are only available in a local browser session.");
  }

  let serialized: string | null;
  try {
    serialized = window.localStorage.getItem(DEMO_ORDERS_KEY);
  } catch {
    throw new Error("Demo orders could not be read from this browser.");
  }
  if (!serialized) return [];

  let orders: unknown;
  try {
    orders = JSON.parse(serialized);
  } catch {
    throw new Error("Saved demo orders are invalid. Clear this browser's demo data and try again.");
  }
  if (!Array.isArray(orders) || !orders.every(isDemoOrder)) {
    throw new Error("Saved demo orders are invalid. Clear this browser's demo data and try again.");
  }
  return orders;
}

function saveDemoOrders(orders: DemoOrder[]) {
  try {
    window.localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    throw new Error("The demo order could not be saved in this browser.");
  }
}

export function getDemoOrders(): DemoOrder[] {
  return readDemoOrders().sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getPendingDemoOrders() {
  return getDemoOrders()
    .filter((order) => order.status === "pending_review")
    .map(({ id, order_number }) => ({ id, order_number }));
}

export function createDemoOrder(input: DemoOrderInput): DemoOrder {
  if (input.items.length < 1 || input.items.length > 30) {
    throw new Error("Your cart must contain between 1 and 30 products.");
  }
  if (input.items.some(({ quantity }) => !Number.isInteger(quantity) || quantity < 1)) {
    throw new Error("Cart quantities must be positive whole numbers.");
  }

  const id = `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const orderItems = input.items.map(({ product, quantity }, index) => ({
    id: `${id}-item-${index + 1}`,
    order_id: id,
    sku_snapshot: product.sku,
    product_name_snapshot: product.name,
    quantity,
    unit_price: product.selling_price,
    mrp: product.mrp,
  }));
  const mrpTotal = orderItems.reduce((total, item) => total + item.mrp * item.quantity, 0);
  const subtotal = orderItems.reduce((total, item) => total + item.unit_price * item.quantity, 0);
  const order: DemoOrder = {
    id,
    order_number: `GJ-DEMO-${Date.now().toString(36).toUpperCase()}`,
    user_id: "local-demo-customer",
    customer_name: input.customerName.trim(),
    customer_email: input.customerEmail.trim().toLowerCase(),
    customer_phone: input.customerPhone.trim(),
    address_line1: input.addressLine1.trim(),
    address_line2: input.addressLine2.trim(),
    city: input.city.trim(),
    state: input.state.trim(),
    postal_code: input.postalCode.trim(),
    delivery_notes: input.deliveryNotes.trim(),
    mrp_total: mrpTotal,
    savings_total: mrpTotal - subtotal,
    subtotal,
    status: "pending_review",
    payment_method: "cod",
    payment_status: "not_configured",
    created_at: new Date().toISOString(),
    items: orderItems,
  };
  saveDemoOrders([order, ...readDemoOrders()]);
  return order;
}
