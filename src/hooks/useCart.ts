import { useCartStore } from "@/stores/cart-store";

export function useCart() {
  const hasHydrated = useCartStore((state) => state._hasHydrated);
  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const getSubtotal = useCartStore((state) => state.getSubtotal);
  const getItemCount = useCartStore((state) => state.getItemCount);

  return {
    items: hasHydrated ? items : [],
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal: hasHydrated ? getSubtotal() : 0,
    itemCount: hasHydrated ? getItemCount() : 0,
    hasHydrated,
  };
}
