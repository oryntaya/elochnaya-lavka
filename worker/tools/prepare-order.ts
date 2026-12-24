import { formatPrice } from "../../src/lib/format";
import { buildDraft, MAX_QUANTITY } from "../order";
import type { Tool } from "./types";

const DESCRIPTION =
  "Готовит черновик заказа по названиям товаров и их количеству, но не оформляет его. Вызывай, когда покупатель просит заказать, купить или собрать заказ. Не вызывай для приветствий и для вопросов о товарах, ценах и доставке без просьбы о заказе";

export const prepareOrder: Tool = {
  schema: {
    type: "function",
    function: {
      name: "prepare_order",
      description: DESCRIPTION,
      parameters: {
        type: "object",
        properties: {
          items: {
            type: "array",
            description: "Список товаров в заказе",
            items: {
              type: "object",
              properties: {
                name: { type: "string", description: "Название товара, как в каталоге" },
                quantity: { type: "integer", description: `Количество, от 1 до ${MAX_QUANTITY}` },
              },
              required: ["name", "quantity"],
            },
          },
        },
        required: ["items"],
      },
    },
  },
  failedSummary: "черновик не создан",
  run({ items }) {
    const built = buildDraft(items);
    if ("error" in built) return built;
    const { draft } = built;
    return {
      data: {
        status: "только черновик, заказ НЕ оформлен: покупатель подтверждает его кнопкой под ответом",
        ...draft,
      },
      summary:
        `черновик — ${draft.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}; ` +
        `итого с доставкой ${formatPrice(draft.total)}`,
      draft,
    };
  },
};
