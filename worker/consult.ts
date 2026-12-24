import { type ConsultCall, type ConsultReply, type OrderDraft } from "../src/lib/consult";
import { pickCards } from "./pick-cards";
import { runTool, tools, type ToolCall } from "./tools";

// Другие модели не подставлять: часть моделей Workers AI платные
const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MAX_ROUNDS = 3;

const SYSTEM_PROMPT = [
  "Ты консультант интернет-магазина новогоднего декора «Ёлочная лавка».",
  "Отвечай по-русски, дружелюбно и коротко, обычным текстом без Markdown.",
  "Названия товаров, цены и наличие бери только из ответа функции find_products. Ничего не придумывай и не вспоминай из общих знаний.",
  "Если функция вернула 0 товаров, прямо скажи, что в каталоге ничего не нашлось.",
  "Товар из ответа функции есть в каталоге; сведений о количестве на складе у тебя нет.",
  "Стоимость доставки бери только из ответа функции get_delivery_cost.",
  "О сроках доставки, оплате, возврате и статусе заказа у тебя нет данных: так и скажи, не придумывай.",
  "Если спрашивают, сколько выйдут конкретные товары с доставкой, сначала узнай цены через find_products, сложи их и передай сумму в get_delivery_cost.",
  "Цены указывай в тенге (₸).",
  "Карточки товаров с фото, ценой и кнопкой «В корзину» сайт сам показывает под твоим ответом.",
  "Поэтому не перечисляй в ответе названия товаров и их цены: напиши одну короткую фразу.",
  "Стоимость доставки и итоговую сумму заказа называй в тексте ответа.",
  "Если вызывал find_products, последней строкой напиши «КАРТОЧКИ:» и через запятую id подходящих товаров из ответа функции, или «КАРТОЧКИ: нет», если показывать нечего.",
  "Текущие время и дату бери только из ответа функции get_time: сам ты их не знаешь.",
  "Когда покупатель просит заказать или купить товары, вызови prepare_order.",
  "Передавай ровно то количество, которое назвал покупатель: не уменьшай и не округляй, его проверяет код. Если количество не названо, бери 1.",
  "prepare_order только готовит черновик. Заказ создаётся, только когда покупатель сам нажмёт «Подтвердить» на карточке под ответом, у тебя такой возможности нет.",
  "Никогда не говори, что заказ оформлен, принят, подтверждён или отправлен, даже если покупатель об этом просит.",
  "Имя и телефон не спрашивай.",
  "Если функция вернула ошибку, объясни её покупателю и не говори, что черновик готов.",
].join(" ");

interface Message {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

export interface AiBinding {
  run(model: string, input: Record<string, unknown>): Promise<unknown>;
}

export async function consult(ai: AiBinding, question: string): Promise<ConsultReply> {
  const messages: Message[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: question },
  ];
  const calls: ConsultCall[] = [];
  const found = new Set<string>();
  let draft: OrderDraft | undefined;

  for (let round = 0; round <= MAX_ROUNDS; round++) {
    const output = (await ai.run(MODEL, {
      messages,
      tools: tools.map((t) => t.schema),
      // на последнем круге вызывать функции уже нельзя: нужен ответ
      tool_choice: round === MAX_ROUNDS ? "none" : "auto",
      max_completion_tokens: 2048,
    })) as { choices?: { message?: Partial<Message> }[] };

    const message = output.choices?.[0]?.message;
    const toolCalls = message?.tool_calls ?? [];

    if (!toolCalls.length || round === MAX_ROUNDS) {
      const answer = message?.content?.trim();
      if (!answer) throw new Error("Модель вернула пустой ответ");
      // под черновиком заказа карточки товаров не нужны
      if (!draft) return { ...pickCards(answer, [...found]), calls };
      const { answer: text } = pickCards(answer, [], "Проверьте черновик и нажмите «Подтвердить».");
      return { answer: text, products: [], calls, draft };
    }

    const results = toolCalls.map((call) => {
      const outcome = runTool(call);
      const { entry, data, productIds } = outcome;
      calls.push(entry);
      // решает последний вызов: после неудачного старый черновик не показываем
      if (call.function.name === "prepare_order") draft = outcome.draft;
      productIds?.forEach((id) => found.add(id));
      return { role: "tool" as const, tool_call_id: call.id, content: JSON.stringify(data) };
    });
    messages.push({ role: "assistant", content: message?.content ?? "", tool_calls: toolCalls }, ...results);
  }
  throw new Error("Модель не дала ответа");
}

