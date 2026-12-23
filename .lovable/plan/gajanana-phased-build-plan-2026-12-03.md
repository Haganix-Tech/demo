# GAJANANA – phased build plan

The brief is large, so it is built in phases. Each phase ends with something you can use in the preview.

## Phase 1 – Storefront (this build)
- Lovable Cloud enabled: database, sign-in, image storage.
- Brand look: GAJANANA logo, deep navy, white, gold accents, light grey, premium serif headings + clean body font.
- Mobile home: logo, search, account/wishlist/cart icons, category strip, banner with "Discover Your Favourite Brands" + SHOP NOW, Shop by Category, Shop by Brand, Best Sellers, Trending, New Arrivals, Offers, trust section, footer.
- Fixed bottom bar on mobile (Home, Categories, Wishlist, Account, Cart); horizontal menu on desktop.
- Category pages (Watches, Sunglasses, Home & Kitchen, Bags & Travel) and a page per brand.
- Listing pages: 2 cards per row on mobile, filters (brand, price, discount, availability), sorting.
- Product page: swipeable images, prices, specs, warranty, stock, quantity, sticky Add to Cart on mobile, related + same-brand products.
- Starter catalogue of a few sample products per brand with generated photos, clearly marked as samples for you to replace. No ratings shown until real reviews exist; discounts only where you set an MRP.

## Phase 2 – Accounts, cart, wishlist
- Register / login (email first; phone OTP needs an SMS provider, flagged as pending).
- Cart and wishlist saved to the account, so they follow the customer across devices.
- Profile, saved addresses, coupons in cart.

## Phase 3 – Delivery & checkout with Razorpay
- PIN code checker against admin-managed serviceable PINs, zones, charges and delivery windows.
- Checkout steps: details → address → PIN check → summary → pay.
- Razorpay in test mode: server-side order creation, signature check, webhook, success/failed/pending handling, no duplicate orders. Needs your Razorpay test keys. No Cash on Delivery.

## Phase 4 – Inventory & entities
- Stores/warehouses, per-SKU physical/reserved/available stock, movement history.
- Stock reserved at checkout, released on failure/cancel, deducted at dispatch; no overselling.
- Selling entity (Sri Gajanana Times / Enterprises / Associates) and GST details per product and order.

## Phase 5 – Admin & delivery dashboards
- Admin (role-protected): products with multiple photos, brands, categories, prices, coupons, banners, PINs, orders, staff assignment, CSV import with validation, sales report, support requests.
- Delivery staff app: assigned orders, address + Google Maps link, call customer, status updates, OTP proof of delivery.
- Customer: My Orders, tracking, return requests.

## Needs from you later
- Razorpay test keys (Phase 3), later live keys after approval.
- SMS provider for phone OTP.
- Real product photos, prices, GST numbers and serviceable PIN codes.

## Technical details
- TanStack Start + Lovable Cloud (Postgres, auth, storage), RLS on every table, roles in a separate user_roles table (admin, delivery_staff, customer).
- Core tables: brands, categories, products, product_images, entities, locations, inventory, stock_movements, carts, wishlists, addresses, coupons, delivery_zones, serviceable_pincodes, orders, order_items, payments, deliveries, returns, banners, support_requests.
- SEO-friendly routes: /c/$category, /brand/$brand, /p/$slug.
- Razorpay via server functions + public webhook route with signature verification; keys as secrets.
- Lazy-loaded, sized images; no horizontal scroll; checked at 360–430px widths.
