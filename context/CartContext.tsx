"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { CartProduct, OrderCustomerInfo, PlacedOrder } from "@/types/cart";
import { createSupabaseOrder } from "@/lib/supabase";

interface CartContextType {
  cartItems: CartProduct[];
  isHydrated: boolean;
  addItem: (product: Omit<CartProduct, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string | number) => void;
  increaseQuantity: (productId: string | number) => void;
  decreaseQuantity: (productId: string | number) => void;
  toggleItem: (product: Omit<CartProduct, "quantity"> & { quantity?: number }) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartItemCount: () => number;
  isInCart: (productId: string | number) => boolean;
  lastPlacedOrder: PlacedOrder | null;
  placeOrderInSupabase: (customer: OrderCustomerInfo) => Promise<PlacedOrder>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = "restaurant_cart_items_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartProduct[]>([]);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<PlacedOrder | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  // SSR-safe hydration from localStorage on initial client mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
    } catch (err) {
      console.error("Error reading cart from localStorage:", err);
    }
    setIsHydrated(true);
  }, []);

  // Save cart to localStorage whenever cartItems updates
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (err) {
      console.error("Error saving cart to localStorage:", err);
    }
  }, [cartItems, isHydrated]);

  // Add item or increase quantity if already present (prevents duplicate entries)
  const addItem = (
    product: Omit<CartProduct, "quantity"> & { quantity?: number }
  ) => {
    const qtyToAdd = product.quantity && product.quantity > 0 ? product.quantity : 1;
    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prevItems];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + qtyToAdd,
        };
        return updated;
      } else {
        return [
          ...prevItems,
          {
            id: product.id,
            title: product.title,
            price: product.price,
            numericPrice: product.numericPrice,
            image: product.image,
            quantity: qtyToAdd,
          },
        ];
      }
    });
  };

  // Toggle item presence (useful for SELECT button toggles)
  const toggleItem = (
    product: Omit<CartProduct, "quantity"> & { quantity?: number }
  ) => {
    setCartItems((prevItems) => {
      const exists = prevItems.some((item) => item.id === product.id);
      if (exists) {
        return prevItems.filter((item) => item.id !== product.id);
      } else {
        return [
          ...prevItems,
          {
            id: product.id,
            title: product.title,
            price: product.price,
            numericPrice: product.numericPrice,
            image: product.image,
            quantity: 1,
          },
        ];
      }
    });
  };

  const removeItem = (productId: string | number) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== productId));
  };

  const increaseQuantity = (productId: string | number) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decreaseQuantity = (productId: string | number) => {
    setCartItems((prevItems) =>
      prevItems
        .map((item) => {
          if (item.id === productId) {
            const newQty = item.quantity - 1;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter((item): item is CartProduct => item !== null)
    );
  };

  const clearCart = () => {
    setCartItems([]);
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch (err) {
      console.error("Error clearing cart from localStorage:", err);
    }
  };

  const getCartTotal = (): number => {
    return cartItems.reduce(
      (sum, item) => sum + item.numericPrice * item.quantity,
      0
    );
  };

  const getCartItemCount = (): number => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const isInCart = (productId: string | number): boolean => {
    return cartItems.some((item) => item.id === productId);
  };

  // Asynchronously creates real order in Supabase & clears cart ONLY upon confirmed database insertion
  const placeOrderInSupabase = async (
    customer: OrderCustomerInfo
  ): Promise<PlacedOrder> => {
    if (cartItems.length === 0) {
      throw new Error("Your cart is empty. Please select products first.");
    }

    const subtotal = getCartTotal();
    const total = subtotal;

    // Execute real database order insertion
    const dbOrder = await createSupabaseOrder(
      customer,
      cartItems,
      subtotal,
      total
    );

    const placedOrder: PlacedOrder = {
      orderNumber: dbOrder.order_number,
      customer,
      items: [...cartItems],
      subtotal,
      total,
      createdAt: new Date(dbOrder.created_at || Date.now()).toLocaleTimeString(
        [],
        { hour: "2-digit", minute: "2-digit" }
      ),
      dbId: dbOrder.id,
    };

    setLastPlacedOrder(placedOrder);
    clearCart();
    return placedOrder;
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isHydrated,
        addItem,
        removeItem,
        increaseQuantity,
        decreaseQuantity,
        toggleItem,
        clearCart,
        getCartTotal,
        getCartItemCount,
        isInCart,
        lastPlacedOrder,
        placeOrderInSupabase,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
