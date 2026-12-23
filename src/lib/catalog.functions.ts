import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { resolveSupabasePublicConfig } from "@/lib/supabase-public-config";
import { demoHomeData } from "@/lib/demo-catalog";
import { isAdminDemoMode } from "@/lib/admin-demo-mode";

function createPublicSupabase() {
  const { url, key } = resolveSupabasePublicConfig();
  if (!url || !key) throw new Error("Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export interface ProductDTO {
  id: string;
  sku: string;
  slug: string;
  name: string;
  description: string;
  mrp: number;
  selling_price: number;
  stock_quantity: number;
  specifications: Record<string, string>;
  warranty_info: string;
  is_bestseller: boolean;
  is_trending: boolean;
  is_new_arrival: boolean;
  is_featured: boolean;
  is_sample: boolean;
  brand: { id: string; slug: string; name: string };
  category: { id: string; slug: string; name: string };
  entity: { id: string; name: string; gstin: string | null };
  images: { id: string; image_url: string; alt_text: string; display_order: number }[];
}

export interface CategoryDTO {
  id: string;
  slug: string;
  name: string;
  description: string;
  image_url: string;
  display_order: number;
}

export interface BrandDTO {
  id: string;
  slug: string;
  name: string;
  category_id: string | null;
  description: string;
  display_order: number;
}

export interface BannerDTO {
  id: string;
  title: string;
  subtitle: string;
  cta_label: string;
  cta_href: string;
  image_url: string;
  placement: string;
  display_order: number;
}

const PRODUCT_SELECT = `
  id, sku, slug, name, description, mrp, selling_price, stock_quantity,
  specifications, warranty_info, is_bestseller, is_trending, is_new_arrival,
  is_featured, is_sample,
  brands!inner(id, slug, name),
  categories!inner(id, slug, name),
  legal_entities!inner(id, name, gstin),
  product_images(id, image_url, alt_text, display_order)
`;

type ProductRow = Pick<
  Database["public"]["Tables"]["products"]["Row"],
  | "id"
  | "sku"
  | "slug"
  | "name"
  | "description"
  | "mrp"
  | "selling_price"
  | "stock_quantity"
  | "specifications"
  | "warranty_info"
  | "is_bestseller"
  | "is_trending"
  | "is_new_arrival"
  | "is_featured"
  | "is_sample"
> & {
  brands: ProductDTO["brand"];
  categories: ProductDTO["category"];
  legal_entities: ProductDTO["entity"];
  product_images: ProductDTO["images"];
};

function mapProduct(row: ProductRow): ProductDTO {
  const specs =
    row.specifications &&
    typeof row.specifications === "object" &&
    !Array.isArray(row.specifications)
      ? (row.specifications as Record<string, string>)
      : {};
  const images = Array.isArray(row.product_images)
    ? [...row.product_images].sort((a, b) => a.display_order - b.display_order)
    : [];
  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    name: row.name,
    description: row.description,
    mrp: row.mrp,
    selling_price: row.selling_price,
    stock_quantity: row.stock_quantity,
    specifications: specs,
    warranty_info: row.warranty_info,
    is_bestseller: row.is_bestseller,
    is_trending: row.is_trending,
    is_new_arrival: row.is_new_arrival,
    is_featured: row.is_featured,
    is_sample: row.is_sample,
    brand: row.brands,
    category: row.categories,
    entity: row.legal_entities,
    images,
  };
}

export const getHomeData = createServerFn({ method: "GET" }).handler(async () => {
  if (isAdminDemoMode) return demoHomeData;
  const sb = createPublicSupabase();
  const [catRes, brandRes, bannerRes, prodRes] = await Promise.all([
    sb
      .from("categories")
      .select("id, slug, name, description, image_url, display_order")
      .eq("is_active", true)
      .order("display_order"),
    sb
      .from("brands")
      .select("id, slug, name, category_id, description, display_order")
      .eq("is_active", true)
      .order("display_order"),
    sb
      .from("banners")
      .select("id, title, subtitle, cta_label, cta_href, image_url, placement, display_order")
      .eq("is_active", true)
      .order("display_order"),
    sb
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("is_active", true)
      .order("created_at", { ascending: false }),
  ]);
  if (catRes.error) throw new Error(catRes.error.message);
  if (brandRes.error) throw new Error(brandRes.error.message);
  if (bannerRes.error) throw new Error(bannerRes.error.message);
  if (prodRes.error) throw new Error(prodRes.error.message);
  return {
    categories: (catRes.data ?? []) as CategoryDTO[],
    brands: (brandRes.data ?? []) as BrandDTO[],
    banners: (bannerRes.data ?? []) as BannerDTO[],
    products: (prodRes.data ?? []).map(mapProduct),
  };
});

