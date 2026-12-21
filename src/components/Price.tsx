import { formatPrice } from "../lib/format";

export function Price({ value, old }: { value: number; old?: number }) {
  return (
    <span className="price">
      <span className="price-now">{formatPrice(value)}</span>
      {old && <s className="price-old">{formatPrice(old)}</s>}
    </span>
  );
}
