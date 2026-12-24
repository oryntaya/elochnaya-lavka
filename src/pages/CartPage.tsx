import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../cart/CartProvider";
import { bySlug, FREE_SHIPPING_FROM } from "../data/products";
import { Price } from "../components/Price";
import { ProductImage } from "../components/ProductImage";
import { QuantityStepper } from "../components/QuantityStepper";
import { ArrowLeftIcon, TrashIcon } from "../components/Icons";
import { Button, ButtonLink } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Field } from "../components/ui/Field";
import { formatPrice, plural } from "../lib/format";
import { useDocumentTitle } from "../lib/useDocumentTitle";

interface Order {
  id: string;
  name: string;
  total: number;
  count: number;
}

interface Undo {
  lines: Record<string, number>;
  message: string;
}

export function CartPage() {
  useDocumentTitle("Корзина");
  const cart = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [undo, setUndo] = useState<Undo | null>(null);
  const undoRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  // нажатая кнопка исчезает, поэтому переносим фокус на то, что появилось вместо неё
  useEffect(() => {
    if (undo) undoRef.current?.querySelector("button")?.focus();
  }, [undo]);
  useEffect(() => {
    if (order) doneRef.current?.focus();
  }, [order]);

  const items = Object.entries(cart.lines)
    .map(([slug, qty]) => ({ product: bySlug(slug), qty }))
    .filter((i): i is { product: NonNullable<ReturnType<typeof bySlug>>; qty: number } => !!i.product);

  if (order) {
    return (
      <EmptyState
        art="gift"
        title={`Спасибо за заказ, ${order.name}!`}
        titleRef={doneRef}
        action={<ButtonLink to="/">Вернуться в каталог</ButtonLink>}
      >
        <p className="lead">
          Заказ № {order.id}: {order.count} {plural(order.count, "товар", "товара", "товаров")} на сумму {formatPrice(order.total)}.
        </p>
        <p className="muted">Это учебный магазин, поэтому заказ никуда не отправляется и оплата не требуется.</p>
      </EmptyState>
    );
  }

  const removeItem = (slug: string, qty: number, name: string) => {
    setUndo((prev) => ({
      lines: { ...prev?.lines, [slug]: qty },
      message: prev ? "Товары удалены" : `Удалено: ${name}`,
    }));
    cart.remove(slug);
  };

  const clearCart = () => {
    setUndo((prev) => ({ lines: { ...prev?.lines, ...cart.lines }, message: "Корзина очищена" }));
    cart.clear();
  };

  const undoBar = undo && (
    <div className="undo" ref={undoRef}>
      <span role="status">{undo.message}</span>
      <Button
        variant="secondary"
        size="md"
        onClick={() => {
          cart.restore(undo.lines);
          setUndo(null);
        }}
      >
        Вернуть
      </Button>
    </div>
  );

  if (items.length === 0) {
    return (
      <>
        {undoBar && <div className="container narrow">{undoBar}</div>}
        <EmptyState art="cart" title="Корзина пуста" action={<ButtonLink to="/">Перейти в каталог</ButtonLink>}>
          <p className="muted">Добавьте пару шаров или венок, и праздник станет ближе.</p>
        </EmptyState>
      </>
    );
  }

  const progress = Math.min(100, Math.round((cart.subtotal / FREE_SHIPPING_FROM) * 100));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = String(fd.get("name") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
    const city = String(fd.get("city") ?? "").trim();
    const next: Record<string, string> = {};
    if (name.length < 2) next.name = "Введите имя";
    if (phone.replace(/\D/g, "").length < 10) next.phone = "Введите телефон полностью";
    if (city.length < 2) next.city = "Укажите город";
    setErrors(next);
    const firstInvalid = Object.keys(next)[0];
    if (firstInvalid) {
      // после отрисовки, чтобы текст ошибки уже был связан с полем
      requestAnimationFrame(() => (form.elements.namedItem(firstInvalid) as HTMLInputElement).focus());
      return;
    }

    setOrder({
      id: String(Date.now()).slice(-6),
      name,
      total: cart.total,
      count: cart.count,
    });
    cart.clear();
  };

  return (
    <div className="container cart-page">
      <Link to="/" className="back-link"><ArrowLeftIcon width={18} height={18} /> Продолжить покупки</Link>
      <h1 className="section-title">Корзина</h1>

      <div className="cart-layout">
        <div>
          {undoBar}
          <div className="ship-bar">
            <p>
              {cart.remainingForFree > 0
                ? <>Добавьте ещё на <b>{formatPrice(cart.remainingForFree)}</b>, и доставка будет бесплатной</>
                : <b>Доставка бесплатная</b>}
            </p>
            <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="До бесплатной доставки">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          <ul className="cart-list">
            {items.map(({ product, qty }) => (
              <li key={product.slug} className="cart-item">
                {/* та же ссылка, что и в названии: из клавиатурного порядка убрана */}
                <Link to={`/product/${product.slug}`} className="cart-thumb" tabIndex={-1} aria-hidden="true">
                  <ProductImage name={product.image} alt="" sizes="120px" />
                </Link>
                <div className="cart-item-main">
                  <Link to={`/product/${product.slug}`} className="cart-item-name">{product.name}</Link>
                  <Price value={product.price} old={product.oldPrice} />
                  <div className="cart-item-actions">
                    <QuantityStepper value={qty} onChange={(v) => cart.setQty(product.slug, v)} label={`Количество: ${product.name}`} />
                    <button type="button" className="link-btn" onClick={() => removeItem(product.slug, qty, product.name)} aria-label={`Удалить ${product.name}`}>
                      <TrashIcon width={16} height={16} /> Удалить
                    </button>
                  </div>
                </div>
                <b className="cart-item-sum">{formatPrice(product.price * qty)}</b>
              </li>
            ))}
          </ul>
        </div>

        <aside className="summary">
          <h2>Ваш заказ</h2>
          <dl className="sum-rows">
            <div><dt>Товары ({cart.count})</dt><dd>{formatPrice(cart.subtotal)}</dd></div>
            <div><dt>Доставка</dt><dd>{cart.shipping === 0 ? "Бесплатно" : formatPrice(cart.shipping)}</dd></div>
            <div className="sum-total"><dt>Итого</dt><dd>{formatPrice(cart.total)}</dd></div>
          </dl>

          <form onSubmit={onSubmit} noValidate className="checkout">
            <p className="checkout-note muted">Все поля обязательны</p>
            <Field label="Имя" name="name" autoComplete="name" error={errors.name} />
            <Field label="Телефон" name="phone" type="tel" autoComplete="tel" placeholder="+7 700 000 00 00" error={errors.phone} />
            <Field label="Город" name="city" autoComplete="address-level2" error={errors.city} />
            <Button type="submit" block>Оформить заказ</Button>
          </form>
          <button type="button" className="link-btn clear-cart" onClick={clearCart}>Очистить корзину</button>
        </aside>
      </div>
    </div>
  );
}
