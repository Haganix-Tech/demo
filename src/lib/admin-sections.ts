export const adminSections = [
  {
    slug: "products",
    title: "Products",
    description: "Your product catalogue and listing status.",
  },
  { slug: "orders", title: "Orders", description: "Customer purchases and order fulfilment." },
  { slug: "customers", title: "Customers", description: "Registered customer profiles." },
  { slug: "payments", title: "Payments", description: "Payment collections and reconciliation." },
  { slug: "inventory", title: "Inventory", description: "Stock quantities across your catalogue." },
  {
    slug: "delivery",
    title: "Delivery",
    description: "Bengaluru delivery and serviceable PIN codes.",
  },
  { slug: "offers", title: "Offers", description: "Approved promotions and campaign records." },
  { slug: "reports", title: "Reports", description: "Catalogue and inventory overview." },
] as const;

export function findAdminSection(slug: string) {
  return adminSections.find((section) => section.slug === slug);
}

export function isAdminPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export function adminMeta(title: string, description: string) {
  return [
    { title: `${title} – GAJANANA Admin` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} – GAJANANA Admin` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ];
}