export const getCatalogByCategory = createServerFn({ method: "GET" })
  .inputValidator((input: { categorySlug: string }) => input)
  .handler(async ({ data }) => {
    if (isAdminDemoMode) {
      const category =
        demoHomeData.categories.find((item) => item.slug === data.categorySlug) ?? null;
      return {
        category,
        brands: demoHomeData.brands,
        products: category
          ? demoHomeData.products.filter((product) => product.category.slug === category.slug)
          : [],
      };
    }
    const sb = createPublicSupabase();
    const [catRes, brandsRes] = await Promise.all([
      sb
        .from("categories")
        .select("id, slug, name, description, image_url, display_order")
        .eq("slug", data.categorySlug)
        .eq("is_active", true)
        .maybeSingle(),
      sb
        .from("brands")
        .select("id, slug, name, category_id, description, display_order")
        .eq("is_active", true)
        .order("display_order"),
    ]);
    if (catRes.error) throw new Error(catRes.error.message);
    if (!catRes.data) return { category: null, brands: [], products: [] };
    const prodRes = await sb
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("category_id", catRes.data.id)
      .eq("is_active", true)
      .order("created_at", { ascending: false });
    if (prodRes.error) throw new Error(prodRes.error.message);
    return {
      category: catRes.data as CategoryDTO,
      brands: (brandsRes.data ?? []) as BrandDTO[],
      products: (prodRes.data ?? []).map(mapProduct),
    };
  });

export const getCatalogByBrand = createServerFn({ method: "GET" })
  .inputValidator((input: { brandSlug: string }) => input)
  .handler(async ({ data }) => {
    if (isAdminDemoMode) {
      const brand = demoHomeData.brands.find((item) => item.slug === data.brandSlug) ?? null;
      return {
        brand,
        products: brand
          ? demoHomeData.products.filter((product) => product.brand.slug === brand.slug)
          : [],
      };
    }
    const sb = createPublicSupabase();
    const brandRes = await sb
      .from("brands")
      .select("id, slug, name, category_id, description, display_order")
      .eq("slug", data.brandSlug)
      .eq("is_active", true)
      .maybeSingle();
    if (brandRes.error) throw new Error(brandRes.error.message);
    if (!brandRes.data) return { brand: null, products: [] };
    const prodRes = await sb
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("brand_id", brandRes.data.id)
      .eq("is_active", true)
      .order("created_at", { ascending: false });
    if (prodRes.error) throw new Error(prodRes.error.message);
    return {
      brand: brandRes.data as BrandDTO,
      products: (prodRes.data ?? []).map(mapProduct),
    };
  });

export const getProductBySlug = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => input)
  .handler(async ({ data }) => {
    if (isAdminDemoMode) {
      const product = demoHomeData.products.find((item) => item.slug === data.slug) ?? null;
      return {
        product,
        related: product
          ? demoHomeData.products.filter(
              (item) => item.category.slug === product.category.slug && item.id !== product.id,
            )
          : [],
        sameBrand: product
          ? demoHomeData.products.filter(
              (item) => item.brand.slug === product.brand.slug && item.id !== product.id,
            )
          : [],
      };
    }
    const sb = createPublicSupabase();
    const res = await sb
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("slug", data.slug)
      .eq("is_active", true)
      .maybeSingle();
    if (res.error) throw new Error(res.error.message);
    if (!res.data) return { product: null, related: [], sameBrand: [] };
    const product = mapProduct(res.data);
    const [relRes, brandRes] = await Promise.all([
      sb
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("category_id", product.category.id)
        .neq("id", product.id)
        .eq("is_active", true)
        .limit(4),
      sb
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("brand_id", product.brand.id)
        .neq("id", product.id)
        .eq("is_active", true)
        .limit(4),
    ]);
    return {
      product,
      related: (relRes.data ?? []).map(mapProduct),
      sameBrand: (brandRes.data ?? []).map(mapProduct),
    };
  });

export const searchCatalog = createServerFn({ method: "GET" })
  .inputValidator((input: { q?: string | undefined }) => input)
  .handler(async ({ data }) => {
    if (isAdminDemoMode) {
      const term = (data.q ?? "").trim().toLowerCase();
      return {
        products: term
          ? demoHomeData.products.filter(
              (product) =>
                product.name.toLowerCase().includes(term) ||
                product.brand.name.toLowerCase().includes(term) ||
                product.category.name.toLowerCase().includes(term) ||
                product.sku.toLowerCase().includes(term),
            )
          : demoHomeData.products,
        brands: demoHomeData.brands,
        categories: demoHomeData.categories,
      };
    }
    const sb = createPublicSupabase();
    const [prodRes, brandsRes, catsRes] = await Promise.all([
      sb
        .from("products")
        .select(PRODUCT_SELECT)
        .eq("is_active", true)
        .order("created_at", { ascending: false }),
      sb
        .from("brands")
        .select("id, slug, name, category_id, description, display_order")
        .eq("is_active", true)
        .order("display_order"),
      sb
        .from("categories")
        .select("id, slug, name, description, image_url, display_order")
        .eq("is_active", true)
        .order("display_order"),
    ]);
    const all = (prodRes.data ?? []).map(mapProduct);
    const term = (data.q ?? "").trim().toLowerCase();
    const products = term
      ? all.filter(
          (p) =>
            p.name.toLowerCase().includes(term) ||
            p.brand.name.toLowerCase().includes(term) ||
            p.category.name.toLowerCase().includes(term) ||
            p.sku.toLowerCase().includes(term),
        )
      : all;
    return {
      products,
      brands: (brandsRes.data ?? []) as BrandDTO[],
      categories: (catsRes.data ?? []) as CategoryDTO[],
    };
  });
