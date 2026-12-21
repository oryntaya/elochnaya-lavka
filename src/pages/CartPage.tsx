import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../cart/CartProvider";
import { bySlug, FREE_SHIPPING_FROM } from "../data/products";
import { Price } from "../components/Price";
import { ProductImage } from "../components/ProductImage";
import { QuantityStepper } from "../components/QuantityStepper";
import { ArrowLeftIcon, CheckIcon, TrashIcon } from "../components/Icons";
import { formatPrice, plural } from "../lib/format";
import { useDocumentTitle } from "../lib/useDocumentTitle";

interface Order {
  id: string;
  name: string;
  total: number;
  count: number;
}

export function CartPage() {
  useDocumentTitle("Корзина");
  const cart = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const items = Object.entries(cart.lines)
    .map(([slug, qty]) => ({ product: bySlug(slug), qty }))
    .filter((i): i is { product: NonNullable<ReturnType<typeof bySlug>>; qty: number } => !!i.product);

  if (order) {
    return (
      <div className="container narrow success">
        <span className="success-icon"><CheckIcon width={30} height={30} /></span>
        <h1>Спасибо за заказ, {order.name}!</h1>
        <p className="lead">
          Заказ № {order.id}: {order.count} {plural(order.count, "товар", "товара", "товаров")} на сумму {formatPrice(order.total)}.
        </p>
        <p className="muted">Это учебный магазин, поэтому заказ никуда не отправляется и оплата не требуется.</p>
        <Link to="/" className="btn">Вернуться в каталог</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container narrow empty">
        <h1>Корзина пуста</h1>
        <p className="muted">Добавьте пару шаров или венок, и праздник станет ближе.</p>
        <Link to="/" className="btn">Перейти в каталог</Link>
      </div>
    );
  }

  const progress = Math.min(100, Math.round((cart.subtotal / FREE_SHIPPING_FROM) * 100));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
    const city = String(fd.get("city") ?? "").trim();
    const next: Record<string, string> = {};
    if (name.length < 2) next.name = "Введите имя";
    if (phone.replace(/\D/g, "").length < 10) next.phone = "Введите телефон полностью";
    if (city.length < 2) next.city = "Укажите город";
    setErrors(next);
    if (Object.keys(next).length) return;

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
      <h1>Корзина</h1>

      <div className="cart-layout">
        <div>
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
                <Link to={`/product/${product.slug}`} className="cart-thumb">
                  <ProductImage name={product.image} alt={product.alt} sizes="120px" />
                </Link>
                <div className="cart-item-main">
                  <Link to={`/product/${product.slug}`} className="cart-item-name">{product.name}</Link>
                  <Price value={product.price} old={product.oldPrice} />
                  <div className="cart-item-actions">
                    <QuantityStepper value={qty} onChange={(v) => cart.setQty(product.slug, v)} label={`Количество: ${product.name}`} />
                    <button type="button" className="link-btn" onClick={() => cart.remove(product.slug)} aria-label={`Удалить ${product.name}`}>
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
          <h2 className="h3">Ваш заказ</h2>
          <dl className="sum-rows">
            <div><dt>Товары ({cart.count})</dt><dd>{formatPrice(cart.subtotal)}</dd></div>
            <div><dt>Доставка</dt><dd>{cart.shipping === 0 ? "Бесплатно" : formatPrice(cart.shipping)}</dd></div>
            <div className="sum-total"><dt>Итого</dt><dd>{formatPrice(cart.total)}</dd></div>
          </dl>

          <form onSubmit={onSubmit} noValidate className="checkout">
            <Field label="Имя" name="name" autoComplete="name" error={errors.name} />
            <Field label="Телефон" name="phone" type="tel" autoComplete="tel" placeholder="+7 700 000 00 00" error={errors.phone} />
            <Field label="Город" name="city" autoComplete="address-level2" error={errors.city} />
            <button type="submit" className="btn btn-block">Оформить заказ</button>
          </form>
          <button type="button" className="link-btn center" onClick={cart.clear}>Очистить корзину</button>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  error,
  ...rest
}: { label: string; name: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="field">
      <span>{label}</span>
      <input name={name} aria-invalid={!!error} aria-describedby={error ? `${name}-err` : undefined} {...rest} />
      {error && <small id={`${name}-err`} className="field-error">{error}</small>}
    </label>
  );
}
