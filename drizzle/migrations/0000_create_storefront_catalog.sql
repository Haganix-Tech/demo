-- 1. Role enum & user_roles table
CREATE TYPE public.app_role AS ENUM ('admin', 'delivery_staff', 'customer');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated, service_role;

-- 2. Legal business entities
CREATE TABLE public.legal_entities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  gstin TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.legal_entities TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.legal_entities TO authenticated;
GRANT ALL ON public.legal_entities TO service_role;
ALTER TABLE public.legal_entities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active legal entities"
  ON public.legal_entities FOR SELECT TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage legal entities"
  ON public.legal_entities FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 3. Categories
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active categories"
  ON public.categories FOR SELECT TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage categories"
  ON public.categories FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 4. Brands
CREATE TABLE public.brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  description TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.brands TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.brands TO authenticated;
GRANT ALL ON public.brands TO service_role;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active brands"
  ON public.brands FOR SELECT TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage brands"
  ON public.brands FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 5. Products
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  brand_id UUID NOT NULL REFERENCES public.brands(id) ON DELETE RESTRICT,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  entity_id UUID NOT NULL REFERENCES public.legal_entities(id) ON DELETE RESTRICT,
  description TEXT NOT NULL DEFAULT '',
  mrp INTEGER NOT NULL CHECK (mrp > 0),
  selling_price INTEGER NOT NULL CHECK (selling_price > 0 AND selling_price <= mrp),
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  specifications JSONB NOT NULL DEFAULT '{}'::jsonb,
  warranty_info TEXT NOT NULL DEFAULT '',
  is_bestseller BOOLEAN NOT NULL DEFAULT false,
  is_trending BOOLEAN NOT NULL DEFAULT false,
  is_new_arrival BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_sample BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active products"
  ON public.products FOR SELECT TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage products"
  ON public.products FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_products_category ON public.products(category_id);
CREATE INDEX idx_products_brand ON public.products(brand_id);

-- 6. Product Images
CREATE TABLE public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.product_images TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_images TO authenticated;
GRANT ALL ON public.product_images TO service_role;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view product images"
  ON public.product_images FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage product images"
  ON public.product_images FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_product_images_product ON public.product_images(product_id);

-- 7. Promotional Banners
CREATE TABLE public.banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  cta_label TEXT NOT NULL DEFAULT 'SHOP NOW',
  cta_href TEXT NOT NULL DEFAULT '/c/watches',
  image_url TEXT NOT NULL,
  placement TEXT NOT NULL DEFAULT 'hero',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.banners TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.banners TO authenticated;
GRANT ALL ON public.banners TO service_role;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active banners"
  ON public.banners FOR SELECT TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage banners"
  ON public.banners FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Seed Legal Entities
INSERT INTO public.legal_entities (name, gstin) VALUES
  ('Sri Gajanana Times', NULL),
  ('Sri Gajanana Enterprises', NULL),
  ('Sri Gajanana Associates', NULL);

-- Seed Categories
INSERT INTO public.categories (slug, name, description, image_url, display_order) VALUES
  ('watches', 'Watches', 'Genuine timepieces from trusted Indian and international watchmakers.', '/images/watch-classic.jpg', 1),
  ('sunglasses', 'Sunglasses', 'UV-protected branded eyewear and sunglasses for everyday style.', '/images/sunglasses-aviator.jpg', 2),
  ('home-kitchen', 'Home & Kitchen', 'Dependable cookware and kitchen essentials built for Indian homes.', '/images/kitchen-cookware.jpg', 3),
  ('bags-travel', 'Bags & Travel', 'Durable backpacks, cabin bags, and travel gear for daily commutes and trips.', '/images/bag-backpack.jpg', 4);

-- Seed Brands
INSERT INTO public.brands (slug, name, category_id, description, display_order) VALUES
  ('titan', 'Titan', (SELECT id FROM public.categories WHERE slug = 'watches'), 'Precision-crafted watches from India''s most trusted timepiece maker.', 1),
  ('timex', 'Timex', (SELECT id FROM public.categories WHERE slug = 'watches'), 'Reliable everyday watches combining classic styling with modern craftsmanship.', 2),
  ('fossil', 'Fossil', (SELECT id FROM public.categories WHERE slug = 'watches'), 'Vintage-inspired watches and accessories designed for modern wear.', 3),
  ('fastrack', 'Fastrack', (SELECT id FROM public.categories WHERE slug = 'watches'), 'Contemporary watches and eyewear crafted for bold everyday expression.', 4),
  ('police', 'Police', (SELECT id FROM public.categories WHERE slug = 'watches'), 'Distinctive Italian-designed timepieces and statement sunglasses.', 5),
  ('tommy-hilfiger', 'Tommy Hilfiger', (SELECT id FROM public.categories WHERE slug = 'watches'), 'Classic American cool in signature watches and eyewear.', 6),
  ('guess', 'Guess', (SELECT id FROM public.categories WHERE slug = 'watches'), 'Fashion-forward watches with refined metallic finishes.', 7),
  ('prestige', 'Prestige', (SELECT id FROM public.categories WHERE slug = 'home-kitchen'), 'Trusted Indian kitchenware, pressure cookers, and cookware.', 8),
  ('wildcraft', 'Wildcraft', (SELECT id FROM public.categories WHERE slug = 'bags-travel'), 'Rugged backpacks, travel duffles, and lifestyle bags engineered for durability.', 9);

