import type { OrderDraft } from "../../src/lib/consult";

/** Что функция отдаёт: данные для модели и строку для журнала, либо ошибку. */
export type ToolOutcome =
  | { error: string }
  | { data: unknown; summary: string; productIds?: string[]; draft?: OrderDraft };

export interface Tool {
  schema: {
    type: "function";
    function: {
      name: string;
      description: string;
      parameters: { type: "object"; properties: Record<string, object>; required?: string[] };
    };
  };
  /** args уже проверены: это объект только с ключами из properties */
  run(args: Record<string, unknown>): ToolOutcome;
  /** что написать в журнале рядом с ошибкой */
  failedSummary?: string;
}

/** Необязательное неотрицательное число; модель иногда присылает его строкой. */
export function optionalAmount(value: unknown, name: string): { value?: number } | { error: string } {
  if (value === undefined || value === null || value === "") return {};
  const number = typeof value === "string" ? Number(value) : value;
  if (typeof number !== "number" || !Number.isFinite(number) || number < 0) {
    return { error: `${name} должен быть неотрицательным числом` };
  }
  return { value: number };
}
