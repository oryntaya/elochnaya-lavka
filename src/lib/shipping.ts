import { FREE_SHIPPING_FROM, SHIPPING_COST } from "../data/products";

/** Один расчёт доставки для корзины и для консультанта. */
export const shippingFor = (subtotal: number) =>
  subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COST;

export const leftForFreeShipping = (subtotal: number) => Math.max(0, FREE_SHIPPING_FROM - subtotal);
