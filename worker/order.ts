import { products, type Product } from "../src/data/products";
import type { OrderDraft } from "../src/lib/consult";
import { shippingFor } from "../src/lib/shipping";

export const MAX_QUANTITY = 20;

// «Шар "Рубиновый"», «шар рубиновый» и «Шар «Рубиновый»» — один и тот же товар
const normalize = (name: string) =>
  name.toLowerCase().replaceAll("ё", "е").replace(/[«»"'„“”]/g, "").replace(/\s+/g, " ").trim();

const byName = new Map(products.map((p) => [normalize(p.name), p]));

/**
 * Проверяет список «название + количество» и считает сумму по каталогу.
 * Используется и функцией prepare_order, и запросом подтверждения.
 * Одна плохая позиция отменяет весь черновик.
 */
export function buildDraft(items: unknown): { draft: OrderDraft } | { error: string } {
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    return { error: "Нужен непустой список товаров items" };
  }

  const quantities = new Map<Product, number>();
  for (const item of items as unknown[]) {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      return { error: "Каждый товар должен быть объектом с полями name и quantity" };
    }
    const { name, quantity, ...rest } = item as Record<string, unknown>;
    const extra = Object.keys(rest);
    if (extra.length) {
      return { error: `Лишние поля: ${extra.join(", ")}. Передавай только name и quantity, цены и сумму считает код` };
    }
    if (typeof name !== "string") return { error: "name должен быть строкой" };
    const product = byName.get(normalize(name));
    if (!product) return { error: `Нет в каталоге: ${name}. Точные названия бери из find_products` };

    const total = (quantities.get(product) ?? 0) + (Number.isInteger(quantity) ? (quantity as number) : NaN);
    if (!Number.isInteger(quantity) || (quantity as number) < 1 || total > MAX_QUANTITY) {
      return {
        error: `Количество для ${product.name}: нужно целое число от 1 до ${MAX_QUANTITY}, получено ${JSON.stringify(quantity)}`,
      };
    }
    quantities.set(product, total);
  }

  const lines = [...quantities].map(([p, quantity]) => ({
    name: p.name,
    quantity,
    price: p.price,
    sum: p.price * quantity,
  }));
  const subtotal = lines.reduce((sum, line) => sum + line.sum, 0);
  const delivery = shippingFor(subtotal);
  return { draft: { items: lines, subtotal, delivery, total: subtotal + delivery } };
}
