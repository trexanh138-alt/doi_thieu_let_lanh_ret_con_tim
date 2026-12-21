import React, { createContext, useContext, useState, useMemo } from 'react';
import { Product, PaintColor } from '../types/models';

export interface CartItem {
  key: string;
  productId: string;
  productName: string;
  lineCode: string;
  basePrice: number;
  volumeLiters: number;
  quantity: number;
  unitPrice: number;
  colorName?: string;
  colorCode?: string;
  imageUrl?: string;
}

interface CartContextValue {
  items: CartItem[];
  addToCart: (
    product: Product,
    volumeLiters: number,
    quantity: number,
    color?: PaintColor | null
  ) => void;
  updateQty: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function getVolumeMultiplier(volume: number): number {
  if (volume === 5) return 4.6;
  if (volume === 15) return 13;
  return 1;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addToCart = (
    product: Product,
    volumeLiters: number,
    quantity: number,
    color?: PaintColor | null
  ) => {
    const unitPrice = Math.round(product.basePrice * getVolumeMultiplier(volumeLiters));
    const colorPart = color ? color.code : 'NO-COLOR';
    const key = `${product._id}_${volumeLiters}_${colorPart}`;

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product._id,
          productName: product.name,
          lineCode: product.lineCode,
          basePrice: product.basePrice,
          volumeLiters,
          quantity,
          unitPrice,
          colorName: color?.name,
          colorCode: color?.code,
          imageUrl: product.imageUrl,
        },
      ];
    });
  };

  const updateQty = (key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => setItems([]);

  const { subtotal, shippingFee, totalAmount } = useMemo(() => {
    const sub = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const ship = sub === 0 ? 0 : sub >= 800000 ? 0 : 25000;
    return { subtotal: sub, shippingFee: ship, totalAmount: sub + ship };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
        subtotal,
        shippingFee,
        totalAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}