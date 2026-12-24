import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { bySlug, FREE_SHIPPING_FROM, SHIPPING_COST } from "../data/products";

type Lines = Record<string, number>; // slug -> qty

type Action =
  | { type: "add"; slug: string; qty?: number }
  | { type: "set"; slug: string; qty: number }
  | { type: "remove"; slug: string }
  | { type: "clear" }
  | { type: "restore"; lines: Lines };

const MAX_QTY = 20;
const KEY = "cart:v1";

function without(state: Lines, slug: string): Lines {
  const next = { ...state };
  delete next[slug];
  return next;
}

function reducer(state: Lines, a: Action): Lines {
  switch (a.type) {
    case "add":
      return { ...state, [a.slug]: Math.min(MAX_QTY, (state[a.slug] ?? 0) + (a.qty ?? 1)) };
    case "set":
      return a.qty <= 0 ? without(state, a.slug) : { ...state, [a.slug]: Math.min(MAX_QTY, a.qty) };
    case "remove":
      return without(state, a.slug);
    case "clear":
      return {};
    case "restore":
      return { ...state, ...a.lines };
  }
}

function load(): Lines {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Lines;
    const clean: Lines = {};
    for (const [slug, qty] of Object.entries(raw)) {
      if (bySlug(slug) && Number.isFinite(qty) && qty > 0) {
        clean[slug] = Math.min(MAX_QTY, Math.floor(qty));
      }
    }
    return clean;
  } catch {
    return {};
  }
}

interface CartValue {
  lines: Lines;
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  remainingForFree: number;
  add: (slug: string, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  restore: (lines: Lines) => void;
}

const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines]);

  const value = useMemo<CartValue>(() => {
    let count = 0;
    let subtotal = 0;
    for (const [slug, qty] of Object.entries(lines)) {
      const p = bySlug(slug);
      if (!p) continue;
      count += qty;
      subtotal += p.price * qty;
    }
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COST;
    return {
      lines,
      count,
      subtotal,
      shipping,
      total: subtotal + shipping,
      remainingForFree: Math.max(0, FREE_SHIPPING_FROM - subtotal),
      add: (slug, qty) => dispatch({ type: "add", slug, qty }),
      setQty: (slug, qty) => dispatch({ type: "set", slug, qty }),
      remove: (slug) => dispatch({ type: "remove", slug }),
      clear: () => dispatch({ type: "clear" }),
      restore: (restored) => dispatch({ type: "restore", lines: restored }),
    };
  }, [lines]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
