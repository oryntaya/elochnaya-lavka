import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { bySlug, categories, products } from "../data/products";
import { useCart } from "../cart/CartProvider";
import { Price } from "../components/Price";
import { ProductImage } from "../components/ProductImage";
import { ProductCard } from "../components/ProductCard";
import { QuantityStepper } from "../components/QuantityStepper";
import { Rating } from "../components/Rating";
import { CheckIcon, GiftIcon, TruckIcon } from "../components/Icons";
import { Button } from "../components/ui/Button";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { NotFoundPage } from "./NotFoundPage";

export function ProductPage() {
  const { slug = "" } = useParams();
  // key сбрасывает количество при переходе к другому товару
  return <ProductView key={slug} slug={slug} />;
}

function ProductView({ slug }: { slug: string }) {
  const product = bySlug(slug);
  useDocumentTitle(product?.name);
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) return <NotFoundPage />;

  const category = categories.find((c) => c.id === product.category);
  const related = products
    .filter((p) => p.category === product.category && p.slug !== product.slug)
    .concat(products.filter((p) => p.category !== product.category))
    .slice(0, 4);

  const onAdd = () => {
    add(product.slug, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="container product-page">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Каталог</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/?cat=${product.category}#catalog`}>{category?.name}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-layout">
        <div className="product-media">
          <ProductImage name={product.image} alt={product.alt} sizes="(min-width: 900px) 50vw, 100vw" priority />
          {product.badge && <span className="badge">{product.badge}</span>}
        </div>

        <div className="product-info">
          <Rating value={product.rating} reviews={product.reviews} />
          <h1>{product.name}</h1>
          <p className="lead">{product.short}</p>
          <Price value={product.price} old={product.oldPrice} />

          <div className="buy-row">
            <QuantityStepper value={qty} onChange={setQty} />
            <Button grow done={added} onClick={onAdd}>
              {added ? <><CheckIcon width={18} height={18} /> Добавлено</> : "В корзину"}
            </Button>
            <span className="sr-only" role="status">{added ? `${product.name}: добавлено в корзину` : ""}</span>
          </div>

          <ul className="mini-perks">
            <li><TruckIcon /> Бесплатная доставка от 25&nbsp;000&nbsp;₸</li>
            <li><GiftIcon /> Подарочная упаковка по запросу</li>
          </ul>

          <h2>Описание</h2>
          <p>{product.description}</p>

          <h2>Характеристики</h2>
          <dl className="specs">
            {product.details.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <section className="related" aria-labelledby="related-title">
        <h2 id="related-title" className="section-title">Вам тоже понравится</h2>
        <div className="grid">
          {related.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
