import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../cart/CartProvider";
import type { Product } from "../data/products";
import { Price } from "./Price";
import { ProductImage } from "./ProductImage";
import { Rating } from "./Rating";
import { CheckIcon } from "./Icons";
import { Button } from "./ui/Button";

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
      <div className="card-media">
        <ProductImage
          name={product.image}
          alt={product.alt}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
        />
      </div>
      {product.badge && <span className="badge">{product.badge}</span>}
      <div className="card-body">
        <Rating value={product.rating} reviews={product.reviews} />
        <h3 className="card-title">
          <Link to={`/product/${product.slug}`} className="card-link">{product.name}</Link>
        </h3>
        <p className="card-short muted">{product.short}</p>
        <div className="card-foot">
          <Price value={product.price} old={product.oldPrice} />
          <Button variant="secondary" size="md" done={added} onClick={onAdd} aria-label={`В корзину: ${product.name}`}>
            {added ? <><CheckIcon width={16} height={16} /> Добавлено</> : "В корзину"}
          </Button>
          <span className="sr-only" role="status">{added ? `${product.name}: добавлено в корзину` : ""}</span>
        </div>
      </div>
    </article>
  );
}
