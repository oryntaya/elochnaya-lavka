import { useEffect, useRef, useState, type FormEvent } from "react";
import { bySlug } from "../data/products";
import { MAX_QUESTION, type ConsultReply } from "../lib/consult";
import { ChatIcon, CloseIcon } from "./Icons";
import { OrderCard } from "./OrderCard";
import { ProductCard } from "./ProductCard";
import { Button, buttonClass } from "./ui/Button";

export function Consultant() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<ConsultReply | null>(null);
  const [error, setError] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);
  const cards = reply?.products.flatMap((slug) => bySlug(slug) ?? []) ?? [];

  // карточки ниже формы: подводим к ним, чтобы не искать прокруткой
  useEffect(() => {
    if (reply?.products.length || reply?.draft) resultRef.current?.scrollIntoView({ block: "start" });
  }, [reply]);

  const open = () => {
    dialogRef.current?.showModal();
    inputRef.current?.focus();
  };

  const ask = async (event: FormEvent) => {
    event.preventDefault();
    if (loading) return;
    const text = question.trim();
    if (!text) {
      setError("Напишите вопрос");
      inputRef.current?.focus();
      return;
    }
    setLoading(true);
    setError("");
    setReply(null);
    try {
      const response = await fetch("/api/consult", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      const data = (await response.json()) as ConsultReply & { error?: string };
      if (!response.ok) setError(data.error ?? "Не получилось получить ответ");
      else setReply(data);
    } catch {
      setError("Нет связи с консультантом. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button type="button" className={`${buttonClass({})} consult-fab`} onClick={open} aria-haspopup="dialog">
        <ChatIcon />
        Консультант
      </button>
      <dialog
        ref={dialogRef}
        className="consult"
        aria-labelledby="consult-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="consult-body">
          <div className="consult-head">
            <h2 id="consult-title">Консультант</h2>
            <button type="button" className="icon-btn" onClick={() => dialogRef.current?.close()} aria-label="Закрыть">
              <CloseIcon />
            </button>
          </div>

          <form className="consult-form" onSubmit={ask} noValidate>
            <label className="field">
              <span>Ваш вопрос</span>
              <textarea
                ref={inputRef}
                rows={3}
                maxLength={MAX_QUESTION}
                value={question}
                placeholder="Например: что подарить до 3000 тенге?"
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    e.currentTarget.form?.requestSubmit();
                  }
                }}
              />
              <small className="muted consult-count">{question.length} / {MAX_QUESTION}</small>
            </label>
            <Button type="submit" block aria-disabled={loading}>
              {loading ? "Ищу ответ…" : "Спросить"}
            </Button>
          </form>

          <div ref={resultRef} className="consult-result" aria-live="polite">
            {error && <p className="field-error">{error}</p>}
            {reply && <p className="consult-answer">{reply.answer}</p>}
          </div>

          {reply?.draft && <OrderCard draft={reply.draft} />}

          {cards.length > 0 && (
            // переход на страницу товара закрывает окно
            <div className="consult-cards" onClick={(e) => (e.target as Element).closest("a") && dialogRef.current?.close()}>
              {cards.map((product) => <ProductCard key={product.slug} product={product} />)}
            </div>
          )}

          {reply && (
            <section className="consult-log" aria-labelledby="consult-log-title">
              <h3 id="consult-log-title">Журнал</h3>
              {reply.calls.length === 0 ? (
                <p>без функции: модель решила, что вызов не нужен</p>
              ) : (
                <ol>
                  {reply.calls.map((call, i) => (
                    <li key={i}>
                      <code>{call.name}({JSON.stringify(call.args)})</code>
                      {call.result && <span>код вернул: {call.result}</span>}
                      {call.error && <span className="field-error">{call.error}</span>}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          )}
        </div>
      </dialog>
    </>
  );
}
