import { FREE_SHIPPING_FROM, SHIPPING_COST } from "../../src/data/products";
import { formatPrice } from "../../src/lib/format";
import { leftForFreeShipping, shippingFor } from "../../src/lib/shipping";
import { optionalAmount, type Tool } from "./types";

export const getDeliveryCost: Tool = {
  schema: {
    type: "function",
    function: {
      name: "get_delivery_cost",
      description:
        "Считает стоимость доставки по сумме заказа и сообщает, с какой суммы она бесплатная. Вызывай, когда покупатель спрашивает, сколько стоит доставка, будет ли она бесплатной, куда доставляют или сколько выйдет заказ вместе с доставкой. Не вызывай для приветствий, для вопросов только о товарах и ценах, а также о сроках доставки, оплате, возврате и статусе заказа: таких данных функция не даёт",
      parameters: {
        type: "object",
        properties: {
          order_total: {
            type: "number",
            description: "Сумма товаров в тенге без доставки. Не указывай, если покупатель не назвал ни сумму, ни товары",
          },
        },
      },
    },
  },
  run({ order_total }) {
    const total = optionalAmount(order_total, "order_total");
    if ("error" in total) return total;

    const rates = { region: "по Казахстану", delivery_price_kzt: SHIPPING_COST, free_from_kzt: FREE_SHIPPING_FROM };
    if (!total.value) {
      return { data: rates, summary: `доставка ${formatPrice(SHIPPING_COST)}, бесплатно от ${formatPrice(FREE_SHIPPING_FROM)}` };
    }

    const cost = shippingFor(total.value);
    const left = leftForFreeShipping(total.value);
    return {
      data: {
        ...rates,
        order_total_kzt: total.value,
        delivery_for_order_kzt: cost,
        total_with_delivery_kzt: total.value + cost,
        left_for_free_delivery_kzt: left,
      },
      summary:
        `заказ ${formatPrice(total.value)}: доставка ${cost ? formatPrice(cost) : "бесплатно"}, ` +
        `итого ${formatPrice(total.value + cost)}` +
        (left ? `, до бесплатной ещё ${formatPrice(left)}` : ""),
    };
  },
};
