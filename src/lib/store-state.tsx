import * as React from "react";
import { toast } from "sonner";
import type { ProductDTO } from "./catalog.functions";

export interface CartItem {
  product: ProductDTO;
  quantity: number;
}

interface StoreStateContextValue {
  cart: CartItem[];
  cartHydrated: boolean;
  wishlist: ProductDTO[];
  cartCount: number;
  wishlistCount: number;
  addToCart: (product: ProductDTO, quantity?: number) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (product: ProductDTO) => void;
  isWishlisted: (productId: string) => boolean;
}

const StoreStateContext = React.createContext<StoreStateContextValue | null>(null);
const CART_KEY = "gajanana_cart_v1";
const WISHLIST_KEY = "gajanana_wishlist_v1";

export function StoreStateProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [wishlist, setWishlist] = React.useState<ProductDTO[]>([]);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_KEY);
      const rawWish = localStorage.getItem(WISHLIST_KEY);
      if (rawCart) setCart(JSON.parse(rawCart) as CartItem[]);
      if (rawWish) setWishlist(JSON.parse(rawWish) as ProductDTO[]);
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  const addToCart = React.useCallback((product: ProductDTO, quantity = 1) => {
    if (product.stock_quantity <= 0) {
      toast.error("This item is currently out of stock.");
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock_quantity, existing.quantity + quantity);
        return prev.map((i) => (i.product.id === product.id ? { ...i, quantity: nextQty } : i));
      }
      return [
        ...prev,
        { product, quantity: Math.min(product.stock_quantity, Math.max(1, quantity)) },
      ];
    });
    toast.success(`Added ${product.name} to cart`);
  }, []);

  const updateCartQty = React.useCallback((productId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.product.id !== productId);
      return prev.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(i.product.stock_quantity || 1, quantity) }
          : i,
      );
    });
  }, []);

  const removeFromCart = React.useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const clearCart = React.useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = React.useCallback((product: ProductDTO) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        toast("Removed from wishlist");
        return prev.filter((p) => p.id !== product.id);
      }
      toast.success("Saved to wishlist");
      return [...prev, product];
    });
  }, []);

  const isWishlisted = React.useCallback(
    (productId: string) => wishlist.some((p) => p.id === productId),
    [wishlist],
  );

  const cartCount = React.useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const wishlistCount = wishlist.length;

  return (
    <StoreStateContext.Provider
      value={{
        cart,
        cartHydrated: hydrated,
        wishlist,
        cartCount,
        wishlistCount,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </StoreStateContext.Provider>
  );
}

export function useStoreState() {
  const ctx = React.useContext(StoreStateContext);
  if (!ctx) throw new Error("useStoreState must be used inside StoreStateProvider");
  return ctx;
}
