import type { Tool } from "./types";

// Весь Казахстан живёт по UTC+5
const format = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Asia/Almaty",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export const getTime: Tool = {
  schema: {
    type: "function",
    function: {
      name: "get_time",
      description:
        "Возвращает точные текущие дату и время по Казахстану (UTC+5). Вызывай всегда, когда спрашивают, который час, какое сегодня число, месяц, год или день недели. Не вызывай для приветствий",
      parameters: { type: "object", properties: {} },
    },
  },
  run() {
    const now = format.format(new Date());
    return { data: { now, time_zone: "Казахстан, UTC+5" }, summary: now };
  },
};
