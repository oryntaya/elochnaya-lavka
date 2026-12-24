/** Общее для сайта и Worker: лимит вопроса и формат ответа /api/consult. */
export const MAX_QUESTION = 500;

export interface ConsultCall {
  name: string;
  args: unknown;
  /** что вернул код, коротко */
  result?: string;
  error?: string;
}

export interface ConsultReply {
  answer: string;
  /** slug товаров, карточки которых показать под ответом */
  products: string[];
  calls: ConsultCall[];
}
