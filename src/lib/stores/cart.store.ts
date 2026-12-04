import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

interface CartStoreState {
  items: CartItem[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
  setItems: (items: CartItem[]) => void;
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      addItem: (incoming) =>
        set((state) => {
          const variant = incoming.variant || "Standard";
          const addQty = Math.max(1, incoming.quantity ?? 1);
          const maxStock = Math.max(1, incoming.stock);
          const existing = state.items.find(
            (i) => i.productId === incoming.productId && i.variant === variant
          );

          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === incoming.productId && i.variant === variant
                  ? {
                      ...i,
                      price: incoming.price,
                      stock: incoming.stock,
                      quantity: Math.min(i.quantity + addQty, maxStock),
                    }
                  : i
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                productId: incoming.productId,
                name: incoming.name,
                price: incoming.price,
                image: incoming.image,
                variant,
                quantity: Math.min(addQty, maxStock),
                stock: incoming.stock,
              },
            ],
          };
        }),
      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        })),
      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: Math.min(i.quantity + 1, Math.max(1, i.stock)) }
              : i
          ),
        })),
      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: Math.max(1, i.quantity - 1) }
              : i
          ),
        })),
      clearCart: () => set({ items: [] }),
      setItems: (items) => set({ items }),
    }),
    {
      name: "novamart-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
