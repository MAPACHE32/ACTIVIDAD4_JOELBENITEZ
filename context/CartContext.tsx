import React, { createContext, useContext, useMemo, useReducer } from 'react';
import { CartItem, Product } from '../types';

interface CartState {
  items: CartItem[];
}

type Action =
  | { type: 'ADD_ITEM'; product: Product }
  | { type: 'REMOVE_ITEM'; productId: string }
  | { type: 'INCREMENT'; productId: string }
  | { type: 'DECREMENT'; productId: string }
  | { type: 'CLEAR' };

const CartContext = createContext<{
  items: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  increment: (productId: string) => void;
  decrement: (productId: string) => void;
  clear: () => void;
  total: number;
} | null>(null);

function cartReducer(state: CartState, action: Action): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const exists = state.items.find(i => i.productId === action.product.id);
      if (exists) {
        return {
          items: state.items.map(i => i.productId === action.product.id ? { ...i, quantity: i.quantity + 1 } : i),
        };
      }
      return { items: [...state.items, { productId: action.product.id, product: action.product, quantity: 1 }] };
    }
    case 'REMOVE_ITEM':
      return { items: state.items.filter(i => i.productId !== action.productId) };
    case 'INCREMENT':
      return { items: state.items.map(i => i.productId === action.productId ? { ...i, quantity: i.quantity + 1 } : i) };
    case 'DECREMENT':
      return { items: state.items.map(i => i.productId === action.productId ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i) };
    case 'CLEAR':
      return { items: [] };
    default:
      return state;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const value = useMemo(() => {
    const total = state.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    return {
      items: state.items,
      addToCart: (product: Product) => dispatch({ type: 'ADD_ITEM', product }),
      removeFromCart: (productId: string) => dispatch({ type: 'REMOVE_ITEM', productId }),
      increment: (productId: string) => dispatch({ type: 'INCREMENT', productId }),
      decrement: (productId: string) => dispatch({ type: 'DECREMENT', productId }),
      clear: () => dispatch({ type: 'CLEAR' }),
      total,
    };
  }, [state]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}


