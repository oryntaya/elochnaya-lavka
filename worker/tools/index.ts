import type { ConsultCall, OrderDraft } from "../../src/lib/consult";
import { getDeliveryCost } from "./delivery";
import { findProducts } from "./find-products";
import { getTime } from "./get-time";
import { prepareOrder } from "./prepare-order";
import type { Tool } from "./types";

/** Новая функция: файл рядом и строка в этом списке. */
export const tools: Tool[] = [findProducts, getDeliveryCost, getTime, prepareOrder];

export interface ToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

/** Выполняет запрошенный моделью вызов и при необходимости чинит его аргументы в истории. */
export function runTool(call: ToolCall): { entry: ConsultCall; data: unknown; productIds?: string[]; draft?: OrderDraft } {
  const { name } = call.function;
  const tool = tools.find((t) => t.schema.function.name === name);
  const fail = (args: unknown, error: string) => ({
    entry: { name, args, result: tool?.failedSummary, error },
    data: { error },
  });

  const raw: unknown = call.function.arguments;
  let args: unknown;
  try {
    args = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (args === undefined) throw new Error("empty");
  } catch {
    // нечитаемую строку обратно модели не отправляем
    call.function.arguments = "{}";
    return fail({}, "Аргументы не читались как JSON и заменены на {}. Вызови функцию ещё раз с корректным JSON.");
  }
  call.function.arguments = JSON.stringify(args);

  if (!tool) return fail(args, `Нет функции ${name}`);
  if (typeof args !== "object" || args === null || Array.isArray(args)) {
    return fail(args, "Аргументы должны быть JSON-объектом");
  }
  const unknown = Object.keys(args).filter((key) => !Object.hasOwn(tool.schema.function.parameters.properties, key));
  if (unknown.length) return fail(args, `Неизвестные аргументы: ${unknown.join(", ")}`);

  const outcome = tool.run(args as Record<string, unknown>);
  if ("error" in outcome) return fail(args, outcome.error);
  const { data, summary, productIds, draft } = outcome;
  return { entry: { name, args, result: summary }, data, productIds, draft };
}
