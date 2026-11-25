export interface CartClientItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

export const FREE_SHIPPING_THRESHOLD = 50;
export const STANDARD_SHIPPING_FEE = 5.99;

export function calculateCartTotals(
  items: Array<{ price: number; quantity: number }>
) {
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal =
    Math.round(
      items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100
    ) / 100;
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = Math.round((subtotal + shippingFee) * 100) / 100;
  return { totalQuantity, subtotal, shippingFee, total };
}
