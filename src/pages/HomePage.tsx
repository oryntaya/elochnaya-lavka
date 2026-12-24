import { useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { categories, products, type CategoryId } from "../data/products";
import { ProductCard } from "../components/ProductCard";
import { GiftIcon, SearchIcon, ShieldIcon, TruckIcon } from "../components/Icons";
import { plural } from "../lib/format";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { Button, buttonClass } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";

type Sort = "popular" | "price-asc" | "price-desc" | "rating";

const sorters: Record<Sort, (a: (typeof products)[number], b: (typeof products)[number]) => number> = {
  popular: (a, b) => b.popularity - a.popularity,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
};

export function HomePage() {
  useDocumentTitle();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const cat = (params.get("cat") as CategoryId | null) ?? null;
  const sortParam = params.get("sort") as Sort | null;
  const sort: Sort = sortParam && sortParam in sorters ? sortParam : "popular";

  // на телефоне выбранный фильтр может оказаться за краем ленты
  const chipsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = chipsRef.current;
    const active = box?.querySelector('[aria-pressed="true"]');
    if (!box || !active) return;
    const hidden = active.getBoundingClientRect().right - (box.getBoundingClientRect().right - 48);
    if (hidden > 0) box.scrollLeft += hidden;
  }, [cat]);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return products
      .filter((p) => !cat || p.category === cat)
      .filter(
        (p) =>
          !needle ||
          p.name.toLowerCase().includes(needle) ||
          p.short.toLowerCase().includes(needle) ||
          p.description.toLowerCase().includes(needle),
      )
      .sort(sorters[sort]);
  }, [q, cat, sort]);

  return (
    <>
      <section className="hero">
        <img
          className="hero-img"
          src="/images/hero-1600.webp"
          alt=""
          width={1800}
          height={1350}
          fetchPriority="high"
        />
        <div className="hero-shade" />
        <div className="container hero-content">
          <p className="eyebrow">Новый год — 2027</p>
          <h1>Игрушки, с которых начинается Новый год</h1>
          <p className="hero-lead">
            Шары, венки, пряничные домики и свечи для тёплого праздника дома. Доставка по Казахстану.
          </p>
          <a className={buttonClass({ variant: "gold" })} href="#catalog">Смотреть каталог</a>
        </div>
      </section>

      <section className="container catalog" id="catalog" aria-labelledby="catalog-title">
        <div className="section-head">
          <h2 id="catalog-title" className="section-title">Каталог</h2>
          <label className="search">
            <SearchIcon />
            <span className="sr-only">Поиск по каталогу</span>
            <input
              type="search"
              placeholder="Найти товар"
              value={q}
              onChange={(e) => update({ q: e.target.value || null })}
            />
          </label>
        </div>

        <div className="toolbar">
          <div className="chips" ref={chipsRef} role="group" aria-label="Категории">
            <button type="button" className="chip" aria-pressed={!cat} onClick={() => update({ cat: null })}>Все</button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className="chip"
                aria-pressed={cat === c.id}
                onClick={() => update({ cat: c.id })}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div className="sortbox">
            <span className="muted" aria-live="polite">
              {list.length} {plural(list.length, "товар", "товара", "товаров")}
            </span>
            <select className="select" value={sort} onChange={(e) => update({ sort: e.target.value === "popular" ? null : e.target.value })} aria-label="Сортировка">
              <option value="popular">Популярные</option>
              <option value="price-asc">Сначала дешевле</option>
              <option value="price-desc">Сначала дороже</option>
              <option value="rating">По рейтингу</option>
            </select>
          </div>
        </div>

        {list.length > 0 ? (
          <div className="grid">
            {list.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        ) : (
          <EmptyState
            art="search"
            level="h2"
            title="Ничего не нашлось"
            action={<Button onClick={() => setParams({}, { replace: true })}>Сбросить фильтры</Button>}
          >
            <p className="muted">Попробуйте другой запрос или сбросьте фильтры.</p>
          </EmptyState>
        )}
      </section>

      <section className="container perks" aria-label="Преимущества">
        <div className="perk"><TruckIcon /><span>Бесплатная доставка от <b>25&nbsp;000&nbsp;₸</b></span></div>
        <div className="perk"><GiftIcon /><span>Подарочная упаковка к любому заказу</span></div>
        <div className="perk"><ShieldIcon /><span>Возврат в течение <b>14 дней</b></span></div>
      </section>
    </>
  );
}
