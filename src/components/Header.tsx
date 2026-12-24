import { Link, NavLink } from "react-router-dom";
import { useCart } from "../cart/CartProvider";
import { plural } from "../lib/format";
import { useTheme } from "../lib/theme";
import { BagIcon, MoonIcon, SunIcon } from "./Icons";

export function Header() {
  const { count } = useCart();
  const { theme, toggle } = useTheme();

  return (
    <header className="site-header">
      <div className="container header-row">
        <Link to="/" className="brand" aria-label="Ёлочная лавка — на главную">
          <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
            <rect width="64" height="64" rx="16" />
            <path d="M32 10l11 16h-6l9 13H36l7 11H21l7-11H18l9-13h-6z" />
          </svg>
          <span>Ёлочная лавка</span>
        </Link>
        <nav className="header-nav" aria-label="Основное меню">
          <NavLink to="/" end className="nav-link hide-sm">Каталог</NavLink>
          <button
            type="button"
            className="icon-btn"
            onClick={toggle}
            aria-label={theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
          <Link to="/cart" className="cart-btn">
            <BagIcon />
            <span className="cart-label">Корзина</span>
            {count > 0 && (
              <>
                {" "}
                <span className="cart-count">{count}</span>
                <span className="sr-only"> {plural(count, "товар", "товара", "товаров")}</span>
              </>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
