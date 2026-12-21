import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../cart/CartProvider";
import type { Product } from "../data/products";
import { Price } from "./Price";
import { ProductImage } from "./ProductImage";
import { Rating } from "./Rating";
import { CheckIcon } from "./Icons";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  const onAdd = () => {
    add(product.slug);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="card">
      <Link to={`/product/${product.slug}`} className="card-media" aria-label={product.name}>
        <ProductImage
          name={product.image}
          alt={product.alt}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
        />
        {product.badge && <span className="badge">{product.badge}</span>}
      </Link>
      <div className="card-body">
        <Rating value={product.rating} reviews={product.reviews} />
        <h3 className="card-title">
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="card-short muted">{product.short}</p>
        <div className="card-foot">
          <Price value={product.price} old={product.oldPrice} />
          <button type="button" className={`btn btn-small ${added ? "btn-done" : ""}`} onClick={onAdd}>
            {added ? <><CheckIcon width={16} height={16} /> Добавлено</> : "В корзину"}
          </button>
        </div>
      </div>
    </article>
  );
}
