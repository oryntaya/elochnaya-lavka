import { StarIcon } from "./Icons";

export function Rating({ value, reviews }: { value: number; reviews: number }) {
  return (
    <span className="rating" aria-label={`Рейтинг ${value} из 5, отзывов: ${reviews}`}>
      <StarIcon width={14} height={14} />
      <b>{value.toFixed(1)}</b>
      <span className="muted">({reviews})</span>
    </span>
  );
}
