import { MAX_QUESTION } from "../src/lib/consult";
import { buildDraft } from "./order";
import { consult, type AiBinding } from "./consult";

interface Env {
  AI: AiBinding;
  ASSETS: { fetch(request: Request): Promise<Response> };
}

const fail = (status: number, error: string) => Response.json({ error }, { status });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (pathname !== "/api/consult" && pathname !== "/api/order") return fail(404, "Нет такого адреса");
    if (request.method !== "POST") return fail(405, "Нужен метод POST");

    const body = (await request.json().catch(() => null)) as { question?: unknown; items?: unknown } | null;

    // Подтверждение приходит только по кнопке на сайте: у модели такой функции нет.
    // Черновику из браузера не доверяем: заново проверяем товары и считаем сумму.
    if (pathname === "/api/order") {
      const built = buildDraft(body?.items);
      if ("error" in built) return fail(400, built.error);
      // учебный магазин: заказ никуда не сохраняется
      return Response.json({ number: String(Date.now()).slice(-6), draft: built.draft });
    }

    const question = typeof body?.question === "string" ? body.question.trim() : "";
    if (!question) return fail(400, "Напишите вопрос");
    if (question.length > MAX_QUESTION) return fail(400, `Вопрос не длиннее ${MAX_QUESTION} символов`);

    try {
      return Response.json(await consult(env.AI, question));
    } catch (error) {
      console.error("consult failed", error);
      return fail(502, "Консультант сейчас не отвечает. Попробуйте ещё раз.");
    }
  },
};
