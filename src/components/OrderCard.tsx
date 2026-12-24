import { useEffect, useRef, useState } from "react";
import type { OrderAccepted, OrderDraft } from "../lib/consult";
import { formatPrice } from "../lib/format";
import { Button } from "./ui/Button";

export function OrderCard({ draft }: { draft: OrderDraft }) {
  const [status, setStatus] = useState<"draft" | "sending" | "cancelled">("draft");
  const [accepted, setAccepted] = useState<OrderAccepted | null>(null);
  const [error, setError] = useState("");
  const doneRef = useRef<HTMLHeadingElement>(null);
  const done = accepted !== null || status === "cancelled";

  // кнопки исчезают, поэтому переносим фокус на то, что появилось вместо них
  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  const confirm = async () => {
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      // отправляем только названия и количество: цены сервер считает сам
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: draft.items.map(({ name, quantity }) => ({ name, quantity })) }),
      });
      const data = (await response.json()) as OrderAccepted & { error?: string };
      if (!response.ok) setError(data.error ?? "Не получилось отправить заказ");
      else setAccepted(data);
    } catch {
      setError("Нет связи. Заказ не создан, попробуйте ещё раз.");
    }
    setStatus("draft");
  };

  if (accepted) {
    return (
      <section className="order-card">
        <h3 ref={doneRef} tabIndex={-1}>Заказ принят</h3>
        <p>
          Номер заказа: <b>№ {accepted.number}</b>. Сумма с доставкой: {formatPrice(accepted.draft.total)}.
        </p>
        <p className="muted">Это учебный магазин: заказ никуда не отправляется, оплата не нужна.</p>
      </section>
    );
  }
  if (status === "cancelled") {
    return (
      <section className="order-card">
        <h3 ref={doneRef} tabIndex={-1}>Черновик отменён</h3>
        <p>Заказ не создан.</p>
      </section>
    );
  }

  return (
    <section className="order-card" aria-labelledby="order-title">
      <h3 id="order-title">Черновик заказа</h3>
      <ul>
        {draft.items.map((item) => (
          <li key={item.name}>
            <span>{item.name} <span className="muted">× {item.quantity}</span></span>
            <span>{formatPrice(item.sum)}</span>
          </li>
        ))}
      </ul>
      <dl>
        <div><dt>Товары</dt><dd>{formatPrice(draft.subtotal)}</dd></div>
        <div><dt>Доставка</dt><dd>{draft.delivery ? formatPrice(draft.delivery) : "Бесплатно"}</dd></div>
        <div className="order-total"><dt>Итого</dt><dd>{formatPrice(draft.total)}</dd></div>
      </dl>
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="order-actions">
        <Button grow onClick={confirm} aria-disabled={status === "sending"}>
          {status === "sending" ? "Отправляю…" : "Подтвердить"}
        </Button>
        <Button grow variant="secondary" onClick={() => setStatus("cancelled")} disabled={status === "sending"}>
          Отменить
        </Button>
      </div>
    </section>
  );
}
