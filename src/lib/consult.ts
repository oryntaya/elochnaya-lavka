/** Общее для сайта и Worker: лимит вопроса и формат ответа /api/consult. */
export const MAX_QUESTION = 500;

export interface ConsultCall {
  name: string;
  args: unknown;
  /** что вернул код, коротко */
  result?: string;
  error?: string;
}

/** Черновик заказа: цены и суммы посчитаны сервером по каталогу. */
export interface OrderDraft {
  items: { name: string; quantity: number; price: number; sum: number }[];
  subtotal: number;
  delivery: number;
  total: number;
}

/** Ответ /api/order: заказ принят. */
export interface OrderAccepted {
  number: string;
  draft: OrderDraft;
}

export interface ConsultReply {
  answer: string;
  /** slug товаров, карточки которых показать под ответом */
  products: string[];
  calls: ConsultCall[];
  /** есть, если модель подготовила черновик заказа */
  draft?: OrderDraft;
}
