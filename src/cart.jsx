import { createContext, useContext, useEffect, useState } from "react";

// cart lives on this site until checkout hands it to Squarespace
const CartContext = createContext(null);
const KEY = "swa-cart";

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  const add = g => {
    setItems(xs => (xs.some(x => x.id === g.id) ? xs : [...xs, { id: g.id, slug: g.slug, title: g.title, price: g.price, photo: g.photos[0]?.src, variantId: g.variantId }]));
    setToast(`${g.title} added to cart`);
  };
  const remove = id => setItems(xs => xs.filter(x => x.id !== id));
  const has = id => items.some(x => x.id === id);

  return (
    <CartContext.Provider value={{ items, add, remove, has, open, setOpen, toast }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