-- Seed Banners
INSERT INTO public.banners (title, subtitle, cta_label, cta_href, image_url, placement, display_order) VALUES
  ('Discover Your Favourite Brands', 'Shop watches, sunglasses, kitchen essentials and travel accessories from brands you trust.', 'SHOP NOW', '/c/watches', '/images/hero-gajanana.jpg', 'hero', 1),
  ('Prestige Kitchen Essentials', 'Genuine pressure cookers and non-stick cookware stocked directly by Gajanana Group.', 'EXPLORE KITCHEN', '/c/home-kitchen', '/images/kitchen-cookware.jpg', 'promo', 2),
  ('Wildcraft Travel Ready', 'Ergonomic backpacks and weekend duffles built for daily commutes and journeys.', 'SHOP BAGS', '/c/bags-travel', '/images/bag-duffle.jpg', 'promo', 3);

-- Seed Starter Sample Catalogue Products (marked is_sample = true)
INSERT INTO public.products (
  sku, slug, name, brand_id, category_id, entity_id, description,
  mrp, selling_price, stock_quantity, specifications, warranty_info,
  is_bestseller, is_trending, is_new_arrival, is_featured, is_sample
) VALUES
  (
    'GJ-TIT-001', 'titan-regalia-navy-dial-steel', 'Titan Regalia Navy Dial Stainless Steel Watch',
    (SELECT id FROM public.brands WHERE slug = 'titan'),
    (SELECT id FROM public.categories WHERE slug = 'watches'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Times'),
    'Sample listing: Classic navy sunray dial paired with a brushed stainless steel bracelet and date window.',
    6995, 5995, 14,
    '{"Movement":"Quartz","Case Material":"Stainless Steel","Strap":"Stainless Steel","Water Resistance":"50m","Dial Colour":"Deep Navy"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    true, true, false, true, true
  ),
  (
    'GJ-TMX-001', 'timex-marlin-chronograph-leather', 'Timex Classic Gold-Tone Chronograph Leather Watch',
    (SELECT id FROM public.brands WHERE slug = 'timex'),
    (SELECT id FROM public.categories WHERE slug = 'watches'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Times'),
    'Sample listing: Warm gold-tone bezel with chronograph subdials and stitched brown leather strap.',
    5495, 4695, 9,
    '{"Movement":"Quartz Chronograph","Case Diameter":"40 mm","Strap":"Leather","Water Resistance":"30m"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    true, false, true, true, true
  ),
  (
    'GJ-FOS-001', 'fossil-grant-chronograph-gold-brown', 'Fossil Heritage Chronograph Brown Leather Watch',
    (SELECT id FROM public.brands WHERE slug = 'fossil'),
    (SELECT id FROM public.categories WHERE slug = 'watches'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Times'),
    'Sample listing: Structured chronograph dial with Roman numerals and a rich tan leather strap.',
    11995, 9995, 6,
    '{"Movement":"Quartz Chronograph","Case Diameter":"44 mm","Strap":"Genuine Leather","Water Resistance":"50m"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    true, true, false, true, true
  ),
  (
    'GJ-FAS-001', 'fastrack-stunning-black-analog', 'Fastrack Matte Black Everyday Analog Watch',
    (SELECT id FROM public.brands WHERE slug = 'fastrack'),
    (SELECT id FROM public.categories WHERE slug = 'watches'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Times'),
    'Sample listing: Lightweight matte black case with high-contrast hour markers and silicone strap.',
    2795, 2495, 18,
    '{"Movement":"Quartz","Case Material":"Metal Alloy","Strap":"Silicone","Water Resistance":"30m"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    false, true, true, false, true
  ),
  (
    'GJ-POL-001', 'police-urbane-black-chronograph', 'Police Urbane Black Multi-Dial Watch',
    (SELECT id FROM public.brands WHERE slug = 'police'),
    (SELECT id FROM public.categories WHERE slug = 'watches'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Times'),
    'Sample listing: Bold dark-plated case with textured dial and multi-function subdials.',
    13995, 11895, 5,
    '{"Movement":"Quartz Multi-Function","Case Diameter":"45 mm","Strap":"Leather","Water Resistance":"50m"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    false, true, false, true, true
  ),
  (
    'GJ-TH-001', 'tommy-hilfiger-navy-steel-dress', 'Tommy Hilfiger Signature Navy Dial Steel Watch',
    (SELECT id FROM public.brands WHERE slug = 'tommy-hilfiger'),
    (SELECT id FROM public.categories WHERE slug = 'watches'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Times'),
    'Sample listing: Clean navy dress dial with signature accent hands and polished steel link bracelet.',
    12500, 10625, 7,
    '{"Movement":"Quartz","Case Diameter":"42 mm","Strap":"Stainless Steel","Water Resistance":"50m"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    false, false, true, true, true
  ),
  (
    'GJ-GUE-001', 'guess-crest-gold-accent-watch', 'Guess Crest Gold-Tone Dress Watch',
    (SELECT id FROM public.brands WHERE slug = 'guess'),
    (SELECT id FROM public.categories WHERE slug = 'watches'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Times'),
    'Sample listing: Refined gold-tone dress watch designed for festive and formal occasions.',
    10995, 9495, 4,
    '{"Movement":"Quartz","Case Finish":"Gold-Tone","Strap":"Leather","Water Resistance":"30m"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    false, false, true, false, true
  ),
  (
    'GJ-SUN-001', 'police-aviator-gold-polarized-sunglasses', 'Police Gold Frame Polarized Aviator Sunglasses',
    (SELECT id FROM public.brands WHERE slug = 'police'),
    (SELECT id FROM public.categories WHERE slug = 'sunglasses'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Associates'),
    'Sample listing: Lightweight gold-tone metal aviator frame with polarized UV-protective lenses.',
    6490, 5490, 11,
    '{"Frame Shape":"Aviator","Lens Protection":"UV400 Polarized","Frame Material":"Metal","Fit":"Medium"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    true, true, false, true, true
  ),
  (
    'GJ-SUN-002', 'fastrack-classic-tortoise-wayfarer', 'Fastrack Classic Tortoise Square Sunglasses',
    (SELECT id FROM public.brands WHERE slug = 'fastrack'),
    (SELECT id FROM public.categories WHERE slug = 'sunglasses'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Associates'),
    'Sample listing: Everyday tortoise-finish square frame with tinted UV-protected lenses.',
    1899, 1599, 20,
    '{"Frame Shape":"Square","Lens Protection":"UV400","Frame Material":"Acetate","Fit":"Medium"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    false, true, true, false, true
  ),
  (
    'GJ-SUN-003', 'tommy-hilfiger-navy-aviator-eyewear', 'Tommy Hilfiger Navy Rim Aviator Sunglasses',
    (SELECT id FROM public.brands WHERE slug = 'tommy-hilfiger'),
    (SELECT id FROM public.categories WHERE slug = 'sunglasses'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Associates'),
    'Sample listing: Sleek metal aviator sunglasses with subtle navy temple accents.',
    7290, 6290, 8,
    '{"Frame Shape":"Aviator","Lens Protection":"UV400","Frame Material":"Metal","Fit":"Medium-Large"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    false, false, true, true, true
  ),
  (
    'GJ-PRE-001', 'prestige-svachh-stainless-pressure-cooker-5l', 'Prestige Svachh Stainless Steel Pressure Cooker 5L',
    (SELECT id FROM public.brands WHERE slug = 'prestige'),
    (SELECT id FROM public.categories WHERE slug = 'home-kitchen'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Enterprises'),
    'Sample listing: Deep lid spillage-control stainless steel pressure cooker compatible with gas and induction.',
    3995, 3395, 16,
    '{"Capacity":"5 Litres","Material":"Stainless Steel","Base":"Induction & Gas Compatible","Lid Type":"Outer Lid"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    true, true, false, true, true
  ),
  (
    'GJ-PRE-002', 'prestige-omega-deluxe-granite-kadai-24cm', 'Prestige Omega Deluxe Granite Non-Stick Kadai with Lid',
    (SELECT id FROM public.brands WHERE slug = 'prestige'),
    (SELECT id FROM public.categories WHERE slug = 'home-kitchen'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Enterprises'),
    'Sample listing: Durable 5-layer granite-finish non-stick kadai with tempered glass lid.',
    2295, 1895, 12,
    '{"Diameter":"24 cm","Coating":"5-Layer Non-Stick","Lid":"Tempered Glass","Base":"Induction & Gas Compatible"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    true, false, true, true, true
  ),
  (
    'GJ-WLD-001', 'wildcraft-wiki-laptop-backpack-32l', 'Wildcraft Navy Padded Laptop & Commute Backpack 32L',
    (SELECT id FROM public.brands WHERE slug = 'wildcraft'),
    (SELECT id FROM public.categories WHERE slug = 'bags-travel'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Associates'),
    'Sample listing: Water-repellent daily backpack with cushioned 15.6-inch laptop sleeve and ergonomic straps.',
    2499, 2099, 15,
    '{"Capacity":"32 Litres","Laptop Sleeve":"Up to 15.6 inch","Material":"Polyester","Compartments":"3 Main"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    true, true, false, true, true
  ),
  (
    'GJ-WLD-002', 'wildcraft-cabin-weekend-duffle-45l', 'Wildcraft Cabin Travel Duffle Bag 45L',
    (SELECT id FROM public.brands WHERE slug = 'wildcraft'),
    (SELECT id FROM public.categories WHERE slug = 'bags-travel'),
    (SELECT id FROM public.legal_entities WHERE name = 'Sri Gajanana Associates'),
    'Sample listing: Spacious weekend travel duffle with reinforced base, shoe pocket, and detachable shoulder strap.',
    3299, 2799, 10,
    '{"Capacity":"45 Litres","Material":"Ripstop Nylon","Carry Options":"Twin Handles & Shoulder Strap","Cabin Friendly":"Yes"}'::jsonb,
    'Brand warranty details as provided on the official GST invoice.',
    false, false, true, true, true
  );

-- Seed Product Images (2 images per product for swipe gallery demonstration)
INSERT INTO public.product_images (product_id, image_url, alt_text, display_order)
SELECT id, '/images/watch-classic.jpg', name || ' - front view', 1 FROM public.products WHERE sku IN ('GJ-TIT-001', 'GJ-TH-001')
UNION ALL
SELECT id, '/images/watch-chrono.jpg', name || ' - detail angle', 2 FROM public.products WHERE sku IN ('GJ-TIT-001', 'GJ-TH-001')
UNION ALL
SELECT id, '/images/watch-chrono.jpg', name || ' - front view', 1 FROM public.products WHERE sku IN ('GJ-TMX-001', 'GJ-FOS-001', 'GJ-GUE-001')
UNION ALL
SELECT id, '/images/watch-classic.jpg', name || ' - side view', 2 FROM public.products WHERE sku IN ('GJ-TMX-001', 'GJ-FOS-001', 'GJ-GUE-001')
UNION ALL
SELECT id, '/images/watch-sport.jpg', name || ' - front view', 1 FROM public.products WHERE sku IN ('GJ-FAS-001', 'GJ-POL-001')
UNION ALL
SELECT id, '/images/watch-classic.jpg', name || ' - dial closeup', 2 FROM public.products WHERE sku IN ('GJ-FAS-001', 'GJ-POL-001')
UNION ALL
SELECT id, '/images/sunglasses-aviator.jpg', name || ' - front view', 1 FROM public.products WHERE sku IN ('GJ-SUN-001', 'GJ-SUN-003')
UNION ALL
SELECT id, '/images/sunglasses-wayfarer.jpg', name || ' - alternate angle', 2 FROM public.products WHERE sku IN ('GJ-SUN-001', 'GJ-SUN-003')
UNION ALL
SELECT id, '/images/sunglasses-wayfarer.jpg', name || ' - front view', 1 FROM public.products WHERE sku = 'GJ-SUN-002'
UNION ALL
SELECT id, '/images/sunglasses-aviator.jpg', name || ' - side view', 2 FROM public.products WHERE sku = 'GJ-SUN-002'
UNION ALL
SELECT id, '/images/kitchen-cookware.jpg', name || ' - front view', 1 FROM public.products WHERE sku = 'GJ-PRE-001'
UNION ALL
SELECT id, '/images/kitchen-pan.jpg', name || ' - cookware angle', 2 FROM public.products WHERE sku = 'GJ-PRE-001'
UNION ALL
SELECT id, '/images/kitchen-pan.jpg', name || ' - front view', 1 FROM public.products WHERE sku = 'GJ-PRE-002'
UNION ALL
SELECT id, '/images/kitchen-cookware.jpg', name || ' - kitchen view', 2 FROM public.products WHERE sku = 'GJ-PRE-002'
UNION ALL
SELECT id, '/images/bag-backpack.jpg', name || ' - front view', 1 FROM public.products WHERE sku = 'GJ-WLD-001'
UNION ALL
SELECT id, '/images/bag-duffle.jpg', name || ' - travel collection', 2 FROM public.products WHERE sku = 'GJ-WLD-001'
UNION ALL
SELECT id, '/images/bag-duffle.jpg', name || ' - front view', 1 FROM public.products WHERE sku = 'GJ-WLD-002'
UNION ALL
SELECT id, '/images/bag-backpack.jpg', name || ' - travel collection', 2 FROM public.products WHERE sku = 'GJ-WLD-002';
