import type { BannerDTO, BrandDTO, CategoryDTO, ProductDTO } from "@/lib/catalog.functions";

const watchesCategory: CategoryDTO = {
  id: "demo-category-watches",
  slug: "watches",
  name: "Watches",
  description: "Everyday and classic timepieces",
  image_url: "/images/watch-classic.jpg",
  display_order: 1,
};
const sunglassesCategory: CategoryDTO = {
  id: "demo-category-sunglasses",
  slug: "sunglasses",
  name: "Sunglasses",
  description: "Frames for everyday wear",
  image_url: "/images/sunglasses-aviator.jpg",
  display_order: 2,
};
const kitchenCategory: CategoryDTO = {
  id: "demo-category-home-kitchen",
  slug: "home-kitchen",
  name: "Home & Kitchen",
  description: "Cookware for your home",
  image_url: "/images/kitchen-pan.jpg",
  display_order: 3,
};
const bagsCategory: CategoryDTO = {
  id: "demo-category-bags-travel",
  slug: "bags-travel",
  name: "Bags & Travel",
  description: "Bags for work and travel",
  image_url: "/images/bag-backpack.jpg",
  display_order: 4,
};
const categories = [watchesCategory, sunglassesCategory, kitchenCategory, bagsCategory];

const titanBrand: BrandDTO = {
  id: "demo-brand-titan",
  slug: "titan",
  name: "Titan",
  category_id: watchesCategory.id,
  description: "Classic timepieces",
  display_order: 1,
};
const fastrackBrand: BrandDTO = {
  id: "demo-brand-fastrack",
  slug: "fastrack",
  name: "Fastrack",
  category_id: sunglassesCategory.id,
  description: "Everyday eyewear",
  display_order: 2,
};
const prestigeBrand: BrandDTO = {
  id: "demo-brand-prestige",
  slug: "prestige",
  name: "Prestige",
  category_id: kitchenCategory.id,
  description: "Home cookware",
  display_order: 3,
};
const wildcraftBrand: BrandDTO = {
  id: "demo-brand-wildcraft",
  slug: "wildcraft",
  name: "Wildcraft",
  category_id: bagsCategory.id,
  description: "Travel bags",
  display_order: 4,
};
const brands = [titanBrand, fastrackBrand, prestigeBrand, wildcraftBrand];

const entity = {
  id: "demo-entity",
  name: "Sri Gajanana Times",
  gstin: null,
};

function product(
  details: Omit<ProductDTO, "entity" | "images"> & { image: string; alt: string },
): ProductDTO {
  const { image, alt, ...productDetails } = details;
  return {
    ...productDetails,
    entity,
    images: [
      {
        id: `${productDetails.id}-image`,
        image_url: image,
        alt_text: alt,
        display_order: 0,
      },
    ],
  };
}

const products: ProductDTO[] = [
  product({
    id: "demo-product-watch",
    sku: "DEMO-WATCH-001",
    slug: "demo-classic-watch",
    name: "Classic Steel Watch",
    description: "A classic stainless-steel watch for everyday wear.",
    mrp: 5999,
    selling_price: 4499,
    stock_quantity: 10,
    specifications: { case: "Stainless steel", display: "Analog" },
    warranty_info: "Demo listing",
    is_bestseller: true,
    is_trending: true,
    is_new_arrival: true,
    is_featured: true,
    is_sample: true,
    brand: { id: titanBrand.id, slug: titanBrand.slug, name: titanBrand.name },
    category: {
      id: watchesCategory.id,
      slug: watchesCategory.slug,
      name: watchesCategory.name,
    },
    image: "/images/watch-classic.jpg",
    alt: "Classic steel watch",
  }),
  product({
    id: "demo-product-sunglasses",
    sku: "DEMO-SUN-001",
    slug: "demo-aviator-sunglasses",
    name: "Aviator Sunglasses",
    description: "Lightweight aviator sunglasses for a sunny day.",
    mrp: 2499,
    selling_price: 1799,
    stock_quantity: 12,
    specifications: { frame: "Metal", style: "Aviator" },
    warranty_info: "Demo listing",
    is_bestseller: true,
    is_trending: false,
    is_new_arrival: true,
    is_featured: true,
    is_sample: true,
    brand: { id: fastrackBrand.id, slug: fastrackBrand.slug, name: fastrackBrand.name },
    category: {
      id: sunglassesCategory.id,
      slug: sunglassesCategory.slug,
      name: sunglassesCategory.name,
    },
    image: "/images/sunglasses-aviator.jpg",
    alt: "Aviator sunglasses",
  }),
  product({
    id: "demo-product-cookware",
    sku: "DEMO-KIT-001",
    slug: "demo-cookware-set",
    name: "Everyday Cookware Set",
    description: "A versatile cookware set for a home kitchen.",
    mrp: 3999,
    selling_price: 2999,
    stock_quantity: 8,
    specifications: { pieces: "3", coating: "Non-stick" },
    warranty_info: "Demo listing",
    is_bestseller: false,
    is_trending: true,
    is_new_arrival: false,
    is_featured: true,
    is_sample: true,
    brand: { id: prestigeBrand.id, slug: prestigeBrand.slug, name: prestigeBrand.name },
    category: { id: kitchenCategory.id, slug: kitchenCategory.slug, name: kitchenCategory.name },
    image: "/images/kitchen-pan.jpg",
    alt: "Non-stick cookware",
  }),
  product({
    id: "demo-product-backpack",
    sku: "DEMO-BAG-001",
    slug: "demo-travel-backpack",
    name: "Travel Daypack",
    description: "A practical daypack for short trips and everyday use.",
    mrp: 2999,
    selling_price: 2199,
    stock_quantity: 9,
    specifications: { capacity: "25 L", use: "Travel" },
    warranty_info: "Demo listing",
    is_bestseller: false,
    is_trending: true,
    is_new_arrival: true,
    is_featured: false,
    is_sample: true,
    brand: { id: wildcraftBrand.id, slug: wildcraftBrand.slug, name: wildcraftBrand.name },
    category: { id: bagsCategory.id, slug: bagsCategory.slug, name: bagsCategory.name },
    image: "/images/bag-backpack.jpg",
    alt: "Travel daypack",
  }),
];

const banners: BannerDTO[] = [];

export const demoHomeData = { categories, brands, banners, products };
