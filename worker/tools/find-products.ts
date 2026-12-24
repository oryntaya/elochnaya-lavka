import { categories, products } from "../../src/data/products";
import { plural } from "../../src/lib/format";
import { optionalAmount, type Tool } from "./types";

const counted = (n: number) => `${n} ${plural(n, "товар", "товара", "товаров")}`;

export const findProducts: Tool = {
  schema: {
    type: "function",
    function: {
      name: "find_products",
      // описание задано в задании дословно
      description:
        "Ищет товары в каталоге магазина. Вызывай всегда, когда покупатель спрашивает о товарах, ценах, наличии или подарке. Не вызывай для приветствий. Оба фильтра необязательны: без них вернёт весь каталог",
      parameters: {
        type: "object",
        properties: {
          category: {
            type: "string",
            enum: categories.map((c) => c.id),
            description: `Категория: ${categories.map((c) => `${c.id} — ${c.name}`).join(", ")}`,
          },
          max_price: { type: "number", description: "Максимальная цена в тенге, включительно" },
        },
      },
    },
  },
  failedSummary: counted(0),
  run({ category, max_price }) {
    const wanted = category === undefined || category === null || category === "" ? undefined : category;
    const known = categories.find((c) => c.id === wanted);
    if (wanted !== undefined && !known) {
      return { error: `Нет такой категории. Допустимые: ${categories.map((c) => c.id).join(", ")}` };
    }
    const price = optionalAmount(max_price, "max_price");
    if ("error" in price) return price;

    const found = products
      .filter((p) => !known || p.category === known.id)
      .filter((p) => price.value === undefined || p.price <= price.value);

    return {
      data: {
        count: found.length,
        products: found.map((p) => ({
          id: p.slug,
          name: p.name,
          category: categories.find((c) => c.id === p.category)!.name,
          price_kzt: p.price,
          ...(p.oldPrice ? { old_price_kzt: p.oldPrice } : {}),
          description: p.short,
        })),
      },
      summary: found.length ? `${counted(found.length)} — ${found.map((p) => p.name).join(", ")}` : counted(0),
      productIds: found.map((p) => p.slug),
    };
  },
};
